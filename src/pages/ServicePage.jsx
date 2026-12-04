import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import PageHero from '../components/servicepage/PageHero'
import FaqList from '../components/servicepage/FaqList'
import {
  AccentLinkCard,
  AnswerBox,
  CloseCta,
  Included,
  ObjectFrame,
  PriceHandoff,
  RelatedServices,
} from '../components/servicepage/parts'
import {
  BotFlowObject,
  CareMonthObject,
  PaymentSequenceObject,
  ScopeLadderObject,
  TelegramFlowObject,
  WebsitePagesObject,
} from '../components/servicepage/objects'
import { priceWithPeriod, usePricingIndex, withPrice } from '../lib/pricing'
import PageMeta from '../components/PageMeta'

gsap.registerPlugin(ScrollTrigger)

const BASE = 'https://www.framestudio.co.ke'

/** The object each page shows. One map, so a slug without an object renders the
 *  page without it rather than crashing. */
const OBJECTS = {
  websites: WebsitePagesObject,
  'whatsapp-bots': BotFlowObject,
  'telegram-bots': TelegramFlowObject,
  'mpesa-payments': PaymentSequenceObject,
  'custom-builds': ScopeLadderObject,
  'website-maintenance': CareMonthObject,
}

/**
 * One template for every `/services/<slug>` page.
 *
 * The copy, the FAQ and the price live in `src/lib/servicePages.js`; this file
 * is only the order of the sections. Adding a fourth page is one registry entry
 * and one object — not a fourth page component that will drift from the other
 * three.
 *
 * The structured data is built from the same arrays the page renders, so a
 * question can never appear in the FAQPage schema without appearing on screen.
 */
function buildSchema(page) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        name: page.title,
        serviceType: page.label,
        description: page.answer,
        url: `${BASE}/services/${page.slug}`,
        areaServed: { '@type': 'Country', name: 'Kenya' },
        provider: {
          '@type': 'Organization',
          name: 'FrameStudio',
          url: BASE,
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: page.faq.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: { '@type': 'Answer', text: item.a },
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: BASE },
          { '@type': 'ListItem', position: 2, name: 'Services', item: `${BASE}/services` },
          {
            '@type': 'ListItem',
            position: 3,
            name: page.label,
            item: `${BASE}/services/${page.slug}`,
          },
        ],
      },
    ],
  }
}

export default function ServicePage({ page }) {
  const rootRef = useRef(null)
  const heroRef = useRef(null)
  const PageObject = OBJECTS[page.slug]

  // Every figure on this page comes from the dashboard, resolved by card name.
  // The literal in the registry is only the fallback for a list that has not
  // loaded, has not published, or no longer has that card — so a rename in the
  // dashboard leaves a stale figure rather than a blank price block.
  const pricing = usePricingIndex()
  const figure = priceWithPeriod(pricing, page.price.item, page.price.value)
  const livePage = {
    ...page,
    answer: withPrice(page.answer, figure),
    description: withPrice(page.description, figure),
    spec: page.spec.map((row) =>
      row.item ? { ...row, value: priceWithPeriod(pricing, row.item, row.value) } : row
    ),
    faq: page.faq.map((item) => ({ ...item, a: withPrice(item.a, figure) })),
    price: { ...page.price, value: figure },
  }

  useEffect(() => {
    // The JSX is the finished state, so a reduced-motion or no-JS visitor gets
    // the whole page. Only ask for the motion when it has not been turned off.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const ctx = gsap.context(() => {
      if (heroRef.current) {
        gsap.fromTo(
          heroRef.current.querySelectorAll('[data-hero]'),
          { y: 24, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7, stagger: 0.08, ease: 'power3.out' }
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
          }
        )
      })
    }, rootRef)

    return () => ctx.revert()
  }, [page.slug])

  return (
    <div ref={rootRef}>
      <PageMeta
        title={livePage.title}
        description={livePage.description}
        path={`/services/${page.slug}`}
      />
      <script type="application/ld+json">{JSON.stringify(buildSchema(livePage))}</script>

      <div ref={heroRef}>
        <PageHero page={livePage} />
      </div>

      {/* The direct answer, then the checklist --------------------------------- */}
      <section className="bg-paper py-16 md:py-20">
        <div className="mx-auto max-w-[1400px] px-6 md:px-10 lg:px-16">
          <div data-reveal className="max-w-4xl">
            <AnswerBox>{livePage.answer}</AnswerBox>
          </div>

          <div data-reveal className="mt-14 md:mt-16">
            <Included page={page} />
          </div>
        </div>
      </section>

      {/* The object ------------------------------------------------------------ */}
      <section className="bg-cream py-16 md:py-24">
        <div className="mx-auto max-w-[1400px] px-6 md:px-10 lg:px-16">
          <div data-reveal className="max-w-2xl">
            <h2 className="font-display text-[1.75rem] font-semibold leading-[1.02] tracking-[-0.03em] text-ink text-balance md:text-4xl lg:text-[3rem]">
              {page.object.title}
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-ink-soft">{page.object.lead}</p>
          </div>

          <div data-reveal className="mt-10 md:mt-12">
            <ObjectFrame caption={page.object.caption}>
              {PageObject ? <PageObject /> : null}
            </ObjectFrame>
          </div>
        </div>
      </section>

      {/* How it runs ----------------------------------------------------------- */}
      <section className="relative overflow-hidden bg-ink py-16 md:py-24">
        <div className="absolute inset-0 bg-[radial-gradient(80%_80%_at_50%_120%,#1a0e0a_0%,#0b0b0b_65%)]" />
        <div className="relative z-10 mx-auto max-w-[1400px] px-6 md:px-10 lg:px-16">
          <div data-reveal className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <h2 className="max-w-xl font-display text-[1.75rem] font-semibold leading-[1.02] tracking-[-0.03em] text-paper text-balance md:text-4xl lg:text-[3rem]">
              How it <span className="accent-italic text-accent">runs</span>.
            </h2>
            <p className="font-mono text-[9px] uppercase leading-relaxed tracking-[0.16em] text-paper/30 md:text-right">
              {page.timeline}
            </p>
          </div>

          <ol data-reveal className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {page.steps.map((step) => (
              <li
                key={step.step}
                className="rounded-2xl border border-paper/10 bg-paper/[0.04] p-5 transition-colors hover:border-paper/20"
              >
                <span className="font-mono text-[10px] tracking-[0.2em] text-accent">{step.step}</span>
                <h3 className="mt-3 font-display text-base font-semibold text-paper">{step.title}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-paper/50">{step.desc}</p>
                <span className="mt-4 inline-block rounded-full border border-paper/15 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-paper/45">
                  You get{' '}
                  <span className="normal-case tracking-normal text-paper/80">{step.gets}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Proof ----------------------------------------------------------------- */}
      <section className="bg-paper py-16 md:py-20">
        <div className="mx-auto max-w-[1400px] px-6 md:px-10 lg:px-16">
          <div data-reveal>
            <h2 className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink/40">
              Check it
            </h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {page.proof.map((item) => (
                <AccentLinkCard key={item.to} to={item.to} label={item.label} desc={item.desc} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Questions ------------------------------------------------------------- */}
      <section className="bg-cream py-16 md:py-24">
        <div className="mx-auto max-w-[1400px] px-6 md:px-10 lg:px-16">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
            <div data-reveal className="lg:col-span-4">
              <h2 className="font-display text-[1.75rem] font-semibold leading-[1.02] tracking-[-0.03em] text-ink text-balance md:text-4xl">
                Asked before the <span className="accent-italic">quote</span>.
              </h2>
              <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-ink-soft">
                The awkward ones included — fees, approvals, and who owns what when the job is
                done.
              </p>
            </div>

            <div data-reveal className="lg:col-span-8">
              <FaqList faq={livePage.faq} />
            </div>
          </div>
        </div>
      </section>

      {/* Price and neighbours -------------------------------------------------- */}
      <section className="bg-paper py-16 md:py-20">
        <div className="mx-auto max-w-[1400px] px-6 md:px-10 lg:px-16">
          <div data-reveal>
            <PriceHandoff page={livePage} />
          </div>
          <div data-reveal className="mt-12">
            <RelatedServices page={page} />
          </div>
        </div>
      </section>

      <CloseCta page={page} />
    </div>
  )
}
