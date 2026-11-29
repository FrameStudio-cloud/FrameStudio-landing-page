import { createClient } from '@supabase/supabase-js'

/**
 * The price list, read from the dashboard — the only place it is edited now.
 *
 * One door: the `get_public_pricing` RPC, executable by `anon`, which returns
 * the newest *published* payload and nothing else. The landing never touches
 * `pricing_items`, so a price being typed into the dashboard at 11pm cannot
 * appear here until somebody presses Publish.
 *
 * Its own client rather than a shared one, for the same reason `invoiceApi.js`
 * has its own: this is a public page and has no business owning a session.
 */

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

const client =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey, { auth: { persistSession: false } })
    : null

const RPC = 'get_public_pricing'

/**
 * Returns `{ status, categories, publishedAt? }`.
 *
 *   ok           — the list, grouped by category, in the order it was published
 *   empty        — nothing has been published yet (`null` from the RPC)
 *   unavailable  — no env vars, or the RPC is not deployed
 *   error        — the request was attempted and failed
 *
 * `empty` and `error` render the same block on the page but stay distinct here:
 * one means "we have not published", the other means "we could not read", and
 * only the second is worth a console warning when somebody reports the page
 * looks wrong.
 */
export async function loadPricing() {
  if (!client) return { status: 'unavailable', categories: [] }

  try {
    const { data, error } = await client.rpc(RPC)

    if (error) {
      // PGRST202 = function not found: the migration has not been applied.
      if (error.code === 'PGRST202' || error.code === '404') {
        return { status: 'unavailable', categories: [] }
      }
      return { status: 'error', categories: [], reason: error.message }
    }

    // Null means "nothing published yet", which is a different fact from "we
    // sell nothing" — the RPC says so deliberately.
    if (!data) return { status: 'empty', categories: [] }

    const categories = (data.categories || []).filter(
      (category) => Array.isArray(category.items) && category.items.length > 0
    )

    if (categories.length === 0) return { status: 'empty', categories: [] }

    return {
      status: 'ok',
      categories,
      currency: data.currency || 'KES',
      publishedAt: data.published_at || null,
    }
  } catch (err) {
    return { status: 'error', categories: [], reason: err?.message }
  }
}

/**
 * One request per page load, shared by everything that prints a figure.
 *
 * `/pricing` wants the grouped list; a service page wants one card by name. Two
 * calls to the same RPC for one page is a waste and a chance for the two to
 * disagree mid-flight, so both go through here.
 *
 * The promise is cached, not the result: a failure is not retried forever, and a
 * successful read is not re-fetched on every mount within the visit.
 */
let sharedRequest = null
let sharedResult = null

export function loadPricingShared() {
  if (!sharedRequest) {
    sharedRequest = loadPricing().then((result) => {
      sharedResult = result
      return result
    })
  }
  return sharedRequest
}

/**
 * Whatever the shared request has already returned, or null.
 *
 * A page that mounts after the first fetch can render the real figure on its
 * first frame instead of flashing the fallback for a few hundred milliseconds.
 */
export function getCachedPricing() {
  return sharedResult
}

/** For tests and the rare page that must re-read after a publish. */
export function resetPricingCache() {
  sharedRequest = null
  sharedResult = null
}
