import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, MessageCircle, MapPin, Send, ArrowRight, Check, X } from 'lucide-react'
import { usePricingIndex, priceOf } from '../lib/pricing'
import { SERVICE_PAGES } from '../lib/servicePages'
import PageMeta from '../components/PageMeta'

const STEPS = [
  { id: 'plan', label: 'Plan' },
  { id: 'details', label: 'Details' },
  { id: 'message', label: 'Message' },
]

/**
 * The plan picker.
 *
 * `card` is the dashboard's name for the price this option sits on; `price` is
 * only the fallback for a list that has not loaded. The label and figure are
 * read live in the component, so a figure changed in the dashboard shows here as
 * well as on `/pricing`.
 *
 * `value` is what `/pricing` puts in the URL (`planSlug()` there), and it is what
 * the submitted enquiry records — do not rename one without the other.
 */
const PLAN_OPTIONS = [
  { value: 'mini-catalogue', label: 'Mini Catalogue', card: 'Mini Catalogue', price: 'KSh 7,000' },
  { value: 'starter', label: 'Starter', card: 'Starter', price: 'KSh 15,000' },
  { value: 'business', label: 'Business', card: 'Business', price: 'KSh 55,000' },
  { value: 'custom', label: 'Custom', card: 'Custom', price: "Let's talk" },
]

/** The services the studio actually sells, plus the two with no page of their own. */
const SERVICE_OPTIONS = [
  ...SERVICE_PAGES.map((page) => page.service),
  'Business Dashboard',
  'Custom Automation',
  'Other',
]

/* What happens after the form is sent. Named here, not sold harder: it is the
   part of a contact page that answers "and then what?". */
const NEXT_STEPS = [
  {
    title: 'You send the brief',
    body: 'The package, the services you need and a line about the job. If the scope is not clear yet, say so — that is a normal place to start.',
  },
  {
    title: 'We reply within one working day',
    body: 'A real reply from the person who would build it, with the questions that matter and a straight answer on timing.',
  },
  {
    title: 'You get a written scope and a fixed figure',
    body: 'What is included, what is not, and when it lands. Work starts after that — not before.',
  },
]

/* Contact-specific questions, kept short. The pricing and payment answers match
   `/pricing` and `/faq`; do not let a figure drift between them. */
const QUESTIONS = [
  {
    q: 'How quickly will I hear back?',
    a: 'Within one working day. WhatsApp is usually faster if you would rather not wait for email.',
  },
  {
    q: 'Do I need a budget already?',
    a: 'No. Tell us what the business does and what the site, bot or dashboard has to do. You get a fixed figure before anything starts.',
  },
  {
    q: 'How do payments work?',
    a: 'Usually 50% to start and the balance on completion, by M-Pesa or bank transfer. Larger builds can be split into milestones.',
  },
  {
    q: 'Can we do this without a meeting?',
    a: 'Yes. Everything can happen over WhatsApp, email or one call — most clients never come to an office, and some are outside Nairobi.',
  },
]

// Field styling shared by inputs, selects and the textarea.
const fieldClass =
  'w-full px-4 py-3 rounded-xl border border-ink/15 bg-paper text-ink text-sm placeholder:text-ink/35 focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/25 transition-all'

const errorClass = 'border-ink/40 ring-2 ring-ink/10'

export default function Contact() {
  const [step, setStep] = useState(0)
  const [state, setState] = useState('idle') // idle | sending | success | error

  // Coming from a pricing card: prefill the plan from the URL. Initialised
  // lazily so there is no post-mount setState (and no extra render).
  const [plan, setPlan] = useState(() => new URLSearchParams(window.location.search).get('plan') || '')
  // A CTA on a service page also says which service was being read, so the form
  // arrives with that chip already on instead of an untouched group.
  const [services, setServices] = useState(() => {
    const preset = new URLSearchParams(window.location.search).get('service') || ''
    return SERVICE_OPTIONS.includes(preset) ? [preset] : []
  })
  const [detailsError, setDetailsError] = useState(false)
  // Shared with every other figure on the site; falls back to the literal above.
  const pricing = usePricingIndex()
  const planLabel = PLAN_OPTIONS.find((p) => p.value === plan)?.label || plan

  // The detail fields are UNCONTROLLED on purpose. A browser autofill or a
  // password manager can write a value without firing an input event; React
  // would then re-render a controlled input with its stale state and wipe the
  // address the user just filled. Reading from the DOM at the moment of truth
  // (validate / submit) is immune to that, and still validates correctly.
  const nameRef = useRef(null)
  const emailRef = useRef(null)
  const phoneRef = useRef(null)
  const messageRef = useRef(null)
  const stepRefs = useRef([])
  const mounted = useRef(false)

  const toggleService = (service) =>
    setServices((current) =>
      current.includes(service)
        ? current.filter((item) => item !== service)
        : [...current, service]
    )

  // A step change is a page change for a keyboard or screen-reader user: the
  // heading they were reading is gone. Move focus to the new one, or they are
  // left at the bottom of the form with no idea anything happened. Skipped on
  // the first render, where focus belongs at the top of the document.
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true
      return
    }
    if (state !== 'idle') return
    stepRefs.current[step]?.focus({ preventScroll: true })
  }, [step, state])

  const detailsComplete = () =>
    Boolean(
      nameRef.current?.value.trim() &&
      emailRef.current?.value.trim() &&
      phoneRef.current?.value.trim()
    )

  const progress = (step / (STEPS.length - 1)) * 100

  const goNext = () => {
    if (step === 1 && !detailsComplete()) {
      setDetailsError(true)
      return
    }
    setDetailsError(false)
    if (step < STEPS.length - 1) setStep((s) => s + 1)
  }

  const goBack = () => {
    if (step > 0) setStep((s) => s - 1)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!detailsComplete()) {
      setDetailsError(true)
      setStep(1)
      return
    }
    setState('sending')

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: nameRef.current.value,
          email: emailRef.current.value,
          phone: phoneRef.current.value,
          // The package and the services are different facts and both go to the
          // dashboard: one is what they picked, the other is the work itself.
          package: planLabel,
          services,
          message: messageRef.current?.value || `Interested in the ${planLabel} package.`,
        }),
      })
      if (!res.ok) throw new Error('Failed to send')
      setState('success')
    } catch {
      setState('error')
    }
  }

  const restart = () => {
    setStep(0)
    setState('idle')
    setPlan('')
    setServices([])
    setDetailsError(false)
    for (const ref of [nameRef, emailRef, phoneRef, messageRef]) {
      if (ref.current) ref.current.value = ''
    }
  }

  return (
    <>
      <PageMeta
        title="Contact — FrameStudio | Get in Touch"
        description="Tell FrameStudio what you need — a website, a WhatsApp bot, or a dashboard for a Kenyan business. Send the brief and get a written scope and a fixed figure."
        path="/contact"
      />
      <script type="application/ld+json">
        {JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'ContactPage',
          name: 'Contact FrameStudio',
          url: 'https://www.framestudio.co.ke/contact',
          mainEntity: {
            '@type': 'Organization',
            name: 'FrameStudio',
            url: 'https://www.framestudio.co.ke',
            email: 'email.framestudio@gmail.com',
            telephone: '+254793302518',
            address: { '@type': 'PostalAddress', addressLocality: 'Nairobi', addressCountry: 'KE' },
          },
        })}
      </script>

      <section className="relative pt-28 pb-16 md:pt-36 md:pb-20 bg-ink overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(110%_90%_at_20%_0%,#1a0e0a_0%,#0b0b0b_55%)]" />
        <div className="absolute top-0 right-0 w-[560px] h-[380px] bg-accent/[0.12] rounded-full blur-[140px]" />
        <div className="relative z-10 max-w-[1400px] mx-auto px-6 md:px-10 lg:px-16">
          <h1 className="font-display text-[2.6rem] md:text-6xl lg:text-[4.2rem] font-semibold text-paper tracking-[-0.03em] leading-[0.98] text-balance max-w-3xl">
            Let's build something <span className="accent-italic text-accent">together</span>
          </h1>
          <p className="text-paper/55 text-lg mt-6 max-w-xl leading-relaxed">
            Three questions, then a real reply from the person who would do the work.
          </p>
          <p className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-paper/40">
            <span>Reply within one working day</span>
            <span className="text-paper/20" aria-hidden="true">·</span>
            <span>Written scope and a fixed figure</span>
            <span className="text-paper/20" aria-hidden="true">·</span>
            <span>M-Pesa &amp; bank transfer</span>
          </p>
        </div>
      </section>

      <section className="py-16 md:py-20 bg-paper">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10 lg:px-16">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-10 lg:gap-14">
            {/* ------------------------------- The form ------------------------------ */}
            <div className="lg:col-span-3">
              <div className="rounded-3xl border border-ink/10 bg-cream p-6 md:p-8">
                {state === 'success' ? (
                  <div role="status" aria-live="polite" className="py-6 text-center">
                    <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-6 bg-accent text-ink">
                      <Send size={22} />
                    </div>
                    <h2 className="font-display text-2xl font-semibold text-ink tracking-[-0.02em]">
                      Message sent
                    </h2>
                    <p className="mt-3 text-ink-soft leading-relaxed max-w-sm mx-auto">
                      Thanks — it is with us. You will get a real reply within one working day,
                      usually sooner.
                    </p>
                    <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center">
                      <button
                        onClick={restart}
                        className="px-6 py-3 rounded-full bg-ink text-paper text-sm font-semibold hover:bg-accent hover:text-ink transition-colors"
                      >
                        Send another
                      </button>
                      <a
                        href="https://wa.me/254793302518"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-6 py-3 rounded-full border border-ink/20 text-ink text-sm font-semibold hover:border-ink/50 transition-colors"
                      >
                        WhatsApp instead
                      </a>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Stepper: numbers first, because "1 of 3" is the fact a
                        first-time visitor needs, and a bare bar does not say it. */}
                    <ol className="flex items-center gap-2 sm:gap-3">
                      {STEPS.map((s, i) => {
                        const done = i < step
                        const current = i === step
                        return (
                          <li key={s.id} className="flex flex-1 items-center gap-2 sm:gap-3">
                            <span
                              aria-hidden="true"
                              className={`grid h-7 w-7 shrink-0 place-items-center rounded-full font-mono text-[10px] transition-colors ${
                                done
                                  ? 'bg-ink text-paper'
                                  : current
                                    ? 'bg-accent text-ink'
                                    : 'bg-ink/[0.08] text-ink/40'
                              }`}
                            >
                              {done ? <Check size={12} strokeWidth={3} /> : String(i + 1).padStart(2, '0')}
                            </span>
                            <span
                              className={`font-mono text-[10px] uppercase tracking-[0.16em] ${
                                current ? 'text-ink' : 'text-ink/40'
                              }`}
                              aria-current={current ? 'step' : undefined}
                            >
                              {s.label}
                            </span>
                            {i < STEPS.length - 1 && (
                              <span className="h-px flex-1 bg-ink/10" aria-hidden="true" />
                            )}
                          </li>
                        )
                      })}
                    </ol>
                    <div className="mt-4 h-0.5 w-full bg-ink/10" aria-hidden="true">
                      <div
                        className="h-0.5 bg-ink transition-[width] duration-500 ease-out"
                        style={{ width: `${progress}%` }}
                      />
                    </div>

                    {/* ------------------------------ Step 1 ------------------------------ */}
                    <div className={step !== 0 ? 'hidden' : ''}>
                      <h2
                        ref={(el) => (stepRefs.current[0] = el)}
                        tabIndex={-1}
                        data-focus-heading
                        className="mt-8 font-display text-xl md:text-2xl font-semibold text-ink tracking-[-0.02em]"
                      >
                        Which package fits?
                      </h2>
                      <p className="mt-2 text-ink-soft text-sm leading-relaxed">
                        Pick the nearest one — it decides the shape of the quote, not the final figure.
                        Every project is scoped before it is priced.
                      </p>

                      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3" role="group" aria-label="Package">
                        {PLAN_OPTIONS.map((p) => {
                          const isSelected = plan === p.value
                          const figure = priceOf(pricing, p.card, p.price)
                          return (
                            <button
                              key={p.value}
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() => setPlan(p.value)}
                              className={`flex items-start gap-3 p-4 rounded-2xl border text-left transition-colors ${
                                isSelected
                                  ? 'bg-ink border-ink text-paper'
                                  : 'bg-paper border-ink/15 text-ink hover:border-ink/35'
                              }`}
                            >
                              <span
                                aria-hidden="true"
                                className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${
                                  isSelected
                                    ? 'bg-accent text-ink border-accent'
                                    : 'border-ink/25'
                                }`}
                              >
                                {isSelected ? <Check size={11} strokeWidth={3} /> : null}
                              </span>
                              <span>
                                <span className="block font-display font-semibold">{p.label}</span>
                                <span
                                  className={`mt-0.5 block font-mono text-[10px] ${
                                    isSelected ? 'text-paper/50' : 'text-ink/45'
                                  }`}
                                >
                                  {figure}
                                </span>
                              </span>
                            </button>
                          )
                        })}
                      </div>

                      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
                        <Link
                          to="/pricing"
                          className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink/45 hover:text-accent transition-colors"
                        >
                          Compare the packages
                        </Link>
                        <button
                          type="button"
                          onClick={goNext}
                          disabled={!plan}
                          className={`inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-sm font-semibold transition-colors ${
                            plan
                              ? 'bg-accent text-ink hover:bg-accent-deep'
                              : 'bg-ink/10 text-ink/35 cursor-not-allowed'
                          }`}
                        >
                          Next <ArrowRight size={16} />
                        </button>
                      </div>
                    </div>

                    {/* ------------------------------ Step 2 ------------------------------ */}
                    <div className={step !== 1 ? 'hidden' : ''}>
                      <h2
                        ref={(el) => (stepRefs.current[1] = el)}
                        tabIndex={-1}
                        data-focus-heading
                        className="mt-8 font-display text-xl md:text-2xl font-semibold text-ink tracking-[-0.02em]"
                      >
                        Who are we replying to?
                      </h2>
                      <p className="mt-2 text-ink-soft text-sm leading-relaxed">
                        Name, email and a phone number we can actually reach you on.
                      </p>

                      <form className="mt-6 space-y-4" onSubmit={(e) => e.preventDefault()}>
                        <div>
                          <label htmlFor="contact-name" className="block text-sm font-medium text-ink mb-1.5">
                            Full name
                          </label>
                          <input
                            id="contact-name"
                            name="name"
                            type="text"
                            ref={nameRef}
                            autoComplete="name"
                            placeholder="Your name"
                            className={`${fieldClass} ${detailsError ? errorClass : ''}`}
                          />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label htmlFor="contact-email" className="block text-sm font-medium text-ink mb-1.5">
                              Email
                            </label>
                            <input
                              id="contact-email"
                              name="email"
                              type="email"
                              ref={emailRef}
                              autoComplete="email"
                              inputMode="email"
                              placeholder="you@example.com"
                              className={`${fieldClass} ${detailsError ? errorClass : ''}`}
                            />
                          </div>
                          <div>
                            <label htmlFor="contact-phone" className="block text-sm font-medium text-ink mb-1.5">
                              Phone
                            </label>
                            <input
                              id="contact-phone"
                              name="phone"
                              type="tel"
                              ref={phoneRef}
                              autoComplete="tel"
                              inputMode="tel"
                              placeholder="+254 7XX XXX XXX"
                              className={`${fieldClass} ${detailsError ? errorClass : ''}`}
                            />
                          </div>
                        </div>
                      </form>

                      <div className="mt-8 flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={goBack}
                          className="px-6 py-3.5 rounded-full border border-ink/15 text-ink/70 text-sm font-semibold hover:border-ink/40 hover:text-ink transition-colors"
                        >
                          Back
                        </button>
                        <button
                          type="button"
                          onClick={goNext}
                          className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-sm font-semibold bg-accent text-ink hover:bg-accent-deep transition-colors"
                        >
                          Next <ArrowRight size={16} />
                        </button>
                      </div>
                      {detailsError ? (
                        <p role="alert" className="mt-3 text-xs text-ink/70">
                          Add a name, email and phone to continue.
                        </p>
                      ) : null}
                    </div>

                    {/* ------------------------------ Step 3 ------------------------------ */}
                    <div className={step !== 2 ? 'hidden' : ''}>
                      <h2
                        ref={(el) => (stepRefs.current[2] = el)}
                        tabIndex={-1}
                        data-focus-heading
                        className="mt-8 font-display text-xl md:text-2xl font-semibold text-ink tracking-[-0.02em]"
                      >
                        What are we building?
                      </h2>
                      <p className="mt-2 text-ink-soft text-sm leading-relaxed">
                        A few lines is enough. The details can be worked out in the reply.
                      </p>

                      <div className="mt-6 flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink/40">
                          Package
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-paper border border-ink/15 px-3 py-1 text-xs font-semibold text-ink">
                          {planLabel}
                          <button
                            type="button"
                            onClick={() => setStep(0)}
                            className="text-ink/40 hover:text-accent transition-colors"
                            aria-label="Change package"
                          >
                            <X size={12} />
                          </button>
                        </span>
                      </div>

                      <div className="mt-5">
                        <p id="contact-services-label" className="text-sm font-medium text-ink">
                          Services needed
                        </p>
                        <p className="mt-1 mb-3 text-xs leading-relaxed text-ink/45">
                          Tick everything that applies — most jobs are more than one thing.
                        </p>
                        <div
                          role="group"
                          aria-labelledby="contact-services-label"
                          className="flex flex-wrap gap-2"
                        >
                          {SERVICE_OPTIONS.map((service) => {
                            const isOn = services.includes(service)
                            return (
                              <button
                                key={service}
                                type="button"
                                aria-pressed={isOn}
                                onClick={() => toggleService(service)}
                                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                                  isOn
                                    ? 'bg-ink border-ink text-paper'
                                    : 'bg-paper border-ink/15 text-ink/70 hover:border-ink/35 hover:text-ink'
                                }`}
                              >
                                {isOn ? <Check size={11} strokeWidth={3} /> : null}
                                {service}
                              </button>
                            )
                          })}
                        </div>
                        {services.length > 0 ? (
                          <p className="mt-2.5 text-xs text-ink/45">
                            {services.length} selected
                          </p>
                        ) : null}
                      </div>

                      <div className="mt-4">
                        <label htmlFor="contact-message" className="block text-sm font-medium text-ink mb-1.5">
                          Project details
                        </label>
                        <textarea
                          id="contact-message"
                          name="message"
                          rows={5}
                          ref={messageRef}
                          defaultValue=""
                          placeholder="What the business does, what the site, bot or dashboard has to do, and anything you already have — a logo, photos, a competitor you like."
                          className={`${fieldClass} resize-none`}
                        />
                      </div>

                      {state === 'error' ? (
                        // The form stays mounted on a failure: replacing it with an
                        // error panel would unmount the inputs and throw away the
                        // brief the visitor just typed.
                        <div role="alert" className="mt-6 rounded-2xl border border-ink/20 bg-paper p-4">
                          <p className="text-sm font-semibold text-ink">That did not send</p>
                          <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">
                            Something broke on the way. Try once more, or send the same thing on
                            WhatsApp and we will pick it up there.
                          </p>
                        </div>
                      ) : null}

                      <div className="mt-8 flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={goBack}
                          className="px-6 py-3.5 rounded-full border border-ink/15 text-ink/70 text-sm font-semibold hover:border-ink/40 hover:text-ink transition-colors"
                        >
                          Back
                        </button>
                        <button
                          type="button"
                          onClick={handleSubmit}
                          disabled={state === 'sending'}
                          className={`inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-sm font-semibold transition-colors ${
                            state === 'sending'
                              ? 'opacity-60 cursor-not-allowed bg-accent text-ink'
                              : 'bg-accent text-ink hover:bg-accent-deep'
                          }`}
                        >
                          <Send size={16} />
                          {state === 'sending' ? 'Sending…' : 'Send the brief'}
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* ------------------------------ The rail ------------------------------ */}
            <div className="lg:col-span-2">
              <div className="space-y-4">
                <div className="rounded-3xl border border-ink/10 bg-paper p-6">
                  <h2 className="font-display text-lg font-semibold text-ink tracking-[-0.01em]">
                    What happens next
                  </h2>
                  <ol className="mt-5 space-y-5">
                    {NEXT_STEPS.map((item, i) => (
                      <li key={item.title} className="flex gap-3.5">
                        <span
                          aria-hidden="true"
                          className="mt-0.5 font-mono text-[10px] text-ink/30"
                        >
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-ink">{item.title}</p>
                          <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">{item.body}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="rounded-3xl border border-ink/10 bg-paper p-6">
                  <h2 className="font-display text-lg font-semibold text-ink tracking-[-0.01em]">
                    Reach us directly
                  </h2>
                  <div className="mt-5 space-y-4">
                    <a
                      href="mailto:email.framestudio@gmail.com"
                      className="flex items-center gap-3.5 text-ink-soft hover:text-ink transition-colors group"
                    >
                      <span className="w-9 h-9 rounded-xl bg-ink text-accent flex items-center justify-center group-hover:bg-accent group-hover:text-ink transition-colors">
                        <Mail size={15} />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-medium text-ink">Email</span>
                        <span className="block text-[13px] text-ink-soft break-all">
                          email.framestudio@gmail.com
                        </span>
                      </span>
                    </a>
                    <a
                      href="https://wa.me/254793302518"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3.5 text-ink-soft hover:text-ink transition-colors group"
                    >
                      <span className="w-9 h-9 rounded-xl bg-ink text-accent flex items-center justify-center group-hover:bg-accent group-hover:text-ink transition-colors">
                        <MessageCircle size={15} />
                      </span>
                      <span>
                        <span className="block text-sm font-medium text-ink">WhatsApp</span>
                        <span className="block text-[13px] text-ink-soft">Usually the fastest way</span>
                      </span>
                    </a>
                    <div className="flex items-center gap-3.5 text-ink-soft">
                      <span className="w-9 h-9 rounded-xl bg-ink text-accent flex items-center justify-center">
                        <MapPin size={15} />
                      </span>
                      <span>
                        <span className="block text-sm font-medium text-ink">Nairobi, Kenya</span>
                        <span className="block text-[13px] text-ink-soft">Working with clients countrywide</span>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="rounded-3xl bg-ink p-6 text-paper">
                  <p className="font-display text-lg font-semibold tracking-[-0.01em]">
                    Prefer to just chat?
                  </p>
                  <p className="mt-2 text-[13px] leading-relaxed text-paper/55">
                    Most Kenyan businesses hear back fastest on WhatsApp. Send a voice note if typing is a
                    nuisance.
                  </p>
                  <a
                    href="https://wa.me/254793302518"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex items-center gap-2 bg-accent text-ink text-sm font-semibold px-5 py-3 rounded-full hover:bg-accent-deep transition-colors"
                  >
                    <MessageCircle size={16} />
                    Chat on WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Before you ask --------------------------------------------------------- */}
      <section className="py-16 md:py-20 bg-cream">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10 lg:px-16">
          <div className="max-w-3xl">
            <h2 className="font-display text-[2rem] md:text-4xl font-semibold text-ink tracking-[-0.03em] text-balance">
              Before you <span className="accent-italic">ask.</span>
            </h2>
            <p className="mt-4 text-ink-soft text-lg leading-relaxed">
              The four things people want to know before they send the form.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-4">
            {QUESTIONS.map((item) => (
              <div key={item.q} className="rounded-3xl border border-ink/10 bg-paper p-6">
                <h3 className="font-display font-semibold text-ink">{item.q}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{item.a}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link
              to="/faq"
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-ink border-b border-ink/25 pb-1 hover:border-accent hover:text-accent transition-colors"
            >
              The full FAQ
              <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              to="/pricing"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink/60 border-b border-ink/15 pb-1 hover:border-accent hover:text-accent transition-colors"
            >
              What each package includes
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
