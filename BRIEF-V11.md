# BRIEF V11 — une page, cinq chapitres

Décisions verrouillées avec Clery le 14/12/2026. Ce document est la source de vérité
pour la réécriture du contenu et de la page. En cas de désaccord avec le code existant,
c'est ce document qui gagne.

## 0. Pourquoi on réécrit

Le site actuel vend un **builder** (20 projets, une carte, une belle feuille) et cache un
**opérateur** : segmentation VLAN, SIEM réglé, réponse à un CVE 9.8 sans patch, forensic de
renouvellement de certificats, miroir hors-site mesuré. Le public visé est un recruteur
d'alternance cyber (SOC ou offensif) et des pairs. La preuve doit passer avant la prose.

Ce qui reste : le vocabulaire imprimé / plan technique (feuille, loupe, grain, filets,
plaques perforées, docket, wordmark rogné). Ce qui part : le personnage qui suit le scroll,
le son, les routes secondaires, les chapitres qui parlent d'eux-mêmes.

## 1. La voix

- Une phrase = un fait. Aucun adjectif ne fait le travail d'un fait.
- Aucune phrase qui pourrait décrire quelqu'un d'autre.
- Un chiffre = une valeur + une date de relevé.
- Trois lignes maximum par bloc. Le détail derrière un lien.
- Le français est écrit, l'anglais est écrit — pas de traduction mot à mot.
- On assume les manques : « examen pas passé », « une seule restauration testée ».
- Mots bannis : passionné, passion, solutions, innovant, écosystème, expert, journey,
  cutting-edge, « j'aime », « je suis fier de ».

## 2. Le schéma de données

Nouveau fichier `src/content/site.ts`. Type `Bi` et helper `fr()` existants conservés.
Anciens fichiers `src/content/*.ts` conservés jusqu'au basculement de la page, puis supprimés.

```ts
export type Site = {
  asOf: string // '2026-11-08' — date du relevé des chiffres

  profile: {
    name: string
    role: Bi
    claim: Bi
    availability: { start: Bi; place: Bi; rhythm: Bi }
    links: { id: 'email' | 'cv' | 'github' | 'thm' | 'blog'; label: string; href: string | null; note: Bi }[]
  }

  readings: { value: string; label: Bi }[] // 4 max

  network: {
    lead: Bi
    map: { note: Bi } // la carte est un artefact séparé
    functions: { id: string; label: Bi; services: string[] }[] // 6 groupes max
    operations: { date: string; title: Bi; body: Bi; outcome: Bi }[] // 4 max
  }

  security: {
    lead: Bi
    offense: {
      rank: Bi
      writeups: { title: string; subject: Bi; href: string }[]
      ctf: { title: Bi; note: Bi }[]
      status: Bi // CPTS : modules en cours, examen pas passé
    }
    defense: {
      lead: Bi
      noise: { before: number; after: number; tests: number; note: Bi }
      items: { title: Bi; body: Bi }[]
    }
  }

  work: {
    lead: Bi
    projects: {
      slug: string
      name: string
      claim: Bi
      did: Bi<string[]> // 3 verbes
      stack: string[]
      href?: string
      access?: Bi
    }[]
    annex: { name: string; year: string; claim: Bi }[] // une ligne, 2 colonnes
  }

  contact: {
    lead: Bi
    status: Bi
    docket: Bi
  }
}
```

## 3. Les cinq chapitres

### 3.1 `#cover` — qui, dispo quand, preuve en trois secondes

- **Job** : en 3 s, on sait qui c'est, ce qu'il cherche, et que l'infra est réelle.
- **Preuve** : les 4 lectures dérivées.
- **Copy** :
  - H1 : `Clery Arque-Ferradou`
  - Claim FR : « Je fais tourner un réseau. J'apprends à le casser. »
    EN : “I run a network. I'm learning to break it.”
  - Dispo FR : « Alternance cyber — septembre 2027 — Toulouse — 3 semaines entreprise /
    1 semaine école. » EN : “Cybersecurity alternance — September 2027 — Toulouse —
    3 weeks company / 1 week school.”
  - Lectures : `2` nœuds · `53` invités · `47` services · `8` segments (+ « relevé le 08/11/2026 »).
- **Interaction** : iris de boot (conservé, origine fixe 76 % / 42 %), feuille + loupe en
  fond, aucun personnage. Nav = 5 ancres + FR/EN + CV.

### 3.2 `#network` — le réseau, colonne vertébrale

- **Job** : prouver qu'il opère une infra segmentée réelle et qu'il sait ce qui casse.
- **Preuve** : la carte du réseau + 4 opérations datées.
- **Vérité de la carte** : `atlas-live` est **arrêté depuis le 30/10/2026** (unité
  désactivée, `/api/state` en 502). On ne dit donc jamais « en direct » : la carte est
  dessinée depuis le fichier d'inventaire et porte sa date de relevé. Si Clery relance
  le collecteur, le texte pourra dire « live » — pas avant.
- **Copy** :
  - Lead FR : « Deux serveurs d'occasion dans un appartement, huit segments,
    cinquante-trois invités. Ce site tourne dessus. »
    EN : “Two second-hand servers in a flat, eight segments, fifty-three guests.
    This site runs on them.”
  - Opérations, intro : « Ce qui a cassé, ce que j'en ai fait. » / “What broke, and what I
    did about it.”
  - 3 opérations au registre du chapitre (le CVE vit dans la colonne défense de
    Sécurité, pas ici) :
    1. **26–28/09/2026 — la migration** : 40+ invités déplacés sur le plan VLAN 20/50,
       aucun service perdu ; recâblage `vmbr1` dans la même fenêtre. La gestion Proxmox
       et les NAS restent volontairement à plat.
    2. **21/10/2026 — la segmentation** : LAN non taggé en block-all + log, Guest isolé
       avec kill-switch VPN, Preprod **vidée** (elle garde un allow-all `[DEV]` : ne pas
       écrire « fermée »). Leçon retenue : une règle de groupe (sort 300000) gagne sur
       une règle d'interface (400000) — on dégroupe d'abord.
    3. **14→28/10/2026 — le SIEM mort pendant deux semaines** : `analysisd.rlimit_nofile`
       (458752) au-delà de la limite LXC, manager muet depuis le boot, trouvé par hasard.
       Corrigé à 524288, trou d'agent refermé, 4 agents fantômes supprimés.
- **Registre des fonctions** (6 groupes) : edge (pare-feu, reverse proxy, bastion),
  identité (SSO, secrets), sauvegarde (PBS, hors-site, NAS), supervision (métriques,
  SIEM, uptime), données & médias, dev & CI.
- **Interaction** : survol/focus d'un nœud de la carte → rôle + segment + nombre de
  services ; sur mobile, tap ouvre une fiche. La carte est la navigation du chapitre.
  Aucune IP, aucun port WAN, aucun hostname qui dessine un chemin d'attaque.

### 3.3 `#security` — les deux côtés

- **Job** : prouver l'offensif et le défensif, sans exagérer.
- **Preuve** : writeups liés + le filtre de bruit Wazuh.
- **Copy** :
  - Lead FR : « Top 2 % sur TryHackMe, huit writeups publiés, CPTS en cours — examen pas
    passé. » EN : “Top 2% on TryHackMe, eight published writeups, CPTS in progress —
    exam not taken.”
  - Défense FR : « Côté défense : 28 agents, 14 700 alertes ramenées à 2 940, cinq tests
    unitaires. » EN : “On the defensive side: 28 agents, 14,700 alerts cut to 2,940,
    five unit tests.”
  - Offensif : 7 writeups HTB (CBC 2025) + 1 THCon 2025 (`neoprivesc`), chacun avec son
    lien et son sujet en une ligne. Pas de placement inventé, pas de rang inventé.
  - Défensif : filtre de bruit (80 % de ET INFO/POLICY supprimés, exception sévérité 1),
    le manager muet **14 jours** avant d'être trouvé (honnêteté qui vaut mieux qu'un
    sans-faute), segmentation, pipeline de certificats réparé. Le CVE : 9.8,
    use-after-free dans la poignée de main TCP, mitigation intérimaire sur les 2 nœuds,
    8 VM et le VPS (réglages système + table nft rejouée au boot), périmètre
    **explicitement partiel**, aucun kernel corrigé, veille quotidienne. On raconte le
    processus, jamais la recette : ni version de kernel, ni limites de la mitigation.
- **Interaction** : le compteur 14 700 → 2 940 s'anime une seule fois à l'entrée du
  chapitre (respecte `prefers-reduced-motion`). Les writeups sont une liste de liens
  réels, pas des cartes décoratives.

### 3.4 `#work` — quatre pièces

- **Job** : prouver la portée d'ingénierie au-delà de l'infra.
- **Preuve** : quatre projets livrés, dont deux publics et un avec une politique de
  sécurité.
- **Copy** : lead FR « Quatre pièces, quatre problèmes différents. » / EN “Four pieces,
  four different problems.”
  1. **ludex** — « Une bibliothèque de jeux auto-hébergée qui ouvre le port elle-même —
     et le referme si la vérification échoue. » Rust + Tauri 2, SQLite (Postgres en
     option), AGPL-3.0, **v0.6.2 du 04/12/2026, 589 commits**, 9 workflows CI dont
     CodeQL et un scan de sécurité, image GHCR, docs sur GitHub Pages. Une seule UI
     React pour navigateur / desktop / PWA / TV. Remote play : cartographie de ports
     re-vérifiée et rollback si la vérification échoue, consentement explicite.
     Sécurité livrée : Argon2id, invitations stockées en SHA-256, TOTP + 10 codes de
     récupération non rejouables, sessions révocables côté serveur, garde path-traversal,
     ingest validé contre le SSRF, mises à jour desktop signées (minisign) qui
     rollback si le health check échoue. Lien : `github.com/cleeryy/ludex`.
  2. **fleett** — « Cinq agents, cinq configs, cinq upgrades : une console, un CLI, une
     rotation de clé. » Rust/axum, **v0.8.3 du 27/11/2026, 151 commits**, un projet
     Compose par agent sur disque, l'instance existante jamais touchée. OIDC/Authentik
     avec rôles `admin`/`viewer`, CSRF, audit, secrets **AES-256-GCM chiffrés au repos**
     avec la clé hors du data root, 5 règles d'egress `DOCKER-USER` appliquées au boot,
     `/metrics`, PWA. **Pas de fichier LICENSE : ne pas écrire « open-source ».**
     Lien : `github.com/cleeryy/fleett`.
  3. **calque** — « Un studio de peinture Android écrit de zéro : pas de code, pas
     d'asset, pas de format propriétaire. » Kotlin + moteur **C++17 testable hors
     device**, GPL-3.0, **v0.4.0-beta du 01/11/2026, 117 commits**. Moteur tuilé RGBA8,
     20 modes de fusion, PSD + OpenRaster, GIF animé et APNG écrits à la main,
     `.clip` en lecture seule par choix, zéro télémétrie, zéro compte, zéro backend.
     Lien : `github.com/cleeryy/openclip`.
  4. **cipherbot** — « Le système d'exploitation d'une communauté cyber : un binaire
     Rust, un fichier SQLite, aucune base externe. » Rust + serenity, **MIT**, un
     binaire + un SQLite. Modération et anti-raid, moteur CTF avec flags hachés en
     SHA-256 par guilde, intel (NVD, ATT&CK, RDAP, VirusTotal, DoH, HIBP en
     k-anonymat, crt.sh, Shodan, Wayback, urlscan), recon **passif uniquement** avec
     validation des IP globalement routables, `/metrics` non authentifié et documenté
     comme tel. Lien : `github.com/cleeryy/cipherbot`.
- **Annexe** : une ligne mono par dépôt (nom, année, claim), deux colonnes, zéro carte.
  Candidats : umbra, pivpn-web, proxcontrol, jambon, clarr, pxcli, wacx, atlas-live,
  vegjustice, enchante, fleett (déjà en avant), micforge, balcon, mealboard, arneph,
  gices, hello, blog, tchounis-pharmacy, fiches-pharmaco, ifsi-edt, gv-downloader,
  caddy-config, rogueplanet, infra-company. `zenfree` est abandonné : il sort.
- **Interaction** : quatre plaques en 2×2, séparées par des filets, pas de traversée
  pinnée, pas de pin, pas de cinquième plaque. Survol/focus d'une plaque : sa ligne
  d'annexe passe à l'encre, les autres à 40 %. La signature est la **correspondance
  plaque ↔ annexe**, pas le carrousel. Sur mobile, une colonne et l'annexe imprime tout.

### 3.5 `#contact` — convertir

- **Job** : une action, sans friction.
- **Preuve** : le docket dérivé (les chiffres du site imprimés comme un bordereau).
- **Copy** : lead FR « Alternance cyber, septembre 2027, Toulouse. » / EN “Cybersecurity
  alternance, September 2027, Toulouse.”
  Statut : ESGI B3 SRC · rythme 3/1 · Toulouse. Liens : email, CV PDF, GitHub,
  TryHackMe, blog.
- **Interaction** : copier l'email, télécharger le CV. Pas de formulaire. Le wordmark
  géant rogné reste en pied de page.
- **CV** : slot `null` tant que Clery n'a pas fourni le PDF ; le bouton est masqué, pas
  cassé.

## 4. Les faits

| Fait | Valeur | Note |
| --- | --- | --- |
| Nœuds | 2 (quorate 2/2) | PVE 9.2.20, kernel 7.0.14-26-pve ; pve1 64 Go, pve3 ~157 Gio (pas 172), 32 threads chacun |
| Invités | 53 = 42 LXC + 11 VM, 47 en marche | le site disait 52 : périmé |
| Services documentés | 47 pages | 44 services + edge/infra/lab ; le site disait 45 |
| Segments | 8 (LAN + 7 VLAN en 10.1.x) | le 192.168.1.0/24 legacy n'est pas compté ; on abandonne « 66 routes » |
| PBS | 985 Go, keep-7 02:00, keep-3 04:00, GC dimanche 05:00, vérif mensuelle **4/4 OK** | 10/09, 01/10, 09/10, 01/11 ; 277 524 chunks, dedup 17,14 |
| Hors-site | 357 946 fichiers / 481,8 Go, delta 24 Mo | mesuré le 27/10/2026, miroir Scarif |
| Wazuh | **28 agents actifs** (27 + l'agent du manager), 71 011 documents de vulnérabilités, 233 542 alertes | 4 agents fantômes supprimés le 28/10 |
| Règles Wazuh custom | **aucune** | roadmap étape 4 ; les « 11 règles » de FACTS n'ont aucune source |
| Bruit | ~14 700 alertes, ~11 800 supprimées (~80 %), 5/5 tests | 14 700 → 2 940 |
| Authentik | 20 applications (10 OIDC + 10 forward-auth) | politique MFA non documentée |
| NAT | 5 entrées, dont SMTP 25/tcp public | **ne jamais publier** |
| Rangs | THM **Top 2 %**, 63 jours de série, 538 événements sur l'année, 35 de score de capacité, ligue Bronze, profil créé en février 2020 | **vérifié sur le profil public le 14/12/2026** ; le 2e compte `cleeryyy` est inactif (top 7 %, 2023) : ne pas publier |
| Writeups | 8 (7 HTB CBC 2025 + THCon 2025) | liens réels |
| CPTS | aucune certification détenue ; modules en cours, examen pas passé | honnête |
| École | ESGI B3 SRC | |
| Alternance | sept. 2027, Toulouse, 3 sem / 1 sem | |
| Preprod | vide depuis le 21/10, **pas fermée** (allow-all `[DEV]`) | ne pas écrire « fermée » |
| atlas-live | **arrêté depuis le 30/10**, unité désactivée, 502 | carte statique datée, jamais « en direct » |

Tout chiffre affiché doit venir d'une seule source et porter une date. Si le sweep doc
corrige une valeur, c'est le sweep qui gagne et ce tableau est mis à jour.

## 5. Ce qu'on supprime

- Le visage : yeux/nez/bouche, clignements, tête qui suit la souris, route de l'instrument.
- Le son : 4 fichiers Web Audio, le toggle, le déverrouillage au geste.
- Les routes `/work`, `/work/:slug`, `/notes`, `/practice`, `/about`.
- L'overlay Index et le mur des 20 plaques.
- Les chapitres `#statement`, `#flight`, `#index`.
- `zenfree` du contenu.
- Toute affirmation de rang qui contredit les writeups.

## 6. Contraintes techniques

- Un seul `WebGLRenderer`, un seul ticker gsap, aucun second RAF ni listener de scroll.
- Aucune allocation par frame dans la scène.
- `prefers-reduced-motion` respecté partout, y compris le compteur et la traversée.
- Bilingue FR/EN, `Bi` + `fr()`, pas de sémi-colons, 2 espaces, quotes simples.
- `noUnusedLocals`, `verbatimModuleSyntax`. Aucun `any` ajouté.
- La page doit rester lisible et rapide sur mobile 390 px, sans hover.

## 7. Definition of done

- `pnpm typecheck`, `pnpm lint`, `pnpm build` verts.
- Une seule route, cinq ancres, aucune page secondaire.
- Aucun son, aucun personnage.
- Les 5 chapitres ont chacun un job, une preuve, une interaction justifiée.
- Chiffres cohérents entre cover, réseau, sécurité et docket.
- Captures Playwright en 1440, 768 et 390 px, FR et EN, mouvement réduit inclus.
