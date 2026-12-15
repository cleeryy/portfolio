import type { Bi, Lang } from '../lib/i18n'
import { fr } from '../lib/typo'
import type { ContactStatus, Project } from './inventory'
import { inventory } from './inventory'
import { serviceTotals } from './services'

/* ============================================================================
   site.ts — the copy of the dossier, eight short chapters
   ----------------------------------------------------------------------------
   One page, eight anchors: cover, statement, lab, services, defense, practice,
   work, contact. Each chapter answers one question and then stops.

   Rules that hold for every block:

   - one sentence, one fact; three lines maximum; detail lives behind a link,
     a repository, or the service grid;
   - French is written, English is written. Neither is a translation of the
     other, and the technical nouns (VLAN, SIEM, writeup, *arr) do not move;
   - every number is interpolated from `inventory.ts` or `services.ts`; this
     file writes none by hand. Large numbers are grouped per language
     (`357 946` / `357,946`) by `digits`;
   - plain words first: a SIEM, single sign-on and PBS are named by what they
     do before the acronym is used;
   - the gaps stay visible: the CPTS exam is not taken, one restore was booted.

   The project copy and the segment/door/node rows are re-exposed from
   `inventory.ts` by reference rather than copied.
   ========================================================================== */

export type ChapterId =
  | 'cover'
  | 'statement'
  | 'lab'
  | 'services'
  | 'defense'
  | 'practice'
  | 'work'
  | 'contact'

export type Chapter = {
  id: ChapterId
  label: Bi
}

export type SiteLinkId = 'email' | 'cv' | 'github' | 'thm' | 'blog'

export type SiteLink = {
  id: SiteLinkId
  /** Language-invariant: an address is a name, not a sentence. */
  label: string
  href: string | null
  note: Bi
}

export type SiteReading = {
  value: string
  label: Bi
  /** The derivation, printed under the value in 11 px. */
  note: Bi
}

export type StatementTone = 'blue' | 'red' | 'yellow' | 'pink' | 'cyan' | 'olive'

/** One reveal unit: a single token with its punctuation kept beside it. */
export type StatementWord = {
  text: Bi
  /** The word carries the sentence; the renderer may set it bold or italic. */
  strong?: boolean
  /** Palette accent from the flash colours; optional. */
  tone?: StatementTone
}

export type Statement = {
  title: Bi
  words: StatementWord[]
  source?: Bi
}

export type DefenseBlockId = 'crowdsec' | 'wazuh' | 'access' | 'backups'

export type DefenseBlock = {
  id: DefenseBlockId
  title: Bi
  body: Bi
}

export type DefenseLayerId = 'firewall' | 'proxy' | 'sso' | 'bastion' | 'siem' | 'backups'

/** One security layer in path order, for a possible defence-stack widget. */
export type DefenseLayer = {
  id: DefenseLayerId
  label: Bi
  /** One plain line: what this layer does. */
  note: Bi
}

export type FicheRow = {
  label: Bi
  value: Bi | string
}

/** The paper slip in the contact chapter: a contact card, not a docket. */
export type ContactFiche = {
  title: Bi
  rows: FicheRow[]
  stamp: Bi
  foot: Bi
}

export type PracticeLabelId = 'rank' | 'readOn' | 'streak' | 'events' | 'writeups' | 'ctf' | 'cpts'

export type Site = {
  /** The day every count was read; each chapter source line carries it. */
  asOf: string
  /** The eight anchors, in reading order. Labels come from each chapter title. */
  chapters: Chapter[]

  /** 01 — cover: who, when available, four readings. */
  profile: {
    name: string
    role: Bi
    claim: Bi
    availability: { start: Bi; place: Bi; rhythm: Bi; line: Bi }
    links: SiteLink[]
  }
  readings: SiteReading[]
  /** The one date the four readings share, printed once under the cartouche. */
  readingsSource: Bi

  /** 02 — statement: the manifesto, tokenised for a word-level reveal. */
  statement: Statement

  /** 03 — lab: what runs it, what it hosts, and the map labels. */
  lab: {
    title: Bi
    lead: Bi
    /** The four counts, same rows as the cover. */
    numbers: SiteReading[]
    hosts: Bi
    map: {
      title: Bi
      note: Bi
      legend: { nodes: Bi; segments: Bi; doors: Bi }
    }
    source: Bi
  }

  /** 04 — services: the rows and their groups live in `services.ts`. */
  services: {
    title: Bi
    lead: Bi
    filters: { all: Bi; label: Bi }
    exposedNote: Bi
    source: Bi
  }

  /** 05 — defense: how the infra is secured: tools, four blocks, six layers. */
  defense: {
    title: Bi
    lead: Bi
    blocks: DefenseBlock[]
    layers: DefenseLayer[]
    source: Bi
  }

  /** 06 — practice: TryHackMe rank, writeups, CTF, CPTS status. */
  practice: {
    title: Bi
    lead: Bi
    labels: Record<PracticeLabelId, Bi>
    source: Bi
  }

  /** 07 — work: four plates by reference, the annex, the source. */
  work: {
    title: Bi
    lead: Bi
    projectLabels: {
      proof: Bi
      stack: Bi
      license: Bi
      status: Bi
      release: Bi
      repo: Bi
      commits: Bi
    }
    /** The four plates, by reference: the copy lives beside the facts. */
    projects: Project[]
    annex: { title: Bi; note: Bi; featuredLabel: Bi }
    source: Bi
  }

  /** 08 — contact: the ask, the links, the contact card. */
  contact: {
    title: Bi
    lead: Bi
    status: ContactStatus
    links: SiteLink[]
    fiche: ContactFiche
    source: Bi
  }
}

/* -------------------------------------------------------------------------- */
/* Derivation                                                                 */
/* -------------------------------------------------------------------------- */

const { counts, backups, identity, security: facts, contact: contactFacts } = inventory
const projects = inventory.projects.rows

/** '2026-11-08' → '08/11/2026'. Every source line prints a French date. */
function slashDate(iso: string): string {
  const parts = iso.split('-')
  return `${parts[2]}/${parts[1]}/${parts[0]}`
}

/** Thousands grouped per language: `14 700` in French, `14,700` in English. */
function digits(value: number, lang: Lang, decimals = 0): string {
  const [whole, fraction] = value.toFixed(decimals).split('.')
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'fr' ? '\u00a0' : ',')
  if (fraction === undefined || fraction === '') return grouped
  return `${grouped}${lang === 'fr' ? ',' : '.'}${fraction}`
}

const readOn = slashDate(inventory.asOf)
const rankOn = slashDate(facts.rankAsOf)
const restoreOn = slashDate(backups.lastRestore)

const agents = facts.defense.agents
const thm = facts.offense.thm
const offsite = backups.offsite

const role: Bi = {
  en: 'Infrastructure operator, cybersecurity student',
  fr: fr('Exploitant d’infrastructure, étudiant en cybersécurité'),
}

const TITLES = {
  statement: { en: 'in short', fr: 'en clair' },
  lab: { en: 'the lab', fr: 'le labo' },
  services: { en: 'services', fr: 'les services' },
  defense: { en: 'defense', fr: 'défense' },
  practice: { en: 'practice', fr: 'pratique' },
  work: { en: 'work', fr: 'projets' },
  contact: { en: 'contact', fr: 'contact' },
} satisfies Record<Exclude<ChapterId, 'cover'>, Bi>

const chapters: Chapter[] = [
  { id: 'cover', label: { en: 'cover', fr: 'couverture' } },
  { id: 'statement', label: TITLES.statement },
  { id: 'lab', label: TITLES.lab },
  { id: 'services', label: TITLES.services },
  { id: 'defense', label: TITLES.defense },
  { id: 'practice', label: TITLES.practice },
  { id: 'work', label: TITLES.work },
  { id: 'contact', label: TITLES.contact },
]

const availability: { start: Bi; place: Bi; rhythm: Bi } = {
  start: contactFacts.status.start,
  place: { en: contactFacts.status.place, fr: contactFacts.status.place },
  rhythm: contactFacts.status.rhythmLong,
}

const availabilityLine: Bi = {
  en: `Cybersecurity alternance in ${availability.place.en}, from ${availability.start.en}. ${availability.rhythm.en}.`,
  fr: fr(
    `Alternance cyber à ${availability.place.fr}, dès ${availability.start.fr}. ${availability.rhythm.fr}.`,
  ),
}

const links: SiteLink[] = [
  {
    id: 'email',
    label: 'email',
    href: `mailto:${contactFacts.email}`,
    note: { en: contactFacts.email, fr: contactFacts.email },
  },
  {
    id: 'cv',
    label: 'cv',
    href: contactFacts.cv,
    note: { en: 'cv.pdf', fr: 'cv.pdf' },
  },
  {
    id: 'github',
    label: 'github',
    href: contactFacts.github,
    note: { en: 'github.com/cleeryy', fr: 'github.com/cleeryy' },
  },
  {
    id: 'thm',
    label: 'tryhackme',
    href: contactFacts.thm,
    note: {
      en: `top ${thm.percent}%, read ${rankOn}`,
      fr: fr(`top ${thm.percent}\u00a0%, relevé le ${rankOn}`),
    },
  },
  {
    id: 'blog',
    label: 'blog',
    href: contactFacts.blog,
    note: { en: 'writeups and lab notes', fr: fr('writeups et notes de labo') },
  },
]

const readings: SiteReading[] = [
  {
    value: String(counts.nodes),
    label: { en: 'nodes', fr: 'nœuds' },
    note: { en: 'pve1 + pve3', fr: 'pve1 + pve3' },
  },
  {
    value: String(counts.guests),
    label: { en: 'guests', fr: 'invités' },
    note: {
      en: `${counts.lxc} LXC + ${counts.vm} VM · ${counts.running} running`,
      fr: fr(`${counts.lxc} LXC + ${counts.vm} VM · ${counts.running} en marche`),
    },
  },
  {
    value: String(counts.services),
    label: { en: 'services', fr: 'services' },
    note: {
      en: `${serviceTotals.groups} groups, ${serviceTotals.exposed} exposed`,
      fr: fr(`${serviceTotals.groups} groupes, ${serviceTotals.exposed} exposés`),
    },
  },
  {
    value: String(counts.segments),
    label: { en: 'segments', fr: 'segments' },
    note: { en: 'LAN + 7 VLANs', fr: 'LAN + 7 VLAN' },
  },
]

/* The manifesto: one token per reveal unit, FR and EN kept on the same token
   grid so a `strong`/`tone` mark lands on the same word in both languages. */
const statementEn = `${counts.nodes} second-hand servers in a flat. ${counts.guests} guests, ${counts.services} services: my photos, my films, my files, my code, my mail. ${counts.segments} segments, one firewall, one SSH door, everything else closed. I watch it with a SIEM, I back it up every night, I restore to check. Otherwise, I still learn how to break · TryHackMe, CTF, writeups.`
const statementFr = fr(
  `${counts.nodes} serveurs d’occasion dans un appartement. ${counts.guests} invités, ${counts.services} services, mes photos, mes films, mes fichiers, mon code, mon mail. ${counts.segments} segments, un pare-feu, une porte SSH, tout est fermé. Je le surveille avec un SIEM, je le sauvegarde chaque nuit, je le restaure pour vérifier. Le reste du temps, j’apprends à casser · TryHackMe, CTF, writeups.`,
)

const statementMarks: Record<number, { strong?: boolean; tone?: StatementTone }> = {
  7: { strong: true },
  9: { strong: true },
  29: { strong: true },
  35: { strong: true, tone: 'blue' },
  43: { strong: true, tone: 'olive' },
  52: { strong: true, tone: 'red' },
  54: { strong: true, tone: 'yellow' },
  56: { strong: true, tone: 'pink' },
}

function statementWords(): StatementWord[] {
  const enWords = statementEn.split(' ')
  const frWords = statementFr.split(' ')
  if (enWords.length !== frWords.length) {
    throw new Error('statement: FR and EN token counts drifted')
  }
  return frWords.map((word, index) => ({
    text: { en: enWords[index], fr: word },
    ...statementMarks[index],
  }))
}

const defenseBlocks: DefenseBlock[] = [
  {
    id: 'crowdsec',
    title: { en: 'CrowdSec', fr: 'CrowdSec' },
    body: {
      en: 'CrowdSec blocks the scanners on the OPNsense firewall, on Caddy and on the VPS.',
      fr: fr('CrowdSec bloque les scanners sur le pare-feu OPNsense, sur Caddy et sur le VPS.'),
    },
  },
  {
    id: 'wazuh',
    title: { en: 'Wazuh, the SIEM', fr: 'Wazuh, le SIEM' },
    body: {
      en: `${agents} agents collect the logs of the machines and fire the alerts.`,
      fr: fr(`${agents} agents collectent les journaux des machines et déclenchent les alertes.`),
    },
  },
  {
    id: 'access',
    title: { en: 'access', fr: fr('l’accès') },
    body: {
      en: `Warpgate is the only SSH door, behind single sign-on: Authentik protects ${identity.ssoApps} applications. Everything else is closed; the network is cut into ${counts.segments} segments.`,
      fr: fr(
        `Warpgate est la seule porte SSH, derrière la connexion unique\u00a0: Authentik protège ${identity.ssoApps} applications. Tout le reste est fermé\u00a0; le réseau est coupé en ${counts.segments} segments.`,
      ),
    },
  },
  {
    id: 'backups',
    title: { en: 'the backups', fr: fr('les sauvegardes') },
    body: {
      en: `Proxmox Backup Server backs up the machines every night. An encrypted copy leaves off site: ${digits(offsite.files, 'en')} files, ${digits(offsite.gigabytes, 'en', 1)} GB. ${backups.restores} restore tested and booted, on ${restoreOn}.`,
      fr: fr(
        `Proxmox Backup Server sauvegarde les machines chaque nuit. Une copie chiffrée part hors site\u00a0: ${digits(offsite.files, 'fr')} fichiers, ${digits(offsite.gigabytes, 'fr', 1)} Go. ${backups.restores} restauration testée et démarrée, le ${restoreOn}.`,
      ),
    },
  },
]

/** Ordered security layers for a defense-stack widget: edge in, backups out. */
const defenseLayers: DefenseLayer[] = [
  {
    id: 'firewall',
    label: { en: 'internet · firewall + CrowdSec', fr: fr('internet · pare-feu + CrowdSec') },
    note: {
      en: 'OPNsense filters the inbound ports; CrowdSec bans the scanners.',
      fr: fr('OPNsense filtre les ports entrants\u00a0; CrowdSec bannit les scanners.'),
    },
  },
  {
    id: 'proxy',
    label: { en: 'reverse proxy · Caddy + CrowdSec', fr: fr('proxy inverse · Caddy + CrowdSec') },
    note: {
      en: 'Caddy terminates TLS and routes each hostname; CrowdSec is wired to it.',
      fr: fr('Caddy termine le TLS et route chaque nom d’hôte\u00a0; CrowdSec y est relié.'),
    },
  },
  {
    id: 'sso',
    label: { en: 'single sign-on · Authentik', fr: fr('connexion unique · Authentik') },
    note: {
      en: 'One account and one login for every protected application.',
      fr: fr('Un compte et une connexion pour chaque application protégée.'),
    },
  },
  {
    id: 'bastion',
    label: { en: 'SSH bastion · Warpgate', fr: fr('bastion SSH · Warpgate') },
    note: {
      en: 'The only SSH door: WAN port 22 lands here, then Authentik checks the login.',
      fr: fr('La seule porte SSH\u00a0: le port 22 du WAN arrive ici, puis Authentik vérifie la connexion.'),
    },
  },
  {
    id: 'siem',
    label: { en: 'SIEM · Wazuh', fr: 'SIEM · Wazuh' },
    note: {
      en: `${agents} agents collect the logs and fire the alerts.`,
      fr: fr(`${agents} agents collectent les journaux et déclenchent les alertes.`),
    },
  },
  {
    id: 'backups',
    label: { en: 'backups · PBS', fr: fr('sauvegardes · PBS') },
    note: {
      en: 'A nightly backup on site and an encrypted copy off site.',
      fr: fr('Une sauvegarde chaque nuit sur place et une copie chiffrée hors site.'),
    },
  },
]

/* -------------------------------------------------------------------------- */
/* The copy                                                                   */
/* -------------------------------------------------------------------------- */

export const site: Site = {
  asOf: inventory.asOf,

  chapters,

  profile: {
    name: 'Cléry Arque-Ferradou',
    role,
    claim: {
      en: "I run a network. I'm learning to break it.",
      fr: fr('Je fais tourner un réseau. J’apprends à le casser.'),
    },
    availability: { ...availability, line: availabilityLine },
    links,
  },

  readings,

  readingsSource: {
    en: `read ${readOn}`,
    fr: fr(`relevé le ${readOn}`),
  },

  statement: {
    title: TITLES.statement,
    words: statementWords(),
    source: {
      en: `numbers from the inventory, read ${readOn}`,
      fr: fr(`chiffres de l’inventaire, relevés le ${readOn}`),
    },
  },

  lab: {
    title: TITLES.lab,
    lead: {
      en: `${counts.nodes} second-hand servers in a flat, ${counts.segments} segments, ${counts.guests} guests, ${counts.services} services. This site runs on them.`,
      fr: fr(
        `${counts.nodes} serveurs d’occasion dans un appartement, ${counts.segments} segments, ${counts.guests} invités, ${counts.services} services. Ce site tourne dessus.`,
      ),
    },
    numbers: readings,
    hosts: {
      en: 'What they host: photos, films, files, code, mail, backups, AI.',
      fr: fr('Ce qu’ils hébergent\u00a0: photos, films, fichiers, code, mail, sauvegardes, IA.'),
    },
    map: {
      title: { en: 'lab map', fr: 'carte du labo' },
      note: {
        en: `Drawn from the inventory, read ${readOn}. Not a live view.`,
        fr: fr(`Dessinée depuis l’inventaire, relevé le ${readOn}. Pas une vue en direct.`),
      },
      legend: {
        nodes: { en: `${counts.nodes} nodes`, fr: fr(`${counts.nodes} nœuds`) },
        segments: { en: `${counts.segments} segments`, fr: `${counts.segments} segments` },
        doors: { en: `${counts.doors} doors`, fr: fr(`${counts.doors} portes`) },
      },
    },
    source: {
      en: `source — proxmox inventory · firewall · ${readOn}`,
      fr: fr(`source — inventaire proxmox · pare-feu · ${readOn}`),
    },
  },

  services: {
    title: TITLES.services,
    lead: {
      en: `Everything running on the lab, sorted by use. ${serviceTotals.total} services, ${serviceTotals.groups} groups.`,
      fr: fr(
        `Tout ce qui tourne sur le labo, rangé par usage. ${serviceTotals.total} services, ${serviceTotals.groups} groupes.`,
      ),
    },
    filters: {
      all: { en: 'all', fr: 'tous' },
      label: { en: 'filter by use', fr: fr('filtrer par usage') },
    },
    exposedNote: {
      en: 'Exposed = reachable from the internet, almost always behind single sign-on.',
      fr: fr('Exposé = joignable depuis internet, presque toujours derrière la connexion unique.'),
    },
    source: {
      en: `source — service inventory · ${readOn}`,
      fr: fr(`source — inventaire des services · ${readOn}`),
    },
  },

  defense: {
    title: TITLES.defense,
    lead: {
      en: `Wazuh is the SIEM: it collects and analyses the events of the machines. CrowdSec blocks scanners and attacks at the edges. Warpgate is the only SSH door, behind Authentik for single sign-on. Proxmox Backup Server backs up the lab every night.`,
      fr: fr(
        `Wazuh est le SIEM\u00a0: il collecte et analyse les événements des machines. CrowdSec bloque les scanners et les attaques aux portes du réseau. Warpgate est la seule porte SSH, derrière Authentik pour la connexion unique. Proxmox Backup Server sauvegarde le labo chaque nuit.`,
      ),
    },
    blocks: defenseBlocks,
    layers: defenseLayers,
    source: {
      en: `source — wazuh · crowdsec · pbs · authentik · firewall · ${readOn}`,
      fr: fr(`source — wazuh · crowdsec · pbs · authentik · pare-feu · ${readOn}`),
    },
  },

  practice: {
    title: TITLES.practice,
    lead: {
      en: `Top ${thm.percent}% on TryHackMe, ${counts.writeups} published writeups, CTF.`,
      fr: fr(`Top ${thm.percent}\u00a0% sur TryHackMe, ${counts.writeups} writeups publiés, CTF.`),
    },
    labels: {
      rank: { en: 'TryHackMe', fr: 'TryHackMe' },
      readOn: { en: `read ${rankOn}`, fr: fr(`relevé le ${rankOn}`) },
      streak: { en: 'day streak', fr: 'jours de série' },
      events: { en: 'events', fr: 'événements' },
      writeups: { en: 'published writeups', fr: fr('writeups publiés') },
      ctf: { en: 'CTF', fr: 'CTF' },
      cpts: { en: 'CPTS', fr: 'CPTS' },
    },
    source: {
      en: `source — TryHackMe · writeups · ${rankOn}`,
      fr: fr(`source — TryHackMe · writeups · ${rankOn}`),
    },
  },

  work: {
    title: TITLES.work,
    lead: {
      en: `${projects.length} pieces, ${projects.length} different problems.`,
      fr: fr(`${projects.length} pièces, ${projects.length} problèmes différents.`),
    },
    projectLabels: {
      proof: { en: 'proof', fr: 'preuve' },
      stack: { en: 'stack', fr: 'stack' },
      license: { en: 'license', fr: 'licence' },
      status: { en: 'state', fr: 'état' },
      release: { en: 'release', fr: 'version' },
      repo: { en: 'repository', fr: 'dépôt' },
      commits: { en: 'commits', fr: 'commits' },
    },
    projects,
    annex: {
      title: { en: 'annex', fr: 'annexe' },
      note: {
        en: `${counts.repos} repositories, ${projects.length} of them plated above. One line each.`,
        fr: fr(
          `${counts.repos} dépôts, dont ${projects.length} en plaque ci-dessus. Une ligne par dépôt.`,
        ),
      },
      featuredLabel: { en: 'plated', fr: 'en plaque' },
    },
    source: {
      en: `source — repositories and releases · ${slashDate(inventory.projects.asOf)}`,
      fr: fr(`source — dépôts et releases · ${slashDate(inventory.projects.asOf)}`),
    },
  },

  contact: {
    title: TITLES.contact,
    lead: {
      en: `Cybersecurity alternance, ${availability.start.en}, ${contactFacts.status.place}.`,
      fr: fr(`Alternance cyber, ${availability.start.fr}, ${contactFacts.status.place}.`),
    },
    status: contactFacts.status,
    links,
    fiche: {
      title: { en: 'contact card', fr: fr('fiche contact') },
      rows: [
        { label: { en: 'name', fr: 'nom' }, value: 'Cléry Arque-Ferradou' },
        { label: { en: 'role', fr: fr('rôle') }, value: role },
        { label: { en: 'school', fr: fr('école') }, value: contactFacts.status.school },
        { label: { en: 'available', fr: fr('dispo') }, value: availability.start },
        { label: { en: 'place', fr: 'lieu' }, value: contactFacts.status.place },
        { label: { en: 'rhythm', fr: fr('rythme') }, value: availability.rhythm },
        { label: { en: 'email', fr: 'email' }, value: contactFacts.email },
        { label: { en: 'github', fr: 'github' }, value: 'github.com/cleeryy' },
        { label: { en: 'tryhackme', fr: 'tryhackme' }, value: 'tryhackme.com/p/cleeryy' },
        { label: { en: 'blog', fr: 'blog' }, value: 'blog.cleeryy.cloud' },
      ],
      stamp: { en: 'available', fr: fr('disponible') },
      foot: {
        en: `alternance · ${availability.start.en} · ${contactFacts.status.place}`,
        fr: fr(`alternance · ${availability.start.fr} · ${contactFacts.status.place}`),
      },
    },
    source: {
      en: `source — declared status · ${slashDate(contactFacts.asOf)}`,
      fr: fr(`source — statut déclaré · ${slashDate(contactFacts.asOf)}`),
    },
  },
}
