import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'

/**
 * One site on the websites wall — `/portfolio/websites`.
 *
 * The tile is the screenshot. There is no card, no border and no padding: the
 * work is the object, and the words arrive on hover (or on focus) as a scrim
 * across the bottom edge, with a small mark in the corner so the tile reads as
 * something you can open rather than a picture.
 *
 * Below `sm` there is no hover, so the same caption sits under the image
 * instead of over it. That is why it is one element with two positions and not
 * two elements with one hidden: the title is always in the document, which is
 * what keeps the wall legible to a screen reader and to a crawler.
 */
export default function WallTile({ project }) {
  const shot = project.screenshots?.[0]

  return (
    <li className="group">
      <Link to={`/portfolio/${project.slug}`} className="block sm:relative">
        <div className="overflow-hidden rounded-2xl bg-cream">
          {shot?.url ? (
            <img
              src={shot.url}
              alt={`${project.title} — ${project.category.toLowerCase()}`}
              loading="lazy"
              decoding="async"
              className="aspect-[16/10] w-full object-cover object-top transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.02]"
            />
          ) : (
            <div className="relative flex aspect-[16/10] w-full items-center justify-center bg-ink">
              <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_85%_10%,rgba(255,90,54,0.18)_0%,transparent_45%)]" />
              <span className="relative px-6 text-center font-display text-lg font-semibold text-paper/80">
                {project.title}
              </span>
            </div>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between gap-4 sm:absolute sm:inset-x-0 sm:bottom-0 sm:mt-0 sm:rounded-b-2xl sm:bg-gradient-to-t sm:from-ink/95 sm:via-ink/60 sm:to-transparent sm:p-5 sm:opacity-0 sm:transition-opacity sm:duration-300 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 motion-reduce:transition-none">
          <h2 className="min-w-0 font-display text-[15px] font-semibold leading-snug tracking-[-0.01em] text-ink sm:text-[17px] sm:text-paper">
            {project.title}
          </h2>

          <span
            aria-hidden="true"
            className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-full bg-paper/95 text-ink sm:flex"
          >
            <ArrowUpRight size={15} />
          </span>
        </div>
      </Link>
    </li>
  )
}
