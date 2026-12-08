import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { useDesigns } from '../lib/projects'
import PageMeta from '../components/PageMeta'
import DesignCard from '../components/portfolio/DesignCard'
import PreviewClip from '../components/portfolio/PreviewClip'
import { absoluteUrl, pageTitle } from '../lib/meta'

/**
 * One piece from the design shelf — /portfolio/designs/<slug>.
 *
 * Deliberately the same skeleton as ProjectDetail: header, screens, the system,
 * the thinking, next. A design is a smaller unit than a project, so the page is
 * shorter, but it should not feel like a different website.
 */

// A specimen has to be set in the face it names, or the block is a lie.
const FONT_CLASS = {
  'Bricolage Grotesque': 'font-display',
  'Instrument Serif': 'font-serif italic',
  'General Sans': 'font-sans',
  'Space Mono': 'font-mono',
}

export default function DesignDetail() {
  const { slug } = useParams()
  const { designs, loading } = useDesigns()
  const design = designs.find((d) => d.slug === slug)

  if (loading && !design) {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center px-4">
        <div className="text-center space-y-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink/50">The FrameStudio Work</p>
          <p className="font-display text-2xl font-semibold text-ink">Loading…</p>
        </div>
      </div>
    )
  }

  if (!design) {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center px-4">
        <div className="text-center space-y-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink/50">The FrameStudio Work</p>
          <h1 className="font-display text-3xl font-semibold text-ink tracking-[-0.02em]">Design not found</h1>
          <p className="text-ink-soft text-sm">This piece may have been renamed or moved.</p>
          <Link
            to="/portfolio"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-black hover:text-accent uppercase tracking-[0.14em]"
          >
            <ArrowLeft size={13} />
            Back to the work
          </Link>
        </div>
      </div>
    )
  }

  const index = designs.findIndex((d) => d.slug === design.slug)
  // The next eight pieces, starting with the one after this — two full rows of
  // four on a laptop. Order is the dashboard's arrangement, so "more designs"
  // means "next on the shelf", not "similar": there is no similarity signal to
  // rank by, and inventing one would surface the same pieces first forever.
  const others = designs.filter((d) => d.slug !== design.slug)
  const startAt = others.length ? Math.max(index, 0) % others.length : 0
  const recommended = [...others.slice(startAt), ...others.slice(0, startAt)].slice(0, 8)
  const screens =
    design.screens?.length > 0
      ? design.screens
      : [
          {
            src: design.cover,
            title: design.title,
            caption: 'The section as it ships, captured from the live page at 1440px.',
          },
        ]

  return (
    <>
      <PageMeta
        title={pageTitle(`${design.title} — Design`)}
        description={design.excerpt}
        path={`/portfolio/designs/${design.slug}`}
        image={absoluteUrl(design.cover)}
        imageAlt={`${design.title} — design by FrameStudio`}
      />
      <script type="application/ld+json">
        {JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'CreativeWork',
          name: design.title,
          description: design.excerpt,
          url: `https://www.framestudio.co.ke/portfolio/designs/${design.slug}`,
          ...(design.cover ? { image: absoluteUrl(design.cover) } : {}),
          ...(design.date ? { dateCreated: design.date } : {}),
          ...(design.liveUrl ? { sameAs: design.liveUrl } : {}),
          genre: design.type,
          creator: {
            '@type': 'Organization',
            name: 'FrameStudio',
            url: 'https://www.framestudio.co.ke',
          },
        })}
      </script>

      <div className="bg-paper">
        <div className="max-w-[1200px] mx-auto px-6 md:px-10 pt-28 md:pt-36 pb-16">
          <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-ink/40">
            <Link to="/portfolio/designs" className="inline-flex items-center gap-1.5 hover:text-ink transition-colors">
              <ArrowLeft size={11} />
              All designs
            </Link>
            <Link to="/" className="inline-flex items-center gap-1.5 hover:text-ink transition-colors">
              FrameStudio
              <ArrowUpRight size={11} />
            </Link>
          </div>

          <header className="mt-10 border-y border-ink/15 py-10">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-ink-soft">
                {design.type}
              </p>
              {design.year && (
                <span className="text-[10px] uppercase tracking-[0.14em] text-ink/40">{design.year}</span>
              )}
              {design.page && (
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink/40">
                  {design.page}
                </span>
              )}
            </div>
            <h1 className="mt-5 font-display text-4xl sm:text-5xl font-semibold leading-[1.02] text-ink tracking-[-0.03em]">
              {design.title}
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-ink-soft max-w-2xl">{design.excerpt}</p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {design.path && (
                <a
                  href={design.path}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-accent text-ink text-xs font-semibold uppercase tracking-[0.16em] px-5 py-3 rounded-full transition-all hover:bg-accent-deep"
                >
                  See it on the page <ArrowUpRight size={14} />
                </a>
              )}
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 border border-ink/20 text-ink text-xs font-semibold uppercase tracking-[0.16em] px-5 py-3 rounded-full transition-all hover:border-ink/60"
              >
                Build something like this <ArrowRight size={14} />
              </Link>
            </div>
          </header>

          <article className="mt-12">
            <section>
              <div className="flex items-center gap-4">
                <h2 className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink/50">Screens</h2>
                <span className="h-px flex-1 bg-ink/10" />
              </div>
              <div className="mt-6 space-y-8">
                {screens.map((shot, i) => {
                  // A still fills the column: the capture is the work, so it is
                  // shown as large as the page allows rather than fitted into a
                  // fixed box (which left cream bands, then shrank the shot to
                  // clear a height cap). The frame follows the image because the
                  // image is width-driven — `h-auto` keeps its own proportions.
                  const isClip = i === 0 && Boolean(design.preview?.thumb)

                  return (
                    <figure key={`${shot.src}-${i}`}>
                      <div className="relative overflow-hidden rounded-2xl border border-ink/10 bg-cream">
                        {isClip ? (
                          // the hero is the motion. It plays while it is on screen
                          // and pauses when it is not — never on load, never
                          // under prefers-reduced-motion (PreviewClip handles both)
                          <PreviewClip
                            preview={design.preview}
                            always
                            className="aspect-[16/10] w-full"
                          />
                        ) : (
                          <img
                            src={shot.src}
                            alt={shot.title || shot.caption || design.title}
                            loading={i === 0 ? 'eager' : 'lazy'}
                            decoding="async"
                            className="block h-auto w-full"
                          />
                        )}
                      </div>
                      <figcaption className="mt-3 flex items-baseline justify-between gap-4 border-b border-ink/10 pb-3">
                        <span className="text-sm font-semibold text-ink">{shot.title || design.title}</span>
                        <span className="hidden sm:block text-[11px] uppercase tracking-[0.14em] text-ink/40">
                          Fig. {String(i + 1).padStart(2, '0')}
                        </span>
                      </figcaption>
                      {shot.caption && (
                        <p className="mt-2 text-sm leading-relaxed text-ink-soft">{shot.caption}</p>
                      )}
                    </figure>
                  )
                })}
              </div>
            </section>

            <section className="mt-16">
              <div className="flex items-center gap-4">
                <h2 className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink/50">The system</h2>
                <span className="h-px flex-1 bg-ink/10" />
              </div>

              <div className="mt-8 grid gap-8 lg:grid-cols-2">
                {design.palette?.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink/40">Colour</p>
                    <div className="mt-4 space-y-2">
                      {design.palette.map((c) => (
                        <div key={c.name} className="flex items-stretch gap-4 border border-ink/10 rounded-xl p-3">
                          <span
                            className="h-12 w-16 shrink-0 rounded-md ring-1 ring-inset ring-black/10"
                            style={{ backgroundColor: c.hex }}
                          />
                          <div className="flex flex-col justify-center min-w-0">
                            <span className="text-sm font-bold text-ink">{c.name}</span>
                            <span className="text-xs text-ink/40 font-mono uppercase">{c.hex}</span>
                          </div>
                          {c.role && (
                            <span className="ml-auto hidden sm:inline-block self-center text-xs text-ink-soft max-w-[40%] text-right">
                              {c.role}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {design.fonts?.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink/40">Type</p>
                    <div className="mt-4 space-y-2">
                      {design.fonts.map((f) => (
                        <div key={f.name} className="border border-ink/10 rounded-xl p-5">
                          <span
                            className={`block text-4xl text-ink ${
                              FONT_CLASS[f.name] || 'font-sans'
                            }`}
                          >
                            {f.specimen || 'AaBbCc'}
                          </span>
                          <div className="mt-3 flex items-center justify-between">
                            <span className="text-sm font-semibold text-ink">{f.name}</span>
                            {f.role && (
                              <span className="text-[11px] uppercase tracking-[0.14em] text-ink/40">
                                {f.role}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {design.tools?.length > 0 && (
                <div className="mt-8 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-ink/40 mr-2">
                    Built with
                  </span>
                  {design.tools.map((tool) => (
                    <span
                      key={tool}
                      className="rounded-full border border-ink/10 px-3 py-1 text-[11px] font-semibold text-ink-soft"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              )}
            </section>

            {design.notes?.length > 0 && (
              <section className="mt-16 max-w-3xl">
                <div className="flex items-center gap-4">
                  <h2 className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink/50">
                    The thinking
                  </h2>
                  <span className="h-px flex-1 bg-ink/10" />
                </div>
                <div className="mt-6">
                  {design.notes.map((block, i) => {
                    if (block.type === 'heading') {
                      return (
                        <h3
                          key={i}
                          className="mt-10 mb-3 font-display text-2xl sm:text-3xl font-semibold leading-snug text-ink tracking-[-0.02em]"
                        >
                          {block.text}
                        </h3>
                      )
                    }
                    if (block.type === 'paragraph') {
                      return (
                        <p key={i} className="mt-5 text-[1.0625rem] leading-[1.85] text-ink-soft">
                          {block.text}
                        </p>
                      )
                    }
                    return null
                  })}
                </div>
              </section>
            )}
          </article>

          {recommended.length > 0 && (
            <section className="mt-16 border-t border-ink/15 pt-10">
              <div className="flex items-center gap-4">
                <h2 className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink/50">
                  More designs
                </h2>
                <span className="h-px flex-1 bg-ink/10" />
                <Link
                  to="/portfolio/designs"
                  className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-ink/45 transition-colors hover:text-accent"
                >
                  All {designs.length}
                  <ArrowRight size={12} aria-hidden="true" />
                </Link>
              </div>
              <ul className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
                {recommended.map((piece) => (
                  <DesignCard key={piece.slug} design={piece} headingLevel="h3" />
                ))}
              </ul>
            </section>
          )}

          <div className="mt-16 border-t border-ink/10 pt-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
            <div>
              <p className="font-display text-lg font-semibold text-ink tracking-[-0.02em]">The FrameStudio Work</p>
              <p className="mt-1 text-xs text-ink/40">Post by post. Build by build.</p>
            </div>
            <Link
              to="/portfolio"
              className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-ink hover:text-accent transition-colors"
            >
              Browse all work <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      </div>
    </>
  )
}
