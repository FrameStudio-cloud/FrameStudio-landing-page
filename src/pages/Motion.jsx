import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useMotion } from '../lib/projects'
import PreviewClip from '../components/portfolio/PreviewClip'
import PageMeta from '../components/PageMeta'

const CANONICAL = 'https://www.framestudio.co.ke/portfolio/motion'

/**
 * The motion index — `/portfolio/motion`.
 *
 * A grid, not the designs spine, because the thing being shown is time rather
 * than composition: two columns give each clip enough width to read at a
 * glance, and the zig-zag of the spine would make the page about the layout
 * instead of the movement.
 *
 * What appears here is decided in the dashboard, not in this file: a piece
 * needs the `motion` facet tag *and* a clip. The tag is the curation; the clip
 * is the fact. A tag with no clip would be a tile that never moves, so the page
 * requires both (see `isMotion` in lib/designs.js).
 *
 * Movement is on hover, one tile at a time, for the same reason the wall works
 * that way: a grid of clips playing at once exhausts the device's decoders and
 * reads as a slot machine. Touch devices get the poster here and the full
 * section — which plays in view — one tap away.
 */
export default function Motion() {
  const { motion, loading } = useMotion()
  const count = motion.length

  const listLd = count
    ? {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'Motion — FrameStudio',
        description:
          'Animated sections, stepped frame by frame from the pages FrameStudio built them for.',
        url: CANONICAL,
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: count,
          itemListElement: motion.map((piece, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: piece.title,
            url: `https://www.framestudio.co.ke${piece.href}`,
          })),
        },
      }
    : null

  return (
    <div className="bg-paper">
      <PageMeta
        title="Motion — animated sections, captured frame by frame | FrameStudio"
        description="Sections that move: stepped frame by frame from the pages they live on, so the timing is exact and the loop lands where it should."
        path="/portfolio/motion"
      />
      {listLd ? <script type="application/ld+json">{JSON.stringify(listLd)}</script> : null}

      <header className="pt-28 pb-14 md:pt-36 md:pb-20">
        <div className="mx-auto max-w-[1280px] px-6 md:px-10 lg:px-16">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-ink/40">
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
            <span className="text-ink/60">Motion</span>
          </div>

          <h1 className="mt-8 max-w-[20ch] font-display text-[2.4rem] font-semibold leading-[0.98] tracking-[-0.03em] text-ink text-balance sm:text-5xl lg:text-[4.1rem]">
            Sections that move, <span className="accent-italic">captured</span> rather than
            recorded.
          </h1>

          <div className="mt-8 flex flex-col gap-5 border-t border-ink/10 pt-6 md:flex-row md:items-start md:justify-between">
            <p className="max-w-xl text-[16px] leading-relaxed text-ink-soft">
              Each clip is stepped frame by frame from the page it lives on, so the timing is exact
              and the loop lands where it should. Hover a tile to play it; open one for the full
              section.
            </p>
            {!loading && count ? (
              <p className="shrink-0 font-mono text-[10px] uppercase tracking-[0.2em] text-ink/40 md:text-right">
                {String(count).padStart(2, '0')} {count === 1 ? 'piece' : 'pieces'}
              </p>
            ) : null}
          </div>
        </div>
      </header>

      <section className="pb-20 md:pb-28">
        <div className="mx-auto max-w-[1280px] px-6 md:px-10 lg:px-16">
          {loading ? (
            <div className="grid gap-x-8 gap-y-14 md:grid-cols-2" aria-hidden="true">
              {[0, 1].map((i) => (
                <div key={i}>
                  <div className="aspect-[16/10] animate-pulse rounded-2xl bg-cream" />
                  <div className="mt-4 h-4 w-1/2 animate-pulse rounded-full bg-ink/[0.08]" />
                </div>
              ))}
            </div>
          ) : count ? (
            <ul className="grid gap-x-8 gap-y-14 md:grid-cols-2">
              {motion.map((piece) => (
                <li key={`${piece.slug}-${piece.href}`}>
                  <Link to={piece.href} className="group block">
                    <div
                      data-tile
                      className="overflow-hidden rounded-2xl border border-ink/10 bg-cream"
                    >
                      <PreviewClip
                        preview={piece.preview}
                        className="aspect-[16/10] w-full transition-transform duration-700 ease-out motion-reduce:transition-none group-hover:scale-[1.015]"
                      />
                    </div>

                    <div className="mt-4 flex items-baseline justify-between gap-4">
                      <h2 className="min-w-0 font-display text-lg font-semibold leading-snug tracking-[-0.01em] text-ink">
                        {piece.title}
                      </h2>
                      <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.16em] text-ink/40">
                        {piece.seconds ? `${piece.seconds.toFixed(1)}s` : 'clip'}
                        {piece.seconds ? ` · ${piece.loop ? 'loop' : 'once'}` : ''}
                      </span>
                    </div>
                    <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-ink/35">
                      {piece.type}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-3xl border border-dashed border-ink/20 bg-cream px-6 py-16 text-center">
              <p className="font-display text-xl font-semibold text-ink">Nothing moving yet.</p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-soft">
                A piece appears here once it carries the <code className="font-mono">motion</code>{' '}
                tag and a clip. Both are set in the dashboard.
              </p>
              <Link
                to="/portfolio/designs"
                className="mt-6 inline-flex items-center gap-2 border-b border-ink/25 pb-1 text-sm font-semibold text-ink transition-colors hover:border-accent"
              >
                See the design sections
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
              Want a section that <span className="accent-italic">moves?</span>
            </h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-ink-soft">
              Motion is a rule, not a decoration. If it cannot be stated in one sentence, it will
              not survive contact with a real page.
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
