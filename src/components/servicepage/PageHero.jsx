import { Link } from 'react-router-dom'
import { ArrowRight, MessageCircle } from 'lucide-react'
import { WHATSAPP, contactHref } from '../../lib/serviceLinks'

/**
 * The hero on every `/services/<slug>` page.
 *
 * Left: the headline, the lead, and two doors out (a scope request, WhatsApp).
 * Right: a spec card built from the registry — price, timeline and the two
 * facts that decide the job. The card is the reason these pages do not need a
 * screenshot in the hero: a buyer's first question is "what does it cost and how
 * long", and a photograph of a laptop answers neither.
 */
export default function PageHero({ page }) {
  return (
    <section className="relative overflow-hidden bg-ink pt-28 pb-16 md:pt-36 md:pb-24">
      <div className="absolute inset-0 bg-[radial-gradient(110%_90%_at_50%_0%,#1a0e0a_0%,#0b0b0b_55%)]" />
      <div className="absolute -top-10 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-accent/[0.10] blur-[140px]" />

      <div className="relative z-10 mx-auto max-w-[1400px] px-6 md:px-10 lg:px-16">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
          <div data-hero className="lg:col-span-7">
            <Link
              to="/services"
              className="font-mono text-[10px] uppercase tracking-[0.22em] text-paper/40 transition-colors hover:text-accent"
            >
              Services
            </Link>

            <h1 className="mt-5 font-display text-[2.6rem] font-semibold leading-[0.98] tracking-[-0.03em] text-paper text-balance md:text-[3.4rem] lg:text-[3.7rem]">
              {page.h1.before}
              <span className="accent-italic text-accent">{page.h1.accent}</span>
              {page.h1.after}
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-relaxed text-paper/55">{page.lead}</p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                to={contactHref(page)}
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-accent px-7 py-4 text-base font-semibold text-ink transition-colors hover:bg-accent-deep"
              >
                Ask for a scope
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

          <div data-hero className="lg:col-span-5">
            <dl className="rounded-3xl border border-paper/10 bg-paper/[0.04] p-6 md:p-7">
              {page.spec.map((row) => (
                <div
                  key={row.label}
                  className="flex items-baseline justify-between gap-4 border-b border-paper/[0.08] py-3 first:pt-0 last:border-0 last:pb-0"
                >
                  <dt className="font-mono text-[9px] uppercase tracking-[0.16em] text-paper/35">
                    {row.label}
                  </dt>
                  <dd className="text-right text-[13px] font-semibold leading-snug text-paper/85">
                    {row.value}
                  </dd>
                </div>
              ))}
              <p className="mt-4 font-mono text-[9px] uppercase leading-relaxed tracking-[0.14em] text-paper/30">
                Fixed quote in writing · 50% deposit, balance on delivery
              </p>
            </dl>
          </div>
        </div>
      </div>
    </section>
  )
}
