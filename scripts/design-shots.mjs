/**
 * Refreshes the section captures used by the design gallery on /portfolio.
 *
 * Every tile in that gallery is a real section of a real page, photographed at
 * 1440px — not a mockup and not a render. Reduced motion is forced so GSAP
 * reveals never catch the camera mid-fade, and the fixed nav plus the chat
 * launcher are hidden because the gallery frame is the only chrome a tile needs.
 *
 *   npm run designs:shot
 *   SITE_URL=http://localhost:5200 npm run designs:shot
 *
 * Add a row to SHOTS (and a matching entry in src/lib/designs.js) when a new
 * section is worth showing.
 */
import fs from 'node:fs'
import path from 'node:path'
import puppeteer from 'puppeteer'

const BASE = (process.env.SITE_URL || 'http://localhost:5173').replace(/\/$/, '')
const OUT_DIR = path.resolve('public/designs')

const SHOTS = [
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

let browser
try {
  browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] })
} catch {
  for (const executablePath of candidates) {
    try {
      browser = await puppeteer.launch({ headless: true, executablePath, args: ['--no-sandbox'] })
      break
    } catch {
      // try the next candidate
    }
  }
}

if (!browser) {
  console.error('No browser available. Set PUPPETEER_EXECUTABLE_PATH.')
  process.exit(1)
}

fs.mkdirSync(OUT_DIR, { recursive: true })

const page = await browser.newPage()
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 })
// The finished state of every section, never a frame of its entrance.
await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])

for (const shot of SHOTS) {
  await page.goto(`${BASE}${shot.route}`, { waitUntil: 'networkidle0' })

  await page.evaluate(() => {
    document.querySelectorAll('nav').forEach((nav) => {
      nav.style.display = 'none'
    })
    document.querySelectorAll('body *').forEach((el) => {
      const style = getComputedStyle(el)
      if (style.position === 'fixed' && Number.parseInt(style.zIndex, 10) >= 30) {
        el.style.display = 'none'
      }
    })
  })

  const handle = await page.evaluateHandle((config) => {
    if (config.selector) return document.querySelector(config.selector)
    return document.querySelectorAll('section')[config.section] || null
  }, shot)

  const target = handle.asElement()
  if (!target) {
    console.error(`SKIPPED ${shot.file}: no section on ${shot.route}`)
    await handle.dispose()
    continue
  }

  await target.evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }))
  await new Promise((resolve) => setTimeout(resolve, 400))

  const out = path.join(OUT_DIR, `${shot.file}.png`)
  await target.screenshot({ path: out })
  await handle.dispose()

  const { size } = fs.statSync(out)
  console.log(`Wrote ${path.relative(process.cwd(), out)} (${Math.round(size / 1024)} kB)`)
}

await browser.close()
