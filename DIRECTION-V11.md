# DIRECTION-V11 — le dossier d'exploitation

**Une phrase** : la feuille d'arpentage devient un **dossier d'exploitation**. Même papier, même encre, même mono ; mais cinq pièces datées, une preuve par pièce, et une seule chose qui bouge : ce que le lecteur interroge.

**Arbitrages**
- Une page, cinq chapitres, aucune route secondaire, aucun overlay. `Home.tsx` est la seule page ; le routeur ne sert plus qu'aux ancres.
- **Le WebGL sort** : plus de renderer, plus de three, plus d'instrument, plus de loupe. La feuille est une plaque CSS (ground + grille + grain), pas une scène.
- Une seule grammaire d'interaction : **sélectionner un objet → la carte et le registre répondent ensemble**. Deux placements du même contrôle (registre, puces d'opération), un seul état.
- Une seule bande sombre : `#securite`. Le reste est papier.
- Le cramoisi devient un **état** (disponible, sélectionné, focus), jamais une décoration. Trois marques maximum par écran.
- Supprimés : son, visage, curseur reticle, HUD de pointeur, boot, Reprint, jauge de marge, `#statement`, `#flight`, `#index`, `/work`, `/notes`, `/practice`, `/about`.
- Contrat de copie : un chapitre = un titre (≤ 3 mots) + un lead (≤ 2 lignes) + ≤ 3 blocs de ≤ 3 lignes. Chaque nombre a une unité et une source ; chaque affirmation a une preuve ou un lien ; le détail vit derrière un lien (dépôt, writeup, CV), jamais dans un paragraphe.

## 1. Direction artistique

### Ce qui reste
Le papier sage, l'encre `#131c19`, le cramoisi `#bf1f34`, les filets d'un pixel, les repères d'enregistrement, les pointillés de sommaire, le pied perforé, la plaque découpée, la grille de 12 colonnes, Archivo (axe de largeur) + Spline Sans Mono, les angles carrés, le mot de pied géant rogné. Rien de tout cela n'est daté : c'est la langue de l'imprimé technique, et elle est plus rare qu'un thème « cyber ».

### Ce qui change pour un lecteur cyber
- **Le sujet est daté et adversarial.** L'ancienne feuille mesurait un territoire ; le dossier rend compte d'**opérations** : date, portée, résultat, leçon, source. Les dates entrent partout ; sans date, un chiffre est un décor.
- **La preuve est la provenance.** Chaque chapitre finit sur `source — collecteur proxmox · reverse-proxy · 2026-12-14`. Pas de faux « live », pas de point vert qui clignote : un relevé daté, honnête, vérifiable.
- **Pas de cosplay terminal.** Pas de vert, pas de faux logs, pas de curseur qui clignote, pas de pluie de caractères. La crédibilité vient des faits mesurés, pas d'un habillage.
- **Le mono est promu** : il ne porte plus seulement les mesures mais toute la donnée opérationnelle (VLAN, CVE, comptes, statuts, dates). Le display porte les noms ; le mono porte les faits.
- **Bilingue, sans doublage** : les labels d'interface et les leads sont écrits dans les deux langues ; les noms techniques (VLAN, CVE, services, dépôts) ne se traduisent pas.
- Trois dispositifs neufs, tous empruntés au dossier : **le registre** (ligne + points de conduite + valeur à droite), **le tampon** (cadre 1 px, rotation −1,5°, un mot cramoisi), **la piste** (règle graduée : 1 trait = 1 unité). Ils remplacent les grands chiffres décoratifs.

### Échelle typographique
| rôle | taille | réglage |
| --- | --- | --- |
| H1 couverture | `clamp(3.5rem, 14.5vw, 9.5rem)` | 580 · wdth 112 · leading .92 · tracking −.045em · mobile `min(25.6vw, 8rem)` |
| titre de chapitre (H2) | `clamp(2.5rem, 4.8vw, 4rem)` | 580 · wdth 104 · un seul H2 par chapitre |
| nom de projet (H3) | `var(--step-3)` 24→34 | 500 · wdth 100 · quatre noms à la même taille |
| lead | `var(--step-1)` 18 | 400 · ≤ 2 lignes · 46ch |
| corps | `var(--step-0)` 16 | 400 · ≤ 3 lignes · 62ch ; au-delà, c'est une ligne de registre |
| donnée mono | `var(--step--1)` 13 | tabular-nums ; valeurs, statuts, dates |
| label mono | `var(--step--2)` 11 | tracking .02em ; jamais de prose |

Règles : un H1, cinq H2, un H3 par projet ; aucune taille intermédiaire inventée. Les chiffres de chapitre (01…05) ne sont plus des Display : ce sont des références mono dans la marge. L'ancien `--step-6` à 168 px est ramené à 152 px pour laisser respirer le cartouche.

### Palette
On garde **un seul accent**, avec une grammaire plus stricte : `--mark` = disponible / sélectionné / focus. Interdit en corps de texte, en fond large, en hover décoratif. Statuts = des mots (`en production`, `en cours`, `mitigé`), jamais des couleurs : pas de feu tricolore.
Un seul jeton neuf : `--mark-on-deep`, cramoisi éclairci **mesuré** à 3:1 sur `--deep` (focus et état sélectionné de `#securite`). `--chart` disparaît avec `#statement` ; `--ground-sunk` survit pour l'annexe des dépôts. `--deep` / `--deep-2` restent pour la bande Sécurité et la grille sur encre.

### Grille
`--field` 72rem et la grille de 12 colonnes restent. Deux règles neuves :
- **5 + 7** : le texte ne dépasse jamais 5 colonnes (46ch), l'instrument occupe 6 à 7 colonnes. C'est l'asymétrie qui crée la tension, pas un nouveau décor.
- Tête de chapitre : référence en col 1, titre cols 2–8, lead cols 9–12 à la ligne de base du titre. Sous 1024 px, le lead passe sous le titre.
La carte et l'annexe peuvent s'élargir à `--field-wide: 86rem` ; aucun autre bloc. Rythme vertical : 96–160 px entre la tête et le premier instrument, 32 px entre blocs, 16 px entre lignes.

### La feuille, maintenant que l'instrument est parti
`.atm`, `scene.ts`, `shaders.ts` et `three` sortent. La feuille redevient ce qu'elle prétend être : `html` en `--ground`, `.sheet-grid`, `.grain`, et **un seul dégradé radial statique** (bords à −2 %) pour que la plaque ait une épaisseur. Aucun ticker au repos.
Les bandes sombres reprennent un simple `background-color` : sans canvas, le bricolage `::before { z-index:-1 }` d'`atmosphere.css` n'a plus de raison d'être. La grille garde son état `data-deep`.
Pas de voile plein écran au scroll. La frontière de chapitre = le filet supérieur + le repère d'enregistrement, rien de plus. Le seul mouvement d'ensemble est **la bascule de la carte** (chapitre 2), et il reste dans sa plaque.
Contre-ordre possible, à assumer : si le papier paraît mort après une semaine, on ajoute **une** plaque de courbes SVG générée au build (deux encres à 4 %), jamais un renderer. Le shader de feuille, s'il revenait, reviendrait seul — sans instrument, sans loupe, sans visage, dessiné sur resize uniquement.

## 2. Composition par chapitre

Un métier, une preuve, une signature — et rien d'autre :

| ch. | métier | preuve | signature |
| --- | --- | --- | --- |
| 01 | situer + dire la disponibilité | 4 chiffres dérivés de l'inventaire | le cartouche mesuré |
| 02 | prouver l'exploitation segmentée | la carte + 3 opérations datées | la bascule |
| 03 | prouver les deux côtés | 14 700 → 2 940 + THM top 2 % | le crible |
| 04 | prouver l'utilité construite | 4 preuves d'usage + 20 dépôts | la correspondance |
| 05 | convertir | adresse + CV + statut | le reçu |

```
01 couverture  titre + tampon dispo         | cartouche : 4 règles graduées
02 réseau      registre 8 segments + 3 ops  | carte sticky (7 col)
03 sécurité    offense (6 col)              | défense (6 col) — bande encre
04 projets     4 plaques 2×2                | annexe 20 dépôts, 2 colonnes
05 contact     demande + statut + adresses  | reçu dérivé
```

Hiérarchie commune : titre → lead → instrument → registre → `source`. Le lecteur qui ne fait que défiler lit les trois premières couches ; le registre est la version vérifiable ; la source est la preuve de provenance.

**Barre** — trois zones : marque + `cleeryy` / cinq ancres (`couverture`, `réseau`, `sécurité`, `projets`, `contact`) / `FR EN` + `cv · 12/2026` en plaque. Ancre active : carré cramoisi 6 px + encre. Filet de progression 1 px au pied de la barre, `aria-hidden`, alimenté par le ScrollTrigger existant. Sous 1100 px : marque + `02 · réseau` + bouton `chapitres` ; le panneau s'ouvre **dans le flux** sous la barre (pas d'overlay, pas de verrou), lignes de 44 px + langues. Clic d'ancre : scroll Lenis, focus sur le titre (`tabindex="-1"`), hash mis à jour.

**01 Couverture** — Kicker `Toulouse · FR` + point cramoisi ; à droite, le tampon `disponible — alternance 09/2027` (cadre encre 1 px, rotation −1,5°, le mot `disponible` seul en cramoisi), et sous lui `3 semaines entreprise / 1 semaine école`. H1 sur 8 colonnes. Claim sur 2 lignes max (proposition : « Je fais tourner un réseau. J'apprends à le casser. »), deux actions seulement : `voir le réseau →` (texte) et `cv (pdf) ↓` (plaque). Au pied, **le cartouche** : 4 cellules + une cellule source ; chacune = label, valeur, **règle graduée à la même échelle** (1 trait = 1 unité, pas de 6 px), dérivation en 11 px (`2 nœuds · pve1 + pve3`). À 53 traits, la règle la plus longue fait ~318 px et se lit à la main. Mobile : tampon sous le kicker, H1 25,6vw, actions empilées, cartouche en 2×2 (pas de 5 px, 265 px de large). Aucune interaction hors liens. **Signature : le cartouche mesuré.**

**02 Réseau** — Tête pleine largeur. À gauche (5 col) : le registre des 8 segments (nom, VLAN, invités, services, exposé oui/non), puis les 3 opérations datées. À droite (7 col) : la **carte sticky** sous la barre, hauteur 62vh. Au-dessus de la carte, à droite, le commutateur `AVANT | APRÈS` ; le readout sous le titre de la carte : `8 segments · 53 invités · 47 services · 1 porte`. Une ligne sélectionnée allume sa bande et éteint les autres ; la carte et le readout suivent. La carte ne nomme que les 8 segments, les 4 portes et les 2 nœuds : les 47 services restent au registre, on ne grave pas 47 étiquettes. Les opérations portent les mêmes puces de segment, même état, même `aria-pressed` — un seul contrôle, deux emplacements. Mobile : tête → commutateur → carte 56vw → readout → registre (lignes non cliquables, tout est imprimé) → opérations (segments en clair). **Signature : la bascule.**
Les 3 opérations tiennent en 3 lignes : `date` (mono, col 1) · nom (H3) · résultat en une ligne (encre) · leçon en une ligne (encre douce) · puces de portée. Les trois pièces : **migration VLAN** (09/2026, 40+ invités, aucun service perdu) — la seule avec un état `AVANT` ; **segmentation pare-feu** (10/2026, la leçon « dégrouper d'abord ») ; **reboot noyau** (11/2026, 20 min sans invités, 36 relancés à la main). Aucune des deux dernières ne prétend avoir un état graphique.

**03 Sécurité** — Bande encre, coupe franche haut et bas. Tête : titre, lead, tampon honnête `cpts — en cours`. Deux colonnes 6/6 séparées par un filet `--deep-2` avec une croix au centre. Offense : 4 lignes de registre (THM top 2 %, 8 writeups, CPTS, THCon 2025), label / valeur / lien. Défense : le **crible** d'abord (100 cases, 10×10, `1 case = 147 alertes`), puis `14 700 → 2 940`, `−80 %`, `5/5 tests`, `28 agents`, et le tampon `CVSS 9.8 — mitigation provisoire` en dessous. Mobile : offense puis défense, crible 240 px, tout le texte hors du crible. **Signature : le crible.**

**04 Projets** — Tête. Quatre plaques en 2×2, séparées par des filets (pas de cartes flottantes) : `P.01 · domaine`, nom, claim 2 lignes, sceau 72 px, **ligne de preuve** (ex. `mapping de ports vérifié + rollback`), stack 3 max, statut, `dépôt ↗`. Pas de traverse, pas de pin, pas de cinquième plaque. Dessous, l'annexe : 20 dépôts, 2 colonnes, 13 px mono, points de conduite, `●` devant les 4 projets. Survol/focus d'une plaque : sa ligne d'annexe passe à l'encre, les autres à 40 %. Mobile : plaques en une colonne, annexe en une colonne ; la plaque imprime déjà son dépôt, l'annexe est la largeur, pas le détail. **Signature : la correspondance plaque ↔ annexe.**

**05 Contact** — À gauche (6 col) : la demande (`Une alternance cyber. Septembre 2027. Toulouse.`), le statut en 4 lignes (ESGI B3 SRC · sept. 2027 · Toulouse · 3/1), puis 4 adresses (mail + `copier`, cv, github, thm) avec points de conduite. À droite (6 col) : **le reçu** — chapitres 05, segments 08, invités 53, services 47, writeups 08, dépôts 20, total `la lettre`, tampon `complet`, pied perforé et code-barres repris de `plate-pop.css`. Il s'imprime à l'arrivée (`data-reveal-print` existant). Pied de page : wordmark rogné, crédit, retour au sommet, dernière ligne source. **Signature : le reçu.**

## 3. Interactions

| # | Interaction | Ch. | Pourquoi elle gagne son coût | Clavier | Mobile |
| --- | --- | --- | --- | --- | --- |
| 1 | Ancres de la barre | tous | Sauter à la pièce ; l'ancre active dit où l'on est. | Tab, Entrée ; focus titre | Panneau dans le flux, 44 px |
| 2 | Segment (registre + puces d'op) | 02 | Auditer la segmentation : la même sélection allume la carte et le registre. | Boutons, `aria-pressed`, Entrée/Espace | Lignes non cliquables ; tout est imprimé |
| 3 | `AVANT / APRÈS` | 02 | Rendre la migration VLAN lisible comme un état, pas comme un récit. | Deux boutons `aria-pressed`, readout `aria-live` | Tappable, carte en vue |
| 4 | Crible brut/filtré | 03 | Comprendre 14 700 → 2 940 comme une quantité, pas comme une phrase. | Bouton `aria-pressed`, valeur annoncée | Tappable, 44 px |
| 5 | Plaque ↔ annexe | 04 | Relier les 4 projets choisis aux 20 dépôts ; même registre, deux profondeurs. | Focus = même surbrillance | Aucune perte : tout est imprimé |
| 6 | Copier l'adresse | 05 | Le seul geste qu'un recruteur fait vraiment ; évite la sélection manuelle. | Bouton, Entrée ; confirmation lue | Indispensable, 44 px |
| 7 | `CV (PDF)` | barre + 05 | Sortie directe, sans route ni formulaire. | Lien natif | Ouvre le lecteur PDF |
| 8 | Langue FR/EN | barre | Un recruteur français lit FR ; un pair lit EN. | Deux boutons `aria-pressed` | Dans le panneau |

**États.** Survol : le filet 1 px se tire sous le label (140 ms) ; les liens texte gardent le Rollover. Focus : anneau cramoisi 2 px, offset 3 px, jamais retiré ; sur encre, `--mark-on-deep`. Sélection : carré cramoisi 6 px dans la marge + encre ; les autres bandes de la carte tombent à 25 % (280 ms). Aucune information n'existe uniquement au survol. Pas de curseur custom, pas de tooltip flottant.

## 4. Composants

**Gardés tels quels** — `SplitText` (titres et claim, copies `aria-hidden`), `ProjectSeal` (4 sceaux), `Grain`, `LangSwitch`, `SheetGrid` (état `data-deep` seulement, l'état `chart` part avec `#statement`), `bayer.ts` (les rangs servent au crible), le wordmark de pied (`clp`), les jetons de couleur/espace/typo (95 %).

**Adaptés** — `Ghost` : overprint **statique** (1 px / 0,6 px), plus de pointeur ni de vélocité ; H1 seulement. `Plate` : de 62vw à une cellule 2×2, + ligne de preuve + lien dépôt. `docket` : nouveaux chiffres, même perforation, mêmes points de conduite, même total plein. `NavBar` : cinq ancres, plus d'Index ni de son, CV en plaque, lecture = ancre active, filet de progression. `initSectionRig` : garde filet + repère + blocs ; **supprime le compteur de coordonnée** (mesurer l'offset de la page n'intéresse pas un recruteur) ; la marge porte `SourceLine`, statique. `index.html` : titre, description, og et fallback `noscript` réécrits pour les cinq chapitres (53 invités, 47 services). `Rollover` : réservé aux liens texte (barre, contact, retour au sommet). `MagneticButton` : supprimé ; la plaque CV se soulève de 2 px, c'est assez.

**Neufs** — `Cartouche` (4 règles graduées + source, dérivées d'un seul `content/inventory.ts`), `NetworkMap` (enveloppe React du SVG du collecteur ; groupes `data-segment`, deux états `data-state`), `SegmentLedger` + `SegmentChip` (un seul état, deux placements), `OpLog`, `NoiseScreen` (100 cases + commutateur), `RepoAnnex`, `CopyEmail`, `SourceLine`, `StatusStamp`. Tous lisent `inventory.ts` : aucun chiffre écrit deux fois.

**Supprimés** — `Atmosphere`, `scene.ts`, `shaders.ts`, `three` + `@types/three` ; `BootGate` ; `InstrumentChrome` ; `ScrollProgress` ; `Cursor` ; `PointerHud` ; `IndexOverlay` ; `Browse` ; `Statement` ; `Flight` (+ `atlas`, `curve`, `FlightScene`, `FlightStill`) ; `Operator` (son contenu migre dans Sécurité) ; `PlatePop` + `plate-pop.css` (le pied perforé et le code-barres migrent sur le CV et le reçu ; le plateau flottant n'a plus de mur de 20 noms et dupliquerait le readout) ; `Reprint` + `lib/reprint` (une seule page, donc plus de changement de route) ; `SoundToggle` + `lib/sound/*` ; `lib/pointer` ; les pages `work`, `notes`, `practice`, `about`, `project`, `not-found` ; `lib/router` réduit à `lib/anchors`, `seo` à une seule fiche + JSON-LD `Person`.

## 5. Mouvement

Trois durées, deux courbes, aucune boucle ambiante. Aucun autoplay : pas de son, pas de vidéo, pas de dérive au repos.
- `140 ms` — survol, filet, couleur. `280 ms` — changement d'état (segment, crible, plaque ↔ annexe). `900 ms` — entrée de chapitre. Courbe d'entrée `cubic-bezier(.16,1,.3,1)` ; courbe d'état `cubic-bezier(.33,1,.68,1)`. Le `--t-slow: 640ms` et le `--t-draw: 1100ms` sortent.
- **Chargement** : H1 sort de son masque (900 ms), claim +80 ms, cartouche +240 ms avec 80 ms entre cellules, tampon 280 ms à +600 ms. Total ≈ 2,1 s, mais tout est lisible dès la première frame (transform/opacité seulement).
- **Au scroll** : filet supérieur tiré (900 ms), mots du titre (900 ms, stagger 45 ms), lead +14 px (600 ms), instrument en fondu (280 ms, sans translation). Le règlement d'axe de largeur reste, sur les H2 seulement : 110 → 104 en 600 ms, après le masque, jamais pendant. Un seul ScrollTrigger d'entrée par chapitre via `initSectionRig`, plus celui du filet de progression.
- **À l'interaction** : la bascule déplace 53 points par `transform` + variables CSS, 640 ms, délai 6 ms par point (≤ 320 ms d'étalement), aucune allocation par frame. Le crible éteint 80 cases par bandes de 20 (60 ms entre bandes), 280 ms au total. `copié` reste 1,4 s puis revient : c'est un texte, pas une animation.
- **Mouvement réduit** : états finaux, pas version accélérée. Pas de Lenis, pas de masque, pas de règlement d'axe, pas de transition de points ni de cases ; la bascule et le crible changent instantanément (ce sont des fonctions, pas des décors). Le crible perd son stagger, pas son résultat.
- Aucun pin, aucun scrub, aucun parallaxe, aucun sticky animé. Le seul sticky est la carte, sur large seulement, et il ne bouge pas.

## 6. Ce qui rendrait ça Awwwards, pas seulement propre

1. **La bascule (Réseau).** La migration VLAN n'est pas racontée : elle est **rejouée**. État A : `vmbr0`, plus de 40 invités en un seul bloc. État B : 8 bandes, les invités concernés se répartissent (ceux qui étaient déjà en place ne bougent pas), les services restent allumés, le compteur `0 service perdu` ne bouge pas. 53 points au total, deux positions par point en variables CSS, une transition de 640 ms. C'est la preuve la plus forte du site, et elle tient dans un commutateur à deux positions.
2. **Le crible (Sécurité).** 14 700 alertes deviennent 100 cases ; le filtre en éteint 80. Le même écran Bayer que la feuille imprime le bruit du SIEM : la défense et le papier parlent enfin la même langue. Un recruteur SOC comprend le ratio en deux secondes, sans lire une ligne.
3. **Le cartouche (Couverture).** Les quatre chiffres ne sont pas une rangée de gros nombres : ce sont quatre règles graduées à la même échelle, qu'on peut **compter**. 53 invités font 53 traits. C'est un instrument de mesure, pas un tableau de bord — et c'est la première chose qui distingue la page d'un template.

Fil conducteur : la correspondance plaque ↔ annexe (Projets) applique la même grammaire que la carte ; le site n'a pas cinq idées d'interaction, il en a une, déclinée.

## 7. Risques et garde-fous

| Risque | Garde-fou |
| --- | --- |
| Le scan de 90 s meurt sur la carte | Les deux premières lignes de chaque chapitre disent le métier et le chiffre ; la carte a un état de repos lisible sans interaction ; le registre sous elle porte tout le texte. |
| L'interaction paraît décorative | Une seule grammaire ; chaque contrôle a un état visible et une version imprimée. Si l'information survit sans le geste, le geste est un bonus, pas une condition. |
| Mobile : carte illisible, hover impossible | La carte redevient une figure ; le registre et les opérations portent tout ; puces non cliquables ; cibles ≥ 44 px ; aucune info réservée au survol. |
| La bascule peut mentir | Les deux états sortent du plan VLAN réel ; un état non documenté n'est pas dessiné, et la ligne source le dit. |
| La bande encre casse le papier | Une seule bande, coupes franches, filets en `--deep-ink`, aucun halo ni flou ; `--mark-on-deep` mesuré à 3:1. |
| La densité redevient un mur | Contrat de copie (3 lignes max) ; l'annexe est le seul mur assumé, en 13 px mono avec points de conduite ; chaque bloc a une preuve, pas une introduction. |
| Le retrait du WebGL laisse un fond plat | Grain + grille + cartouche + dégradé statique ; si insuffisant, une plaque SVG de courbes au build, jamais un renderer. |
| FR/EN casse la barre | Cinq labels courts, test à 1024 px ; panneau dans le flux sous 1100 px ; le contenu long vit dans les sections, pas dans la barre. |
| Le bundle trahit le discours | `three` et son renderer sortent (la plus grosse dépendance) ; aucune lib d'animation ajoutée : GSAP et Lenis restent les seuls. |
| Lenis ralentit un recruteur pressé | Durée 1,15 → 0,9 s, pas de smooth sur tactile (déjà), mouvement réduit = scroll natif. |
