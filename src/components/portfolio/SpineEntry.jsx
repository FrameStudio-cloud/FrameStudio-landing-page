import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import PreviewClip from './PreviewClip'

/**
 * One piece on the design spine — a row of `/portfolio/designs`.
 *
 * The row is half on each side of the page's centre line: the image always
 * begins at the line, the words sit across it, and the side they take alternates
 * so the eye zig-zags down rather than down one column. Text on the left is
 * right-aligned, because the alignment edge faces the spine and the ragged edge
 * faces the viewport — the reverse reads as a mistake at this width.
 *
 * The whole row is one link (`grid`, not `contents`, so it stays a real box and
 * keeps its focus ring). Below `md` the grid collapses to one column with the
 * rail pinned to the left, which is the only version that works on a phone.
 */
export default function SpineEntry({ design, index, imageSide = 'right' }) {
  const imageLeft = imageSide === 'left'
  const position = String(index + 1).padStart(2, '0')
  const hasPlate = design.coverFit === 'contain'

  const imageCol = imageLeft ? 'md:col-start-1' : 'md:col-start-2'
  const wordsCol = imageLeft ? 'md:col-start-2' : 'md:col-start-1 md:text-right'

  return (
    <li data-reveal className="relative pl-10 md:pl-0">
      {/* The bullet on the line. Decorative: the row is already a link. */}
      <span
        aria-hidden="true"
        className="absolute left-4 top-2.5 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-paper ring-1 ring-ink/30 md:left-1/2 md:top-8"
      />

      <Link
        to={`/portfolio/designs/${design.slug}`}
        className="group grid gap-6 md:grid-cols-2 md:items-start md:gap-x-20 lg:gap-x-28"
      >
        <div className={`${imageCol} md:row-start-1`}>
          {design.cover ? (
            <div
              data-tile
              className={`overflow-hidden rounded-2xl bg-cream ${
                hasPlate ? 'p-4 sm:p-6' : ''
              }`}
            >
              {design.preview?.thumb && !hasPlate ? (
                // the motion is the piece. A plate entry (coverFit: contain) is
                // not a 16:10 crop of a live page, so it keeps its still.
                <PreviewClip
                  preview={design.preview}
                  className="aspect-[16/10] w-full transition-transform duration-700 ease-out group-hover:scale-[1.015]"
                />
              ) : (
                <img
                  src={design.cover}
                  alt={design.page ? `${design.title} — ${design.page}` : design.title}
                  loading="lazy"
                  decoding="async"
                  className={`w-full transition-transform duration-700 ease-out group-hover:scale-[1.015] ${
                    hasPlate ? 'h-auto object-contain' : 'aspect-[16/10] object-cover object-top'
                  }`}
                />
              )}
            </div>
          ) : (
            <div className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden rounded-2xl bg-ink">
              <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_85%_10%,rgba(255,90,54,0.18)_0%,transparent_45%)]" />
              <span className="relative font-display text-lg font-semibold text-paper/80">
                {design.title}
              </span>
            </div>
          )}
        </div>

        <div className={`${wordsCol} md:row-start-1 md:pt-2`}>
          <div
            className={`flex flex-wrap items-center gap-x-3 gap-y-1.5 md:w-full ${
              imageLeft ? '' : 'md:justify-end'
            }`}
          >
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink/35">
              {position}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink/45">
              {design.type}
            </span>
            {design.year ? (
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink/30">
                {design.year}
              </span>
            ) : null}
          </div>

          <h2 className="mt-4 font-display text-2xl font-semibold leading-[1.08] tracking-[-0.025em] text-ink transition-colors duration-300 group-hover:text-accent sm:text-[1.75rem]">
            {design.title}
          </h2>

          {design.excerpt ? (
            <p
              className={`mt-3 max-w-sm text-[15px] leading-relaxed text-ink-soft [text-wrap:pretty] ${
                imageLeft ? 'md:mr-auto' : 'md:ml-auto'
              }`}
            >
              {design.excerpt}
            </p>
          ) : null}

          <span
            className={`mt-6 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-ink/70 transition-colors duration-300 group-hover:text-accent ${
              imageLeft ? '' : 'md:flex-row-reverse'
            }`}
          >
            Open the piece
            <ArrowUpRight size={12} aria-hidden="true" />
          </span>
        </div>
      </Link>
    </li>
  )
}
