# cleeryy.com

A one-page dossier of the infrastructure I operate and the security I practise:
five chapters — cover, network, security, work, contact — built from a single
inventory of dated numbers and bilingual copy.

Live: <https://cleeryy.com> · Direction: [`DIRECTION-V11.md`](./DIRECTION-V11.md) · Locked copy and facts: [`BRIEF-V11.md`](./BRIEF-V11.md) · Source map: [`ARCHITECTURE.md`](./ARCHITECTURE.md)

## Stack

| Layer | Choice |
| --- | --- |
| Build | Vite 8 + React 19 + TypeScript 7 |
| Motion | GSAP 3 (ScrollTrigger) + Lenis, the only smooth-scroll engine |
| Rendering | DOM, CSS and inline SVG — no WebGL, no three.js, no sound |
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
no secondary pages and no overlay.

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
read tokens, never raw hex. Palette: pale sage ground (`--ground` `#e7e9e2`), drafting ink
(`--ink` `#131c19`), crimson as a state only (`--mark` `#bf1f34`, `--mark-on-deep`
`#d93a4e`), and one ink band (`--deep` `#07160f`). Type: Archivo (width axis) + Spline Sans
Mono. Square corners, hairline rules.

## Non-negotiables

- One smooth-scroll engine (Lenis); no second RAF loop, no ambient animation.
- `prefers-reduced-motion` renders final states: no Lenis, no masks, no stagger.
- No WebGL, no canvas, no sound, no custom cursor.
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
