import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { Pause, Play } from 'lucide-react'

/**
 * The four jobs, cycling.
 *
 * One row is "current" at a time: it is bigger, full strength, and a bar under
 * it fills over the dwell so the eye knows which one it is on. When the bar
 * finishes, the next row takes over and the bar restarts lower down — that is
 * the whole mechanic, and it is what makes a block of copy into something you
 * watch instead of read.
 *
 * Obligations that come with content that moves on its own:
 * - A visible **Pause** button (WCAG 2.2.2). It keeps its state in
 *   `aria-pressed`, and the label is the action, not the status.
 * - `prefers-reduced-motion` gets no timer and no bars: every row renders at
 *   full strength and the section is a plain list.
 * - The cycle stops when the section is off screen. A tab left open should not
 *   keep animating.
 * - The bars and timers are decorative; the copy is in normal buttons, so a
 *   crawler and a screen reader see all four jobs regardless of the cycle.
 */
const DWELL = 4.5

export default function JobsCycle({ jobs }) {
  const rootRef = useRef(null)
  const barRefs = useRef([])
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [inView, setInView] = useState(true)
  const [reduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  useEffect(() => {
    if (reduced) return undefined

    const target = rootRef.current
    if (!target) return undefined

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.25 },
    )
    observer.observe(target)
    return () => observer.disconnect()
  }, [reduced])

  useEffect(() => {
    const bars = barRefs.current.filter(Boolean)
    if (!bars.length) return undefined

    // Rebuild the rail every cycle: finished rows filled, the rest empty. GSAP
    // owns these transforms, so React must never render an inline one — a
    // re-render mid-tween would snap the bar to full width.
    gsap.set(bars, { scaleX: 0 })
    const done = bars.slice(0, index)
    if (done.length) gsap.set(done, { scaleX: 1 })

    if (reduced || paused || !inView) return undefined

    const tween = gsap.fromTo(
      bars[index],
      { scaleX: 0 },
      {
        scaleX: 1,
        duration: DWELL,
        ease: 'none',
        onComplete: () => setIndex((current) => (current + 1) % jobs.length),
      },
    )

    return () => {
      tween.kill()
    }
  }, [index, paused, inView, reduced, jobs.length])

  const select = (next) => {
    if (next === index) return
    const bar = barRefs.current[index]
    if (bar) gsap.set(bar, { scaleX: 0 })
    setIndex(next)
  }

  return (
    <div ref={rootRef}>
      {reduced ? null : (
        <div className="mb-3 flex items-center justify-end">
          <button
            type="button"
            aria-pressed={paused}
            onClick={() => setPaused((value) => !value)}
            className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-ink/45 transition-colors hover:text-ink"
          >
            {paused ? <Play size={11} aria-hidden="true" /> : <Pause size={11} aria-hidden="true" />}
            {paused ? 'Play' : 'Pause'}
          </button>
        </div>
      )}

      <ul className="list-none border-t border-ink/10">
        {jobs.map((job, i) => {
          const active = reduced || i === index
          return (
            <li key={job.verb} className="border-b border-ink/10">
              <button
                type="button"
                onClick={() => select(i)}
                aria-current={active ? 'true' : undefined}
                className={`w-full pt-4 text-left transition-opacity duration-300 ${
                  active ? 'opacity-100' : 'opacity-40 hover:opacity-70'
                }`}
              >
                <div className="flex h-8 items-baseline justify-between gap-6">
                  <span
                    className={`font-display font-semibold tracking-[-0.02em] text-ink transition-all duration-500 motion-reduce:transition-none ${
                      active ? 'text-2xl' : 'text-lg'
                    }`}
                  >
                    {job.verb}
                  </span>
                  <span className="hidden font-mono text-[8.5px] uppercase tracking-[0.16em] text-ink/45 sm:block">
                    {job.tag}
                  </span>
                </div>
                <p
                  className={`mt-1.5 max-w-xl text-[15px] leading-relaxed transition-colors duration-300 ${
                    active ? 'text-ink/70' : 'text-ink/45'
                  }`}
                >
                  {job.line}
                </p>
              </button>

              <div className="mt-3 h-[2px] w-full overflow-hidden bg-ink/[0.08]" aria-hidden="true">
                <span
                  ref={(el) => (barRefs.current[i] = el)}
                  className="fs-job-bar block h-full bg-accent"
                />
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
