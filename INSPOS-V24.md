# INSPOS V24 — références collectées (17–18/12/2026)

Toutes les inspirations envoyées par Clery + la veille faite sur onepagelove.com,
mesh3d.gallery, desengs.com et klikkentheke.com. On copie des **mécaniques**, jamais
un style, un texte ni un asset.

## Clery (par thème)

### Cartes au survol / transitions
- **contentarchitecture.dev/#showcase** : la carte au survol reste affichée quand on
  passe d'un projet à l'autre et **se transforme de façon organique** (taille +
  contenu en fondu, jamais de flash). → règle pour nos cartes de survol (Services,
  Projets, Labo) : carte qui suit le curseur avec retard, morphing continu.
- **inspora.design/posts/interactive-folder-cards** : grille de cartes « dossier »
  translucides ; à l'ouverture, le contenu s'éventaille en éventail (photos
  arrondies superposées, spring). → idée pour les modules Services : un module
  s'ouvre en éventail (ses infos/services liés s'étalent) plutôt qu'une simple fiche.
- **inspora.design/posts/glyphblue** : petits glyphes blancs qui glissent sur une
  carte couleur et dessinent des formes de carte autour du curseur. → idée
  d'ambiance pour la couverture ou le chapitre Services (grille de petits
  glyphes/services qui réagit au curseur).

### Carrousels / sliders
- **herasymenkox.com — layout 2** (boutons 01|02|03 en haut à droite) : carrousel de
  cartes en three.js (anneau/orbite 3D) + shader plein écran de transition
  (texture A → B via carte de déplacement, décalage RGB, zoom/scale sur `uProgress`).
  → test en cours (variante D de `/apercu-projets`).
- **X @eduardbodak** : sliders dont le texte est **calculé à chaque frame depuis la
  position du slider** (`slot = index - position`, `translateY(slot * 120px)`,
  `opacity = 1 - ease(|slot| / 0.5)`), au lieu d'une animation indépendante qui
  retarde ou finit trop tôt. → règle à appliquer aux libellés des carrousels
  Projets (C et D) : texte solidaire du scroll/drag, jamais désynchronisé.
- **X @Wuraoladesigns** : slider d'un arbre qui évolue mois par mois (même arbre,
  une illustration par mois) — slider comme frise. → idée pour une frise « parcours »
  dans la présentation perso (2020 → 2025 → 2026) ou pour les couches de défense.
- **X @stephenkelman** : grille d'affiches 6 feuilles en couleur. → inspiration pour
  la grille de projets/annexe si on garde des affiches.

### Typo / texte
- **X @YousufSoomroDev** : « le web dort sur les effets de texte » — effets de texte
  typographiques. → pour l'intro CLÉRY / le chapitre « en clair ».
- **X @rzkirdha** : composant design (à regarder plus tard).

### Références de pages
- **fineacts.co** : intro lettres géantes « FINE ARTS » qui montent avec vague
  d'inclinaison puis rideau. → adopté pour l'intro « CLÉRY ».
- **elizapa.com** : grain film fixe + curseur flèche SVG + clic 25 ms au survol des
  éléments sélectionnables. → adopté (assets prêts).
- **francazal.dukeur.com/en/projects/homelab** : diagramme d'architecture interactif
  du homelab (filtres par type de flux, survol isole les flux, clic ouvre la fiche).
  → adopté pour Le labo.
- **quynh.moe** : grille de modules type bento qui peuvent s'agrandir. → concept à
  utiliser pour Services / le bento de présentation.
- **premotio.com/#library** : liste de catégories épinglée au scroll avec flèche qui
  glisse. → testé sur Projets, abandonné.

## Veille onepagelove.com / galeries

- **gaspardcourrier.com** : landing **bento plein écran 6 tuiles colorées** — WHO I AM,
  MY WORK, WHAT I DO, MY JOURNEY, WHAT'S NEXT, CONTACT — chacune un aplat couleur
  avec titre géant (typo pixel/condensée) et flèche. → très proche de l'idée
  « présentation personnelle » : une grille bento en ouverture (ou pour le chapitre
  « en clair ») où chaque tuile est un bout de soi.
- **kyryloorlov.com** : index en tableau nu — colonnes Name / Studio / Role /
  Industry, tout en texte, sans image. → style possible pour l'annexe des 20 dépôts
  (colonne Nom / Année / Type / Lien) ou une fiche « parcours ».
- **sybiosme.com/en** : one-page très animé (14 canvas, 10 éléments fixes), scroll
  effects, titres qui se dupliquent. → inspiration d'énergie pour la couverture.
- **ofici.studio** : typographie espagnole éditoriale, sections numérotées 01 · QUÉ
  HACEMOS, scroll long. → inspiration de rythme éditorial.
- **typewave.blendmodes.com** : échelle typographique interactive (slider de tailles
  qui met à jour des aperçus). → idée de module interactif : un « réglage » qui
  change en direct une démo (ex. la matrice Services filtre/tailles).
- **muesli.ing**, **badgey / apps.marcoluthi.com/badgey** : landings propres avec
  cartes à badges/noms ; **klikkentheke.com** : grand catalogue numéroté (1/127) de
  gros visuels ; **mesh3d.gallery** et **desengs.com/inspiration** : galeries de
  références 3D / web (pour piocher d'autres shaders).

## À proposer / trancher avec Clery

1. Bento de présentation (Gaspard) : une grille 6 tuiles comme porte d'entrée ou
   pour le chapitre « en clair » ?
2. Services en modules « dossiers » (inspora) : clic → éventail des infos ?
3. Glyphes autour du curseur (glyphblue) sur la couverture ?
4. Frise slider (Wuraola) pour le parcours ?
5. Règle textes solidaires du slider (Eduard Bodak) appliquée aux carrousels.

- **awwwards.com** — https://www.awwwards.com/ : la référence mondiale du web design (site du jour, collections, palmarès) — la barre de qualité et les tendances d'interaction, sans copier un site.
