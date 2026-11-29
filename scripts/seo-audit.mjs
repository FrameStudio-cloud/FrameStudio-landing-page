/**
 * The SEO check that no test suite performs.
 *
 * Reads the prerendered `dist/` and reports problems only: a missing title,
 * description or canonical, a page with more than one `<h1>`, an over-long
 * description, duplicate titles, and which pages carry no structured data.
 *
 * Run after `npm run build:prerender`:
 *
 *   node scripts/seo-audit.mjs
 *
 * Exits non-zero when something is wrong, so it can be wired into CI later. The
 * one thing it cannot check is whether the JSON-LD is *correct* — it only says
 * whether a page has any.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')

const DESC_MAX = 165
const TITLE_MAX = 65

if (!fs.existsSync(dist)) {
  console.error('No dist/ — run `npm run build:prerender` first.')
  process.exit(1)
}

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full, out)
    else if (entry.name === 'index.html') out.push(full)
  }
  return out
}

const rows = []
const titles = new Map()

for (const file of walk(dist)) {
  const html = fs.readFileSync(file, 'utf8')
  const route = '/' + path.relative(dist, path.dirname(file)).replace(/\\/g, '/')
  const pick = (re) => (html.match(re) || [, ''])[1]

  const row = {
    route,
    title: pick(/<title>([^<]*)<\/title>/),
    description: pick(/<meta name="description" content="([^"]*)"/),
    canonical: pick(/<link rel="canonical" href="([^"]*)"/),
    robots: pick(/<meta name="robots" content="([^"]*)"/),
    h1: (html.match(/<h1[^>]*>/g) || []).length,
    jsonLd: (html.match(/application\/ld\+json/g) || []).length,
  }

  rows.push(row)
  if (row.title) titles.set(row.title, (titles.get(row.title) || 0) + 1)
}

const problems = []

for (const row of rows) {
  const issues = []
  if (!row.title) issues.push('no title')
  else if (row.title.length > TITLE_MAX) issues.push(`title ${row.title.length} chars`)
  if (!row.description) issues.push('no description')
  else if (row.description.length > DESC_MAX) issues.push(`description ${row.description.length} chars`)
  if (!row.canonical) issues.push('no canonical')
  if (row.h1 !== 1) issues.push(`${row.h1} h1 tags`)
  if (issues.length) problems.push(`${row.route.padEnd(44)} ${issues.join(', ')}`)
}

const duplicates = [...titles].filter(([, count]) => count > 1)
const noSchema = rows.filter((row) => row.jsonLd === 0).map((row) => row.route)
const noindex = rows.filter((row) => row.robots)

console.log(`\n${rows.length} prerendered pages\n`)

console.log(`Problems (${problems.length})`)
for (const line of problems) console.log('  ' + line)
if (!problems.length) console.log('  none')

console.log(`\nDuplicate titles (${duplicates.length})`)
for (const [title, count] of duplicates) console.log(`  ${count}x ${title}`)
if (!duplicates.length) console.log('  none')

console.log(`\nPages with no JSON-LD (${noSchema.length})`)
for (const route of noSchema) console.log('  ' + route)
if (!noSchema.length) console.log('  none')

console.log(`\nNoindex pages (${noindex.length})`)
for (const row of noindex) console.log(`  ${row.route}  [${row.robots}]`)
if (!noindex.length) console.log('  none (the transactional pages are not prerendered)')

console.log('')
process.exit(problems.length || duplicates.length ? 1 : 0)
