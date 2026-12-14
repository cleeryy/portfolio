# MONUMENT-REF — étude de monument.tv et mapping Clery (v12)

Étude menée le 14/12/2026 avec Playwright (1440×900 et 390×844) : homepage en 21 états de scroll, menu, états hover/drag, préchargeur, puis `/work`, `/about`, `/team`, `/press`, `/casting`. Captures : `.playwright-mcp/monument/`. Aucun code, asset, copy ni logo n'est repris : seule la langue visuelle est reproduite.

## 1. Palette exacte

| token CSS | hex | rôle observé |
| --- | --- | --- |
| `--japanese-maple` | `#760000` | fond dominant (hero, clients, équipe, contact) + base body |
| `--flamingo` | `#f85e34` | signal : titres/lead sur maroon, panneau menu, boutons, mot « disponible » |
| `--aths-special` | `#eee3d1` | crème : texte sur sombre, fond de la section presse, logo |
| `--black` | `#020202` | texte sur orange/crème, fond overlay/footer, titre équipe |
| `--thunderbird` | `#ce1f1a` | rail fixe + barre mobile + accents de structure (jamais décoratif) |
| `--ming` | `#3b758b` | bleu : accent secondaire, œil presse, filets, bandeau « PITCH US » |
| `--tan-hide` | `#f8a351` | orange clair : bandeau « CASTING », curseur play |
| `--piper` | `#bd6623` | brun : texte du bandeau tan (contraste faible) |

Contrastes mesurés : crème/maroon 9,35 ; crème/noir 16,35 ; noir/orange 6,56 ; orange/maroon 3,75 (grand texte seulement) ; orange/crème 2,49 (interdit) ; crème/bleu 4,03 ; piper/tan 2,03 (display décoratif seulement). Règle : l'orange ne porte jamais de petit texte sur maroon ou crème.

## 2. Typographie

Trois familles commerciales, chargées via Adobe Fonts/Typekit (`use.typekit.net/wbo7wij.css`), aucune police libre ni mono sur le site :

| rôle | police Typekit | mesures relevées |
| --- | --- | --- |
| display condensé | **Obviously Narrow** (470) | H1 180px / 153px (0,85) / -0,02em / -3,6px / uppercase ; titres de section `min(15rem,22–26vh)` ≈ 180–234px ; mobile 70,72 / 60,11px |
| serif lead | **Larken** (500) | 39px / 39px / 0,5 / -0,02em desktop, 33,28px mobile ; heures/clock 16,5px / 500 / -0,33px |
| grotesque | **Neue Haas Grotesk Text** (400) | body 12px desktop (racine 1rem = 12px) ; labels/copies 16–22px, tracking -0,02em, interlignage 1,2 |

La racine est fluide : `html{font-size:4,2667vw}` (< 600px, soit 16,64px à 390), `2,0833vw` (tablette, 16px à 768), `min(0,8333vw,0,8333vh*2,3)` (desktop, 12px à 1440×900). Tout le reste est en `rem`/`--font-size`. Casse : display toujours uppercase ; serif et grotesque en casse naturelle. Mélange de couleurs par mot : pas de spans colorés ; le H1 existe en **3 copies superposées clippées** (crème sur la vidéo, orange sur le maroon, noir sur le wedge orange), chaque diagonale coupe la même ligne. Autres titres : orange/maroon, noir/maroon, noir/crème, crème/orange, crème/noir.

Substituts libres vérifiés le 14/12/2026 (Google Fonts : HTTP 200, `document.fonts.load()` OK, accents ÉÀÇŒéàç rendus) :
- **Anton** (400) remplace Obviously Narrow : condensé lourd, capitales massives, même impact à 180px ; variante réglable **Big Shoulders Display** 700 (vérifiée aussi) si on veut un poids intermédiaire. Pourquoi : c'est le seul condensé libre qui tient la hauteur Monument sans devenir étroit/sec.
- **Newsreader** (opsz 6..72, poids 400..600, prendre 500) remplace Larken : serif à contraste modéré, assise large, lisible en lead ; alternative **Instrument Serif** (400, vérifiée) pour un contraste plus éditorial sur les très gros leads.
- **Archivo** (wdth 75..125, wght 300..700) remplace Neue Haas Grotesk Text : grotesque neutre à largeur variable, déjà chargé dans le portfolio ; alternative Inter.
- **Aucun mono sur monument.tv** : les petits labels sont en Neue Haas. Pour les données Clery (VLAN, invités, services, dates), garder **Spline Sans Mono** (400/500, déjà présent et vérifié) ou Archivo tabulaire ; ne l'utiliser que pour la donnée, pas pour les labels d'interface.

## 3. Grille et composition

- **Rail desktop** : colonne fixe `#ce1f1a` 66×870px à 15px des bords (66px = 5,5rem) ; logo 36×20 en haut, hamburger au milieu, « SCROLL FOR MORE » vertical en bas ; coins découpés par `clip-path` (torn paper). Contenu : padding gauche 102px, droite 75px, haut/bas 15px.
- **Colonne horloge** : sur le bord droit, largeur 103px, sticky pleine hauteur ; texte rotaté -90°, Larken 16,5px.
- **Diagonales** : tout est `clip-path: polygon()` piloté par variables CSS. Hero : calque maroon `0 0, 35% 0, 33% 30%, 54% 100%, 0 100%` ; calque orange `60% 0, 100% 0, 100% 100%, 80% 100%` (pentes ≈ 15–35° de la verticale). Seuils de sections : lignes brisées à 3–5 points (`0 y1, 25% y2, 50% y3, 75% y4, 100% y5`) qui montent du bas au scroll ; équipe : hexagone/diamant `origin-y 50,7%`, `x 35/45,6/100%`. Filets 1px bleus (presse) ou crème (à propos).
- **Sections** : pleine largeur, jamais de cartes flottantes ; titres géants en débord/rognage, textes en colonnes de 33–48ch, boutons rectangulaires pleins à coins vifs, flèche SVG 187×181. Motifs : canvas « vector-grid » de stries verticales brisées en perspective, `rgba(206,31,26,.7)` sur orange/maroon et `rgba(238,227,209,.3)` sur noir.

## 4. Inventaire des composants

- **Hero** : vidéo full-bleed + 3 copies clippées du H1 + flèche + lead serif + sous-texte + deadline verticale ; hauteur pilotée 4050px (4,5×900). Ordre : hero → clients (« MAJOR STORIES WELL-TOLD. » + texte + bouton + bandeau logos infini) → about (« IMAGINED IN UTAH » vertical + photo Monument Valley + © + texte + bouton) → team (« GREAT STORIES REQUIRE GREAT TEAMS » + 6 personnes) → stories (« BIG STORIES. BIG BUZZ. » + 4 cartes presse) → contact (3 bandeaux) → footer.
- **Rail / nav** : logo, bouton hamburger (2 traits qui s'écartent au hover, croix à l'ouverture), « SCROLL FOR MORE ».
- **Horloge** : `Intl.DateTimeFormat('en-US',{timeZone:'America/Denver',hour:'numeric',minute:'2-digit'})` + « MT », rafraîchie chaque minute.
- **Marquee** : pas de marquee texte sur la home ; `READY FOR MONUMENTAL TV?` est le H1 en 3 calques. Deux boucles existent : bandeau de logos clients (Swiper, transition linéaire continue) et, sur `/casting`, `positions__marquee` (« SHOW OPEN FOR CASTING - », Anton 10rem, 30s linéaire).
- **Section scindée** : grand titre condensé + lead serif + corps + CTA rectangulaire + média/logo en bas, révélée par clip-path brisé.
- **Carrousel équipe** : liste verticale scrollée (noms/rôles, actif blanc, autres à ~60%), numéros 1–6, image fixe ≈20,1×26,1rem (241×314px à racine 12px) dont le clip-path en bandes (10 variables `--y1..--y8`) se referme/ouvre à chaque changement ; mobile = Swiper horizontal, cartes 0,92→1, pagination « 01 — 06 ».
- **Liste presse** : Swiper horizontal draggable (`data-cursor="drag"`), 4 cartes 439px (≈48,8vh), image 539/368 qui scale 1,05 au hover, titre souligné, date.
- **Contact** : accordéon 3 bandeaux pleine largeur (maroon/orange, bleu/crème, tan/piper), flèches latérales qui glissent, titre qui se décale au hover (`--hover-p`), expansion au clic (min-height 0,5s).
- **Footer** : fond noir + motif canvas, logo géant ≈625×354px (52,1×29,5rem), colonnes Address/Explore/Follow us, « Say hello » + email géant, copyright + Privacy.
- **Overlay menu** : fond noir, panneau orange motif à gauche (liens Anton 105px, sociaux 15px), image photo à droite, coins déchirés ; mobile = panneau orange plein écran.
- **Préchargeur** : fond maroon, logo crème au centre, « Loading » + « NN% » (comptage 0,5s), vague orange à sommet brisé qui monte du bas en 3 paliers (25/50/100 %, 0,5/0,65/0,75s) ; masque le scroll (`lenis-stopped`) ~2,5–3s.
- **Flèche / boutons** : flèche pleine 187×181 ; `rect-bt` rempli (orange/noir, bleu/crème, noir/crème), label Anton 1,5rem uppercase, flèche entrante/sortante au hover (0,35s).
- **Curseur** : blob irrégulier `#f8a351` 100px, `lerp .075`, états play/pause/drag/close (0,25s, rebond `cubic-bezier(.34,1.56,.64,1)`), masqué < 1025px. Pas de curseur custom sur mobile.

## 5. Motion

- Lenis + ScrollTrigger en scrub : pistes sticky de 4,5 viewports (hero), 6,5 (clients), 6,1 (about), 6,1 (team), 5,12 (stories), 4 (contact), 2,25 (footer) ; document 16 722px ≈ 18,6 viewports (17,6 de défilement) desktop. Variables CSS (`--y1..--y5`, `--x1..--x4`, `--red-mask-progress`, `--title-y`, `--xy`) animent clip-path et translations ; aucun pin pour le contenu courant, tout est sticky + scrub.
- Entrées : lignes de titre en masque (`splitext-clip`, translation ±100%, scale 0,85→1 team) ; leads/paragraphes montent en ligne ; filets se tirent ; cartes presse entrent de `translate(150%,0)` ; images équipe en bandes ; lignes du footer montent.
- Vitesses/easings lisibles : hover liens/cartes 0,3–0,35s `cubic-bezier(.5,1,.89,1)` ; contact 0,5s `cubic-bezier(.76,0,.24,1)` ; flèches 0,35s ; curseur 0,25s ; préchargeur 0,5–0,75s ; marquee casting 30s linéaire ; logos linéaire continu. **Aucune règle `prefers-reduced-motion` trouvée** dans leur CSS/JS : c'est un manque à corriger chez nous.
- Version mouvement réduit à imposer : états finaux (pas de préchargeur, pas de Lenis, pas de pin/scrub, clip-paths résolus, titres et blocs visibles sans masque, marquee/logos arrêtés, toggles carte/crible instantanés, accordéon sans transition).

## 6. Mobile (390×844)

Breakpoint 1025px. Racine 16,64px ; hero reste sticky sur ~1,25 écran supplémentaire (section 1899px, wrapper 844px), les autres sections deviennent statiques (scroll total 8 490px contre 16 722px desktop). Rail → barre rouge déchirée en haut (365×46px à 12px), logo à gauche, hamburger à droite ; horloge, « scroll for more » et curseur masqués. Hero : wedge orange motif en haut + H1 noir 70,72px + flèche, bande vidéo avec bouton play blob orange 80px, wedge maroon en bas + lead serif orange 33,28px. About : titre vertical dans une colonne de 84px, photo plein écran, texte et bouton empilés. Team : carrousel horizontal de cartes photo/texte + « 01 — 06 ». Stories : cartes verticales empilées, bouton « MAJOR PRESS » masqué. Contact : 3 bandeaux de 211px, titres 70,72px. Footer : logo pleine largeur puis colonnes puis email géant rogné. Menu : panneau orange plein écran, liens 70,72px, sociaux en bas.

## 7. Ce qu'il ne faut PAS copier

Logo MONUMENT et son monogramme, wordmark, favicon ; polices Typekit (Obviously Narrow, Larken, Neue Haas Grotesk) ; photos, vidéo/Vimeo, logos clients (HBO, ABC, etc.) ; textes et slogans (« Ready for monumental TV? », « Major stories well-told », etc.) ; illustrations SVG propriétaires (flèche, hamburger, œil, curseur) ; canvas vector-grid copié ; code JS/CSS ; cookie consent ; adresse et identité américaines.

## 8. Mapping Clery — cinq chapitres dans cette langue

### 8.1 Système global

- **Palette** : mêmes hex, rôles adaptés — maroon `#760000` fond dominant (cover, network, overlay) ; orange `#f85e34` signal/display et CTA sur maroon ou noir uniquement ; crème `#eee3d1` texte sur sombre + bande papier Work ; noir `#020202` bande Security + footer + texte sur crème/orange ; rouge `#ce1f1a` rail fixe + état actif uniquement ; bleu `#3b758b` accent données/défense/filets, jamais en petit texte sur maroon ; tan `#f8a351` + brun/maroon/black pour le bandeau Contact (éviter piper sur tan, 2,03:1).
- **Type** : Anton uppercase pour H1/claim et les 4 titres H2 + chiffres-signatures ; Newsreader 500 pour les leads/claims secondaires ; Archivo 400/500 pour corps, tableaux et labels ; Spline Sans Mono pour la donnée uniquement. Racine fluide comme Monument (≈12px desktop → 16,64px à 390) pour retrouver l'échelle ; contrastes : orange/maroon seulement ≥ 24px, jamais orange/crème.
- **Rail / nav** : rail rouge fixe 66px (logo « cleeryy » condensé ou monogramme C/A, burger au centre, « DÉFILER » vertical). Overlay plein écran : panneau orange motif + cinq ancres géantes (COUVERTURE, RÉSEAU, SÉCURITÉ, PROJETS, CONTACT), FR/EN, CV si `contact.cv` non nul, mail/github/thm/blog ; panneau droit = extrait statique de `NetworkMap` (pas de photo). Mobile : barre rouge déchirée + panneau orange plein écran.
- **Horloge** : colonne droite verticale Newsreader : `TOULOUSE 14:32 CET` (Europe/Paris, rafraîchie chaque minute, `aria-hidden` ou `<time>`), masquée mobile.
- **Marquee** : une seule ligne, 100 % fait, jamais un slogan — « 53 INVITÉS · 47 SERVICES · 8 SEGMENTS · 4 PORTES · 2 NŒUDS · RELEVÉ 08/11/2026 · » (EN : « 53 GUESTS · 47 SERVICES · 8 SEGMENTS · 4 DOORS · 2 NODES · READ 08/11/2026 · »), Anton sur bande tan/cream ou maroon/orange, 30s linéaire, copie dupliquée `aria-hidden`, arrêt en mouvement réduit. Place : entre Sécurité et Projets.
- **Motif & préchargeur** : motif de stries brisées généré en SVG/CSS (aucun canvas en boucle, aucun ticker au repos), couleurs `#ce1f1a` sur orange/maroon, `#eee3d1` à 30 % sur noir. Préchargeur : pas de gate de 3s ; soit rien, soit un rideau typographique unique de 600ms (nom + vague orange, sans faux pourcentage, sauté en mouvement réduit et une fois par session).

### 8.2 Cover — le claim en H1, dispo, 4 lectures

Fond maroon, wedge orange en haut à droite + wedge crème/mince diagonale ; H1 = claim (« Je fais tourner un réseau. J'apprends à le casser. » / « I run a network. I'm learning to break it. ») en Anton uppercase 2–3 lignes, **3 calques clippés** (orange/maroon, crème/pattern, noir/orange) comme le hero Monument, une seule copie dans l'arbre a11y, les autres `aria-hidden`. Nom « Clery Arque-Ferradou » en lead Newsreader + kicker `Toulouse · FR` ; tampon incliné `disponible — alternance septembre 2027` + `3 semaines entreprise / 1 semaine école` (orange sur crème ou crème sur maroon) ; flèche pleine vers `#network`. Les 4 lectures : bande basse pleine largeur en chiffres Anton (2 / 53 / 47 / 8) sur maroon/crème + règles graduées du `Cartouche` conservées en orange/crème (1 trait = 1 unité) + dérivations Archivo 13px + `relevé le 08/11/2026`. **Média** : composition graphique pure + motif généré + extraits réels des instruments (map/crible) ; si un média devient nécessaire, captures réelles des projets ou enregistrement muet ≤ 10s des outils, jamais de stock/vidéo commerciale. Pin court : 1,25–1,5 viewport, révélation des calques par diagonale, puis libération.

### 8.3 Network — carte, bascule, registre

Maroon, tête géante « RÉSEAU » orange + lead Newsreader crème ; corps 5/7 sur deux panneaux séparés par une diagonale orange/cream (clip-path) plutôt que deux colonnes sages. `NetworkMap` survit : SVG recoloré crème/orange/bleu sur maroon, 53 points, 8 bandes, 4 portes, 2 nœuds ; plaque sticky, toggle `AVANT | APRÈS` en boutons rectangulaires (état actif inversé, 44px), readout `aria-live`. `SegmentLedger` : lignes type registre Monument (Archivo/Mono crème, filets 1px, hover filet + flèche), sélection = carré orange + bande allumée/autres à 25 % ; `OpLog` : 3 opérations datées en registre vertical, puces `SegmentChip` partagées. Révélation d'entrée par clip-path brisé (une seule, sans long scrub) ; pas de nouvelle animation au repos.

### 8.4 Security — crible et chiffres sur noir

Bande noire `#020202` (remplace le vert profond), texte crème/orange, filet bleu `#3b758b` entre offense/défense ou diagonale fine ; tête « SÉCURITÉ » orange/crème + lead Newsreader + tampon `CPTS — en cours` (orange, 1 mot). Offense : registre 4 lignes crème/bleu, 8 writeups en liens soulignés (soulignement qui se tire 0,3s), dates mono. Défense : `NoiseScreen` crème sur noir, 100 cases, 80 éteintes par bandes de 20 ; chiffres `14 700 → 2 940` et `−80 %` en Anton grand format crème/orange, `5/5`, `28 agents`, ligne 14 jours, tampon `CVSS 9.8 — mitigation provisoire`. Entrée par clip-path brisé ; toggle instantané en mouvement réduit ; `aria-live` conservé.

### 8.5 Work — plaques 2×2 + annexe sur papier crème

Bande crème `#eee3d1` (comme stories), texte noir, accent bleu `#3b758b` : titre « PROJETS » Anton noir + signe bleu géant (croix/repère d'arpentage dérivé du `ProjectSeal`, pas l'œil Monument), lead Newsreader. 4 plaques en 2×2 séparées par filets noirs/bleus : référence P.01 en Anton/Archivo, nom Anton, claim Newsreader 2 lignes, sceau 72px recoloré, ligne de preuve mono, stack/statut/release, lien dépôt avec flèche. Si captures réelles disponibles : visuel projet en tête de plaque (ratio ~539/368, clip-path léger, scale 1,05 au hover, lazy WebP) ; sinon plaques typographiques + sceau, pas de faux mockup. `RepoAnnex` : 20 lignes en 2 colonnes, 13px mono, points de conduite bleus, `●` sur les 4 plaques, correspondance hover/focus conservée (ligne active noire, autres 40 %). Aucune carte flottante, aucun pin.

### 8.6 Contact + footer — reçu, CV, statut

Contact en 3 bandeaux pleine largeur type accordéon Monument, contenus réels : 1) maroon/orange « CONTACT » → email + `copier`, 4 adresses filtrées (github, thm, blog) en liens ; 2) bleu/crème « CV » → bouton `cv (pdf)` seulement si `contact.cv` existe (sinon bandeau absent, jamais « pas encore fourni ») ; 3) tan/noir (ou maroon sur tan) « ALTERNANCE » → statut 4 lignes (ESGI B3 SRC · sept. 2027 · Toulouse · 3/1). À droite ou en surimpression, le **reçu** v11 survit : papier crème sur noir/maroon, lignes pointillées, total `la lettre 01` en barre inverse, tampon `complet`, pied perforé + code-barres ; `data-reveal-print` conservé. Footer noir + motif crème 30 %, wordmark `cleeryy` géant (existant rogné ou Anton), crédit, retour au sommet, liens, email en grand, dernière ligne `source — statut déclaré · 14/12/2026`. `CopyEmail` inchangé, 44px.

### 8.7 v11 : survit / réécrit / supprimé

- **Survivent (logique/données)** : `inventory.ts`, `site.ts`, i18n + `LangSwitch`, `anchors.ts` + focus titre, `NetworkMap`, `SegmentLedger`, `SegmentChip`, `OpLog`, `NoiseScreen`, `Cartouche` (habillage), `Plate`/`RepoAnnex`, `CopyEmail`, `StatusStamp`, `SourceLine`, `ProjectSeal`, `SplitText` (masques), `reveal.ts`/`scroll.ts`/`bayer.ts`.
- **Réécrits** : tokens/palette + base + chapitre (exit le papier sage/gravure), `NavBar` → rail + overlay + horloge, `Footer`, `Cover`/`Ghost` → multi-calques clippés, `Plate` (2×2 Monument, preuve + dépôt), `Contact`/reçu (style), `StatusStamp`, boutons/liens, `reveal` (clip-path brisés, pins limités), `Ghost` (copies décoratives), styles `Cartouche`.
- **Supprimés/remplacés** : `SheetGrid` (grille 12 colonnes), `Grain` + radial papier, en-tête de chapitre 12 colonnes v11, barre sticky + panneau mobile v11 (remplacés par rail/overlay), micro-typo 11px par défaut (mono réservé aux données), états/stickers v11 ; aucun curseur custom, aucun préchargeur bloquant, aucune vidéo, aucun carousel presse/équipe (pas de contenu équivalent).
- **Nouveaux** : `RailNav`, `MenuOverlay`, `Clock`, `FactMarquee`, motif vectoriel SVG, ouverture diagonale réutilisable, boutons-flèches.

### 8.8 Risques et garde-fous

- **Loudness vs scan 90s** : Monument fait 18,6 écrans de scroll pinnés ; Clery doit rester ~6–8 écrans. Pas de préchargeur bloquant, pas de pin long : cover pinné 1,25–1,5 viewport max, carte réseau sticky seulement, révélations clip-path courtes. Claim + dispo + 4 lectures dans le premier écran ; chaque tête de chapitre dit métier + chiffre en 2 lignes ; marquee et motifs sont décoratifs (`aria-hidden`) et jamais porteurs d'une info unique.
- **Lisibilité** : Anton est étroit et lourd : plafonner `min(15rem,22vh)` et forcer des retours de ligne FR/EN testés à 390px (mots longs : « SÉCURITÉ », « ALTERNANCE », email) ; orange sur maroon réservé au ≥ 24px ; jamais orange sur crème ; piper sur tan remplacé par noir/maroon ; labels de données en Archivo/Spline 13px minimum, contrastes ≥ 4,5 pour le corps ; ne pas superposer 3 calques sur du texte petit.
- **Performance** : zéro vidéo, zéro dépendance nouvelle (pas de Three, pas de Swiper : carrousels remplacés par listes/grille ; GSAP + Lenis + un ticker existants). Motif en SVG/CSS statique ou dessin unique au resize, pas de rAF ambiant ; animations en transform/opacity/clip-path ; polices : Anton + Newsreader + Archivo + Spline (limiter graisses, preload, subset latin/latin-ext, fallback pour CLS) ; captures projets en WebP lazy.
- **Accessibilité** : un seul H1 + cinq H2 ; calques colorés du titre en `aria-hidden`, texte réel unique ; overlay = dialog modal avec `aria-expanded`, piège de focus, Échap, retour du focus et scroll lock ; rail/clock décoratifs accessibles ou `<time>` ; marquee arrêté en mouvement réduit et contenu lisible ailleurs ; `prefers-reduced-motion: reduce` = états finaux (pas de Lenis, pas de pin/scrub, pas de marquee, toggles carte/crible/accordéon instantanés, pas de préchargeur) ; cibles ≥ 44px ; focus 2px contrasté (orange/crème) jamais retiré ; aucune info réservée au hover ; 390px premier ordre.
