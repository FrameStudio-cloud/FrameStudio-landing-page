import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useProjects } from '../lib/projects'
import WallTile from '../components/portfolio/WallTile'
import PageMeta from '../components/PageMeta'

const CANONICAL = 'https://www.framestudio.co.ke/portfolio/websites'

/**
 * The websites wall — `/portfolio/websites`.
 *
 * Whole builds only (`category = 'Websites'`), as screenshots with no furniture
 * around them. No spine here: the line belongs to the section pieces in
 * `/portfolio/designs`, where each one is a single moment worth a descent. A
 * site is a thing you recognise at a glance, so the wall is a grid you scan.
 *
 * Deliberately unanimated: seven screenshots fading in as you scroll is a page
 * that flickers. The only motion is the caption arriving on hover.
 *
 * Data is the same read as `/portfolio` (`fetchPortfolio`), filtered here — a
 * site published in the dashboard appears on both pages with no second step.
 */
export default function Websites() {
  const { projects, loading } = useProjects()
  // `projects` never contains designs — fetchPortfolio splits them — so this is
  // the whole-build list, filtered to sites.
  const sites = projects.filter((project) => project.category === 'Websites')
  const count = sites.length

  const listLd = count
    ? {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'Websites — FrameStudio',
        description:
          'Screenshots of the websites FrameStudio has built for Kenyan businesses.',
        url: CANONICAL,
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: count,
          itemListElement: sites.map((site, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: site.title,
            url: `https://www.framestudio.co.ke/portfolio/${site.slug}`,
          })),
        },
      }
    : null

  return (
    <div className="bg-paper">
      <PageMeta
        title="Websites we've built for Kenyan businesses | FrameStudio"
        description="Screenshots of the websites FrameStudio has built for Kenyan businesses. Open one for the screens, the palette and the story behind it."
        path="/portfolio/websites"
      />
      {listLd ? <script type="application/ld+json">{JSON.stringify(listLd)}</script> : null}

      <header className="pt-28 pb-10 md:pt-36 md:pb-14">
        <div className="mx-auto max-w-[1400px] px-6 md:px-10 lg:px-16">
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
            <span className="text-ink/60">Websites</span>
          </div>

          <h1 className="mt-8 max-w-[16ch] font-display text-[2.4rem] font-semibold leading-[0.98] tracking-[-0.03em] text-ink text-balance sm:text-5xl lg:text-[4.1rem]">
            The websites we've built, as they <span className="accent-italic">ship.</span>
          </h1>

          <div className="mt-8 flex flex-col gap-5 border-t border-ink/10 pt-6 md:flex-row md:items-start md:justify-between">
            <p className="max-w-xl text-[16px] leading-relaxed text-ink-soft">
              Every website we have built, photographed on the page it shipped to. Hover one to see
              what it is, or open it for the screens, the palette and the story.
            </p>
            {!loading && count ? (
              <p className="shrink-0 font-mono text-[10px] uppercase tracking-[0.2em] text-ink/40 md:text-right">
                {String(count).padStart(2, '0')} sites
              </p>
            ) : null}
          </div>
        </div>
      </header>

      <section className="pb-20 md:pb-28">
        <div className="mx-auto max-w-[1400px] px-6 md:px-10 lg:px-16">
          {loading ? (
            <ul className="grid grid-cols-1 gap-x-4 gap-y-7 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3" aria-hidden="true">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <li key={i}>
                  <div className="aspect-[16/10] animate-pulse rounded-2xl bg-cream" />
                  <div className="mt-3 h-3 w-1/2 animate-pulse rounded-full bg-ink/[0.07] sm:hidden" />
                </li>
              ))}
            </ul>
          ) : count ? (
            <ul className="grid grid-cols-1 gap-x-4 gap-y-7 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
              {sites.map((site) => (
                <WallTile key={site.slug} project={site} />
              ))}
            </ul>
          ) : (
            <div className="rounded-3xl border border-dashed border-ink/20 bg-cream px-6 py-16 text-center">
              <p className="font-display text-xl font-semibold text-ink">
                No websites on the wall yet.
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-soft">
                A site appears here the day it is published in the dashboard under Websites.
              </p>
              <Link
                to="/portfolio/designs"
                className="mt-6 inline-flex items-center gap-2 border-b border-ink/25 pb-1 text-sm font-semibold text-ink transition-colors hover:border-accent"
              >
                See the section designs
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      </section>

      <section className="border-t border-ink/10 bg-cream py-20 md:py-24">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-7 px-6 md:flex-row md:items-end md:justify-between md:px-10 lg:px-16">
          <div>
            <h2 className="max-w-[22ch] font-display text-[1.9rem] font-semibold leading-[1.04] tracking-[-0.03em] text-ink text-balance md:text-[2.4rem]">
              Want your site on this <span className="accent-italic">wall?</span>
            </h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-ink-soft">
              Every build here started as one page and one clear action. Yours starts with a written
              quote and a date.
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
