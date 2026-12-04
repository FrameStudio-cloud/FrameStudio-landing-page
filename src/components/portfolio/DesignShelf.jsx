import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { useDesigns } from '../../lib/projects'

/**
 * The design shelf — sections of sites, one card each, under the project grid.
 *
 * Same card pattern as the projects above it on purpose: a thumbnail, a name
 * and a way in. The difference is the register: these are single sections
 * rather than whole builds, so each one opens its own page instead of a case
 * study, and the type sits on the image rather than under it.
 *
 * This is a sampler, not the index: the three most recent pieces, and a link to
 * `/portfolio/designs` where the whole set hangs on a spine. Two pages showing
 * every piece at full length would compete with each other.
 *
 * Cards come from the dashboard (`kind = 'design'` in portfolio_projects).
 * There is no seed file: with nothing published the section returns null.
 */
export default function DesignShelf() {
  const { designs } = useDesigns()

  if (!designs.length) return null

  const shown = designs.slice(0, 3)

  return (
    <section id="designs" className="bg-cream py-20 md:py-28">
      <div className="mx-auto max-w-[1400px] px-6 md:px-10 lg:px-16">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <p className="flex flex-wrap items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.22em] text-accent">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              Design
              <span className="text-ink/25" aria-hidden="true">
                /
              </span>
              <span className="text-ink/40">
                {String(designs.length).padStart(2, '0')} pieces
              </span>
            </p>
            <h2 className="mt-5 font-display text-[2rem] font-semibold leading-[1.02] tracking-[-0.03em] text-ink text-balance md:text-4xl lg:text-[3.1rem]">
              Sections, on their <span className="accent-italic">own.</span>
            </h2>
          </div>

          <div className="max-w-sm lg:text-right">
            <p className="text-[15px] leading-relaxed text-ink-soft">
              Heroes, interfaces and documents, photographed from the pages they shipped on.
              Open one to see the screens and the thinking behind it.
            </p>
            <Link
              to="/portfolio/designs"
              className="group mt-5 inline-flex items-center gap-1.5 border-b border-ink/20 pb-1 font-mono text-[10px] uppercase tracking-[0.18em] text-ink transition-colors hover:border-accent hover:text-accent"
            >
              All {designs.length} on the spine
              <ArrowRight
                size={13}
                aria-hidden="true"
                className="transition-transform group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((design) => (
            <Link
              key={design.slug}
              to={`/portfolio/designs/${design.slug}`}
              className="group flex flex-col overflow-hidden rounded-3xl border border-ink/10 bg-paper transition-colors duration-500 hover:border-ink/30"
            >
              <div className="relative aspect-[16/9] overflow-hidden bg-cream">
                {design.cover ? (
                  <img
                    src={design.cover}
                    alt={design.page ? `${design.title} — ${design.page}` : design.title}
                    loading="lazy"
                    decoding="async"
                    className={`h-full w-full transition-transform duration-700 group-hover:scale-[1.04] ${
                      design.coverFit === 'contain' ? 'object-contain' : 'object-cover object-top'
                    }`}
                  />
                ) : (
                  <div className="relative flex h-full w-full items-center justify-center bg-ink">
                    <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_85%_10%,rgba(255,90,54,0.18)_0%,transparent_45%)]" />
                    <span className="relative font-display text-lg font-semibold text-paper/80">
                      {design.title}
                    </span>
                  </div>
                )}
                <span className="absolute left-4 top-4 rounded-full bg-paper/95 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.16em] text-ink/60">
                  {design.type}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-6">
                <h3 className="font-display text-lg font-semibold text-ink transition-colors group-hover:text-accent">
                  {design.title}
                </h3>
                <p className="mt-2 mb-5 line-clamp-2 flex-1 text-sm leading-relaxed text-ink-soft">
                  {design.excerpt}
                </p>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink/70 transition-colors group-hover:text-accent">
                    Open the piece <ArrowUpRight size={14} />
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink/35">
                    {design.year}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        <p className="mt-8 font-mono text-[10px] uppercase leading-relaxed tracking-[0.16em] text-ink/35">
          Real sections of real pages — captured, not rendered.
        </p>
      </div>
    </section>
  )
}
