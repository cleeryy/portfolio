# Architecture

The map of `src/`. A file is sorted by **what it is**, not by where it is used:
a chapter of the page is a section, a layer or printed device around it is
chrome, a thing you can use twice is a primitive.

```
src/
  App.tsx                 the shell: skip link, sheet chrome, Home, Footer, Grain
  main.tsx                mount, LangProvider, motion/scroll init, global stylesheets
  pages/
    home/Home.tsx         the one page: five chapters in reading order
  sections/               THE FIVE CHAPTERS, each self-contained
    cover/Cover.tsx  Cartouche.tsx  cover.css
    network/Network.tsx  NetworkMap.tsx  SegmentLedger.tsx  SegmentChip.tsx
            OpLog.tsx  network.css
    security/Security.tsx  NoiseScreen.tsx  security.css
    work/Work.tsx  Plate.tsx  RepoAnnex.tsx  work.css
    contact/Contact.tsx  CopyEmail.tsx  contact.css
  chrome/                 PAGE-LEVEL AND SHARED PRINTED FURNITURE
    NavBar.tsx  nav.css  Footer.tsx  footer.css
    SheetGrid.tsx  grid.css  SourceLine.tsx  StatusStamp.tsx  bayer.ts
  ui/                     REUSABLE PRIMITIVES (no chapter, no page)
    Ghost.tsx  ghost.css  Grain.tsx  LangSwitch.tsx  lang.css
    ProjectSeal.tsx  seal.css  Rollover.tsx  rollover.css
    SplitText.tsx  ui.css  copy.ts
  content/                FACTS AND COPY, ONE SOURCE EACH
    inventory.ts          every number, dated, with its source
    site.ts               every sentence, EN/FR, derived from inventory.ts
  lib/                    LOGIC, NO JSX (except i18n.tsx, which ships a provider)
    anchors.ts  chapters.ts  currentSection.ts  format.ts  i18n.tsx
    motion.ts  reveal.ts  scroll.ts  typo.ts
  styles/
    tokens.css  base.css  chapter.css
```

## Folders

**`pages/`** — one page, `home/Home.tsx`, which mounts the five sections in reading
order (`#cover`, `#network`, `#security`, `#work`, `#contact`). There are no other
routes. Never: a second page, chrome, a number or a copy string.

**`sections/`** — the five chapters. Belongs: the chapter component, the sub-components
only it renders (`Cartouche`, `NetworkMap`, `SegmentLedger`, `SegmentChip`, `OpLog`,
`NoiseScreen`, `Plate`, `RepoAnnex`, `CopyEmail`), and its stylesheet. Never: another
chapter, a page, routing.

**`chrome/`** — page-level layers and shared printed devices: `NavBar`, `Footer`,
`SheetGrid`, `SourceLine`, `StatusStamp`, `bayer`. Belongs: the bar, the grid, the
provenance line, the stamp and the Bayer matrix shared with the noise screen. Never: a
chapter of its own, a page.

**`ui/`** — primitives, mounted anywhere, aware of nothing: `Ghost`, `Grain`,
`LangSwitch`, `ProjectSeal`, `Rollover`, `SplitText`, plus `copy.ts` (interface
micro-copy) and their stylesheets. Never: a section, a page, a number, a
`querySelector` for a surface it does not render.

**`content/`** — the single source of facts and copy. `inventory.ts` holds every number
written once, each block carrying `asOf` and `source`; counts that can be summed derive
from their rows. `site.ts` holds every sentence, imports `inventory.ts`, and
interpolates numbers rather than typing them. Never: JSX, a selector, a restated count.

**`lib/`** — logic with no JSX (`i18n.tsx` is the exception: it must ship a provider).
Belongs: anchor navigation and hash (`anchors.ts`), the five-chapter table (`chapters.ts`),
the shared reading-line observer (`currentSection.ts`), formatting (`format.ts`),
language state (`i18n.tsx`), the motion preference (`motion.ts`), the GSAP/ScrollTrigger
rig (`reveal.ts`), the single Lenis instance (`scroll.ts`), French typography (`typo.ts`).
Never: a visual component, a copy string, a `className`.

**`styles/`** — `tokens.css` (the only place a raw colour, size or curve is written),
`base.css` (reset, page type and printed field), `chapter.css` (the shared frame of the
five chapters). Never: a component's own layout, which lives beside the component.

**`App.tsx`** — the shell: `SheetGrid`, `NavBar`, `Home`, `Footer`, `Grain`, skip link;
initialises the motion system and the anchor hash. It chooses the page; it does not
render a chapter.

## Import direction

`pages → sections → ui`, `pages → chrome`, and everything → `content` / `lib` /
`styles`. Never the reverse: a section never imports a page, chrome never imports a
section, `ui` imports neither page, section nor chrome. Sections may read the shared
printed devices from `chrome/` (`SourceLine`, `StatusStamp`, `bayer`), and chrome reads
`ui` primitives (`LangSwitch`, `Rollover`); both are one-way. `lib/chapters.ts` is the
single table of chapter ids, labels and heading ids — navigation reads it.

## Where do I add…

| I am adding | It goes in | Then |
| --- | --- | --- |
| a number or reading | `content/inventory.ts`, in the owning block | counts derive from the rows; chapters read `inventory` |
| a sentence or label | `content/site.ts` for the dossier, `ui/copy.ts` for a control | write both `en` and `fr`; interpolate numbers from `inventory.ts` |
| a sub-component a chapter alone renders | `sections/<chapter>/` | import it there; its stylesheet stays beside it |
| a shared printed device or page-level layer | `chrome/` | mount it once in `App.tsx` or the chapter that prints it |
| a primitive used twice | `ui/` | import it where used; copy comes as a prop |
| a behaviour or helper | `lib/` | no JSX unless it must be a hook or provider |
| a colour, size, easing | `styles/tokens.css` | a component reads the token, never the literal |

`DESIGN.md` says why the sheet looks the way it does; its v11 note points to
`DIRECTION-V11.md` for the current information architecture and motion. `BRIEF-V11.md`
holds the locked copy and facts. This file says where the code lives.
