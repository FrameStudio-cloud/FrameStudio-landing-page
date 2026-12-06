import { useEffect, useRef, useState } from 'react'

/**
 * A design's motion layer.
 *
 * The still is painted as a CSS background on the wrapper, so it is visible on
 * the first frame with **zero network requests**. The clip is a progressive
 * enhancement: `preload="none"` means no bytes until the pointer (or the
 * viewport) asks, and the video only fades in once it is actually playing.
 *
 * Four rules this encodes, each of which cost something to learn:
 *
 * 1. **One clip at a time.** iOS and Android cap concurrent video decoders; a
 *    grid of autoplaying tiles does not get slow, it goes black. Hover is the
 *    trigger on the wall, not mount.
 * 2. **Never gate the poster on `canplay`.** With `preload="none"` that event
 *    never fires until you call play(), so an opacity-0-until-ready video is an
 *    invisible tile. The poster is a background, not a `poster` attribute.
 * 3. **Never autoplay under `prefers-reduced-motion`.** The poster is the frame
 *    the clip starts on, so nothing jumps when it is the only thing you get.
 * 4. **Reset on leave.** A clip that resumes mid-shot looks broken when you come
 *    back to it; `currentTime = 0` makes every hover the same shot.
 *
 *   <PreviewClip preview={design.preview} className="aspect-[16/10] w-full" />
 *   <PreviewClip preview={design.preview} className="…" always />   // detail page
 *
 * `preview` is resolved by `normalizePreview` in lib/designs.js:
 * `{ thumb, hero, poster, loop, ms }` — already URLs, never keys.
 *
 * `loop` is false for continuous motion with no short period (the Melius band is
 * 42s). Those play once and hold their final frame; forcing a loop would need a
 * seam that does not exist.
 */
export default function PreviewClip({ preview, className = '', always = false }) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)
  const src = (always ? preview?.hero || preview?.thumb : preview?.thumb) || ''
  const poster = preview?.poster || ''
  const loop = Boolean(preview?.loop)

  useEffect(() => {
    const el = ref.current
    if (!el || !src) return

    // the OS-level preference wins over every hover in the world
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const play = () => {
      // a finished one-shot replays when you come back to it, rather than
      // sitting frozen on a frame you have already seen
      if (el.ended) el.currentTime = 0
      el.play().catch(() => {
        /* autoplay blocked (e.g. iOS low power mode) — the poster is correct */
      })
    }
    const stop = () => {
      el.pause()
    }
    const rewind = () => {
      el.pause()
      el.currentTime = 0
    }
    const onPlaying = () => setVisible(true)

    el.addEventListener('playing', onPlaying)

    if (always) {
      // a deliberate visit: play while it is in view, pause while it is not
      const io = new IntersectionObserver(
        ([entry]) => (entry.isIntersecting ? play() : stop()),
        { threshold: 0.25 },
      )
      io.observe(el)
      return () => {
        io.disconnect()
        el.removeEventListener('playing', onPlaying)
      }
    }

    const host = el.closest('[data-tile]') || el.parentElement
    host.addEventListener('pointerenter', play)
    host.addEventListener('pointerleave', rewind)
    host.addEventListener('focusin', play)
    host.addEventListener('focusout', rewind)
    return () => {
      host.removeEventListener('pointerenter', play)
      host.removeEventListener('pointerleave', rewind)
      host.removeEventListener('focusin', play)
      host.removeEventListener('focusout', rewind)
      el.removeEventListener('playing', onPlaying)
    }
  }, [src, always])

  if (!src) return null

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={
        poster
          ? {
              backgroundImage: `url("${poster}")`,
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
        loop={loop}
        playsInline
        preload="none"
        disablePictureInPicture
        aria-hidden="true"
        tabIndex={-1}
        className={`absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-500 motion-reduce:transition-none ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  )
}
