import { Plus } from 'lucide-react'

/**
 * The FAQ on a service page.
 *
 * Native `<details>` so it works without JavaScript, stays open to find-in-page,
 * and every answer is in the DOM for a crawler even when the panel is closed.
 * The matching `FAQPage` JSON-LD is built in `ServicePage.jsx` from the same
 * array, so the visible answers and the structured data cannot drift.
 */
export default function FaqList({ faq }) {
  return (
    <div className="divide-y divide-ink/10 border-y border-ink/10">
      {faq.map((item) => (
        <details key={item.q} className="fs-details group">
          <summary className="flex items-start justify-between gap-5 py-5">
            <span className="text-[15px] font-semibold leading-snug text-ink md:text-base">
              {item.q}
            </span>
            <Plus
              size={16}
              className="fs-plus mt-1 shrink-0 text-ink/30 transition-transform duration-300 group-hover:text-accent motion-reduce:transition-none"
              aria-hidden="true"
            />
          </summary>
          <p className="max-w-[68ch] pb-6 pr-8 text-[15px] leading-relaxed text-ink-soft">
            {item.a}
          </p>
        </details>
      ))}
    </div>
  )
}
