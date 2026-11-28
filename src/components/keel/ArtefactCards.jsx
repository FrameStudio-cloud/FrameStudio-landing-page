import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { BookOpen, MessageCircle, Smartphone, Table2 } from 'lucide-react'

gsap.registerPlugin(ScrollTrigger)

/**
 * The four places a shop's system lives before it has a dashboard.
 *
 * Loud on purpose: four cards in the accent, fading in weight from left to
 * right, so the section reads as a sequence of objects rather than a column of
 * copy nobody scans. The line on each card is a fragment, not a sentence —
 * this is a beat between the hero and the product, not an argument.
 *
 * Contrast: ink on accent, all four. The lightest card is accent/50 on paper,
 * which still carries dark text comfortably; do not drop below that.
 */
const CARDS = [
  {
    n: '01',
    title: 'Notebook',
    Icon: BookOpen,
    line: 'Stock counted Tuesday. Wrong by Friday.',
    tone: 'bg-accent',
  },
  {
    n: '02',
    title: 'WhatsApp',
    Icon: MessageCircle,
    line: 'Every order lives in a thread.',
    tone: 'bg-accent/85',
  },
  {
    n: '03',
    title: 'M-Pesa',
    Icon: Smartphone,
    line: 'Money in. Sale unknown.',
    tone: 'bg-accent/70',
  },
  {
    n: '04',
    title: 'Spreadsheet',
    Icon: Table2,
    line: 'Built by hand, at year end.',
    tone: 'bg-accent/55',
  },
]

export default function ArtefactCards() {
  const rootRef = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-artefact]',
        { y: 30, opacity: 0, rotate: -1.5, scale: 0.97 },
        {
          y: 0,
          opacity: 1,
          rotate: 0,
          scale: 1,
          duration: 0.6,
          stagger: 0.09,
          ease: 'power3.out',
          scrollTrigger: { trigger: rootRef.current, start: 'top 82%', toggleActions: 'play none none none' },
        },
      )
    }, rootRef)

    return () => ctx.revert()
  }, [])

  return (
    <ul ref={rootRef} className="grid list-none grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {CARDS.map((card) => (
        <li
          key={card.n}
          data-artefact
          className={`group relative overflow-hidden rounded-[26px] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_20px_44px_-34px_rgba(11,11,11,0.6)] transition-transform duration-300 hover:-translate-y-1 motion-reduce:transition-none ${card.tone}`}
        >
          <div className="flex items-center justify-between">
            <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-ink/55">{card.n}</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink/10 text-ink">
              <card.Icon size={15} strokeWidth={1.8} aria-hidden="true" />
            </span>
          </div>

          <p className="mt-8 font-display text-2xl font-semibold leading-none tracking-[-0.02em] text-ink">
            {card.title}
          </p>
          <p className="mt-2 max-w-[22ch] text-[13px] leading-snug text-ink/70">{card.line}</p>

          <span
            className="pointer-events-none absolute -bottom-6 -right-4 font-display text-[76px] font-semibold leading-none text-ink/[0.06]"
            aria-hidden="true"
          >
            {card.n}
          </span>
        </li>
      ))}
    </ul>
  )
}
