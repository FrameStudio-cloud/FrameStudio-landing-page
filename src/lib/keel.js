/**
 * Keel, as this site describes it.
 *
 * Keel has its own site at keel.framestudio.co.ke with the full feature list,
 * FAQ and help centre. `/keel` here is the studio's page about the product —
 * proof, story and the offer — and it links out for detail rather than
 * duplicating it. Two copies of the same copy would compete in search and
 * drift within a month.
 *
 * The plan figures live here and are imported by `/pricing` too, so the two
 * pages cannot disagree about what Keel costs. If the product's pricing
 * changes, this file changes once.
 *
 * Rules that keep the page honest:
 * - Nothing here is a claim the product site does not make. If a feature is
 *   still "coming soon" there, it does not belong in a price card.
 * - No invented customers, quotes or metrics. The testimonials on the product
 *   site are placeholders, so none of them appear on this page.
 * - `public/keel/dashboard.webp` is a real capture of the dashboard, captioned
 *   with the shop it shows. It is the only photograph on the page.
 */

export const KEEL_URL = 'https://keel.framestudio.co.ke'
export const KEEL_CASE_STUDY = '/portfolio/keel'

export const KEEL_PLANS = [
  {
    id: 'free',
    name: 'Free',
    amount: 0,
    period: 'forever',
    desc: 'Everything you need to run your shop day-to-day.',
    features: [
      'Sales & inventory tracking',
      'Service orders & expenses',
      'Customer management',
      'Stock alerts & reports',
      'Invoicing, QR codes & marketing',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    amount: 1000,
    period: '/month',
    desc: 'Everything in Free plus a website, bots, and advanced tools.',
    features: [
      'Custom website & storefront',
      'Keel Assistant',
      'M-Pesa STK push & reconciliation',
      'Online invoice payments',
      'P&L reports & data export',
      'AI captions & Telegram bot',
      'Website analytics',
    ],
    featured: true,
  },
]

/** The four jobs the dashboard does, in the order a shop owner meets them. */
export const KEEL_JOBS = [
  {
    verb: 'Sell',
    line: 'Card, spreadsheet or counter mode. A barcode scan becomes a line, a receipt and a sale.',
    tag: 'Sales · till · receipts',
  },
  {
    verb: 'Stock',
    line: 'Counts itself on every sale, then names what to reorder and what to discount.',
    tag: 'Inventory · alerts · slow movers',
  },
  {
    verb: 'Get paid',
    line: 'M-Pesa at the counter, invoice links for the rest. Both confirm themselves.',
    tag: 'STK push · invoices · deposits',
  },
  {
    verb: 'Ask',
    line: 'Your real numbers in a chat — and it asks before it writes anything.',
    tag: 'Assistant · Pro',
  },
]

/** Mono spec sheet at the end of the page: the engineering, for the people who read it. */
export const KEEL_STACK = [
  { label: 'Interface', value: 'React · Tailwind · one layout, phone to laptop' },
  { label: 'Data', value: 'Supabase, multi-tenant — one deployment, many shops' },
  { label: 'Payments', value: 'M-Pesa STK push · Paystack for cards' },
  { label: 'Assistant', value: 'Groq, answering from the shop’s own records' },
  { label: 'Delivery', value: 'Installable PWA, offline-ready' },
  { label: 'Hosting', value: 'Vercel · built and run from Kenya' },
]

/** Shops whose storefronts Keel publishes. All three are live. */
export const KEEL_SHOPS = [
  { name: 'Ancyluxe', kind: 'Florist · Nairobi', url: 'https://ancyluxe.vercel.app/' },
  { name: 'Jikoni 254', kind: 'Grill house · Westlands', url: 'https://jikoni-254.vercel.app/' },
  { name: 'Mistari', kind: 'Kikoi house · Mombasa', url: 'https://mistari-phi.vercel.app/' },
]
