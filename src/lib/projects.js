import { useEffect, useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import { isMotion, motionTile, normalizeDesignRow } from './designs'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

const client =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey, { auth: { persistSession: false } })
    : null

let cache = null
let inflight = null

function normalize(row) {
  return {
    slug: row.slug,
    title: row.title,
    // Older rows predate the column; they are all whole builds.
    kind: row.kind === 'design' ? 'design' : 'project',
    category: row.category,
    excerpt: row.excerpt,
    date: row.date,
    tags: Array.isArray(row.tags) ? row.tags : [],
    liveUrl: row.live_url || '',
    coverPalette: row.cover_palette ?? 0,
    coverFit: row.cover_fit === 'contain' ? 'contain' : 'cover',
    screenshots: Array.isArray(row.screenshots) ? row.screenshots : [],
    // motion is opt-in: null means the design is a still, exactly as before
    preview: row.preview ?? null,
    palette: Array.isArray(row.palette) ? row.palette : [],
    fonts: Array.isArray(row.fonts) ? row.fonts : [],
    stack: Array.isArray(row.stack) ? row.stack : [],
    story: Array.isArray(row.story) ? row.story : [],
  }
}

/**
 * One read for both shelves.
 *
 * Projects and designs share `portfolio_projects` and differ only by `kind`, so
 * fetching them separately would mean two round trips for one page. The split
 * happens here, once, and both hooks read the same cache.
 *
 * There is no seed list behind this: the dashboard is the only source. An empty
 * designs array means the shelf is empty, which is a valid state until something
 * is published.
 */
export async function fetchPortfolio() {
  if (cache) return cache
  if (inflight) return inflight

  inflight = (async () => {
    try {
      if (client) {
        const { data, error } = await client
          .from('portfolio_projects')
          .select('slug, title, kind, category, excerpt, date, tags, live_url, cover_palette, cover_fit, screenshots, preview, palette, fonts, stack, story, published, site')
          .eq('published', true)
          .in('site', ['framestudio', 'all'])
          .order('sort_order', { ascending: true })
          .order('date', { ascending: false })

        if (!error && data) {
          const rows = data.map(normalize)
          cache = {
            projects: rows.filter((row) => row.kind !== 'design'),
            designs: rows.filter((row) => row.kind === 'design').map(normalizeDesignRow),
            // built from `rows`, before the kind split: motion can be a design
            // or a project, and normalizeDesignRow drops `tags` and `kind`
            motion: rows.filter(isMotion).map(motionTile),
          }
          return cache
        }
      }
    } catch {
      // fall through to the empty state
    }

    cache = { projects: [], designs: [], motion: [] }
    return cache
  })().finally(() => {
    inflight = null
  })

  return inflight
}

export function useProjects() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    fetchPortfolio().then((result) => {
      if (!cancelled) {
        setProjects(result.projects)
        setLoading(false)
      }
    })
    return () => {
      cancelled = true
    }
  }, [])

  return { projects, loading }
}

/**
 * The design shelf.
 *
 * Empty until the dashboard publishes something; there is no local fallback.
 * `loading` exists for the detail page, so a slug that exists in the database
 * waits for the read instead of 404-ing on first paint.
 */
export function useDesigns() {
  const [designs, setDesigns] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    fetchPortfolio().then((result) => {
      if (!cancelled) {
        setDesigns(result.designs)
        setLoading(false)
      }
    })
    return () => {
      cancelled = true
    }
  }, [])

  return { designs, loading }
}

/**
 * The motion index — pieces tagged `motion` that also have a clip.
 *
 * Same cached read as everything else on the portfolio, so this hook costs no
 * request. Empty means nothing is tagged yet, not that the read failed.
 */
export function useMotion() {
  const [motion, setMotion] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    fetchPortfolio().then((result) => {
      if (!cancelled) {
        setMotion(result.motion)
        setLoading(false)
      }
    })
    return () => {
      cancelled = true
    }
  }, [])

  return { motion, loading }
}

export function categoriesOf(projects) {
  const order = ['Websites', 'Bots', 'Dashboards']
  const set = new Set((projects || []).map((p) => p.category))
  const cats = []
  order.forEach((c) => {
    if (set.has(c)) cats.push(c)
  })
  set.forEach((c) => {
    if (!order.includes(c)) cats.push(c)
  })
  return cats
}
