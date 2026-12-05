import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { KEEL_CASE_STUDY, KEEL_URL } from '../../lib/keel'

/**
 * The Keel cover.
 *
 * Modelled on the "tools fan into one product" composition: a centred
 * headline, two pills, and a bundle of hairlines sweeping in from both edges to
 * a single tile — the shop's tools arriving at one screen. The lines are one
 * SVG (not a background image), so they stay crisp, theme with the accent, and
 * can draw themselves in.
 *
 * The satellites are Keel's real integrations, not decoration borrowed from the
 * reference: WhatsApp orders, M-Pesa, the Telegram bot and Paystack cards. They
 * are aria-hidden and the caption underneath names them, so the logos are a
 * shortcut for people who recognise them rather than the only way to read it.
 *
 * Type: the headline is set in Instrument Serif across the whole line, not just
 * one italic word. That is a deliberate exception for this cover — it is the
 * reference's voice and the page's own room — and it is recorded in AGENTS.md.
 *
 * Everything degrades: with no JS and under `prefers-reduced-motion` the lines
 * are simply drawn, and every tile sits where the animation would leave it.
 */

/** Horizontal positions of the fan lines in the 1440×420 viewBox. */
const LINE_YS = [30, 75, 120, 165, 210, 255, 300, 345, 390]

const leftPath = (y) => `M -40 ${y} C 220 ${y}, 600 210, 700 ${210 + (y - 210) * 0.05}`
const rightPath = (y) => `M 1480 ${y} C 1220 ${y}, 840 210, 740 ${210 + (y - 210) * 0.05}`

/** Edge lines are fainter, so the bundle reads as depth rather than a mesh. */
const lineOpacity = (y) => (0.26 - (Math.abs(y - 210) / 210) * 0.14).toFixed(2)

function Tile({ src, name, className, wide = false }) {
  return (
    <span
      aria-hidden="true"
      data-tile
      className={`absolute z-10 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-2xl bg-paper shadow-[0_18px_36px_-20px_rgba(11,11,11,0.4)] ring-1 ring-ink/[0.07] md:h-14 md:w-14 md:rounded-[18px] ${className}`}
    >
      <img
        src={src}
        alt=""
        loading="lazy"
        decoding="async"
        className={wide ? 'h-auto w-9 md:w-12' : 'h-6 w-6 md:h-7 md:w-7'}
      />
      <span className="sr-only">{name}</span>
    </span>
  )
}

export default function KeelHero() {
  const rootRef = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-hero-copy]',
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7, stagger: 0.09, ease: 'power3.out' },
      )

      const paths = gsap.utils.toArray('[data-fan-line]')
      paths.forEach((path) => {
        const length = path.getTotalLength()
        gsap.set(path, { strokeDasharray: length, strokeDashoffset: length })
      })

      if (paths.length) {
        gsap.to(paths, {
          strokeDashoffset: 0,
          duration: 1.15,
          ease: 'power2.out',
          delay: 0.15,
          stagger: { each: 0.02, from: 'center' },
        })
      }

      gsap.fromTo(
        '[data-tile]',
        { y: 10, opacity: 0, scale: 0.94 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.55,
          stagger: 0.07,
          ease: 'power3.out',
          delay: 0.45,
        },
      )
    }, rootRef)

    return () => ctx.revert()
  }, [])

  return (
    <section ref={rootRef} className="relative overflow-hidden bg-paper">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[420px] bg-[radial-gradient(60%_60%_at_50%_100%,rgba(255,90,54,0.07),transparent_72%)]"
      />

      <div className="relative z-10 mx-auto max-w-[1400px] px-6 pt-28 text-center md:px-10 md:pt-36 lg:px-16">
        <div className="mx-auto max-w-[1100px]">
          <h1
            data-hero-copy
            className="mx-auto max-w-[15ch] text-balance font-serif text-[2.75rem] font-normal leading-[0.95] tracking-[-0.02em] text-ink sm:text-[3.7rem] md:text-[4.6rem] lg:text-[5.2rem]"
          >
            The whole shop, on one screen.
          </h1>

          <p
            data-hero-copy
            className="mx-auto mt-6 max-w-xl text-[16px] leading-relaxed text-ink-soft md:text-[17px]"
          >
            Keel keeps sales, stock, invoices and M-Pesa on one screen — with an assistant that
            answers from your real numbers.
          </p>

          <div data-hero-copy className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href={KEEL_URL}
              target="_blank"
              rel="noreferrer"
              className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent px-7 py-3.5 text-[15px] font-semibold text-ink transition-colors hover:bg-accent-deep sm:w-auto"
            >
              Open Keel — free
              <ArrowUpRight
                size={17}
                aria-hidden="true"
                className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </a>
            <Link
              to={KEEL_CASE_STUDY}
              className="group inline-flex w-full items-center justify-center gap-2 rounded-full border border-accent/45 px-7 py-3.5 text-[15px] font-semibold text-ink transition-colors hover:border-accent hover:bg-accent/[0.06] sm:w-auto"
            >
              The case study
              <ArrowRight
                size={16}
                aria-hidden="true"
                className="transition-transform group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </div>
      </div>

      {/* The fan. It runs the width of the site's content column — the same
          gutters as every other section — rather than the viewport, so the page
          keeps the site's frame instead of becoming an edge-to-edge poster. */}
      <div className="relative mx-auto mb-12 mt-4 h-[300px] w-full max-w-[1400px] px-6 md:mb-16 md:mt-6 md:h-[380px] md:px-10 lg:px-16">
        <div className="relative h-full w-full">
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 420"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full"
          >
            <g fill="none" stroke="currentColor" className="text-accent">
              {LINE_YS.map((y) => (
                <path
                  key={`l-${y}`}
                  data-fan-line
                  d={leftPath(y)}
                  style={{ opacity: lineOpacity(y) }}
                  strokeWidth="1"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
              {LINE_YS.map((y) => (
                <path
                  key={`r-${y}`}
                  data-fan-line
                  d={rightPath(y)}
                  style={{ opacity: lineOpacity(y) }}
                  strokeWidth="1"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </g>
          </svg>

          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/[0.12] blur-2xl"
          />

          <Tile
            src="/logos/whatsapp.svg"
            name="WhatsApp"
            className="left-[15%] top-[30%]"
          />
          <Tile
            src="/logos/mpesa.svg"
            name="M-Pesa"
            wide
            className="left-[29%] top-[66%]"
          />
          <Tile
            src="/logos/telegram.svg"
            name="Telegram"
            className="left-[85%] top-[30%]"
          />
          <Tile
            src="/logos/paystack-mark.png"
            name="Paystack"
            className="left-[71%] top-[66%]"
          />

          <span
            data-tile
            className="absolute left-1/2 top-1/2 z-20 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[24px] bg-accent shadow-[0_30px_60px_-26px_rgba(255,90,54,0.7)] md:h-24 md:w-24 md:rounded-[28px]"
          >
            <img
              src="/logos/keel-mark.png"
              alt=""
              className="h-10 w-10 brightness-0 invert md:h-12 md:w-12"
            />
          </span>
        </div>
      </div>
    </section>
  )
}
