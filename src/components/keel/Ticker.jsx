/**
 * The dashboard's numbers, moving.
 *
 * A visitor who will not read four paragraphs will still watch a ticker go by,
 * and these are the figures a shop owner recognises from their own day. Every
 * one is from the sample shop in the hero capture, so the band is labelled.
 *
 * The visual track is aria-hidden and the same figures are in an sr-only list:
 * a screen reader gets the content once, in a straight line, instead of a
 * duplicate marquee.
 */
const FIGURES = [
  { value: 'KSh 122,000', label: "today's revenue" },
  { value: '22', label: 'items sold' },
  { value: '9', label: 'low stock' },
  { value: '4 of 8', label: 'sales by M-Pesa' },
  { value: 'iPhone 16', label: 'top product' },
  { value: 'Basic White Tee', label: 'slowest mover' },
]

export default function Ticker() {
  return (
    <div className="border-y border-paper/10 bg-ink py-4">
      <div className="marquee-mask overflow-hidden">
        <div aria-hidden="true" className="flex w-max animate-marquee items-center gap-10 whitespace-nowrap">
          {[...FIGURES, ...FIGURES, ...FIGURES, ...FIGURES].map((figure, i) => (
            <span key={`${figure.label}-${i}`} className="flex items-baseline gap-2.5">
              <span className="font-display text-lg font-semibold tracking-[-0.02em] text-paper">
                {figure.value}
              </span>
              <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-paper/45">
                {figure.label}
              </span>
              <span className="ml-6 h-1 w-1 rounded-full bg-accent" aria-hidden="true" />
            </span>
          ))}
        </div>
      </div>

      <ul className="sr-only">
        {FIGURES.map((figure) => (
          <li key={figure.label}>
            {figure.value} — {figure.label}
          </li>
        ))}
      </ul>

      <p className="mt-3 px-6 font-mono text-[8px] uppercase tracking-[0.16em] text-paper/40 md:px-10 lg:px-16">
        Figures from the sample shop above · not live data
      </p>
    </div>
  )
}
