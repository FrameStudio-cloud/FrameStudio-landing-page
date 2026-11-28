import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowRight, Check } from 'lucide-react'

gsap.registerPlugin(ScrollTrigger)

/**
 * M-Pesa at the counter, as three objects rather than a paragraph.
 *
 * The middle step is the customer's phone because that is where the work
 * actually happens — the shop types an amount and then waits. Drawn in DOM so
 * it stays sharp on a cheap screen and can be read by a search engine.
 *
 * The animation is one pass, triggered when the row comes into view: the cards
 * settle, the PIN dots fill, the tick lands. Nothing loops next to other
 * content, so there is no Pause button to carry — and `prefers-reduced-motion`
 * skips the timeline entirely, leaving the finished receipt.
 */
const STEPS = [
  { id: 'collect', title: 'Type the amount', note: 'At the counter, on the same screen as the sale.' },
  { id: 'prompt', title: 'Their phone buzzes', note: 'An M-Pesa prompt in the customer’s hand. No app.' },
  { id: 'done', title: 'The sale records itself', note: 'No cash box, no SMS screenshot to reconcile later.' },
]

export default function StkSteps() {
  const rootRef = useRef(null)
  const dotsRef = useRef([])
  const checkRef = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: rootRef.current, start: 'top 80%', toggleActions: 'play none none none' },
      })

      tl.fromTo(
        '[data-step-card]',
        { y: 22, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, stagger: 0.12, ease: 'power3.out' },
      )
        .fromTo(
          dotsRef.current,
          { scale: 0.4, opacity: 0.25 },
          { scale: 1, opacity: 1, duration: 0.22, stagger: 0.16, ease: 'power2.out' },
          '-=0.2',
        )
        .fromTo(
          checkRef.current,
          { scale: 0.2, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.32, ease: 'back.out(2.4)' },
          '-=0.1',
        )
    }, rootRef)

    return () => ctx.revert()
  }, [])

  return (
    <ol ref={rootRef} className="grid list-none grid-cols-1 gap-4 md:grid-cols-3 md:gap-0">
      {STEPS.map((step, i) => (
        <li key={step.id} data-step-card className="relative md:px-3">
          <div className="h-full rounded-2xl border border-ink/10 bg-white/60 p-4">
            <div className="flex items-baseline justify-between">
              <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink/40">
                Step {String(i + 1).padStart(2, '0')}
              </p>
              <p className="font-display text-[13px] font-semibold tracking-[-0.01em] text-ink">{step.title}</p>
            </div>

            <div className="mt-4 min-h-[124px]">
              {step.id === 'collect' ? (
                <div className="rounded-xl border border-ink/10 bg-paper p-3">
                  <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-ink/40">Amount</p>
                  <p className="mt-1 font-display text-2xl font-semibold tracking-[-0.02em] text-ink">KSh 3,200</p>
                  <div className="mt-3 flex items-center justify-between rounded-lg border border-ink/10 bg-white px-2.5 py-1.5">
                    <span className="text-[11px] text-ink/50">07•• ••• •42</span>
                    <span className="rounded-md bg-ink px-2 py-1 text-[10px] font-semibold text-paper">Send prompt</span>
                  </div>
                </div>
              ) : null}

              {step.id === 'prompt' ? (
                <div className="rounded-xl bg-ink p-3">
                  <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-paper/40">M-Pesa</p>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-paper/80">
                    Keel wants to charge <strong className="font-semibold text-paper">KSh 3,200</strong> to your
                    number. Enter your M-Pesa PIN to pay.
                  </p>
                  <div className="mt-3 flex gap-1.5">
                    {[0, 1, 2, 3].map((dot) => (
                      <span
                        key={dot}
                        ref={(el) => (dotsRef.current[dot] = el)}
                        className="h-1.5 w-1.5 rounded-full bg-accent"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                </div>
              ) : null}

              {step.id === 'done' ? (
                <div className="rounded-xl border border-ink/10 bg-paper p-3">
                  <div className="flex items-center justify-between text-[11px] text-ink/60">
                    <span>Sneakers × 1</span>
                    <span>KSh 3,200</span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-ink/60">
                    <span>M-Pesa</span>
                    <span>KSh 3,200</span>
                  </div>
                  <div className="mt-2.5 flex items-center gap-1.5 border-t border-ink/10 pt-2.5 text-[11px] font-semibold text-ink">
                    <span
                      ref={i === 2 ? checkRef : undefined}
                      className="flex h-4 w-4 items-center justify-center rounded-full bg-accent text-ink"
                    >
                      <Check size={10} strokeWidth={4} aria-hidden="true" />
                    </span>
                    Sale #1042 recorded
                  </div>
                </div>
              ) : null}
            </div>

            <p className="mt-3 text-[12px] leading-relaxed text-ink-soft">{step.note}</p>
          </div>

          {i < STEPS.length - 1 ? (
            <span className="absolute -right-2 top-1/2 z-10 hidden -translate-y-1/2 md:flex">
              <span className="flex h-6 w-6 items-center justify-center rounded-full border border-ink/10 bg-paper text-ink/40">
                <ArrowRight size={12} aria-hidden="true" />
              </span>
            </span>
          ) : null}
        </li>
      ))}
    </ol>
  )
}
