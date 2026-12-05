const STEPS = [
  {
    n: '01',
    src: '/keel/stk/step-01.webp',
    alt: 'Step 1: the Keel sales screen with Collect highlighted and a cart of bottled water and earbuds, total KSh 1,300.',
  },
  {
    n: '02',
    src: '/keel/stk/step-02.webp',
    alt: 'Step 2: the Collect payment dialog showing the amount KSh 1,300 and a field for the customer’s M-Pesa number.',
  },
  {
    n: '03',
    src: '/keel/stk/step-03.webp',
    alt: 'Step 3: the Send M-Pesa prompt button highlighted in the Collect payment dialog.',
  },
  {
    n: '04',
    src: '/keel/stk/step-04.webp',
    alt: 'Step 4: a Prompt sent confirmation asking the customer to enter their M-Pesa PIN on their phone.',
  },
  {
    n: '05',
    src: '/keel/stk/step-05.webp',
    alt: 'Step 5: the sale recorded in Keel once the customer completes the payment, with a green confirmation in the cart.',
  },
]

/**
 * The STK Push guide, as a collage.
 *
 * Five real guide frames rather than a drawn three-card flow: the sequence is
 * the product's own, and a shop owner recognises the screens. They are laid on
 * two columns with a slight alternating tilt, like prints on a table, and
 * straighten on hover.
 *
 * The frames are illustrations from Keel's guide, not captures of a live
 * session: they show the sample shop `campus glow` and example amounts, and the
 * note cell says so. Keep that note — a screenshot with a total on it is read
 * as real money otherwise.
 *
 * On a phone the collage becomes one column with no tilt: at 390px a rotated
 * screenshot loses the very step text it is there to show.
 */
export default function StkGuide() {
  return (
    <div className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2">
      {STEPS.map((step, index) => (
        <figure
          key={step.n}
          className={`m-0 ${index % 2 === 1 ? 'md:mt-12' : ''}`}
        >
          <img
            src={step.src}
            width={1280}
            height={853}
            alt={step.alt}
            loading="lazy"
            decoding="async"
            className={`block w-full rounded-2xl bg-paper shadow-[0_26px_50px_-32px_rgba(11,11,11,0.5)] ring-1 ring-ink/10 transition-transform duration-300 motion-reduce:transition-none md:hover:rotate-0 ${
              index % 2 === 1 ? 'md:rotate-[0.7deg]' : 'md:-rotate-[0.6deg]'
            }`}
          />
        </figure>
      ))}

      <div className="hidden md:mt-12 md:flex md:flex-col md:justify-center">
        <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink/45">
          The STK Push guide
        </p>
        <p className="mt-3 max-w-[34ch] text-[14px] leading-relaxed text-ink/65">
          Five steps, one screen. Shown on the sample shop{' '}
          <span className="font-semibold text-ink">campus glow</span>; amounts are examples and
          M-Pesa charges apply.
        </p>
      </div>
    </div>
  )
}
