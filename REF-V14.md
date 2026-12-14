# REF-V14 — Clone de kenyzachelin.com/en, appliqué au portfolio de Clery (7 chapitres)

**Périmètre.** Réécriture complète de la direction v14 : on abandonne Buser et la synthèse précédente. La cible est **uniquement kenyzachelin.com/en** — même langue visuelle, mêmes composants, même grammaire de mouvement, appliqués au contenu verrouillé de Clery (`inventory.ts`, `site.ts`, `services.ts`). On ne réutilise **ni texte, ni image, ni vidéo, ni logo, ni mascotte, ni code** de Zachelin : on reproduit le système (grille, tokens, proportions, timings, interactions) avec des polices libres et nos propres artefacts générés.

**Méthode.** 97 captures Playwright dans `.playwright-mcp/ref-v14/zachelin/` (desktop 1440×900, mobile 390×844, états loader/menu/transitions/scroll/hover/lightbox/404), mesures DOM/CSS en direct, et lecture des feuilles CSS et modules JS publics pour les timings exacts. Pages couvertes : `/en` (home), `/en/work`, les 9 `/en/work/<slug>`, `/en/about`, 404, `/fr` (mêmes gabarits localisés). Remarque : un seul breakpoint de layout, `max-width: 767px`, plus `hover:hover`, `pointer:coarse`, `prefers-reduced-motion`.

---

## 1. Le système de design, exact

### 1.1 Palette (tokens CSS mesurés)

| Token | Hex | Rôle |
|---|---|---|
| `--color-paper` | `#f4f3ee` | fond principal (≈90 % des surfaces) |
| `--color-ink` | `#0e0e0e` | texte, filets, panneau menu, bandes sombres |
| `--color-black` / `--color-white` | `#000` / `#fff` | usages techniques (dim 30 %, blanc pur) |
| `--color-media` | `#e8e6de` | fond des skeletons média |
| `--color-card` | `#e3e1d9` | fond des cartes (garland, lightbox) |
| `--color-blue` | `#0a2fff` | focus, page 404, accent OKCC, glyphes |
| `--color-red` | `#ff3b14` | accent « red » (logo, glyphes, textes serif) |
| `--color-yellow` | `#ffb703` | accent jaune (logo, glyphes, 365/Vaulk/Marie) |
| `--color-pink` | `#ff9bea` | accent rose (knot, Boa, glyphes) |
| `--color-cyan` | `#00a6e8` | accent cyan (Agorespace, glyphes) |
| `--color-olive` | `#00bf34` | vert vif (Leoleo, La Maison Noire, glyphes) |
| `--color-cheek` | `#f49ac1` | joues de la mascotte uniquement (non repris) |
| `--color-leoleo-halo` | `#d9f23a` | halo projet Leoleo uniquement (non repris) |
| `--color-natural-bg` | `#d9d3c6` | fond des covers projets / figures |
| `--color-natural-paper` | `#f2eee5` | papier clair des illustrations |
| `--color-natural-shade` | `#e4dfd2` | ombre douce des illustrations |
| `--color-natural-ink` | `#1a1918` | encre des illustrations |

Dérivés : `--color-on-bright: #0e0e0e`, `--color-on-deep: #f4f3ee`, `--color-on-blue: paper`, `--color-on-{red,yellow,pink,cyan,olive}: ink`. Transparences : `--ink-rgb: 14 14 14`, `--paper-rgb: 244 243 238` ; `--color-ink-muted: rgb(ink / .6)` ; `--ink-inactive-large: rgb(ink / .2)` ; `--ink-inactive-small: rgb(ink / .38)` ; `--ink-line: rgb(ink / .08)` ; `--ink-rule: rgb(ink / .12)` ; `--opacity-label: .5` ; `--opacity-muted: .6`.

**Contrastes mesurés (AA) :** ink/paper 17,38 · paper/ink 17,38 · ink/red 5,41 · red/paper 3,21 (grand texte ≥24px seulement) · ink/yellow 11,06 · ink/pink 10,23 · ink/cyan 7,00 · ink/olive 7,82 · blue/paper 6,60 · paper/blue 6,60 · **ink/blue 2,63 (interdit)** · ink α.50 sur paper 3,55 (petit texte : échoue) · ink α.60 4,88 · ink α.65 5,85 · paper α.50 sur ink 4,89.
→ **Correction clone :** labels et légendes ≤18px à opacité **≥ .65** (pas .5) ; lignes inactives de listes : ≥ .45 pour du texte ≥24px (3,03) et ≥ .65 pour du petit texte ; jamais de bleu sur encre ; jamais de jaune/rose/cyan/olive en texte sur papier (glyphes, aplats, filets seulement) ; rouge en texte sur papier réservé aux grands corps.

### 1.2 Typographie

**Référence :** `UWT Grotesk` Medium (commercial, poids unique 500) pour tout ; `EB Garamond` regular + italic 400 pour les mots/subtitles en italique. Aucune majuscule forcée, aucun `text-transform`, aucun tracking positif (sauf chiffres serif `.02em`). Les labels sont entre parenthèses, en casse de phrase : `(Introduction)`, `(Client)`, `(1/4)`, `(Work) 09 projects`. La graisse unique 500 est la signature : pas de contraste gras/maigre, tout joue par la taille, le tracking et l'italique serif.

**Clone (Google Fonts, libres, vérifiés 200 + accents FR É É È Ç Œ Î Ù testés dans `.playwright-mcp/ref-v14/font-test.png`) :**
- **Instrument Sans** (variable 400–700, poids par défaut **500**) → grotesque néo-helvétique très proche de UWT Grotesk ; self-host ou Google Fonts, woff2, `preload`.
- **EB Garamond Italic 400** (Google Fonts, OFL) → accents, sous-titres, chiffres d'index, mots italiques dans les titres. (Alternative : Newsreader italic 500, déjà connue du repo.)
- Interdit : UWT Grotesk, Neue Haas, Anton, Archivo, Spline, toute police commerciale. 2 familles max.

**Échelle exacte (desktop 1440 → root 16px ; mobile 390 → root 16px) :**

| Usage | Token / sélecteur | Desktop 1440 | Mobile ≤767 | Leading | Tracking |
|---|---|---|---|---|---|
| Label | `--text-label` / `.label` | 15px, 500 | 15px | 1.35 (20,25) | 0 ; casse phrase ; opacité (clone .65) |
| Corps | body | 15px, 500 | 15px | 1.35 | 0 |
| Intro / lead | `--text-intro` | 20px, 500 | 20px | 27px (1.35) | −.01em (−0,2px) |
| Accent | `--text-accent` | 30px | — | lh token | −.02em |
| Accent large | `--text-accent-lg` | 44px | 28px (subtitle mobile) | 1 | −.02em |
| Index (Work, meta) | `.index li` | `clamp(32px, 3.6vw, 52px)` = 51,84px | 30px (`--text-index` 1.875rem) | .9 | −.05em (−2,59px) |
| Menu | `.link` | 64px (`4rem`) | 56px (`3.5rem`) | 1 | −.045em (−2,88px) |
| Titre projet xl (≤8 car.) | `.panel__title.is-xl` | 180px (`11.25rem`) | 88px (`5.5rem`) | .8 | −.07em |
| Titre projet lg (≤14 car.) | `.is-lg` | 128px (`8rem`) | 60px | .8 | −.07em |
| Titre projet md (>14 car.) | `.is-md` | 96px (`6rem`) | 48px | .8 | −.07em |
| Hero home | `.home__title` / `--text-hero` | 262px (`16.375rem`) | 104px (`6.5rem`) | .8 (mobile .9) | −.07em ; serif −.04em |
| Sous-titre détail | `.panel__subtitle` | EB Garamond italic 44px | 28px | 1 | −.02em |
| Sous-titre index | `.index__subtitle` | EB Garamond italic 24px | 21px | — | −.02em |
| Numéro menu | `.link__num` | EB Garamond italic 20px, opacité .5 | 20px | — | +.02em, tabular |
| Chiffres | tokens numériques | tracking −.1em | — | — | tabular-nums |

**Root fluide — ne pas copier le bug :** Zachelin applique `html { font-size: 1.11111vw }` et `@media (max-width:767px) { html { font-size: 4.10256vw } }`, ce qui donne 16px à 390 et 1440, mais 24,6px à 600, **8,53px à 768** et 11,38px à 1024 (mesuré). Clone : `html { font-size: 16px }` jusqu'à 1440, puis `@media (min-width: 1441px) { html { font-size: 1.11111vw } }` (21,33px à 1920). Zéro saut à 768.

Détails : lissage `antialiased`, `::selection { background: ink; color: paper }`, scrollbars masquées (`scrollbar-width:none`, `::-webkit-scrollbar{display:none}`), focus `:focus-visible { outline: 2px solid var(--color-blue); outline-offset: 3px }` — sur encre, remplacer par paper ou yellow (blue/encre = 2,63).

### 1.3 Grille, espace, formes

- **Grille 12 colonnes**, gouttière **20px** desktop / **12px** mobile, marge **30px** desktop / **20px** mobile (`--grid-columns: 12; --grid-gutter: 1.25rem; --grid-margin: 1.875rem`). Pas de max-width : pleine largeur, `rem` suit le viewport > 1440.
- **Header fixe** : `inset: 2rem 30px auto` desktop (32px du haut) ; grille 12 : logo `1/3`, cellule identité `4/6`, cellule ville/heure `7/9`, Menu `12/13`. Mobile : `inset: 1.25rem 20px auto`, flex wrap, 2 lignes meta sous le logo (`margin-top: 1.25rem`), Menu en haut à droite (min-height 44px sur pointeur grossier).
- **Footer de page** : `position: absolute; inset: auto 30px 1.5rem` (24px du bas), `display:flex; justify-content:space-between`, 15px, opacité label (`©2026` à gauche ; crédit/source à droite selon chapitre).
- **Stages plein écran** : `min-height: max(100svh, 40rem)` (640px) et `height: max(100svh, 40rem)` pour Home/Work/About (pas de scroll interne) ; les détails scrollent 2 143–3 023px (≈2,4–3,4 écrans) sur desktop.
- **Échelle d'espace** (px utilisés) : 2, 4, 6, 8, 10, 12, 16, 20, 24, 28, 30, 32, 40, 48, 56, 64, 72, 80, 90, 100, 112, 120, 160, 256. Grands airs : stage 444px + bande 456px (About) ; padding détail 100px haut, 256px bas ; marges de section 30px seulement — l'air vient des hauteurs et des colonnes vides.
- **Formes** : angles **0** partout (seuls les glyphes/arches sont arrondis : `border-radius: 999px 999px 0 0`, `50%`), aucune ombre sauf le voile du panneau menu (`1.5rem 0 5rem rgba(0,0,0,.6)`), aucun dégradé (sauf sweep du skeleton). Traits 1px (`--ink-line`, `--ink-rule`), jamais de bordure épaisse.
- **Grille visible ?** Non : aucune colonne tracée. La grille est un squelette invisible ; seuls les filets 1px des listes et du header structurent la page.
- **Cursor** : natif uniquement (`body: auto`, liens/boutons `pointer`, cover `zoom-in`, poids `grab/grabbing`). **Aucun curseur custom.**

### 1.4 Les 5 gabarits de pages (référence mesurée)

| Gabarit | Hauteur / scroll | Structure |
|---|---|---|
| **Home** (`/en`) | 900px fixes (100svh), aucun scroll | Header fixe ; intro x30 y190 w330 (label + p 20px) ; titre hero absolu bas (left/right 30, bottom 56px) ; footer bas ; canvas `.fx` (corde + trail) ; bloc « Say hello » absent (sur `/en` la home s'arrête au hero) |
| **Work** (`/en/work`) | 900px fixes, aucun scroll | `.work` grid rows `minmax(150px,2fr) auto minmax(0,3fr)` ; grille 12 : intro 1/4 (20px), cover 4/7 (330×420), meta sous cover, index 7/13 (9 lignes 52px, padding-left 30px), rule-link « Open the project » (w330, margin-top 84px), footer ; mobile : deck horizontal 9 slides + info + compteur |
| **Détail** (`/en/work/<slug>`) | 2 143–3 023px (≈2,4–3,4 écrans) | Grille 12 : rail 1/3 sticky (All work / 09 projects + règle 1px) ; garland 4/6 (330px de large, padding 100px haut / 256px bas, cartes fiches 330×~186 + fil/nœud, alternées −1.2°/+1.4°) ; panneau 7/12 sticky 100svh : infos meta 7/9, intro/étapes story 9/12, sous-titre serif italique 44px (y≈510), titre géant en bas (xl/lg/md selon longueur : ≤8 / ≤14 / >14 caractères) ; en bas de garland : tail « Next project » (poids SVG 140px + label). Mobile : rail → panneau (titre, story repliable, meta) → garland vertical 350px |
| **About** (`/en/about`) | 900px fixes, aucun scroll | Bande haute papier 444px : liste « What I do » (4 boutons 44px, glyphs couleur, 22px) à gauche + copy qui swap à droite (label + texte 32px/32px serif accents, `.454s/.15s`) ; bande basse ink 456px : canvas `wave` « vague de pixels colorés » (palette liée à la ligne active) + footer crédit/©2026 ; mobile : carrousel 5 slides (intro + 4) avec pager de formes, bande ink 320px, wave 276px |
| **404** (toute URL inconnue) | 900px fixes | Fond blue `#0a2fff`, texte paper ; header logo blanc + Menu ; texte haut-gauche (ligne sans + ligne serif italique) + rule-link « Back home » ; « 404 » géant 35rem (560px) bottom-left tracking −.06em ; personnage carré jaune grognon à droite ; mobile : 404 15rem, personnage 144px, textes empilés |

---

## 2. La grammaire de mouvement, exacte

### 2.1 Easings et durées (tokens CSS relevés)

| Token | Valeur |
|---|---|
| `--ease-bounce` | `cubic-bezier(.3, 1.6, .5, 1)` |
| `--ease-bounce-strong` | `cubic-bezier(.3, 1.8, .5, 1)` |
| `--ease-bounce-soft` | `cubic-bezier(.3, 1.4, .5, 1)` |
| `--ease-smooth` | `cubic-bezier(.7, 0, .2, 1)` |
| `--ease-out` | `cubic-bezier(.6, 0, .3, 1)` |
| `--ease-exit` | `cubic-bezier(.22, 1, .36, 1)` |
| `--ease-gravity` | `cubic-bezier(.333, 0, .667, .333)` |
| `--ease-rule-swap` / `--ease-hero` | `cubic-bezier(.19, 1, .22, 1)` |
| Durées | micro `.3s` · block `.6s` · page `.9s` · reveal `.81s` · exit `.405s` · fall `.5s` · spring `.5s` · about-in `.454s` · about-out `.15s` · about-tint `.8s` · slide `.7s` · hero `1.6s` · rule-swap `1s` (delay `.1s`) · calm `.15s` |
| Staggers | général `80ms` · exit `.3` · fall `20ms` · hero chars `30ms` (+ fade delay `.2s`) · loader shimmer `80ms` |
| Press | scale `.94`, durée `80ms` ease-out ; retour `--duration-spring .5s` bounce ; reduced : opacité `.6` |
| Loader | hold `1s` · rise `.45s` bounce-soft · dip `.25s` gravity · look `3s` · label `.2s` · turn `.7s` bounce · swap `.5s` exit · shimmer `1.6s` · timeScale **1.35** · arrivalStart **3.25** (temps virtuel) · scene rendue jusqu'à `max(4.65, arrivalStart)` |
| Transition pixel | cellSize **22px** · cover cell `.27s` easeOutCubic · uncover cell `.34s` easeOutCubic · Bayer step cover `.14s` / uncover `.11s` · radial cover `5e-4`/px · radial uncover `42e-5`/px · noiseAmount `.15`, scale `300` · overlap `100 %` · swapLead `.35s` · menuDelay `.4s` |
| Physique | garland `reach 220, push 11.5, scrollTilt .6, gravity 4, damping .96` ; rope `stiffness .3, pinch .19, radius 160, damping .85` ; trail `radius 5.6, speed 2.9, strength .24, persistence .955, dotMin 4.5, dotGain 3, fluidRadius 2, fluidStrength .4, fluidPersistence .975, iterations 12` ; character `lean 5, damping .916, railCoupling .46, maxSwing 67` |
| Scramble / highlight | texte : charset alpha + `-_*+-=`, step `55ms`, base `380ms + rand 260ms`, flicker `55ms`, hover radius `120` (× racine), burst `220–640ms` ; couleur : radius `10rem`, hold `220ms + 420ms×(1−d/r)`, flicker `80ms`, 6 couleurs (blue, red, yellow, pink, cyan, olive) |

### 2.2 Ce qui tourne, quand

1. **Premier chargement (référence ≈ 7 s, à compresser).** Attente `fonts.ready` + `load` + hydratation → `LoaderWait` : rideau papier, label bas-gauche `(Loading) ▪` ; la tête carrée bleue monte du sol (`translateY(102px) → 0`, `.45s`), cligne et regarde (`3s` infini) ; à `hold 1s` le label bascule sur `(Landing)` (ligne sortante monte `.5s` exit, entrante shimmers `1.6s`/`80ms`), le corps redescend (`.25s`) puis `SiteLoader` démarre : le carré bleu + arche jaune montent au centre (scale 2.3 → 1 en ~2 s), le carré roule le long d'une corde, puis la **page naît du carré** : `clip-path: polygon(...)` des 4 coins du carré → plein écran ; `is-arrived` est posé ; `dim` 30 % s'efface. Arrivée : fade header `.6s` ease-out (délais .6–.8 s), lignes `.reveal` masque `.81s` ease-out (délais 1.0–1.34 s), **hero par caractère** : `translateY(100%)→0` `1.6s` ease-rule-swap, délai `1s + i×30ms`, opacité sur le même délai `+ .2s` ; footer à 1.34 s. Total observé : `is-arrived` à ~3,4 s, hero fini ~5,4–7 s.
   **Clone :** loader court **≤ 1,4 s** (assemblée de 8 pixels/nœuds, pas de mascotte), puis naissance par clip-path polygonal et reveals ; `reduced-motion` = aucun loader, contenu final immédiat.
2. **Arrivée d'un chapitre / d'une page.** Classe `is-arrived` sur le `<main>` : chaque `.reveal` (clip `inset(-.2em -.1em)`, enfant `translateY(calc(100% + .25em))`) monte en `.81s` ease-out avec délai `--d` échelonné ; `.char__in` par lettre en `.81s` ease-out (`--d = base + k×30ms`) ; header fade `.6s` ; `RuleLink[data-reveal]` trace son filet `.81s` ease-smooth ; `MetaPairs` révèle dt/dd par paires (pas de 45 ms). Départ (`html.is-leaving`) : les mêmes lignes sortent vers le haut en `.405s` ease-exit, délais compressés `(--d × .3)`, filets se retirent vers la droite.
3. **Menu (mesuré : 0 → 900 ms).** Ouverture : `is-locked` + `is-shown` sur `.site`, focus sur `Close`, scrim cliquable, Lenis stoppé, scroll mémorisé. Le `.shell` pivote autour de `100% 0` : `transform: translate(-35rem) rotate(-2.5deg)` (mobile `translate(-110%) rotate(-2.5deg)`), ombre `1.5rem 0 5rem #0009`, `background-size` 100 % → calc(100 % − 1 px) ; transition `transform .9s ease-smooth, box-shadow .9s, background-size 0s .9s` (mesures : −4 px à 100 ms, −168 px à 350 ms, −431 px à 500 ms, −547 px à 700 ms, −560 px à 900 ms). Panneau `#site-menu` : fixe à droite, **35rem (560px)**, fond transparent sur `.site__dark` ink, padding `2rem 2.5rem 2rem 4.5rem`, `visibility` différée `.9s` ; liens `4rem`, encre 40 % → paper au hover/focus/courant, entrée `opacity 0→1 .4s` + `translateX(1.875rem)→0 .7s` ease-bounce délai `calc(.3s + i×80ms)` ; infos (4 blocs) même entrée délai `calc(.3s + (3+j)×80ms)` ; glyph `width 0→1.375rem, margin-right 1.125rem` `.4s` ease-bounce. Fermeture : inverse `.9s`, puis après `1s` (timeout + `transitionend`) retour du scroll, Lenis start, focus rendu au bouton Menu. `Escape` ferme ; scrim clique ; `inert`/`aria-hidden` sur le panneau fermé.
4. **Transitions de pages / chapitres.**
   - **Pixel shutter** (pages différentes : home ↔ work ↔ about) : canvas 2D plein écran `300×150` étiré ; grille de cellules **22px** ; chaque cellule reçoit un délai = distance radiale depuis le point cliqué (ou centre clavier) `× 5e-4` + ordre **Bayer 4×4** `[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]/16 × .14s` + bruit de Perlin (`noiseAmount .15`, échelle 300) ; couverture : chaque cellule pop en `.27s` easeOutCubic et tire une couleur aléatoire de la palette (blue/red/yellow/pink/cyan/olive) ; le fond papier + `clip-path: circle(coveredRadius)` recouvre l'ancienne page ; **overlap 100 %** → l'uncover démarre quand la couverture est quasi finie ; swap de route avec `swapLead .35s` ; uncover : chaque cellule disparaît en `.34s` easeOutCubic (délai radial `42e-5` + Bayer `.11s`) en révélant la nouvelle page déjà `is-arrived` ; total observé ≈ 1,0–1,3 s (couverture pleine ~450–620 ms ; route changée ~280 ms ; `is-arrived` ~450 ms). Si le menu est ouvert, délai `menuDelay .4s`. Reduced motion : pas de canvas, simple fondu paper `.15s`.
   - **Work → détail (garland handoff)** : la cover cliquée est mémorisée, la page détail monte avec une **FLIP WAAPI** depuis la cover (`translate(dx,dy)→none`, `900ms` ease-smooth), l'overlay `.handoff` (polymère en forme de glyphe du projet, couleur accent) gonfle de ×1 à ×60 en `900ms` ease-smooth jusqu'à couvrir l'écran ; à `arriving` la route change, puis l'overlay s'efface en `400ms` ease-out ; la nouvelle page pose `is-pulled-in` (cover monte `rise-cover .9s` bounce-soft ; cartes en `rise 1.1s` bounce-soft, délai `.55s + i×.12s`, de `translateY(8.75rem) rotate(12deg)` avec overshoot `-3deg`).
   - **Quitter un détail vers Work** : `html.is-leaving` ; les cartes visibles reçoivent `--fall` (distance au bas du viewport + 10 % largeur), `--fall-duration = .5s × √(distance/vh)`, `--fall-delay = ordre inversé × 20ms` ; animation `fall .5s→.55s` ease-gravity (chute + `rotate(6deg)`), panneaux/rail fondus ; navigation après la chute (~600 ms), puis pixel shutter.
   - **Projet suivant (tail pull)** : le poids SVG (couleur accent du suivant) oscille en boucle `3.4s ease-in-out ±3°` ; drag seuil `3rem` (max `7.5rem`, exponentiel), relâcher < seuil = ressort `.7s` ease-bounce ; tap/label = pull. Déclenchement : panneau/rail/titre fondus `350ms`, cartes projetées vers le haut en `700ms cubic-bezier(.6,0,.3,1)` (délai inversé 40 ms), corde étirée, puis handoff polygonal accent `900ms`, nouvelle page `is-pulled-in`.
5. **Scroll et interactions.**
   - **Lenis** (`autoRaf:false`, `lerp .1` par défaut, rAF manuel), scrollbars masquées. Aucun pin, aucun scrub marathon, aucun canvas WebGL pour le scroll.
   - **Garland physique** (détail) : points de corde + intégration Verlet (`gravity 4`, `damping .96`, 30 itérations, sous-pas 1/60 max 3) ; `--tilt` dépend de la vélocité de scroll (`scrollTilt .6`) et d'une aura pointeur (`reach 220px`, `push 11.5`) ; chaque carte a `--rest` alterné (−1.2° / +1.4°) et `--shift` (0 / .25rem) ; carte active = plus proche du centre (`scrollY > 12vh` et distance < 40vh), portée `--focus` interpolée (.12/pas) → rotate = `1deg × (rest×(1−focus) + tilt)`. Carte ouverte au clic : `<dialog>` lightbox (`showModal`, backdrop ink 55 %, fade `.15s`, stage `min(85vw, 85svh×ratio)`, clic quartiers = prev/next, flèches clavier, Échap).
   - **Story steps** : le texte du panneau sticky change selon la carte active (`floor((idx+1)×steps/(cards+1))`) ; crossfade `.3s`, swap `.454s` ease-out, sortie `.15s` ; lignes en masque reveal.
   - **Scroll mobile** : work = carrousel horizontal `scroll-snap-type: x mandatory`, slides `18.5rem`, glissement inertiel custom, press `scale(.97)` `.42s ease-in` / retour `.55s` bounce, « peek » des titres avec masque `linear-gradient` ; détail = flow normal, étapes 2–3 repliées derrière `Read more +` (`grid-template-rows 0fr→1fr` `.454s` ease-out, glyphe +/−, états qui roulent `.405s` exit).
   - **Curseur** : natif. **Trail pixel** : canvas 2D fixe `.fx` (z0, `pointer-events:none`), simulation de fluide + points ; émet de petits carrés multicolores (4,5–7,5px) le long du déplacement pointeur (persistance .955 / .975), avec en home une corde physique en haut (sag, pinch) et un personnage suspendu (non repris).
   - **Scramble texte** : au chargement et au hover (`pointermove` sur titres `.scramble`), les lettres proches (<120px) deviennent des symboles aléatoires (`alpha + -_*+-=`) colorés dans la palette pendant `220–640 ms`, flicker `55 ms`, retour au texte exact.
   - **Color scramble** (paragraphes/labels `data-color-scramble`) : API CSS `::highlight(scramble-*)` ; au passage du pointeur dans un rayon de 10rem, les lettres flickent parmi les 6 couleurs (hold 220–640 ms, flicker 80 ms). Fallback silencieux si l'API manque.
   - **Press** : `[data-press]` scale `.94` en `80ms` ease-out au pointerdown, retour ressort `.5s` bounce au pointerup (reduced : opacité `.6`).
   - **Logo** : clic → les 4 formes sautent (`translateY(-70px)` + squash/stretch, `40%` du keyframe, `.6s` bounce-soft, stagger `80ms`) et se réordonnent horizontalement (`slot` transition `translateX .6s ease-smooth`) ; easter egg à remplacer par notre propre marque.
   - **Covers projets** : mini-scènes procédurales interactives (confettis, arches qui regardent le pointeur, etc.) chargées à la demande quand la ligne est active/visible ; **non reprises**. Aucun shader ni WebGL sur home/work/about/détail : `.fx`, la vague About et le crible sont du canvas 2D ; seules ces scènes de covers utilisent un petit renderer WebGL (quad texturé depuis un dessin 2D).

### 2.3 Reduced motion

Zachelin : durées globales `transition-duration: .2s`, `animation-duration: .01ms`, loader/scene/wave/garland/swipe/lightbox anims désactivées, reveals en fondu `.15s`, panneau menu en fondu `.2s` sans rotation, shell non transformé, shake/parallax stoppés, hover-scramble coupé. **Clone :** loader absent, Lenis off, scroll natif, pas de pixel shutter ni de trail/physique/scramble/hops ; tous les états finaux visibles immédiatement ; filtres/onglets/crible instantanés ; seul un fondu opacity ≤ `.15s` est toléré.

---

## 3. Inventaire de composants et clone de chacun

| # | Composant Zachelin | Comportement / specs | Clone Clery (v14) |
|---|---|---|---|
| 1 | **Shell** (`.site`, `.site__dark`, `.shell`, `.shell__inner`) | Page dans un shell qui glisse au menu ; fond ink derrière ; `is-loading` clip polygon ; `is-arrived`/`is-leaving` pilotent les reveals | Même structure ; `main` unique à 7 chapitres ; fond ink pour menu + chapitres Défense/Contact |
| 2 | **Header fixe** | 12 col ; logo 1/3, cellule identité 4/6, cellule ville/heure 7/9, Menu 12/13 ; 15px ; mobile 2 lignes | Wordmark `cleeryy` + marque pixel maison ; cellule `Clery — rôle` ; cellule `Toulouse — HH:MM CET` (reprend `Clock`) ; Menu à droite |
| 3 | **Logo hop/shuffle** | 4 formes (carré bleu, arche rouge, triangle jaune, rond noir) ; clic = saut 70px + shuffle des slots | Marque originale : **4 carrés-pixels** (ou 7) aux couleurs palette, mot `cleeryy` ; même hop/shuffle `data-press` |
| 4 | **Menu button** | Texte + carré 7px ; hover = remplissage biseauté `skewY(9deg) translateY(105%)` `.5s` smooth, label roule `.5s`, carré pivote 90° scale 1.15 `.5s` bounce, deuxième ligne colorée `--hover-ink` | Même bouton, labels `Menu`/`Fermer` via `ui` ; `--hover-ink` par chapitre |
| 5 | **Menu panel** | Fixe droite 35rem ink, 3 liens 64px (glyph couleur + index serif italique + hop par lettre `.55s` bounce-strong/k×35ms), grille meta 2×2 (langue, dispo, email, réseaux), Close (carré qui pivote) ; scrim, Esc, inert, focus | 7 liens chapitres (taille ajustée ~3rem desktop / 2.25rem mobile pour tenir, ou panneau scrollable) + index 01–07 ; meta : FR/EN, disponibilité, email, CV + GitHub/THM/blog ; mêmes animations |
| 6 | **Footer** | Ligne absolue bas 24px, 15px, opacité .5, `©2026` à gauche (crédit à droite sur About) | Ligne par chapitre : `©2026` + `index / 07` ou `source` (SourceLine) ; crédit en Contact |
| 7 | **PageFx canvas** | Canvas 2D fixe z0 ; fluide + trail de carrés colorés ; en home, corde physique en haut + personnage | Canvas 2D fixe : **trail pixel** court + **corde à 8 nœuds** (les 8 segments) en haut du cover, sensible au pointeur ; pas de mascotte ; pause au repos/onglet caché, off en reduced/tactile |
| 8 | **Loader** | `LoaderWait` (label 2 lignes + carré qui tourne) → `SiteLoader` (tête+arche, corde, clip polygon de la page) ; 4,5–7 s | Loader court ≤1,4 s : 8 carrés s'assemblent en bloc, label `(Chargement)`→`(Bienvenue)` (FR) / `(Loading)`→`(Welcome)` (EN), la page naît du bloc par clip polygon ; fail-safe timeout ; skip reduced |
| 9 | **Reveal lignes** | `.reveal` clip `inset(-.2em -.1em)`, `.reveal__in` translateY `calc(100%+.25em)`→0 `.81s` ease-out, `--d` ; sortie `.405s` ease-exit | Repris tel quel (GSAP ou CSS) pour labels, leads, titres, lignes de listes |
| 10 | **RevealChars** | Chaque lettre dans un masque, entrée `.81s` ease-out `--d = base + k×.03s` | Titres H1/H2 et noms de projets |
| 11 | **ScrambleText** | Symboles aléatoires + couleur palette ; intro par lettre (step 55, base 380, flicker 55) ; burst hover 220–640 ms | Titres de chapitres, liens menu, chiffres clés ; jamais sur du texte long |
| 12 | **ColorScramble** | `::highlight()` sur 6 couleurs ; rayon 10rem ; hold 220+420 ms ; flicker 80 ms | Leads, paragraphes courts, email, labels de groupes ; fallback sans API |
| 13 | **RuleLink / SwapRule / Arrow** | Lien filet 1px min-height 44px ; hover : double filet qui glisse (1s, cubic-bezier(.19,1,.22,1), délai .1s) ; flèche `.6em` translate `.5rem` en `.675s` bounce-strong | Tous les liens d'action (voir projet, copier, réseaux, retour haut) ; réutiliser `Arrow.tsx` redessiné fin |
| 14 | **PageShutter** | Canvas cellules 22px, Bayer 4×4 + bruit + radial, cover .27s / uncover .34s easeOutCubic, couleurs palette | Utilisé pour **chaque saut d'ancre/menu** : couvre → scroll Lenis instantané → uncover → focus titre (`is-arrived` du chapitre ciblé) ; durée cible 550–750 ms ; pointer-events none ; skip reduced |
| 15 | **Garland / Weight / Tail** | Cartes suspendues par un fil 1px + nœud 7px, rotation `--rest` alternée, physique pointeur/scroll ; poids SVG 140px en bas (drag/tap = projet suivant) | Cartes « fiches » du chapitre Travail + **reçu** du chapitre Contact suspendu/incliné (tilt −1.5°, redressé au hover) ; poids/tail détourné en **« Retour en haut »** (corde + nœud + label + flèche) |
| 16 | **Cover figure** | Cover 330×420 sur `--natural-bg`, poster SVG + scène canvas interactive, swap `.3/.5s` bounce ; `--cover-accent` par projet | **ProjectSeal** existant dans un cadre 330×420 `--natural-bg`, accent par projet ; tilt pointeur GSAP (pas de canvas/WebGL) ; swap identique entre les 4 plaques |
| 17 | **Index list** | Lignes `clamp(32px,3.6vw,52px)` ; inactif ink 20 % → actif ink `.3s` ; glyph slide `width 0→.5em` + icon scale(1) rotate(90°) `.5s` bounce ; sous-titre serif `.35s` bounce-soft ; compteur Roll `.6s` bounce-soft | Index des segments (Labo), des groupes (Services), des writeups (Pratique), des projets (Travail) ; couleurs d'inactivité relevées (≥.45 grand texte) |
| 18 | **MetaPairs** | `dl` 2 colonnes (label 5.625rem / valeur) ; reveal dt/dd par paires (pas 45 ms) ; 15px | Labo (nœuds, ports), Défense (agents, tests, jours, CVE), Pratique (date, série, événements), Travail (preuve, stack, licence, état, version), Contact (statut 4 lignes) |
| 19 | **Story steps / About expertise** | Panneau sticky ou liste de boutons `aria-pressed` qui échangent le texte (crossfade .3s, in .454s, out .15s, tint .8s) ; mobile : accordéon « Read more + » `.454s` | Onglets des 4 plaques (Travail) et filtres des 7 groupes (Services) ; même easing ; sur mobile, sections repliables si besoin |
| 20 | **Media / lightbox / vidéos** | Sanity `srcset` lazy (rootMargin 100 %), vidéos muettes loop inline jouées seulement visibles, skeleton sweep 1.2s, dialog lightbox | **Aucun média** : remplacés par figures générées (SVG/canvas/DOM) ; pas de lightbox ; pas de skeleton (pas de chargement distant) |
| 21 | **About band / wave canvas** | Bande ink 456px + canvas « vague de pixels colorés » pleine largeur, palette liée à la ligne active | Bande ink du chapitre **Défense** avec le **crible** 100 cases (data Wazuh) à la place de la vague ; même contraste papier/encre |
| 22 | **Mobile work deck** | Carrousel scroll-snap horizontal, slides 18.5rem, press scale, peek mask, compteur + « Swipe » | Deck horizontal des **4 plaques** sur mobile ; filtres Services scrollables horizontalement |
| 23 | **404** | Plein écran bleu #0a2fff, 404 géant 35rem, carré jaune grincheux, texte serif italique | Non mappé (site one-page, pas de route) ; si une page d'erreur est ajoutée plus tard, reprendre le gabarit avec notre pixel |

---

## 4. Clone page par page : les 7 chapitres de Clery dans la langue de Zachelin

**Règle générale.** Zachelin a 5 gabarits (Home fixe, Work fixe, Détail scrollable, About fixe, 404). Clery n'a qu'une page : chaque **chapitre** emprunte un gabarit et les transitions de route deviennent des **transitions d'ancre** (pixel shutter + reveal `is-arrived` + focus titre). Header, panneau menu, footer et canvas `.fx` persistent. Contenu : uniquement `site.ts`, `services.ts`, `inventory.ts`, `ui/copy.ts` (labels chrome). Un seul `H1` : le claim du cover. Sept `H2` : le nom sur le cover + les 6 titres de chapitres (`site.chapters`).

### 4.1 `cover` — nom + claim + dispo + 4 chiffres ← **Home de Zachelin**

- **Composition** (stage `100svh`, pas de scroll interne) : header. Bloc intro en haut à gauche (x30, y≈190, largeur 330) : label `(Couverture)` + `H2` nom `site.profile.name` (stylé en EB Garamond italique 44px, comme le sous-titre de détail : le nom reste le titre sémantique du chapitre) + ligne dispo `site.profile.availability.line` (15px, opacité ≥.65) + lien CV éventuel via `rule-link`. À droite (x 730–1410, y≈190) : les **4 chiffres** (`site.readings`) en 2×2 ou colonne : chiffre 52–64px tracking −.05em + label 15px + note 15px, séparés par filets 1px. En bas : **H1** pleine largeur `left:30px; right:30px; bottom:3.5rem` en 262px/0.8/−.07em : claim (`site.profile.claim`) en deux segments — sans + **EB Garamond italique** pour la seconde phrase (« Je fais tourner un réseau. *J'apprends à le casser.* » / « I run a network. *I'm learning to break it.* »). Footer `©2026`. Canvas `.fx` : corde à 8 nœuds en haut (y≈150) + trail pixel.
- **Air** : 70 % de vide ; pas de bordure ; titre ancré en bas comme Zachelin.
- **Signature** : claim géant mixte sans/serif + corde de segments réactive + 4 chiffres tabulaires ; scramble couleur au survol du claim et des chiffres.
- **Interaction** : CTA flèche vers `#lab` (lien filet ou flèche 44px) ; CV dans le menu ; hover scramble ; corde au pointeur.
- **Mouvement** : loader court → naissance clip + reveal intro/chiffres/hero par lettres (`1.6s` ease-rule-swap, 30ms) ; pas de parallaxe au scroll (le chapitre sort naturellement).
- **Zachelin** : tout le gabarit Home (tailles 262/104, mélange serif, grille header). **Clery** : claim, chiffres, corde = 8 segments (pas de mascotte).

### 4.2 `lab` — 2 serveurs, 53 invités, 47 services, 8 segments + carte ← **Work index (stage 3 colonnes) de Zachelin**

- **Composition** (stage `min-height: max(100svh,40rem)` ou ~1,1 écran) : header `(Labo) le labo` ; grille 12 : **col 1/3** label `(Le labo)` + `H2` `site.lab.title` (96–128px, tracking −.07em) + lead `site.lab.lead` (20px/27) + `site.lab.hosts` (15px) + meta-pairs (2 nœuds `pve1/pve3`, 4 portes). **col 4/6** : la **carte** `NetworkMap` dans un cadre 330×420 (ou 420×480) fond `--natural-bg`, dessin encre 1px (segments, points invités, portes), légende `site.lab.map.legend` + note « pas une vue en direct ». **col 7/12** : l'**index des 8 segments** : lignes `clamp(28px,3.2vw,44px)` (8 lignes tiennent), glyph carré couleur (une couleur par segment), nom (`segment.name`), sous-titre EB Garamond italique (`VLAN x · n invités`), état actif ink / inactif ≥.45 ; ligne de readout `aria-live` (nom + VLAN + invités + services) en 20px sous l'index ; **meta** 4 chiffres `site.lab.numbers` en bandeau bas de chapitre (chiffre 44–56px + label).
- **Signature** : la carte comme « cover » et les segments comme « index » de Work ; au survol/focus/clic d'une ligne : la bande du segment s'allume (couleur du segment), les autres passent à 25 %, le readout change avec reveal lignes `.454s`.
- **Interaction** : **survol / focus / tap d'un segment = nom** (seule interaction ; pas de toggle avant/après). Lignes = vrais boutons `aria-pressed` ou liste + carte SVG focusable ; readout `aria-live=polite` ; défaut : segment `prod` actif (ou « survolez un segment » + valeurs par défaut).
- **Mobile** : flow vertical : label/titre/lead → carte pleine largeur → readout → 8 lignes (44px+) → 4 chiffres 2×2. Tap = même readout.
- **Mouvement** : reveal global ; tracé SVG (stroke-dashoffset `.8s` ease-out) à l'arrivée ; changement de segment `.3s` ; hover ligne = glyph slide `.5s` bounce + `--color-scramble` sur le nom.
- **Zachelin** : stage Work (intro / cover / index / meta / rule-link). **Clery** : NetworkMap + chiffres réels ; pas de vidéo.

### 4.3 `services` — matrice 47 services / 7 groupes + filtre ← **Index Work + About expertise de Zachelin**

- **Composition** : label `(Les services)` + `H2` `site.services.title` + lead `site.services.lead` (20px) ; **barre de filtre** = « chips » sans pilule, façon lignes/index : `Tous` + 7 groupes (`groups[].label`), chacune avec carré couleur 8px + compteur ; actif = ink + glyph, inactif ≥.6 ; `aria-pressed`. **Matrice** : 2 colonnes desktop (`columns` ou grille 2×N) de 7 blocs groupes (tailles 6/9/7/5/5/9/6 = 47) : en-tête de groupe `(01/07) Médias, jeux & loisirs` (label 15px) + description 15px + lignes de services (min-height 44px, filet 1px bas) : nom 17px Instrument 500 + `line` 15px (ink ≥.65) + marqueurs à droite (carré plein = `exposed` ; point creux/étiquette = `stopped`) ; les 8 `spotlight` portent un carré couleur devant le nom. Compteur géant `47` (chiffre 96–128px, tracking −.05em) à gauche du head qui passe à `n` selon le filtre ; notes `exposedNote`, `stoppedNote` en 15px sous la matrice + source. Mobile : 1 colonne, filtres scrollables horizontalement, lignes 44px+.
- **Signature** : matrice-index à filets, 7 glyphes colorés (chaque groupe a sa couleur de la palette), compteur qui roule (`Roll`).
- **Interaction (unique)** : filtre par groupe ; `Tous` = 47 lignes ; transition : lignes sortantes `opacity .15s`, entrantes reveal `.454s` ease-out (ou `height` `.35s`) ; compteur animé ; `aria-live` sur le compteur. Pas de recherche, pas de tri.
- **Mouvement** : reveal à l'entrée ; hover ligne = nom passe ink + filet qui glisse (SwapRule) ; `--color-scramble` sur les titres de groupes uniquement.
- **Zachelin** : index glyphé + liste expertise (About) + swap copy. **Clery** : 47 lignes, contraste AA (pas d'inactif à 20 % sur du texte informatif).

### 4.4 `defense` — Wazuh SIEM, 14 700 → 2 940, sauvegardes, accès/SSO, CVE 9.8 ← **Bande ink d'About + pixel grid + Story steps**

- **Composition** : **bande pleine largeur fond ink, texte paper** (comme `.about__band`), ~1,3 écran. Haut (grille 12) : **col 1/5** label `(Défense)` + `H2` `site.defense.title` (paper) + lead `site.defense.lead` (20px/27, Wazuh nommé + défini) + gros chiffres `14 700 → 2 940` (clamp 56–112px, tracking −.05em, paper/serif?) + `−80 %` en red/olive (grand) + mini meta-pairs (28 agents, 5/5 tests, 14 jours muet). **col 5/10** : le **crible** — grille 10×10 de carrés 28–36px (paper sur ink), cliquable (`aria-pressed`), qui passe de 100 cases à 20 (80 cases à opacité .12 ou retirées par vagues Bayer `.014s`/case) ; readout `aria-live` (« 14 700 → 2 940 alertes, −80 % »). **col 10/12** : légende (1 case = 147 alertes). **Bas** : les 4 blocs `site.defense.blocks` (`wazuh`, `backups`, `access`, `cve`) en 4 colonnes (2×2 mobile) séparées par filets paper 16 % : `(01/04)` + carré couleur + titre 20px + corps 15px/1.4 paper ≥.8 ; le bloc CVE affiche `9.8` en grand + étiquette « mitigation provisoire » (bordure 1px paper/red). Source en pied de bande.
- **Signature** : le crible 100 cases (pixels data-driven, écho au shutter/lignes pixels) + les chiffres géants + l'inversion papier/encre.
- **Interaction** : un seul toggle (crible) ; hover pointeur ; `aria-pressed`, `aria-live`.
- **Mouvement** : à l'entrée, les cases s'impriment en ordre Bayer (`0.02s` stagger max, `.3s` ease-out) ; toggle : 80 cases s'effacent en `.35s` ease-out par bandes, les 20 restantes passent en paper/rouge ; chiffres en RevealChars ou Roll ; reduced = instantané.
- **Zachelin** : bande ink + canvas pixels d'About, meta-pairs, story blocks. **Clery** : 100 cases = 100 % données Wazuh ; pas de vague décorative.

### 4.5 `practice` — THM top 2 % (daté), 8 writeups, THCon 2025, CPTS ← **Detail/About éditorial + Index Work**

- **Composition** : papier. Grille 12 : **col 1/5** label `(La pratique)` + `H2` `site.practice.title` + lead ; énorme **`2 %`** (clamp 96–180px, tracking −.05em, « top » en label) + sous-titre EB Garamond italique `TryHackMe` 44px ; meta-pairs : `rankOn` (relevé le 14/12/2026), `streak`, `events`, `ctf`. **col 6/12** : les **8 writeups** (`inventory.security` writeups, liens réels) en index : lignes 44px+, titre 24–30px (Instrument 500), numéro `01–08` serif italique 20px, sous-titre serif italique (sujet/événement) à droite, glyph carré couleur ; hover/focus : ligne ink (les autres ≥.5), glyph slide `.5s` bounce, SwapRule 1s, flèche `.675s`. En bas : deux blocs meta `THCon 2025` / autres événements + **CPTS** avec étiquette `en cours — examen pas passé` (carré jaune, pas de fausse barre de progression) ; source.
- **Signature** : le `2 %` géant + l'index des writeups ; scramble sur le chiffre et le titre.
- **Interaction** : liens writeups/événements/CPTS uniquement.
- **Mouvement** : reveal d'entrée ; hover rule-swap + glyph ; aucun pin.
- **Zachelin** : lignes index Work + sous-titres serif + meta-pairs de détail. **Clery** : 8 writeups et statuts réels.

### 4.6 `work` — 4 plaques (ludex, fleett, calque, cipherbot) + annexe 20 dépôts ← **Work index + Detail (tabs) + deck mobile**

- **Composition** (stage façon Work, ~1,5–1,9 écran avec annexe) : label `(Projets)` + `H2` `site.work.title` + lead `site.work.lead` (« 4 pièces, 4 problèmes différents. »). Grille 12 : **col 1/4** : titre/lead + compteur `Roll` `01/04`. **col 4/7** : **figure de couverture 330×420** fond `--natural-bg` contenant le `ProjectSeal` du projet actif (SVG généré, 100–140px) + accents couleur (ludex = blue, fleett = pink, calque = yellow, cipherbot = olive) + micro-parallaxe pointeur GSAP ; swap de couverture `opacity .3s + scale .94→1 .5s` bounce. **col 7/13** : liste des **4 plaques** en index : lignes `clamp(36px, 4.2vw, 64px)` (ludex, fleett, calque, cipherbot), glyph carré couleur, sous-titre serif italique (claim court ou `release.version · commits`), ligne active ink ; **panneau de plaque** (onglet, sous la liste ou en meta-pairs) : claim (20px/27), `preuve` (15px tabular), meta-pairs `stack`, `licence`, `état`, `version`, `dépôt` (RuleLink vers `project.href`). Les 4 plaques sont de vrais onglets ARIA (`role=tablist`/`tab`/`tabpanel`, `aria-selected`, flèches clavier + clic/tap, hover en bonus) → aucune info hover-only ; le panneau est toujours imprimé pour l'onglet actif. **Annexe** : `site.work.annex` (titre, note, featuredLabel) + **20 dépôts** (`inventory.annex.rows`) en 2 colonnes (1 mobile), lignes 40–44px `index · nom (500) · année` + claim 15px + filet 1px ; les 4 dépôts plaqués portent un carré couleur ; hover/focus d'une plaque met sa ligne d'annexe en ink et les autres à ≥.5 (correspondance conservée). Source en pied.
- **Mobile** : le stage devient **deck horizontal scroll-snap des 4 plaques** (slide ~18.5rem : cadre `ProjectSeal` + nom + sous-titre serif + compteur `01/04` + « Glisser ⇄ », press scale `.97`) ; sous le deck, le panneau de la plaque active (tous les faits imprimés) ; puis l'annexe 1 colonne.
- **Signature** : ProjectSeal en cover + index 4 plaques + annexe 20 lignes ; seule la couleur change par projet.
- **Mouvement** : reveal d'entrée ; changement d'onglet = swap cover `.3/.5s` bounce + lignes du panneau reveal `.454s` ; hover index `.3s` + glyph `.5s` bounce ; RuleLink 1s ; physique désactivée (pas de corde pour les plaques, sauf reçu).
- **Zachelin** : stage Work 3 colonnes + détail (meta-pairs, story) + deck mobile. **Clery** : 4 plaques et 20 dépôts, seals générés, aucun canvas/WebGL.

### 4.7 `contact` — email + copier, CV, github, thm, blog, statut 4 lignes, reçu ← **About band + Home footer + Detail tail**

- **Composition** : **bande ink plein écran** (min-height ~1,1 écran) + footer bas. Grille 12 : **col 1/6** label `(Contact)` + `H2` `site.contact.title` (paper) + lead 20px + **email géant** `clery.arqueferradou@gmail.com` (clamp 28–56px, Instrument 500, tracking −.04em, `<wbr>` après `@`, hover SwapRule + color-scramble) + bouton **copier** (CopyEmail existant, label `copier/copié`, aria-live, style RuleLink) + rangée de liens `CV (PDF)`, GitHub, TryHackMe, Blog (15px, séparés par `|`, filets 1px, hover swap) + meta-pairs statut 4 lignes (`école`, `début`, `lieu`, `rythme`). **col 6/13** : le **reçu** (`site.contact.docket` : 6 lignes, total `la lettre 01`, tampon `complet`, note, code-barres pixels) sur papier `#f4f3ee`, dans une **carte suspendue inclinée −1.5°** (comme une carte garland) qui se redresse au hover/focus et suit la physique de scroll (amplitude faible) ; dessous, le **tail** « Retour en haut » (corde 1px + nœud 7px + label + flèche ↑, clic = ancre `#cover` via pixel shutter). Bas de bande : crédit « Conçu et codé par Clery » / `©2026` + `site.contact.source`.
- **Signature** : le reçu-papier sur encre + l'email géant + le tail retour.
- **Interaction** : copier email (retour visuel 1,4 s), liens externes, CV, retour haut.
- **Mouvement** : reveal ; carte reçu qui s'incline/se redresse (physique/scroll) ; hover rule-swap ; scramble sur l'email.
- **Zachelin** : bande sombre About + footer crédit/copyright + Home title mixte + tail. **Clery** : reçu et coordonnées.

### 4.8 Substituts des médias Zachelin (aucune image, aucune vidéo, aucun stock)

| Artefact Zachelin | Substitut Clery (100 % généré, sans dépendance) |
|---|---|
| Photos/vidéos Sanity des cartes projets | Aucune ; la « carte » devient une **fiche** typographique (claim + preuve + meta) sur fond `--card` ; le cadre 330×420 reçoit `ProjectSeal` / `NetworkMap` |
| Scènes canvas des covers projets (confettis, arches, etc.) | `ProjectSeal` + 4–8 carrés pixels palette animés par GSAP au hover/à l'onglet (translation/scale, 0,3–0,5 s) ; tilt pointeur léger |
| Mascotte + corde + soleil | **Corde à 8 nœuds** (segments) sur canvas 2D `.fx`, sans personnage ; le loader assemble 8 pixels ; le 404 (non mappé) utiliserait un pixel carré triste dessiné maison |
| Vague de pixels d'About | **Crible 100 cases** (Défense) piloté par les données Wazuh |
| Lightbox / vidéos | Supprimés (aucun média à agrandir) ; le CV reste un lien PDF direct |
| Logo 4 formes | Marque pixel maison : mot `cleeryy` + 4 carrés palette (ou 8) avec hop/shuffle |
| Wave skeleton / sweep | Supprimé (pas de chargement distant) |

---

## 5. Ce qui est réutilisé du code actuel

| Existant (`/root/portfolio`) | Sort | Détail |
|---|---|---|
| `src/content/inventory.ts`, `site.ts`, `services.ts` | **Gardés tels quels** | Source unique des faits/phrases ; `site.ts` porte déjà les 7 chapitres (`chapters`, `profile`, `readings`, `lab`, `services`, `defense`, `practice`, `work`, `contact`), `services.ts` porte `groups` (7), `services` (47), `spotlight` (8), `serviceTotals` (groups 7, total 47, exposed 35, stopped 3). Ne jamais typer un chiffre dans un composant. |
| `src/lib/i18n.tsx`, `format.ts`, `typo.ts` | **Gardés** | `pick`, `useLang`, `digits`, `slashDate`, `dropPercent`, `fr()` (espaces insécables). Langue dans le menu ; routes non concernées (une page). |
| `src/lib/anchors.ts` | **Gardé + étendu** | 7 ancres ; `scrollToAnchor` déclenche le pixel shutter (cover → scroll instantané Lenis → uncover → focus `<id>-title`), `initAnchorHash`, fallback natif. |
| `src/lib/scroll.ts`, `motion.ts` | **Gardés/ajustés** | Lenis (reprendre config simple : `autoRaf:false` ou rAF existant) ; `stop/start` pour le menu ; `effectiveReduced()` partout. |
| `src/lib/currentSection.ts` | **Gardé + adapté** | Pilote la cellule header (`(chapitre)` + titre), l'état actif du menu, le thème paper/ink (Défense, Contact) et le rejeu `is-arrived` par chapitre. |
| `src/lib/chapters.ts` | **Réécrit** | 7 ids alignés sur `site.chapters` ; `chapterRef` 01–07. |
| `NetworkMap.tsx` | **Gardé, restylé** | SVG inventaire (8 segments, 53 points, 4 portes) ; retirer le toggle avant/après si la carte ne sert qu'à « survol/tap = nom » ; intégrer sélection + readout ; palette encre/paper + une couleur par segment. |
| `NoiseScreen.tsx` + `bayer.ts` | **Gardé, restylé** | 100 cases = 147 alertes, 80 cases éteintes, `aria-pressed` + `aria-live`, ordre Bayer réutilisé pour le stagger ; rendu en carrés paper sur bande ink. |
| `CopyEmail.tsx` | **Gardé** | Clipboard + fallback + `copié` 1,4 s + `role=status` ; habillage RuleLink. |
| `ProjectSeal.tsx` | **Gardé** | Devient la figure 330×420 des 4 plaques (couleur accent par projet), pas de refonte du générateur. |
| Reçu / docket (dans `Contact.tsx`) | **Gardé** | Données `site.contact.docket` + `receipt` ; restylé en carte papier inclinée sur bande ink. |
| `SourceLine.tsx`, `LangSwitch.tsx`, `Arrow.tsx`, `SplitText.tsx` | **Gardés/restylés** | `SourceLine` en label discret ; `LangSwitch` en paire `EN/FR` du panneau ; `Arrow` redessiné fin (0.6em) ; `SplitText`/masques réutilisés pour `RevealChars`. |
| `StatusStamp.tsx`, `Cartouche.tsx` (lectures) | **Adaptés** | Tampon `complet` du reçu uniquement ; les 4 chiffres du cover deviennent une grille de lectures (sans cartouche crème). |
| `RepoAnnex.tsx`, `Plate.tsx` | **Structure gardée, rendu réécrit** | 20 lignes annexe / 4 plaques transformées en onglets + fiche. |
| `RailNav` + `rail.css` | **Supprimés** | Remplacés par header fixe 12 col + panneau latéral droit. |
| `MenuOverlay` (ancien) + `menu.css` | **Remplacés** | Nouveau panneau 35rem ink ; on garde la logique dialog/focus trap/Esc/scroll lock/retour focus. |
| `Clock` (rail vertical) | **Absorbé** | L'heure Europe/Paris reste (même logique minute), affichée dans la cellule header `Toulouse — HH:MM CET`. |
| `FactMarquee` + `marquee.css` | **Supprimés** | Zachelin n'a pas de marquee. |
| `Footer` noir + `footer.css` | **Supprimés** | Remplacés par footer ligne par chapitre + crédit Contact. |
| `Motif.tsx` (rayures brisées), styles Monument (`tokens/base/chapter`, coins clip-path, tampons, `cover/network/security/work/contact` CSS) | **Supprimés** | Remplacés par les tokens et composants Zachelin (sections renommées : `cover`, `lab`, `services`, `defense`, `practice`, `work`, `contact`). |
| `SegmentLedger`, `SegmentChip`, `OpLog`, accordéon contact, `Cartouche` crème | **Supprimés** | Hors périmètre 7 chapitres (lab = carte + readout ; services = matrice ; contact = bande + reçu). |
| `public/og.jpg` | **À régénérer** | 1200×630 depuis le cover EN après build (papier, claim géant, corde de pixels). |
| `index.html` | **À mettre à jour** | Titre/description conservés ; Google Fonts Instrument Sans + EB Garamond Italic (preload) ; `theme-color` `#f4f3ee` ; noscript restylé papier/encre ; OG meta. |
| `src/main.tsx` | **Gardé** | Ordre CSS (tokens/base/typo avant App) ; init motion/scroll ; `LangProvider`. |

---

## 6. Contraintes

- **FR/EN** : tout le texte vient de `site.ts`/`services.ts`/`inventory.ts` via `pick` ; labels chrome (Menu, Fermer, Copier, Glisser, Lire plus, `(Chargement)`, `(Bienvenue)`, etc.) dans `ui/copy.ts` en FR + EN ; `LangSwitch` dans le panneau ; `<html lang>` ; dates `slashDate`, milliers `digits` ; tester les deux langues (les libellés de chapitres changent : `le labo/the lab`, `les services/services`, `défense/defense`, `pratique/practice`, `projets/work`, `contact/contact`).
- **Reduced motion = états finaux** : pas de loader, pas de Lenis (scroll natif), pas de pixel shutter, pas de trail/corde/physique, pas de scramble/hops, pas de rolling digits ; révélations en fondu ≤ .15 s ou directement finales ; filtres/onglets/crible instantanés ; menu en fondu ; tous les contenus visibles sans animation.
- **390 px d'abord** : concevoir mobile (marge 20px, gouttière 12px, header 2 lignes, menu plein écran scrollable, deck horizontal Travail, filtres Services scrollables, lignes 44px+) puis 768 et 1440. Un seul breakpoint `767px` comme la référence (mais root 16px à 768, pas 8,5px). Tester débordement horizontal à 390 et 768.
- **Un seul H1 + sept H2** : H1 = claim du cover ; H2 = nom du cover + les 6 titres de chapitres ; pas de saut de niveau ; titres de blocs en `<h3>` ou `<p>` stylés ; ancres = `#cover #lab #services #defense #practice #work #contact` avec focus sur le titre après transition.
- **Polices libres uniquement** : Instrument Sans (variable) + EB Garamond Italic, Google Fonts/OFL, préchargées, subset latin + latin-ext, accents FR vérifiés ; fallback métrique (`size-adjust`/local Helvetica) pour CLS 0 ; zéro UWT Grotesk/Neue Haas.
- **Zéro dépendance nouvelle** : React 19 + Vite + TS + GSAP + Lenis uniquement. Canvas 2D natif et CSS ; pas de WebGL, pas de Three, pas de Framer Motion, pas de lib de carrousel, pas de lib de scramble.
- **Zéro contenu/asset copié** : aucun texte, label, titre de projet, alt, logo, mascotte, corde-personnage, illustration, vidéo ou image de kenyzachelin.com ; pas de copie de CSS/JS ; uniquement les patterns mesurés et nos artefacts générés (NetworkMap, ProjectSeal, crible, corde de segments, pixels).
- **CLS 0** : fonts préchargées + fallback métrique ; loader/overlays en `position:fixed` ; canvas `.fx` fixe avec dimensions explicites ; figures à ratio réservé (330×420, 10×10) ; reveals par `transform`/`clip-path`/`opacity` uniquement ; pas d'images distantes ; mesurer avant/après.
- **Accessibilité** : focus visible 2px (blue sur papier 6,6 ; paper ou yellow sur encre — le blue/encre de la référence échoue à 2,63) ; cibles ≥ 44×44 ; contrastes AA (voir §1.1) ; menu `role=dialog`, `aria-modal`, `inert`, focus piégé, Échap, scrim, retour focus ; `aria-pressed` filtres/crible, `aria-live` compteurs/readout/copier ; aucune information hover-only (onglets Travail au clic/clavier, readout Labo par défaut, faits imprimés) ; textes scramble : garder le texte accessible (sr-only/aria-label) et ne jamais scrambler un paragraphe.
- **Performance / bundle** : JS ≤ build actuel (~300 Ko brut / ~90 Ko gz) ; CSS ~60 Ko ; 2 woff2 préchargés (~40–60 Ko) ; pas d'image ; un seul rAF (Lenis + trail éventuellement fusionnés), canvas en pause hors écran/onglet caché ; `prefers-reduced-motion` coupe tout ; OG 1200×630 régénéré après build.
- **Longueur de scroll** : viser ≤ 10–11 écrans desktop (1440×900, ~9 000 px) : cover 1 · lab 1,1 · services 1,8 · defense 1,4 · practice 1,1 · work 1,8 · contact 1,2 ≈ 9,4 ; mesurer `scrollHeight` en Playwright ; la matrice Services est le seul chapitre dense (2 colonnes desktop, 1 mobile ; filtre disponible).
- **Validation** : `pnpm typecheck`, `pnpm lint`, `pnpm build` verts ; Playwright 1440×900, 768×1024, 390×844 en FR, EN et `reduced-motion` ; ancres + focus, menu (Échap, focus trap, scroll lock, retour focus), onglets Travail, filtre Services, crible Défense, copier email, `H1/H2`, overflow 390, CLS 0, zéro erreur console ; captures dans `.playwright-mcp/shots/v14/`.

---

## 7. Risques et garde-fous

| Risque | Garde-fou / vérification |
|---|---|
| **Le flashy casse la lecture** (la référence elle-même met ses labels à opacité .5 = 3,55:1 et ses lignes inactives à 20 % = 1,55:1) | Relever les opacités : labels ≥ .65, lignes inactives ≥ .45 pour grand texte (≥24px) et ≥ .65 sinon ; jamais de bleu sur encre ; jaune/rose/cyan/olive en glyphes/aplats seulement ; rouge en texte papier ≥ 24px ; script de contraste sur tous les couples + revue visuelle des 7 chapitres. |
| **Le loader retarde le contenu** (référence ≈ 4,5–7 s avant hero complet) | Loader ≤ 1,4 s, contenu rendu dans le DOM dès le départ, aucun `opacity:0` permanent sans animation de secours, timeout failsafe 3 s, skip total en reduced motion ; mesurer le temps jusqu'à hero lisible (cible ≤ 2,2 s). |
| **Le pixel shutter bloque ou déroute** (scroll lock persistant observé après menu → route chez la référence) | Overlay `aria-hidden`, `pointer-events:none`, durée ≤ 700 ms, nettoyage garanti dans `finally`, fallback scroll natif si GSAP absent ; toujours retirer `menu-open`/`is-locked` après fermeture (tester : ouvrir menu → cliquer chapitre → vérifier scroll, hash, focus, classes résiduelles). |
| **Physique / canvas = jank et batterie** | Pas de verlet complet : corde du cover et inclinaison du reçu en GSAP/quickTo ou petit ressort borné ; canvas DPR ≤ 2 (≤1,5 mobile), pas de trail sur pointeur grossier/reduced, pause quand `document.hidden` ou hors viewport, un seul ticker ; mesurer long tasks / FPS au scroll. |
| **Scroll qui n'en finit pas** (47 services + 20 dépôts + 4 plaques) | Budget par chapitre ; Services en 2 colonnes desktop (blocs groupes 6/9/7/5/5/9/6), lignes 44px ; annexe 2 colonnes ; pas de pin ; `scrollHeight ≤ 10 000 px` à 1440×900 ; si dépassement, réduire les airs avant de masquer de l'info. Mobile : accepter ~2,5–3 écrans pour Services mais garder le filtre visible et les lignes compactes. |
| **Mobile** : menu 7 liens à 64px déborde, deck horizontal, hover-only | Menu mobile 7 liens à ~36px + gaps réduits ou panneau scrollable ; cibles 44px ; deck Travail : scroll-snap + bouton/label cliquable (pas de swipe obligatoire pour accéder à une plaque : panneau actif imprimé sous le deck + onglets accessibles) ; readout Labo mis à jour au tap ; tester 390 et 768. |
| **Scramble / highlight illisible ou inaccessible** | Scramble limité aux titres/liens/chiffres (jamais les paragraphes) ; texte réel conservé dans le DOM (sr-only/aria-label) et restauré après burst ; ColorScramble en amélioration progressive (`CSS.highlights`), sinon rien ; pas de scramble au focus clavier ; vérifier FR accents (É, Œ, ç) dans les polices et pendant le scramble. |
| **Polices** : Instrument Sans ≠ UWT Grotesk | Calibrer tailles/tracking à l'œil sur les captures (H1 262px desktop / 104px mobile ; vérifier la largeur du claim FR/EN et les retours à la ligne) ; précharger, mesurer CLS 0 ; tester accents FR/EN ; ne pas charger de graisses inutiles (500 par défaut, 400/600 si besoin). |
| **Confusion clone / copie** | Interdire toute reprise de texte, label, nom de projet, logo, mascotte, corde-personnage, images, vidéos, CSS/JS ; marque pixel, corde à nœuds, figures et loader conçus maison ; sources dans `ui/copy.ts`/`site.ts` ; relire les captures avant/après pour vérifier qu'aucun artefact Zachelin n'a été importé. |
| **Contenu en cours de stabilisation** (`site.ts`/`services.ts` écrits par une autre lane) | Lire les clés, ne jamais coder en dur un chiffre ou un titre ; `services.ts` : 47 services / 7 groupes / 35 exposés / 3 arrêtés / 8 spotlight ; `site.contact.docket` etc. ; `typecheck` attrape les dérives de clés ; ne pas éditer ces fichiers. |
| **Régression des acquis v12** | Conserver `anchors.ts` (focus titre), focus ring 2px, cibles 44px, `prefers-reduced-motion`, i18n FR/EN, structure H1+7 H2, `inventory` comme seule source ; tests Playwright dédiés ; pas de hash cassé, pas de focus perdu après transition. |

---

## Annexe — preuves dans `.playwright-mcp/ref-v14/zachelin/`

- **Home** : `desktop-intro-*.png`, `loader-0250/1000/1600/2200/3100/4000/5400ms.png`, `desktop-mouse-moved.png`, `home-pixel-trail.png`, `home-scramble-hover.png`, `home-scramble-title.png`, `mobile-home-settled.png`.
- **Menu** : `desktop-menu-open.png`, `desktop-menu-hover.png`, `menu-open-settled.png`, `menu-hover-hop-120ms.png`, `mobile-menu-settled.png`.
- **Work** : `desktop-work-top.png`, `desktop-work-hover-agorespace.png`, `work-cover-0…8-*.png` (9 covers), `mobile-work-settled.png`, `mobile-work-scroll-*.png`.
- **Détail** : `desktop-detail-arrived.png`, `desktop-detail-story-0/700/1400/1900.png`, `desktop-project-scroll-00…06-*.png`, `desktop-detail-lightbox.png`, `desktop-detail-tail-hover/drag.png`, `mobile-project-top.png`, `mobile-project-scroll-*.png`, `mobile-detail-top-collapsed.png`, `mobile-detail-expanded.png`.
- **Transitions** : `route-home-to-work-0120…1800ms.png`, `desktop-work-transition-450ms.png`, `desktop-project-transition-80…750ms.png`, `route-detail-to-work-fall-200/350/500ms.png`, `route-detail-next-0080…0900ms.png`.
- **About / 404** : `desktop-about-top.png`, `desktop-about-hover-row.png`, `desktop-about-hover-row2.png`, `mobile-about-top.png`, `mobile-about-scroll-*.png`, `desktop-404-settled.png`, `mobile-404-settled.png`.
- **Polices** : `../font-test.png` (Instrument Sans + EB Garamond italic, accents FR).
