# PLAN V24 — passe « plus personnel, moins de texte, plus de visuel »

Décisions prises avec Clery (17/12/2026). Ce fichier regroupe tout ce qui a été
demandé pour la prochaine passe, en attendant le récit perso et le choix des maquettes.

## Contenu / structure (8 chapitres conservés, DA conservée)

- **Présentation personnelle** : le chapitre `statement` (« en clair ») est réécrit en
  présentation de lui — 21 ans, étudiant à l'ESGI (B3 SRC), Toulouse, passionné
  d'infrastructure et de sécurité, en recherche d'alternance cyber septembre 2027 —
  avec un **récit perso** (comment il est tombé dans l'informatique, ce qu'il aime,
  comment il travaille, son objectif). ⏳ Texte du récit attendu de Clery.
  Garder la mécanique au scroll (mots + autocollants scrapbook).
- **Statut** : « étudiant à l'ESGI (B3 SRC) » (pas « étudiant en alternance ») ;
  on garde la recherche d'alternance pour septembre 2027. Trois après-midis en
  entreprise informatique depuis mai 2026.
- **Hero** : inchangé (nom, dispo, CTA, claim).
- **Moins de texte, plus de visuel** : alléger en priorité **Services** (matrice
  compacte : icône + nom + phrase courte, moins de lignes) et **Défense** (schéma /
  grandes accroches au lieu de paragraphes).
- **Le labo** : le nouveau diagramme d'architecture remplace l'explorateur de trajets
  (stations + 10 applis supprimé). Contenu inspiré de
  francazal.dukeur.com/en/projects/homelab : nœuds/zones (Proxmox pve1 + pve3, VPS,
  NAS, zones réseau), tous les services placés, **flux filtrables par type** (Public,
  Admin, DNS, Supervision, Sauvegardes, Sécurité), survol/clavier isole les flux,
  clic sur un service → carte/fiche. Aussi proposer le concept **bento** de
  quynh.moe (modules qui évoluent en taille) là où ça a du sens.
- **Projets** : l'effet sticky actuel est abandonné. Maquettes `/apercu-projets` en
  cours (A : 4 sections empilées une par écran ; B : grille 2×2 d'affiches + fiche
  au clic ; C : carrousel horizontal snap). Référence ajoutée : le carrousel 3D à
  shaders de **herasymenkox.com layout 2** (boutons 01|02|03 en haut à droite,
  canvases `.orbit` + `.gl`) — à considérer pour la variante carrousel.

## Intro (fineacts.co)

- Grand **« CLÉRY »** en lettres géantes qui montent du bas lettre par lettre avec la
  vague d'inclinaison (comme « FINE ARTS »), puis les lettres se resserrent et
  laissent place aux **8 pixels** et à la naissance de la page (clip-path).
- Durée totale ≤ ~1,5 s, à chaque chargement ; rien en mouvement réduit.
- Le loader 8 pixels actuel reste la deuxième moitié de l'intro.

## Détails de la DA / interaction

- **Grain** (elizapa.com) : fine couche de bruit monochrome en overlay sur tout le
  site. Assets prêts : `public/grain/grain-120.png`, `grain-240.png` (bruit gris
  centré 127, écart-type ~55). Tuile 120 px (80 px mobile), `mix-blend-mode: overlay`,
  opacité ~0.35, calque fixe plus grand que la fenêtre qui saute à 10 positions
  (`steps(1) 1s`, keyframes translate), `pointer-events: none`, figé en mouvement
  réduit.
- **Curseur** (elizapa) : le curseur actuel (point + halo) reste ; on ajoute
  **la flèche par-dessus** en remplaçant `cursor: none` par
  `cursor: url('/cursor.svg') 2 2, auto` (pointeurs fins). Asset prêt :
  `public/cursor.svg` (flèche encre #0e0e0e, liseré papier 1 px, 18×19).
- **Son au survol** (elizapa) : clic de 25 ms (asset prêt :
  `public/sounds/click.wav`, 48 kHz mono 16 bits, pic −1 dBFS) déclenché au
  `pointerenter` sur les éléments sélectionnables (liens, boutons, onglets,
  lignes interactives…). Web Audio : gain ~0.18, `playbackRate = 2^(7/12) ≈ 1.498`
  (pitch +7 demi-tons), débloqué après la première interaction (clic/touche),
  espacé d'au moins ~25–40 ms, jamais sur tactile. Petit **toggle son on/off**
  (localStorage `portfolio:sound`) dans le panneau Menu.
- **Cartes au survol** (comportement contentarchitecture.dev) : carte de méta qui
  **suit le curseur avec un retard** (lerp), et surtout **reste affichée quand on
  passe d'un élément à l'autre** : elle se transforme **organiquement** (largeur /
  hauteur / position animées, contenu en fondu croisé, pas de flash). Elle
  s'efface quand le pointeur quitte la zone. Inspiré aussi : crossfade de 0,5 s
  d'un rendu « encodé » vers l'image finale au survol (pour les affiches).
  À appliquer : cartes de survol Services, Labo, Projets.
- **Bento** (quynh.moe) : concept de grille de modules qui peuvent évoluer en taille
  — à proposer pour Services / Labo.

## Contraintes

- Zéro nouvelle dépendance JS sauf nécessité WebGL/three pour le carrousel shader
  (lazy-load uniquement dans le chapitre concerné).
- Mouvement réduit = états finaux (intro sautée, grain figé, cartes statiques,
  filtres/onglets instantanés).
- FR + EN, 1 H1 + 8 H2, 390 px d'abord, contrastes AA, CLS ~0, pas de tirets
  cadratins dans la copy visible.
