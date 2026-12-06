# FrameStudio — landing site

`framestudio.co.ke`. React 19 + Vite + Tailwind + GSAP, prerendered to real HTML
at build time so crawlers and link previews see the page, not a shell.

## Where to start

| File | What it is |
|---|---|
| **`AGENTS.md`** | The rules. Design system, routes, component map, and the traps that have already cost time. Read it before editing. |
| **`docs/pricing.md`** | The price list is **not in this repo**. How to fetch it, what comes back, and what to do when a figure changes. |
| **`docs/motion.md`** | How a design or project gets a clip or a film: the `preview` shape, the three capture paths, publishing and pruning, and the display components. |
| `docs/strategy.md` | Market research and positioning. |
| `prerender.js` | Puppeteer pass that writes real `<title>`/`<meta>` per route and the sitemap. A build that skips it ships shells. |

## Commands

```sh
npm run dev              # dev server
npm run build:prerender  # the real build — must log N/N routes written
npm run lint
npm run og               # rebuilds public/og-image.png
npm run designs:capture  # re-render design stills and clips (see docs/motion.md)
npm run capture:serve    # local service the dashboard's Motion tab calls
```

`build:prerender` is what deploys. It fails on purpose when the prerender cannot
launch a browser, because a shell with no head tags is worse than a failed build.

## The one thing that surprises people

Prices are edited in the FrameStudio dashboard, not here. `/pricing` calls
`get_public_pricing()` and renders the newest **published** snapshot, so there is
no plan array in this repo to change — see `docs/pricing.md`.
