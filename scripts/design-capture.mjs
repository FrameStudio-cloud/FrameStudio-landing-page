/**
 * One capture job per design (or project): every visual artefact a row needs.
 *
 *   still.webp    frame 0 - the card's resting image and the clip's poster
 *   thumb.mp4     800w, for the wall
 *   hero.mp4      1440w, for the detail page
 *   film-*.mp4    optional page scroll-through, only with --scroll
 *   manifest.json keys, mode, sizes and the recipe the dashboard pre-fills from
 *
 * Three ways in, one output shape:
 *
 *   a section   npm run designs:capture -- melius-hero
 *               ... --url <page> --slug <slug> [--selector CSS]
 *   a film      ... --url <page> --slug <slug> --scroll --seconds 12
 *   an upload   ... --input <file> --slug <slug> [--crop top|center|bottom]
 *
 * Add --upload to publish to the `portfolio` bucket and point the row at the
 * keys; without it the files land in public/designs and nothing is written.
 * --json makes stdout NDJSON, which is what the capture service reads.
 *
 * Every frame is a pure function of a number: `seek(i / fps)` for a section,
 * `seek({ y })` for a film, an ffmpeg extract for a file. No recording, so no
 * dropped frames and the same inputs always give the same clip. Frames are
 * independent, which is why they are split across browser processes.
 *
 * A page without `window.__capture` still works: it gets a still and no clip.
 * That is how the static designs keep refreshing. The page-side contract is the
 * capture-mode skill in framestudio-skills; the pipeline is `docs/motion.md`.
 */
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { execFileSync, spawnSync } from 'node:child_process'
import puppeteer from 'puppeteer'
import { loadEnv } from './lib/env.mjs'

// the storage keys and SITE_URL live in .env; the shell wins over the file
loadEnv()

const BASE = (process.env.SITE_URL || 'http://localhost:5173').replace(/\/$/, '')
const OUT_DIR = path.resolve('public/designs')
const WORK = path.resolve('.cache/design-capture')

/** Wall loads thumb; detail page loads hero. Both from the same capture. */
const RENDERS = [
  { name: 'thumb', width: 800, crf: 30, maxBytes: 400 * 1024 },
  { name: 'hero', width: 1440, crf: 25, maxBytes: 2 * 1024 * 1024 },
]

/** Capture workers. Must be separate browser processes — two pages in one
 *  browser deadlocked on the screenshot call in testing. Each frame is a pure
 *  function of t, so the split is trivially correct. */
const BROWSERS = Number(process.env.CAPTURE_BROWSERS || 2)

/** Anything longer than this is not a tile loop. Play it once and hold. */
const LOOP_BUDGET = 6

const DESIGNS = [
  // Melius hero — continuous drift, one visual cycle is 42s. Play once.
  {
    file: 'melius-hero',
    url: 'http://127.0.0.1:8899/index.html',
    hide: ['.nav', 'header', 'nav'],
    seconds: 4,
    // 42s cycle, so no frame repeats inside a tile: blend the join instead
    loop: true,
    fade: 0.8,
  },

  // Static sections: no __capture yet, so these refresh their still only.
  { file: 'home-hero', route: '/', section: 0 },
  { file: 'search-hero', route: '/seo', section: 0 },
  { file: 'keel-hero', route: '/keel', section: 0 },
  { file: 'service-console', route: '/services', selector: '[data-shot="service-console"]' },
  { file: 'developers-hero', route: '/developers', section: 0 },
  { file: 'invoice-paper', route: '/invoice/demo?state=sent', selector: '[data-invoice-document]' },
]

const candidates = [
  process.env.PUPPETEER_EXECUTABLE_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].filter(Boolean)

/* ── arguments ──────────────────────────────────────────────────────────────
   Two ways in: a name from DESIGNS, or a one-off target from flags — the
   capture service uses the second, so it can capture a row that was never
   added to the list below. Only bare arguments are read as design names, so a
   `--url` value can never be mistaken for one. */
function parseArgs(argv) {
  const flags = {}
  const positional = []
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (!arg.startsWith('--')) {
      positional.push(arg)
      continue
    }
    const name = arg.slice(2)
    const next = argv[i + 1]
    if (next === undefined || next.startsWith('--')) flags[name] = true
    else {
      flags[name] = next
      i++
    }
  }
  return { flags, positional }
}

const { flags, positional } = parseArgs(process.argv.slice(2))
const JSON_OUT = Boolean(flags.json)
const UPLOAD = Boolean(flags.upload)

/** In --json mode stdout is NDJSON for the service. Humans keep the report. */
const emit = (event) => {
  if (JSON_OUT) process.stdout.write(JSON.stringify(event) + '\n')
}
const info = (...args) => {
  if (!JSON_OUT) process.stdout.write(args.join(' ') + '\n')
}
const warn = (...args) => {
  if (!JSON_OUT) process.stderr.write(args.join(' ') + '\n')
}

const adhoc = flags.input
  ? [{
      file: flags.slug || flags.file || 'capture',
      slug: flags.slug || undefined,
      input: path.resolve(String(flags.input)),
      start: flags.start ? Number(flags.start) : 0,
      crop: flags.crop ? String(flags.crop) : 'top',
      period: flags.period ? Number(flags.period) : null,
      seconds: flags.seconds ? Number(flags.seconds) : undefined,
      fps: flags.fps ? Number(flags.fps) : undefined,
      fade: flags.fade ? Number(flags.fade) : undefined,
      loop: flags.loop === 'true' || flags.loop === true,
    }]
  : flags.url
    ? [{
        file: flags.slug || flags.file || 'capture',
        slug: flags.slug || undefined,
        url: String(flags.url),
        selector: flags.selector ? String(flags.selector) : undefined,
        hide: flags.hide ? String(flags.hide).split(',').map((s) => s.trim()).filter(Boolean) : undefined,
        // a page film: the viewport at scroll positions instead of one section
        scroll: Boolean(flags.scroll),
        hold: flags.hold ? Number(flags.hold) : undefined,
        posterAt: flags.poster ? Number(flags.poster) : undefined,
        seconds: flags.seconds ? Number(flags.seconds) : undefined,
        fps: flags.fps ? Number(flags.fps) : undefined,
        fade: flags.fade ? Number(flags.fade) : undefined,
        loop: flags.loop === 'true' || flags.loop === true,
      }]
    : null

const entries = adhoc || (positional.length ? DESIGNS.filter((d) => positional.includes(d.file)) : DESIGNS)

async function launchBrowser() {
  try {
    return await puppeteer.launch({ headless: true, protocolTimeout: 60000, args: ['--no-sandbox'] })
  } catch {
    for (const executablePath of candidates) {
      try {
        return await puppeteer.launch({ headless: true, executablePath, protocolTimeout: 60000, args: ['--no-sandbox'] })
      } catch {
        // try the next candidate
      }
    }
  }
  return null
}

/**
 * A hung CDP call must fail loudly, not stall a batch overnight. Two pages
 * sharing one browser deadlocked on `Page.captureScreenshot` in testing, which
 * is why the workers below are separate browser processes.
 */
function withTimeout(promise, ms, label) {
  let timer
  const deadline = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms)
  })
  return Promise.race([promise, deadline]).finally(() => clearTimeout(timer))
}

// A file needs neither a browser nor a page: ffmpeg does the whole capture.
const MANUAL = Boolean(flags.input)
const browser = MANUAL ? null : await launchBrowser()
if (!MANUAL && !browser) {
  warn('No browser available. Set PUPPETEER_EXECUTABLE_PATH.')
  emit({ event: 'error', message: 'no browser available' })
  process.exit(1)
}

if (!entries.length) {
  warn(positional.length ? `No design matches ${positional.join(', ')}` : 'DESIGNS is empty.')
  emit({ event: 'error', message: 'no matching design' })
  await browser.close()
  process.exit(1)
}

const kb = (n) => `${Math.round(n / 1024)} kB`
/**
 * A capture signature, not a content digest of the encodes: sampled frames plus
 * the settings that shape the output. x264 is not byte-deterministic across
 * thread schedules, so hashing the mp4 would give a new key on every run and
 * orphan the old object. Hashing the inputs means an unchanged design re-uploads
 * to the same key, and a changed design (or a changed crf) gets a new one.
 */
const hashOf = (frames, dir, meta) => {
  const h = crypto.createHash('sha256')
  for (const i of [0, Math.floor(frames / 2), frames - 1]) {
    const file = path.join(dir, `${String(i).padStart(4, '0')}.png`)
    if (fs.existsSync(file)) h.update(fs.readFileSync(file))
  }
  h.update(JSON.stringify(meta))
  return h.digest('hex').slice(0, 8)
}

/* ── publish ────────────────────────────────────────────────────────────────
   `--upload` puts the artefacts in the `portfolio` bucket and points the row at
   them. Keys, not URLs, in the row — see mediaUrl() in the landing site.

   This is the one place the pipeline needs a secret, so it runs with the
   service role and never in a browser. Without --upload the files stay in
   public/designs and nothing is written anywhere. */
const BUCKET = 'portfolio'

function dbConfig() {
  const url = (process.env.SUPABASE_URL || '').replace(/\/$/, '')
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || ''
  if (!url || !key) throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required for --upload')
  return { url, key }
}

const publicUrl = (url, key) => `${url}/storage/v1/object/public/${BUCKET}/${key}`

async function uploadObject({ url, key }, objectKey, file, contentType) {
  const res = await fetch(`${url}/storage/v1/object/${BUCKET}/${objectKey}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': contentType,
      // a hash is in the filename, so the object can never be stale
      'cache-control': 'public, max-age=31536000, immutable',
      'x-upsert': 'true',
    },
    body: fs.readFileSync(file),
  })
  if (!res.ok) throw new Error(`${objectKey}: ${res.status} ${(await res.text()).slice(0, 200)}`)
}

/**
 * Remove the previous build under this design's prefix.
 *
 * Runs *after* the row has been pointed at the new keys, so a failure here
 * leaves the old set intact and still referenced — never a row pointing at
 * something deleted. Scoped to one slug, and never touches the current keys.
 */
async function prunePrefix({ url, key }, prefix, keep) {
  const headers = { apikey: key, Authorization: `Bearer ${key}` }
  const listed = await fetch(`${url}/storage/v1/object/list/${BUCKET}`, {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({ prefix, limit: 100 }),
  })
  if (!listed.ok) return 0

  // the list endpoint returns names relative to the prefix, not bucket-wide
  const names = (await listed.json())
    .filter((entry) => entry?.name && !entry.name.endsWith('/'))
    .map((entry) => (entry.name.startsWith(prefix) ? entry.name : prefix + entry.name))
  const stale = names.filter((name) => !keep.has(name))
  if (!stale.length) return 0

  const res = await fetch(`${url}/storage/v1/object/${BUCKET}`, {
    method: 'DELETE',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({ prefixes: stale }),
  })
  if (!res.ok) throw new Error(`prune ${prefix}: ${res.status} ${(await res.text()).slice(0, 160)}`)
  return stale.length
}

/** Every object a capture owns: the card clip and, for a film, its three files. */
function collectKeys(manifest) {
  const keys = Object.values(manifest.keys || {})
  if (manifest.film?.keys) keys.push(...Object.values(manifest.film.keys))
  return [...new Set(keys.filter(Boolean))]
}

async function publish(design, manifest, finalDir) {
  const supabase = dbConfig()
  const slug = design.slug || design.file

  for (const objectKey of collectKeys(manifest)) {
    const ext = path.extname(objectKey)
    const file = path.join(finalDir, path.basename(objectKey))
    await uploadObject(supabase, objectKey, file, ext === '.mp4' ? 'video/mp4' : 'image/webp')
  }

  const headers = {
    apikey: supabase.key,
    Authorization: `Bearer ${supabase.key}`,
  }

  // the still becomes the design's first screenshot, so the og:image, the
  // detail page's Screen 01 and the clip's poster are the same picture
  const read = await fetch(
    `${supabase.url}/rest/v1/portfolio_projects?slug=eq.${encodeURIComponent(slug)}&select=id,screenshots`,
    { headers },
  )
  if (!read.ok) throw new Error(`read ${slug}: ${read.status}`)
  const [row] = await read.json()
  if (!row) throw new Error(`no row with slug "${slug}"`)

  const still = publicUrl(supabase.url, manifest.keys.still)
  // a film is a detail-page artefact: the card image on a project row is
  // curated, so a film-only capture must not overwrite screenshots[0]
  const hasCard = Boolean(manifest.keys.thumb || manifest.keys.hero)
  const screenshots = Array.isArray(row.screenshots) ? [...row.screenshots] : []
  if (hasCard) {
    if (screenshots.length) screenshots[0] = { ...screenshots[0], url: still }
    else screenshots.push({ url: still })
  }

  const res = await fetch(
    `${supabase.url}/rest/v1/portfolio_projects?slug=eq.${encodeURIComponent(slug)}`,
    {
      method: 'PATCH',
      headers: { ...headers, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      // a still-only capture updates the picture but must not advertise motion;
      // a film sets `preview` but leaves the card's screenshot alone
      body: JSON.stringify({
        ...(manifest.keys.thumb || manifest.film ? { preview: manifest } : {}),
        ...(manifest.keys.thumb ? { screenshots } : {}),
      }),
    },
  )
  if (!res.ok) throw new Error(`update ${slug}: ${res.status} ${(await res.text()).slice(0, 200)}`)

  // only now is the new set the one the row points at, so the old one is dead
  const removed = await prunePrefix(
    supabase,
    `designs/${slug}/`,
    new Set(collectKeys(manifest)),
  )

  return { still, removed }
}

/**
 * One page, one viewport, chrome hidden, target measured.
 * Returns the 16:10 crop box every frame is shot through.
 */
async function prepare(design, browser) {
  const target = new URL(design.url || `${BASE}${design.route}`)
  target.searchParams.set('capture', '1')

  const page = await browser.newPage()
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 })

  const load = async () => {
    await withTimeout(page.goto(target.toString(), { waitUntil: 'networkidle0' }), 45000, `${design.file} load`)
    await withTimeout(
      page.waitForFunction(() => window.__capture ? window.__capture.ready === true : true, { timeout: 20000 }),
      25000,
      `${design.file} ready`,
    )
  }

  try {
    await load()
  } catch (error) {
    await page.close()
    return { page: null, reason: error.message }
  }

  const contract = await page.evaluate(() => {
    const c = window.__capture
    if (!c || typeof c.seek !== 'function') return null
    return { period: c.period ?? null, scroll: c.scroll ?? null }
  })

  if (!contract) {
    // A page with no capture mode: force reduced motion so a scroll reveal is
    // never caught mid-fade, and reload so the page sees it.
    //
    // A capturable page is left alone on purpose. Its own capture mode freezes
    // what must not move (reveals), and forcing reduce would also stop the CSS
    // motion it wants recorded — the marquee, a rotating stamp, a drift.
    try {
      await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])
      await load()
    } catch {
      // keep the first load rather than lose a still over a reload
    }
  }

  await page.evaluate((sels) => {
    sels.forEach((sel) => {
      document.querySelectorAll(sel).forEach((el) => { el.style.display = 'none' })
    })
    document.querySelectorAll('body *').forEach((el) => {
      const style = getComputedStyle(el)
      if (style.position === 'fixed' && Number.parseInt(style.zIndex, 10) >= 30) {
        el.style.display = 'none'
      }
    })
  }, design.hide || ['nav'])

  if (contract) {
    // re-read after the chrome is hidden: a sticky header can change height
    contract.scroll = await page.evaluate(() => window.__capture?.scroll ?? null)
  }

  // A film is the viewport at a scroll position — there is no element to
  // measure, and scrolling to a section first would change the starting frame.
  if (design.scroll) {
    return {
      page,
      contract,
      clip: { x: 0, y: 0, width: 1440, height: 900 },
    }
  }

  const box = await page.evaluate((sel) => {
    const el = sel
      ? document.querySelector(sel)
      : document.querySelectorAll('section')[0] || document.body
    if (!el) return null
    el.scrollIntoView({ block: 'start', behavior: 'instant' })
    const r = el.getBoundingClientRect()
    // `clip` is in document coordinates, not viewport coordinates: without the
    // scroll offset every section above the fold would photograph the page top
    return {
      x: r.x + window.scrollX,
      y: r.y + window.scrollY,
      width: r.width,
      height: r.height,
    }
  }, design.selector)

  if (!box) {
    await page.close()
    return { page: null, contract, reason: 'no element to capture' }
  }

  const ratio = design.ratio || 16 / 10
  return {
    page,
    contract,
    clip: {
      x: Math.max(0, Math.round(box.x)),
      y: Math.max(0, Math.round(box.y)),
      width: Math.round(box.width),
      height: Math.min(Math.round(box.height), Math.round(box.width / ratio)),
    },
  }
}

/** Frame i of `n`, shot on page `page`. */
async function frame(page, clip, i, fps, dir) {
  await page.evaluate((t) => window.__capture.seek(t), i / fps)
  await withTimeout(
    page.screenshot({
      path: path.join(dir, `${String(i).padStart(4, '0')}.png`),
      clip,
      optimizeForSpeed: true,
    }),
    30000,
    `frame ${i}`,
  )
}

/** One film frame: the viewport at a scroll position, not a section at a time. */
async function filmFrame(page, y, i, dir) {
  await page.evaluate((yy) => window.__capture.seek({ y: yy }), y)
  await withTimeout(
    // no `clip` here on purpose: a clip is document coordinates, so it would
    // photograph the same region every frame no matter where the page scrolled
    page.screenshot({
      path: path.join(dir, `${String(i).padStart(4, '0')}.png`),
      captureBeyondViewport: false,
      optimizeForSpeed: true,
    }),
    30000,
    `film frame ${i}`,
  )
}

async function ffmpeg(args) {
  execFileSync('ffmpeg', ['-y', '-v', 'error', ...args])
}

function psnr(a, b) {
  const r = spawnSync('ffmpeg', [
    '-v', 'info', '-i', a, '-i', b,
    '-filter_complex', 'psnr', '-f', 'null', '-',
  ], { encoding: 'utf8' })
  const m = /average:([\d.]+|inf)/.exec(r.stderr || '')
  return m ? (m[1] === 'inf' ? Infinity : Number(m[1])) : null
}

/**
 * How long a file is, in seconds. 0 when ffprobe cannot say, which is treated
 * as "do not wrap" rather than as an error.
 */
function probeDuration(file) {
  const out = spawnSync('ffprobe', [
    '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file,
  ], { encoding: 'utf8' })
  return Number((out.stdout || '').trim()) || 0
}

/** Width of the frames we actually hold, so an upload is never upscaled. */
function probeWidth(file) {
  const out = spawnSync('ffprobe', [
    '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width', '-of', 'csv=p=0', file,
  ], { encoding: 'utf8' })
  return Number((out.stdout || '').trim().split(/\r?\n/)[0]) || 0
}

/**
 * Frames from a video file instead of a page — the manual path.
 *
 * One crop expression handles both source shapes: wider than 16:10 crops the
 * sides evenly, taller than 16:10 crops from the top. That mirrors what the
 * wall's `object-cover object-top` does to the still, so a tile never shows a
 * different part of the design from its clip.
 *
 * A source shorter than the window is looped rather than rejected: a 2-second
 * recording should still fill a 3-second clip, which is the whole point of the
 * fallback.
 */
async function extractFrames(design, dir, count, fps) {
  const start = Math.max(0, Number(design.start) || 0)
  const need = count / fps + 0.25
  const total = probeDuration(design.input)
  const wraps = total > 0 && start + need > total + 0.05

  const y = design.crop === 'center' ? '(ih-oh)/2' : design.crop === 'bottom' ? 'ih-oh' : '0'
  const vf = [
    `crop=min(iw\\,ih*16/10):min(ih\\,iw*10/16):(iw-ow)/2:${y}`,
    `scale='min(1920,iw)':-2`,
    `fps=${fps}`,
  ].join(',')

  await ffmpeg([
    ...(wraps ? ['-stream_loop', '-1'] : []),
    '-i', design.input,
    '-ss', String(start),
    '-t', String(need),
    '-vf', vf,
    '-start_number', '0',
    path.join(dir, '%04d.png'),
  ])

  const got = fs.readdirSync(dir).filter((name) => name.endsWith('.png')).length
  if (got < count) throw new Error(`source produced ${got} frames, ${count} needed`)
  return { wraps, got }
}

for (const design of entries) {
  const dir = path.join(WORK, design.file)
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })

  const { page: prepared, contract: foundContract, clip: preparedClip, reason } = design.input
    ? { page: null, contract: null, clip: { width: 1440, height: 900 } }
    : await prepare(design, browser)

  if (!design.input && !prepared) {
    warn(`SKIPPED ${design.file}: ${reason}`)
    continue
  }

  const page = prepared
  const contract = foundContract
  let clip = preparedClip

  /* ── frame count and mode ───────────────────────────────────────────────
     A known period inside the budget is the only case that loops: capture
     exactly one cycle and the join is the same frame twice. Everything else
     plays once and holds — a 42s cycle cannot be squeezed into a tile. */
  let mode = 'still'
  let fps = design.fps || 24
  let seconds = design.seconds || 3
  let fadeFrames = 0

  if (design.scroll) {
    if (!contract?.scroll?.length) {
      warn(`SKIPPED ${design.file}: page exposes no __capture.scroll.length`)
      continue
    }
    // a film is the viewport over scroll positions; it never loops
    mode = 'film'
    seconds = Math.max(2, seconds || 12)
  } else if (design.input) {
    // a file has no contract: the period is either supplied by hand or the join
    // is blended. Nothing to seek, nothing to measure.
    if (design.period) {
      mode = 'loop'
      seconds = design.period
    } else if (design.loop) {
      mode = 'crossfade'
    } else {
      mode = 'once'
    }
    seconds = Math.max(0.5, seconds)
  } else if (contract) {
    const periodic = contract.period && contract.period <= LOOP_BUDGET
    // A design with no short period cannot loop without a seam. `loop: true`
    // asks for a crossfaded one: capture past the loop point, blend the tail
    // back into the head, and the join becomes a dissolve instead of a jump.
    mode = periodic ? 'loop' : design.loop ? 'crossfade' : 'once'
    if (mode === 'loop') seconds = contract.period
  }

  const frames = mode === 'still' ? 1 : Math.max(2, Math.round(seconds * fps))

  // the crossfade needs the frames *past* the end to blend back into the start
  if (mode === 'crossfade') {
    fadeFrames = Math.max(2, Math.min(Math.round(frames / 2) - 1, Math.round((design.fade ?? 0.8) * fps)))
  }
  const captureFrames = frames + fadeFrames

  emit({
    event: 'start',
    file: design.file,
    slug: design.slug || design.file,
    mode,
    frames,
    captureFrames,
    fps,
    seconds,
  })

  /* ── determinism check, once per design ─────────────────────────────────
     Same t, same session. If this is not identical, something is still on the
     clock and every frame below is suspect. */
  let deterministic = null
  if (contract) {
    const probe = mode === 'film' ? { y: Math.round(contract.scroll.length * 0.3) } : 0.75
    const snap = async () => {
      await page.evaluate((arg) => window.__capture.seek(arg), probe)
      return page.screenshot({ clip, optimizeForSpeed: true })
    }
    const a = await snap()
    const b = await snap()
    deterministic = Buffer.compare(a, b) === 0
  }

  const started = Date.now()
  const extra = []
  const spawned = []

  if (design.input) {
    const { wraps } = await extractFrames(design, dir, captureFrames, fps)
    if (wraps) extra.push('source looped')
    const width = probeWidth(path.join(dir, '0000.png'))
    if (width) clip = { ...clip, width, height: Math.round(width / 1.6) }
    // the file is decoded in one ffmpeg pass, so there is no per-frame progress
    // to report — one jump to complete, then the encode
    emit({ event: 'frame', file: design.file, done: captureFrames, total: captureFrames })
  } else if (mode === 'film') {
    // A film holds at each end and moves through the rest of the time. Without
    // the holds it opens mid-motion and ends the instant it arrives.
    const length = contract.scroll.length
    const holdFrames = Math.max(0, Math.round((design.hold ?? 0.6) * fps))
    const moving = Math.max(1, frames - holdFrames * 2)
    const yAt = (i) => {
      if (i < holdFrames) return 0
      if (i >= frames - holdFrames) return length
      return Math.round(((i - holdFrames) / Math.max(1, moving - 1)) * length)
    }

    const workers = Math.max(1, Math.min(BROWSERS, Math.ceil(frames / 60)))
    const pages = [page]

    for (let w = 1; w < workers; w++) {
      const b = await launchBrowser()
      if (!b) break
      spawned.push(b)
      const made = await prepare(design, b)
      if (made.page) pages.push(made.page)
      else await b.close()
    }

    if (pages.length > 1) extra.push(`${pages.length} browsers`)

    let shot = 0
    const step = Math.max(1, Math.floor(frames / 20))

    await Promise.all(
      pages.map((p, index) => (async () => {
        for (let i = index; i < frames; i += pages.length) {
          await filmFrame(p, yAt(i), i, dir)
          shot++
          if (shot === frames || shot % step === 0) {
            emit({ event: 'frame', file: design.file, done: shot, total: frames })
          }
        }
      })()),
    )
  } else if (mode !== 'still') {
    // Frames are independent because seek(t) is a pure function of t, so they
    // can be split across workers. One browser per worker: sharing a browser
    // between pages deadlocked the screenshot call.
    const workers = Math.max(1, Math.min(BROWSERS, Math.ceil(captureFrames / 16)))
    const pages = [page]

    for (let w = 1; w < workers; w++) {
      const b = await launchBrowser()
      if (!b) break
      spawned.push(b)
      const made = await prepare(design, b)
      if (made.page) pages.push(made.page)
      else await b.close()
    }

    if (pages.length > 1) extra.push(`${pages.length} browsers`)

    // progress for the dashboard: one event every 5%, plus the last frame
    let shot = 0
    const step = Math.max(1, Math.floor(captureFrames / 20))

    await Promise.all(
      pages.map((p, index) => (async () => {
        for (let i = index; i < captureFrames; i += pages.length) {
          await frame(p, clip, i, fps, dir)
          shot++
          if (shot === captureFrames || shot % step === 0) {
            emit({ event: 'frame', file: design.file, done: shot, total: captureFrames })
          }
        }
      })()),
    )
  } else {
    await page.screenshot({ path: path.join(dir, '0000.png'), clip })
  }

  for (const b of spawned) await b.close()

  const captureMs = Date.now() - started

  /* ── crossfade: turn the join into a dissolve ──────────────────────────
     output[0] is exactly the frame that continues the last one, then the next
     F frames drift back to the real start. There is no ghost at either end of
     the fade and the seam is invisible; mid-fade is an intentional dissolve.
     This is how continuous motion loops — there is no frame at which the
     composition repeats, so it is blended rather than found. */
  let encodeDir = dir
  if (mode === 'crossfade' && fadeFrames > 1) {
    const blendDir = path.join(dir, 'blend')
    const buildDir = path.join(dir, 'build')
    fs.mkdirSync(blendDir, { recursive: true })
    fs.mkdirSync(buildDir, { recursive: true })

    const w = `(T*${fps}/${fadeFrames})`
    await ffmpeg([
      '-framerate', String(fps), '-start_number', String(frames),
      '-i', path.join(dir, '%04d.png'),
      '-framerate', String(fps), '-start_number', '0',
      '-i', path.join(dir, '%04d.png'),
      '-filter_complex', `[0:v][1:v]blend=all_expr='A*(1-${w})+B*${w}':shortest=1`,
      '-frames:v', String(fadeFrames),
      // image2 numbers its output from 1 unless told otherwise
      '-start_number', '0',
      path.join(blendDir, '%04d.png'),
    ])

    const pad = (i) => String(i).padStart(4, '0')
    for (let i = 0; i < fadeFrames; i++) {
      fs.copyFileSync(path.join(blendDir, `${pad(i)}.png`), path.join(buildDir, `${pad(i)}.png`))
    }
    for (let i = fadeFrames; i < frames; i++) {
      fs.copyFileSync(path.join(dir, `${pad(i)}.png`), path.join(buildDir, `${pad(i)}.png`))
    }
    encodeDir = buildDir
  }

  /* ── still + poster: frame 0, one file ──────────────────────────────── */
  // never upscale: an uploaded 720p recording gets a 1152px hero, not a soft
  // 1440 one, and the bytes stay honest
  const maxWidth = (clip.width || RENDERS[1].width) & ~1
  const stillName = 'still.webp'
  const stillTmp = path.join(dir, stillName)
  await ffmpeg([
    '-i', path.join(dir, '0000.png'),
    '-vf', `scale=${Math.min(RENDERS[1].width, maxWidth)}:-2:flags=lanczos`,
    '-c:v', 'libwebp', '-quality', '82',
    stillTmp,
  ])

  // a film's poster is a chosen frame, not the top of the page: the top is the
  // hero the card already shows, and the second screen often says more
  let filmPoster = null
  if (mode === 'film') {
    const at = Math.min(
      frames - 1,
      Math.max(0, Math.round(frames * (design.posterAt ?? 0.3))),
    )
    filmPoster = path.join(dir, 'film-poster.webp')
    await ffmpeg([
      '-i', path.join(dir, `${String(at).padStart(4, '0')}.png`),
      '-vf', `scale=${Math.min(RENDERS[1].width, maxWidth)}:-2:flags=lanczos`,
      '-c:v', 'libwebp', '-quality', '82',
      filmPoster,
    ])
  }

  /* ── clips ─────────────────────────────────────────────────────────── */
  const made = []
  if (mode !== 'still') {
    const prefix = mode === 'film' ? 'film-' : ''
    for (const r of RENDERS) {
      const out = path.join(dir, `${prefix}${r.name}.mp4`)
      await ffmpeg([
        '-framerate', String(fps),
        '-i', path.join(encodeDir, '%04d.png'),
        '-vf', `scale=${Math.min(r.width, maxWidth)}:-2:flags=lanczos`,
        '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p',
        '-crf', String(r.crf), '-preset', 'slow',
        '-movflags', '+faststart', '-an',
        out,
      ])
      made.push({ ...r, file: out, bytes: fs.statSync(out).size })
    }
  }

  /* ── seam: the join must not be a worse step than any other step ──────
     Comparing first to last frame alone proves nothing (consecutive frames
     differ anyway). What matters is whether that one step is *worse* than a
     normal one — if it is, the wrap will pop. */
  let seam = null
  if (mode === 'loop' && frames > 3) {
    const f0 = path.join(dir, '0000.png')
    const f1 = path.join(dir, '0001.png')
    const fl = path.join(dir, `${String(frames - 1).padStart(4, '0')}.png`)
    const join = psnr(f0, fl)
    const normal = psnr(f0, f1)
    if (join !== null && normal !== null) seam = { join, normal, gap: normal - join }
  }

  /* ── publish ────────────────────────────────────────────────────────── */
  const finalDir = path.join(OUT_DIR, design.file)
  fs.rmSync(finalDir, { recursive: true, force: true })
  fs.mkdirSync(finalDir, { recursive: true })

  const files = [stillTmp, ...made.map((m) => m.file), ...(filmPoster ? [filmPoster] : [])]
  const hash = hashOf(frames, dir, {
    mode,
    fps,
    frames,
    fade: fadeFrames,
    crf: RENDERS.map((r) => `${r.name}:${r.crf}`),
    size: `${clip.width}x${clip.height}`,
  })
  const keys = {}

  for (const f of files) {
    const base = path.basename(f).replace(/\.(mp4|webp)$/, '')
    const ext = path.extname(f)
    const name = `${hash}-${base}${ext}`
    fs.copyFileSync(f, path.join(finalDir, name))
    keys[base] = `designs/${design.file}/${name}`
  }

  const manifest = {
    file: design.file,
    // the component only needs to know what it is holding, not how it was made
    mode: mode === 'film' ? 'film' : mode === 'loop' || mode === 'crossfade' ? 'loop' : 'once',
    seconds: Number((frames / fps).toFixed(3)),
    fps,
    fade: fadeFrames ? Number((fadeFrames / fps).toFixed(2)) : undefined,
    width: clip.width,
    height: clip.height,
    // a film is a detail-page artefact; the row's card clip stays in `keys`
    keys: mode === 'film' ? { still: keys.still } : keys,
    film:
      mode === 'film'
        ? {
            keys: {
              hero: keys['film-hero'],
              thumb: keys['film-thumb'],
              poster: keys['film-poster'],
            },
            seconds: Number((frames / fps).toFixed(3)),
            posterAt: Number((design.posterAt ?? 0.3).toFixed(2)),
          }
        : undefined,
    bytes: Object.fromEntries((made.length ? made : []).map((m) => [m.name, m.bytes])),
    capturedAt: new Date().toISOString(),
    // the recipe, so a re-capture is a replay of known settings rather than a
    // selector someone has to remember
    capture: {
      // where the frames came from: a page the pipeline can seek, or a file
      source: design.input ? 'upload' : 'page',
      url: design.url || null,
      route: design.route || null,
      selector: design.selector || null,
      start: design.input ? design.start ?? 0 : null,
      crop: design.input ? design.crop || 'top' : null,
      scroll: design.scroll === true,
      hold: design.scroll ? design.hold ?? 0.6 : null,
      posterAt: design.scroll ? design.posterAt ?? 0.3 : null,
      seconds: design.seconds ?? null,
      fps: design.fps ?? null,
      fade: design.fade ?? null,
      loop: design.loop === true,
    },
  }
  fs.writeFileSync(path.join(finalDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n')

  emit({ event: 'done', file: design.file, manifest })

  if (UPLOAD) {
    try {
      const { still, removed } = await publish(design, manifest, finalDir)
      info(`  published → ${still}`)
      if (removed) info(`  pruned ${removed} stale object${removed === 1 ? '' : 's'} from designs/${design.slug || design.file}/`)
    } catch (error) {
      warn(`  UPLOAD FAILED: ${error.message}`)
      emit({ event: 'error', file: design.file, message: error.message })
      process.exitCode = 1
    }
  }

  /* ── report ─────────────────────────────────────────────────────────── */
  const duration = (frames / fps).toFixed(2)
  info(`\n${design.file}  ${clip.width}×${clip.height}  ${mode}  ${frames}f @ ${fps}fps = ${duration}s  in ${Math.round(captureMs / 1000)}s${extra.length ? ` (${extra.join(', ')})` : ''}`)
  if (deterministic === false) info('  ! not deterministic — same t produced different pixels; something is still on the clock')
  if (contract && contract.period && mode !== 'film') {
    const how = mode === 'crossfade' ? `crossfade ${(fadeFrames / fps).toFixed(2)}s` : mode
    info(`  period ${contract.period}s → ${how}`)
  }
  if (mode === 'film') {
    info(`  scroll film · ${(design.hold ?? 0.6).toFixed(1)}s hold at each end`)
  }
  info(`  ${'still.webp'.padEnd(10)} ${kb(fs.statSync(stillTmp).size)}`)
  for (const m of made) {
    info(`  ${path.basename(m.file).padEnd(12)} ${kb(m.bytes)}  (crf ${m.crf})`)
    // a film is a detail-page artefact, so its budget is not a tile's
    const budget = mode === 'film'
      ? (m.name === 'thumb' ? 900 * 1024 : 3 * 1024 * 1024)
      : m.maxBytes
    if (m.bytes > budget) info(`  ! ${m.name} over ${kb(budget)} - raise crf or drop frames`)
  }
  if (filmPoster) info(`  ${path.basename(filmPoster).padEnd(12)} ${kb(fs.statSync(filmPoster).size)}`)
  if (seam) {
    const verdict = seam.gap < 6 ? 'joins cleanly' : 'the wrap is a worse step than a normal frame — crossfade it'
    info(`  seam ${seam.join.toFixed(1)} dB vs ${seam.normal.toFixed(1)} dB between frames — ${verdict}`)
  }
  if (mode === 'still') info('  still only — page has no __capture (see the capture-mode skill)')
  const headline = manifest.film?.keys?.thumb || keys.thumb || keys.still
  info(`  keys → ${headline}`)
}

if (browser) await browser.close()
