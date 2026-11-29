import { ArrowRight, Check, MessageCircle, Send, ShieldCheck } from 'lucide-react'

/**
 * The one object each service page shows.
 *
 * All three are DOM, not screenshots: they cannot go stale, they stay crisp,
 * and nothing here can show a product we have not built. Each one is captioned
 * by `ObjectFrame` as an illustration — a drawing good enough to be mistaken
 * for a screenshot is the same lie as a fabricated testimonial.
 */

/* -------------------------------------------------------------------------- */
/* Websites — the five pages and the single decision each one makes.          */
/* -------------------------------------------------------------------------- */

const PAGE_PLAN = [
  { page: 'Home', asks: 'What do you sell?', action: 'Order on WhatsApp' },
  { page: 'About', asks: 'Can I trust you?', action: 'See the work' },
  { page: 'Services', asks: 'How much, and what do I get?', action: 'Ask for a quote' },
  { page: 'Gallery', asks: 'What does it look like?', action: 'Open the photos' },
  { page: 'Contact', asks: 'Where are you?', action: 'Open in Maps' },
]

export function WebsitePagesObject() {
  return (
    <div className="overflow-hidden rounded-2xl border border-ink/10">
      <div className="flex items-center gap-2 border-b border-ink/10 bg-cream px-4 py-2.5">
        <span className="flex gap-1" aria-hidden="true">
          <span className="h-1.5 w-1.5 rounded-full bg-ink/15" />
          <span className="h-1.5 w-1.5 rounded-full bg-ink/15" />
          <span className="h-1.5 w-1.5 rounded-full bg-ink/15" />
        </span>
        <span className="font-mono text-[9px] tracking-[0.04em] text-ink/40">
          yourbusiness.co.ke
        </span>
        <span className="ml-auto rounded-full bg-ink px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.12em] text-paper/70">
          5 pages
        </span>
      </div>

      <ul className="divide-y divide-ink/[0.07]">
        {PAGE_PLAN.map((row, index) => (
          <li
            key={row.page}
            className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 px-4 py-3 sm:grid-cols-[1.1rem_minmax(0,0.9fr)_minmax(0,1.4fr)_auto] sm:gap-x-5"
          >
            <span className="font-mono text-[9px] text-ink/25">0{index + 1}</span>
            <span className="text-[13px] font-semibold text-ink">{row.page}</span>
            <span className="col-span-2 mt-0.5 text-[12px] leading-snug text-ink/45 sm:col-span-1 sm:mt-0">
              {row.asks}
            </span>
            <span className="col-span-2 mt-1.5 inline-flex w-fit items-center gap-1.5 rounded-full bg-accent/12 px-2.5 py-1 text-[11px] font-semibold text-ink sm:col-span-1 sm:mt-0 sm:justify-self-end">
              {row.action}
              <ArrowRight size={11} aria-hidden="true" />
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* WhatsApp — the flow, including the point where it stops being a bot.        */
/* -------------------------------------------------------------------------- */

export function BotFlowObject() {
  return (
    <div className="mx-auto max-w-[420px] overflow-hidden rounded-[24px] border border-ink/10 bg-[#141312] p-4">
      <div className="flex items-center gap-2.5 border-b border-paper/10 pb-3">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent/20 text-accent">
          <MessageCircle size={13} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-[12px] font-semibold text-paper/85">Sample Shop</p>
          <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-accent">Online · 02:14</p>
        </div>
        <span className="ml-auto font-mono text-[8px] uppercase tracking-[0.12em] text-paper/30">
          Cloud API
        </span>
      </div>

      <div className="mt-3 space-y-2">
        <p className="ml-auto w-fit max-w-[82%] rounded-2xl rounded-br-sm bg-paper/10 px-3 py-2 text-[12px] leading-snug text-paper/80">
          Do you have the leather sandals in 42?
        </p>
        <p className="w-fit max-w-[82%] rounded-2xl rounded-bl-sm bg-paper/[0.06] px-3 py-2 text-[12px] leading-snug text-paper/70">
          Yes — three left. KSh 2,800.
          <br />
          Delivery in Nairobi is KSh 300.
        </p>

        <div className="flex flex-wrap gap-1.5 pl-1">
          {['Reserve one', 'See photos', 'Opening hours'].map((label) => (
            <span
              key={label}
              className="rounded-full border border-accent/40 bg-accent/10 px-2.5 py-1 text-[10px] font-semibold text-accent"
            >
              {label}
            </span>
          ))}
        </div>

        <p className="ml-auto w-fit rounded-2xl rounded-br-sm bg-accent px-3 py-2 text-[12px] font-semibold text-ink">
          Reserve one
        </p>

        <div className="rounded-xl border border-paper/15 bg-paper/[0.03] p-3">
          <p className="flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.14em] text-paper/40">
            <ShieldCheck size={11} aria-hidden="true" />
            Not in the script — handover
          </p>
          <p className="mt-1.5 text-[11px] leading-snug text-paper/65">
            “I want it delivered to Nanyuki by Friday.” <span className="text-paper/35">→ your inbox, 02:14.</span>
          </p>
        </div>
      </div>

      <p className="mt-3 flex items-center gap-1.5 border-t border-paper/10 pt-3 font-mono text-[8px] uppercase tracking-[0.12em] text-paper/30">
        <Check size={10} className="text-accent" aria-hidden="true" />
        It does not guess a price or invent stock
      </p>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Payments — four steps, and the branch where the tab closes.                */
/* -------------------------------------------------------------------------- */

const SEQUENCE = [
  {
    step: '01',
    title: 'The prompt',
    detail: 'Amount read server-side from your own order',
    tag: 'STK push',
  },
  {
    step: '02',
    title: 'The callback',
    detail: 'Daraja calls your endpoint. Nothing is marked paid before it does',
    tag: 'Daraja',
  },
  {
    step: '03',
    title: 'The match',
    detail: 'Reference tied to the order — a payment cannot pay the wrong thing',
    tag: 'Order #FS-1042',
  },
  {
    step: '04',
    title: 'The webhook',
    detail: 'The durable record. Signature checked, recorded once',
    tag: 'charge.success',
  },
]

export function PaymentSequenceObject() {
  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:gap-10">
      <ol className="relative lg:col-span-7">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 left-[13px] top-3 w-px border-l border-dashed border-ink/15"
        />
        {SEQUENCE.map((row) => (
          <li key={row.step} className="relative flex gap-4 pb-5 last:pb-0">
            <span className="relative z-10 mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-ink/15 bg-paper font-mono text-[9px] text-ink/50">
              {row.step}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <p className="text-[13px] font-semibold text-ink">{row.title}</p>
                <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-accent">
                  {row.tag}
                </span>
              </div>
              <p className="mt-1 text-[12px] leading-snug text-ink/50">{row.detail}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="lg:col-span-5">
        <div className="rounded-2xl border border-ink/10 bg-cream p-4">
          <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-ink/40">
            Customer closes the tab
          </p>
          <div className="mt-3 space-y-2">
            <div className="flex items-center justify-between rounded-lg bg-paper px-3 py-2">
              <span className="text-[11px] text-ink/55">The page</span>
              <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-ink/30">
                gone
              </span>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-ink px-3 py-2">
              <span className="text-[11px] text-paper/70">The payment</span>
              <span className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.1em] text-accent">
                <Check size={10} aria-hidden="true" />
                recorded
              </span>
            </div>
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-ink/50">
            The same webhook records the payment if the browser never comes back — and a unique
            reference makes a repeated callback a no-op, not a second sale.
          </p>
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Telegram — the same bot without the queue.                                  */
/* -------------------------------------------------------------------------- */

const TELEGRAM_BUTTONS = ['Price list', 'Delivery', 'Opening hours', 'Talk to a person']

export function TelegramFlowObject() {
  return (
    <div className="mx-auto max-w-[420px] overflow-hidden rounded-[20px] border border-ink/10 bg-[#141312] p-4">
      <div className="flex items-center gap-2.5 border-b border-paper/10 pb-3">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent/20 text-accent">
          <Send size={13} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-[12px] font-semibold text-paper/85">Sample Shop</p>
          <p className="font-mono text-[8px] tracking-[0.06em] text-paper/35">@samplestore_bot</p>
        </div>
        <span className="ml-auto shrink-0 font-mono text-[8px] uppercase tracking-[0.12em] text-accent">
          no verification
        </span>
      </div>

      <div className="mt-3 space-y-2">
        <p className="ml-auto w-fit rounded-2xl rounded-br-sm bg-paper/10 px-3 py-1.5 font-mono text-[11px] text-paper/70">
          /start
        </p>

        <p className="w-fit max-w-[88%] rounded-2xl rounded-bl-sm bg-paper/[0.06] px-3 py-2 text-[12px] leading-snug text-paper/75">
          Karibu Sample Shop. Westlands, open 8–6.
          <br />
          What can I check for you?
        </p>

        <div className="grid grid-cols-2 gap-1.5 pt-1">
          {TELEGRAM_BUTTONS.map((label) => (
            <span
              key={label}
              className="rounded-lg border border-paper/15 bg-paper/[0.04] px-2 py-1.5 text-center text-[10px] font-medium text-paper/70"
            >
              {label}
            </span>
          ))}
        </div>

        <p className="ml-auto w-fit rounded-2xl rounded-br-sm bg-accent px-3 py-1.5 text-[11px] font-semibold text-ink">
          Talk to a person
        </p>

        <div className="rounded-xl border border-paper/15 bg-paper/[0.03] p-3">
          <p className="flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.14em] text-paper/40">
            <ShieldCheck size={11} aria-hidden="true" />
            Handover · 09:41
          </p>
          <p className="mt-1.5 text-[11px] leading-snug text-paper/65">
            “Can you do ten pairs for a wedding on the 14th?”{' '}
            <span className="text-paper/35">→ your phone.</span>
          </p>
        </div>
      </div>

      <p className="mt-3 flex items-center gap-1.5 border-t border-paper/10 pt-3 font-mono text-[8px] uppercase tracking-[0.12em] text-paper/30">
        <Check size={10} className="text-accent" aria-hidden="true" />
        Token in your name · no documents, no queue
      </p>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Custom builds — how scope grows, and why the price follows the rules.       */
/* -------------------------------------------------------------------------- */

const SCOPES = [
  {
    size: 'S',
    title: 'One workflow',
    examples: 'Bookings, a catalogue, a form that reaches the right person',
    weeks: '3–4 weeks',
  },
  {
    size: 'M',
    title: 'A workflow with roles',
    examples: 'Counter staff and an owner who see different numbers',
    weeks: '5–6 weeks',
  },
  {
    size: 'L',
    title: 'Several branches',
    examples: 'Stock, staff and money that reconcile across shops',
    weeks: '7–8 weeks',
  },
]

export function ScopeLadderObject() {
  return (
    <div className="overflow-hidden rounded-2xl border border-ink/10">
      <ul className="divide-y divide-ink/[0.07]">
        {SCOPES.map((scope) => (
          <li key={scope.size} className="flex items-start gap-4 p-4 md:p-5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ink font-display text-[15px] font-semibold text-accent">
              {scope.size}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold text-ink">{scope.title}</p>
              <p className="mt-0.5 text-[12px] leading-snug text-ink/50">{scope.examples}</p>
            </div>
            <span className="mt-1 shrink-0 font-mono text-[9px] uppercase tracking-[0.1em] text-ink/35">
              {scope.weeks}
            </span>
          </li>
        ))}
      </ul>
      <p className="border-t border-ink/10 bg-cream px-4 py-3 font-mono text-[9px] uppercase leading-relaxed tracking-[0.12em] text-ink/45">
        The price follows the rules, not the screens
      </p>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Maintenance — a sample month, including the things nobody sees.             */
/* -------------------------------------------------------------------------- */

const CARE_LOG = [
  { what: 'Four libraries updated, site rebuilt and checked', when: '12 Nov' },
  { what: 'Backup taken, then restored to prove it works', when: '14 Nov' },
  { what: 'Certificate renewed before it expired', when: '19 Nov' },
  { what: 'Two edits: a new price, and Saturday hours', when: '23 Nov' },
  { what: 'Uptime 100% · nothing to report', when: '30 days' },
]

export function CareMonthObject() {
  return (
    <div className="rounded-2xl border border-ink/10 bg-paper">
      <div className="flex items-center justify-between border-b border-ink/10 px-4 py-3">
        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-ink/40">
          Sample Shop · this month
        </span>
        <span className="rounded-full bg-accent/15 px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.1em] text-ink/60">
          Covered
        </span>
      </div>

      <ul className="divide-y divide-ink/[0.06]">
        {CARE_LOG.map((row) => (
          <li key={row.what} className="flex items-start gap-3 px-4 py-2.5">
            <Check size={12} className="mt-1 shrink-0 text-accent" aria-hidden="true" />
            <span className="min-w-0 flex-1 text-[12px] leading-snug text-ink/65">{row.what}</span>
            <span className="mt-0.5 shrink-0 font-mono text-[8px] uppercase tracking-[0.1em] text-ink/30">
              {row.when}
            </span>
          </li>
        ))}
      </ul>

      <p className="border-t border-ink/10 px-4 py-3 text-[11px] leading-relaxed text-ink/45">
        None of it needed a call from you — which is the point of the plan, and also why it is hard to
        see what you are paying for until the month you skip it.
      </p>
    </div>
  )
}

/* The page picks its object by slug in `ServicePage.jsx` — one map, one place. */
