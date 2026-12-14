import type { Bi } from '../lib/i18n'
import { fr } from '../lib/typo'

/* ============================================================================
   inventory.ts — every number on the sheet, written once
   ----------------------------------------------------------------------------
   The page has five chapters and one source of counts. This module is that
   source: the cluster, the eight segments, the four doors, the three dated
   operations, the security readings, the four projects and the twenty
   repositories. A component may format a number from here; it may not restate
   one.

   Rules that hold for every block:

   - `asOf` is the day the block was read and `source` is the surface it came
     from, because a number without a date is decoration;
   - counts that can be summed are summed from the rows beside them, so the
     cover and the ledger cannot print different totals;
   - no address, no port and no hostname that draws a path to a service leaves
     this file: a segment is an id, a role, and how many things sit in it;
   - the TryHackMe reading is dated separately (`rankAsOf`): the rest of the
     sheet was read on 08/11/2026, the public profile on 14/12/2026.

   Where a fact is partial, the partiality is written here rather than smoothed
   over: preproduction is empty but not closed, `atlas-live` is stopped, the CVE
   is mitigated and not patched, the CPTS exam is not taken.
   ========================================================================== */

/** One reading: the day it was taken, and the surface that gave it. */
export type Reading = {
  asOf: string
  source: string
}

/* -------------------------------------------------------------------------- */
/* The cluster                                                                 */
/* -------------------------------------------------------------------------- */

export type Node = {
  id: string
  cpu: string
  ramGb: number
  threads: number
}

export type NodesBlock = Reading & {
  cluster: string
  quorum: string
  members: Node[]
}

/* -------------------------------------------------------------------------- */
/* The segments                                                               */
/* -------------------------------------------------------------------------- */

/** The eight routed segments. `lan` is the untagged one, so it has no VLAN id. */
export type SegmentId = 'lan' | 'admin' | 'prod' | 'preprod' | 'iot' | 'guest' | 'mgmt' | 'home'

export type Segment = {
  id: SegmentId
  name: Bi
  vlan: number | null
  guests: number
  services: number
  /** True when a service on this segment is reachable from the internet. */
  exposed: boolean
  role: Bi
}

export type SegmentsBlock = Reading & {
  rows: Segment[]
}

/* -------------------------------------------------------------------------- */
/* The doors                                                                  */
/* -------------------------------------------------------------------------- */

/** The four ways the outside reaches the lab. No port, no address. */
export type DoorId = 'firewall' | 'proxy' | 'bastion' | 'mail'

export type Door = {
  id: DoorId
  name: Bi
  role: Bi
}

export type DoorsBlock = Reading & {
  rows: Door[]
}

/* -------------------------------------------------------------------------- */
/* The operations                                                             */
/* -------------------------------------------------------------------------- */

export type SegmentShare = {
  segment: SegmentId
  guests: number
}

export type BeforeAfter = {
  /** The guests on VLAN 20 + 50 today, in one block before, two segments after. */
  moved: number
  /** The guests that never left their segment: LAN 1 + Admin 1 + Home 2. */
  unmoved: number
  before: { label: Bi; guests: number }
  after: {
    label: Bi
    guests: number
    /** Sums to `moved`; one entry per band the toggle has to draw. */
    distribution: SegmentShare[]
  }
}

export type Operation = {
  date: string
  title: Bi
  body: Bi
  lesson: Bi
  scope: SegmentId[]
  /** Only the VLAN migration has two states to replay. */
  beforeAfter?: BeforeAfter
}

export type OperationsBlock = Reading & {
  rows: Operation[]
}

/** Two backup tiers, and how many of them were ever booted back. */
export type BackupsBlock = Reading & {
  tiers: number
  restores: number
  lastRestore: string
}

/* -------------------------------------------------------------------------- */
/* The two sides                                                              */
/* -------------------------------------------------------------------------- */

export type WriteupEvent = 'cbc-2025' | 'thcon-2025'

export type Writeup = {
  title: string
  subject: Bi
  href: string
  event: WriteupEvent
}

export type ThmRank = {
  /** The profile prints a percentage, not a score. */
  percent: number
  /** Derived from `percent`, so the label and the number cannot drift. */
  rank: string
  href: string
  streakDays?: number
  events?: number
}

export type NoiseFilter = {
  before: number
  after: number
  cells: number
  perCell: number
  tests: string
}

export type Cve = {
  score: string
  status: Bi
  scope: Bi
}

export type Offense = {
  thm: ThmRank
  writeups: Writeup[]
  cpts: { status: Bi; href: string }
  ctf: { name: string; note: Bi; href: string }
}

export type Defense = {
  noise: NoiseFilter
  agents: number
  /** Days the manager was down before anyone noticed. */
  wazuhBlindDays: number
  cve: Cve
}

export type SecurityBlock = Reading & {
  /** The profile was read later than the rest of the sheet. Not optional. */
  rankAsOf: string
  offense: Offense
  defense: Defense
}

/* -------------------------------------------------------------------------- */
/* The work                                                                   */
/* -------------------------------------------------------------------------- */

export type ProjectRelease = {
  version: string
  date: string
  commits: number
}

export type Project = {
  slug: string
  name: string
  year: string
  status: Bi
  claim: Bi
  /** The one line that proves the claim, printed under the plate. */
  proofLine: Bi
  did: Bi<string[]>
  stack: string[]
  href: string
  /** A note, not a badge: `fleett` has no LICENSE file and says so. */
  license: Bi
  release?: ProjectRelease
}

export type ProjectsBlock = Reading & {
  rows: Project[]
}

export type AnnexEntry = {
  name: string
  year: string
  claim: Bi
  /** The four pieces that already have a plate of their own. */
  featured?: boolean
}

export type AnnexBlock = Reading & {
  rows: AnnexEntry[]
}

/* -------------------------------------------------------------------------- */
/* The ask                                                                    */
/* -------------------------------------------------------------------------- */

export type ContactStatus = {
  school: string
  start: Bi
  place: string
  /** The compact form the status block prints: `3/1`. */
  rhythm: Bi
  /** The same rhythm, written out for the availability stamp. */
  rhythmLong: Bi
}

export type ContactBlock = Reading & {
  email: string
  github: string
  thm: string
  blog: string
  /** No PDF yet, so no link: the button is hidden, not broken. */
  cv: string | null
  status: ContactStatus
}

/* -------------------------------------------------------------------------- */
/* The counts                                                                 */
/* -------------------------------------------------------------------------- */

export type Counts = Reading & {
  nodes: number
  doors: number
  guests: number
  lxc: number
  vm: number
  running: number
  services: number
  segments: number
  repos: number
  writeups: number
}

export type Inventory = {
  asOf: string
  counts: Counts
  nodes: NodesBlock
  segments: SegmentsBlock
  doors: DoorsBlock
  operations: OperationsBlock
  backups: BackupsBlock
  security: SecurityBlock
  projects: ProjectsBlock
  annex: AnnexBlock
  contact: ContactBlock
}

/* -------------------------------------------------------------------------- */
/* The reading                                                                */
/* -------------------------------------------------------------------------- */

/** The day every count on the sheet was read. Written once, interpolated. */
const AS_OF = '2026-11-08'

/** The Proxmox reading of the same day: 42 containers, 11 virtual machines. */
const GUESTS = { lxc: 42, vm: 11, running: 47 }

/** Quatorze jours de manager muet, écrits une fois. */
const WAZUH_BLIND_DAYS = 14

/** Le pourcentage que le profil public affiche. Le rang en est dérivé. */
const THM_PERCENT = 2

const memberRows: Node[] = [
  // 32 threads each: two sockets on pve1, two on pve3. `pvesh` reports ~157 GiB
  // on pve3, not the 172 a first pass had guessed.
  { id: 'pve1', cpu: '2 × Xeon E5-2450 v2', ramGb: 64, threads: 32 },
  { id: 'pve3', cpu: '2 × Xeon Silver 4208', ramGb: 157, threads: 32 },
]

const segmentRows: Segment[] = [
  {
    id: 'lan',
    name: { en: 'LAN', fr: 'LAN' },
    vlan: null,
    guests: 1,
    services: 2,
    exposed: false,
    role: {
      en: 'Hypervisor management, the NAS and the firewall WAN — flat by choice.',
      fr: fr('Gestion des hyperviseurs, NAS et WAN du pare-feu — à plat par choix.'),
    },
  },
  {
    id: 'admin',
    name: { en: 'Admin', fr: 'Admin' },
    vlan: 10,
    guests: 1,
    services: 1,
    exposed: false,
    role: {
      en: 'One lab desktop on DHCP; no fixed workstation documented.',
      fr: fr('Un poste labo en DHCP\u00a0; aucun poste fixe documenté.'),
    },
  },
  {
    id: 'prod',
    name: { en: 'Production', fr: 'Production' },
    vlan: 20,
    guests: 41,
    services: 36,
    exposed: true,
    role: {
      en: 'What answers: ingress, applications, media.',
      fr: fr('Ce qui répond\u00a0: ingress, applications, médias.'),
    },
  },
  {
    id: 'preprod',
    name: { en: 'Preproduction', fr: 'Préproduction' },
    vlan: 25,
    guests: 0,
    services: 0,
    exposed: false,
    role: {
      en: 'Empty since 21/10, not closed: a [DEV] allow-all is still in place.',
      fr: fr('Vide depuis le 21/10, pas fermée\u00a0: un allow-all [DEV] est encore en place.'),
    },
  },
  {
    id: 'iot',
    name: { en: 'IoT', fr: 'IoT' },
    vlan: 30,
    guests: 0,
    services: 0,
    exposed: false,
    role: {
      en: 'Configured, no host observed.',
      fr: fr('Configurée, aucun hôte observé.'),
    },
  },
  {
    id: 'guest',
    name: { en: 'Guest', fr: 'Invités' },
    vlan: 40,
    guests: 0,
    services: 0,
    exposed: false,
    role: {
      en: 'Isolated, VPN kill-switch, no lease observed.',
      fr: fr('Isolée, kill-switch VPN, aucun bail observé.'),
    },
  },
  {
    id: 'mgmt',
    name: { en: 'Management', fr: 'Management' },
    vlan: 50,
    guests: 8,
    services: 5,
    exposed: false,
    role: {
      en: 'PBS, DNS, metrics and the SIEM.',
      fr: fr('PBS, DNS, métriques et SIEM.'),
    },
  },
  {
    id: 'home',
    name: { en: 'Home', fr: 'Maison' },
    vlan: 60,
    guests: 2,
    services: 1,
    exposed: false,
    role: {
      en: 'Two experiment guests, AirVPN egress.',
      fr: fr('Deux invités d’expérimentation, sortie AirVPN.'),
    },
  },
]

const doorRows: Door[] = [
  {
    id: 'firewall',
    name: { en: 'firewall', fr: 'pare-feu' },
    role: {
      en: 'The only router: seven VLANs and the NAT.',
      fr: fr('Le seul routeur\u00a0: sept VLAN et le NAT.'),
    },
  },
  {
    id: 'proxy',
    name: { en: 'reverse proxy', fr: 'proxy inverse' },
    role: {
      en: 'Terminates TLS, routes the public and the private zone.',
      fr: fr('Termine le TLS, route la zone publique et la zone privée.'),
    },
  },
  {
    id: 'bastion',
    name: { en: 'SSH bastion', fr: 'bastion SSH' },
    role: {
      en: 'The only shell door, behind the SSO.',
      fr: fr('La seule porte shell, derrière le SSO.'),
    },
  },
  {
    id: 'mail',
    name: { en: 'mail', fr: 'mail' },
    role: {
      en: 'Inbound and outbound SMTP on one server.',
      fr: fr('SMTP entrant et sortant sur un seul serveur.'),
    },
  },
]

/** Guests on a segment, read from the one distribution above. */
const guestsOn = (id: SegmentId): number => segmentRows.find((row) => row.id === id)?.guests ?? 0

/** The two bands the VLAN migration has to draw, and their counts. */
const movedShares: SegmentShare[] = [
  { segment: 'prod', guests: guestsOn('prod') },
  { segment: 'mgmt', guests: guestsOn('mgmt') },
]
const movedTotal = movedShares.reduce((sum, share) => sum + share.guests, 0)
const allGuests = segmentRows.reduce((sum, row) => sum + row.guests, 0)

const operationRows: Operation[] = [
  {
    date: '26–28/09/2026',
    title: { en: 'the migration', fr: 'la migration' },
    body: {
      en: '40+ guests moved onto the VLAN 20/50 plan. No service lost.',
      fr: fr('40+ invités déplacés sur le plan VLAN 20/50. Aucun service perdu.'),
    },
    lesson: {
      en: 'The vmbr1 trunk was recabled in the same window. Proxmox management and the NAS stay flat. The console survives a firewall failure.',
      fr: fr('Le trunk vmbr1 a été recâblé dans la même fenêtre. Gestion Proxmox et NAS restent à plat. La console survit à une panne du pare-feu.'),
    },
    scope: ['prod', 'mgmt'],
    // A plan replay, not a historical headcount: the guests that sit on
    // VLAN 20 and 50 today, in one block before and two bands after. The
    // others never moved — LAN, Admin and Home — so the toggle can place all
    // 53 points: `moved` + `unmoved`.
    beforeAfter: {
      moved: movedTotal,
      unmoved: allGuests - movedTotal,
      before: { label: { en: 'untagged LAN', fr: 'LAN non taggé' }, guests: movedTotal },
      after: {
        label: { en: 'VLAN 20 + 50', fr: 'VLAN 20 + 50' },
        guests: movedTotal,
        distribution: movedShares,
      },
    },
  },
  {
    date: '21/10/2026',
    title: { en: 'the segmentation', fr: 'la segmentation' },
    body: {
      en: 'The untagged LAN blocked and logged. The Guest VLAN was isolated with a VPN kill-switch. Preproduction emptied.',
      fr: fr('LAN non taggé bloqué et journalisé. Le VLAN Invités a été isolé avec un kill-switch VPN. Préproduction vidée.'),
    },
    lesson: {
      en: 'A group rule (300000) beats an interface rule (400000): ungroup first.',
      fr: fr('Une règle de groupe (300000) gagne sur une règle d’interface (400000)\u00a0: on dégroupe d’abord.'),
    },
    scope: ['lan', 'guest', 'preprod'],
  },
  {
    date: '14→28/10/2026',
    title: { en: 'the silent SIEM', fr: 'le SIEM muet' },
    body: {
      en: `The manager did not start for ${WAZUH_BLIND_DAYS} days. Found by accident, not by an alert.`,
      fr: fr(`Le manager n’a pas démarré pendant ${WAZUH_BLIND_DAYS} jours. Trouvé par hasard, pas par une alerte.`),
    },
    lesson: {
      en: 'Wazuh asks for 458752, above the container limit. The limit was raised to 524288. Four ghost agents removed.',
      fr: fr('Wazuh demande 458752, au-dessus de la limite du conteneur. La limite a été relevée à 524288. Quatre agents fantômes supprimés.'),
    },
    scope: ['mgmt'],
  },
]

const writeupRows: Writeup[] = [
  {
    title: 'lemon industries',
    subject: {
      en: 'SSTI in a WordPress plugin — CVE-2024-6386 — with the quote filter bypassed.',
      fr: fr('SSTI dans un plugin WordPress — CVE-2024-6386 — avec le filtre de quotes contourné.'),
    },
    href: 'https://blog.cleeryy.cloud/writeups/cbc2025/lemon-industries/',
    event: 'cbc-2025',
  },
  {
    title: 'notesy',
    subject: {
      en: 'Stored XSS, and the Selenium bot that reads the note back to you.',
      fr: fr('XSS stocké, et le bot Selenium qui vous relit la note.'),
    },
    href: 'https://blog.cleeryy.cloud/writeups/cbc2025/notesy/',
    event: 'cbc-2025',
  },
  {
    title: 'scrapeware',
    subject: {
      en: 'SSRF into Redis, a pickle payload, and a shell.',
      fr: fr('SSRF vers Redis, une charge pickle, et un shell.'),
    },
    href: 'https://blog.cleeryy.cloud/writeups/cbc2025/scrapeware/',
    event: 'cbc-2025',
  },
  {
    title: 'bankflip',
    subject: {
      en: 'AES-CBC bit-flipping against a Flask session, one block at a time.',
      fr: fr('Bit-flipping AES-CBC contre une session Flask, bloc par bloc.'),
    },
    href: 'https://blog.cleeryy.cloud/writeups/cbc2025/bankflip/',
    event: 'cbc-2025',
  },
  {
    title: 'threekeys',
    subject: {
      en: 'An ELF with three AES keys and an order short enough to brute force.',
      fr: fr('Un ELF à trois clés AES et un ordre assez court pour être attaqué.'),
    },
    href: 'https://blog.cleeryy.cloud/writeups/cbc2025/threekeys/',
    event: 'cbc-2025',
  },
  {
    title: 'monkey',
    subject: {
      en: 'A PowerShell dropper, a .NET assembly, an XOR key, and the pcap behind it.',
      fr: fr('Un dropper PowerShell, un assembly .NET, une clé XOR, et le pcap derrière.'),
    },
    href: 'https://blog.cleeryy.cloud/writeups/cbc2025/monkey/',
    event: 'cbc-2025',
  },
  {
    title: 'one more round',
    subject: {
      en: 'Solidity reentrancy, and the accounting that hides it.',
      fr: fr('Réentrance Solidity, et la comptabilité qui la cache.'),
    },
    href: 'https://blog.cleeryy.cloud/writeups/cbc2025/one-more-round/',
    event: 'cbc-2025',
  },
  {
    title: 'neoprivesc',
    subject: {
      en: 'A NixOS box, a sudo rule that looks harmless, and a way up.',
      fr: fr('Une machine NixOS, une règle sudo qui paraît inoffensive, et un chemin vers le haut.'),
    },
    href: 'https://blog.cleeryy.cloud/writeups/thcon2025/neoprivesc/',
    event: 'thcon-2025',
  },
]

const projectRows: Project[] = [
  {
    slug: 'ludex',
    name: 'ludex',
    year: '2026',
    status: { en: 'in progress', fr: 'en cours' },
    claim: {
      en: 'A self-hosted game library that opens the port itself — and closes it if the check fails.',
      fr: fr('Une bibliothèque de jeux auto-hébergée qui ouvre le port elle-même — et le referme si la vérification échoue.'),
    },
    proofLine: {
      en: 'port mapping verified, rollback on failure',
      fr: fr('mapping de ports vérifié, retour arrière si échec'),
    },
    did: {
      en: [
        'Wrote Argon2id accounts, SHA-256 invitations, TOTP and ten non-replayable recovery codes.',
        'Kept one React UI for browser, desktop, PWA and TV.',
        'Signed desktop updates with minisign, with a rollback when the health check fails.',
      ],
      fr: [
        fr('Écrit les comptes Argon2id, les invitations en SHA-256, le TOTP et dix codes de récupération non rejouables.'),
        fr('Gardé une seule UI React pour navigateur, desktop, PWA et TV.'),
        fr('Signé les mises à jour desktop avec minisign, avec retour arrière si le health check échoue.'),
      ],
    },
    stack: ['Rust', 'Tauri 2', 'SQLite'],
    href: 'https://github.com/cleeryy/ludex',
    license: { en: 'AGPL-3.0', fr: 'AGPL-3.0' },
    release: { version: 'v0.6.2', date: '04/12/2026', commits: 589 },
  },
  {
    slug: 'fleett',
    name: 'fleett',
    year: '2026',
    status: { en: 'in progress', fr: 'en cours' },
    claim: {
      en: 'Five agents, five configs, five upgrades: one console, one CLI, one key rotation.',
      fr: fr('Cinq agents, cinq configs, cinq upgrades\u00a0: une console, un CLI, une rotation de clé.'),
    },
    proofLine: {
      en: '5 egress rules applied at boot',
      fr: fr('5 règles egress appliquées au boot'),
    },
    did: {
      en: [
        'One Compose project per agent on disk; the existing instance is never touched.',
        'Encrypted the secrets with AES-256-GCM, key outside the data root.',
        'Wired OIDC through Authentik with admin and viewer roles, CSRF and an audit trail.',
      ],
      fr: [
        fr('Un projet Compose par agent sur disque\u00a0; l’instance existante n’est jamais touchée.'),
        fr('Chiffré les secrets en AES-256-GCM, clé hors du data root.'),
        fr('Câblé l’OIDC via Authentik avec rôles admin et viewer, CSRF et journal d’audit.'),
      ],
    },
    stack: ['Rust', 'axum', 'Docker'],
    href: 'https://github.com/cleeryy/fleett',
    license: {
      en: 'no LICENSE file — not open source',
      fr: fr('pas de fichier LICENSE — pas open source'),
    },
    release: { version: 'v0.8.3', date: '27/11/2026', commits: 151 },
  },
  {
    slug: 'calque',
    name: 'calque',
    year: '2026',
    status: { en: 'beta', fr: 'bêta' },
    claim: {
      en: 'A painting studio for Android written from zero: no borrowed code, no assets, no proprietary format.',
      fr: fr('Un studio de peinture Android écrit de zéro\u00a0: pas de code, pas d’asset, pas de format propriétaire.'),
    },
    proofLine: {
      en: 'C++17 engine tested off-device',
      fr: fr('moteur C++17 testé hors device'),
    },
    did: {
      en: [
        'Built the tiled RGBA8 engine in C++17, testable without a tablet.',
        'Wrote 20 blend modes, PSD and OpenRaster, plus GIF and APNG by hand.',
        'Kept .clip read-only by choice: no telemetry, no account, no backend.',
      ],
      fr: [
        fr('Construit le moteur tuilé RGBA8 en C++17, testable sans tablette.'),
        fr('Écrit 20 modes de fusion, PSD et OpenRaster, plus GIF et APNG à la main.'),
        fr('Gardé .clip en lecture seule par choix\u00a0: zéro télémétrie, zéro compte, zéro backend.'),
      ],
    },
    stack: ['Kotlin', 'C++17', 'Android'],
    href: 'https://github.com/cleeryy/openclip',
    license: { en: 'GPL-3.0', fr: 'GPL-3.0' },
    release: { version: 'v0.4.0-beta', date: '01/11/2026', commits: 117 },
  },
  {
    slug: 'cipherbot',
    name: 'cipherbot',
    year: '2026',
    status: { en: 'in production', fr: 'en production' },
    claim: {
      en: 'A security community’s operating system: one Rust binary, one SQLite file, no external database.',
      fr: fr('Le système d’exploitation d’une communauté cyber\u00a0: un binaire Rust, un fichier SQLite, aucune base externe.'),
    },
    proofLine: {
      en: 'one binary, one SQLite file, no external database',
      fr: fr('un binaire, un SQLite, zéro base externe'),
    },
    did: {
      en: [
        'Hashed CTF flags per guild in SHA-256.',
        'Put NVD, ATT&CK, RDAP, VirusTotal, DoH, HIBP, crt.sh, Shodan, Wayback and urlscan behind one grammar.',
        'Kept recon passive, with only globally routable addresses accepted.',
      ],
      fr: [
        fr('Haché les flags CTF par guilde en SHA-256.'),
        fr('Réuni NVD, ATT&CK, RDAP, VirusTotal, DoH, HIBP, crt.sh, Shodan, Wayback et urlscan derrière une seule grammaire.'),
        fr('Gardé la recon passive, avec seulement des adresses globalement routables acceptées.'),
      ],
    },
    stack: ['Rust', 'serenity', 'SQLite'],
    href: 'https://github.com/cleeryy/cipherbot',
    license: { en: 'MIT', fr: 'MIT' },
  },
]

const annexRows: AnnexEntry[] = [
  {
    name: 'ludex',
    year: '2026',
    featured: true,
    claim: {
      en: 'Self-hosted game library, GameVault-compatible, in Rust and Tauri.',
      fr: fr('Bibliothèque de jeux auto-hébergée, compatible GameVault, en Rust et Tauri.'),
    },
  },
  {
    name: 'fleett',
    year: '2026',
    featured: true,
    claim: {
      en: 'Web console and CLI for fleets of Hermes agents in Docker.',
      fr: fr('Console web et CLI pour des flottes d’agents Hermes en Docker.'),
    },
  },
  {
    name: 'calque',
    year: '2026',
    featured: true,
    claim: {
      en: 'Android painting app, clean-room, GPL-3.0.',
      fr: fr('Application de peinture Android, écrite de zéro, GPL-3.0.'),
    },
  },
  {
    name: 'cipherbot',
    year: '2026',
    featured: true,
    claim: {
      en: 'One Rust binary, one SQLite file: a security community’s bot.',
      fr: fr('Un binaire Rust, un fichier SQLite\u00a0: le bot d’une communauté cyber.'),
    },
  },
  {
    name: 'umbra',
    year: '2026',
    claim: {
      en: 'A PiVPN/WireGuard manager.',
      fr: fr('Un gestionnaire PiVPN/WireGuard.'),
    },
  },
  {
    name: 'pivpn-web',
    year: '2025',
    claim: {
      en: 'A web interface for PiVPN.',
      fr: fr('Une interface web pour PiVPN.'),
    },
  },
  {
    name: 'proxcontrol',
    year: '2025',
    claim: {
      en: 'A Discord bot that drives Proxmox over slash commands.',
      fr: fr('Un bot Discord qui pilote Proxmox en commandes slash.'),
    },
  },
  {
    name: 'jambon',
    year: '2026',
    claim: {
      en: 'The same Proxmox control, rewritten in Rust.',
      fr: fr('Le même pilotage de Proxmox, réécrit en Rust.'),
    },
  },
  {
    name: 'clarr',
    year: '2026',
    claim: {
      en: 'Automated cleanup for the *arr stack.',
      fr: fr('Nettoyage automatisé de la pile *arr.'),
    },
  },
  {
    name: 'pxcli',
    year: '2026',
    claim: {
      en: 'A Rust CLI for Proxmox nodes, driven remotely.',
      fr: fr('Une CLI Rust pour piloter les nœuds Proxmox à distance.'),
    },
  },
  {
    name: 'wacx',
    year: '2026',
    claim: {
      en: 'Monorepo for orchestration, deployment and docs; GitHub mirror.',
      fr: fr('Monorepo d’orchestration, de déploiement et de docs\u00a0; miroir GitHub.'),
    },
  },
  {
    name: 'atlas-live',
    year: '2026',
    claim: {
      en: 'Cluster map from a Python collector, stopped since 30/10/2026.',
      fr: fr('Carte du cluster par un collecteur Python, arrêtée depuis le 30/10/2026.'),
    },
  },
  {
    name: 'vegjustice',
    year: '2026',
    claim: {
      en: 'A justice system for a Paper roleplay server.',
      fr: fr('Un système judiciaire pour serveur roleplay Paper.'),
    },
  },
  {
    name: 'enchante',
    year: '2025',
    claim: {
      en: 'A modular pentest framework.',
      fr: fr('Un framework de pentest modulaire.'),
    },
  },
  {
    name: 'micforge',
    year: '2026',
    claim: {
      en: 'A real-time microphone chain for Windows, in Rust.',
      fr: fr('Une chaîne micro temps réel pour Windows, en Rust.'),
    },
  },
  {
    name: 'mealboard',
    year: '2026',
    claim: {
      en: 'Meal planning and a shopping list, self-hosted.',
      fr: fr('Planning de repas et liste de courses, auto-hébergé.'),
    },
  },
  {
    name: 'arneph',
    year: '2026',
    claim: {
      en: 'A vertical-scroll webtoon reader with an editor.',
      fr: fr('Un lecteur de webtoon à défilement vertical, avec éditeur.'),
    },
  },
  {
    name: 'blog',
    year: '2025',
    claim: {
      en: 'Lab notes, shipped by the CI pipeline.',
      fr: fr('Notes de labo, livrées par la CI.'),
    },
  },
  {
    name: 'tchounis-pharmacy',
    year: '2026',
    claim: {
      en: 'A revision site where every line points to a source.',
      fr: fr('Un site de révision où chaque ligne renvoie à une source.'),
    },
  },
  {
    name: 'fiches-pharmaco',
    year: '2026',
    claim: {
      en: 'Pharmacology posters, one sheet per drug.',
      fr: fr('Des posters pharmacologiques, une fiche par médicament.'),
    },
  },
]

export const inventory: Inventory = {
  asOf: AS_OF,

  // 53 guests are all on site 1, so the total is summed from the segment
  // distribution: the cover and the ledger cannot disagree. The 47 documented
  // service pages are not all on site 1 — `checkmk` runs on the VPS and
  // `wake-on-lan` on the Toulouse Pi — so the service column sums to 45 and
  // the two off-site pages make up the difference. The ledger's foot says so.
  counts: {
    asOf: AS_OF,
    source: `inventaire proxmox · ${AS_OF}`,
    nodes: memberRows.length,
    doors: doorRows.length,
    guests: segmentRows.reduce((sum, row) => sum + row.guests, 0),
    lxc: GUESTS.lxc,
    vm: GUESTS.vm,
    running: GUESTS.running,
    services: 47,
    segments: segmentRows.length,
    repos: annexRows.length,
    writeups: writeupRows.length,
  },

  nodes: {
    asOf: AS_OF,
    source: `inventaire proxmox · ${AS_OF}`,
    cluster: 'home',
    quorum: '2/2',
    members: memberRows,
  },

  segments: {
    asOf: AS_OF,
    source: `pare-feu opnsense · ${AS_OF}`,
    rows: segmentRows,
  },

  doors: {
    asOf: AS_OF,
    source: `pare-feu opnsense · ${AS_OF}`,
    rows: doorRows,
  },

  operations: {
    asOf: AS_OF,
    source: `journal d’exploitation · ${AS_OF}`,
    rows: operationRows,
  },

  // One drill booted on 10/09/2026, and no second one since: the gap is the
  // point, so it is a reading and not a reassurance.
  backups: {
    asOf: AS_OF,
    source: `journal pbs · ${AS_OF}`,
    tiers: 2,
    restores: 1,
    lastRestore: '2026-09-10',
  },

  security: {
    asOf: AS_OF,
    source: `wazuh · noyaux · ${AS_OF}`,
    rankAsOf: '2026-12-14',
    offense: {
      thm: {
        percent: THM_PERCENT,
        rank: `top ${THM_PERCENT}%`,
        href: 'https://tryhackme.com/p/cleeryy',
        streakDays: 63,
        events: 538,
      },
      writeups: writeupRows,
      cpts: {
        status: {
          en: 'modules in progress, exam not taken',
          fr: fr('modules en cours, examen pas passé'),
        },
        href: 'https://academy.hackthebox.com/',
      },
      ctf: {
        name: 'THCon 2025',
        note: {
          en: 'One CTF in eight writeups: a NixOS box and a sudo rule.',
          fr: fr('Un CTF sur huit writeups\u00a0: une machine NixOS et une règle sudo.'),
        },
        href: 'https://blog.cleeryy.cloud/writeups/thcon2025/neoprivesc/',
      },
    },
    defense: {
      noise: { before: 14700, after: 2940, cells: 100, perCell: 147, tests: '5/5' },
      agents: 28,
      wazuhBlindDays: WAZUH_BLIND_DAYS,
      cve: {
        score: '9.8',
        status: { en: 'mitigated, not fixed', fr: fr('mitigé, pas corrigé') },
        scope: {
          en: '2 nodes, 8 VMs and the VPS; no fixed kernel',
          fr: fr('2 nœuds, 8 VM et le VPS\u00a0; aucun noyau corrigé'),
        },
      },
    },
  },

  projects: {
    asOf: '2026-12-14',
    source: 'dépôts et releases · 2026-12-14',
    rows: projectRows,
  },

  annex: {
    asOf: '2026-12-14',
    source: 'dépôts github · 2026-12-14',
    rows: annexRows,
  },

  contact: {
    asOf: '2026-12-14',
    source: 'statut déclaré · 2026-12-14',
    email: 'clery.arqueferradou@gmail.com',
    github: 'https://github.com/cleeryy',
    thm: 'https://tryhackme.com/p/cleeryy',
    blog: 'https://blog.cleeryy.cloud',
    cv: '/cv.pdf',
    status: {
      school: 'ESGI B3 SRC',
      start: { en: 'September 2027', fr: 'septembre 2027' },
      place: 'Toulouse',
      rhythm: { en: '3/1', fr: '3/1' },
      rhythmLong: {
        en: '3 weeks company / 1 week school',
        fr: fr('3 semaines entreprise / 1 semaine école'),
      },
    },
  },
}
