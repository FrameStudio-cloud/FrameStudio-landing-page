import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Check, FileCheck2, MessageCircle } from 'lucide-react'
import { getServicePage } from '../../lib/servicePages'
import { WHATSAPP, contactHref } from '../../lib/serviceLinks'

/**
 * Shared furniture for every `/services/<slug>` page.
 *
 * These are deliberately plain: a service page's value is in the copy and the
 * one object it shows, not in another card grid. The only things here that
 * carry weight are `AnswerBox` (the quotable paragraph) and `Included` (the
 * checklist that includes what is *not* in the job).
 */

/** Sibling destinations that are real pages but are not service pages. */
const EXTRA_PAGES = {
  seo: { label: 'SEO & visibility', desc: 'Search, Maps and what the AI answers say.' },
  keel: { label: 'Keel', desc: 'The shop dashboard we built and run.' },
  pricing: { label: 'Pricing', desc: 'Every figure, in one place.' },
}

function resolveRelated(key) {
  const page = getServicePage(key)
  if (page) return { to: `/services/${page.slug}`, label: page.label, desc: page.navDesc }
  const extra = EXTRA_PAGES[key]
  return extra ? { to: `/${key}`, ...extra } : null
}

/**
 * The direct answer. Forty to fifty-five words, no marketing voice, placed
 * immediately under the hero so a snippet or an assistant has one clean
 * paragraph to quote. It is the only block allowed to repeat the headline.
 *
 * It is the one accent fill on the page: ink text on the accent, which is the
 * only pairing the design system allows for a filled block. Anything more and
 * the page starts shouting.
 */
export function AnswerBox({ children }) {
  return (
    <div className="rounded-3xl bg-accent p-6 md:p-9">
      <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink/55">
        The short answer
      </p>
      <p className="mt-3 max-w-[70ch] text-[17px] font-medium leading-relaxed text-ink md:text-lg">
        {children}
      </p>
    </div>
  )
}

/** Countable deliverables beside the exclusions. The exclusions are the point. */
export function Included({ page }) {
  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-14">
      <div className="lg:col-span-7">
        <h2 className="font-display text-xl font-semibold tracking-[-0.02em] text-ink md:text-2xl">
          {page.includedLead}
        </h2>
        <ul className="mt-5 space-y-3">
          {page.deliverables.map((item) => (
            <li key={item} className="flex items-start gap-3 text-[15px] leading-relaxed text-ink-soft">
              <Check
                size={16}
                strokeWidth={3}
                className="mt-1 shrink-0 text-accent"
                aria-hidden="true"
              />
              {item}
            </li>
          ))}
        </ul>
      </div>

      <div className="lg:col-span-5">
        <div className="rounded-2xl border border-ink/10 p-5 md:p-6">
          <h2 className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink/40">
            Not included
          </h2>
          <ul className="mt-4 space-y-2.5">
            {page.excluded.map((item) => (
              <li key={item} className="text-[13px] leading-relaxed text-ink/60">
                <span className="mr-2 text-ink/25" aria-hidden="true">
                  —
                </span>
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-5 border-t border-ink/10 pt-4 text-[12px] leading-relaxed text-ink/45">
            Anything on this list can still be quoted — it is simply a different job, priced
            separately and in writing.
          </p>
        </div>
      </div>
    </div>
  )
}

/**
 * Wraps the one object a page shows, and says out loud that it is drawn.
 * A drawing of a dashboard that could be mistaken for a screenshot is the same
 * lie as a fake testimonial.
 */
export function ObjectFrame({ caption, children }) {
  return (
    <figure className="m-0">
      <div className="rounded-3xl border border-ink/10 bg-paper p-4 md:p-7">{children}</div>
      <figcaption className="mt-3 flex items-start gap-2 font-mono text-[9px] uppercase leading-relaxed tracking-[0.14em] text-ink/35">
        <span aria-hidden="true">◦</span>
        {caption}
      </figcaption>
    </figure>
  )
}

/**
 * The one figure the page prints, and the door to the rest of them.
 *
 * The second accent fill on the page, and the last one: the answer at the top
 * and the price at the bottom are the two things a buyer came for, so they get
 * the loud voice and everything between them stays quiet.
 */
export function PriceHandoff({ page }) {
  return (
    <div className="rounded-3xl bg-accent p-6 md:p-9">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink/60">
            What it costs
          </p>
          <p className="mt-2 font-display text-[2rem] font-semibold leading-none tracking-[-0.03em] text-ink md:text-[2.6rem]">
            <span className="mr-2 align-middle font-mono text-[11px] font-normal uppercase tracking-[0.14em] text-ink/60">
              {page.price.prefix}
            </span>
            {page.price.value}
          </p>
          <p className="mt-3 max-w-[52ch] text-sm leading-relaxed text-ink/80">{page.price.note}</p>
        </div>

        <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
          <Link
            to={contactHref(page)}
            className="group inline-flex items-center justify-center gap-2 rounded-full bg-ink px-6 py-3.5 text-sm font-semibold text-paper transition-colors hover:bg-paper hover:text-ink"
          >
            Ask for a scope
            <ArrowRight
              size={16}
              className="transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
          <Link
            to="/pricing"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-ink/30 px-6 py-3.5 text-sm font-semibold text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"
          >
            Every price
          </Link>
        </div>
      </div>

      <p className="mt-6 flex items-center gap-2 border-t border-ink/20 pt-4 font-mono text-[9px] uppercase tracking-[0.16em] text-ink/60">
        <FileCheck2 size={13} aria-hidden="true" />
        A written scope and a fixed price before work starts
      </p>
    </div>
  )
}

/**
 * The accent link card, used by both the proof row and the "next" row so the
 * two can never drift into slightly different versions of the same tile.
 *
 * Ink text on the accent, with the arrow in an ink circle: a 3-up grid of accent
 * needs one point of dark in each tile or it reads as a wall of orange.
 */
export function AccentLinkCard({ to, label, desc }) {
  return (
    <Link
      to={to}
      className="group flex items-start justify-between gap-3 rounded-2xl bg-accent p-5 transition-colors hover:bg-accent-deep"
    >
      <span className="min-w-0">
        <span className="block font-display text-base font-semibold text-ink">{label}</span>
        <span className="mt-1 block text-[13px] leading-snug text-ink/70">{desc}</span>
      </span>
      <span
        aria-hidden="true"
        className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink text-accent transition-transform motion-reduce:transition-none group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
      >
        <ArrowUpRight size={14} />
      </span>
    </Link>
  )
}

/** Two siblings plus one deeper read. Never a dead end. */
export function RelatedServices({ page }) {
  const items = page.related.map(resolveRelated).filter(Boolean)

  return (
    <div>
      <h2 className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink/40">
        Next, if it is not this one
      </h2>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {items.map((item) => (
          <AccentLinkCard key={item.to} to={item.to} label={item.label} desc={item.desc} />
        ))}
      </div>
    </div>
  )
}

export function CloseCta({ page }) {
  return (
    <section className="relative overflow-hidden bg-ink py-20 md:py-24">
      <div className="absolute inset-0 bg-[radial-gradient(90%_80%_at_50%_0%,#1a0e0a_0%,#0b0b0b_60%)]" />
      <div className="relative z-10 mx-auto max-w-[1400px] px-6 md:px-10 lg:px-16">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div data-reveal className="max-w-xl">
            <h2 className="font-display text-[2rem] font-semibold leading-[1.02] tracking-[-0.03em] text-paper text-balance md:text-4xl lg:text-[3.1rem]">
              Tell us the problem, not the <span className="accent-italic text-accent">brief</span>.
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-paper/55">
              What is costing you money today — the missed calls, the payments you cannot match,
              the site nobody finds. You get a written scope and a fixed price, or an honest
              recommendation to do something cheaper.
            </p>
          </div>

          <div data-reveal className="flex flex-col gap-3 sm:flex-row md:shrink-0">
            <Link
              to={contactHref(page)}
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-accent px-7 py-4 text-base font-semibold text-ink transition-colors hover:bg-accent-deep"
            >
              Start your project
              <ArrowRight
                size={18}
                className="transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
            <a
              href={WHATSAPP}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-paper/15 px-7 py-4 text-base font-semibold text-paper transition-colors hover:border-accent/60 hover:text-accent"
            >
              <MessageCircle size={18} aria-hidden="true" />
              WhatsApp
            </a>
          </div>
        </div>

        <p className="mt-10 font-mono text-[9px] uppercase tracking-[0.16em] text-paper/25">
          Replies within one working day · M-Pesa accepted · Nairobi, Kenya
        </p>
      </div>
    </section>
  )
}
