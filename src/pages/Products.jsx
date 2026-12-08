import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { PRODUCTS } from '../lib/products'
import PageMeta from '../components/PageMeta'

gsap.registerPlugin(ScrollTrigger)

const CANONICAL = 'https://www.framestudio.co.ke/products'

/**
 * The products shelf — `/products`.
 *
 * One product per row, full width, read left to right: number, name, what it
 * is, and the way in. A grid of cards was the obvious shape and the wrong one —
 * two cards side by side would put a product with a full site behind it on equal
 * footing with a name and a status chip, and the row is the honest unit when
 * there are two things rather than twelve.
 *
 * Every live row is a link: internal (`to`) to a page on this site, external
 * (`href`) to a product with its own domain, opened in a new tab. A row that is
 * neither stays plain text, because a row that looks clickable and goes nowhere
 * is the one thing a page like this must never ship.
 */
function ProductRow({ product, index }) {
  const label = String(index + 1).padStart(2, '0')

  // Shared, so an internal row and a product on its own domain cannot drift
  // into two slightly different rows.
  const rowClass =
    'group -mx-4 grid gap-3 rounded-2xl px-4 py-8 transition-colors hover:bg-cream/70 focus-visible:bg-cream/70 md:grid-cols-12 md:items-baseline md:gap-8 md:py-11'

  const body = (
    <>
      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink/35 md:col-span-1">
        {label}
      </span>

      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 md:col-span-4">
        <h2 className="font-display text-[1.9rem] font-semibold leading-none tracking-[-0.03em] text-ink md:text-[2.3rem]">
          {product.name}
        </h2>
        <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-ink/40">
          {product.kind}
        </span>
      </div>

      <p className="max-w-md text-[15px] leading-relaxed text-ink-soft md:col-span-4 md:max-w-none">
        {product.line}
      </p>

      <div className="flex items-start md:col-span-3 md:justify-end">
        {product.live ? (
          <span className="inline-flex items-center gap-2 text-sm font-semibold text-ink">
            {product.cta}
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink text-paper transition-colors group-hover:bg-accent group-hover:text-ink">
              <ArrowUpRight size={14} aria-hidden="true" />
            </span>
            {product.href ? <span className="sr-only"> (opens in a new tab)</span> : null}
          </span>
        ) : (
          <span className="inline-flex items-center gap-2 rounded-full border border-ink/15 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-ink/45">
            <span className="h-1.5 w-1.5 rounded-full bg-ink/25" aria-hidden="true" />
            {product.status}
          </span>
        )}
      </div>
    </>
  )

  return (
    <li data-reveal className="border-t border-ink/10">
      {product.href ? (
        <a href={product.href} target="_blank" rel="noopener noreferrer" className={rowClass}>
          {body}
        </a>
      ) : product.to ? (
        <Link to={product.to} className={rowClass}>
          {body}
        </Link>
      ) : (
        <div className="grid gap-3 px-0 py-8 md:grid-cols-12 md:items-baseline md:gap-8 md:py-11">
          {body}
        </div>
      )}
    </li>
  )
}

export default function Products() {
  const pageRef = useRef(null)

  useEffect(() => {
    // The page is written as its finished state: under reduced motion nothing
    // is hidden, so the prerender and the reader get the same rows.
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
  }, [])

  const count = PRODUCTS.length

  const listLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Products — FrameStudio',
    description:
      'The software FrameStudio builds and runs itself, starting with Keel, its shop dashboard.',
    url: CANONICAL,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: count,
      itemListElement: PRODUCTS.map((product, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: product.name,
        ...(product.to
          ? { url: `https://www.framestudio.co.ke${product.to}` }
          : product.href
            ? { url: product.href }
            : {}),
      })),
    },
  }

  return (
    <div ref={pageRef} className="bg-paper">
      <PageMeta
        title="Products we build and run ourselves | FrameStudio"
        description="The software FrameStudio builds and runs itself: Keel, the shop dashboard, and RovK20, a free invoice maker. One product per row, all of it live."
        path="/products"
      />
      <script type="application/ld+json">{JSON.stringify(listLd)}</script>

      <header className="pb-10 pt-28 md:pb-14 md:pt-36">
        <div className="mx-auto max-w-[1280px] px-6 md:px-10 lg:px-16">
          <h1
            data-hero
            className="max-w-[20ch] font-display text-[2.4rem] font-semibold leading-[0.98] tracking-[-0.03em] text-ink text-balance sm:text-5xl lg:text-[4.1rem]"
          >
            Software we build for <span className="accent-italic">ourselves.</span>
          </h1>

          <div
            data-hero
            className="mt-8 flex flex-col gap-5 border-t border-ink/10 pt-6 md:flex-row md:items-start md:justify-between"
          >
            <p className="max-w-xl text-[16px] leading-relaxed text-ink-soft">
              Client work pays the studio; these are the products we own and run. Keel keeps a
              shop's counter, stock and storefront in one place. RovK20 writes the invoice after
              the sale. Both are live, and both are ours.
            </p>
            <p className="shrink-0 font-mono text-[10px] uppercase tracking-[0.2em] text-ink/40 md:text-right">
              {String(count).padStart(2, '0')} products
            </p>
          </div>
        </div>
      </header>

      <section className="pb-16 md:pb-24">
        <div className="mx-auto max-w-[1280px] px-6 md:px-10 lg:px-16">
          <ol>
            {PRODUCTS.map((product, index) => (
              <ProductRow key={product.id} product={product} index={index} />
            ))}
          </ol>

          <p className="mt-8 border-t border-ink/10 pt-6 font-mono text-[10px] uppercase leading-relaxed tracking-[0.18em] text-ink/35">
            Built work for clients lives in the{' '}
            <Link to="/portfolio" className="border-b border-ink/25 pb-px text-ink/60 transition-colors hover:border-accent hover:text-ink">
              portfolio
            </Link>
            .
          </p>
        </div>
      </section>

      <section className="border-t border-ink/10 bg-cream py-20 md:py-24">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-7 px-6 md:flex-row md:items-end md:justify-between md:px-10 lg:px-16">
          <div>
            <h2 className="max-w-[22ch] font-display text-[1.9rem] font-semibold leading-[1.04] tracking-[-0.03em] text-ink text-balance md:text-[2.4rem]">
              Want one of these running your <span className="accent-italic">shop?</span>
            </h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-ink-soft">
              Keel is free to start and Pro adds the storefront and the bots. The rest is a
              conversation about how your counter actually works.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/keel"
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-ink/20 px-6 py-3.5 font-semibold text-ink transition-colors hover:border-ink/60"
            >
              See Keel
            </Link>
            <Link
              to="/contact"
              className="group inline-flex shrink-0 items-center gap-2 rounded-full bg-ink px-7 py-4 font-semibold text-paper transition-colors hover:bg-accent hover:text-ink"
            >
              Get started
              <ArrowRight
                size={17}
                aria-hidden="true"
                className="transition-transform group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
