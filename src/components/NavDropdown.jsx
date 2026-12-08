import { Fragment, useEffect, useId, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ChevronDown, ArrowUpRight } from 'lucide-react'

/**
 * A nav item that opens a panel of links.
 *
 * Three kinds of child: a page in this app (`to`), one that is planned but not
 * built (`soon: true`), and a product on its own domain (`href`, opened in a new
 * tab). A `group` name decides which column the item lands in.
 *
 * Items without a group sit across the top of the panel; items with one are
 * bucketed into a column per group, in the order the groups first appear. That
 * is what keeps "All services" full width while the service pages split into
 * Build and Grow — six links in one column read as a menu board, two short
 * columns read as a map.
 *
 * The trigger is a button, not a link: the child list starts with the parent
 * page itself, so there is still exactly one way in and no split control.
 * Opening is hover *and* click (touch has no hover), Escape closes and returns
 * focus to the trigger, and tabbing out of the panel closes it.
 */
export default function NavDropdown({ label, items, transparent }) {
  // The pathname the panel was opened on, rather than a boolean: navigating
  // anywhere changes `location.pathname`, so the panel closes itself on a route
  // change without an effect that sets state.
  const [openedOn, setOpenedOn] = useState(null)
  const wrapRef = useRef(null)
  const buttonRef = useRef(null)
  const firstLinkRef = useRef(null)
  const closeTimer = useRef(0)
  const id = useId()
  const location = useLocation()
  const open = openedOn === location.pathname

  const active = items.some(
    (item) => item.to && (location.pathname === item.to || location.pathname.startsWith(`${item.to}/`)),
  )

  const triggerTone = active
    ? transparent ? 'text-accent' : 'text-ink'
    : transparent ? 'text-paper/65 hover:text-accent' : 'text-ink/55 hover:text-ink'

  const openMenu = () => setOpenedOn(location.pathname)
  const closeMenu = () => setOpenedOn(null)

  useEffect(() => {
    if (!open) return undefined

    const onKey = (event) => {
      if (event.key !== 'Escape') return
      setOpenedOn(null)
      buttonRef.current?.focus()
    }
    const onPointer = (event) => {
      if (!wrapRef.current?.contains(event.target)) setOpenedOn(null)
    }

    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [open])

  useEffect(() => () => window.clearTimeout(closeTimer.current), [])

  // A short grace period on the way out: the pointer crosses the gap between
  // the trigger and the panel, and closing on that frame makes the menu flicker.
  const hoverIn = () => {
    window.clearTimeout(closeTimer.current)
    openMenu()
  }
  const hoverOut = () => {
    window.clearTimeout(closeTimer.current)
    closeTimer.current = window.setTimeout(closeMenu, 140)
  }

  const focusFirst = () => {
    openMenu()
    requestAnimationFrame(() => firstLinkRef.current?.focus())
  }

  // Parent rows first, then one column per group in first-seen order.
  const loose = items.filter((item) => !item.group)
  const groups = []
  for (const item of items) {
    if (!item.group) continue
    const last = groups[groups.length - 1]
    if (last && last.name === item.group) last.items.push(item)
    else groups.push({ name: item.group, items: [item] })
  }

  const firstTo = items[0]?.to

  const renderItem = (item) => {
    // One body, three wrappers: an internal route, a product on its own
    // domain, or a "Soon" row that is deliberately not a link at all.
    const inner = (
      <span className="flex items-start gap-2">
        {/* A fixed slot, empty for items without a mark, so every label
            and description starts on the same left edge. */}
        <span
          className="mt-[3px] flex h-4 w-4 shrink-0 items-center justify-center"
          aria-hidden="true"
        >
          {item.icon ? (
            <img
              src={item.icon}
              alt=""
              width={16}
              height={16}
              className="h-4 w-4 object-contain"
            />
          ) : null}
        </span>

        <span className="min-w-0">
          <span className="flex items-center gap-2 font-display text-[14px] font-semibold tracking-[-0.01em] text-ink">
            {item.label}
            {item.to === location.pathname ? (
              <span className="h-1 w-1 rounded-full bg-accent" aria-hidden="true" />
            ) : null}
            {item.href ? (
              <ArrowUpRight size={12} aria-hidden="true" className="shrink-0 text-ink/30" />
            ) : null}
          </span>
          {item.desc ? (
            <span className="mt-0.5 block text-[12px] leading-snug text-ink-faint">
              {item.desc}
            </span>
          ) : null}
        </span>
      </span>
    )

    return (
      <Fragment key={item.href || item.to || item.label}>
        {item.soon ? (
          <div className="flex items-start gap-3 rounded-xl px-3 py-2.5">
            <span className="min-w-0">
              <span className="block font-display text-[14px] font-semibold tracking-[-0.01em] text-ink/45">
                {item.label}
              </span>
              {item.desc ? (
                <span className="mt-0.5 block text-[12px] leading-snug text-ink/30">{item.desc}</span>
              ) : null}
            </span>
            <span className="ml-auto mt-0.5 shrink-0 rounded-full border border-ink/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-ink-faint">
              Soon
            </span>
          </div>
        ) : item.href ? (
          <a
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group block rounded-xl px-3 py-2.5 transition-colors hover:bg-ink/[0.045] focus:bg-ink/[0.045] focus:outline-none"
          >
            {inner}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ) : (
          <Link
            to={item.to}
            ref={item.to === firstTo ? firstLinkRef : undefined}
            className="group block rounded-xl px-3 py-2.5 transition-colors hover:bg-ink/[0.045] focus:bg-ink/[0.045] focus:outline-none"
          >
            {inner}
          </Link>
        )}
      </Fragment>
    )
  }

  return (
    <div
      ref={wrapRef}
      className="relative"
      onMouseEnter={hoverIn}
      onMouseLeave={hoverOut}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) closeMenu()
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => (open ? closeMenu() : openMenu())}
        onKeyDown={(event) => {
          if (event.key !== 'ArrowDown') return
          event.preventDefault()
          focusFirst()
        }}
        className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${triggerTone}`}
      >
        {label}
        <ChevronDown
          size={13}
          aria-hidden="true"
          className={`mt-px transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {/* Left-aligned rather than centred: at two columns the panel is wider than
          the trigger's centre can support, and a 560px block centred under the
          first nav item runs off the left edge on a small laptop. */}
      <div
        id={id}
        className={`absolute left-0 top-full z-50 w-[560px] max-w-[calc(100vw-2rem)] pt-3 transition-all duration-150 motion-reduce:transition-none ${
          open ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-1 opacity-0'
        }`}
      >
        <div className="max-h-[calc(100vh-5.5rem)] overflow-y-auto rounded-2xl border border-ink/10 bg-paper/95 p-2 shadow-[0_24px_70px_-35px_rgba(11,11,11,0.45)] backdrop-blur">
          {loose.length ? <div className="border-b border-ink/10 pb-1">{loose.map(renderItem)}</div> : null}

          {groups.length ? (
            <div className="mt-1 grid grid-cols-2 gap-x-1 pt-1">
              {groups.map((group) => (
                <div key={group.name} className="min-w-0">
                  <p className="px-3 pb-1 pt-2 font-mono text-[9px] uppercase tracking-[0.18em] text-ink/30">
                    {group.name}
                  </p>
                  {group.items.map(renderItem)}
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}
