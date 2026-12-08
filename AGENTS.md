# AGENTS.md — FrameStudio Landing Page

## Session Context

Vite + React 19 + React Router v7 + Tailwind CSS v3 + GSAP (ScrollTrigger).

## Design System

Tokens live in `tailwind.config.js` (colors, fonts, marquee keyframes) and
`src/index.css` (base surface, selection, focus ring, `accent-italic`,
`marquee-mask`). Change a value there, not in a component.

**Colour.** Black stays the base; cream replaces sterile white; one loud voice.

| Token | Value | Use |
|---|---|---|
| `ink` | `#0B0B0B` | Dark sections, text on light |
| `ink-soft` / `ink-faint` | `#52524B` / `#8A8A80` | Secondary / tertiary text |
| `paper` | `#FBF8F0` | Default page surface, light sections |
| `cream` | `#F3EDDF` | Alternating warm section |
| `accent` | themed (see below) | **Action + emphasis only** |

**The accent is themeable.** Values are CSS channels in `src/index.css`:
`:root` is vermilion `255 90 54`, and a route can override it with a
`.theme-*` class. Tailwind's `accent` colour reads those vars, so `bg-accent`,
`text-accent`, `border-accent/40` all follow the active theme.
`src/components/Layout.jsx` maps a route to a theme class (`ACCENT_THEMES`);
the class sits on the Layout root so nav, page and footer switch together. To
change the site accent, change `:root`. To run a route on a challenger, add a
`.theme-*` block and a route entry. Current state: **vermilion everywhere**,
`ACCENT_THEMES` is empty (`/pricing` is no longer a lime comparison).

Rules that keep it from looking cheap:

- The accent is for: primary buttons, active nav, stat suffixes, one
  italic word per headline, hover on dark links. Never body copy, never a large
  fill outside a button.
- On cream/paper, an accent-coloured word is too low-contrast. Use
  `accent-italic` in `ink` there, or put ink text on an accent fill.
- Never mix the accent with a second colour accent (no amber/blue/purple
  highlights on the same screen).
- Selection and focus rings follow the accent too. That is the whole budget.

**Type.** Four fonts, four jobs. Do not borrow a font for another job.

| Role | Font | Class | Where |
|---|---|---|---|
| Display | Bricolage Grotesque | `font-display` (600) | h1, h2, card titles, wordmarks |
| Editorial accent | Instrument Serif *italic* | `accent-italic` | one word inside a display headline, pull quotes |
| Body / UI | General Sans | `font-sans` (root, via Layout) | paragraphs, buttons, forms |
| Labels / data | Space Mono | `font-mono`, uppercase + `tracking-[0.22em]` | breadcrumbs, section headings, stats, tags, hex codes, legal micro-copy |

Headline recipe: `font-display font-semibold tracking-[-0.03em] leading-[1.02]`
with one `<span className="accent-italic">word</span>` in it. More than one
italic word per headline cancels the charm.

**No eyebrows. Ever.** No small mono, uppercase label sitting above an `h1` or
`h2` — not "What we do", not "Recent website builds", not "Running live, right
now", not "Nairobi / Websites · Bots · Dashboards", not a kicker with an accent
dot beside it. The headline does that job; a label above it is the tell of a
template, and every one of them has been deleted from this repo. If a section
needs naming, name it in the headline or say it in the lead line under it.

A small mono label is correct in exactly four places, and nowhere else:

- a **breadcrumb** — a link back to the parent (`The work / Design`, `Services`),
- a **section heading with no headline under it** — `Screens`, `The system`,
  `More designs`, `Contact info`, the footer column headings,
- a **chapter number on `/keel`**, where the label under the number names the
  chapter,
- **inside an artefact** — a card's meta row (type · year), a UI mock, the
  invoice, the chat panel, a chart axis.

Everything else is a regression: if a new section feels flat, fix the headline
or the layout, do not add a label over it.

Fonts load in `index.html` from Fontshare (General Sans) and Google Fonts (the
other three). Satoshi is gone; if you see `font-['Satoshi']` anywhere, it is a
regression.

**Status.** Every marketing route is on the new system: home, Services,
Portfolio, ProjectDetail, Blog, BlogPost, Pricing, About, Contact, FAQ and the
four policy pages via `PolicyLayout`. The accent is vermilion. The old
`gray-*`/`white` palette should not appear on any of these pages — if you see
it, it is a leftover. `src/pages/Invoice.jsx` and `src/components/invoice/*`
are exempt: the invoice is a document with a deliberate fixed light palette for
print, so do not restyle it to match the marketing site.

### LiveDemo (home, `#demo`)

The "Watch a shop run" section is a **scripted product demo**, not video and not
a card grid: one screen with a recording chrome (REC dot, timecode, chapter
rail), a 24-second GSAP timeline that loops, and real DOM inside. Edit the
timeline, not a video file.

Rules that must survive edits:

- Keep the **Pause** button. Moving content that runs >5s beside other content
  needs a visible, keyboard-reachable control (WCAG 2.2.2). Do not add
  `aria-pressed` while the label switches between Pause and Play.
- `prefers-reduced-motion` must skip the timeline entirely — the JSX is written
  as the **final state**, so a reduced-motion or no-JS visitor sees a complete
  dashboard and a "static preview" note, not an empty frame.
- An IntersectionObserver pauses the timeline off-screen; keep it, or an idle
  tab animates forever.
- Tween `transform`/`opacity` only, and write numbers via `textContent` (never
  React state) so the loop never re-renders.
- Data is **sample data**, stated in the copy and in the caption. Do not put
  real client names, sales or phone numbers in it.
- Mobile shows the bot reply inline because the floating chat is hidden below
  `sm`; keep both paths in sync if you change the scene.

## Link previews & crawlers

Social crawlers (WhatsApp, Facebook, X, Slack, LinkedIn) **do not run JavaScript**.
Anything React renders is invisible to them, so the share tags must exist in the
HTML the server returns.

- `index.html` keeps only the **constants** — `og:site_name`, `og:locale` and
  `twitter:card`. Everything route-specific (`og:title`, `og:description`,
  `og:image`, `og:url`, the Twitter mirrors) is rendered by
  `src/components/PageMeta.jsx` on the page, so the prerendered HTML holds
  exactly one set. The shell used to carry the whole OG block, which is why
  every shared service page previewed as the home page and no page had an
  `og:url` at all.
- `index.html` also deliberately does **not** contain `<title>`,
  `meta description` or `canonical`. Pages own those. A static copy here wins in
  document order and silently overrides the page's own value (this once made
  every tab read "FrameStudio" and every canonical point at the homepage).
- Every page renders `<PageMeta title description path />`. It emits the title,
  description, canonical, `og:url/title/description/type/image`, the Twitter
  mirrors and the `article:*` fields. **Do not hand-write those tags per page**:
  the component is what keeps them in one place and inside the budget.
- `src/lib/meta.js` holds the budgets: `pageTitle()` drops `| The FrameStudio
  Journal` (then `| FrameStudio`) before it ever truncates, and
  `pageDescription()` cuts at a word boundary at 158 characters. Pass a
  dashboard title or excerpt through them, never straight into the tag.
- `src/main.jsx` removes the prerendered metadata before React mounts. React 19
  hoists its own copies but never adopts the static ones, so without this every
  page carried **two** titles, descriptions and canonicals in the DOM — and
  after an in-app navigation, two different canonicals. The tags a non-JS
  crawler reads are untouched; this only clears them once the app takes over. A
  new page-level head tag rendered outside `PageMeta` must be added to that
  list, or it will duplicate.
- `npm run og` rebuilds `public/og-image.png` from `scripts/og-card.html`
  (HTML → Puppeteer, so the card uses the real fonts and tokens). Edit the HTML,
  not the PNG.
- `public/404.html` is served by Vercel with a real **404** status for any path
  that is neither a prerendered page nor one of the client-only routes in the
  `rewrites` list (`/invoice*`, `/start*`). That list is the only thing between a
  valid app URL and the 404 page: add a route to `App.jsx` that is not
  prerendered and it needs a rewrite too. Do not restore a catch-all rewrite —
  it served the home page with a 200 for every unknown URL.
- `npm run build:prerender` must log `<N>/<N> routes written with real head tags`.
  N grows with blog posts and portfolio projects, so check that the count matches
  the route list rather than memorising a number. The prerender also fails a
  route that still shows a loading skeleton after 15s, because a data-driven
  page captured mid-load used to pass the `<h1>` check and ship empty. If it logs
  `PRERENDER SKIPPED`, deploys fall back to the shell tags and Google gets an
  empty page — fix the browser launch, don't ignore it.
- After changing the image, re-scrape: Facebook Sharing Debugger, X Card
  Validator, and WhatsApp (which caches aggressively — bump the filename or add
  a query string to force a new fetch).

## SEO & discovery

Everything below is checked by hand at the end of a batch of work, because none of
it fails a test suite. The prerender guard is the exception — it fails the build.

- **Every route is prerendered.** 41 pages at the time of writing: 17 static, six
  service pages, and the blog, portfolio and design rows from the dashboard. The
  count moves with published content, so trust the `N/N` line rather than a
  number written down here.
- **`sitemap.xml` is generated**, never edited. `prerender.js` writes it from the
  same route list it renders, so publishing a blog post or a service page adds it
  to the sitemap at the same moment. The static `public/sitemap.xml` is only the
  fallback for the shell build and is allowed to be stale.
- **`public/robots.txt` names the answer engines** (GPTBot, OAI-SearchBot,
  ChatGPT-User, ClaudeBot, PerplexityBot, Google-Extended, Applebot-Extended) with
  an explicit `Allow`. The `/seo` page sells exactly this, so the permission has
  to be visible rather than implied by `*`. It also disallows `/invoice/` and
  `/start/`; `vercel.json` repeats that as `X-Robots-Tag`, because a crawler that
  ignores robots.txt still reads the header.
- **`public/llms.txt`** is the plain-markdown index for assistants: what the
  studio does, every service page with a one-line description, and the standing
  instruction to quote figures from `/pricing` rather than from the file. Keep it
  to pages that exist — a link to an unbuilt page is worse than no file at all.
- **Structured data, by page:** home `Organization` + `WebSite`; every service page
  `Service` + `FAQPage` + `BreadcrumbList`; `/faq` `FAQPage`; each journal post
  `BlogPosting`; each portfolio project and design `CreativeWork`; `/about`
  `AboutPage`; `/contact` `ContactPage`; `/keel` `SoftwareApplication`; `/portfolio`
  and `/blog` `CollectionPage` + `ItemList`; the designs
  index `/portfolio/designs` and the websites wall `/portfolio/websites` the same.
  Blog and portfolio schema is built from the dashboard row, so a missing field is
  a broken payload to fix in the dashboard, not in the JSX.
- **The four policy pages and `/pricing` carry no JSON-LD on purpose.** A legal
  page's `WebPage` adds nothing Google acts on, and an `OfferCatalog` built from
  the live list would be a second copy of the figures we just stopped copying.
- **One `<h1>` per page, one `<title>`, one canonical.** The audit script reads
  the static HTML, which is what a non-JS crawler sees. The live DOM is kept to
  one of each by the strip in `src/main.jsx`; a duplicate there is a head tag
  rendered outside `PageMeta`.
- **Meta descriptions stay under 158 characters.** Google truncates past that and
  a cut-off price reads like a mistake. Service pages fill their figure from
  `{price}` at render time, so the length is checked after substitution, and
  `PageMeta` enforces the budget on whatever the dashboard sends.
- **`{price}` must never survive to HTML.** `prerender.js` fails a route that
  contains the token, because an unfilled one ships the literal string
  `… from {price}.` to a customer.

Quick audit, run it against a fresh `dist/` after a build:

```bash
npm run seo:audit   # titles, descriptions, canonicals, h1 count, JSON-LD, duplicates
```

It prints only problems. An empty report is the pass — plus the prerender's own
`N/N` line.

## Routes

| Path | Component | File |
|---|---|---|
| `/` | Home | `src/pages/Home.jsx` (Hero + Services + WhyUs + CTA) |
| `/services` | Services | `src/pages/Services.jsx` |
| `/services/websites` | Websites | `src/pages/ServicePage.jsx` (registry) |
| `/services/whatsapp-bots` | WhatsApp bots | `src/pages/ServicePage.jsx` (registry) |
| `/services/telegram-bots` | Telegram bots | `src/pages/ServicePage.jsx` (registry) |
| `/services/mpesa-payments` | M-Pesa & payments | `src/pages/ServicePage.jsx` (registry) |
| `/services/custom-builds` | Custom builds | `src/pages/ServicePage.jsx` (registry) |
| `/services/website-maintenance` | Website maintenance | `src/pages/ServicePage.jsx` (registry) |
| `/seo` | SEO | `src/pages/Seo.jsx` — in the Services dropdown |
| `/products` | Products | `src/pages/Products.jsx` — the studio's own software, one row each (see below) |
| `/keel` | Keel | `src/pages/Keel.jsx` — the studio's page about its own product (see below) |
| `/about` | About | `src/pages/About.jsx` |
| `/portfolio` | Portfolio | `src/pages/Portfolio.jsx` — project grid + the design shelf (see below) |
| `/portfolio/websites` | Websites | `src/pages/Websites.jsx` — the wall (see below) |
| `/portfolio/designs` | Designs | `src/pages/Designs.jsx` — the small-card grid (see below) |
| `/portfolio/designs/:slug` | Design Detail | `src/pages/DesignDetail.jsx` — declared before `/portfolio/:slug` |
| `/portfolio/:slug` | Project Detail | `src/pages/ProjectDetail.jsx` |
| `/developers` | Developers | `src/pages/Developers.jsx` — cite-ui showcase (see below) |
| `/developer` | redirect | `Navigate` to `/developers` for singular-URL typos |
| `/pricing` | Pricing | `src/pages/Pricing.jsx` |
| `/contact` | Contact | `src/pages/Contact.jsx` |
| `/faq` | FAQ | `src/pages/FAQ.jsx` |
| `/blog` | Blog | `src/pages/Blog.jsx` (featured Keel post + 5 articles) |
| `/terms` | Terms | `src/pages/Terms.jsx` |
| `/privacy` | Privacy | `src/pages/Privacy.jsx` |
| `/refund` | Refund | `src/pages/Refund.jsx` |
| `/cookies` | Cookies | `src/pages/Cookies.jsx` |
| `/invoice/:token` | Public Invoice | `src/pages/Invoice.jsx` — outside `Layout` (no nav/footer) |
| `/invoice/demo` | Public Invoice (demo) | same page, `?state=sent\|partial\|paid\|overdue\|cancelled\|draft\|just-paid\|not-found` |

## Design Shelf (`/portfolio`)

Below the project grid and above the Keel block, `/portfolio` shows single
sections of real sites — heroes, interfaces, documents — as cards that each open
their own page. It is the display area for design work: one card per piece, the
same way a project gets a card.

- **The dashboard is the source of truth.** Designs live in `portfolio_projects`
  with `kind = 'design'` (a whole build stays `kind = 'project'`), so posting one
  uses the same editor as a project: cover, screens, palette, type, story. In the
  dashboard the field is **Entry type**, and its switch changes the category field
  from a fixed list to a free-text **Section type** (`Hero`, `Section`,
  `Interface`, `Document`, `Footer` are only suggestions — type your own and the
  card label follows).
- `src/lib/projects.js` reads the table **once** and splits the rows, so the page
  never makes two round trips for one list; `useDesigns()` serves the shelf and
  the detail page.
- **There is no local seed list.** `src/lib/designs.js` only maps rows to the
  design shape. An unpublished or empty table means no shelf (the section
  returns `null`) and no design routes — that is correct, not broken. If the
  section is missing on the site, a design is not published in the dashboard.
- Card crop is a column, not a constant: `cover_fit = 'contain'` for captures far
  from 16:9 (the console, the invoice) where a fill crop would eat the design.
- `src/components/portfolio/DesignShelf.jsx` — the cards. Same furniture as the
  project cards on purpose (thumbnail, name, way in); the type chip sits on the
  image because the unit is smaller, not because it is a different website.
  **It shows three pieces and links to `/portfolio/designs`** for the rest. The
  shelf is the sampler; showing everything here and again on `/portfolio/designs`
  would make two pages compete for the same list.
- `src/pages/DesignDetail.jsx` — `/portfolio/designs/:slug`. Same skeleton as
  ProjectDetail: header → screens → the system → the thinking → **more designs**.
  The close is eight other pieces in a two-row grid of four (the `DesignCard` the
  index uses, at `h3`), ordered by the dashboard's arrangement starting after the
  current piece — there is no similarity signal, so it does not pretend to
  recommend. The route is declared **before** `/portfolio/:slug` so it is not read
  as a project called "designs". `live_url` becomes the "See it on the page" link,
  opened in a new tab, and its host + path is the caption under the title.
- **Screens fill the column.** The capture is the work, so the image is
  width-driven (`w-full h-auto`) and the frame follows it — no fixed box, no
  `max-h` cap shrinking a wide shot into a thumbnail with cream either side. This
  is the opposite of the card crop, and deliberately so: a card is judged at a
  glance, a detail page is where the section is read. A full-page capture taller
  than the viewport will run long, which is the honest trade. The same rule is in
  `ProjectDetail.jsx`.
- Media and motion are documented once, in `docs/motion.md`. The short version:
  a row's `preview` holds **keys** (`mediaUrl()` in `src/lib/designs.js`
  resolves them against `VITE_MEDIA_BASE`), `null` means the tile is a still and
  behaves exactly as before, and there are three capture paths - section, scroll
  film, upload.
- Motion is opt-in per page: it must expose `window.__capture` (the
  `capture-mode` skill in `framestudio-skills`). A page without it still gets its
  still, so designs migrate one at a time. Captures land in
  `public/designs/<slug>/`; `--upload` publishes them and prunes the previous
  set.
- Facet tags are lowercase and machine-facing: `motion`, `animation`,
  `website-section`, `hero` (`FACET_TAGS` in `src/lib/designs.js`). They decide
  which collections claim a piece and are never rendered as chips; everything
  else in `tags` is a label (`Ceramics`, `Kenya`) and shows as written. The
  distinction matters because tags are otherwise free text, and routing off free
  text fails silently the first time someone types `Motion`.
- `/portfolio/motion` lists rows that carry the `motion` facet **and** a card
  clip. The tag is the curation, the clip is the fact - a film alone is not a
  moving tile, and client work captured for its own page should not appear on a
  showcase nobody curated.
- The still is the clip's frame 0, so the og:image, the detail page's first
  screen and the clip's poster are the same picture and cannot drift apart. A
  card-clip capture replaces `screenshots[0]`; a film-only capture leaves it
  alone, because a project's card image is curated.
- A **film** is a scroll-through of the whole page, stored under `preview.film`
  and shown once on the project detail page with a pause/replay control. It is
  not a loop and never appears on a card.
- New pieces are prerendered and added to `sitemap.xml` automatically.
  `prerender.js` reads published designs from the table, so publishing one is all
  it takes for the next build to include it.
- Each font specimen is set in the face it names (`FONT_CLASS` in
  DesignDetail). Do not let all three fall back to one font: a specimen that is
  not in its own typeface is a lie.
- Empty is fine. With no entries the section returns `null` rather than
  rendering a heading over nothing.

## Designs Index (`/portfolio/designs`)

The full index of design pieces, as a grid of **small cards**: four across on a
laptop, three at `md`, two at `sm`, one on a phone. It replaced the centre spine
— a design is one section, there are a lot of them, and the spine spent a whole
screen on each. The card is for choosing, not for reading.

- `src/pages/Designs.jsx` — hero, grid, close. `src/components/portfolio/DesignCard.jsx`
  — one tile: capture, name, one line of excerpt, year.
- **Four is the ceiling.** `lg:grid-cols-4` inside the 1280 column is ~273px per
  card, which is the smallest a 4:3 capture of a page still reads at. Do not
  push to five, and do not widen the container to buy more room — the cards stop
  being small and the page becomes a second `/portfolio`.
- **The card carries only what you use to choose**: the image, the title, the
  excerpt (two lines, clamped), and a muted mono line with the type and year. The
  palette, fonts, screens and story belong to the piece's own page. The type is
  *not* a chip on the image at this size — a floating label four-up turns into a
  row of identical pills.
- **Order is the dashboard's `sort_order`**, then `date desc`, straight from
  `fetchPortfolio()`. It is not chronological and the copy says "arranged by hand
  rather than by date". Reordering the grid is a drag in the dashboard; there is
  no local list to edit.
- **No shuffle, no numbered rungs.** Numbering was the spine's device for giving
  the descent a shape; in a grid it is noise, and randomising on the client would
  reorder the page after hydration and disagree with the prerendered HTML and the
  `ItemList` order.
- A `contain` crop stays letterboxed on cream and keeps its still; a clipped
  piece plays on hover through `PreviewClip`, one tile at a time. Cards are
  `data-reveal`; under `prefers-reduced-motion` every card renders at final
  state, which is what the prerender captures.
- **Both states have to look deliberate**: loading is a grid of eight skeleton
  tiles, and an empty table is an `<h1>` with a "Nothing on the shelf yet" block —
  the `<h1>` stays because `prerender.js` fails a route without one.
- Head tags: own title, description, canonical, and `CollectionPage` + `ItemList`
  built from the same array that is on screen. No per-page `og:*`.
- Reached from the **Portfolio dropdown** (Work / Websites / Designs), from the
  shelf's "All N designs" link, and from the back link on every design detail
  page.

## Websites Wall (`/portfolio/websites`)

Whole builds (`category = 'Websites'`) as an image wall: no cards, no borders, no
padding — the screenshot is the object. The words arrive on hover, the way a
gallery label does. The 4 section pieces are **not** here; they are the designs
index. Nothing on this page is a sequence, so it is a grid, deliberately.

- `src/pages/Websites.jsx` (header, wall, loading, empty, close) +
  `src/components/portfolio/WallTile.jsx` (one tile).
- **Data is the same read as `/portfolio`** — `useProjects()` → `projects.filter(p => p.category === 'Websites')`.
  `fetchPortfolio` has already split designs out, so the filter is enough. A site
  published in the dashboard appears here with no second step; there is no local
  list.
- **One caption, two positions.** Below `sm` it sits under the image, because a
  phone has no hover and an unlabelled wall is untappable. From `sm` it is
  absolutely positioned on the bottom edge with a scrim (`ink/95 → transparent`)
  at `opacity-0`, shown on `group-hover` **and** `group-focus-within`. The text
  is always in the DOM: that is what the crawler and the screen reader read, so
  do not swap it for a `hidden` duplicate.
- **No metrics.** No likes, views, author row or date — the reference had them
  and this page does not.
- **Only the title is revealed**, not the category: everything on this page is a
  website, so a "WEBSITES" label would be noise.
- The ↗ in the corner exists because a wall of screenshots has no other
  affordance. It is `sm:` only — the mobile caption already says it is a link.
- **No entrance animation on purpose.** Seven screenshots fading in as you scroll
  is a page that flickers; the only motion is the caption and a
  `motion-safe` image scale, both skipped under `prefers-reduced-motion`.
- Grid is `1 / 2 (sm) / 3 (lg)`, and 3 is the ceiling: four across turned the
  screenshots into thumbnails.
- Empty and loading both render deliberately: six skeleton tiles, and an `<h1>`
  with a "No websites on the wall yet" block. The `<h1>` stays or `prerender.js`
  fails the route.
- `CollectionPage` + `ItemList` from the same array on screen, own title,
  description and canonical, no per-page `og:*`.
- **It overlaps `/portfolio`'s "Websites" tab by design.** One is the written,
  filterable index; this is the screenshot wall. Both link to the same project
  pages, and neither is treated as a search page — the wall has almost no text at
  rest, so it ranks for the studio name and nothing else. That is the trade.

### Nav: `Portfolio` is a dropdown

`navItems` in `Nav.jsx` gives Portfolio `children: [The work, Websites, Designs]`,
the same shape as Services, and its parent row is `/portfolio` itself.
`NavDropdown` needs no change for this — it derives its own active state from
`items`. The mobile sheet is an accordion (see the nav rules below), so the extra
Portfolio rows cost nothing until the group is opened.

---

## Developers Page (`/developers`)

A developer-facing page whose product is **cite-ui**, the React component library
FrameStudio publishes (`npm install cite-ui`, docs at `cite-ui.framestudio.co.ke`,
repo `FrameStudio-cloud/cite-ui`). It is a marketing page, not a second docs site.

Rules that keep it honest:

- **Only link what exists.** npm, the docs, the GitHub repo. Do not add an install
  badge, a download count or a "v1.3 coming" claim that is not true on the day.
- **The demos are rebuilt, not imported.** `src/components/developers/` re-creates
  Toast, `useForm` validation and Drawer with this site's tokens. Installing the
  package would add a React 18 peer to a React 19 app, require scanning
  `node_modules` in `tailwind.config.js`, and drop grey defaults into a
  vermilion/paper page. Each tab's code panel shows the package's real API and
  links to that component's readme section.
- **Status numbers live in `Developers.jsx`.** `39`, `21 kB gzip`, `v2.0.2` in the
  hero terminal. The count is the number of component exports in cite-ui's
  `src/index.jsx` (plus 4 hooks, 6 utilities). Update them with the package, or
  drop the number.
- **The docs preview is a real capture**, `public/developers/cite-ui-docs.png`,
  taken by `npm run docs:shot` from `DOCS` in `Developers.jsx`. The script opens
  `/components/toast`, waits for the page's own heading, then hides the docs'
  sticky header so the landing page's browser chrome is the only nav in the
  image. Re-run it after a docs redesign; the address bar is rendered in React
  from `DOCS`, so a domain move does not need a new image.
- **The docs domain is `cite-ui.framestudio.co.ke`** (Vercel, CNAME via
  host-ww.net). `DOCS` in `Developers.jsx` is the single source for every docs
  link and the screenshot's address bar. `cite-ui.vercel.app` still serves the
  app; set it to redirect in Vercel so the custom domain is canonical. The
  readme and npm `homepage` should match.
- **Toasts and drawer are interactive**, so they carry the same obligations as
  `LiveDemo`: Escape closes the drawer and returns focus to the trigger, toasts
  sit in an `aria-live` region, and `prefers-reduced-motion` skips the GSAP
  entrance (the page is written as the final state, so nothing hides).
- **The team list is local.** `src/lib/team.js` holds the roster; the dashboard's
  `team_members` is RLS-locked and `get_team_roster()` is revoked from anon. Swap
  the body of `fetchTeam()` for a public view/RPC when one exists — the shape is
  already the shape it would return. Open seats are invitations, not people.
- The singular `/developer` redirects, because people type it that way.

## Pricing (`/pricing`)

**The numbers are not in this repo.** `/pricing` calls `get_public_pricing()` on the
dashboard's Supabase project and renders the newest **published** snapshot, so the page
never decides a figure, and a mid-edit save cannot reach a customer.

Fetch with `loadPricing()` from `src/lib/pricingApi.js`; print `price_label` and never
format money yourself. Any figure printed elsewhere in this repo — a service page's
`price`, `PLAN_OPTIONS` in `Contact.jsx` — is a **copy** that has to be updated when the
list changes. The dashboard is always right.

Full contract, payload shape, the four traps and the change-a-price checklist:
**`docs/pricing.md`**.

---

## Services Page (`/services`)

Reads as a studio, not a menu: breadth (capabilities), proof (live objects), then three deep dives.

- `src/lib/services.js` — the single source: `SERVICES`, `CAPABILITY_GROUPS`, `INTEGRATIONS`, `AI_WORK`, `PROCESS`. **No prices in this file.** A `page` slug on a service points at its own page; the page itself prints one figure (see below), and the **dashboard** owns the price list — see **Pricing** below and `docs/pricing.md`.
- `src/components/services/` — `HeroDeck` (tilted cards + floating chips), `ServiceBento` (the 7/5/12 bento: headline, one line, and a DOM object), `ServiceConsole` (tablist → `DeviceFrame` / `BotChatDemo` / `DashboardPanel`), `CapabilityIndex` (icon rail + a mechanic card per group), `BrandWall` (the recognition wall, shared with the home page), `objects.jsx` (the shared `DottedGrid` / `FloatChip` / `StatBubble`). `IntegrationsOrbit.jsx` is no longer rendered — see its header.
- **The hub does not compete with its children.** Its `<title>` is deliberately not "Websites, WhatsApp bots and dashboards" — the three service pages own those phrases, and a hub targeting the same terms outranks them and starves both. Keep the hub's head tags at studio level.
- `SERVICE_INDEX` in `Services.jsx` and the capability `href`s are built from the registry, so a row is never a link to a page that was renamed or never shipped. An item without a page keeps its in-page anchor.
- **Only the demos sit behind tabs.** All written copy — promises, deliverables, exclusions — is in normal sections, because `prerender.js` captures the open tab and a crawler never sees the others.
- `CapabilityIndex` fragments and the bot chat are **sample data**, labelled as such. No client names, no real phone numbers, nothing that charges.
- `public/logos/` holds real integration marks (downloaded, not hotlinked). The wall is logo-only by design — names live in `sr-only` text, and the Daraja mention stays in the section copy because it has no mark. Only show tools that have actually shipped.
- Tilt is decoration: `sm:` only, hover straightens, and `prefers-reduced-motion` removes the orbit spin and every lift. Rotation is capped at ±6°.
- The three `services-*.jpg/png` mockups are gone — do not reintroduce screenshots of imagined products.

## Service Pages (`/services/<slug>`)

Each claim made on `/services` gets its own page, because a bento tile cannot rank for "WhatsApp bot Kenya" and a buyer who is not ready to talk has nowhere to read.

| Page | Answers | Prints |
|---|---|---|
| `/services/websites` | website design Kenya, web developer Nairobi | From KSh 15,000 |
| `/services/whatsapp-bots` | WhatsApp bot Kenya, chatbot for business | From KSh 25,000 |
| `/services/telegram-bots` | Telegram bot Kenya, bot without verification | From KSh 15,000 |
| `/services/mpesa-payments` | M-Pesa integration, Daraja, STK push | Included in Business — from KSh 55,000 |
| `/services/custom-builds` | custom software, booking system, portal Kenya | Quoted per scope (no figure published) |
| `/services/website-maintenance` | website maintenance Kenya, monthly support | From KSh 3,000 / month |

- **`src/lib/servicePages.js` is the registry.** One entry publishes the route (`App.jsx`), the nav child (`Nav.jsx`), the hub row (`SERVICE_INDEX` in `Services.jsx`), the footer link, the prerender route and the sitemap entry. Adding a fourth page is an entry plus one object — not a fourth page component that will drift from the other three.
- **`src/pages/ServicePage.jsx` is the only page component.** It renders the registry, builds `Service` + `FAQPage` + `BreadcrumbList` JSON-LD from the same arrays the page shows, and picks the object by slug. A question can never be in the schema without being on screen.
- **`src/components/servicepage/`** — `PageHero` (headline, lead, spec card), `parts.jsx` (`AnswerBox`, `Included`, `ObjectFrame`, `PriceHandoff`, `RelatedServices`, `CloseCta`), `FaqList`, `objects.jsx` (the three drawings). `src/lib/serviceLinks.js` holds the WhatsApp link and the `contactHref` that pre-fills plan + service on `/contact`.
- **Accent is reserved for three moments:** `AnswerBox` at the top, the two link-card rows (proof and "next"), and `PriceHandoff` at the bottom. All of them are ink text on the accent — the only pairing the design system allows for a filled block. Nothing else on the page takes a fill.
- **Both link-card rows use `AccentLinkCard`.** Proof and "next" are the same tile by construction, so they cannot drift into two slightly different versions of the same card. The arrow sits in an ink circle: a 3-up grid of accent needs one point of dark in each tile or it reads as a wall of orange.
- **`AnswerBox` copy** is 40–55 words, plain voice, first thing under the hero. It is the paragraph a snippet or an assistant quotes, and the only block allowed to repeat the headline.
- **One figure per page, and it is fetched.** The page names a dashboard card in `price.item` and prints its `price_label` through `usePricingIndex()`; `price.value` is only the fallback for a list that has not loaded. Prose in `answer` and the FAQs carries `{price}` instead of a number. If the registry and the dashboard disagree, the dashboard wins — see `docs/pricing.md`.
- **`excluded` is not optional.** Naming what the job does not include is what makes the checklist believable, and anything excluded can still be quoted as a separate job.
- **Every object is captioned as an illustration** in `ObjectFrame`. A drawing good enough to pass for a screenshot is the same lie as an invented testimonial.
- **Only link what is live.** `proof` points at `/portfolio`, `/keel`, `/developers`, `/invoice/demo` and `/pricing` — all real. `/invoice/demo` is publicly linked from the payments page on purpose and says **Demo**.
- **Two channels, and they are different jobs.** WhatsApp is the headline and the expensive one (Meta Business verification, Developer app, number migration, template approval). Telegram is the quick one — a BotFather token and a webhook, no verification queue, no per-conversation fee — and the FAQ says so. SMS is not offered and is listed under `excluded`. These facts live in **five** places that once disagreed: this registry, the home card bullet, the Business card in the **dashboard's price list**, and the Contact service list. Change them together — the dashboard one is the card a customer actually reads on `/pricing`.
- `prefers-reduced-motion` renders the finished page; every reveal is `data-reveal`. `npm run build:prerender` must report the route count including these three, and each page must carry its own `<title>`, description and canonical with no per-page `og:*`.

## SEO Page (`/seo`)

Reached from the **Services** dropdown in the nav, the band on the home page, the
footer, and the SEO row in `/services`' capability index.

- `src/pages/Seo.jsx` — hero, five doors, three readers, the report, the close.
- `src/components/seo/Surfaces.jsx` — the five marks (Search, Maps, ChatGPT,
  Gemini, Perplexity) as hairline rows. Marks are real files in `public/logos/`,
  downloaded from simple-icons, monochrome ink: a row of five full-colour logos
  would fight the accent and imply a partnership we do not have.
- `src/components/seo/ReaderPanels.jsx` — the Search / Maps / AI tabs: three
  different artefacts (source rows, a map record, a chat answer), not three
  cards. Arrow keys move the tablist; the written copy stays outside the tabs so
  a crawler sees it.
- `src/components/seo/VisibilityPanel.jsx`, `SalesPanel.jsx`,
  `EngagementPanel.jsx` — the report triptych: a **line**, **columns**, and a
  **ring**, deliberately three different forms. Do not normalise them into three
  identical panels; the variety is the point.
- `src/lib/seo.js` — the surfaces list and their one-line fixes. No prices.

Rules that must survive edits:

- **No section label above a section.** No "Why us ·" pills, no eyebrow with a
  dot — see the global "No eyebrows" rule. The headline does that job; a label
  above it is the thing this page was
  asked not to look like.
- **No 3-up or 6-up feature cards.** Sections are a headline, one or two lines,
  and one object. If a section needs four bullet cards, the copy is wrong.
- **Every number is sample data and says so** — panel header, section note, and
  `figcaption`. A growth chart is exactly what a visitor screenshots and
  believes.
- The `/seo` hero uses the search illustration (`public/seo/google-result.webp`,
  transparent cut, 1200×800 WebP) with an "Illustration · not a live search
  result" caption — keep it.
- The home band is **not** an image: `src/components/SeoBand.jsx` is a working
  search field — type what you sell and it becomes the top result, domain and
  all, with "Preview · nothing is sent" beneath it. Nothing is submitted and
  nothing is queried; the field drives one line of text in a mock. Keep the note
  and the sample footer, or a visitor will read it as a real ranking.
- Discoverability is deliberate: the field types its example out once when 50%
  of the panel is on screen (skipped under `prefers-reduced-motion`), any focus
  stops it and hands over the finished sentence, and the whole pill is the
  `<label>` with `cursor-text` so a tap anywhere in it lands the caret. Remove
  any one of those and it reads as a screenshot again.
- `public/seo/google-search-light.webp` is the light cut of the same artwork,
  kept in case the static band is ever wanted back. It is not rendered today.
- Charts are SVG/DOM with GSAP entrances that skip under `prefers-reduced-motion`;
  no chart library, no screenshot of a dashboard.

## Products (`/products`)

The shelf of software the studio owns, as opposed to the work it does for
clients. One product per row, read left to right: number, name, one line, the
way in.

- `src/lib/products.js` is the list. A row exists only for something real:
  Keel is live and links to `/keel` (`to`); RovK20 is live on its own domain and
  carries an absolute `href`, opened in a new tab. A row with neither stays plain
  text, because a row that looks clickable and goes nowhere is the one thing this
  page must never ship.
- One row per product rather than a card grid: two cards side by side would put
  a product with a full site behind it on equal footing with a name and a chip.
- No prices here. Keel's plans live in `src/lib/keel.js` and the dashboard's
  price list owns the figures a customer reads; a copy here would be a second
  place to drift.
- Reached from the **Products dropdown** in the nav (All products / Keel /
  RovK20). RovK20's child carries `href`, so `NavDropdown` and the mobile sheet
  render it as an external `<a>` with a ↗ and an `sr-only` "(opens in a new tab)"
  — it never routes, and it cannot produce a 404.
- Prerendered and in `sitemap.xml` like every other marketing route, with
  `CollectionPage` + `ItemList` JSON-LD built from the same array on screen.
  An item with no URL simply omits `url`.

## Keel Page (`/keel`)

The studio's page about its own product. Keel has a full site at
`keel.framestudio.co.ke` — features, FAQ, help centre, use cases. `/keel` does
**not** repeat any of it: it is proof, story and the offer, and it links out for
detail. Two copies of the same copy would compete in search and drift in a month.

- `src/lib/keel.js` — the plan figures, the four jobs, the spec sheet and the
  storefront links. **`/pricing` imports `KEEL_PLANS` from here**, so the two
  pages cannot disagree about what Keel costs. Change the price once.
- `src/components/keel/` — `ShotFrame` (browser chrome around a real capture),
  `KeelHero` (the centred cover and its fan of lines), `AssistantDemo` (a drawn
  conversation, labelled sample), `StkGuide` (the STK Push guide as a collage),
  `SpecSheet` (the engineering in the label voice), `Ticker` (the dashboard's
  figures moving), `ArtefactCards` (the four places a shop's system lives, in the
  accent) and `Companion` (the mascot that follows the page).
- **The page is laid out as a manual, not as marketing sections.** That is its
  whole reason for looking unlike every other route:
  - It opens with a **cover**: a centred headline set in Instrument Serif, one
    line of supporting copy, two pills, then a **fan of hairlines** drawing in
    from both edges to a single Keel tile, with the product's real integrations
    (WhatsApp, M-Pesa, Telegram, Paystack) sitting on the lines. The fan is one
    SVG that spans the site's content column, not the viewport — every section
    keeps the same gutters as the rest of the site. `KeelHero.jsx`.
  - The headline is the one place on the site where Instrument Serif runs a
    whole line instead of a single italic word. That is a deliberate exception
    for this cover and belongs to this page only; do not copy it to another
    hero without deciding the same thing again.
  - The fan is decorative: `aria-hidden`, with the tile names as `sr-only` text
    inside the tiles. Nothing in the composition carries information a reader
    would miss if it failed to load.
  - Under the cover, the real capture sits in the content column like every
    other screenshot on the site, with the sample ticker attached below it —
    the capture is not full-bleed.
  - After that it is **one paper surface**, not alternating ink/paper/cream
    bands. There is no contents rail: the chapter numbers are the navigation,
    and removing the rail kept the old 200px gutter from squeezing the copy.
  - `Chapter` is the only section component: an oversized chapter number, a mono
    label (`03 — The assistant`), the title and one lead line. `tone="ink"` or
    `tone="cream"` turns the chapter into a rounded inset **panel** — the
    assistant and the price list are product rooms, not another band across the
    page. A paper chapter is separated by a hairline, never a background.
  - The price list is a **two-column ledger inside the dark panel** (one rule
    down the middle, no cards). The Free and Pro CTAs sit on the same line
    because the feature lists are `flex-1`; keep that or the columns drift.
  - The M-Pesa chapter (`04`) is a **collage of the five STK Push guide frames**
    in `public/keel/stk/step-0N.webp` (1280px WebP, ~60KB each), two columns
    with a slight alternating tilt that straightens on hover, one column with no
    tilt below `md`. The sixth grid cell is the note that says the frames show
    the sample shop and example amounts — keep it, or a screenshot with a total
    reads as real money. The drawn `StkSteps` component is no longer rendered on
    this page; it stays in the repo for reuse.
- `Painted` (the marker-block keyword) is no longer used on `/keel`: eight of
  them was exactly what made the page look like every other one. The component
  and its CSS stay available for other pages.
- `JobsCycle` advances the four jobs on its own with a filling bar under the
  current row, and the current row is a step larger. It carries the same
  obligations as `LiveDemo`: a **Pause** button (WCAG 2.2.2), no timer and no
  bars under `prefers-reduced-motion` (all four rows render at full strength),
  and it stops when the section is off screen. The bars are GSAP-owned — never
  give `.fs-job-bar` an inline transform or a re-render will snap it to full
  width mid-tween.
- The mascot appears twice, deliberately. In the assistant section it sits in a
  sticky column (`#assistant`, no `overflow-hidden` on that section or sticky
  dies) so it stays with you while you read the exchange. Elsewhere on the page
  `Companion` floats bottom-left once you are past the hero and hides while the
  assistant section is on screen, so there are never two faces at once. It is
  desktop-only — on a phone that corner belongs to the chat launcher — and
  clicking it jumps to `#assistant`.
- `public/keel/dashboard.webp` is a real capture of the product, downloaded from
  Keel's own marketing site, shown in `ShotFrame` with the address bar in React.
  Replace it when the dashboard changes; always caption which shop is on screen.
- `public/logos/keel-icon.webp` is Keel's app icon as published (1254px, white
  background). `public/logos/keel-mark.png` is the same mark cropped to its
  bounds and keyed to transparency for the nav, where it sits in the fixed icon
  slot of the Services dropdown. Regenerate the crop if the icon changes.

Rules that must survive edits:

- **No testimonials.** The quotes on the product site are placeholders, so none
  of them appear here. Do not invent customers, quotes or metrics — no "3×
  sales", no "save 10 hours a week".
- Nothing in the section copy may claim more than the product site does. If a
  feature is "coming soon" there, it is not in a price card here.
- The assistant section and the STK amounts are **sample data**, and both say so
  under the object. A chat that looks live will be read as live.
- The page carries `SoftwareApplication` JSON-LD with the two plans. This is the
  one page on the site where rich results are likely, so keep the offers in step
  with `KEEL_PLANS`.
- It runs on one paper surface, not alternating full-width colour bands: cover,
  capture, ticker, then eight chaptered sections on `bg-paper`. `data-reveal`
  still guards every block, and `prefers-reduced-motion` renders the finished
  page — nothing on the page depends on a scroll-driven component.
- "Not for you if…" stays. Naming what Keel does not do is the part that makes
  the rest believable.

## Public Invoice Page (`/invoice/:token`)

The page a customer lands on from an emailed invoice link, to see it and pay it.
Dark ambient shell with a light "paper" document — the paper is what prints.

- `src/pages/Invoice.jsx` — routing/state machine. 8 states: loading, awaiting
  payment, part paid, paid, overdue, cancelled, draft, not found (plus the
  "just paid" confirmation banner after returning from Paystack). Only
  `sent`/`partial`/`overdue` with a balance show the pay panel.
- `src/lib/invoice.js` — **deliberate mirror** of
  `framestudio-dashboard/src/lib/invoiceDoc.js` (balance maths, `effectiveStatus`,
  `computeTotals`, `formatKES`, number formatting). The two repos share no build,
  so the rules are copied; **change both together**. "Overdue" is always derived
  at render time, never read from the row.
- `src/lib/invoiceApi.js` — the only data door. Demo tokens resolve from
  `src/data/invoiceDemo.js`; a real token calls the `get_invoice_by_token`
  Supabase RPC and a missing RPC is treated as "invalid link", not "retry".
  Payments go through the `/api/invoice-pay-*` functions below.
- `src/components/invoice/` — `InvoicePaper` (the document, fixed light palette
  so screen/print/dark mode agree), `InvoiceItemsTable`, `InvoiceTotals`,
  `StatusChip` (dark-page tones).
- `/invoice/demo` renders sample data with a state switcher; it says "Demo" out
  loud so a fixture can never be mistaken for a real invoice.

### Invoice API (`api/`)

Vercel functions. They hold the service role key and the Paystack secret — never
the browser, never the dashboard bundle.

| File | What it does |
|------|--------------|
| `api/_invoice.js` | Shared plumbing (service-role Supabase client, `get_invoice_by_token`, Paystack fetch, CORS, payable rules). Underscore = not a route. |
| `api/invoice-pay-init.js` | `POST { token }` → re-reads the invoice, charges its **current balance** (never trusts a browser-sent amount), returns Paystack `authorization_url`. |
| `api/invoice-pay-verify.js` | `POST { token, reference }` → verifies with Paystack, checks the reference belongs to this invoice, then records the payment. Idempotent. |
| `api/paystack-webhook.js` | `charge.success` handler. Validates the `x-paystack-signature` HMAC over the raw body, records the payment the same idempotent way. This is the durable path — a closed tab can't lose a payment. |
| `api/invoice-send.js` | `POST { invoiceId }` + `Authorization: Bearer <supabase access token>` → emails the invoice via Resend, then flips draft → sent and stamps `sent_at`. Only patches after the email actually left. |

Payment flow: `invoice-pay-init` → Paystack checkout → back to
`/invoice/<token>?reference=…` → `invoice-pay-verify` records it → page shows the
paid invoice. The webhook races the redirect on purpose; the unique index on
`invoice_payments.reference` makes the loser a no-op.

Server env vars (Vercel → Project → Settings → Environment Variables):

| Var | Notes |
|-----|-------|
| `SUPABASE_URL` | Falls back to `VITE_SUPABASE_URL` if unset |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only. Never prefix with `VITE_`. |
| `PAYSTACK_SECRET_KEY` | `sk_test_…` until go-live, then `sk_live_…` |
| `RESEND_API_KEY` | Already set for the contact form |
| `INVOICE_BASE_URL` | Optional, defaults to `https://www.framestudio.co.ke` |
| `INVOICE_FROM` / `INVOICE_REPLY_TO` | Optional sender overrides |

Paystack dashboard → Settings → API Keys & Webhooks → Webhook URL:
`https://www.framestudio.co.ke/api/paystack-webhook`.

### Local API (`scripts/dev-api.mjs`)

`vite dev` does not run `api/`, so `npm run dev:api` mounts the same handlers on
`http://localhost:5200` (Node http, tiny req/res shim, loads `.env`). Point the
app at it with `VITE_INVOICE_API_BASE=http://localhost:5200` in `.env.local`.

Gotchas:

- **`noindex`**: the page sets `<meta name="robots" content="noindex, nofollow">`
  and `vercel.json` also sends `X-Robots-Tag: noindex, nofollow` +
  `Cache-Control: private, no-store` for `/invoice/(.*)`. Invoice URLs are never
  added to `prerender.js` routes or `sitemap.xml`.
- **Print**: `index.css` hides everything marked `data-invoice-chrome`, blanks the
  dark background, drops the canvas max-width and strips the paper's ring/shadow.
  If you add page furniture, mark it `data-invoice-chrome` or it will print.
- **Mobile CTA**: the in-flow pay button is `hidden sm:inline-flex` — below `sm`
  the sticky bottom bar owns the primary action (with safe-area padding).
- **Demo tokens never charge**: `startPayment()` short-circuits `demo*` tokens to
  the honest M-Pesa/WhatsApp fallback. Real invoices go to Paystack.
- **Registering the payments**: `invoice_payments.reference` is unique on purpose
  (a plain, not partial, index so `on conflict (reference)` can infer it). Two
  retries of the same webhook record one payment.
- **Cloudflare on checkout**: `checkout.paystack.com` blocks headless browsers, so
  end-to-end payments are tested with Paystack's `/charge` test card instead of
  the hosted page.

## Contact form (`/api/contact.js`)

The form on `/contact` and the chat handoff both POST here. One request has two
destinations, and neither is allowed to take the other down:

| Destination | What it is | Where |
|---|---|---|
| **Dashboard row** | the record — markable read, annotatable, countable | `contact_messages` via the `submit_enquiry()` RPC, written first |
| **Email** | the notification, so somebody hears now | Resend → `email.framestudio@gmail.com` |

- The request fails (500) only when **both** fail. Otherwise the visitor gets
  `200` with the row id, because telling someone "that did not send" about a
  message that did is worse than a missing notification.
- It writes through `submit_enquiry()`, which is `service_role`-only and
  resolves the workspace itself — the table has **no insert policy**, so a
  browser cannot post rows directly. The landing holds no workspace UUID.
- Same env vars as the invoice API (`SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`)
  — a submission needs no new configuration.
- `package` (the chosen plan) and `services` (an array — a job is often more
  than one thing) are separate fields. The form sends a list; a string with
  commas, which is what the chat handoff posts, is split into one.
- The enquiry is read in the dashboard at `/enquiries`.
- `npm run dev:api` mounts this route, so a local submission writes a real row.

## Site Structure

- `src/App.jsx` — BrowserRouter, Layout wrapper, 12 routes
- `src/components/Layout.jsx` — Nav + Outlet + Footer
- `src/components/Nav.jsx` — Links: Services (dropdown), Portfolio (dropdown: Work / Designs), Products (dropdown: All products / Keel / RovK20), Developers, Blog, Pricing, About, Contact + "Get Started"
- `src/components/Footer.jsx` — 4-column footer with social icons (WhatsApp, Instagram, LinkedIn, Facebook, X/Twitter, YouTube, TikTok, GitHub)
- `src/pages/Home.jsx` — Imports Hero, Services, WhyUs, CTA components

### Nav dropdown (`src/components/Nav.jsx`, `src/components/NavDropdown.jsx`)

`navItems` in `Nav.jsx` is the single source for the nav. A flat
`{ to, label }` is a link; an item with a `children` array opens a panel, and
its first child is the parent page itself.

To add a page: one entry in `navItems`, or one child under Services. Service
children are built from `SERVICE_PAGES` in `src/lib/servicePages.js`, so a new
service page never needs a second edit here. To add one that is planned but not
built, give the child `soon: true` and no `to` — it renders as text with a
**Soon** chip rather than a dead link, so the nav can announce what is coming
without anyone landing on a 404.

A child may carry a `group`. The panel prints one mono label above the first item
of each run, which is how six service links read as two short lists instead of a
menu board.

A child with an `href` instead of a `to` is a product on its own domain (RovK20).
Both the desktop panel and the mobile sheet render it as a real `<a>` opened in a
new tab, with a ↗ and an `sr-only` "(opens in a new tab)", so it reads as leaving
this site rather than as a broken route.

Rules that must survive edits:

- The trigger is a `<button>` with `aria-expanded`/`aria-controls`, not a link.
  Hover *and* click both open it (touch has no hover), `ArrowDown` jumps to the
  first link, `Escape` closes and returns focus to the trigger, and tabbing out
  of the panel closes it. Remove any one and it stops working for keyboard users.
- `soon` children must never become `<Link>`s. The whole point is that the nav
  cannot produce a 404.
- The panel is `bg-paper` even when the nav is transparent over the hero —
  a see-through panel over a dark photo is unreadable.
- The mobile sheet is a **left-aligned accordion**, not a centred cloud of small
  links:
  - A top-level row is `min-h-[56px]` with `text-[26px]`; a child row is
    `min-h-[44px]` with `text-[15px]`. Those are thumb targets first — do not
    shrink them back to `text-sm` chips to fit more on screen.
  - Section rows are `<button aria-expanded aria-controls>` with a rotating
    chevron; the panel is a `grid-rows-[0fr|1fr]` height transition and carries
    `inert` while closed, so collapsed links are not tabbable.
  - Opening the sheet on a page inside a section opens that section
    (`openMenu` in `Nav.jsx`). A `soon` child is a non-tappable row with a
    "Soon" chip, the same as the desktop panel.
  - Every entry keeps the `mobile-link` class so the GSAP stagger still covers
    it, and the whole sheet scrolls with `overflow-y-auto` when a group is open.
- While the sheet is open the bar goes dark (`onDark`) and the chat launcher is
  hidden by `body.menu-open .fs-chat-launcher` in `index.css` — otherwise the
  mascot sits on the sheet's CTA. `Nav` toggles that body class.

## Build & Lint

```bash
npm run dev            # Vite dev server
npm run build          # Production build (Vite/Rolldown)
npm run build:prerender # Build + prerender all routes (Puppeteer)
npm run prerender      # Prerender only (after build)
npm run seo:audit      # Crawl dist/ and report head-tag problems
npm run lint           # ESLint
```

**Routes are lazy.** `App.jsx` imports every page with `lazy(() => import(...))`
inside one `<Suspense>`, so a visitor downloads the page they opened rather than
the whole studio. The entry chunk went from 1,094 kB to 418 kB, with pages
landing in 29–56 kB chunks of their own.

Two things stay eager and must: `Layout` (nav, footer, chat launcher are on every
page) and `SERVICE_PAGES` — the nav dropdown and the route list are built from the
registry, so it is needed before the first render. A lazy registry would mean an
empty menu until a chunk arrived.

This is safe on a prerendered site because Puppeteer waits for the route to
actually render: the page loads with `domcontentloaded`, then the build waits
until a heading or a loading indicator is on screen, waits for the indicator to
clear, and only then captures. The `<h1>` check is what proves it — if a chunk
never lands, nothing ever renders and the build fails instead of shipping a
shell.

**Routes render four at a time.** Each route opens a tab, waits, captures and
closes — and doing that serially spent most of a 39-route build asleep. Four
workers cut 240s to 133s on this machine, and it is what keeps a 500-route build
in minutes rather than an hour. `PRERENDER_CONCURRENCY` overrides it; higher is
not free, because each tab is a real Chrome renderer and the CI box has two
cores. A route that fails is retried once before the build is failed — transient
navigation timeouts have twice failed a local build on pages that render
perfectly.

**Every published row is prerendered, and that is correct.** Journal posts,
portfolio projects and designs are editorial: written, worth their own title, and
they change rarely — exactly what prerendering is for. The cost is linear
(~1.5s per route, 39 routes in 61s), and **`docs/prerender-scaling.md`** records
where that stops being free and what to do about it, in order, starting with
"render only what changed". Read it before optimising the build or adding a
content type that is generated from a table rather than written.

**Capture the reduced-motion state.** The prerender emulates
`prefers-reduced-motion: reduce`, because every page is written to render its
*finished* state under it — no GSAP `fromTo`, no hidden reveals, the ticker
static. That replaced a 1500ms settle, a scroll pass at 80ms per 300px and a
2500ms settle, which existed only to coax animations into finishing so a capture
would not catch a section mid-fade. `scripts/*-shot.mjs` photograph sites the same
way, so the two agree.

If a page ever renders *less* under reduced motion, that is a bug in the page, not
in the prerender — the rule is that reduced motion changes the motion, never the
content.

**Prerendering on Vercel.** The build image has no system Chrome and none of the
shared libraries (`libnspr4.so`) that the browser Puppeteer downloads needs, so
`prerender.js` launches in this order: local Puppeteer → `PUPPETEER_EXECUTABLE_PATH`
or a system binary → **`@sparticuz/chromium`**, a build with those libraries
statically linked. The third is Linux-only and imported lazily, so a Windows or
macOS machine never loads it. `vercel.json` no longer installs Chrome first —
it cannot start, and downloading it only added build time.

If all three fail, the build **fails** (unless `PRERENDER_OPTIONAL=1`). That is
deliberate: a shell-only deploy has no titles, no canonicals and nothing for a
crawler, and once shipped that way for weeks before anyone noticed.

## Dependencies

react 19, react-dom 19, react-router-dom 7, gsap 3, lucide-react, motion (Framer Motion), framestudio-mascot, @supabase/supabase-js

## Key Changes Made (Session July 2026)

### Portfolio Page (`src/pages/Portfolio.jsx`, `src/pages/ProjectDetail.jsx`)
- DB-driven, same architecture as the blog: `portfolio_projects` table in the FrameStudio Supabase project → `src/lib/projects.js` → list + detail pages
- Removed all 9 fake/placeholder projects — only real work is shown
- **Table `portfolio_projects`** (RLS: anon can read `published=true`, authenticated full access):
  - `slug`, `title`, `category` (Websites / Bots / Dashboards), `excerpt`, `date`, `tags[]`
  - `live_url`, `cover_palette`, `published`, `site` (framestudio/all), `sort_order`
  - `screenshots jsonb` — `[{title, caption, url}]` for per-page screenshots
  - `palette jsonb` — `[{name, hex, role}]` colour swatches
  - `fonts jsonb` — `[{name, role, specimen}]` typography specimens
  - `stack jsonb` — tech tags; `story jsonb` — `{type: heading|paragraph, text}` blocks
- Portfolio list cards link to `/portfolio/:slug` (no external links on cards)
- `ProjectDetail.jsx` shows: hero + live-site button, Screens section, "The system" (palette + typography + stack), "The story" blocks, next-project nav
- Seeded project: `keel` (Dashboards)
- `prerender.js` now pulls project slugs too — `/portfolio/<slug>` is prerendered and added to `sitemap.xml`
- Keel thumbnail at `/keel-thumbnail.png`; Keel live at `https://keel.framestudio.co.ke`

### Blog Page (`src/pages/Blog.jsx`)
- Added featured post block: **"We Built Keel — A Multi-Tenant Dashboard for Kenyan Shop Owners"**
  - Full description (2 paragraphs), 5 feature highlights (Inventory, Sales, Reports, Website, Bots) with icons
  - "Visit Keel" button linking to `https://keel.framestudio.co.ke`
- Replaced 6 placeholder "Coming soon" posts with 5 full, detailed articles:
  1. **Why Kenyan SMEs Need WhatsApp Bots** — Auto-reply, order taking, real examples
  2. **Website vs WhatsApp Bot: What Does Your Business Need?** — Comparison guide
  3. **5 Signs Your Business Needs a Dashboard** — Pain points and solutions
  4. **The Cost of Going Digital in Kenya (2026)** — Real price brackets (KES)
  5. **How to Choose a Web Developer in Kenya** — Tips and red flags
- Each article has: icon, category badge, intro paragraph, bulleted highlights, "Book a Consultation" link

### Services Section (`src/components/Services.jsx`)
- "What We Build" section — all 3 service cards now `medium` size (was large for Websites)
- Added 4th bullet to each card: Websites (M-Pesa integration), Bots (Telegram & SMS bots), Dashboards (Multi-shop management)
- Added mesh dot-grid background (SVG pattern with crosshair lines + soft gradient blobs)
- Dark CTA card remains: "Why Stop There?" with mailto link

### Footer (`src/components/Footer.jsx`)
- Updated WhatsApp: `https://wa.me/254793302518`
- Updated Instagram: `https://www.instagram.com/frame.studio12?igsh=ZWdieTk4ZGI4cjll`
- Updated TikTok: `https://vm.tiktok.com/ZS9MrQG9sjXfK-jv0Wd/`
- Updated GitHub: `https://github.com/FrameStudio-cloud`
- Added Blog link under Services column

### Nav (`src/components/Nav.jsx`)
- Added Blog link between Portfolio and Pricing

### WhatsApp Number Updates
- `src/components/Hero.jsx` — WhatsApp button → `wa.me/254793302518`
- `src/components/CTA.jsx` — WhatsApp button → `wa.me/254793302518`
- `src/pages/Contact.jsx` — 2 WhatsApp links → `wa.me/254793302518`

### Keel Desktop App Download Section (`src/components/KeelDownload.jsx`)
- New component added to Portfolio page between project grid and CTA
- Dark section matching site's black-bg style, GSAP scroll-triggered animation
- Left column: "Take Keel Offline" headline, subtitle, 4 feature bullets (native, offline, faster, auto-updates), download buttons (`.exe` + `.msi`), version tag
- Right column: app screenshot from `public/keel-thumbnail.png`
- Installers served from `public/downloads/` — direct links, no GitHub

### Release Infrastructure (`public/releases/`)
- Auto-update endpoint: `https://framestudio.co.ke/releases/latest.json`
- Files hosted: `Keel_1.0.0_x64-setup.exe`, `.sig` (Minisign signature), `latest.json`
- Linkers link directly to `/downloads/Keel_1.0.0_x64-setup.exe` (no GitHub)
- Tauri updater in `src-tauri/tauri.conf.json` points to framestudio.co.ke endpoint
- Signing key: `~/.tauri/keel.key` (password: `keel-updater-key`)
- **New version flow**: `.\release.ps1 -Version "1.0.1" -Notes "Bug fixes"` — builds, signs, updates manifest, bumps version in KeelDownload component
- Script path: `release.ps1` at repo root

### Terms & Privacy Pages
- `src/pages/Terms.jsx` — Full 17-section Terms of Service from legal docx
- `src/pages/Privacy.jsx` — Full 13-section Privacy Policy (Kenya Data Protection Act 2019)
- Replaced "under construction" placeholders on both pages

### SEO & Crawlability
- `public/robots.txt` — allows crawling, names the answer engines, disallows the transactional routes (the Disallows are repeated in every named group, because robots.txt groups are not merged)
- `public/sitemap.xml` — the **fallback only**. The real sitemap is generated into `dist/` by `prerender.js` from the same route list it renders, and `lastmod` is written only where the date is known (blog index + published rows)
- Head tags are React 19 native metadata rendered through `src/components/PageMeta.jsx`; titles and descriptions go through `src/lib/meta.js`, which holds the length budgets. There is no `react-helmet-async` in this repo
- `public/404.html` — served by Vercel with a 404 status for unknown paths; the catch-all rewrite is gone on purpose
- Home page also includes JSON-LD structured data (`WebSite` + `Organization` schemas)
- Prerendering via `prerender.js` (Puppeteer) — generates static HTML for every route at build time via `npm run build:prerender`; a route still showing a loading skeleton after 15s fails the build
- GSAP ScrollTrigger handled by scrolling through the full page height during prerender capture
- Prerender output written to `dist/<route>/index.html` for each route; the root `/` overwrites `dist/index.html`
- `prerender.js` serves files from `dist/` via Node `http` module and renders each route with Puppeteer (`headless: true`, 1440×900 viewport)

### Mobile Nav Redesign & Hero Fix (`src/components/Nav.jsx`, `src/components/Hero.jsx`)
- Hero: Added `pt-16 md:pt-[72px]` so content clears the fixed nav on mobile viewports
- Nav: Replaced basic conditional mobile menu with full-screen overlay
- Overlay: `bg-black/95 backdrop-blur-md`, GSAP open animation (fade in + stagger links), GSAP close (fade out)
- Overlay placed as sibling outside `<nav>` to avoid `backdrop-filter` containing-block bug that trapped `position: fixed` elements
- Hamburger button: `relative z-50` to stay clickable above overlay
- Close animation: `gsap.to()` + `gsap.set()` instead of `timeline.reverse()` to avoid cleanup race condition

## Motion capture

Clips and films are produced by `scripts/design-capture.mjs`. The pipeline is
documented end to end in `docs/motion.md`; the page-side contract is the
`capture-mode` skill. The parts an agent needs before touching either:

- `npm run capture:serve` is the local service the dashboard's Motion tab calls.
  It runs the CLI in a child process and reports NDJSON progress, because a
  capture needs a browser, ffmpeg and minutes - none of which a serverless
  function has. `CAPTURE_TOKEN` (in `.env`) authenticates it; it binds to
  127.0.0.1 and is never part of the build.
- `POST /capture-file` is the manual path: the body is the video, the recipe is
  in the query string. `--input` trims, crops to 16:10 and encodes with the same
  manifest, prune and size guards as a page capture.
- `--scroll` makes a film instead of a section clip. The page must expose
  `__capture.scroll.length` and `seek({ y })`; the skill's
  `references/page-motion.md` has the traps.
- Publishing is not the pipeline's job. It writes `preview` and
  `screenshots[0]` but never sets `published` - that stays a dashboard action,
  guarded by `portfolio:publish`.

## Known Issues
- Blog has no individual post pages — cards are self-contained
- Contact form posts to `/api/contact`, which emails the studio and files the
  enquiry in the dashboard (`contact_messages`, read at `/enquiries`). Local dev
  needs `npm run dev:api` for that endpoint to exist.
- Keel project lives at `C:\Users\Administrator\projects\keel` (separate repo)
- Keel live at `https://keel.framestudio.co.ke`

