/**
 * Design rows → design pages.
 *
 * Designs are posted in the FrameStudio dashboard, not here: they live in
 * `portfolio_projects` with `kind = 'design'`, alongside the projects, and the
 * site reads them through `useDesigns()` in lib/projects.js. There is no local
 * list to fall back to — an empty table means an empty shelf, and the way to
 * fill it is to publish a design from the dashboard.
 *
 * The table was built for projects, so this is where the two differ:
 * `category` is the section type, `screenshots` are the screens, `story` is the
 * thinking, `stack` is what it was built with, `cover_fit` is how the card crops
 * the first image, and `live_url` is the page the section lives on.
 *
 * Shape a design ends up in:
 *   slug, title, type, date, year, page, path, liveUrl, cover, coverFit,
 *   excerpt, screens: [{ src, title, caption }], notes, palette, fonts, tools
 */

export function normalizeDesignRow(row) {
  const shots = Array.isArray(row.screenshots) ? row.screenshots.filter((s) => s?.url) : []
  const path = row.liveUrl || ''
  const preview = normalizePreview(row.preview)

  return {
    slug: row.slug,
    title: row.title,
    type: row.category || 'Section',
    date: (row.date || '').slice(0, 10),
    year: (row.date || '').slice(0, 4),
    page: pageLabel(path),
    path,
    liveUrl: path,
    // the still is the clip's frame 0, so the resting image and the poster are
    // the same file — they cannot drift apart
    cover: preview?.poster || shots[0]?.url || '',
    coverFit: row.coverFit === 'contain' ? 'contain' : 'cover',
    excerpt: row.excerpt || '',
    screens: shots.map((s) => ({ src: s.url, title: s.title, caption: s.caption })),
    preview,
    notes: Array.isArray(row.story) ? row.story : [],
    palette: Array.isArray(row.palette) ? row.palette : [],
    fonts: Array.isArray(row.fonts) ? row.fonts : [],
    tools: Array.isArray(row.stack) ? row.stack : [],
  }
}

/**
 * Facet tags are machine-facing: they decide which collections a piece appears
 * in and which pages claim it. They are lowercase and come from this fixed set.
 * Everything else is a *label* — `Ceramics`, `Kenya`, `Hero study` — and is
 * shown as written.
 *
 * The rule exists because tags are otherwise free text. Routing off free text
 * breaks the first time someone types `Motion` or `motion `, and it breaks
 * silently: the page just quietly loses a piece.
 *
 * Facets are never rendered as chips. `motion` is a route, not a description.
 */
export const FACET_TAGS = new Set(['motion', 'animation', 'website-section', 'hero'])

const isFacet = (tag) => FACET_TAGS.has(String(tag).trim().toLowerCase())

/** The tags a reader should see. Facets are filtered out. */
export function labelTags(tags) {
  return (Array.isArray(tags) ? tags : []).filter((tag) => !isFacet(tag))
}

/** One tile shape for the motion grid, whichever kind the row is. */
export function motionTile(row) {
  const isDesign = row.kind === 'design'
  const preview = normalizePreview(row.preview)

  return {
    slug: row.slug,
    href: isDesign ? `/portfolio/designs/${row.slug}` : `/portfolio/${row.slug}`,
    title: row.title,
    type: row.category || (isDesign ? 'Section' : 'Build'),
    excerpt: row.excerpt || '',
    preview,
    loop: Boolean(preview?.loop),
    seconds: preview?.ms ? Math.round(preview.ms / 100) / 10 : null,
  }
}

/**
 * Is this piece presented as motion, and is there something to play?
 *
 * Both tests, deliberately. The tag is the editorial claim — a piece can be
 * tagged before its clip exists. The preview is the fact. Requiring only the
 * tag puts a tile on the page that never moves; requiring only the clip puts
 * client work on a showcase nobody curated.
 */
export function isMotion(row) {
  const tags = Array.isArray(row?.tags) ? row.tags : []
  const preview = normalizePreview(row?.preview)
  // a film alone does not make a card that moves — the tile needs a clip
  return Boolean(preview && (preview.thumb || preview.hero)) &&
    tags.some((tag) => String(tag).trim().toLowerCase() === 'motion')
}

/**
 * Media base. Rows hold **keys**, not URLs — `designs/melius-hero/9f3c2a`. That
 * one decision means moving from the repo to Supabase Storage to R2 is an env
 * var, not a migration across every row.
 *
 *   VITE_MEDIA_BASE unset + no Supabase → '' (files served from public/)
 *   VITE_MEDIA_BASE unset + Supabase    → the public `portfolio` bucket
 *   VITE_MEDIA_BASE set                 → whatever CDN is in front today
 */
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || ''
const MEDIA_BASE = (
  import.meta.env.VITE_MEDIA_BASE ||
  (SUPABASE_URL ? `${SUPABASE_URL}/storage/v1/object/public/portfolio` : '')
).replace(/\/$/, '')

export function mediaUrl(key) {
  if (!key) return ''
  if (/^(https?:)?\/\//.test(key) || key.startsWith('/')) return key
  return `${MEDIA_BASE}/${key}`
}

/**
 * A design's motion, as stored. Accepts the capture manifest's shape
 * (`{ keys: { thumb, hero, still }, mode, seconds }`) or the same keys flattened
 * onto the row, because the dashboard will write one and the script prints the
 * other and neither should need transforming by hand.
 *
 * Returns null when there is no clip — which is a design that has not been
 * captured, not an error.
 */
export function normalizePreview(raw) {
  if (!raw || typeof raw !== 'object') return null
  const src = raw.keys && typeof raw.keys === 'object' ? raw.keys : raw

  const url = (name) => mediaUrl(src[name])
  const thumb = url('thumb')
  const hero = url('hero')

  // a film is a detail-page artefact; a row can have one without a card clip
  const filmKeys = raw.film?.keys
  const film = filmKeys
    ? {
        hero: mediaUrl(filmKeys.hero),
        thumb: mediaUrl(filmKeys.thumb || filmKeys.hero),
        poster: mediaUrl(filmKeys.poster),
        seconds: Number(raw.film.seconds) || null,
      }
    : null

  if (!thumb && !hero && !film) return null

  return {
    thumb: thumb || hero || '',
    hero: hero || thumb || '',
    poster: url('still') || url('poster'),
    loop: raw.mode === 'loop',
    ms: Number(raw.ms || (raw.seconds ? raw.seconds * 1000 : 0)) || null,
    film,
  }
}

/** The URL as a label: "framestudio.co.ke/seo", not "https://www.…". */
export function pageLabel(url) {
  if (!url) return ''
  try {
    const parsed = new URL(url)
    const path = parsed.pathname === '/' ? '' : parsed.pathname.replace(/\/$/, '')
    return `${parsed.host.replace(/^www\./, '')}${path}`
  } catch {
    return url.replace(/^https?:\/\//, '').replace(/^www\./, '')
  }
}
