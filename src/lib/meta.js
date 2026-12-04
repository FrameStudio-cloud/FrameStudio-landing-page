/**
 * Head-tag composition, in one place.
 *
 * The rules were previously applied by hand on every page and drifted: five
 * titles ran past the point Google truncates, three descriptions past the
 * documented ~158, and the blog/project suffixes were fixed strings appended to
 * whatever the dashboard held.
 *
 * Budgets are characters, not pixels. Google truncates on width, so a character
 * budget is approximate — but it is the only version a build can check.
 */

export const SITE = 'https://www.framestudio.co.ke'
export const DEFAULT_OG_IMAGE = `${SITE}/og-image.png`
export const DEFAULT_OG_ALT =
  'FrameStudio — websites, bots and dashboards for Kenyan businesses'

/** Titles are cut around 580px, which lands near 60–65 characters. */
export const TITLE_MAX = 65

/** The documented meta-description budget. */
export const DESC_MAX = 158

function truncate(text, max) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  const cut = clean.slice(0, max - 1)
  const space = cut.lastIndexOf(' ')
  const body = space > max * 0.5 ? cut.slice(0, space) : cut
  return `${body.trimEnd()}…`
}

/**
 * A title that fits, preferring to keep the brand.
 *
 * Order: the full suffix, then the short brand, then the page's own title, then
 * a word-boundary cut. Dropping `| The FrameStudio Journal` from a long post
 * keeps the words that matter and leaves the whole headline intact — which is
 * better than a suffix surviving and the topic being cut.
 */
export function pageTitle(base, suffix = 'FrameStudio', max = TITLE_MAX) {
  const title = String(base || '').replace(/\s+/g, ' ').trim()
  const candidates = [`${title} | ${suffix}`, `${title} | FrameStudio`, title]
  const fitting = candidates.find((candidate) => candidate.length <= max)
  return fitting || truncate(title, max)
}

/** A description that fits, cut at a word boundary and never mid-word. */
export function pageDescription(text, max = DESC_MAX) {
  return truncate(text, max)
}

/** Absolute URL for a local path or an already-absolute image URL. */
export function absoluteUrl(pathOrUrl) {
  const value = String(pathOrUrl || '').trim()
  if (!value) return ''
  const absolute = /^https?:\/\//i.test(value)
    ? value
    : `${SITE}${value.startsWith('/') ? '' : '/'}${value}`
  // Absolute paths are encoded too: `public/keel thumbnail.png` was once a real
  // filename with a space in it, and a space in an og:image is an invalid URL
  // that crawlers drop the card for. Filenames are hyphenated now, but the
  // encoding stays so the next one cannot reintroduce the bug.
  return encodeURI(absolute)
}
