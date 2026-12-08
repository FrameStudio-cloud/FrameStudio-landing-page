/**
 * The products FrameStudio builds and runs itself.
 *
 * This is a shelf, not a roadmap: one row per product, and a row only exists
 * once there is something real behind it. Keel has its own page on this site;
 * RovK20 lives on its own domain, so its row carries an absolute `href`.
 *
 * Rules that keep the page honest:
 * - A `to` is a route in this app, an `href` is a product with its own domain.
 *   A row with neither is not a link at all — still the rule for anything
 *   planned but unbuilt, because a row that looks clickable and goes nowhere is
 *   the one thing this page must never ship.
 * - No invented features, figures or launch dates for a product that has not
 *   shipped. Nothing here says "coming soon" as a selling point.
 * - No prices live here. Keel's plans live in `src/lib/keel.js` and the
 *   dashboard's price list owns the figures a customer reads; copying one onto
 *   this page would give it a second place to drift.
 * - Client work is not a product. It belongs on `/portfolio`, and this page
 *   says so rather than growing a fourth row of case studies.
 */

export const PRODUCTS = [
  {
    id: 'keel',
    name: 'Keel',
    kind: 'Shop dashboard',
    line: 'The counter, the stock and the storefront in one place: a barcode becomes a sale, M-Pesa confirms itself, and the numbers are already counted.',
    status: 'Live',
    live: true,
    to: '/keel',
    cta: 'Read the Keel page',
  },
  {
    id: 'rovk20',
    name: 'RovK20',
    kind: 'Invoice maker',
    line: 'The invoice after the sale, without the fight: pick one of eight print-ready layouts, fill in the client and the work, and download an A4 PDF. Free, no account, and nothing leaves the browser.',
    status: 'Live',
    live: true,
    href: 'https://rovk20.framestudio.co.ke',
    cta: 'Open RovK20',
  },
]
