/**
 * The two doors out of every service page, in one place.
 *
 * Kept out of the component files because the lint rule for fast refresh wants
 * a module to export either components or plain values, not both — and these
 * are used by the hero, the close and the price block alike.
 */

export const WHATSAPP =
  'https://wa.me/254793302518?text=Hi%20FrameStudio%2C%20I%27d%20like%20to%20talk%20about%20a%20project.'

/**
 * The contact form pre-selects the plan and the service, so a CTA from a page
 * never lands a visitor on a blank form wondering what they clicked.
 */
export function contactHref(page) {
  const params = new URLSearchParams({ plan: page.plan, service: page.service })
  return `/contact?${params.toString()}`
}
