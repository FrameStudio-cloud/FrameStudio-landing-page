# Catalogue rendering — where a product page's HTML comes from

> Read this before adding a product type to the site. **Nothing here is built.**
> Last updated: 2026-11-29.

The site prerenders every route at build time. That is right for editorial pages
and wrong for a catalogue, and the difference is worth writing down before someone
adds 500 products to a table and wonders why deploys take an hour.

---

## 1. The problem, in numbers

Measured on the build machine, after the parallel and reduced-motion work in
`prerender.js`:

| | |
|---|---|
Routes today | 39 (15 static, 6 service pages, 18 dashboard rows) |
Build time | **61s**, four workers at once |
Cost per route | ~1.5s of real Chrome work |
500 routes | **~13 minutes** |
1,000 routes | ~26 minutes |

Every one of those routes is opened in a browser, captured, and written as
`dist/<route>/index.html`. The work scales linearly with published content, and it
happens on **every deploy** — including a deploy that only fixed a typo on the
homepage.

Prerendering is the right answer for a page that is written by a person: a service
page, a journal post, a case study. It is the wrong answer for a page generated
from a row that changes when a price changes, because the build then repaints the
whole brochure to update one price.

---

## 2. Decision

**Product pages are rendered on demand, never prerendered.**

One template at `/shop/:slug`, one server-side render per product, cached after
first request. Build time stays flat at any SKU count, and a price change is a
database write rather than a deploy.

The prerender list becomes **editorial only** — an allowlist by content type, not
"every published row".

---

## 3. Why not the alternatives

| Option | Verdict |
|---|---|
|---|---|
| Prerender every product | Works to ~100, then deploys take longer every time the catalogue grows. A shop's build time should not be a function of its inventory |
| Incremental/ISR | The right model, but this is a Vite SPA. It means adopting a framework with incremental rendering — a migration, not a setting. Revisit if the site moves |
| Prerender the first N, client-render the rest | Cheapest, and the tail of the catalogue gets no HTML. For a shop, the tail is where the long-tail search traffic lives. No |
| Don't build a catalogue here | Legitimate. Keel already sells this. If the answer is "link to Keel", this document does not apply |

---

## 4. What has to exist before the first product row

Two small pieces, deliberately not written yet because they are speculative until
a product exists:

1. **Prerender allowlist by type.** `prerender.js` should decide what is a page and
   what is data, so publishing a product can never add minutes to a deploy. Today
   it renders whatever the dashboard returns published.
2. **Sitemap from the database, not from rendered routes.** The sitemap must list
   500 products while rendering none of them. That is its own cheap query, and it
   should stop depending on `allRoutes` the moment products exist.

Both are small. Neither is worth writing before there is a product to render.

---

## 5. When to revisit this

- The first product row lands in the dashboard.
- Or: published rows pass ~50 and the build time starts being noticed.
- Or: the site moves off Vite (which reopens option 2 above).

---

## 6. What this decision does not change

- **Blog posts, portfolio projects and designs stay prerendered.** They are
  editorial: written, edited, worth a unique `<title>`, and few enough to render.
- **Service pages stay prerendered.** Six pages that own the studio's search terms.
- **`npm run seo:audit` stays page-based.** It audits what was rendered, which is
  exactly the set that needs auditing. Product pages would need their own check at
  request time.
- **The sitemap stays generated.** Only its input changes.
