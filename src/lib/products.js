/**
 * The products FrameStudio builds and runs itself.
 *
 * This is a shelf, not a roadmap: one row per product, and a row only exists
 * once there is something real behind it. Keel is live and has its own page;
 * RovK20 is in build, so it gets a name and a status chip and no link — a dead
 * link to a page that does not exist is worse than no link at all.
 *
 * Rules that keep the page honest:
 * - No invented features, figures or launch dates for a product that has not
 *   shipped. RovK20 says it is in build because that is all that is true today.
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
    kind: 'In build',
    line: 'A second studio product, still being built. It gets a page the day there is something real to show, not before.',
    status: 'In build',
    live: false,
    to: null,
  },
]
