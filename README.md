# cleeryy.com

A one-page portfolio of the infrastructure I operate and the security I practise:
eight chapters — cover, statement (in short), lab, services, defense, practice, work, contact — built from
one inventory of dated numbers and bilingual copy, in the kenyzachelin.com design
language (v14): paper and ink, six flash colours, Instrument Sans and EB Garamond
Italic.

Live: <https://cleeryy.com> · Design spec: [`REF-V14.md`](./REF-V14.md) · Voice and facts: [`BRIEF-V11.md`](./BRIEF-V11.md) · Service matrix: [`SERVICES-MATRIX.md`](./SERVICES-MATRIX.md) · Source map: [`ARCHITECTURE.md`](./ARCHITECTURE.md)

## Stack

| Layer | Choice |
| --- | --- |
| Build | Vite 8 + React 19 + TypeScript 7 |
| Motion | GSAP 3 + Lenis, the only smooth-scroll engine |
| Rendering | DOM, CSS, inline SVG, one 2D canvas (`PageFx`) — no three.js, no WebGL, no sound, no new dependencies |
| Copy | Bilingual EN/FR (`{ en, fr }` pairs) |
| Navigation | Eight in-page anchors; no router |

## Design

Paper `#f4f3ee` and ink `#0e0e0e`, plus six flash colours: blue `#0a2fff`, red
`#ff3b14`, yellow `#ffb703`, pink `#ff9bea`, cyan `#00a6e8`, olive `#00bf34`.
Type via Google Fonts: Instrument Sans 500 (everything) and EB Garamond Italic
(accents, names, numbers). Twelve-column grid with 30px margin / 20px gutter on
desktop (20/12 on mobile, single breakpoint at 767px), zero radii, no shadows
except the menu sheet, native cursor only.

## Chapters

| # | Anchor | Content |
| --- | --- | --- |
| 01 | `#cover` | name, claim, availability, four readings derived from the inventory, segment rope to `#lab` |
| 02 | `#statement` | « en clair » / “in short”: the manifesto as one paragraph with word-level reveal |
| 03 | `#lab` | application-path explorer: two hosts, 53 guests, 41 services, eight segments — 7-station pipeline, 10 demo routes, readout |
| 04 | `#services` | 41 services in 7 groups (32 exposed; stopped/legacy rows triaged out) with group filter and rolling counter |
| 05 | `#defense` | CrowdSec (OPNsense, Caddy, VPS), Wazuh SIEM, Warpgate bastion, Authentik SSO and PBS backups on the ink band — 6-layer chain plus four defense blocks |
| 06 | `#practice` | TryHackMe top 2%, eight writeups, events, CPTS in progress |
| 07 | `#work` | four project plates as tabs with ProjectSeal cover swap, plus the 20-repository annex |
| 08 | `#contact` | giant email + copy, links, status lines, 10-row contact fiche (`site.contact.fiche`), back-to-top tail |

There is one route, `/`. Unknown paths fall back to the app shell via nginx; there
are no secondary pages. The menu is a dialog panel, not a route.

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
| `src/content/services.ts` | the 41-service matrix: groups, rows, spotlight, totals |
| `src/content/paths.ts` | Lab application paths: 7 stations, 10 demo routes |
| `src/content/site.ts` | every sentence of the eight chapters; interpolates numbers from `inventory.ts` and `services.ts` |
| `src/ui/copy.ts` | interface micro-copy: chrome labels, buttons, controls |

`site.ts` imports `inventory.ts` and `services.ts`: a count is computed or
interpolated there, never typed in a component. Every string is a `{ en, fr }` pair
consumed through `useLang().pick(...)`; French punctuation spacing is applied once
with `fr()` in `src/lib/typo.ts`. `src/content/inventory.ts` is the live source of
counts; `FACTS.md` is historical.

## Tokens

`src/styles/tokens.css` is the only place a colour, size or curve is written;
components read tokens, never raw hex. Palette (v14): paper `--paper` `#f4f3ee`,
ink `--ink` `#0e0e0e`, flash accents `--blue` `#0a2fff`, `--red` `#ff3b14`,
`--yellow` `#ffb703`, `--pink` `#ff9bea`, `--cyan` `#00a6e8`, `--olive` `#00bf34`.
`src/lib/palette.ts` mirrors the six flash colours for the canvas and SVG and holds
the deterministic chapter/segment/project/group assignments. Easings, durations and
staggers follow `REF-V14.md` §2.1.

## Chrome and motion

The chrome is `SiteLoader` (8 pixels, ≤1 s), a fixed 12-column `Header` (hop
wordmark with a single pink square, chapter cell, Toulouse clock, Menu), `MenuPanel`
(ink sheet, 8 links whose glyphs cycle shape and colour while open, focus trap), the
`PageFx` canvas (pixel trail snapped to a 22px grid + 44-point damped rope with
8 knots) and `ChapterFoot` (copyright, source or `n / 08`). Motion: pixel shutter on
every anchor jump, line/char reveals, text scramble and colour scramble (CSS
Highlight, silent fallback), press scale, rule-links, ProjectSeal cover swap in Work,
fiche physics in Contact. Assets: `public/cv.pdf`, `public/og.jpg` (1200×630).
`prefers-reduced-motion` renders final states: no loader, no Lenis, no
shutter, no trail/rope/scramble.

## Non-negotiables

- One smooth-scroll engine (Lenis); no second RAF loop, no ambient animation.
- `prefers-reduced-motion` renders final states: no loader, no Lenis, no shutter,
  no trail, rope, scramble or rolling digits; filters and toggles are instant.
- No WebGL, no three.js, no sound, no custom cursor, no video, no new dependencies.
- Every displayed number comes from `src/content/inventory.ts` (or `services.ts`
  totals) with its date and source.
- No invented metrics, ranks, certifications or testimonials; partial facts say they are partial.
- Tokens only — no raw hex in components (canvas/SVG read `src/lib/palette.ts`).

## Deploy and CI

The Dockerfile builds with node:22-alpine and serves `dist/` with nginx-unprivileged:1.27
on port **8080** (uid 101); `docker-compose.yml` publishes **7747:8080** and Dokploy
builds the stack. Caddy routes `cleeryy.com` → `obiwan:7747` (`www` → 301) from the
`caddy-config` repo (`sites/public/portfolio.caddy`).

```sh
docker compose up -d --build
curl -I http://127.0.0.1:7747/
```

`.github/workflows/ci.yml` runs on push and pull request to `main`: Node 22, pnpm 9,
`pnpm install --frozen-lockfile`, `pnpm lint`, `pnpm build`, then uploads `dist` as a
workflow artifact (7-day retention). It does not publish or deploy.
