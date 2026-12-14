import type { Bi } from '../lib/i18n'
import { fr } from '../lib/typo'
import type { ContactStatus, Project } from './inventory'
import { inventory } from './inventory'

/* ============================================================================
   site.ts — the copy of the dossier
   ----------------------------------------------------------------------------
   Five chapters, one page. This module holds every sentence a visitor reads;
   `inventory.ts` holds every number those sentences are allowed to state. The
   import order is the rule: a number is interpolated here, never typed here.

   Rules that hold for every block:

   - one sentence, one fact; three lines maximum; the detail lives behind a
     link, a repository or the receipt;
   - French is written, English is written. Neither is a translation of the
     other, and the technical nouns (VLAN, CVE, writeup, *arr) do not move;
   - a claim carries a date or a proof, so the TryHackMe line prints its own
     reading date and the CV slot says it is empty instead of hiding it;
   - the project copy is re-exposed from `inventory.ts` rather than copied:
     a claim and its release belong in the same file, and two files would
     eventually disagree.
   ========================================================================== */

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

export type Site = {
  asOf: string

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

  network: {
    title: Bi
    lead: Bi
    opsIntro: Bi
    /** The honest backup line: two tiers, one drill. */
    backup: Bi
    ledger: {
      title: Bi
      head: { segment: Bi; vlan: Bi; guests: Bi; services: Bi; exposed: Bi }
      yes: Bi
      no: Bi
      note: Bi
      foot: Bi
    }
    map: {
      title: Bi
      note: Bi
      nodes: Bi
      doors: Bi
      segments: Bi
      readout: Bi
    }
    toggle: { before: Bi; after: Bi }
    source: Bi
  }

  security: {
    title: Bi
    lead: Bi
    labels: {
      offense: Bi
      defense: Bi
      rank: Bi
      writeups: Bi
      cpts: Bi
      ctf: Bi
      agents: Bi
      noise: Bi
      tests: Bi
      blind: Bi
    }
    noiseNote: Bi
    cveStamp: Bi
    blindLine: Bi
    source: Bi
  }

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

const { counts, backups, security: facts, contact: contactFacts } = inventory
const projects = inventory.projects.rows

/** The service pages whose host sits on a segment. The rest run off site. */
const ledgerServices = inventory.segments.rows.reduce((sum, row) => sum + row.services, 0)

/** The page prints five chapters: one route, five anchors. */
const CHAPTERS = 5

/** Two digits, the way a printed docket counts. */
const two = (value: number): string => String(value).padStart(2, '0')

/** '2026-11-08' → '08/11/2026'. Every source line prints a French date. */
function slashDate(iso: string): string {
  const parts = iso.split('-')
  return `${parts[2]}/${parts[1]}/${parts[0]}`
}

const readOn = slashDate(inventory.asOf)
const rankOn = slashDate(facts.rankAsOf)

const noise = facts.defense.noise
const noiseDrop = Math.round((1 - noise.after / noise.before) * 100)
const blindDays = facts.defense.wazuhBlindDays
const cve = facts.defense.cve
const thm = facts.offense.thm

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
    note: { en: 'one page — December 2026', fr: fr('une page — décembre 2026') },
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

/* -------------------------------------------------------------------------- */
/* The copy                                                                   */
/* -------------------------------------------------------------------------- */

export const site: Site = {
  asOf: inventory.asOf,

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

  // Four readings, one scale: the same four numbers the receipt repeats.
  readings: [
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
  ],

  readingsSource: {
    en: `read ${readOn}`,
    fr: fr(`relevé le ${readOn}`),
  },

  network: {
    title: { en: 'network', fr: 'réseau' },
    lead: {
      en: `${counts.nodes} second-hand servers in a flat, ${counts.segments} segments, ${counts.guests} guests. This site runs on them.`,
      fr: fr(
        `${counts.nodes} serveurs d’occasion dans un appartement, ${counts.segments} segments, ${counts.guests} invités. Ce site tourne dessus.`,
      ),
    },
    opsIntro: {
      en: 'What broke, and what I did about it.',
      fr: fr('Ce qui a cassé, ce que j’en ai fait.'),
    },
    backup: {
      en: `Backups: ${backups.tiers} PBS tiers. ${backups.restores} restore drilled, ${slashDate(backups.lastRestore)}.`,
      fr: fr(
        `Sauvegardes\u00a0: ${backups.tiers} niveaux PBS. ${backups.restores} restauration testée, le ${slashDate(backups.lastRestore)}.`,
      ),
    },
    ledger: {
      title: { en: 'the segments', fr: 'les segments' },
      head: {
        segment: { en: 'segment', fr: 'segment' },
        vlan: { en: 'VLAN', fr: 'VLAN' },
        guests: { en: 'guests', fr: 'invités' },
        services: { en: 'services', fr: 'services' },
        exposed: { en: 'exposed', fr: 'exposé' },
      },
      yes: { en: 'yes', fr: 'oui' },
      no: { en: 'no', fr: 'non' },
      note: {
        en: 'Exposed means a service on the segment is reachable from the internet.',
        fr: fr('Exposé veut dire qu’un service du segment est joignable depuis internet.'),
      },
      foot: {
        en: `Of ${counts.services} service pages, ${ledgerServices} describe a host on site. The others run on the VPS and the Toulouse Pi.`,
        fr: fr(
          `Sur ${counts.services} pages de service, ${ledgerServices} décrivent un hôte sur site. Les autres tournent sur le VPS et le Pi de Toulouse.`,
        ),
      },
    },
    map: {
      title: { en: 'segmentation map', fr: 'carte de segmentation' },
      note: {
        en: `Drawn from the inventory file, read ${readOn}. This is not a live view.`,
        fr: fr(`Dessinée depuis le fichier d’inventaire, relevé le ${readOn}. Pas une vue en direct.`),
      },
      nodes: { en: 'nodes', fr: 'nœuds' },
      doors: { en: 'doors', fr: 'portes' },
      segments: { en: 'segments', fr: 'segments' },
      readout: {
        en: `${counts.segments} segments · ${counts.guests} guests · ${counts.services} services · ${counts.doors} doors`,
        fr: fr(
          `${counts.segments} segments · ${counts.guests} invités · ${counts.services} services · ${counts.doors} portes`,
        ),
      },
    },
    toggle: { before: { en: 'before', fr: 'avant' }, after: { en: 'after', fr: 'après' } },
    source: {
      en: `source — proxmox inventory · firewall · ${readOn}`,
      fr: fr(`source — inventaire proxmox · pare-feu · ${readOn}`),
    },
  },

  security: {
    title: { en: 'security', fr: 'sécurité' },
    lead: {
      en: `Top ${thm.percent}% on TryHackMe, ${counts.writeups} published writeups, CPTS in progress — exam not taken.`,
      fr: fr(
        `Top ${thm.percent}\u00a0% sur TryHackMe, ${counts.writeups} writeups publiés, CPTS en cours — examen pas passé.`,
      ),
    },
    labels: {
      offense: { en: 'offense', fr: 'offensive' },
      defense: { en: 'defense', fr: 'défense' },
      rank: { en: 'TryHackMe', fr: 'TryHackMe' },
      writeups: { en: 'writeups', fr: 'writeups' },
      cpts: { en: 'CPTS', fr: 'CPTS' },
      ctf: { en: 'THCon 2025', fr: 'THCon 2025' },
      agents: { en: 'agents', fr: 'agents' },
      noise: { en: 'alert noise', fr: fr('bruit d’alertes') },
      tests: { en: 'unit tests', fr: 'tests unitaires' },
      blind: { en: 'days unmonitored', fr: fr('jours sans alerte') },
    },
    // Three lines: what the filter drops, what it was worth, what still passes.
    noiseNote: {
      en: `The filter drops ET INFO and ET POLICY before the Discord webhook. Those two classes were ${noiseDrop}% of the volume, with near-zero security value. An ET INFO alert rated severity 1 still gets through.`,
      fr: fr(
        `Le filtre coupe ET INFO et ET POLICY avant le webhook Discord. Ces deux classes faisaient ${noiseDrop}\u00a0% du volume, sans valeur de sécurité. Une alerte ET INFO de sévérité 1 passe quand même.`,
      ),
    },
    cveStamp: {
      en: `CVSS ${cve.score} — interim mitigation`,
      fr: fr(`CVSS ${cve.score} — mitigation provisoire`),
    },
    blindLine: {
      en: `The manager stayed silent ${blindDays} days before anyone found it.`,
      fr: fr(`Le manager est resté muet ${blindDays} jours avant d’être trouvé.`),
    },
    source: {
      en: `source — wazuh · writeups · ${readOn} · THM ${rankOn}`,
      fr: fr(`source — wazuh · writeups · ${readOn} · THM ${rankOn}`),
    },
  },

  work: {
    title: { en: 'work', fr: 'projets' },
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
    title: { en: 'contact', fr: 'contact' },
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


