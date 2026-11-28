import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Check, ExternalLink, MessageCircle } from 'lucide-react'
import { Mascot } from 'framestudio-mascot/react'
import ShotFrame from '../components/keel/ShotFrame'
import AssistantDemo from '../components/keel/AssistantDemo'
import StkSteps from '../components/keel/StkSteps'
import SpecSheet from '../components/keel/SpecSheet'
import Painted from '../components/keel/Painted'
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

export default function Keel() {
  const rootRef = useRef(null)
  const heroRef = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const ctx = gsap.context(() => {
      if (heroRef.current) {
        gsap.fromTo(
          heroRef.current.children,
          { y: 24, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7, stagger: 0.08, ease: 'power3.out' },
        )
      }

      // The capture settles into place behind the copy rather than popping in.
      const shot = document.querySelector('[data-hero-shot]')
      if (shot) {
        gsap.fromTo(
          shot,
          { y: 30, opacity: 0, scale: 0.98 },
          { y: 0, opacity: 1, scale: 1, duration: 0.9, ease: 'power3.out', delay: 0.15 },
        )
      }

      gsap.utils.toArray('[data-reveal]').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none none' },
          },
        )
      })
    }, rootRef)

    return () => ctx.revert()
  }, [])

  return (
    <div ref={rootRef}>
      <title>Keel — the shop dashboard we built | FrameStudio</title>
      <meta
        name="description"
        content="Keel is FrameStudio's own product: sales, stock, invoices and an M-Pesa till, with an assistant that answers from your real numbers. Free to start, KSh 1,000/month for Pro."
      />
      <link rel="canonical" href="https://www.framestudio.co.ke/keel" />
      <script type="application/ld+json">{JSON.stringify(keelSchema)}</script>

      {/* Hero ------------------------------------------------------------------ */}
      <section className="relative overflow-hidden bg-ink pt-28 pb-16 md:pt-36 md:pb-20">
        <div className="absolute inset-0 bg-[radial-gradient(110%_90%_at_50%_0%,#1a0e0a_0%,#0b0b0b_55%)]" />
        <div className="absolute -top-10 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-accent/[0.10] blur-[140px]" />

        <div className="relative z-10 mx-auto max-w-[1400px] px-6 md:px-10 lg:px-16">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
            <div ref={heroRef} className="lg:col-span-5">
              <p className="mb-5 flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.22em] text-accent">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent" />
                Our own product
              </p>

              <h1 className="font-display text-[2.6rem] font-semibold leading-[0.98] tracking-[-0.03em] text-paper text-balance md:text-[3.4rem] lg:text-[3.5rem]">
                The dashboard we kept being <Painted solid>asked for</Painted>.
              </h1>

              <p className="mt-6 max-w-lg text-lg leading-relaxed text-paper/60">
                Sales, stock, invoices and M-Pesa in one screen — with an assistant that answers
                from your real numbers.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a
                  href={KEEL_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex items-center justify-center gap-2 rounded-full bg-accent px-7 py-4 text-base font-semibold text-ink transition-colors hover:bg-accent-deep"
                >
                  Open Keel — free
                  <ArrowUpRight
                    size={18}
                    className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </a>
                <Link
                  to={KEEL_CASE_STUDY}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-paper/15 px-7 py-4 text-base font-semibold text-paper transition-colors hover:border-accent/60 hover:text-accent"
                >
                  The case study
                  <ArrowRight size={17} />
                </Link>
              </div>
            </div>

            <div data-hero-shot className="lg:col-span-7">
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
          </div>
        </div>
      </section>

      <Ticker />

      {/* The problem ----------------------------------------------------------- */}
      <section className="bg-paper py-20 md:py-28">
        <div className="mx-auto max-w-[1400px] px-6 md:px-10 lg:px-16">
          <div data-reveal className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-6">
              <h2 className="font-display text-[2rem] font-semibold leading-[1.05] tracking-[-0.03em] text-ink text-balance md:text-4xl">
                Every shop already runs a system.
                <br />
                It just lives in <Painted>four</Painted> places.
              </h2>
            </div>
            <div className="lg:col-span-6 lg:pt-2">
              <p className="max-w-md text-lg leading-relaxed text-ink-soft">
                None of them talk to each other — so the notebook disagrees with the shelf, and the
                M-Pesa message never finds its sale.
              </p>
            </div>
          </div>

          <div data-reveal className="mt-12">
            <ArtefactCards />
          </div>
        </div>
      </section>

      {/* What it does ---------------------------------------------------------- */}
      <section className="bg-cream py-20 md:py-28">
        <div className="mx-auto max-w-[1400px] px-6 md:px-10 lg:px-16">
          <div data-reveal className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <h2 className="font-display text-[2rem] font-semibold leading-[1.05] tracking-[-0.03em] text-ink text-balance md:text-4xl">
                Four jobs,
                <br />
                one <Painted>screen</Painted>.
              </h2>
              <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-ink-soft">
                The counter, the shelf, the payment and the question — on the phone in your hand.
              </p>
            </div>

            <div className="lg:col-span-8">
              <JobsCycle jobs={KEEL_JOBS} />
            </div>
          </div>
        </div>
      </section>

      {/* The assistant. No `overflow-hidden` here on purpose: it would make the
          sticky mascot column stick to the section instead of the viewport. */}
      <section id="assistant" className="relative scroll-mt-24 bg-ink py-20 md:py-28">        <div className="absolute inset-0 bg-[radial-gradient(90%_80%_at_80%_10%,#1a0e0a_0%,#0b0b0b_60%)]" />
        <div className="relative z-10 mx-auto max-w-[1400px] px-6 md:px-10 lg:px-16">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
            {/* The mascot is the assistant's face, and it stays with you: the
                column is sticky, so it is still on screen while you read the
                exchange rather than scrolling away at the first paragraph. */}
            <div className="lg:col-span-4">
              <div className="flex items-start gap-5 lg:sticky lg:top-24 lg:flex-col lg:gap-6">
                <Mascot
                  size={140}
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
              <div data-reveal>
                <h2 className="font-display text-[2rem] font-semibold leading-[1.05] tracking-[-0.03em] text-paper text-balance md:text-4xl">
                  Ask it like you would ask <Painted solid>yourself</Painted>.
                </h2>
                <p className="mt-5 max-w-xl text-lg leading-relaxed text-paper/60">
                  It reads your dashboard, answers in shillings and units, and asks before it
                  writes.
                </p>
              </div>

              <div data-reveal className="mt-10">
                <AssistantDemo />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* M-Pesa ---------------------------------------------------------------- */}
      <section className="bg-paper py-20 md:py-28">
        <div className="mx-auto max-w-[1400px] px-6 md:px-10 lg:px-16">
          <div data-reveal className="max-w-2xl">
            <h2 className="font-display text-[2rem] font-semibold leading-[1.05] tracking-[-0.03em] text-ink text-balance md:text-4xl">
              M-Pesa, without the <Painted>waiting</Painted>.
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-ink-soft">
              Type the amount. Their phone buzzes. The sale records itself.
            </p>
          </div>

          <div data-reveal className="mt-12">
            <StkSteps />
          </div>

          <p data-reveal className="mt-6 max-w-3xl font-mono text-[9px] uppercase leading-relaxed tracking-[0.16em] text-ink/45">
            The product&rsquo;s own flow · amounts are an example · M-Pesa charges apply
          </p>
        </div>
      </section>

      {/* Storefront ------------------------------------------------------------ */}
      <section className="bg-cream py-20 md:py-28">
        <div className="mx-auto max-w-[1400px] px-6 md:px-10 lg:px-16">
          <div data-reveal className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <h2 className="font-display text-[2rem] font-semibold leading-[1.05] tracking-[-0.03em] text-ink text-balance md:text-4xl">
                The shop, <Painted>live</Painted>, without a second job.
              </h2>
              <p className="mt-5 text-[15px] leading-relaxed text-ink-soft">
                Pro publishes a real site from the dashboard — catalogue, hours, WhatsApp widget,
                your own domain. Change a price in Keel, it changes on the site.
              </p>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">
                The basket hands the order to WhatsApp, where your customers already buy.
              </p>
            </div>

            <div className="lg:col-span-7">
              <ul className="divide-y divide-ink/10 border-y border-ink/10">
                {KEEL_SHOPS.map((shop) => (
                  <li key={shop.name}>
                    <a
                      href={shop.url}
                      target="_blank"
                      rel="noreferrer"
                      className="group flex items-center justify-between gap-4 py-5"
                    >
                      <span className="min-w-0">
                        <span className="flex items-center gap-2 font-display text-lg font-semibold tracking-[-0.01em] text-ink">
                          {shop.name}
                          <ArrowUpRight
                            size={15}
                            className="text-ink/30 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink/70"
                          />
                        </span>
                        <span className="mt-0.5 block text-[13px] text-ink-soft">{shop.kind}</span>
                      </span>
                      <span className="truncate font-mono text-[9px] uppercase tracking-[0.14em] text-ink/45">
                        {shop.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mt-4 font-mono text-[8.5px] uppercase tracking-[0.14em] text-ink/45">
                Three live storefronts · built on Keel
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Who it is for --------------------------------------------------------- */}
      <section className="bg-paper py-20 md:py-28">
        <div className="mx-auto max-w-[1400px] px-6 md:px-10 lg:px-16">
          <div data-reveal className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <h2 className="font-display text-[2rem] font-semibold leading-[1.05] tracking-[-0.03em] text-ink text-balance md:text-4xl">
                A counter, or a <Painted>queue</Painted>.
              </h2>
              <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-ink-soft">
                One dashboard for stock and counters, and for businesses that book people in.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:col-span-8">
              <div className="border-t border-ink/15 pt-4">
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink/45">Products</p>
                <p className="mt-2 text-[15px] leading-relaxed text-ink/70">
                  Electronics, clothing, hardware, cosmetics, agrovet — anything with stock and a
                  counter.
                </p>
              </div>
              <div className="border-t border-ink/15 pt-4">
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink/45">Services</p>
                <p className="mt-2 text-[15px] leading-relaxed text-ink/70">
                  Laundry, salon, automotive, photography, cleaning — orders, deposits and
                  weight-based pricing.
                </p>
              </div>
            </div>
          </div>

          <div data-reveal className="mt-12 rounded-2xl border border-ink/10 bg-white/50 p-6 md:p-8">
            <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink/45">Not for you if</p>
            <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-6">
              {NOT_FOR_YOU.map((line) => (
                <li key={line} className="text-[14px] leading-relaxed text-ink/65">
                  {line}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Pricing --------------------------------------------------------------- */}
      <section className="relative overflow-hidden bg-ink py-20 md:py-28">
        <div className="absolute inset-0 bg-[radial-gradient(90%_80%_at_50%_0%,#1a0e0a_0%,#0b0b0b_60%)]" />
        <div className="relative z-10 mx-auto max-w-[1400px] px-6 md:px-10 lg:px-16">
          <div data-reveal className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-[2rem] font-semibold leading-[1.05] tracking-[-0.03em] text-paper text-balance md:text-4xl">
              Free to run the shop.
              <br />
              KSh 1,000 to <Painted solid>grow</Painted> it.
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-paper/60">
              No contract, no card to start. Downgrade back to Free whenever you like.
            </p>
          </div>

          <div data-reveal className="mx-auto mt-12 grid max-w-3xl grid-cols-1 gap-5 md:grid-cols-2">
            {KEEL_PLANS.map((plan) => (
              <div
                key={plan.id}
                className={`flex flex-col rounded-3xl p-7 ${
                  plan.featured
                    ? 'border border-accent/70 bg-paper/[0.05]'
                    : 'border border-paper/10 bg-paper/[0.04]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-semibold text-paper">{plan.name}</h3>
                  {plan.featured ? (
                    <span className="rounded-full bg-accent px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.16em] text-ink">
                      Most popular
                    </span>
                  ) : null}
                </div>

                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="font-display text-[2rem] font-semibold leading-none tracking-[-0.03em] text-paper">
                    {plan.amount === 0 ? 'Free' : `KSh ${plan.amount.toLocaleString('en-KE')}`}
                  </span>
                  <span className="font-mono text-[11px] text-paper/40">{plan.period}</span>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-paper/55">{plan.desc}</p>

                <ul className="mt-6 flex-1 space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3 text-sm leading-relaxed text-paper/70">
                      <Check size={15} strokeWidth={3} className="mt-0.5 shrink-0 text-paper/25" />
                      {feature}
                    </li>
                  ))}
                </ul>

                <a
                  href={KEEL_URL}
                  target="_blank"
                  rel="noreferrer"
                  className={`mt-8 inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold transition-all ${
                    plan.featured
                      ? 'bg-accent text-ink hover:bg-accent-deep'
                      : 'border border-paper/15 text-paper hover:border-accent/60 hover:text-accent'
                  }`}
                >
                  Open Keel <ExternalLink size={15} />
                </a>
              </div>
            ))}
          </div>

          <div data-reveal className="mx-auto mt-16 max-w-3xl">
            <p className="mb-4 font-mono text-[9px] uppercase tracking-[0.18em] text-paper/45">
              Under the hood
            </p>
            <SpecSheet />
          </div>
        </div>
      </section>

      {/* Notes from building it ------------------------------------------------ */}
      <section className="bg-paper py-20 md:py-28">
        <div className="mx-auto max-w-[1400px] px-6 md:px-10 lg:px-16">
          <div data-reveal className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <h2 className="font-display text-[2rem] font-semibold leading-[1.05] tracking-[-0.03em] text-ink text-balance md:text-4xl">
                Notes from <Painted>building</Painted> it.
              </h2>
            </div>

            <div className="lg:col-span-8">
              <dl className="divide-y divide-ink/10 border-y border-ink/10">
                <div className="grid grid-cols-1 gap-1.5 py-5 sm:grid-cols-[220px_1fr] sm:gap-8">
                  <dt className="font-display text-base font-semibold tracking-[-0.01em] text-ink">
                    One deployment, every shop
                  </dt>
                  <dd className="m-0 text-[15px] leading-relaxed text-ink-soft">
                    Multi-tenant on Supabase: a shop only ever sees its own rows, and a new shop is
                    a row — not a server.
                  </dd>
                </div>
                <div className="grid grid-cols-1 gap-1.5 py-5 sm:grid-cols-[220px_1fr] sm:gap-8">
                  <dt className="font-display text-base font-semibold tracking-[-0.01em] text-ink">
                    M-Pesa has to find its sale
                  </dt>
                  <dd className="m-0 text-[15px] leading-relaxed text-ink-soft">
                    Paystack sends the prompt; the reconciler is ours. A payment that cannot find
                    its order makes every report a guess.
                  </dd>
                </div>
                <div className="grid grid-cols-1 gap-1.5 py-5 sm:grid-cols-[220px_1fr] sm:gap-8">
                  <dt className="font-display text-base font-semibold tracking-[-0.01em] text-ink">
                    The download became a PWA
                  </dt>
                  <dd className="m-0 text-[15px] leading-relaxed text-ink-soft">
                    No installer. One codebase, opens on a Tecno over 3G, updates with the tab.
                  </dd>
                </div>
              </dl>

              <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
                <Link
                  to={KEEL_CASE_STUDY}
                  className="group inline-flex items-center gap-2 text-sm font-semibold text-ink"
                >
                  The Keel case study
                  <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
                </Link>
                <Link
                  to="/developers"
                  className="group inline-flex items-center gap-2 text-sm font-semibold text-ink/60 hover:text-ink"
                >
                  How we build (cite-ui)
                  <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Close ----------------------------------------------------------------- */}
      <section className="relative overflow-hidden bg-ink py-20 md:py-28">
        <div className="absolute inset-0 bg-[radial-gradient(100%_90%_at_50%_100%,#1a0e0a_0%,#0b0b0b_60%)]" />
        <div className="relative z-10 mx-auto max-w-[1400px] px-6 md:px-10 lg:px-16">
          <div data-reveal className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-[2rem] font-semibold leading-[1.05] tracking-[-0.03em] text-paper text-balance md:text-4xl">
              Try it with your own <Painted solid>stock</Painted>.
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-paper/60">
              Five products, one sale, twenty minutes.
            </p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <a
                href={KEEL_URL}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-accent px-7 py-4 text-base font-semibold text-ink transition-colors hover:bg-accent-deep"
              >
                Open Keel — free
                <ArrowUpRight
                  size={18}
                  className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </a>
              <a
                href={WHATSAPP}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-paper/15 px-7 py-4 text-base font-semibold text-paper transition-colors hover:border-accent/60 hover:text-accent"
              >
                <MessageCircle size={17} />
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
