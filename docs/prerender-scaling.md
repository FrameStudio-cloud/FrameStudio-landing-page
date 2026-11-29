# Prerender scaling — how build time grows with published content

> Read before worrying about build times, or before adding a new content type.
> Last updated: 2026-11-29.

Every published blog post, portfolio project and design gets its own
`dist/<route>/index.html`, rendered in a real browser at build time. That is
deliberate: they are editorial pages, they need to be crawled, and they change
rarely. This note records what that costs and at what point it is worth doing
something about it.

---

## 1. What is rendered, and why

| Route | Why it is prerendered |
|---|---|
Marketing pages (15) | Written by hand, few, never a scaling question |
Service pages (6) | The studio's search terms. Six pages, each its own `<title>` |
Journal posts | Long-form content that only earns traffic if a crawler can read it |
Portfolio projects | Case studies. The work is the sales pitch, and it needs HTML |
Designs | A single shipped section, shown as its own page |

All of it is **editorial**: a person wrote it, it has a title and a description,
and it changes when someone decides to change it. That is the test for
prerendering. Content that fails the test — a catalogue generated from a table,
where one price edit rewrites a thousand pages — is a different problem and would
be rendered on demand.

---

## 2. The measured cost

From `npm run build:prerender` on this machine, after the parallel-render and
reduced-motion work:

| | |
|---|---|
Routes today | 39 (21 static + 18 content rows) |
Total render time | **61s**, four workers |
Per route | ~1.5s |

Projected, holding the per-route cost constant:

| Published content rows | Routes | Render time |
|---|---|---|
100 | ~120 | ~3 minutes |
300 | ~320 | ~8 minutes |
500 | ~520 | ~13 minutes |

For context: the same build took **240s** before the two optimisations, so the
current number already has 4× of headroom built in. The projection is also
pessimistic — most content rows are lighter than the service pages that dominate
today's 39.

---

## 3. Is 13 minutes a problem at 500?

Not by itself. It is a deploy cost, paid when you deploy, not a visitor cost. It
matters when it starts costing attention: waiting on a typo fix, or a deploy that
times out on a CI runner.

The realistic ceiling first: a studio will not have 500 portfolio projects. The
count that actually grows is journal posts, and 500 of those is a decade of
publishing two a week. The honest position is that this is a *watch* item, not a
*build for it now* item.

---

## 4. If it does become painful, in this order

1. **Render only what changed.** Compare each row's `updated_at` against a
   manifest written by the last build; skip the unchanged. This is the real fix
   and it is local to `prerender.js` — no architecture change. Publishing one post
   then costs one render, not five hundred.
2. **Split content deploys from code deploys.** Content already comes from the
   dashboard, so a content-only deploy could skip the pages nothing touched. Same
   idea as (1), coarser.
3. **Raise concurrency.** `PRERENDER_CONCURRENCY` is an env var. Four is tuned for
   a 2-core CI box; a bigger runner can take six or eight. Diminishing, because
   the work is CPU-bound, not IO.
4. **Only then, reconsider the architecture** — on-demand rendering or a framework
   with incremental rendering. Expensive, and wrong for editorial pages that want
   static HTML.

Do them in that order. Only (4) is a migration, and none of it is needed at 39
routes.

---

## 5. What would make this urgent

- Publishing a new post starts taking minutes you notice.
- A deploy times out on the Vercel build limit.
- A content type arrives that is generated from a table rather than written —
  that is the catalogue case, and it should be rendered on demand from the first
  row, not prerendered at all.

Until one of those is true, prerender everything and spend the effort on the fonts.
