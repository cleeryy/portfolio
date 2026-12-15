# Architecture

The map of `src/`. A file is sorted by **what it is**, not by where it is used:
a chapter of the page is a section, a layer or printed device around it is
chrome, a thing you can use twice is a primitive.

```
src/
  App.tsx                 the shell: path switch (`/` Home, the two legal routes,
                          any other path Home), HomeShell (skip link, SiteLoader,
                          PageFx, Header, MenuPanel, Home, Cursor); Home title/
                          canonical restore, menu lock, anchor hash, scramble init
  main.tsx                mount, LangProvider, motion/scroll init, global stylesheets
  pages/
    home/Home.tsx         the one-page sheet: eight chapters in reading order
    legal/Legal.tsx  legal.css   the two legal pages (/mentions-legales, /confidentialite)
  sections/               THE EIGHT CHAPTERS, each self-contained
    cover/Cover.tsx  cover.css
    statement/Statement.tsx  statement.css
    lab/Lab.tsx  lab.css
    services/Services.tsx  services.css
    defense/Defense.tsx  defense.css
    practice/Practice.tsx  practice.css
    work/Work.tsx  RepoAnnex.tsx  work.css
    contact/Contact.tsx  CopyEmail.tsx  contact.css
  chrome/                 PAGE-LEVEL FURNITURE AND SHARED PRINTED DEVICES
    Header.tsx  header.css  MenuPanel.tsx  menu.css
    SiteLoader.tsx  loader.css  PageFx.tsx  fx.css
    Cursor.tsx  cursor.css
    ChapterFoot.tsx  StatusStamp.tsx
  ui/                     REUSABLE PRIMITIVES (no chapter, no page)
    Arrow.tsx  ChapterTitle.tsx  MetaPairs.tsx  Reveal.tsx  Roll.tsx
    RuleLink.tsx  ScrambleText.tsx  LangSwitch.tsx  lang.css  copy.ts
    Stickers.tsx  stickers.css  ServiceIcon.tsx  service-icon.css
    ProjectPoster.tsx  poster.css  LegalLinks.tsx  legal-links.css
    ProjectSeal.tsx  seal.css        unused legacy (v14 Work cover, replaced in v21)
  content/                FACTS AND COPY, ONE SOURCE EACH
    inventory.ts          every number, dated, with its source
    paths.ts              Lab application paths: 7 stations, 10 demo routes
    services.ts           the 41-service matrix: 7 groups, spotlight, totals, icons
    site.ts               every sentence, EN/FR, derived from inventory.ts
    legal.ts              the two legal documents: FR authoritative + EN, links
  lib/                    LOGIC, NO JSX (except i18n.tsx, which ships a provider)
    anchors.ts  chapters.ts  currentSection.ts  colorScramble.ts  format.ts
    i18n.tsx  motion.ts  palette.ts  reveal.ts  scramble.ts  scroll.ts
    shutter.ts  typo.ts
  styles/
    tokens.css  base.css  chapter.css
```

## Folders

**`pages/`** — two routes worth of pages. `home/Home.tsx` mounts the eight sections
in reading order (`#cover`, `#statement`, `#lab`, `#services`, `#defense`,
`#practice`, `#work`, `#contact`). `legal/Legal.tsx` renders one legal document
(`mentions légales` or `politique de confidentialité`) in a calmer shell: minimal
header (wordmark to `/`, Toulouse clock, `LangSwitch`), ruled paper blocks with a
flash square, back/other `RuleLink` actions, footer `LegalLinks`, shared `Cursor`;
it sets the document title/canonical and restores the Home values on unmount.
Never: a chapter, a copy string, a number.

**`sections/`** — the eight chapters. Belongs: the chapter component, the sub-components
only it renders (`RepoAnnex`, `CopyEmail`), and its stylesheet. Never: another chapter,
a page, routing.

**`chrome/`** — page-level furniture and shared printed devices: `Header` (fixed
12-column header, pink-square mark, hop wordmark, chapter cell, Toulouse clock,
Menu), `MenuPanel` (right-hand ink sheet, 8 links, cycling glyphs while open, focus
trap), `SiteLoader` (8-pixel loader, clip-path page birth, 1.4 s failsafe),
`PageFx` (2D pixel trail snapped to a 22px grid; the cover rope was removed in
v15.1), `Cursor` (18px ink dot → hovered-target halo, fine pointers only, off under
reduced motion), `ChapterFoot` (©, legal links, `nn / 08`), `StatusStamp` (paper
stamp, used by Contact). Belongs: the header, menu sheet, loader, fx canvas,
cursor, footers and stamp. The pixel shutter in `lib/shutter.ts` owns its own Bayer
table (`chrome/bayer.ts` and `NoiseScreen` were removed in v15); `SourceLine` was
deleted. Never: a chapter of its own, a page.

**`ui/`** — primitives, mounted anywhere, aware of nothing: `Arrow`, `ChapterTitle`,
`MetaPairs`, `Reveal`, `Roll`, `RuleLink`, `ScrambleText`, `LangSwitch`, `Stickers`
(8 statement cut-outs), `ServiceIcon` (mono mask tile + monogram fallback),
`ProjectPoster` (4 inline-SVG 330×420 posters), `LegalLinks` (the two legal links,
shared by chapter footers and legal pages), plus `copy.ts` (interface micro-copy)
and their stylesheets. `ProjectSeal.tsx` and `seal.css` remain in the tree but are
no longer imported anywhere (unused legacy, kept until deleted deliberately).
Never: a section, a page, a number, a `querySelector` for a surface it does not
render.

**`content/`** — the single source of facts and copy. `inventory.ts` holds every number
written once, each block carrying `asOf` and `source`; counts that can be summed derive
from their rows. `paths.ts` holds the Lab application paths (7 stations, 10 demo
routes). `services.ts` holds the 41-service matrix (7 groups, spotlight, totals,
icon paths; `null` icon = monogram fallback). `site.ts` holds every sentence of the
eight chapters, imports the files above, and interpolates numbers rather than
typing them. `legal.ts` holds the two legal documents (`legalDocs`, `legalList`:
paths, labels, titles, sections, cross-links; French authoritative, English
courtesy translation). Never: JSX, a selector, a restated count.

**`lib/`** — logic with no JSX (`i18n.tsx` is the exception: it must ship a provider).
Belongs: anchor navigation and hash (`anchors.ts`), the eight-chapter table
(`chapters.ts`, sourced from `site.chapters`), the shared reading-line observer
(`currentSection.ts`), colour scramble (`colorScramble.ts`), formatting (`format.ts`),
language state (`i18n.tsx`), the motion preference (`motion.ts`), flash palette and
deterministic colour assignments (`palette.ts`), the GSAP/ScrollTrigger rig
(`reveal.ts`), text scramble (`scramble.ts`), the single Lenis instance (`scroll.ts`),
the pixel shutter (`shutter.ts`, owning its Bayer table), French typography (`typo.ts`). Never: a visual
component, a copy string, a `className`.

**`styles/`** — `tokens.css` (the only place a raw colour, size or curve is written:
paper/ink + six flash colours, 12-column grid, type scale, motion tokens),
`base.css` (reset, page type, focus, scrollbars), `chapter.css` (the shared frame of
the eight chapters: chapter head, giant Instrument Sans title, EB Garamond italic
accents, labels). Never: a component's own layout, which lives beside the component.
Fonts are outside `src/`: `public/fonts/fonts.css` declares the four self-hosted
woff2 faces (Instrument Sans 400–700, EB Garamond Italic 400–600, latin +
latin-ext), preloaded from `index.html`; no Google Fonts request.

**`App.tsx`** — the shell: normalises `window.location.pathname`, renders `Legal`
for `/mentions-legales` and `/confidentialite` (trailing slash tolerated), otherwise
`HomeShell`. `HomeShell` renders the skip link, `SiteLoader`, the `.site` / ink dark
layer / `MenuPanel` / scrim, the sliding `.shell` with `PageFx`, `Header` and `Home`,
plus `Cursor`; menu open locks the shell, stops Lenis; initialises the motion system,
anchor hash and scramble; resets the Home document title, canonical and `og:url`.
`Legal` renders its own header/footer and `Cursor` and restores title/canonical on
unmount. It chooses the page; it does not render a chapter.

## Import direction

`pages → sections → ui`, `pages → chrome`, `chrome → ui`, and everything → `content` /
`lib` / `styles`. Never the reverse: a section never imports a page or chrome furniture
beyond the shared printed devices (`ChapterFoot`, `StatusStamp`), chrome never imports
a section, `ui` imports neither page, section nor chrome, and `lib` imports neither a
component nor a copy string. `ui` may read `content` (for example `LegalLinks` reads
`legalList`). `lib/chapters.ts` is the single table of chapter ids, labels and heading
ids — navigation reads it. `src/content/` is the single source of facts and copy: every
number is written once in `inventory.ts` (or derived in `services.ts`), every sentence
in `site.ts`, and the legal prose in `legal.ts`; components and chrome read them, never
restate a count.

## Where do I add…

| I am adding | It goes in | Then |
| --- | --- | --- |
| a number or reading | `content/inventory.ts`, in the owning block | counts derive from the rows; chapters read `inventory` |
| a service or group | `content/services.ts` | put its mono SVG in `public/icons/` or set `icon: null`; update `SERVICES-MATRIX.md`; totals derive from the rows |
| a sentence or label | `content/site.ts` for the dossier, `content/legal.ts` for a legal page, `ui/copy.ts` for a control | write both `en` and `fr`; interpolate numbers from `inventory.ts` / `services.ts` |
| a legal section or link | `content/legal.ts` | rendered by `pages/legal/Legal.tsx`, linked by `LegalLinks`; keep `public/sitemap.xml` in sync |
| a Lab path station or demo route | `content/paths.ts` | the Lab reads it; routes reference real services |
| a sub-component a chapter alone renders | `sections/<chapter>/` | import it there; its stylesheet stays beside it |
| a shared printed device or page-level layer | `chrome/` | mount it once in `App.tsx`, `Home.tsx` or the chapter that prints it |
| a primitive used twice | `ui/` | import it where used; copy comes as a prop |
| a behaviour or helper | `lib/` | no JSX unless it must be a hook or provider |
| a colour, size, easing | `styles/tokens.css` (and `lib/palette.ts` if canvas/SVG needs it) | a component reads the token, never the literal |
| a font face | `public/fonts/` + `index.html` preload | never a third-party font request |

`REF-V14.md` defines the base visual language, palette, typography, chrome and
motion grammar; `MONUMENT-REF.md` and `PREMOTIO-REF.md` record the later references
(statement, work list), and the shipped v22 code is the current state (legal pages,
self-hosted fonts). `DESIGN.md` is kept as the v1–v10 history. `BRIEF-V11.md` holds
the locked copy and facts; `SERVICES-MATRIX.md` documents the 41-service matrix;
`FACTS.md` is historical. This file says where the code lives.
