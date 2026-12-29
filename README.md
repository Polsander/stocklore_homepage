# Stocklore Homepage

The marketing site for [stocklore.app](https://stocklore.app) — the entry point to the
Stocklore portal (`portal.stocklore.app`). Static-first Astro 5 on Netlify, light-only, in
the app's own colours: warm paper, warm ink and one indigo. Source Serif 4 headings over Public
Sans, with Rubik only inside pictures of the app. The homepage keeps one centre rule: what the owner says on the
left, what gets done on the right.

> Design & content decisions, SEO strategy, and the validation gates are documented in
> [`docs/REDESIGN_PLAN.md`](./docs/REDESIGN_PLAN.md).

## Stack

- **Astro 5** — static output; every marketing page is prerendered HTML. The one server
  route (`src/pages/api/email.ts`, email capture → Google Sheets) opts out via
  `prerender = false` and deploys as a Netlify function through `@astrojs/netlify`.
- **Tailwind CSS 4** (`@tailwindcss/vite`) — tokens live in `src/styles/global.css` as CSS
  custom properties, bridged into utilities via `@theme inline`.
- **Fonts** — `@fontsource-variable/source-serif-4` (headings), `public-sans` (text), `rubik`
  (pictures of the app only).

## Commands

| Command                | Action                                                                                       |
| ---------------------- | -------------------------------------------------------------------------------------------- |
| `npm install`          | Install dependencies                                                                         |
| `npm run dev`          | Dev server at `localhost:4321`                                                               |
| `npm run build`        | Production build to `dist/`                                                                  |
| `npm run check:site`   | **The merge gate** — device-matrix overflow + axe-core a11y checks against a served build    |
| `npm run og:image`     | Re-render the social card `public/og.png` from a served build (headline = the hero's `<h1>`) |
| `npm run format:write` | Prettier                                                                                     |

### Running the validation gate

```bash
npm run build
(cd dist && python3 -m http.server 8788 &)   # any static server works
CHROMIUM_PATH=/path/to/chromium npm run check:site   # omit CHROMIUM_PATH to use Playwright's own browser
```

The gate (`scripts/site-check.mjs`) walks every page × a 13-device matrix
(iPhone SE → Pro Max, Pixel, Galaxy, tablets, a 320 px reflow floor, landscape) asserting
**zero horizontal overflow**, and runs **axe-core** on a desktop + phone subset asserting
**zero serious/critical violations**. It also guards the **portal hand-off** (below): every
link into `portal.stocklore.app` is one of its signed-out screens (and a "Sign in" / "Get
started" link the right one), every sign-up form is a plain `GET` to `/register` with one
field, `email` — submitted for real against a stub, so a `+` must arrive as `%2B` — and
`/favicon.svg` is a byte-for-byte copy of the portal's mark. Last, it opens the build at the
live address to guard the **visit counter** and the **permission bar** (below).
Set `SCREENSHOT_DIR=…` to also capture review screenshots.

## Content model

| File                   | Drives                                                                                                                |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `src/data/roadmap.ts`  | **What is on today.** The status of everything the site describes; `/roadmap` renders it                              |
| `src/data/features.ts` | `/features`: the whole product, area by area, with no status                                                          |
| `src/data/example.ts`  | The made-up company in the homepage's pictures. Totals are computed, and the build stops if its books do not balance. |
| `src/data/site.ts`     | Site-wide constants (every portal URL — see _The portal hand-off_ — support email, default meta)                      |
| `src/data/visits.ts`   | The words the visit counter sends — see _The visit counter_                                                           |
| `src/data/faq.ts`      | FAQ accordions + `FAQPage` JSON-LD                                                                                    |

**The beta line.** The homepage and `/features` describe the whole product and put no mark on each
feature. `BetaLine.astro` sits under every sign-up box and links to `/roadmap`, which says what is on
and what is being switched on. So everything those pages describe has an entry in `roadmap.ts`, and the
line stays until every entry is `shipped`.

## The portal hand-off

The portal's signed-out screens carry no marketing; the product story lives here, and every
call to action hands the visitor to one of them. The URLs are a fixed contract, derived in
`src/data/site.ts` from `SITE.portalUrl` — no component writes one by hand:

| Constant         | Screen                                                                         |
| ---------------- | ------------------------------------------------------------------------------ |
| `signInUrl`      | `/` — sign-in is the root; there is no `/login`                                |
| `registerUrl`    | `/register` — sign-up step 1, asks for a work email                            |
| `registerUrlFor` | `/register?email=…` — step 2 with the address filled in; empty → `registerUrl` |
| `termsUrl`       | `/terms` — the canonical Terms of Service; linked, never copied here           |
| `privacyUrl`     | `/privacy` — the canonical Privacy Policy; linked, never copied here           |

The email-first sign-up box (`SignupEmailForm.astro`, at the top and the end of the homepage and in the CTA band) is a
native `<form method="get">` to `registerUrl` with one field, `email`, so the browser does
the URL-encoding and it works with JavaScript off. Script must never block or rewrite its
submit; anything that builds the link itself goes through `registerUrlFor`, never string
concatenation. The hand-off is a top-level navigation and nothing more: no portal cookies,
no name or password collected here, and no `?redirect=`. It is not the product-updates list
(`EmailCapture.astro`, which posts to `/api/email`). The one request this site itself makes
to the portal is the visit counter's.

## The visit counter

Each view of a page adds one to a counter at the portal, which the owner's sign-up board reads.
`src/scripts/visit.ts` sends it:

```
POST https://portal.stocklore.app/api/server/visit?page=home&source=search
```

`page` is the word each page passes to `BaseLayout.astro`. `source` is what kind of place the
visitor came from: the browser works it out from the referrer, which itself is never sent. The
words are in `src/data/visits.ts`. The portal refuses one it doesn't know (open_ims
`microservices/ims/shared/schemas/zod/visits.ts`), so a new word is added and deployed there first.

It counts views, not people. No cookie is ever sent. A reload, Back or Forward is not a new view,
and only `https://stocklore.app` counts. A browser that pressed "Allow" adds its id, in the
request's body and never in its address, which servers write down.

### Links to share

A link in an ad, a newsletter or a QR code should say so, because the browser usually can't:

| Where it goes | Link                                     |
| ------------- | ---------------------------------------- |
| An ad         | `https://stocklore.app/?from=ad`         |
| A newsletter  | `https://stocklore.app/?from=newsletter` |
| A QR code     | `https://stocklore.app/?from=qr_code`    |

It works on every page, wins over the referrer, and is counted for everybody. Any other word is
ignored. To add one: the portal first, then `CAMPAIGN_SOURCES` in `src/data/visits.ts`.

## The permission bar

`VisitorBar.astro` asks each visitor once whether we may remember their visits;
`src/scripts/visitor.ts` keeps the answer in one cookie, `stocklore_visitor`, which the portal
shares:

| Answer                 | Cookie                      | What the portal gets                                 |
| ---------------------- | --------------------------- | ---------------------------------------------------- |
| "Allow"                | a random id, for 90 days    | the page and kind of place, with the id              |
| "No thanks"            | the word `no`, 180 days     | the anonymous count; after an "Allow", also "forget" |
| none yet               | none                        | the anonymous count                                  |
| Global Privacy Control | none, or `no` after "Allow" | the anonymous count, and the visitor is never asked  |

A "forget" is asked for until the portal confirms it. Until then the id waits in a second cookie,
`stocklore_forget`, which is this site's own: the page asks again after 5 seconds and then at
growing intervals, and so does every page opened later.

Rules the gate holds: nothing is kept before an answer, the two answers look the same, "Privacy
choices" in the footer opens the bar again, and a "forget" that fails is asked for again. What the
portal does with the id is written in open_ims `docs/architecture/visitor-journeys.md`. The bar's
words, both lifetimes and the Privacy Policy (the portal's) say the same thing: change them together.

## SEO

- URLs are preserved from the previous site; `/blog` 301s to `/roadmap` (`netlify.toml`).
- Per-page titles/descriptions/canonical + OG/Twitter cards via
  `src/components/seo/BaseHead.astro`; JSON-LD (Organization, WebSite, SoftwareApplication,
  FAQPage); `@astrojs/sitemap` + `public/robots.txt`.
- After deploying structural changes: resubmit the sitemap in Search Console and watch
  coverage for 2–4 weeks (rollback = Netlify restore previous deploy).

## Deploying

`netlify.toml` carries the build command, publish dir, the `/blog` redirect, and cache/security
headers — it overrides Netlify UI settings. Before the first deploy of a new site, set the
`GOOGLE_SERVICE_ACCOUNT_JSON` env var (email capture) and smoke-test `POST /api/email`.
