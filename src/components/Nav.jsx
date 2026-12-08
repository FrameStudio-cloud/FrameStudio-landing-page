import { useState, useEffect, useRef } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Menu, X, ChevronDown, ArrowUpRight } from 'lucide-react'
import LogoMark from './LogoMark'
import NavDropdown from './NavDropdown'
import { SERVICE_PAGES } from '../lib/servicePages'

gsap.registerPlugin(ScrollTrigger)

/**
 * The nav's single source. A flat item is `{ to, label }`. An item with a
 * `children` list becomes a dropdown, and its first child should be the parent
 * page itself. A child may carry a `group`; the panel prints one label above
 * the first item of each run, so a long list reads as two short ones.
 *
 * The service children are built from `src/lib/servicePages.js`, so publishing a
 * service page adds its route, its sitemap entry and its nav entry at once. Only
 * pages that live outside the registry are typed here.
 *
 * To add one that is planned but not built, give it `soon: true` and no `to` —
 * it renders as text with a "Soon" chip instead of a dead link to a 404.
 */
const navItems = [
  {
    label: 'Services',
    to: '/services',
    children: [
      {
        to: '/services',
        label: 'All services',
        desc: 'The whole studio, in one place',
      },
      ...SERVICE_PAGES.map((page) => ({
        to: `/services/${page.slug}`,
        label: page.label,
        desc: page.navDesc,
        group: page.navGroup,
      })),
      {
        to: '/seo',
        label: 'SEO & visibility',
        desc: 'Search, Maps and what the AI answers say',
        group: 'Grow',
      },
      // Planned — flip a `soon` entry into a `to` the day its route ships.
      // { label: 'Care plans', desc: 'Monthly work after launch', soon: true },
    ],
  },
  {
    // The studio's own products, as opposed to the work it does for clients.
    // Keel has a page on this site; RovK20 lives on its own domain, so its
    // child carries an `href` and opens in a new tab rather than routing.
    label: 'Products',
    to: '/products',
    children: [
      {
        to: '/products',
        label: 'All products',
        desc: 'Software we build and run ourselves',
      },
      {
        to: '/keel',
        label: 'Keel — shop dashboard',
        desc: 'Till, stock and M-Pesa for Kenyan shops',
        icon: '/logos/keel-mark.png',
      },
      {
        href: 'https://rovk20.framestudio.co.ke',
        label: 'RovK20 — invoice maker',
        desc: 'Free A4 invoices, generated in the browser',
      },
    ],
  },
  {
    label: 'Portfolio',
    to: '/portfolio',
    children: [
      {
        to: '/portfolio',
        label: 'The work',
        desc: 'Whole builds: sites, dashboards and bots',
      },
      {
        to: '/portfolio/websites',
        label: 'Websites',
        desc: 'The wall: every site, as it shipped',
      },
      {
        to: '/portfolio/designs',
        label: 'Designs',
        desc: 'Single sections and interfaces, hung on a line',
      },
      {
        to: '/portfolio/motion',
        label: 'Motion',
        desc: 'Sections that move, captured frame by frame',
      },
    ],
  },
  { to: '/developers', label: 'Developers' },
  { to: '/blog', label: 'Blog' },
  { to: '/pricing', label: 'Pricing' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

export default function Nav() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [openGroup, setOpenGroup] = useState(null)
  const [homeScrolled, setHomeScrolled] = useState(false)
  const navRef = useRef(null)
  const overlayRef = useRef(null)
  const tlRef = useRef(null)
  const location = useLocation()
  const isHome = location.pathname === '/'
  const scrolled = !isHome || homeScrolled
  const transparent = !scrolled
  // While the mobile sheet is open the bar sits on the dark sheet too. Without
  // this, a scrolled page keeps its paper bar and the menu is cut in half by a
  // light strip with dark-on-dark links.
  const onDark = menuOpen || transparent

  useEffect(() => {
    if (isHome) {
      const ctx = gsap.context(() => {
        ScrollTrigger.create({
          trigger: document.body,
          start: '80px top',
          onEnter: () => setHomeScrolled(true),
          onLeaveBack: () => setHomeScrolled(false),
        })
      })
      return () => ctx.revert()
    }
  }, [isHome])

  useEffect(() => {
    requestAnimationFrame(() => {
      setMenuOpen(false)
      setOpenGroup(null)
    })
  }, [location.pathname])

  // A full-screen sheet owns the screen: the chat launcher and its nudge would
  // otherwise sit on top of the sheet's last link. CSS does the hiding, so the
  // widget's own animation state is untouched.
  useEffect(() => {
    document.body.classList.toggle('menu-open', menuOpen)
    return () => document.body.classList.remove('menu-open')
  }, [menuOpen])

  useEffect(() => {
    if (!overlayRef.current) return

    const overlay = overlayRef.current
    const items = overlay.querySelectorAll('.mobile-link')

    if (menuOpen) {
      tlRef.current = gsap.timeline()
        .fromTo(overlay,
          { opacity: 0, visibility: 'hidden', pointerEvents: 'none' },
          { opacity: 1, visibility: 'visible', pointerEvents: 'auto', duration: 0.3, ease: 'power2.out' }
        )
        .fromTo(items,
          { y: -24, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.34, stagger: 0.02, ease: 'power3.out' },
          '-=0.1'
        )
    } else {
      gsap.to(overlay, {
        opacity: 0, visibility: 'hidden', pointerEvents: 'none',
        duration: 0.2, ease: 'power2.in',
      })
      gsap.set(items, { y: -24, opacity: 0 })
    }

    return () => {
      gsap.killTweensOf(overlay)
      gsap.killTweensOf(items)
      if (tlRef.current) {
        tlRef.current.kill()
        tlRef.current = null
      }
    }
  }, [menuOpen])

  const openMenu = () => {
    // Open the section the current page belongs to, so it is one tap away
    // rather than hidden behind a chevron. Top-level pages open nothing.
    const section = navItems.find((item) =>
      item.children?.some(
        (child) =>
          child.to &&
          (location.pathname === child.to || location.pathname.startsWith(`${child.to}/`)),
      ),
    )
    setOpenGroup(section?.label ?? null)
    setMenuOpen(true)
  }

  const closeMenu = () => {
    setMenuOpen(false)
    setOpenGroup(null)
  }

  const toggleMenu = () => (menuOpen ? closeMenu() : openMenu())

  const linkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive
        ? transparent ? 'text-accent' : 'text-ink'
        : transparent ? 'text-paper/65 hover:text-accent' : 'text-ink/55 hover:text-ink'
    }`

  /** True when the current page is one of an item's children, so the parent
   *  still reads as the section you are standing in. */
  const sectionActive = (item) =>
    item.children?.some(
      (child) => child.to && (location.pathname === child.to || location.pathname.startsWith(`${child.to}/`)),
    ) ?? false

  return (<>
    <nav
      ref={navRef}
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-300 ${
        onDark ? '' : 'bg-paper/90 backdrop-blur border-b border-ink/10'
      }`}
    >
      <div className="max-w-[1400px] mx-auto px-6 md:px-10 lg:px-16">
        <div className="flex items-center justify-between h-16 md:h-[72px]">
          <NavLink to="/" className={`flex items-center gap-2 font-display text-lg xl:text-xl font-semibold tracking-[-0.02em] shrink-0 transition-colors duration-300 ${onDark ? 'text-paper' : 'text-ink'}`}>
            <LogoMark className={`w-5 h-5 sm:w-6 sm:h-6 shrink-0 ${onDark ? 'text-accent' : 'text-ink'}`} />
            Frame<span className={onDark ? 'text-paper/45' : 'text-ink/40'}>Studio</span>
          </NavLink>

          <div className="hidden lg:flex items-center gap-3.5 xl:gap-6">
            {navItems.map((item) =>
              item.children ? (
                <NavDropdown key={item.label} items={item.children} label={item.label} transparent={transparent} />
              ) : (
                <NavLink key={item.to} to={item.to} className={linkClass}>
                  {item.label}
                </NavLink>
              ),
            )}
            <NavLink
              to="/contact"
              className="text-sm font-semibold px-4 xl:px-5 py-2.5 rounded-full whitespace-nowrap transition-all bg-accent text-ink hover:bg-accent-deep"
            >
              Get Started
            </NavLink>
          </div>

          <button
            onClick={toggleMenu}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            className={`lg:hidden p-2 -mr-2 relative z-50 transition-colors ${onDark ? 'text-paper/80' : 'text-ink/60'}`}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
    </nav>

    <div
      ref={overlayRef}
      className="fixed inset-0 z-40 flex flex-col lg:hidden"
      style={{ opacity: 0, visibility: 'hidden', pointerEvents: 'none' }}
    >
      <div className="absolute inset-0 bg-ink/95 backdrop-blur-md" />
      <div className="absolute -top-24 -left-20 w-80 h-80 bg-accent/[0.12] rounded-full blur-[120px] pointer-events-none" />
      {/* A stack of full-width rows rather than a centred cloud of small links:
          the three sections expand downward on tap, and every row is a thumb
          target (52px top level, 44px inside). Opening a section on a page that
          belongs to it is handled in the effect above. */}
      <div className="relative z-10 h-full overflow-y-auto overscroll-contain px-6 pb-10 pt-20">
        <nav aria-label="Mobile menu" className="mx-auto w-full max-w-sm">
          <ul className="border-t border-paper/10">
            {navItems.map((item) =>
              item.children ? (
                <li key={item.label} className="border-b border-paper/10">
                  <button
                    type="button"
                    onClick={() => setOpenGroup(openGroup === item.label ? null : item.label)}
                    aria-expanded={openGroup === item.label}
                    aria-controls={`mobile-${item.label.toLowerCase()}`}
                    className={`mobile-link flex min-h-[56px] w-full items-center justify-between gap-4 py-2 text-left font-display text-[26px] font-semibold tracking-[-0.02em] transition-colors ${
                      sectionActive(item) ? 'text-accent' : 'text-paper/80 hover:text-paper'
                    }`}
                  >
                    {item.label}
                    <ChevronDown
                      size={20}
                      aria-hidden="true"
                      className={`shrink-0 text-paper/35 transition-transform duration-300 motion-reduce:transition-none ${
                        openGroup === item.label ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {/* Height is animated with the grid-rows trick so the links
                      below move down instead of the panel popping open. */}
                  <div
                    id={`mobile-${item.label.toLowerCase()}`}
                    inert={openGroup === item.label ? undefined : true}
                    className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${
                      openGroup === item.label ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <ul className="pb-2">
                        {item.children.map((child) =>
                          child.href ? (
                            <li key={child.href}>
                              <a
                                href={child.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mobile-link flex min-h-[44px] items-center gap-2 border-t border-paper/[0.07] text-[15px] leading-snug text-paper/60 transition-colors hover:text-paper"
                              >
                                {child.label}
                                <ArrowUpRight
                                  size={13}
                                  aria-hidden="true"
                                  className="shrink-0 text-paper/30"
                                />
                                <span className="sr-only"> (opens in a new tab)</span>
                              </a>
                            </li>
                          ) : child.to ? (
                            <li key={child.to}>
                              <NavLink
                                to={child.to}
                                className={({ isActive }) =>
                                  `mobile-link flex min-h-[44px] items-center gap-2 border-t border-paper/[0.07] text-[15px] leading-snug transition-colors ${
                                    isActive ? 'text-accent' : 'text-paper/60 hover:text-paper'
                                  }`
                                }
                              >
                                {child.icon ? (
                                  <img
                                    src={child.icon}
                                    alt=""
                                    width={16}
                                    height={16}
                                    className="h-4 w-4 shrink-0 object-contain"
                                  />
                                ) : null}
                                {child.label}
                              </NavLink>
                            </li>
                          ) : (
                            <li key={child.label}>
                              <div className="flex min-h-[44px] items-center justify-between gap-3 border-t border-paper/[0.07] text-[15px] text-paper/35">
                                <span>{child.label}</span>
                                <span className="rounded-full border border-paper/15 px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.16em]">
                                  Soon
                                </span>
                              </div>
                            </li>
                          ),
                        )}
                      </ul>
                    </div>
                  </div>
                </li>
              ) : (
                <li key={item.to} className="border-b border-paper/10">
                  <NavLink
                    to={item.to}
                    className={({ isActive }) =>
                      `mobile-link flex min-h-[56px] items-center font-display text-[26px] font-semibold tracking-[-0.02em] transition-colors ${
                        isActive ? 'text-accent' : 'text-paper/80 hover:text-paper'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              ),
            )}
          </ul>

          <NavLink
            to="/contact"
            className="mobile-link mt-6 flex min-h-[54px] items-center justify-center rounded-full bg-accent px-8 text-lg font-semibold text-ink transition-colors hover:bg-accent-deep"
          >
            Get Started
          </NavLink>
        </nav>
      </div>
    </div>
  </>)
}
