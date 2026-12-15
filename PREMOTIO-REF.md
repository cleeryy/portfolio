# PREMOTIO-REF — l'effet « library » à appliquer au chapitre Projets (v18)

Mesures relevées sur https://premotio.com/ (section `.categories`, 1440×900, 2026-12-15).
Captures : `.playwright-mcp/prem-cat-0..5.png`. On reproduit le **principe** (liste épinglée,
flèche qui glisse, opacités par palier), pas leur CSS/JS ni leurs images.

## Ce que fait la référence

- **Stage épinglé** : la section est `position: sticky; top: 0; height: 100vh` dans une piste
  de scroll plus longue (plusieurs écrans). Le scroll fait avancer l'index actif ; tout bouge
  en scrub (réversible).
- **Liste verticale** de 7 noms, lignes de **90 px**, très gros texte (~64–72 px), alignés
  à gauche, colonne de titres ~1/3 de l'écran.
- **Règle graduée** (fines graduations verticales) dans la marge gauche de la liste.
- **Opacités par palier** : actif = 1. Les autres suivent la distance : voisin 0.6, puis 0.5,
  0.4, 0.3, 0.2, 0.1 (mesuré : `[1,.6,.5,.4,.3,.2,.1]`, et quand la ligne 2 devient active :
  `[.6,1,.6,.5,.4,.3,.2]`). Transition douce (~0.5 s).
- **Flèche `→`** dans la gouttière gauche de la ligne active : la ligne active est indentée
  d'environ **40 px** pour lui laisser la place ; la flèche **translateY de 90 px par ligne**
  avec un ressort (mesuré à mi-course : 98.68 px pour la ligne 2, 195.69 px pour la ligne 3),
  et un léger overshoot. Entrée/sortie de la flèche en fondu/glissement.
- **Entrée des titres** : masque ligne par ligne (reveal-line-mask), translation ±100 %.
- **Droite** : collage de visuels qui change avec l'élément actif (ici : cover/scène du
  projet actif). Les visuels ne sont pas dans le flux de la liste.

## Application au chapitre `work` de Clery

Contenu verrouillé : 4 projets `ludex`, `fleett`, `calque`, `cipherbot` (inventory.projects) +
annexe 20 dépôts. DA actuelle : papier `#f4f3ee`, encre `#0e0e0e`, 6 couleurs flash,
Instrument Sans 500 + EB Garamond italique, pas d'arrondi.

- **Stage sticky 100svh** dans `#work`, piste ≈ 4 × 100vh (+ fin pour l'annexe). Le scroll
  fait avancer l'index actif 0→3, réversible.
- **Gauche** : la liste des 4 noms de projets (très gros, même esprit que la liste premotio),
  règle graduée dans la marge, opacités par palier (actif 1, voisins 0.6 / 0.5 / 0.45 min),
  **flèche `→`** qui glisse de ligne en ligne avec ressort et décale la ligne active.
  Les lignes sont de vrais boutons focusables (clic = aller au projet) + `aria-current`.
  Rien d'info-only au survol.
- **Droite** : le panneau du projet actif — cover `ProjectSeal` 330×420 (accent du projet),
  claim, preuve, « ce que j'ai construit » (3 puces), meta-pairs (stack, licence, état,
  version, commits), lien dépôt (RuleLink). Swap animé entre projets (opacité/scale bounce
  comme prévu au spec v14). Une seule source de vérité : l'index actif.
- **Annexe** : sous la piste, inchangée (20 dépôts, 2 colonnes, correspondance avec le
  projet actif si simple).
- **Mobile 390** : pas de sticky-long ; garder le deck horizontal/onglets actuel (ou liste
  + panneau empilés) — l'essentiel est que chaque projet reste lisible et atteignable.
- **Réduit** : pas de sticky/scrub — les 4 projets en flux normal, panneaux visibles ou
  onglets instantanés ; annexe inchangée.
- **Métriques** : hauteur totale 1440×900 à mesurer (v17 ~12,5 k px ; viser ≤ ~15 k px).
  Un seul ScrollTrigger scrub pour `work`, un seul ticker.
