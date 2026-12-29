# Stocklore Homepage

The marketing site for [stocklore.app](https://stocklore.app) — the entry point to the
Stocklore portal (`portal.stocklore.app`). Static-first Astro 5 on Netlify, on a **standalone
pastel/cream palette** (the periwinkle brand family lifted into summate.io-style pastels —
deliberately divergent from the app's tokens), Rubik + Bricolage Grotesque, **light-only**.
Pastel fills always pair with WCAG-AA-verified ink tokens (see `src/styles/global.css`).

> Design & content decisions, SEO strategy, and the validation gates are documented in
> [`docs/REDESIGN_PLAN.md`](./docs/REDESIGN_PLAN.md).

## Stack

- **Astro 5** — static output; every marketing page is prerendered HTML. The one server
  route (`src/pages/api/email.ts`, email capture → Google Sheets) opts out via
  `prerender = false` and deploys as a Netlify function through `@astrojs/netlify`.
- **Tailwind CSS 4** (`@tailwindcss/vite`) — tokens live in `src/styles/global.css` as CSS
  custom properties (mirrored 1:1 from the app), bridged into utilities via `@theme inline`.
- **Fonts** — `@fontsource-variable/rubik` (body) + `@fontsource-variable/bricolage-grotesque`
  (headings), matching the app.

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
live address to guard the **visit counter** (below).
Set `SCREENSHOT_DIR=…` to also capture review screenshots.

## Content model

| File                   | Drives                                                                                                                                                                                                             |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/data/site.ts`     | Site-wide constants (every portal URL — see _The portal hand-off_ — support email, default meta)                                                                                                                   |
| `src/data/roadmap.ts`  | The **building-in-the-open** roadmap — landing teaser + `/roadmap`. Shipping a feature = add/flip one entry and push; statuses are `shipped` / `in-progress` / `planned` / `vision` and render with honest badges. |
| `src/data/features.ts` | `/features` page — every item badged `live` / `in-progress` / `planned`                                                                                                                                            |
| `src/data/visits.ts`   | The words the visit counter sends — see _The visit counter_                                                                                                                                                        |
| `src/data/faq.ts`      | FAQ accordions + `FAQPage` JSON-LD                                                                                                                                                                                 |

**Honesty rule:** `shipped`/`live` means in production today. Everything else keeps its badge —
never present unshipped features (including AI) as live.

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

The email-first sign-up box (`SignupEmailForm.astro`, in the hero and the CTA band) is a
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

It counts views, not people: no cookie is sent or set, and nothing is kept in the browser. A
reload, Back or Forward is not a new view, and only `https://stocklore.app` counts.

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
