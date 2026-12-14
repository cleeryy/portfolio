# cleeryy.com

A one-page dossier of the infrastructure I operate and the security I practise:
five chapters — cover, network, security, work, contact — built from a single
inventory of dated numbers and bilingual copy.

Live: <https://cleeryy.com> · Visual language: [`MONUMENT-REF.md`](./MONUMENT-REF.md) · Locked copy and facts: [`BRIEF-V11.md`](./BRIEF-V11.md) · Source map: [`ARCHITECTURE.md`](./ARCHITECTURE.md)

## Stack

| Layer | Choice |
| --- | --- |
| Build | Vite 8 + React 19 + TypeScript 7 |
| Motion | GSAP 3 (ScrollTrigger) + Lenis, the only smooth-scroll engine |
| Rendering | DOM, CSS and inline SVG — no WebGL, no three.js, no canvas, no sound |
| Copy | Bilingual EN/FR (`{ en, fr }` pairs) |
| Navigation | Five in-page anchors; no router |

## Chapters

| # | Anchor | Content |
| --- | --- | --- |
| 01 | `#cover` | name, claim, availability stamp, four readings derived from the inventory |
| 02 | `#network` | eight-segment ledger, three dated operations, segmentation map, before/after toggle |
| 03 | `#security` | offense (TryHackMe, writeups, CPTS) and defense (alert-noise screen, CVE) on the one ink band |
| 04 | `#work` | four project plates and the 20-repository annex |
| 05 | `#contact` | ask, status, addresses, email copy, derived receipt |

There is one route, `/`. Unknown paths fall back to the app shell via nginx; there are
no secondary pages. The menu is a dialog overlay, not a route.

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
| `src/content/site.ts` | every sentence of the five chapters; interpolates numbers from `inventory.ts` |
| `src/ui/copy.ts` | interface micro-copy: navigation labels, buttons, control labels |

`site.ts` imports `inventory.ts`: a count is computed or interpolated there, never typed
in a component. Every string is a `{ en, fr }` pair consumed through `useLang().pick(...)`;
French punctuation spacing is applied once with `fr()` in `src/lib/typo.ts`.
`src/content/inventory.ts` is the live source of counts; `FACTS.md` is historical.

## Tokens

`src/styles/tokens.css` is the only place a colour, size or curve is written; components
read tokens, never raw hex. Palette (v12, `MONUMENT-REF.md`): maroon ground (`--maroon`
`#760000`), orange signal (`--orange` `#f85e34`), cream (`--cream` `#eee3d1`), black
band and footer (`--black` `#020202`), thunderbird rail and active state
(`--thunderbird` `#ce1f1a`), ming data accent and rules (`--ming` `#3b758b`), tan
contact band (`--tan` `#f8a351`). Type via Google Fonts: Anton (display), Newsreader 500
(serif leads), Archivo (body/labels), Spline Sans Mono (data only), on a fluid root
scale. Flat blocks, square corners, no shadows.

## Chrome and motion

The chrome is a fixed torn thunderbird rail (`RailNav`) opening a dialog menu overlay
(`MenuOverlay`), the vertical Toulouse clock (`Clock`), one factual marquee between
Security and Work (`FactMarquee`), and a black `Footer` — no sticky NavBar. The cover
stacks three clipped title layers (orange/maroon, cream/motif, black/orange), with no
`Ghost`, `SheetGrid` or `Grain`. Motion is clip-path reveals and a short cover pin;
there is no preloader, custom cursor or video.

## Non-negotiables

- One smooth-scroll engine (Lenis); no second RAF loop, no ambient animation.
- `prefers-reduced-motion` renders final states: no Lenis, no masks, no stagger.
- No WebGL, no canvas, no sound, no custom cursor, no preloader, no video.
- Every displayed number comes from `src/content/inventory.ts` with its date and source.
- No invented metrics, ranks, certifications or testimonials; partial facts say they are partial.
- Tokens only — no raw hex in components.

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
