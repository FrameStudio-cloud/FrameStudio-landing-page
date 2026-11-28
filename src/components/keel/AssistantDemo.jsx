import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUp } from 'lucide-react'

gsap.registerPlugin(ScrollTrigger)

/**
 * The assistant, drawn rather than captured: a real exchange needs a real shop
 * and a real question, and this is neither. Everything it says is labelled
 * sample data, and the limits beside it are the product's own — the assistant
 * works from the shop's rows and asks before it writes.
 *
 * The turns rise in one at a time when the panel comes into view, at roughly
 * the pace the real assistant answers. That is the whole animation: no loop, no
 * Pause button, and `prefers-reduced-motion` renders the finished conversation.
 */
const TURNS = [
  { from: 'owner', text: "What's my slowest product this month?" },
  {
    from: 'keel',
    text: 'Basic White Tee — 2 sales in 30 days, 26 still in stock. At that rate the stock lasts about 13 months. Add it to a clearance collection?',
  },
  { from: 'owner', text: 'Log KSh 3,500 transport for today.' },
  { from: 'keel', text: 'Recorded: KSh 3,500 transport. Net profit today is now KSh 8,200.' },
]

const CAPABILITIES = [
  'Answers from your sales, stock and expenses',
  'Reads invoices and expenses back in shillings',
  'Logs a sale or an expense — and asks first',
]

export default function AssistantDemo() {
  const rootRef = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-turn]',
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.42,
          stagger: 0.42,
          ease: 'power2.out',
          scrollTrigger: { trigger: rootRef.current, start: 'top 78%', toggleActions: 'play none none none' },
        },
      )
    }, rootRef)

    return () => ctx.revert()
  }, [])

  return (
    <div ref={rootRef} className="grid gap-8 lg:grid-cols-12 lg:gap-12">
      <div className="lg:col-span-7">
        <div className="overflow-hidden rounded-2xl border border-paper/10 bg-paper/[0.03]">
          <div className="flex items-center gap-2.5 border-b border-paper/10 px-4 py-3">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-accent/15 font-display text-[11px] font-semibold text-accent">
              K
            </span>
            <span className="text-[13px] font-semibold text-paper">Keel Assistant</span>
            <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-accent/80">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              Online
            </span>
            <span className="ml-auto rounded-full border border-paper/15 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-paper/40">
              Pro
            </span>
          </div>

          <div className="space-y-3 p-4">
            {TURNS.map((turn, i) => (
              <div
                key={i}
                data-turn
                className={`flex ${turn.from === 'owner' ? 'justify-end' : 'justify-start'}`}
              >
                <p
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                    turn.from === 'owner'
                      ? 'rounded-br-sm bg-accent text-ink'
                      : 'rounded-bl-sm border border-paper/10 bg-paper/[0.05] text-paper/75'
                  }`}
                >
                  {turn.text}
                </p>
              </div>
            ))}

            <div data-turn className="flex items-center gap-2 pt-1">
              <span className="flex-1 rounded-full border border-paper/10 bg-paper/[0.02] px-3.5 py-2.5 text-[12px] text-paper/25">
                Ask about your shop…
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-paper/10 text-paper/40">
                <ArrowUp size={15} aria-hidden="true" />
              </span>
            </div>
          </div>
        </div>

        <p className="mt-2 font-mono text-[8px] uppercase tracking-[0.13em] text-paper/40">
          Sample conversation · sample shop · not live data
        </p>
      </div>

      <ul className="space-y-5 lg:col-span-5">
        {CAPABILITIES.map((line) => (
          <li
            key={line}
            className="flex items-start gap-3 border-t border-paper/10 pt-4 text-[15px] leading-relaxed text-paper/60 first:border-t-0 first:pt-0"
          >
            <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" aria-hidden="true" />
            {line}
          </li>
        ))}
        <li className="pt-1 font-mono text-[9px] uppercase leading-relaxed tracking-[0.14em] text-paper/40">
          Answers come from the shop&rsquo;s own rows · nothing is trained on your data
        </li>
      </ul>
    </div>
  )
}
