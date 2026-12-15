# cleeryy.com

A one-page portfolio of the infrastructure I operate and the security I practise:
eight chapters — cover, statement (in short), lab, services, defense, practice, work, contact —
built from one inventory of dated numbers and bilingual copy, plus two legal pages
(`/mentions-legales`, `/confidentialite`), in the kenyzachelin.com design language
(v14 base, evolved through v22): paper and ink, six flash colours, self-hosted
Instrument Sans and EB Garamond Italic.

Live: <https://cleeryy.com> · Design spec: [`REF-V14.md`](./REF-V14.md) · Later references: [`MONUMENT-REF.md`](./MONUMENT-REF.md), [`PREMOTIO-REF.md`](./PREMOTIO-REF.md) · Voice and facts: [`BRIEF-V11.md`](./BRIEF-V11.md) · Service matrix: [`SERVICES-MATRIX.md`](./SERVICES-MATRIX.md) · Source map: [`ARCHITECTURE.md`](./ARCHITECTURE.md)

## Stack

| Layer | Choice |
| --- | --- |
| Build | Vite 8 + React 19 + TypeScript 7 |
| Motion | GSAP 3 + Lenis, the only smooth-scroll engine |
| Rendering | DOM, CSS, inline SVG, one 2D canvas (`PageFx`) — no three.js, no WebGL, no sound, no new dependencies |
| Copy | Bilingual EN/FR (`{ en, fr }` pairs) |
| Navigation | Eight in-page anchors on `/`, plus two direct legal routes (`/mentions-legales`, `/confidentialite`) resolved from `window.location.pathname`; no router |

## Design

Paper `#f4f3ee` and ink `#0e0e0e`, plus six flash colours: blue `#0a2fff`, red
`#ff3b14`, yellow `#ffb703`, pink `#ff9bea`, cyan `#00a6e8`, olive `#00bf34`.
Type is self-hosted: `public/fonts/` holds `fonts.css` and four woff2 files
(Instrument Sans 400–700, EB Garamond Italic 400–600; latin + latin-ext), with
the two latin files preloaded in `index.html`; no request leaves for Google
Fonts. Twelve-column grid with 30px margin / 20px gutter on desktop (20/12 on
mobile, single breakpoint at 767px), zero radii, no shadows except the menu
sheet. Custom cursor on fine pointers only; reduced motion and coarse pointers
keep the native cursor (see Chrome and motion).

## Chapters

| # | Anchor | Content |
| --- | --- | --- |
| 01 | `#cover` | name (large, two lines), availability (ask + rhythm), `en clair ↓` CTA, giant claim H1; right half deliberately empty; no readings strip or date |
| 02 | `#statement` | « en clair » / “in short”: the manifesto as one paragraph, scroll-scrubbed word reveal in a 260vh sticky runway (220/200vh tablet/mobile), eight scrapbook cut-out stickers, tone chips |
| 03 | `#lab` | application-path explorer: 7-station pipeline, 10 demo routes, icon + readout text swap in an aria-live region, hosts line and four readings below (no live map) |
| 04 | `#services` | 41 services in 7 groups (32 exposed), filter chips (all + groups), hover/focus preview line and cursor card with mono service icons (5 monogram fallbacks), rolling counter |
| 05 | `#defense` | ink band: lead, 6-layer defense chain (hover/focus/tap note) plus four blocks — CrowdSec, Wazuh, access, backups |
| 06 | `#practice` | TryHackMe top 2%, eight writeups, THCon 2025, CPTS in progress |
| 07 | `#work` | premotio-style sticky library list (desktop/tablet) with bold arrow and dynamic ruler, four inline-SVG `ProjectPoster` posters (330×420), 20-repository annex; mobile snap deck |
| 08 | `#contact` | ink band: giant email + copy, links, status lines, 10-row `fiche contact` printing line-by-line on scroll (clip-path sweep + row/leader/tail timeline) with tilt physics, back-to-top tail |

## Routes

`/` renders the Home sheet. `/mentions-legales` and `/confidentialite` render the
two legal pages from `src/pages/legal/Legal.tsx` (calmer shell: wordmark to `/`,
Toulouse clock, `LangSwitch`, shared `Cursor`; no loader, menu or PageFx). Each
legal page sets its own document title and canonical; the FR/EN legal copy lives
in `src/content/legal.ts`, and every chapter footer links to both pages via
`src/ui/LegalLinks.tsx`. Trailing slashes are tolerated; every other path renders
Home (nginx SPA fallback). The menu is a dialog panel, not a route.
`public/sitemap.xml` lists the three URLs (`/`, `/mentions-legales`,
`/confidentialite`).

## Develop

```sh
pnpm install
pnpm dev        # http://localhost:5173
pnpm typecheck  # tsc -b --noEmit
pnpm lint       # oxlint
pnpm build      # tsc -b && vite build → dist/
pnpm preview    # serve dist/
```

## Where content lives

| File | Holds |
| --- | --- |
| `src/content/inventory.ts` | every number on the sheet, written once; each block carries `asOf` and `source` |
| `src/content/services.ts` | the 41-service matrix: groups, rows, spotlight, totals, icon paths |
| `src/content/paths.ts` | Lab application paths: 7 stations, 10 demo routes |
| `src/content/site.ts` | every sentence of the eight chapters; interpolates numbers from `inventory.ts` and `services.ts` |
| `src/content/legal.ts` | the two legal documents (mentions légales, politique de confidentialité): FR authoritative + EN, labels, paths, cross-links |
| `src/ui/copy.ts` | interface micro-copy: chrome labels, buttons, controls |

`site.ts` imports `inventory.ts` and `services.ts`: a count is computed or
interpolated there, never typed in a component. Every string is a `{ en, fr }` pair
consumed through `useLang().pick(...)`; French punctuation spacing is applied once
with `fr()` in `src/lib/typo.ts`. `src/content/inventory.ts` is the live source of
counts; `FACTS.md` is historical.

## Tokens

`src/styles/tokens.css` is the only place a colour, size or curve is written;
components read tokens, never raw hex. Palette: paper `--paper` `#f4f3ee`,
ink `--ink` `#0e0e0e`, flash accents `--blue` `#0a2fff`, `--red` `#ff3b14`,
`--yellow` `#ffb703`, `--pink` `#ff9bea`, `--cyan` `#00a6e8`, `--olive` `#00bf34`.
`src/lib/palette.ts` mirrors the six flash colours for the canvas and SVG and holds
the deterministic chapter/segment/project/group assignments. Easings, durations and
staggers follow `REF-V14.md` §2.1. The Statement sticker kit keeps its fixed
scrapbook inks as named constants in `src/ui/Stickers.tsx`.

## Chrome and motion

Home chrome: `SiteLoader` (8 pixels, ≤1.4 s failsafe, clip-path page birth), fixed
12-column `Header` (pink square + hop wordmark, chapter cell, Toulouse clock,
Menu), `MenuPanel` (ink sheet, 8 links whose glyphs cycle shape and colour while
open, focus trap), `PageFx` canvas (pointer pixel trail snapped to a 22px grid;
the cover rope was removed in v15.1), `Cursor` (18px ink dot at 35% that springs
to the exact box of the hovered target at 12%, tone-aware over ink surfaces, fine
pointers only, off under reduced motion) and `ChapterFoot` (©, legal links,
`nn / 08`; no source caption — `SourceLine` was deleted). `StatusStamp` is the
maroon-accent paper stamp used on the contact fiche. Legal pages reuse the clock,
`LangSwitch`, `RuleLink`, `LegalLinks` and `Cursor` in a minimal shell.

Motion: pixel shutter on every anchor jump, line/char reveals, text scramble and
colour scramble (CSS Highlight, silent fallback), statement scroll-scrub, press
scale, rule-links, lab readout swaps, `ProjectPoster` cover swap in Work, contact
fiche receipt print and tilt/pointer physics. Assets: `public/cv.pdf`,
`public/og.jpg` (1200×630), `public/icons/*.svg` (36 mono service icons from
selfh.st; 5 services fall back to a monogram), `public/fonts/` (4 woff2 +
`fonts.css`), `public/favicon.svg`, `public/robots.txt`, `public/sitemap.xml`.
`prefers-reduced-motion` renders final states: no loader, no Lenis, no shutter,
no trail, no cursor morph, no scramble or rolling digits; statement, stickers,
fiche print and filters are final and instant.

## Non-negotiables

- One smooth-scroll engine (Lenis); no second RAF loop, no ambient animation.
- `prefers-reduced-motion` renders final states: no loader, no Lenis, no shutter,
  no trail, no cursor morph, no scramble or rolling digits; statement, stickers,
  fiche print and filters are final and instant.
- No WebGL, no three.js, no sound, no video, no new dependencies. The custom
  cursor is limited to fine pointers and disabled under reduced motion.
- Every displayed number comes from `src/content/inventory.ts` (or `services.ts`
  totals) with its date and source.
- No invented metrics, ranks, certifications or testimonials; partial facts say they are partial.
- Tokens only — no raw hex in components (canvas/SVG read `src/lib/palette.ts`;
  the Statement sticker kit's scrapbook inks are named constants in `Stickers.tsx`).

## Deploy and CI

The Dockerfile builds with node:22-alpine and serves `dist/` with nginx-unprivileged:1.27
on port **8080** (uid 101); `docker-compose.yml` publishes **7747:8080** and Dokploy
builds the stack. Caddy routes `cleeryy.com` → `obiwan:7747` (`www` → 301) from the
`caddy-config` repo (`sites/public/portfolio.caddy`). `nginx.conf` keeps the
security headers, immutable `/assets` cache, `no-cache` index and SPA fallback.

```sh
docker compose up -d --build
curl -I http://127.0.0.1:7747/
```

`.github/workflows/ci.yml` runs on push and pull request to `main`: Node 22, pnpm 9,
`pnpm install --frozen-lockfile`, `pnpm lint`, `pnpm build`, then uploads `dist` as a
workflow artifact (7-day retention). It does not publish or deploy.
