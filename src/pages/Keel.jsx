import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Check, ExternalLink, MessageCircle } from 'lucide-react'
import { Mascot } from 'framestudio-mascot/react'
import PageMeta from '../components/PageMeta'
import KeelHero from '../components/keel/KeelHero'
import ShotFrame from '../components/keel/ShotFrame'
import AssistantDemo from '../components/keel/AssistantDemo'
import StkGuide from '../components/keel/StkGuide'
import SpecSheet from '../components/keel/SpecSheet'
import Ticker from '../components/keel/Ticker'
import ArtefactCards from '../components/keel/ArtefactCards'
import JobsCycle from '../components/keel/JobsCycle'
import Companion from '../components/keel/Companion'
import {
  KEEL_CASE_STUDY,
  KEEL_JOBS,
  KEEL_PLANS,
  KEEL_SHOPS,
  KEEL_URL,
} from '../lib/keel'

gsap.registerPlugin(ScrollTrigger)

const WHATSAPP =
  'https://wa.me/254793302518?text=Hi%20FrameStudio%2C%20I%27d%20like%20to%20ask%20about%20Keel.'

const NOT_FOR_YOU = [
  'Till hardware and cash drawers',
  'Card machines that work without signal',
  'Delivery dispatch across town',
]

const PRO = KEEL_PLANS.find((plan) => plan.featured) ?? KEEL_PLANS[KEEL_PLANS.length - 1]

const keelSchema = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'Keel',
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Any — installable web app',
  description:
    'Shop management software for Kenyan businesses: sales, inventory, expenses, invoices and an M-Pesa till, with an assistant that answers from the shop’s own records.',
  url: KEEL_URL,
  publisher: {
    '@type': 'Organization',
    name: 'FrameStudio',
    url: 'https://www.framestudio.co.ke',
  },
  offers: KEEL_PLANS.map((plan) => ({
    '@type': 'Offer',
    name: plan.name,
    price: String(plan.amount),
    priceCurrency: 'KES',
    description: plan.amount === 0 ? 'Free forever, no card' : 'Per month, cancel anytime',
  })),
}

/* ------------------------------------------------------------------------- */
/*  A chapter                                                                 */
/* ------------------------------------------------------------------------- */

/**
 * One chapter of the manual.
 *
 * `tone` decides whether it sits on the page or inside a panel. The panels are
 * deliberate interruptions: the assistant and the price list are the two places
 * the product itself is on screen, so they get a dark room of their own instead
 * of another band across the page.
 */
function Chapter({ id, n, label, title, lead, tone = 'paper', children }) {
  const panel = tone !== 'paper'
  const dark = tone === 'ink'

  const titleTone = dark ? 'text-paper' : 'text-ink'
  const leadTone = dark ? 'text-paper/55' : 'text-ink-soft'
  const labelTone = dark ? 'text-accent' : 'text-ink/40'
  const numberTone = dark ? 'text-paper/25' : 'text-ink/20'

  return (
    <section
      id={id}
      className={`scroll-mt-28 ${
        panel
          ? `my-6 rounded-3xl px-6 py-12 md:my-8 md:px-10 md:py-16 ${dark ? 'bg-ink' : 'bg-cream'}`
          : 'border-t border-ink/10 py-14 first:border-t-0 md:py-20'
      }`}
    >
      <header data-reveal className="grid grid-cols-[auto_1fr] items-start gap-5 md:gap-8">
        <span
          aria-hidden="true"
          className={`font-display text-[2.1rem] font-semibold leading-[0.78] tracking-[-0.04em] md:text-[2.9rem] ${numberTone}`}
        >
          {n}
        </span>

        <div className="min-w-0">
          <p className={`font-mono text-[9px] uppercase tracking-[0.22em] ${labelTone}`}>{label}</p>
          <h2
            className={`mt-3 max-w-[28ch] text-balance font-display text-[1.8rem] font-semibold leading-[1.03] tracking-[-0.03em] md:text-[2.5rem] ${titleTone}`}
          >
            {title}
          </h2>
          {lead ? (
            <p className={`mt-4 max-w-xl text-[15.5px] leading-relaxed ${leadTone}`}>{lead}</p>
          ) : null}
        </div>
      </header>

      <div className="mt-10 md:mt-12">{children}</div>
    </section>
  )
}

/* ------------------------------------------------------------------------- */

export default function Keel() {
  const rootRef = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const ctx = gsap.context(() => {
      const shot = document.querySelector('[data-hero-shot]')
      if (shot) {
        gsap.fromTo(
          shot,
          { y: 30, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', delay: 0.15 },
        )
      }

      gsap.utils.toArray('[data-reveal]').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 22, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          },
        )
      })
    }, rootRef)

    return () => ctx.revert()
  }, [])

  return (
    <div ref={rootRef} className="bg-paper">
      <PageMeta
        title="Keel — the shop dashboard we built | FrameStudio"
        description="Keel is FrameStudio's own product: sales, stock, invoices and an M-Pesa till, with an assistant that answers from your real numbers."
        path="/keel"
      />
      <script type="application/ld+json">{JSON.stringify(keelSchema)}</script>

      <KeelHero />

      {/* The capture: the proof, inside the site's content column like every
          other screenshot on the site. */}
      <section className="relative bg-ink pt-10 md:pt-14">
        <div data-hero-shot className="mx-auto max-w-[1400px] px-6 md:px-10 lg:px-16">
          <ShotFrame
            src="/keel/dashboard.webp"
            width={1600}
            height={1000}
            eager
            url="keel.framestudio.co.ke/overview"
            alt="The Keel overview screen for a sample electronics shop: today's revenue, net profit, items sold, low stock, a sales chart and top products by revenue."
            caption="Keel overview · sample shop"
          />
        </div>
        <Ticker />
      </section>

      {/* The manual ---------------------------------------------------------- */}
      <div className="mx-auto max-w-[1400px] px-6 md:px-10 lg:px-16">
      <main>
          <Chapter
            id="problem"
            n="01"
            label="The problem"
            title="Every shop already runs a system. It just lives in four places."
            lead="None of them talk to each other — so the notebook disagrees with the shelf, and the M-Pesa message never finds its sale."
          >
            <ArtefactCards />
          </Chapter>

          <Chapter
            id="jobs"
            n="02"
            label="The work"
            title="Four jobs, one screen."
            lead="The counter, the shelf, the payment and the question — on the phone in your hand."
          >
            <JobsCycle jobs={KEEL_JOBS} />
          </Chapter>

          <Chapter
            id="assistant"
            n="03"
            label="The assistant · Pro"
            title="Ask it like you would ask yourself."
            lead="It reads your dashboard, answers in shillings and units, and asks before it writes."
            tone="ink"
          >
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
              {/* Sticky so the face stays with the conversation, not just the
                  first paragraph. No `overflow-hidden` above it, or sticky dies. */}
              <div className="lg:col-span-4">
                <div className="flex items-start gap-5 lg:sticky lg:top-24 lg:flex-col lg:gap-6">
                  <Mascot
                    size={132}
                    variant="accent"
                    mood="idle"
                    interactive
                    label="Keel Assistant"
                    className="shrink-0"
                  />
                  <div className="lg:mt-1">
                    <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-paper/45">
                      Keel Assistant
                    </p>
                    <p className="mt-2 max-w-[24ch] text-[13.5px] leading-relaxed text-paper/50">
                      Ask it about the shop. It knows the numbers.
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-8">
                <AssistantDemo />
              </div>
            </div>
          </Chapter>

          <Chapter
            id="mpesa"
            n="04"
            label="The till"
            title="M-Pesa, without the waiting."
            lead="Type the amount. Their phone buzzes. The sale records itself."
            tone="cream"
          >
            <StkGuide />
          </Chapter>

          <Chapter
            id="storefront"
            n="05"
            label="The storefront"
            title="The shop, live, without a second job."
            lead="Pro publishes a real site from the dashboard — catalogue, hours, WhatsApp widget, your own domain. Change a price in Keel, it changes on the site. The basket hands the order to WhatsApp, where your customers already buy."
          >
            <ol className="border-t border-ink/10">
              {KEEL_SHOPS.map((shop, index) => (
                <li key={shop.name} className="border-b border-ink/10">
                  <a
                    href={shop.url}
                    target="_blank"
                    rel="noreferrer"
                    className="group grid grid-cols-[auto_1fr_auto] items-baseline gap-4 py-5 md:gap-8"
                  >
                    <span className="font-mono text-[9px] tracking-[0.16em] text-ink/35">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="min-w-0">
                      <span className="flex items-center gap-2 font-display text-lg font-semibold tracking-[-0.01em] text-ink md:text-xl">
                        {shop.name}
                        <ArrowUpRight
                          size={15}
                          aria-hidden="true"
                          className="text-ink/30 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink/70"
                        />
                      </span>
                      <span className="mt-0.5 block text-[13px] text-ink-soft">{shop.kind}</span>
                    </span>
                    <span className="hidden max-w-[220px] truncate font-mono text-[9px] uppercase tracking-[0.14em] text-ink/45 sm:block">
                      {shop.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                    </span>
                  </a>
                </li>
              ))}
            </ol>
            <p className="mt-4 font-mono text-[8.5px] uppercase tracking-[0.14em] text-ink/45">
              Three live storefronts · built on Keel
            </p>
          </Chapter>

          <Chapter
            id="fit"
            n="06"
            label="Who it is for"
            title="A counter, or a queue."
            lead="One dashboard for stock and counters, and for businesses that book people in."
          >
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
              <div className="border-t border-ink/15 pt-4">
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink/45">
                  Products
                </p>
                <p className="mt-2 text-[15px] leading-relaxed text-ink/70">
                  Electronics, clothing, hardware, cosmetics, agrovet — anything with stock and a
                  counter.
                </p>
              </div>
              <div className="border-t border-ink/15 pt-4">
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink/45">
                  Services
                </p>
                <p className="mt-2 text-[15px] leading-relaxed text-ink/70">
                  Laundry, salon, automotive, photography, cleaning — orders, deposits and
                  weight-based pricing.
                </p>
              </div>
            </div>

            <div className="mt-10 border-t border-ink/15 pt-4">
              <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink/45">
                Not for you if
              </p>
              <ul className="mt-3 space-y-2">
                {NOT_FOR_YOU.map((line) => (
                  <li key={line} className="flex items-baseline gap-3 text-[14px] text-ink/65">
                    <span className="font-mono text-[10px] text-ink/25" aria-hidden="true">
                      —
                    </span>
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          </Chapter>

          {/* The price list as a ledger, not two cards: one panel, one rule
              down the middle, the numbers left where they can be compared. */}
          <Chapter
            id="price"
            n="07"
            label="The price"
            title={
              <>
                Free to run the shop. KSh {PRO.amount.toLocaleString('en-KE')} to grow it.
              </>
            }
            lead="No contract, no card to start. Downgrade back to Free whenever you like."
            tone="ink"
          >
            <div className="grid grid-cols-1 border-t border-paper/10 md:grid-cols-2 md:divide-x md:divide-paper/10">
              {KEEL_PLANS.map((plan) => (
                <div key={plan.id} className="flex flex-col py-8 md:px-9 md:py-10 md:first:pl-0 md:last:pr-0">
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="font-display text-xl font-semibold text-paper">{plan.name}</h3>
                    {plan.featured ? (
                      <span className="rounded-full bg-accent px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.16em] text-ink">
                        Most popular
                      </span>
                    ) : null}
                  </div>

                  <div className="mt-5 flex items-baseline gap-1.5">
                    <span className="font-display text-[2.6rem] font-semibold leading-none tracking-[-0.03em] text-paper">
                      {plan.amount === 0 ? 'Free' : `KSh ${plan.amount.toLocaleString('en-KE')}`}
                    </span>
                    <span className="font-mono text-[11px] text-paper/40">{plan.period}</span>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-paper/55">{plan.desc}</p>

                  <ul className="mt-6 flex-1 space-y-3">
                    {plan.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-3 text-sm leading-relaxed text-paper/70"
                      >
                        <Check size={15} strokeWidth={3} className="mt-0.5 shrink-0 text-paper/25" />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <a
                    href={KEEL_URL}
                    target="_blank"
                    rel="noreferrer"
                    className={`mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold transition-all ${
                      plan.featured
                        ? 'bg-accent text-ink hover:bg-accent-deep'
                        : 'border border-paper/15 text-paper hover:border-accent/60 hover:text-accent'
                    }`}
                  >
                    Open Keel <ExternalLink size={15} aria-hidden="true" />
                  </a>
                </div>
              ))}
            </div>

            <div className="mt-4 border-t border-paper/10 pt-6">
              <p className="mb-4 font-mono text-[9px] uppercase tracking-[0.18em] text-paper/45">
                Under the hood
              </p>
              <SpecSheet />
            </div>
          </Chapter>

          <Chapter
            id="notes"
            n="08"
            label="Notes from building it"
            title="What we had to get right."
            lead="Three decisions that decide whether a shop dashboard is trusted or abandoned."
          >
            <dl className="divide-y divide-ink/10 border-y border-ink/10">
              {[
                [
                  'One deployment, every shop',
                  'Multi-tenant on Supabase: a shop only ever sees its own rows, and a new shop is a row — not a server.',
                ],
                [
                  'M-Pesa has to find its sale',
                  'Paystack sends the prompt; the reconciler is ours. A payment that cannot find its order makes every report a guess.',
                ],
                [
                  'The download became a PWA',
                  'No installer. One codebase, opens on a Tecno over 3G, updates with the tab.',
                ],
              ].map(([term, detail]) => (
                <div
                  key={term}
                  className="grid grid-cols-1 gap-1.5 py-5 sm:grid-cols-[220px_1fr] sm:gap-8"
                >
                  <dt className="font-display text-base font-semibold tracking-[-0.01em] text-ink">
                    {term}
                  </dt>
                  <dd className="m-0 text-[15px] leading-relaxed text-ink-soft">{detail}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
              <Link
                to={KEEL_CASE_STUDY}
                className="group inline-flex items-center gap-2 text-sm font-semibold text-ink"
              >
                The Keel case study
                <ArrowRight
                  size={15}
                  aria-hidden="true"
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </Link>
              <Link
                to="/developers"
                className="group inline-flex items-center gap-2 text-sm font-semibold text-ink/60 hover:text-ink"
              >
                How we build (cite-ui)
                <ArrowRight
                  size={15}
                  aria-hidden="true"
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </Link>
            </div>
          </Chapter>
        </main>
      </div>

      {/* Close --------------------------------------------------------------- */}
      <section className="relative mt-16 overflow-hidden bg-ink py-20 md:mt-20 md:py-24">
        <div className="absolute inset-0 bg-[radial-gradient(100%_90%_at_50%_100%,#1a0e0a_0%,#0b0b0b_60%)]" />
        <div className="relative z-10 mx-auto max-w-[1400px] px-6 md:px-10 lg:px-16">
          <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-paper/35">
                End of manual
              </p>
              <h2 className="mt-4 max-w-[16ch] text-balance font-display text-[2.2rem] font-semibold leading-[0.98] tracking-[-0.03em] text-paper md:text-[3.2rem]">
                Try it with your own stock.
              </h2>
              <p className="mt-4 max-w-md text-[15px] leading-relaxed text-paper/55">
                Five products, one sale, twenty minutes.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <a
                href={KEEL_URL}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-accent px-7 py-4 text-base font-semibold text-ink transition-colors hover:bg-accent-deep"
              >
                Open Keel — free
                <ArrowUpRight
                  size={18}
                  aria-hidden="true"
                  className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </a>
              <a
                href={WHATSAPP}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-paper/15 px-7 py-4 text-base font-semibold text-paper transition-colors hover:border-accent/60 hover:text-accent"
              >
                <MessageCircle size={17} aria-hidden="true" />
                Ask us about Keel
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* The mascot that follows you down the page, except while the assistant
          section is on screen — that one has its own. */}
      <Companion />
    </div>
  )
}
