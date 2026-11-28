import { useEffect, useState } from 'react'
import { Mascot } from 'framestudio-mascot/react'

/**
 * The mascot, keeping you company down the page.
 *
 * The assistant section has its own mascot. This one exists for everywhere else
 * on `/keel`: it appears once you have left the hero, and hides again while the
 * assistant section is on screen, so there are never two faces at once. Clicking
 * it jumps to that section — the mascot is the assistant, so it should lead to
 * the assistant.
 *
 * Off below `lg`: on a phone the corner belongs to the chat launcher, and a
 * fixed face over a narrow column covers the copy it is meant to sell.
 * `prefers-reduced-motion` gets no bob, no follow and no smooth scroll — the
 * mascot is a still image with a link on it.
 */
export default function Companion() {
  const [visible, setVisible] = useState(false)
  const [reduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  useEffect(() => {
    const section = document.getElementById('assistant')
    if (!section) return undefined

    let pastHero = window.scrollY > 700
    let inSection = false
    const apply = () => setVisible(pastHero && !inSection)

    const observer = new IntersectionObserver(
      ([entry]) => {
        inSection = entry.isIntersecting
        apply()
      },
      { threshold: 0.15 },
    )
    observer.observe(section)

    const onScroll = () => {
      pastHero = window.scrollY > 700
      apply()
    }
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  const jump = () => {
    document.getElementById('assistant')?.scrollIntoView({
      behavior: reduced ? 'auto' : 'smooth',
      block: 'start',
    })
  }

  return (
    <button
      type="button"
      onClick={jump}
      tabIndex={visible ? 0 : -1}
      aria-label="Go to Keel Assistant"
      className={`fixed bottom-6 left-6 z-40 hidden rounded-full transition-all duration-300 motion-reduce:transition-none lg:block ${
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-2 opacity-0'
      }`}
    >
      <Mascot size={64} variant="accent" follow={!reduced} idle={!reduced} blink={!reduced} interactive />
    </button>
  )
}
