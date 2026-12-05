/**
 * A real screen, in a browser frame.
 *
 * The chrome is React and the pixels are a capture — the same rule the docs
 * preview on `/developers` follows. The address bar is passed in rather than
 * baked into the image, so a domain move costs one string, and the caption
 * always says which shop is on screen. Never caption a capture as if it were
 * the visitor's own data.
 *
 * It sits inside the site's content column everywhere it is used. The page
 * frame is what makes the capture read as software rather than as the
 * visitor's own dashboard, so the chrome and the caption are not optional.
 */
export default function ShotFrame({ src, alt, url, caption, width = 1600, height = 1000, eager = false }) {
  return (
    <figure className="m-0">
      <div className="overflow-hidden rounded-2xl border border-paper/10 bg-[#0e1216] shadow-[0_50px_120px_-60px_rgba(0,0,0,0.9)]">
        <div className="flex items-center gap-2 border-b border-paper/10 bg-[#141a20] px-4 py-2.5">
          <span className="h-2 w-2 rounded-full bg-paper/15" aria-hidden="true" />
          <span className="h-2 w-2 rounded-full bg-paper/15" aria-hidden="true" />
          <span className="h-2 w-2 rounded-full bg-paper/15" aria-hidden="true" />
          <span className="ml-2 truncate font-mono text-[10px] tracking-[0.06em] text-paper/35">{url}</span>
        </div>
        <img
          src={src}
          width={width}
          height={height}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={eager ? 'high' : 'auto'}
          className="block h-auto w-full"
        />
      </div>
      {caption ? (
        <figcaption className="mt-2 font-mono text-[8px] uppercase leading-relaxed tracking-[0.13em] text-paper/45">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  )
}
