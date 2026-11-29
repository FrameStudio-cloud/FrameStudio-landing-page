import { useEffect, useState } from 'react'
import { getCachedPricing, loadPricingShared } from './pricingApi'

/**
 * The read side of the price list.
 *
 * The dashboard owns every figure; this file is how a page asks for one. Pages
 * name a card (`'Starter'`, `'Ordering bot'`, `'Care'`) and print whatever
 * `price_label` the dashboard published — never a number typed here.
 *
 * Rules, matching `docs/pricing.md`:
 * - Print `price_label` and `period_label`. Do not format `amount`: the same
 *   column means "KSh 7,000", "From KSh 10,000", "KSh 25,000 – 60,000" and
 *   "Let's talk" depending on `price_mode`, and arithmetic on it gets three of
 *   those wrong.
 * - A missing card is not an error. The caller passes the literal it printed
 *   before the dashboard existed, and that is what renders — so a renamed card,
 *   an unpublished list or a dead RPC degrades to a slightly stale figure
 *   instead of an empty price block.
 * - Names match case-insensitively, because the dashboard field is free text.
 */

const EMPTY = { status: 'loading', byName: new Map() }

function buildIndex(result) {
  const byName = new Map()

  for (const category of result.categories || []) {
    for (const item of category.items || []) {
      if (!item?.name) continue
      byName.set(item.name.trim().toLowerCase(), item)
    }
  }

  return { status: result.status, byName, publishedAt: result.publishedAt || null }
}

/**
 * The whole list, indexed by card name. One fetch for the app.
 *
 * `status` starts as 'loading' so a caller can tell "not read yet" from "read
 * and absent" — the second is when the fallback should win.
 */
export function usePricingIndex() {
  // Seeded from an earlier visit in the same session, so the second page renders
  // the live figure on its first frame rather than the fallback.
  const [index, setIndex] = useState(() => {
    const cached = getCachedPricing()
    return cached ? buildIndex(cached) : EMPTY
  })

  useEffect(() => {
    let alive = true

    loadPricingShared().then((result) => {
      if (alive) setIndex(buildIndex(result))
    })

    return () => {
      alive = false
    }
  }, [])

  return index
}

/** A card's figure as published, or the caller's fallback. */
export function priceOf(index, cardName, fallback = '') {
  if (!cardName) return fallback
  const item = index.byName.get(String(cardName).trim().toLowerCase())
  return item?.price_label || fallback
}

/** The figure with its period, for a spec row: "KSh 3,000 per month". */
export function priceWithPeriod(index, cardName, fallback = '') {
  if (!cardName) return fallback
  const item = index.byName.get(String(cardName).trim().toLowerCase())
  if (!item?.price_label) return fallback
  return item.period_label ? `${item.price_label} ${item.period_label}` : item.price_label
}

/**
 * Fills `{price}` in a sentence with the live figure.
 *
 * The answer paragraph is the one piece of prose allowed to name a price — it is
 * what a snippet quotes — so it takes the figure through a token rather than
 * holding a second copy of it.
 */
export function withPrice(text, figure) {
  return String(text || '').replace(/\{price\}/g, figure)
}
