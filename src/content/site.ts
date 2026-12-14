import type { Bi, Lang } from '../lib/i18n'
import { fr } from '../lib/typo'
import type { ContactStatus, Project } from './inventory'
import { inventory } from './inventory'
import { serviceTotals, services as serviceEntries } from './services'

/* ============================================================================
   site.ts — the copy of the dossier, seven short chapters
   ----------------------------------------------------------------------------
   One page, seven anchors: cover, lab, services, defense, practice, work,
   contact. Each chapter answers one question and then stops.

   Rules that hold for every block:

   - one sentence, one fact; three lines maximum; detail lives behind a link,
     a repository, or the service grid;
   - French is written, English is written. Neither is a translation of the
     other, and the technical nouns (VLAN, CVE, writeup, *arr) do not move;
   - every number is interpolated from `inventory.ts` or `services.ts`; this
     file writes none by hand. Large numbers are grouped per language
     (`14 700` / `14,700`) by `digits`;
   - plain words first: a SIEM, single sign-on and PBS are named by what they
     do before the acronym is used;
   - the gaps stay visible: the CPTS exam is not taken, the manager was silent
     14 days, one restore was booted, the CVE is mitigated and not patched.

   The project copy and the segment/door/node rows are re-exposed from
   `inventory.ts` by reference rather than copied.
   ========================================================================== */

export type ChapterId = 'cover' | 'lab' | 'services' | 'defense' | 'practice' | 'work' | 'contact'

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

export type DocketRow = {
  label: Bi
  value: string
}

export type Docket = {
  title: Bi
  rows: DocketRow[]
  total: DocketRow
  stamp: Bi
  foot: Bi
}

export type DefenseBlockId = 'wazuh' | 'backups' | 'access' | 'cve'

export type DefenseBlock = {
  id: DefenseBlockId
  title: Bi
  body: Bi
}

export type PracticeLabelId = 'rank' | 'readOn' | 'streak' | 'events' | 'writeups' | 'ctf' | 'cpts'

export type Site = {
  /** The day every count was read; each chapter source line carries it. */
  asOf: string
  /** The seven anchors, in reading order. Labels come from each chapter title. */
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

  /** 02 — lab: what runs it, what it hosts, and the map labels. */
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

  /** 03 — services: the 47 rows and their groups live in `services.ts`. */
  services: {
    title: Bi
    lead: Bi
    filters: { all: Bi; label: Bi }
    exposedNote: Bi
    stoppedNote: Bi
    source: Bi
  }

  /** 04 — defense: four short blocks, plain names. */
  defense: {
    title: Bi
    lead: Bi
    blocks: DefenseBlock[]
    source: Bi
  }

  /** 05 — practice: TryHackMe rank, writeups, CTF, CPTS status. */
  practice: {
    title: Bi
    lead: Bi
    labels: Record<PracticeLabelId, Bi>
    source: Bi
  }

  /** 06 — work: four plates by reference, the annex, the source. */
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

  /** 07 — contact: the ask, the links, the receipt. */
  contact: {
    title: Bi
    lead: Bi
    status: ContactStatus
    links: SiteLink[]
    docket: Docket
    receipt: Bi
    source: Bi
  }
}

/* -------------------------------------------------------------------------- */
/* Derivation                                                                 */
/* -------------------------------------------------------------------------- */

const { counts, backups, identity, security: facts, contact: contactFacts } = inventory
const projects = inventory.projects.rows

/** The page prints seven chapters: one route, seven anchors. */
const CHAPTERS = 7

/** Two digits, the way a printed docket counts. */
const two = (value: number): string => String(value).padStart(2, '0')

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

const noise = facts.defense.noise
const noiseDrop = Math.round((1 - noise.after / noise.before) * 100)
const agents = facts.defense.agents
const blindDays = facts.defense.wazuhBlindDays
const cve = facts.defense.cve
const thm = facts.offense.thm
const offsite = backups.offsite

/** TaoXD is a stopped lab VM, named separately in the note; the stopped
 *  services counted here are the ones outside the sandbox. */
const stoppedServices = serviceEntries.filter(
  (service) => service.status === 'stopped' && service.group !== 'lab',
)

const TITLES = {
  lab: { en: 'the lab', fr: 'le labo' },
  services: { en: 'services', fr: 'les services' },
  defense: { en: 'defense', fr: 'défense' },
  practice: { en: 'practice', fr: 'pratique' },
  work: { en: 'work', fr: 'projets' },
  contact: { en: 'contact', fr: 'contact' },
} satisfies Record<Exclude<ChapterId, 'cover'>, Bi>

const chapters: Chapter[] = [
  { id: 'cover', label: { en: 'cover', fr: 'couverture' } },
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
  en: `Cybersecurity alternance — ${availability.start.en} — ${availability.place.en} — ${availability.rhythm.en}.`,
  fr: fr(
    `Alternance cyber — ${availability.start.fr} — ${availability.place.fr} — ${availability.rhythm.fr}.`,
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
      en: `top ${thm.percent}% — read ${rankOn}`,
      fr: fr(`top ${thm.percent}\u00a0% — relevé le ${rankOn}`),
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
    note: { en: 'services, edge, infra, lab', fr: fr('services, edge, infra, labo') },
  },
  {
    value: String(counts.segments),
    label: { en: 'segments', fr: 'segments' },
    note: { en: 'LAN + 7 VLANs', fr: 'LAN + 7 VLAN' },
  },
]

const defenseBlocks: DefenseBlock[] = [
  {
    id: 'wazuh',
    title: { en: 'Wazuh, the SIEM', fr: 'Wazuh, le SIEM' },
    body: {
      en: `${agents} agents, ${digits(noise.before, 'en')} alerts cut to ${digits(noise.after, 'en')} by the noise filter (−${noiseDrop}%). ${noise.tests} unit tests. The manager stayed silent for ${blindDays} days before anyone noticed.`,
      fr: fr(
        `${agents} agents, ${digits(noise.before, 'fr')} alertes ramenées à ${digits(noise.after, 'fr')} par le filtre de bruit (−${noiseDrop}\u00a0%). ${noise.tests} tests unitaires. Le manager est resté muet ${blindDays} jours avant qu’on le remarque.`,
      ),
    },
  },
  {
    id: 'backups',
    title: { en: 'the backups', fr: 'les sauvegardes' },
    body: {
      en: `Proxmox Backup Server backs up the machines every night. An encrypted copy leaves off site: ${digits(offsite.files, 'en')} files, ${digits(offsite.gigabytes, 'en', 1)} GB. ${backups.restores} restore tested and booted, on ${restoreOn}.`,
      fr: fr(
        `Proxmox Backup Server sauvegarde les machines chaque nuit. Une copie chiffrée part hors site\u00a0: ${digits(offsite.files, 'fr')} fichiers, ${digits(offsite.gigabytes, 'fr', 1)} Go. ${backups.restores} restauration testée et démarrée, le ${restoreOn}.`,
      ),
    },
  },
  {
    id: 'access',
    title: { en: 'access', fr: fr('l’accès') },
    body: {
      en: `The only SSH door, behind single sign-on: Authentik protects ${identity.ssoApps} applications. Warpgate is that door. The network is cut into ${counts.segments} segments.`,
      fr: fr(
        `La seule porte SSH, derrière la connexion unique\u00a0: Authentik protège ${identity.ssoApps} applications. Warpgate est cette porte. Le réseau est coupé en ${counts.segments} segments.`,
      ),
    },
  },
  {
    id: 'cve',
    title: { en: `the ${cve.score} CVE`, fr: fr(`le CVE ${cve.score}`) },
    body: {
      en: `Critical flaw in the TCP handshake. Interim mitigation: ${cve.scope.en}. Partial scope, daily watch.`,
      fr: fr(
        `Faiblesse critique dans la poignée de main TCP. Mitigation provisoire\u00a0: ${cve.scope.fr}. Périmètre partiel, veille quotidienne.`,
      ),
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
    name: 'Clery Arque-Ferradou',
    role: {
      en: 'Infrastructure operator, cybersecurity student',
      fr: fr('Exploitant d’infrastructure, étudiant en cybersécurité'),
    },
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
    stoppedNote: {
      en: `${stoppedServices.length} services are stopped: Checkmk, and Atlas live since 30/10/2026. TaoXD is a stopped VM, role not documented.`,
      fr: fr(
        `${stoppedServices.length} services sont arrêtés\u00a0: Checkmk, et Atlas live depuis le 30/10/2026. TaoXD est une VM arrêtée, rôle non documenté.`,
      ),
    },
    source: {
      en: `source — service inventory · ${readOn}`,
      fr: fr(`source — inventaire des services · ${readOn}`),
    },
  },

  defense: {
    title: TITLES.defense,
    lead: {
      en: `Wazuh, my SIEM, collects the logs of ${agents} agents and fires the alerts. A SIEM gathers events from every machine to spot an attack or an anomaly.`,
      fr: fr(
        `Wazuh, mon SIEM, collecte les journaux des ${agents} agents et déclenche les alertes. Un SIEM rassemble les événements de toutes les machines pour repérer une attaque ou une anomalie.`,
      ),
    },
    blocks: defenseBlocks,
    source: {
      en: `source — wazuh · pbs · authentik · firewall · ${readOn}`,
      fr: fr(`source — wazuh · pbs · authentik · pare-feu · ${readOn}`),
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
    docket: {
      title: { en: 'the receipt', fr: 'le reçu' },
      rows: [
        { label: { en: 'chapters', fr: 'chapitres' }, value: two(CHAPTERS) },
        { label: { en: 'segments', fr: 'segments' }, value: two(counts.segments) },
        { label: { en: 'guests', fr: 'invités' }, value: two(counts.guests) },
        { label: { en: 'services', fr: 'services' }, value: two(counts.services) },
        { label: { en: 'writeups', fr: 'writeups' }, value: two(counts.writeups) },
        { label: { en: 'repositories', fr: 'dépôts' }, value: two(counts.repos) },
      ],
      total: { label: { en: 'the letter', fr: 'la lettre' }, value: '01' },
      stamp: { en: 'complete', fr: 'complet' },
      foot: {
        en: `alternance · ${availability.start.en} · ${contactFacts.status.place}`,
        fr: fr(`alternance · ${availability.start.fr} · ${contactFacts.status.place}`),
      },
    },
    receipt: {
      en: `${two(CHAPTERS)} chapters · ${two(counts.segments)} segments · ${two(counts.guests)} guests · ${two(counts.services)} services · ${two(counts.writeups)} writeups · ${two(counts.repos)} repositories`,
      fr: fr(
        `${two(CHAPTERS)} chapitres · ${two(counts.segments)} segments · ${two(counts.guests)} invités · ${two(counts.services)} services · ${two(counts.writeups)} writeups · ${two(counts.repos)} dépôts`,
      ),
    },
    source: {
      en: `source — declared status · ${slashDate(contactFacts.asOf)}`,
      fr: fr(`source — statut déclaré · ${slashDate(contactFacts.asOf)}`),
    },
  },
}
