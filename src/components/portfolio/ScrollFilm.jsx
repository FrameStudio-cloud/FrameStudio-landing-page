import { useEffect, useRef, useState } from 'react'
import { Pause, Play, RotateCcw } from 'lucide-react'

/**
 * The page film — a scroll-through of a build, played once.
 *
 * Deliberately not `PreviewClip`: that component is built around a loop and a
 * hover trigger, and a film is the opposite on both counts. It is long, it never
 * repeats, and it is a deliberate visit — so it plays when it is in view and
 * stops when it is not.
 *
 * Three things this has that a 4-second loop does not need:
 *
 * 1. **A pause control.** WCAG 2.2.2 applies to motion over five seconds that
 *    starts by itself. A 12-second film without a pause is a real failure, not a
 *    polish item, so the button is always visible rather than on hover.
 * 2. **A progress line.** The film is long enough that "where am I" matters.
 *    It is driven by `timeupdate` writing a transform directly, so a 12-second
 *    playback does not re-render React 48 times.
 * 3. **No autoplay under `prefers-reduced-motion`** — but, unlike a loop, the
 *    control stays live so someone can choose to watch it.
 *
 * `film` is resolved by `normalizePreview`: `{ hero, thumb, poster, seconds }`.
 */
export default function ScrollFilm({ film, className = '' }) {
  const ref = useRef(null)
  const barRef = useRef(null)
  const userPaused = useRef(false)
  const [playing, setPlaying] = useState(false)
  const [ended, setEnded] = useState(false)

  // the 800w cut exists so a phone does not pull two megabytes to watch a page
  const src =
    typeof window !== 'undefined' && window.innerWidth < 900
      ? film?.thumb || film?.hero
      : film?.hero || film?.thumb

  useEffect(() => {
    const el = ref.current
    if (!el || !src) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const onPlay = () => {
      setPlaying(true)
      setEnded(false)
    }
    const onPause = () => setPlaying(false)
    const onEnded = () => {
      setPlaying(false)
      setEnded(true)
    }
    const onTime = () => {
      if (barRef.current && el.duration) {
        barRef.current.style.transform = `scaleX(${el.currentTime / el.duration})`
      }
    }

    el.addEventListener('play', onPlay)
    el.addEventListener('pause', onPause)
    el.addEventListener('ended', onEnded)
    el.addEventListener('timeupdate', onTime)

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return
        if (entry.isIntersecting) {
          if (!reduced && !userPaused.current) el.play().catch(() => {})
        } else {
          el.pause()
        }
      },
      { threshold: 0.5 },
    )
    io.observe(el)

    return () => {
      io.disconnect()
      el.removeEventListener('play', onPlay)
      el.removeEventListener('pause', onPause)
      el.removeEventListener('ended', onEnded)
      el.removeEventListener('timeupdate', onTime)
    }
  }, [src])

  if (!film) return null

  const toggle = () => {
    const el = ref.current
    if (!el) return
    if (el.ended || (el.duration && el.currentTime >= el.duration - 0.05)) {
      el.currentTime = 0
      userPaused.current = false
      el.play().catch(() => {})
      return
    }
    if (el.paused) {
      userPaused.current = false
      el.play().catch(() => {})
    } else {
      userPaused.current = true
      el.pause()
    }
  }

  const label = playing ? 'Pause the page film' : ended ? 'Replay the page film' : 'Play the page film'
  const Icon = playing ? Pause : ended ? RotateCcw : Play

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-ink/10 bg-cream ${className}`}
      style={
        film.poster
          ? {
              backgroundImage: `url("${film.poster}")`,
              backgroundSize: 'cover',
              backgroundPosition: 'center top',
            }
          : undefined
      }
    >
      <video
        ref={ref}
        src={src}
        muted
        playsInline
        preload="none"
        disablePictureInPicture
        aria-label={`${film.seconds ? `${film.seconds}-second ` : ''}scroll-through of the page`}
        className={`absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-500 motion-reduce:transition-none ${
          playing || ended ? 'opacity-100' : 'opacity-0'
        }`}
      />

      <div className="absolute inset-x-0 bottom-0 h-0.5 bg-paper/20">
        <div ref={barRef} className="h-full origin-left bg-paper/80" style={{ transform: 'scaleX(0)' }} />
      </div>

      <button
        type="button"
        onClick={toggle}
        aria-label={label}
        title={label}
        className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-ink/85 text-paper backdrop-blur transition-colors hover:bg-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <Icon size={15} aria-hidden="true" />
      </button>
    </div>
  )
}
