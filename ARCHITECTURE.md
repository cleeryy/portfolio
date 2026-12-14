# Architecture

The map of `src/`. A file is sorted by **what it is**, not by where it is used:
a chapter of the page is a section, a layer or printed device around it is
chrome, a thing you can use twice is a primitive.

```
src/
  App.tsx                 the shell: skip link, SiteLoader, PageFx, Header,
                          MenuPanel, Home; menu lock, anchor hash, scramble init
  main.tsx                mount, LangProvider, motion/scroll init, global stylesheets
  pages/
    home/Home.tsx         the one page: seven chapters in reading order
  sections/               THE SEVEN CHAPTERS, each self-contained
    cover/Cover.tsx  cover.css
    lab/Lab.tsx  NetworkMap.tsx  lab.css
    services/Services.tsx  services.css
    defense/Defense.tsx  NoiseScreen.tsx  defense.css
    practice/Practice.tsx  practice.css
    work/Work.tsx  RepoAnnex.tsx  work.css
    contact/Contact.tsx  CopyEmail.tsx  contact.css
  chrome/                 PAGE-LEVEL FURNITURE AND SHARED PRINTED DEVICES
    Header.tsx  header.css  MenuPanel.tsx  menu.css
    SiteLoader.tsx  loader.css  PageFx.tsx  fx.css
    ChapterFoot.tsx  SourceLine.tsx  StatusStamp.tsx  bayer.ts
  ui/                     REUSABLE PRIMITIVES (no chapter, no page)
    Arrow.tsx  ChapterTitle.tsx  MetaPairs.tsx  Reveal.tsx  Roll.tsx
    RuleLink.tsx  ScrambleText.tsx  ProjectSeal.tsx  seal.css
    LangSwitch.tsx  lang.css  copy.ts
  content/                FACTS AND COPY, ONE SOURCE EACH
    inventory.ts          every number, dated, with its source
    services.ts           the 47-service matrix: 7 groups, spotlight, totals
    site.ts               every sentence, EN/FR, derived from inventory.ts
  lib/                    LOGIC, NO JSX (except i18n.tsx, which ships a provider)
    anchors.ts  chapters.ts  currentSection.ts  colorScramble.ts  format.ts
    i18n.tsx  motion.ts  palette.ts  reveal.ts  scramble.ts  scroll.ts
    shutter.ts  typo.ts
  styles/
    tokens.css  base.css  chapter.css
```

## Folders

**`pages/`** — one page, `home/Home.tsx`, which mounts the seven sections in reading
order (`#cover`, `#lab`, `#services`, `#defense`, `#practice`, `#work`, `#contact`).
There are no other routes. Never: a second page, chrome, a number or a copy string.

**`sections/`** — the seven chapters. Belongs: the chapter component, the sub-components
only it renders (`NetworkMap`, `NoiseScreen`, `RepoAnnex`, `CopyEmail`), and its
stylesheet. Never: another chapter, a page, routing.

**`chrome/`** — page-level furniture and shared printed devices: `Header` (fixed
12-column header, hop wordmark, chapter cell, Toulouse clock, Menu), `MenuPanel`
(right-hand ink sheet, 7 links, focus trap), `SiteLoader` (8-pixel loader), `PageFx`
(2D pixel trail + 8-knot segment rope), `ChapterFoot` (copyright, source or chapter
index), `SourceLine`, `StatusStamp`, `bayer`. Belongs: the header, menu sheet,
loader, fx canvas, footers, the provenance line, the stamp and the Bayer matrix shared
with the noise screen. Never: a chapter of its own, a page.

**`ui/`** — primitives, mounted anywhere, aware of nothing: `Arrow`, `ChapterTitle`,
`MetaPairs`, `Reveal`, `Roll`, `RuleLink`, `ScrambleText`, `ProjectSeal`,
`LangSwitch`, plus `copy.ts` (interface micro-copy) and their stylesheets. Never: a
section, a page, a number, a `querySelector` for a surface it does not render.

**`content/`** — the single source of facts and copy. `inventory.ts` holds every number
written once, each block carrying `asOf` and `source`; counts that can be summed derive
from their rows. `services.ts` holds the 47-service matrix (7 groups, spotlight,
totals). `site.ts` holds every sentence, imports both, and interpolates numbers rather
than typing them. Never: JSX, a selector, a restated count.

**`lib/`** — logic with no JSX (`i18n.tsx` is the exception: it must ship a provider).
Belongs: anchor navigation and hash (`anchors.ts`), the seven-chapter table
(`chapters.ts`, sourced from `site.chapters`), the shared reading-line observer
(`currentSection.ts`), colour scramble (`colorScramble.ts`), formatting (`format.ts`),
language state (`i18n.tsx`), the motion preference (`motion.ts`), flash palette and
deterministic colour assignments (`palette.ts`), the GSAP/ScrollTrigger rig
(`reveal.ts`), text scramble (`scramble.ts`), the single Lenis instance (`scroll.ts`),
the pixel shutter (`shutter.ts`), French typography (`typo.ts`). Never: a visual
component, a copy string, a `className`.

**`styles/`** — `tokens.css` (the only place a raw colour, size or curve is written:
v14 paper/ink + six flash colours, 12-column grid, type scale, motion tokens),
`base.css` (reset, page type, focus, scrollbars), `chapter.css` (the shared frame of
the seven chapters: chapter head, giant Instrument Sans title, EB Garamond italic
accents, labels). Never: a component's own layout, which lives beside the component.

**`App.tsx`** — the shell: skip link, `SiteLoader`, `PageFx`, `Header` and `Home`
inside the sliding `.shell`, `MenuPanel` on the ink dark layer; menu open locks the
shell, stops Lenis; initialises the motion system, anchor hash and scramble. It
chooses the page; it does not render a chapter.

## Import direction

`pages → sections → ui`, `pages → chrome`, `chrome → ui`, and everything → `content` /
`lib` / `styles`. Never the reverse: a section never imports a page or chrome furniture
beyond the shared printed devices (`ChapterFoot`, `SourceLine`, `StatusStamp`, `bayer`),
chrome never imports a section, `ui` imports neither page, section nor chrome, and
`lib` imports neither a component nor a copy string. `lib/chapters.ts` is the single
table of chapter ids, labels and heading ids — navigation reads it. `src/content/` is
the single source of facts and copy: every number is written once in `inventory.ts`
(or derived in `services.ts`), every sentence in `site.ts`; components and chrome read
them, never restate a count.

## Where do I add…

| I am adding | It goes in | Then |
| --- | --- | --- |
| a number or reading | `content/inventory.ts`, in the owning block | counts derive from the rows; chapters read `inventory` |
| a service or group | `content/services.ts` | update `SERVICES-MATRIX.md`; totals derive from the rows |
| a sentence or label | `content/site.ts` for the dossier, `ui/copy.ts` for a control | write both `en` and `fr`; interpolate numbers from `inventory.ts` / `services.ts` |
| a sub-component a chapter alone renders | `sections/<chapter>/` | import it there; its stylesheet stays beside it |
| a shared printed device or page-level layer | `chrome/` | mount it once in `App.tsx`, `Home.tsx` or the chapter that prints it |
| a primitive used twice | `ui/` | import it where used; copy comes as a prop |
| a behaviour or helper | `lib/` | no JSX unless it must be a hook or provider |
| a colour, size, easing | `styles/tokens.css` (and `lib/palette.ts` if canvas/SVG needs it) | a component reads the token, never the literal |

`REF-V14.md` defines the current v14 visual language, palette, typography, chrome and
motion grammar. `DESIGN.md` is kept as the v1–v10 history. `BRIEF-V11.md` holds the
locked copy and facts; `SERVICES-MATRIX.md` documents the 47-service matrix. This file
says where the code lives.
