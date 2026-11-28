import { KEEL_STACK } from '../../lib/keel'

/**
 * The engineering, in the site's label voice. This is the one section written
 * for the person who opens the console before they trust the product, so it
 * says what the thing is made of and nothing more.
 */
export default function SpecSheet() {
  return (
    <dl className="divide-y divide-paper/10 border-y border-paper/10">
      {KEEL_STACK.map((row) => (
        <div key={row.label} className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-[140px_1fr] sm:gap-6">
          <dt className="font-mono text-[9px] uppercase tracking-[0.18em] text-paper/45">{row.label}</dt>
          <dd className="m-0 text-[13.5px] leading-relaxed text-paper/70">{row.value}</dd>
        </div>
      ))}
    </dl>
  )
}
