import type { Bi } from '../lib/i18n'
import { fr } from '../lib/typo'

/* ============================================================================
   inspirations.ts — data for the /inspirations page
   ----------------------------------------------------------------------------
   Every reference collected by Clery and during the onepagelove.com,
   mesh3d.gallery, desengs.com and klikkentheke.com watch on 17 and 18 December
   2026 (INSPOS-V24.md), sorted into six thematic groups.

   Rule: we copy mechanics, never a style, a text or an asset. `what` states
   what the reference does; `take` states what we borrowed or could borrow.

   The five X links point to the authors' profiles: INSPOS-V24.md records the
   handles and the decoded post text, not the individual post URLs.
   ========================================================================== */

export type InspirationEntry = {
  name: string
  url: string
  /** What the reference does, factually, in one or two lines. */
  what: Bi
  /** What we borrowed or could borrow. */
  take?: Bi
}

export type InspirationGroupId =
  | 'intro-da'
  | 'cursor-sound'
  | 'cards'
  | 'carousels'
  | 'diagrams-bento'
  | 'galleries-tools'

export type InspirationGroup = {
  id: InspirationGroupId
  label: Bi
  entries: InspirationEntry[]
}

export type Inspirations = { groups: InspirationGroup[] }

export type InspirationsCopy = { title: Bi; lead: Bi; note: Bi }

const bi = (en: string, frText: string): Bi => ({ en, fr: fr(frText) })

export const inspirations: Inspirations = {
  groups: [
    { id: 'intro-da', label: bi('Intro & art direction', 'Intro & direction artistique'), entries: [
      { name: 'fineacts.co', url: 'https://fineacts.co/',
        what: bi('Landing whose giant FINE ARTS letters rise with a wave of tilt before a curtain takes over.',
          'Landing dont les lettres géantes FINE ARTS montent avec une vague d’inclinaison avant qu’un rideau prenne le relais.'),
        take: bi('Adopted for the CLÉRY intro: letters rise one by one, tighten, then hand over to the 8-pixel loader.',
          'Adopté pour l’intro CLÉRY : les lettres montent une à une, se resserrent, puis laissent place au loader 8 pixels.') },
      { name: 'sybiosme.com/en', url: 'https://sybiosme.com/en',
        what: bi('Very animated one-page: 14 canvases, 10 fixed elements, scroll effects and titles that duplicate themselves.',
          'One-page très animé : 14 canvas, 10 éléments fixes, effets au scroll et titres qui se dupliquent.'),
        take: bi('Energy reference for the cover.', 'Référence d’énergie pour la couverture.') },
      { name: 'ofici.studio', url: 'https://ofici.studio/',
        what: bi('Spanish editorial typography with numbered sections (01 · QUÉ HACEMOS) and a long scroll.',
          'Typographie éditoriale espagnole avec sections numérotées (01 · QUÉ HACEMOS) et scroll long.'),
        take: bi('Editorial rhythm reference.', 'Référence de rythme éditorial.') },
      { name: 'typewave.blendmodes.com', url: 'https://typewave.blendmodes.com/',
        what: bi('Interactive type scale: a slider of sizes updates the previews live.',
          'Échelle typographique interactive : un curseur de tailles met à jour les aperçus en direct.'),
        take: bi('Idea for an interactive module: one control that changes a demo in real time, like the Services matrix.',
          'Idée de module interactif : un réglage qui change une démo en direct, comme la matrice Services.') },
      { name: 'muesli.ing', url: 'https://muesli.ing/',
        what: bi('Clean landing with cards carrying badges and names.', 'Landing propre avec des cartes à badges et à noms.'),
        take: bi('Reference for tidy badge cards.', 'Référence de cartes à badges soignées.') },
      { name: 'badgey (apps.marcoluthi.com/badgey)', url: 'https://apps.marcoluthi.com/badgey',
        what: bi('Clean landing with cards carrying badges and names.', 'Landing propre avec des cartes à badges et à noms.'),
        take: bi('Compact way to present a catalogue of small entries.', 'Façon compacte de présenter un catalogue de petites entrées.') },
    ] },

    { id: 'cursor-sound', label: bi('Cursor & sound', 'Curseur & son'), entries: [
      { name: 'elizapa.com (home + works)', url: 'https://elizapa.com/',
        what: bi('Home and works share a fixed film-grain layer, an SVG arrow cursor and a 25 ms click on hover of selectable elements.',
          'Accueil et works partagent un grain de film fixe, un curseur flèche SVG et un clic de 25 ms au survol des éléments sélectionnables.'),
        take: bi('Adopted: grain tile in overlay, arrow cursor over the point, click sound on pointerenter with a Menu toggle.',
          'Adopté : tuile de grain en overlay, flèche par-dessus le point, son au pointerenter avec un toggle dans le Menu.') },
      { name: 'inspora.design/posts/glyphblue', url: 'https://inspora.design/posts/glyphblue',
        what: bi('Small white glyphs slide over a colour card and trace card shapes around the cursor.',
          'De petits glyphes blancs glissent sur une carte couleur et dessinent des formes de carte autour du curseur.'),
        take: bi('Ambience idea for the cover or Services: a grid of glyphs reacting to the cursor.',
          'Idée d’ambiance pour la couverture ou Services : une grille de glyphes qui réagit au curseur.') },
    ] },

    { id: 'cards', label: bi('Cards & transitions', 'Cartes & transitions'), entries: [
      { name: 'contentarchitecture.dev/#showcase', url: 'https://contentarchitecture.dev/#showcase',
        what: bi('Showcase where the hover meta card follows the cursor with a delay and stays visible from one item to the next, morphing organically (size and crossfade, no flash).',
          'Showcase où la carte de méta au survol suit le curseur avec un retard et reste affichée d’un élément au suivant, en se transformant organiquement (taille et fondu croisé, sans flash).'),
        take: bi('Rule for Services, Lab and Work hover cards, plus a 0.5 s crossfade from encoded render to final image on posters.',
          'Règle pour les cartes de survol Services, Labo et Projets, plus un fondu croisé de 0,5 s du rendu encodé vers l’image finale sur les affiches.') },
      { name: 'inspora.design/posts/interactive-folder-cards', url: 'https://inspora.design/posts/interactive-folder-cards',
        what: bi('Grid of translucent folder cards; opening one fans its rounded overlapping photos out with a spring.',
          'Grille de cartes dossier translucides ; à l’ouverture, les photos arrondies superposées s’éventent avec un ressort.'),
        take: bi('Idea for Services modules: a module opens into a fan instead of a plain card.',
          'Idée pour les modules Services : un module s’ouvre en éventail plutôt qu’en simple fiche.') },
      { name: 'X @stephenkelman', url: 'https://x.com/stephenkelman',
        what: bi('Grid of six colour poster sheets.', 'Grille de six feuilles d’affiches en couleur.'),
        take: bi('Inspiration for the projects or annex grid if posters stay.', 'Inspiration pour la grille de projets ou d’annexe si on garde des affiches.') },
      { name: 'X @YousufSoomroDev', url: 'https://x.com/YousufSoomroDev',
        what: bi('Post on typographic text effects, summed up as the web sleeps on text effects.',
          'Post sur les effets de texte typographiques, résumé par l’idée que le web dort sur les effets de texte.'),
        take: bi('For the CLÉRY intro and the statement chapter.', 'Pour l’intro CLÉRY et le chapitre « en clair ».') },
    ] },

    { id: 'carousels', label: bi('Carousels & 3D', 'Carrousels & 3D'), entries: [
      { name: 'herasymenkox.com (layout 2)', url: 'https://herasymenkox.com/',
        what: bi('Three.js carousel of cards on a 3D ring with a full-screen shader transition (displacement map, RGB shift, zoom on uProgress), buttons 01|02|03 top right.',
          'Carrousel three.js de cartes sur un anneau 3D avec transition shader plein écran (carte de déplacement, décalage RGB, zoom sur uProgress), boutons 01|02|03 en haut à droite.'),
        take: bi('Tested as variant D of /apercu-projets.', 'Testé comme variante D de /apercu-projets.') },
      { name: 'X @eduardbodak', url: 'https://x.com/eduardbodak',
        what: bi('Slider text computed every frame from the slider position (slot = index - position, translateY(slot * 120px), eased opacity) instead of an independent animation.',
          'Texte du slider calculé à chaque frame depuis la position (slot = index - position, translateY(slot * 120px), opacité adoucie) au lieu d’une animation indépendante.'),
        take: bi('Rule for project carousel labels: text attached to scroll and drag, never desynchronized.',
          'Règle pour les libellés des carrousels Projets : texte solidaire du scroll et du drag, jamais désynchronisé.') },
      { name: 'X @Wuraoladesigns', url: 'https://x.com/Wuraoladesigns',
        what: bi('Slider of one tree evolving month by month, one illustration per month: a slider used as a timeline.',
          'Slider d’un arbre qui évolue mois par mois, une illustration par mois : le slider comme frise.'),
        take: bi('Idea for a journey timeline (2020 to 2026) or for the defense layers.',
          'Idée pour une frise « parcours » (2020 à 2026) ou pour les couches de défense.') },
      { name: 'premotio.com/#library', url: 'https://premotio.com/#library',
        what: bi('Category list pinned on scroll, active line marked by a sliding arrow; sticky stage and stepped opacities measured in PREMOTIO-REF.md.',
          'Liste de catégories épinglée au scroll, ligne active marquée par une flèche qui glisse ; scène sticky et opacités par palier mesurées dans PREMOTIO-REF.md.'),
        take: bi('Tested on the Work chapter, abandoned for the v24 project mockups.',
          'Testé sur le chapitre Projets, abandonné pour les maquettes Projets de la v24.') },
    ] },

    { id: 'diagrams-bento', label: bi('Diagrams & bento', 'Diagrammes & bento'), entries: [
      { name: 'francazal.dukeur.com/en/projects/homelab', url: 'https://francazal.dukeur.com/en/projects/homelab',
        what: bi('Interactive homelab architecture diagram: flows filtered by type, hover isolates the flows, click opens a service card.',
          'Diagramme d’architecture interactif du homelab : flux filtrables par type, survol qui isole les flux, clic qui ouvre la fiche.'),
        take: bi('Adopted for the Lab chapter: the new architecture diagram replaces the path explorer.',
          'Adopté pour le chapitre Labo : le nouveau diagramme d’architecture remplace l’explorateur de trajets.') },
      { name: 'quynh.moe', url: 'https://quynh.moe/',
        what: bi('Bento grid of modules where a tile can grow in size.', 'Grille de modules type bento qui peuvent s’agrandir.'),
        take: bi('Concept to propose for Services and the presentation bento.', 'Concept à proposer pour Services et le bento de présentation.') },
      { name: 'gaspardcourrier.com', url: 'https://gaspardcourrier.com/',
        what: bi("Full-screen bento landing with six colour tiles (WHO I AM, MY WORK, WHAT I DO, MY JOURNEY, WHAT'S NEXT, CONTACT), giant pixel or condensed titles and an arrow.",
          "Landing bento plein écran en six tuiles colorées (WHO I AM, MY WORK, WHAT I DO, MY JOURNEY, WHAT'S NEXT, CONTACT), titres géants pixel ou condensés et une flèche."),
        take: bi('Close to the personal presentation idea: a bento grid where each tile is a part of the self.',
          'Très proche de l’idée de présentation personnelle : une grille bento où chaque tuile est un bout de soi.') },
      { name: 'kyryloorlov.com', url: 'https://kyryloorlov.com/',
        what: bi('Bare table index with columns Name, Studio, Role, Industry; text only, no image.',
          'Index en tableau nu avec les colonnes Name, Studio, Role, Industry ; tout en texte, sans image.'),
        take: bi('Style option for the annex of 20 repositories or for a journey card.',
          'Style possible pour l’annexe des 20 dépôts ou une fiche « parcours ».') },
    ] },

    { id: 'galleries-tools', label: bi('Galleries & tools', 'Galeries & outils'), entries: [
      { name: 'Awwwards', url: 'https://www.awwwards.com/',
        what: bi('The global reference for web design: site of the day, collections, hall of fame.',
          'La référence mondiale du web design : site du jour, collections, palmarès.'),
        take: bi('The quality bar and interaction trends, without ever copying a site.',
          'La barre de qualité et les tendances d’interaction (sans jamais copier un site).') },
      { name: 'onepagelove.com', url: 'https://onepagelove.com/',
        what: bi('Curated gallery of one-page websites, part of the 17 and 18 December watch.',
          'Galerie de one-pages, utilisée pour la veille des 17 et 18 décembre.'),
        take: bi('Scouting source for landing and navigation mechanics.', 'Source de veille pour les mécaniques de landing et de navigation.') },
      { name: 'mesh3d.gallery', url: 'https://mesh3d.gallery/',
        what: bi('Gallery of 3D web references.', 'Galerie de références web 3D.'),
        take: bi('Mine for other shaders.', 'Pour piocher d’autres shaders.') },
      { name: 'desengs.com/inspiration', url: 'https://desengs.com/inspiration',
        what: bi('Web design inspiration gallery.', 'Galerie d’inspiration web design.'),
        take: bi('Same rule: scan for mechanics, never copy a style or an asset.',
          'Même règle : repérer des mécaniques, jamais copier un style ni un asset.') },
      { name: 'klikkentheke.com', url: 'https://klikkentheke.com/',
        what: bi('Large numbered catalogue (1/127) of big visuals.', 'Grand catalogue numéroté (1/127) de gros visuels.'),
        take: bi('Idea for a numbered visual index.', 'Idée pour un index visuel numéroté.') },
      { name: 'X @rzkirdha', url: 'https://x.com/rzkirdha',
        what: bi('Design component to look at later.', 'Composant design à regarder plus tard.'),
        take: bi('Spotted, not reviewed yet.', 'Repéré, pas encore regardé.') },
    ] },
  ],
}

export const inspirationsCopy: InspirationsCopy = {
  title: { en: 'inspirations', fr: 'inspirations' },
  lead: bi('References collected on 17 and 18 December 2026, sorted by what they can teach.',
    'Références collectées les 17 et 18 décembre 2026, rangées par ce qu’elles peuvent apprendre.'),
  note: bi('We copy mechanics, never a style, a text or an asset.',
    'On copie des mécaniques, jamais un style, un texte ni un asset.'),
}
