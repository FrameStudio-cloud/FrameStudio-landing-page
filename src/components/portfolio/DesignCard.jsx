import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import PreviewClip from './PreviewClip'

/**
 * One piece in the design index — a tile of `/portfolio/designs`.
 *
 * Small on purpose. Four of these sit across a laptop, so anything that needs
 * reading (the thinking, the palette, the screens) belongs on the piece's own
 * page, not in the tile. What is here is what you use to *choose*: the capture,
 * the name, one line, and what kind of section it is.
 *
 * The whole tile is one link, so the image, the words and the arrow are a single
 * hit target. `data-tile` is the hook `PreviewClip` listens on — it is the box
 * that plays the clip on hover, which is why it wraps the image rather than
 * sitting on it.
 *
 * `coverFit === 'contain'` entries are plates (a console, a document) whose
 * shape is not a 4:3 crop of a page, so they are letterboxed on cream instead of
 * cropped, and they keep their still rather than a clip.
 */
export default function DesignCard({ design, headingLevel: Heading = 'h2' }) {
  const hasPlate = design.coverFit === 'contain'
  const alt = design.page ? `${design.title} — ${design.page}` : design.title

  return (
    <li data-reveal className="min-w-0">
      <Link
        to={`/portfolio/designs/${design.slug}`}
        className="group flex h-full flex-col"
      >
        <div
          data-tile
          className="relative overflow-hidden rounded-xl bg-cream"
        >
          {design.cover ? (
            design.preview?.thumb && !hasPlate ? (
              // the motion is the piece; a plate keeps its still
              <PreviewClip
                preview={design.preview}
                className="aspect-[4/3] w-full transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
            ) : (
              <img
                src={design.cover}
                alt={alt}
                loading="lazy"
                decoding="async"
                className={`w-full transition-transform duration-700 ease-out group-hover:scale-[1.03] ${
                  hasPlate
                    ? 'aspect-[4/3] object-contain p-3'
                    : 'aspect-[4/3] object-cover object-top'
                }`}
              />
            )
          ) : (
            <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-ink">
              <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_85%_10%,rgba(255,90,54,0.18)_0%,transparent_45%)]" />
              <span className="relative px-4 text-center font-display text-base font-semibold text-paper/80">
                {design.title}
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col pt-3.5">
          <Heading className="font-display text-[15px] font-semibold leading-snug tracking-[-0.01em] text-ink transition-colors duration-300 group-hover:text-accent">
            {design.title}
          </Heading>

          {design.excerpt ? (
            <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-ink-soft">
              {design.excerpt}
            </p>
          ) : null}

          <span className="mt-auto flex items-center gap-2 pt-3 font-mono text-[9px] uppercase tracking-[0.16em] text-ink/40">
            {design.type ? <span className="truncate">{design.type}</span> : null}
            {design.type && design.year ? (
              <span className="text-ink/20" aria-hidden="true">
                /
              </span>
            ) : null}
            <span className="inline-flex shrink-0 items-center gap-1">
              {design.year}
              <ArrowUpRight
                size={11}
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </span>
          </span>
        </div>
      </Link>
    </li>
  )
}
