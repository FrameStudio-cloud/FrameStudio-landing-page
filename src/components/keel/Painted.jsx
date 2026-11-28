/**
 * A keyword, painted.
 *
 * The word switches to Instrument Serif italic and gets a marker block behind
 * it that sweeps in like a pen stroke — so the eye lands on the sentence's
 * point without reading the rest of it. One per headline; two starts to look
 * like a highlighter leak.
 *
 * `solid` is for dark sections, where a 32% wash would disappear: the block
 * goes near-solid and the word flips to ink so it stays readable on top.
 */
export default function Painted({ children, solid = false, className = '' }) {
  return (
    <span className={`painted ${solid ? 'painted-solid' : ''} ${className}`}>
      <span className="accent-italic text-ink">{children}</span>
    </span>
  )
}
