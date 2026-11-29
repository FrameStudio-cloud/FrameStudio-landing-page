# Pricing — where the numbers live, and how to read them

> Read this before touching anything with a figure on it.
> Last updated: 2026-11-29.

The price list is **not in this repo**. It lives in the FrameStudio dashboard
(project `sjhwllnhuozxeplpygnc`) and this site reads it at runtime. There is no
array of plans here to edit — changing a figure in this repo changes nothing a
customer sees.

---

## 1. The 30-second version

```js
import { loadPricing } from '../lib/pricingApi'

const { status, categories, publishedAt } = await loadPricing()
// status: 'ok' | 'empty' | 'unavailable' | 'error'
```

`loadPricing()` is the only door, and `src/lib/pricingApi.js` is the only file
allowed to open it. Under the hood:

```js
supabase.rpc('get_public_pricing')     // no arguments
```

with `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY`, in a client created with
`persistSession: false`. No table access — `anon` has no grant on `pricing_items`
at all, which is deliberate.

If the FrameStudio MCP server is connected, skip the code entirely:

| Tool | Gives you |
|---|---|
| `framestudio_get_published_pricing` | exactly what the site shows right now |
| `framestudio_list_pricing` | the working list, with live / needs-publish / draft per card |
| `framestudio_publish_pricing` | ships the working list to the site |

---

## 2. What comes back

```json
{
  "version": 1,
  "currency": "KES",
  "published_at": "2026-11-29T08:23:35.299468+00:00",
  "categories": [
    {
      "name": "Websites",
      "items": [
        {
          "name": "Business",
          "summary": "For businesses ready to automate and improve their online operations.",
          "price_mode": "fixed",
          "currency": "KES",
          "amount": 55000,
          "amount_max": null,
          "period": "project",
          "price_note": "",
          "price_label": "KSh 55,000",
          "period_label": "per project",
          "features": ["Up to 10 agreed pages", "..."],
          "badge": "Most popular",
          "cta_label": "Get started",
          "featured": true
        }
      ]
    }
  ]
}
```

Categories arrive in published order; items arrive in the order the owner
arranged them. Group and render — do not sort.

---

## 3. The four traps

**Print `price_label`; never format money here.** The database already decided
whether the string reads `KSh 7,000`, `From KSh 10,000`,
`KSh 25,000 – 60,000` or `Let's talk`. A `formatKES` call on `amount` will get
one of those four wrong, because `amount` alone cannot say which mode it is.

**`null` from the RPC means nothing has been published yet.** That is a
different fact from "we sell nothing", and `/pricing` renders a conversation
prompt rather than an empty grid. Do not treat it as an error.

**There is no `internal_note`.** The owner writes a private "why this number"
note on every card — the market band, the hours it took, what to say when
somebody asks for a discount. It is absent from the payload by construction, not
filtered by the page. A column you expect and do not find is not a bug.

**Categories are free text, not an enum.** A new line of work ("AI products") is
a row in the dashboard, not a deploy. One category renders as the plain grid it
always was; a heading appears only once there are two.

---

## 4. Editing and publishing are two different acts

In the dashboard: **Finance → Pricing**.

- Every save updates the *working list* and nothing else. Nothing is live.
- **Publish** writes a snapshot. The site reads the newest snapshot, never the
  table — so a corrected figure cannot reach a customer mid-edit, and publishing
  cannot pick up a half-written card.
- A card with **In the price list** unticked is a draft: kept in the working
  list, left out of every publish, whatever else gets published.
- Each card shows **Live**, **Needs publish** or **Draft**, derived from
  timestamps rather than stored.

So: "the price is wrong on the site" has two possible answers — the card was
never published, or it was published and this deploy predates it. Check
`framestudio_get_published_pricing` before assuming the page is at fault.

---

## 5. Any figure printed anywhere else is a copy

The dashboard is the source of truth. These places repeat its numbers and drift
silently when it changes:

| Where | What it repeats |
|---|---|
| `src/lib/servicePages.js` | `price` per service page — e.g. "From KSh 15,000" on `/services/websites` |
| `src/pages/Contact.jsx` | `PLAN_OPTIONS` — labels and figures in the plan picker |
| `src/pages/Pricing.jsx` | the FAQ line about maintenance, and nothing else (the cards are live) |
| `/pricing` meta description | deliberately figure-free — keep it that way |

If a figure here disagrees with the dashboard, **the dashboard is right** and the
copy is stale. The meta description is the one exception on purpose: a hardcoded
"websites from KSh 15,000" goes stale the first time a price changes, and two of
the three figures it used to promise were never in the list at all.

---

## 6. Checklist: someone asks you to change a price

1. Is the MCP connected? `framestudio_update_pricing_item` with
   `{ item: "Business", amount: 55000 }`. If not, change it in the dashboard UI.
2. Publish: `framestudio_publish_pricing`, or the Publish button.
3. Confirm: `framestudio_get_published_pricing` — the new figure should be there.
4. Grep this repo for the old figure and update the copies in section 5.
5. Do not "fix" it in code. There is no list in this repo to fix.

---

## 7. Where the schema lives

`framestudio-dashboard/supabase/migrations/20261206_pricing.sql` —
`pricing_items`, `pricing_publications`, `publish_pricing()` and
`get_public_pricing()`. The dashboard's own `AGENTS.md` has the capability
model (`pricing:view` / `write` / `delete` / `publish`) and the reasoning behind
the two tables.
