import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useDesigns } from '../lib/projects'
import DesignCard from '../components/portfolio/DesignCard'
import PageMeta from '../components/PageMeta'

gsap.registerPlugin(ScrollTrigger)

const CANONICAL = 'https://www.framestudio.co.ke/portfolio/designs'

/**
 * The design index — `/portfolio/designs`.
 *
 * A grid of small cards, four across on a laptop. The shelf on `/portfolio` is
 * the sampler; this page is the whole set, so it is scanned rather than read —
 * a piece is a capture, a name and one line, and the page it opens does the
 * rest.
 *
 * The order is the dashboard's `sort_order` (see fetchPortfolio), so arranging
 * the page is a drag in the dashboard, not an edit here. It is deliberately not
 * chronological and the copy says so.
 */
export default function Designs() {
  const { designs, loading } = useDesigns()
  const pageRef = useRef(null)

  // `designs.length` in the deps: the rows only exist once the read lands, and a
  // reveal registered against an empty list would leave every card static.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-hero]',
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7, stagger: 0.08, ease: 'power3.out' },
      )

      gsap.utils.toArray('[data-reveal]').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          },
        )
      })
    }, pageRef)

    return () => ctx.revert()
  }, [designs.length])

  const count = designs.length

  const listLd = count
    ? {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'Designs — FrameStudio',
        description:
          'Sections, interfaces and documents taken from the pages FrameStudio shipped them on.',
        url: CANONICAL,
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: count,
          itemListElement: designs.map((design, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: design.title,
            url: `${CANONICAL}/${design.slug}`,
          })),
        },
      }
    : null

  return (
    <div ref={pageRef} className="bg-paper">
      <PageMeta
        title="Designs — sections, interfaces and documents | FrameStudio"
        description="Sections, interfaces and documents taken from the pages FrameStudio built them for — real captures, one piece at a time."
        path="/portfolio/designs"
      />
      {listLd ? (
        <script type="application/ld+json">{JSON.stringify(listLd)}</script>
      ) : null}

      <header className="pt-28 pb-14 md:pt-36 md:pb-20">
        <div className="mx-auto max-w-[1280px] px-6 md:px-10 lg:px-16">
          <div
            data-hero
            className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-ink/40"
          >
            <Link
              to="/portfolio"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-ink"
            >
              <ArrowLeft size={11} aria-hidden="true" />
              The work
            </Link>
            <span className="text-ink/20" aria-hidden="true">
              /
            </span>
            <span className="text-ink/60">Design</span>
          </div>

          <h1
            data-hero
            className="mt-8 max-w-[18ch] font-display text-[2.4rem] font-semibold leading-[0.98] tracking-[-0.03em] text-ink text-balance sm:text-5xl lg:text-[4.1rem]"
          >
            Sections from the pages we <span className="accent-italic">shipped.</span>
          </h1>

          <div
            data-hero
            className="mt-8 flex flex-col gap-5 border-t border-ink/10 pt-6 md:flex-row md:items-start md:justify-between"
          >
            <p className="max-w-xl text-[16px] leading-relaxed text-ink-soft">
              Heroes, interfaces and documents, captured from the pages they ran on. Arranged by
              hand rather than by date — open any one to see the screens and the thinking behind
              it.
            </p>
            {!loading && count ? (
              <p className="shrink-0 font-mono text-[10px] uppercase tracking-[0.2em] text-ink/40 md:text-right">
                {String(count).padStart(2, '0')} pieces
              </p>
            ) : null}
          </div>
        </div>
      </header>

      <section className="pb-20 md:pb-28">
        <div className="mx-auto max-w-[1280px] px-6 md:px-10 lg:px-16">
          {loading ? (
            <ul
              className="grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
              aria-hidden="true"
            >
              {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                <li key={i} className="space-y-3">
                  <div className="aspect-[4/3] animate-pulse rounded-xl bg-cream" />
                  <div className="h-3.5 w-3/4 animate-pulse rounded-full bg-ink/[0.09]" />
                  <div className="h-2.5 w-full animate-pulse rounded-full bg-ink/[0.06]" />
                  <div className="h-2 w-1/3 animate-pulse rounded-full bg-ink/[0.06]" />
                </li>
              ))}
            </ul>
          ) : count ? (
            <ul className="grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {designs.map((design) => (
                <DesignCard key={design.slug} design={design} />
              ))}
            </ul>
          ) : (
            <div className="rounded-3xl border border-dashed border-ink/20 bg-cream px-6 py-16 text-center">
              <p className="font-display text-xl font-semibold text-ink">
                Nothing on the shelf yet.
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-soft">
                Pieces appear here as they are published. If you expected something, it may be
                unpublished in the dashboard.
              </p>
              <Link
                to="/portfolio"
                className="mt-6 inline-flex items-center gap-2 border-b border-ink/25 pb-1 text-sm font-semibold text-ink transition-colors hover:border-accent"
              >
                See the whole builds
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      </section>

      <section className="border-t border-ink/10 bg-cream py-20 md:py-24">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-7 px-6 md:flex-row md:items-end md:justify-between md:px-10 lg:px-16">
          <div>
            <h2 className="max-w-[20ch] font-display text-[1.9rem] font-semibold leading-[1.04] tracking-[-0.03em] text-ink text-balance md:text-[2.4rem]">
              Want a section like <span className="accent-italic">this?</span>
            </h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-ink-soft">
              Every piece here is one part of a page we built for someone. Yours starts with the
              part that earns its keep.
            </p>
          </div>
          <Link
            to="/contact"
            className="group inline-flex shrink-0 items-center gap-2 rounded-full bg-ink px-7 py-4 font-semibold text-paper transition-colors hover:bg-accent hover:text-ink"
          >
            Start a project
            <ArrowRight
              size={17}
              aria-hidden="true"
              className="transition-transform group-hover:translate-x-0.5"
            />
          </Link>
        </div>
      </section>
    </div>
  )
}
