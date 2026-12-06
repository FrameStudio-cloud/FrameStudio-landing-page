import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import puppeteer from 'puppeteer'
import { SERVICE_PAGES } from './src/lib/servicePages.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const distDir = path.join(__dirname, 'dist')

const routes = [
  '/', '/services', '/seo', '/products', '/keel', '/about', '/portfolio', '/portfolio/designs',
  '/portfolio/websites', '/portfolio/motion', '/developers', '/pricing',
  '/contact', '/faq', '/blog', '/terms', '/privacy',
  '/refund', '/cookies',
  // Service pages come from the registry, so a new page is prerendered and added
  // to the sitemap without anyone remembering to edit two lists.
  ...SERVICE_PAGES.map((page) => `/services/${page.slug}`),
]

async function getBlogSlugs() {
  return getTable('blogs', 'published=eq.true', 'order=date.desc')
}

async function getProjectSlugs() {
  return getTable('portfolio_projects', 'published=eq.true&kind=eq.project', 'order=sort_order.asc')
}

/**
 * Design routes.
 *
 * The dashboard is the only source, so a build with no published designs has no
 * design pages to write — the same rule the page follows. Publish a design and
 * the next build picks it up.
 */
async function getDesignRoutes() {
  const rows = await getTableSlugList(
    'portfolio_projects',
    'published=eq.true&kind=eq.design',
    'order=sort_order.asc'
  )
  return rows.map((row) => ({ slug: `/portfolio/designs/${row.slug}`, date: row.date }))
}

async function getTableSlugList(table, siteFilter, orderClause) {
  const envPath = path.join(__dirname, '.env')
  let url = process.env.VITE_SUPABASE_URL || ''
  let key = process.env.VITE_SUPABASE_ANON_KEY || ''
  if (fs.existsSync(envPath) && (!url || !key)) {
    const env = fs.readFileSync(envPath, 'utf-8')
    url = url || env.match(/^VITE_SUPABASE_URL=(.+)$/m)?.[1]?.trim() || ''
    key = key || env.match(/^VITE_SUPABASE_ANON_KEY=(.+)$/m)?.[1]?.trim() || ''
  }
  if (!url || !key) return []
  try {
    const res = await fetch(
      `${url}/rest/v1/${table}?select=slug,date&${siteFilter}&site=in.(framestudio,all)&${orderClause}`,
      {
        headers: { apikey: key, Authorization: `Bearer ${key}` },
      }
    )
    if (!res.ok) return []
    const data = await res.json()
    return (Array.isArray(data) ? data : []).map((r) => ({
      slug: r.slug,
      date: (r.date || '').slice(0, 10),
    }))
  } catch {
    return []
  }
}

async function getTable(table, siteFilter, orderClause) {
  const rows = await getTableSlugList(table, siteFilter, orderClause)
  return rows.map((r) => ({
    slug: `/${table === 'blogs' ? 'blog' : 'portfolio'}/${r.slug}`,
    date: r.date,
  }))
}

const MIME_TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.json': 'application/json',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain',
  '.xml': 'application/xml',
  '.exe': 'application/octet-stream',
  '.msi': 'application/octet-stream',
  '.sig': 'application/octet-stream',
}

function serveStatic(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`)
  let filePath = path.join(distDir, url.pathname === '/' ? 'index.html' : url.pathname)
  const ext = path.extname(filePath)

  function serveIndex() {
    const indexPath = path.join(distDir, 'index.html')
    if (fs.existsSync(indexPath)) {
      res.writeHead(200, { 'Content-Type': 'text/html' })
      res.end(fs.readFileSync(indexPath))
    } else {
      res.writeHead(404)
      res.end('Not found')
    }
  }

  if (fs.existsSync(filePath)) {
    const stat = fs.statSync(filePath)
    if (stat.isFile()) {
      const contentType = MIME_TYPES[ext] || 'application/octet-stream'
      res.writeHead(200, { 'Content-Type': contentType })
      res.end(fs.readFileSync(filePath))
      return
    }
  }

  if (!ext) {
    serveIndex()
    return
  }

  if (fs.existsSync(filePath)) {
    const contentType = MIME_TYPES[ext] || 'application/octet-stream'
    res.writeHead(200, { 'Content-Type': contentType })
    res.end(fs.readFileSync(filePath))
  } else {
    serveIndex()
  }
}

async function getAvailablePort(startPort) {
  return new Promise((resolve) => {
    const server = http.createServer()
    server.listen(startPort, () => {
      const port = server.address().port
      server.close(() => resolve(port))
    })
    server.on('error', () => {
      resolve(getAvailablePort(startPort + 1))
    })
  })
}

function writeSitemap(blogPosts, projectPosts, designPosts = []) {
  const today = new Date().toISOString().slice(0, 10)
  const base = 'https://www.framestudio.co.ke'
  const staticRoutes = [
    { path: '/', priority: '1.0' },
    { path: '/services', priority: '0.9' },
    ...SERVICE_PAGES.map((page) => ({ path: `/services/${page.slug}`, priority: '0.9' })),
    { path: '/seo', priority: '0.9' },
    { path: '/products', priority: '0.8' },
    { path: '/keel', priority: '0.8' },
    { path: '/about', priority: '0.7' },
    { path: '/portfolio', priority: '0.8' },
    { path: '/portfolio/designs', priority: '0.7' },
    { path: '/portfolio/websites', priority: '0.7' },
    { path: '/portfolio/motion', priority: '0.7' },
    { path: '/developers', priority: '0.8' },
    { path: '/pricing', priority: '0.8' },
    { path: '/contact', priority: '0.7' },
    { path: '/faq', priority: '0.6' },
    { path: '/blog', priority: '0.9' },
    { path: '/terms', priority: '0.3' },
    { path: '/privacy', priority: '0.3' },
    { path: '/refund', priority: '0.3' },
    { path: '/cookies', priority: '0.3' },
  ]

  // `lastmod` is written only where the date is actually known. Stamping the
  // build date on the static routes told Google that 22 pages changed on every
  // deploy — the fastest way to teach it to ignore the field. The blog index can
  // use its newest post; everything else omits it and Google falls back to its
  // own crawl date, which is at least true.
  const urls = staticRoutes
    .map((r) => {
      const lastmod =
        r.path === '/blog' && blogPosts.length ? blogPosts[0].date : ''
      return `  <url>\n    <loc>${base}${r.path}</loc>${
        lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''
      }\n    <priority>${r.priority}</priority>\n  </url>`
    })
    .concat(
      blogPosts.map((p) => `  <url>\n    <loc>${base}${p.slug}</loc>\n    <lastmod>${p.date || today}</lastmod>\n    <priority>0.8</priority>\n  </url>`)
    )
    .concat(
      projectPosts.map((p) => `  <url>\n    <loc>${base}${p.slug}</loc>\n    <lastmod>${p.date || today}</lastmod>\n    <priority>0.7</priority>\n  </url>`)
    )
    .concat(
      designPosts.map((p) => `  <url>\n    <loc>${base}${p.slug}</loc>\n    <lastmod>${p.date || today}</lastmod>\n    <priority>0.6</priority>\n  </url>`)
    )

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemap)
  console.log(`Sitemap written with ${urls.length} URLs`)
}

async function prerender() {
  if (!fs.existsSync(distDir)) {
    console.error('dist directory not found. Run `vite build` first.')
    process.exit(1)
  }

  const blogPosts = await getBlogSlugs()
  const projectPosts = await getProjectSlugs()
  const designPosts = await getDesignRoutes()
  const allRoutes = [
    ...routes,
    ...blogPosts.map((p) => p.slug),
    ...projectPosts.map((p) => p.slug),
    ...designPosts.map((p) => p.slug),
  ]
  console.log(`Prerendering ${allRoutes.length} routes (${blogPosts.length} blog posts, ${projectPosts.length} projects, ${designPosts.length} designs)...`)

  // The app shell has to survive two things: the first route overwriting
  // `dist/index.html`, and a second `npm run prerender` on the same dist. It is
  // cached in node_modules/.cache rather than inside dist, because anything in
  // dist is deployed — an unlinked `_index.original.html` was being served.
  //
  // Only a real shell may be cached. After a prerender, `dist/index.html` is the
  // home page, and caching that would make every route render the home page.
  const indexPath = path.join(distDir, 'index.html')
  const shellCache = path.join(__dirname, 'node_modules', '.cache', 'framestudio-shell.html')

  let shell = ''
  if (fs.existsSync(indexPath)) {
    const candidate = fs.readFileSync(indexPath, 'utf-8')
    if (/<div id="root">\s*<\/div>/.test(candidate)) {
      shell = candidate
      fs.mkdirSync(path.dirname(shellCache), { recursive: true })
      fs.writeFileSync(shellCache, shell)
    }
  }
  if (!shell && fs.existsSync(shellCache)) shell = fs.readFileSync(shellCache, 'utf-8')
  if (!shell) {
    console.error('No app shell found. Run `npm run build:prerender` so `vite build` writes one.')
    process.exit(1)
  }

  console.log('Starting prerender server...')
  const port = await getAvailablePort(4173)
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, `http://${req.headers.host}`)
    if (!path.extname(url.pathname)) {
      res.writeHead(200, { 'Content-Type': 'text/html' })
      res.end(shell)
      return
    }
    serveStatic(req, res)
  })

  await new Promise((resolve) => server.listen(port, resolve))
  console.log(`Server running on http://localhost:${port}`)

  console.log('Launching Puppeteer...')
  let browser
  let launchError
  try {
    browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    })
  } catch (err) {
    launchError = err
    // Vercel's build image often cannot launch the browser Puppeteer downloaded,
    // even after `puppeteer browsers install chrome`. Try a system binary before
    // giving up, so a deploy can still ship real HTML.
    const candidates = [
      process.env.PUPPETEER_EXECUTABLE_PATH,
      '/usr/bin/google-chrome',
      '/usr/bin/chromium',
      '/usr/bin/chromium-browser',
      'C:/Program Files/Google/Chrome/Application/chrome.exe',
      'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    ].filter(Boolean)

    for (const executablePath of candidates) {
      try {
        browser = await puppeteer.launch({
          headless: true,
          executablePath,
          args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
        })
        console.log(`  launched with ${executablePath}`)
        break
      } catch {
        // try the next candidate
      }
    }

    // Last resort on Linux build images. Vercel has no system Chrome, and the
    // browser Puppeteer downloads needs shared libraries its image does not
    // carry (`libnspr4.so: cannot open shared object file`). @sparticuz/chromium
    // ships a build with those linked in; it is Linux-only, so it is imported
    // here rather than at the top of the file, and never on a developer's Mac or
    // Windows machine.
    if (!browser && process.platform === 'linux') {
      try {
        const { default: chromium } = await import('@sparticuz/chromium')
        browser = await puppeteer.launch({
          args: [...chromium.args, '--no-sandbox', '--disable-setuid-sandbox'],
          defaultViewport: chromium.defaultViewport,
          executablePath: await chromium.executablePath(),
          headless: 'shell',
        })
        console.log('  launched with @sparticuz/chromium')
      } catch (err) {
        launchError = err
      }
    }
  }

  if (!browser) {
    // Loud on purpose: a skipped prerender used to only emit a warning, so
    // deploys shipped an empty shell (no title, no OG tags) for weeks.
    console.error('')
    console.error('==================================================================')
    console.error('  PRERENDER SKIPPED — deploying SPA shell for every route.')
    console.error('  Link previews and crawlable HTML will fall back to the static')
    console.error('  tags in index.html.')
    console.error(`  Reason: ${launchError?.message}`)
    console.error('  On Vercel: set PUPPETEER_EXECUTABLE_PATH, or install the')
    console.error('  system Chrome/Chromium the build image expects.')
    console.error('==================================================================')
    console.error('')
    server.close()
    writeSitemap(blogPosts, projectPosts, designPosts)

    // A skipped prerender is a broken deploy, not a warning: every route ships
    // an empty shell with no title, description or OG tags. Google and every
    // link-preview crawler read that. Fail the build so it cannot go unnoticed.
    if (String(process.env.PRERENDER_OPTIONAL || '') === '1') {
      console.error('  PRERENDER_OPTIONAL=1 — shipping the shell on purpose.')
      return
    }

    console.error('  Failing the build. Set PRERENDER_OPTIONAL=1 to ship the shell')
    console.error('  anyway (e.g. a provider outage you cannot wait out).')
    process.exit(1)
  }

  /**
   * Routes are rendered in parallel, a few at a time.
   *
   * Every route used to open a tab, wait, scroll, capture and close before the
   * next one started: about six seconds each, so a 39-route build spent four
   * minutes doing nothing but sleeping. Four workers put that near one minute,
   * and it is the difference between a 500-page catalogue taking an hour and
   * taking twelve minutes.
   *
   * Four is deliberate: each tab holds a real Chrome renderer (roughly 100–200 MB)
   * and the CI box has 2 cores, so pushing higher trades wall-clock for memory
   * pressure and contested CPU — which shows up as the navigation timeout, not as
   * a speed-up. Override with PRERENDER_CONCURRENCY if a bigger runner is used.
   *
   * A failed route is retried once. Transient navigation timeouts have twice
   * failed a local build on pages that render fine, and under concurrency they
   * are more likely, not less.
   */
  const CONCURRENCY = Math.max(1, Number(process.env.PRERENDER_CONCURRENCY || 4))

  let written = 0
  let failed = 0
  const failures = []
  let cursor = 0

  async function renderRoute(route) {
    const page = await browser.newPage()
    page.setDefaultNavigationTimeout(30000)

    // A React error unmounts the tree, and `page.content()` would happily save
    // the empty shell as if it were a page. Collect the errors so a failed route
    // says why instead of just "timeout".
    const pageErrors = []
    page.on('pageerror', (err) => pageErrors.push(err.message))

    try {
      await page.setViewport({ width: 1440, height: 900 })

      // Capture the reduced-motion state, which every page is written to render
      // as its *finished* state: no GSAP fromTo, no hidden reveals, the ticker
      // static, the job cycle at full strength. That is the state we want in the
      // HTML, and it is already an invariant of the codebase — `scripts/*-shot.mjs`
      // photograph sites the same way.
      //
      // It replaces a 1500ms settle, a scroll pass with an 80ms delay per 300px,
      // and a 2500ms settle — four of the roughly six seconds each route used to
      // cost, spent coaxing animations into finishing so the capture would not
      // catch a section mid-fade.
      await page.emulateMediaFeatures([
        { name: 'prefers-reduced-motion', value: 'reduce' },
      ])

      // `domcontentloaded`, not `networkidle0`. The prerender captures HTML, and
      // the DOM is complete once React has rendered — waiting for every
      // third-party image to finish is how a healthy page fails a build on a
      // loaded machine. `/portfolio/designs` (four Supabase covers) measured
      // 31.2s to idle here against a 30s limit, and timed out twice in a row
      // while rendering perfectly. Content readiness is checked explicitly below.
      await page.goto(`http://localhost:${port}${route}`, {
        waitUntil: 'domcontentloaded',
      })

      // Fonts decide where text lands in a screenshot. They never change the
      // HTML, so a slow font CDN gets five seconds and no more.
      await page.evaluate(() =>
        Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 5000)),
        ])
      )

      // The route chunk mounts after the entry bundle, and a data page shows a
      // loading indicator first. Wait until one of the two is on screen before
      // judging anything: an empty body is "not mounted yet", not "broken".
      await page.waitForFunction(
        () =>
          document.querySelector('h1') ||
          document.querySelector('.animate-pulse, .animate-spin'),
        { timeout: 20000, polling: 100 }
      )

      // A page whose content comes from the dashboard (portfolio, pricing)
      // renders a skeleton while its read is in flight. If the capture happens
      // before the data lands, the HTML ships as an empty collection page and
      // still passes the <h1> check — that is how `/portfolio/websites` once
      // shipped with six grey boxes, no item list and no structured data, in a
      // build that reported 41/41. Wait for the indicator to clear; a route that
      // never clears is a failed route, not a cosmetic one.
      await page
        .waitForFunction(
          () => document.querySelectorAll('.animate-pulse, .animate-spin').length === 0,
          { timeout: 20000, polling: 100 }
        )
        .catch(() => {
          throw new Error(
            'loading indicator still on screen after 20s — the data read never landed'
          )
        })

      // One short settle for the final React commit after the data lands.
      await page.evaluate(() => new Promise((r) => setTimeout(r, 250)))

      // Every page on this site has an <h1>. No heading means the app crashed
      // or never mounted, and that must fail the build rather than ship a blank.
      const heading = await page.evaluate(
        () => document.querySelector('h1')?.textContent?.trim() ?? ''
      )
      if (!heading) {
        throw new Error(
          `rendered no <h1> (app crashed or never mounted)${
            pageErrors.length ? `: ${pageErrors[0]}` : ''
          }`
        )
      }

      const html = await page.content()

      // A `{price}` left in the HTML means a figure never got fed from the
      // published list — the string ships to a customer looking like a template
      // placeholder. Cheaper to fail the route than to notice it in a screenshot.
      if (html.includes('{price}')) {
        throw new Error('unresolved {price} token — a figure was not filled from the price list')
      }

      const outputPath = route === '/'
        ? path.join(distDir, 'index.html')
        : path.join(distDir, route.slice(1), 'index.html')

      fs.mkdirSync(path.dirname(outputPath), { recursive: true })
      fs.writeFileSync(outputPath, html)
      return path.relative(distDir, outputPath)
    } finally {
      await page.close()
    }
  }

  async function worker() {
    for (;;) {
      const index = cursor++
      if (index >= allRoutes.length) return

      const route = allRoutes[index]
      const label = `[${String(index + 1).padStart(2, '0')}/${allRoutes.length}]`

      try {
        const output = await renderRoute(route)
        written += 1
        console.log(`${label} ${route}`)
        console.log(`       -> ${output}`)
      } catch (first) {
        try {
          const output = await renderRoute(route)
          written += 1
          console.log(`${label} ${route}  (retried after: ${first.message})`)
          console.log(`       -> ${output}`)
        } catch (second) {
          failed += 1
          failures.push(route)
          console.error(`${label} FAILED ${route}: ${second.message}`)
        }
      }
    }
  }

  const started = Date.now()
  console.log(`Rendering ${allRoutes.length} routes, ${CONCURRENCY} at a time...`)
  await Promise.all(Array.from({ length: CONCURRENCY }, worker))
  console.log(`Rendered in ${Math.round((Date.now() - started) / 1000)}s`)

  await browser.close()
  server.close()

  writeSitemap(blogPosts, projectPosts, designPosts)

  // A prerender that "succeeds" without writing anything is the exact failure
  // that shipped an empty shell for weeks. The build only passes when every
  // route was written and the sample has a real <title>.
  const samplePath = path.join(distDir, 'pricing', 'index.html')
  const sampleHtml = fs.existsSync(samplePath) ? fs.readFileSync(samplePath, 'utf8') : ''
  const hasHead = /<title>/i.test(sampleHtml)
  const complete = written === allRoutes.length && failed === 0 && hasHead

  if (complete) {
    console.log(`[prerender] ${written}/${allRoutes.length} routes written with real head tags ✓`)
  } else {
    console.error(
      `[prerender] ${written}/${allRoutes.length} routes written, ${failed} failed, head tags ${
        hasHead ? 'present' : 'MISSING'
      }`
    )
    if (failures.length) {
      // Named, because a count alone sends you to the log to find out which page.
      console.error(`[prerender] failed routes: ${failures.join(', ')}`)
    }

    if (String(process.env.PRERENDER_OPTIONAL || '') === '1') {
      console.error('[prerender] PRERENDER_OPTIONAL=1 — shipping a partial prerender.')
    } else {
      console.error('[prerender] Failing the build: a partial prerender ships shells.')
      console.error('[prerender] Set PRERENDER_OPTIONAL=1 only if you accept that.')
      process.exit(1)
    }
  }

  console.log('Prerendering complete!')
}

prerender().catch((err) => {
  console.error('Prerender failed:', err)
  process.exit(1)
})
