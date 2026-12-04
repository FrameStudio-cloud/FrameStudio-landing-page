import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Link } from 'react-router-dom'
import { Check, ArrowRight, ExternalLink, Star, Shield } from 'lucide-react'
import { KEEL_PLANS, KEEL_URL } from '../lib/keel'
import PageMeta from '../components/PageMeta'
import { loadPricingShared } from '../lib/pricingApi'

/** The Keel plans are shared with `/keel`, so the figures cannot drift. */
const KEEL_ICONS = { free: Shield, pro: Star }

gsap.registerPlugin(ScrollTrigger)

/**
 * How many cards fit the grid.
 *
 * The list used to be four packages in code, so four columns was the only shape
 * it could have. Now the count comes from the dashboard, and two prices in a
 * four-column grid read as a layout mistake. Named classes, not a template
 * string, because Tailwind cannot see a class it has to build at runtime.
 */
const COLUMNS = {
  1: 'lg:grid-cols-1',
  2: 'sm:grid-cols-2 lg:grid-cols-2',
  3: 'sm:grid-cols-2 lg:grid-cols-3',
}
const columnsFor = (count) => COLUMNS[count] || 'sm:grid-cols-2 lg:grid-cols-4'

/** "Mini Catalogue" → "mini-catalogue", the value `/contact?plan=` expects. */
const planSlug = (name) =>
  String(name || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

/**
 * One price, as published.
 *
 * Every figure and every word here comes from `get_public_pricing()`: the price
 * is `price_label`, already spoken the same way the dashboard says it ("KSh
 * 7,000", "From KSh 10,000", "KSh 25,000 – 60,000", "Let's talk"), so this page
 * never formats money itself. That is the point of the move — one place decides
 * what a build costs, and the site only prints it.
 */
function PriceCard({ item, index, featuredStyle = true }) {
  const dark = item.featured && featuredStyle
  const slug = planSlug(item.name)

  return (
    <div
      data-price-card
      className={`relative rounded-3xl p-7 flex flex-col transition-colors duration-300 ${
        dark
          ? 'bg-ink text-paper border border-accent/70'
          : 'bg-paper text-ink border border-ink/10 hover:border-ink/25'
      }`}
    >
      {item.badge && (
        <div className="absolute -top-3 left-7 bg-accent text-ink font-mono text-[10px] uppercase tracking-[0.18em] px-3 py-1 rounded-full">
          {item.badge}
        </div>
      )}

      <div className="flex items-start justify-between mb-5">
        <h3 className="font-display text-lg font-semibold tracking-[-0.01em]">{item.name}</h3>
        <span
          className={`font-mono text-[10px] tracking-[0.2em] pt-1 ${
            dark ? 'text-paper/25' : 'text-ink/25'
          }`}
        >
          {String(index + 1).padStart(2, '0')}
        </span>
      </div>

      <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
        <span className="font-display text-[2rem] font-semibold tracking-[-0.03em] leading-none">
          {item.price_label}
        </span>
        {item.period_label && (
          <span className={`font-mono text-[10px] ${dark ? 'text-paper/40' : 'text-ink/40'}`}>
            {item.period_label}
          </span>
        )}
      </div>

      {item.price_note && (
        <p className={`mt-1.5 font-mono text-[10px] ${dark ? 'text-paper/40' : 'text-ink/40'}`}>
          {item.price_note}
        </p>
      )}

      {item.summary && (
        <p className={`text-sm mt-3 leading-relaxed ${dark ? 'text-paper/55' : 'text-ink-soft'}`}>
          {item.summary}
        </p>
      )}

      <ul className="mt-6 space-y-3 flex-1">
        {(item.features || []).map((feature, i) => (
          <li
            key={`${feature}-${i}`}
            className={`flex items-start gap-3 text-sm leading-relaxed ${
              dark ? 'text-paper/70' : 'text-ink-soft'
            }`}
          >
            <Check
              size={15}
              strokeWidth={3}
              className={`mt-0.5 shrink-0 ${dark ? 'text-accent' : 'text-ink/30'}`}
            />
            {feature}
          </li>
        ))}
      </ul>

      <Link
        to={`/contact?plan=${slug}`}
        className={`mt-8 inline-flex items-center justify-center gap-2 text-sm font-semibold px-6 py-3.5 rounded-full transition-all ${
          dark
            ? 'bg-accent text-ink hover:bg-accent-deep'
            : 'bg-ink text-paper hover:bg-ink/90'
        }`}
      >
        {item.cta_label || 'Get started'} <ArrowRight size={16} />
      </Link>
    </div>
  )
}

/** The shape of a card while the list is on its way, so the page does not jump. */
function PriceCardSkeleton() {
  return (
    <div className="rounded-3xl p-7 bg-paper border border-ink/10 animate-pulse">
      <div className="h-5 w-2/5 rounded bg-ink/10" />
      <div className="mt-6 h-8 w-3/5 rounded bg-ink/10" />
      <div className="mt-4 h-4 w-full rounded bg-ink/[0.07]" />
      <div className="mt-8 space-y-3">
        {[0, 1, 2, 3].map((row) => (
          <div key={row} className="h-3 w-4/5 rounded bg-ink/[0.07]" />
        ))}
      </div>
      <div className="mt-8 h-12 w-full rounded-full bg-ink/10" />
    </div>
  )
}

export default function Pricing() {
  const sectionRefs = useRef([])
  const gridRef = useRef(null)
  const [pricing, setPricing] = useState({ status: 'loading', categories: [] })

  useEffect(() => {
    let alive = true
    loadPricingShared()
      .then((next) => {
        if (!alive) return
        if (next.status === 'error' || next.status === 'unavailable') {
          // Loud in the console, quiet on the page: a visitor does not need our
          // infrastructure problems, but somebody reporting "the prices are
          // missing" does.
          console.warn(`[pricing] ${next.status}: ${next.reason || 'no reason given'}`)
        }
        setPricing(next)
      })
      .catch(() => {
        if (alive) setPricing({ status: 'error', categories: [] })
      })
    return () => {
      alive = false
    }
  }, [])

  // The blocks that were always static — Keel and the FAQ.
  useEffect(() => {
    const ctx = gsap.context(() => {
      sectionRefs.current.forEach((el) => {
        if (!el) return
        gsap.fromTo(el,
          { y: 40, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none reverse' },
          }
        )
      })
    })
    return () => ctx.revert()
  }, [])

  // The cards arrive after the fetch, so this effect runs on the answer rather
  // than on mount. Queried from the container instead of collected through a
  // ref array: cards now come grouped by category, and an index that restarts
  // per group would animate the wrong ones.
  useEffect(() => {
    if (pricing.status !== 'ok' || !gridRef.current) return
    const cards = Array.from(gridRef.current.querySelectorAll('[data-price-card]'))
    if (cards.length === 0) return

    const ctx = gsap.context(() => {
      cards.forEach((el, i) => {
        gsap.fromTo(el,
          { y: 40, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', delay: i * 0.05,
            scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none reverse' },
          }
        )
      })
    }, gridRef)

    return () => ctx.revert()
  }, [pricing.status])

  const multipleLists = pricing.categories.length > 1

  return (
    <>
        <PageMeta
          title="Pricing — FrameStudio | What a build costs in Kenya"
          description="Transparent pricing for Kenyan SMEs — websites, WhatsApp bots, dashboards and M-Pesa payments. No hidden fees, no surprises."
          path="/pricing"
        />

      <section className="relative pt-28 pb-20 md:pt-36 md:pb-24 bg-ink overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(110%_90%_at_50%_0%,#1a0e0a_0%,#0b0b0b_55%)]" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[720px] h-[420px] bg-accent/10 rounded-full blur-[140px]" />
        <div className="relative z-10 max-w-[1400px] mx-auto px-6 md:px-10 lg:px-16 text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent mb-5 flex items-center justify-center gap-2.5">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-accent" />
            Pricing
          </p>
          <h1 className="font-display text-[2.6rem] md:text-6xl lg:text-[4.2rem] font-semibold text-paper tracking-[-0.03em] leading-[0.98] text-balance">
            Simple <span className="accent-italic text-accent">pricing</span>
          </h1>
          <p className="text-paper/55 text-lg max-w-2xl mx-auto mt-6 leading-relaxed">
            Transparent pricing for Kenyan SMEs. No hidden fees, no surprises.
          </p>
        </div>
      </section>

      <section className="py-20 md:py-28 bg-paper">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10 lg:px-16">
          {pricing.status === 'loading' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 max-w-6xl mx-auto">
              {[0, 1, 2, 3].map((card) => (
                <PriceCardSkeleton key={card} />
              ))}
            </div>
          )}

          {pricing.status === 'ok' && (
            <div ref={gridRef} className="space-y-16">
              {pricing.categories.map((category) => (
                <div key={category.name}>
                  {/* One list needs no heading — the page was a single grid until
                      the dashboard could hold more, and it should still read
                      like one. A second list is when a heading earns its line. */}
                  {multipleLists && (
                    <h2 className="font-display text-xl md:text-2xl font-semibold text-ink tracking-[-0.02em] mb-7">
                      {category.name}
                    </h2>
                  )}
                  <div
                    className={`grid grid-cols-1 ${columnsFor(category.items.length)} gap-5 max-w-6xl mx-auto`}
                  >
                    {category.items.map((item, index) => (
                      <PriceCard key={item.name} item={item} index={index} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {pricing.status !== 'ok' && pricing.status !== 'loading' && (
            <div className="max-w-2xl mx-auto rounded-3xl border border-ink/10 bg-paper px-8 py-12 text-center">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink/40">
                Price list
              </p>
              <h2 className="mt-4 font-display text-2xl md:text-3xl font-semibold text-ink tracking-[-0.02em] text-balance">
                Every project is priced individually
              </h2>
              <p className="mt-4 text-ink-soft text-sm leading-relaxed">
                Tell us what you need and you get a written scope and a fixed figure before anything
                starts — and no figure on this page is a surprise once work begins.
              </p>
              <Link
                to="/contact"
                className="mt-7 inline-flex items-center justify-center gap-2 text-sm font-semibold px-6 py-3.5 rounded-full bg-ink text-paper hover:bg-ink/90 transition-all"
              >
                Start with a conversation <ArrowRight size={16} />
              </Link>
            </div>
          )}
        </div>
      </section>

      <section className="py-20 md:py-28 bg-ink relative overflow-hidden">
        <div className="absolute bottom-0 right-0 w-[500px] h-[400px] bg-accent/[0.07] rounded-full blur-[140px]" />
        <div className="relative max-w-[1400px] mx-auto px-6 md:px-10 lg:px-16">
          <div className="max-w-3xl mx-auto text-center mb-14">
            <h2 ref={(el) => (sectionRefs.current[4] = el)} className="font-display text-[2rem] md:text-4xl font-semibold text-paper tracking-[-0.03em] text-balance">
              Keel — own our <span className="accent-italic text-accent">dashboard</span>
            </h2>
            <p className="text-paper/55 text-lg mt-5 leading-relaxed">
              The same multi-tenant dashboard we build for clients is available as a subscription.
              Sales, inventory, social media, bots, storefront — all in one place.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-3xl mx-auto">
            {KEEL_PLANS.map((plan, i) => {
              const Icon = KEEL_ICONS[plan.id]
              return (
                <div
                  key={plan.id}
                  ref={(el) => (sectionRefs.current[5 + i] = el)}
                  className={`rounded-3xl p-7 flex flex-col ${
                    plan.featured
                      ? 'bg-paper/[0.05] border border-accent/70'
                      : 'bg-paper/[0.04] border border-paper/10'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon size={17} className={plan.featured ? 'text-accent' : 'text-paper/45'} />
                    <h3 className="font-display text-lg font-semibold text-paper">{plan.name}</h3>
                  </div>
                  <div className="mt-4 flex items-baseline gap-1.5">
                    <span className="font-display text-[2rem] font-semibold text-paper tracking-[-0.03em] leading-none">
                      {plan.amount === 0 ? 'Free' : `KSh ${plan.amount.toLocaleString('en-KE')}`}
                    </span>
                    <span className="font-mono text-[11px] text-paper/40">{plan.amount === 0 ? 'forever' : plan.period}</span>
                  </div>
                  <p className="text-sm text-paper/55 mt-3 leading-relaxed">{plan.desc}</p>
                  <ul className="mt-6 space-y-3 flex-1">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-3 text-sm text-paper/70 leading-relaxed">
                        <Check size={15} strokeWidth={3} className="text-paper/25 mt-0.5 shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <a
                    href={KEEL_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`mt-8 inline-flex items-center justify-center gap-2 text-sm font-semibold px-6 py-3.5 rounded-full transition-all ${
                      plan.featured
                        ? 'bg-accent text-ink hover:bg-accent-deep'
                        : 'border border-paper/15 text-paper hover:border-accent/60 hover:text-accent'
                    }`}
                  >
                    Visit Keel <ExternalLink size={16} />
                  </a>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="py-20 md:py-28 bg-cream">
        <div ref={(el) => (sectionRefs.current[7] = el)} className="max-w-[1400px] mx-auto px-6 md:px-10 lg:px-16">
          <div className="max-w-3xl mx-auto">
            <h2 className="font-display text-[2rem] md:text-4xl font-semibold text-ink tracking-[-0.03em] text-center text-balance">
              Frequently asked
            </h2>
            <div className="mt-12 space-y-4">
              {[
                { q: 'Do you offer payment plans?', a: 'Yes. We typically ask for a 50% deposit to start, with the balance due on completion. For larger projects, we can arrange milestone-based payments.' },
                { q: 'How long does a project take?', a: 'Most websites and bots are delivered within 2 weeks. Dashboards and complex integrations may take 3-4 weeks depending on scope.' },
                { q: 'Do you provide hosting?', a: 'Yes — we handle domain setup and hosting for all our clients. Pricing is transparent and billed annually.' },
                { q: 'What if I need changes after launch?', a: 'Every project includes a support period. After that, there is a monthly plan for the site, and a higher one that covers the bot as well — both are in the list above.' },
              ].map((faq) => (
                <div key={faq.q} className="p-6 rounded-3xl bg-paper border border-ink/10">
                  <h3 className="font-display font-semibold text-ink mb-2">{faq.q}</h3>
                  <p className="text-ink-soft text-sm leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
