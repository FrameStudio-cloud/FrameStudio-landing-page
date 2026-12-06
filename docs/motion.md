# Motion

How a design or project gets a clip, where it lives, and how it is shown.

The **page-side** contract - what a page has to expose so it can be recorded - is
a separate document: the `capture-mode` skill in `framestudio-skills`. This one
is about the pipeline and the site.

---

## What a row can hold

`portfolio_projects.preview` is nullable. `null` means "still", and everything
below is inert: no player, no request, no layout change.

```json
{
  "mode": "loop | once | film",
  "seconds": 4,
  "fps": 24,
  "width": 1440,
  "height": 900,
  "keys": {
    "still": "designs/melius-hero/0d3566d0-still.webp",
    "thumb": "designs/melius-hero/0d3566d0-thumb.mp4",
    "hero":  "designs/melius-hero/0d3566d0-hero.mp4"
  },
  "film": {
    "keys": {
      "hero":   "designs/jikoni-254/ff14335a-film-hero.mp4",
      "thumb":  "designs/jikoni-254/ff14335a-film-thumb.mp4",
      "poster": "designs/jikoni-254/ff14335a-film-poster.webp"
    },
    "seconds": 12,
    "posterAt": 0.3
  },
  "capture": {
    "source": "page | upload",
    "url": "https://...",
    "selector": "#pricing",
    "scroll": false,
    "hold": 0.6,
    "seconds": 12,
    "fps": 24,
    "loop": true
  }
}
```

- **`keys`** is the card clip. `thumb` (800w) is what the wall loads, `hero`
  (1440w) is the detail page, `still` is frame 0 - which is also the poster, so
  the handoff from image to video is invisible.
- **`film`** is optional and detail-page only: a scroll-through of the whole
  page, played once. A row can have a film and no card clip; it can have a card
  clip and no film; it can have neither.
- **`capture`** is the recipe. The dashboard pre-fills its fields from it, so a
  re-capture is a replay rather than a re-entry.

### Keys, not URLs

Rows store **paths**. `mediaUrl()` in `src/lib/designs.js` resolves them against
`VITE_MEDIA_BASE`, which is the public `portfolio` bucket today:

```
VITE_MEDIA_BASE unset + Supabase configured  -> .../storage/v1/object/public/portfolio
VITE_MEDIA_BASE set                          -> whatever CDN is in front
neither                                      -> '' (served from public/)
```

That single indirection is why moving to R2 later is a copy plus one env var,
not a migration across every row.

---

## Three capture paths

All three produce the same manifest, the same prune, the same size guards. The
site cannot tell which door a clip came through.

| Path | For | Command |
|---|---|---|
| **Section** | one section of a page that exposes `seek` | `--url … --slug … [--selector …]` |
| **Film** | a whole page, scrolled | `--url … --slug … --scroll --seconds 12` |
| **Upload** | anything with no seekable page (client site, AE render, Lottie) | `--input file.mp4 --slug …` |

```bash
npm run designs:capture -- melius-hero                                     # entry in DESIGNS
node scripts/design-capture.mjs --url http://localhost:5202/ --slug jikoni-254 \
  --scroll --seconds 12 --fps 24 --hold 0.6 --upload
node scripts/design-capture.mjs --input ./hero.mov --slug client-hero --seconds 3 --crop top
```

Add `--upload` to publish. Without it the files land in `public/designs/<slug>/`
and nothing is written to the database.

---

## The pipeline

```
frames  ->  crossfade (if needed)  ->  encode  ->  hash  ->  manifest  ->  publish  ->  prune
```

1. **Frames.** Every frame is a pure function of a number: `seek(i / fps)` for a
   section, `seek({ y })` for a film, an ffmpeg extract for an upload. No
   recording, so no dropped frames, no jitter, and the same inputs give the same
   clip. It also means frames are independent, which is why they are split
   across browser processes.
2. **Crossfade.** A design with no short period cannot loop without a seam, so
   the encoder captures past the loop point and blends the surplus into the
   head. `period` under 6s loops exactly; anything else crossfades.
3. **Encode.** H.264 High, `yuv420p`, CRF 30 (thumb) / 25 (hero), `+faststart`,
   no audio. Nothing is upscaled: an upload narrower than 1440 gets a hero at
   its own width.
4. **Hash.** Sampled frames plus the settings, not the encoded bytes (x264 is
   not byte-deterministic across thread schedules, and hashing the output would
   orphan the previous object every run).
5. **Publish.** Upload with `cache-control: immutable`, PATCH the row, then
   prune. Prune runs *after* the row is pointed at the new keys, so a failure
   leaves the old set intact and still referenced.
6. **Prune.** Deletes stale objects under `designs/<slug>/` only, never the
   current keys.

### Publishing is not the pipeline's call

`portfolio:publish` is a team capability. The capture writes `preview` and
`screenshots[0]`; it never sets `published`. That stays a human action in the
dashboard, which is also why a captured clip can sit on a draft row.

### Screenshots

- a **card-clip** capture replaces `screenshots[0]` with the still, so the
  og:image, the detail page's first screen and the poster are one picture.
- a **film-only** capture leaves screenshots alone - the card image on a project
  row is curated, not generated.

---

## Display

- **`PreviewClip`** - the card. Poster paints immediately (`zero` requests), the
  clip has `preload="none"` and only downloads on hover/focus. One clip at a
  time, because iOS and Android cap concurrent decoders; a grid of autoplaying
  tiles goes black. Nothing plays under `prefers-reduced-motion`.
- **`ScrollFilm`** - the detail page. Plays when in view, pauses when it is not,
  and carries a pause/replay button plus a progress line. WCAG 2.2.2 applies to
  any self-starting motion over five seconds, so the control is always visible.
  Phones get the 800w cut.
- **`isMotion`** - the `/portfolio/motion` rule: the `motion` facet tag **and** a
  card clip. The tag is the curation; the clip is the fact. A film alone does not
  make a card that moves, so it does not qualify.

---

## The dashboard and the service

The Motion tab in the portfolio editor has a **Section clip / Scroll film**
switch, pre-fills from `capture`, shows per-frame progress and writes the
returned manifest onto the row.

The work happens in `scripts/capture-service.mjs`, because a capture needs a
real browser, ffmpeg and minutes - none of which a serverless function has.

```bash
npm run capture:serve     # http://127.0.0.1:8787, CAPTURE_TOKEN from .env
```

| Endpoint | Purpose |
|---|---|
| `POST /capture` | `{ slug, url, selector?, scroll?, seconds?, fps?, fade?, hold?, loop?, upload? }` |
| `POST /capture-file` | raw video body; recipe in the query string |
| `GET /jobs/:id` | status, `progress { done, total }`, manifest when done |
| `GET /health` | liveness, no token |

One job at a time (captures are CPU-bound), jobs live in memory, and the token
is required - the service writes to storage with the service role.

---

## Costs, measured

| Artefact | Frames | Capture | 1440w | 800w |
|---|---|---|---|---|
| section clip, 4s @ 24fps | 96 | ~70s | 0.65 MB | 0.11 MB |
| film, 12s @ 24fps | 288 | ~3 min | 2.5 MB | 0.9 MB |
| film, 25s @ 24fps | 600 | ~7 min | ~5 MB | ~1.8 MB |

Capture time is per design and roughly linear in frames; the encode is a small
fraction of it. A film is a detail-page artefact - it is never a tile.

---

## Storage

`STORAGE_BUDGET_BYTES` (default 1 GB) is the line at which the sidebar meter
says to move to R2. It is a budget you choose, not the plan's quota.

When it does trigger: copy `portfolio/designs/**` to R2 with the same keys, set
`VITE_MEDIA_BASE`, delete the Supabase objects. No row edits.
