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
 *   slug, title, type, year, page, path, cover, coverFit, excerpt,
 *   screens: [{ src, title, caption }],
 *   notes:   [{ type: 'heading' | 'paragraph', text }],
 *   palette: [{ name, hex, role }],
 *   fonts:   [{ name, role, specimen }],
 *   tools:   ['React', …]
 */

export function normalizeDesignRow(row) {
  const shots = Array.isArray(row.screenshots) ? row.screenshots.filter((s) => s?.url) : []
  const path = row.liveUrl || ''

  return {
    slug: row.slug,
    title: row.title,
    type: row.category || 'Section',
    year: (row.date || '').slice(0, 4),
    page: pageLabel(path),
    path,
    cover: shots[0]?.url || '',
    coverFit: row.coverFit === 'contain' ? 'contain' : 'cover',
    excerpt: row.excerpt || '',
    screens: shots.map((s) => ({ src: s.url, title: s.title, caption: s.caption })),
    notes: Array.isArray(row.story) ? row.story : [],
    palette: Array.isArray(row.palette) ? row.palette : [],
    fonts: Array.isArray(row.fonts) ? row.fonts : [],
    tools: Array.isArray(row.stack) ? row.stack : [],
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
