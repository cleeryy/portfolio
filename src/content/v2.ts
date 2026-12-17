import type { Bi } from '../lib/i18n'
import { fr } from '../lib/typo'
import { inventory } from './inventory'
import type { StatementTone, StatementWord } from './site'
import { serviceTotals } from './services'

/* ============================================================================
   v2.ts — copy specific to the /v2 preview page
   ----------------------------------------------------------------------------
   The Home page at `/` stays untouched: this module holds the personal
   presentation rewrite of the "in short" statement, the intro name plate and
   shorter chapter leads for the preview only.

   Facts come from PLAN-V24.md and the locked inventory:
   - 21 years old, student at ESGI Toulouse (B3 SRC);
   - three afternoons a week at an IT company since May 2026;
   - lives in Toulouse, passionate about infrastructure and security;
   - runs his own homelab: 2 servers, 53 guests, 41 services;
   - looking for a cybersecurity apprenticeship for September 2027.

   No childhood story is invented here: the owner's own narrative still has
   room to land in the statement later. One fact per sentence, FR and EN
   written side by side, tokenised on the same grid as `site.ts` so a
   strong/tone mark lands on the same word in both languages. No em dashes.
   ========================================================================== */

export type V2Intro = {
  /** The name shown in the giant letters. */
  name: Bi
  /** Small line printed beside or under the name. */
  label: Bi
}

export const intro: V2Intro = {
  name: { en: 'Cléry', fr: 'Cléry' },
  label: {
    en: 'Toulouse · infrastructure & security',
    fr: fr('Toulouse · infrastructure & sécurité'),
  },
}

/* 54 tokens, FR and EN on the same index grid. Sentences:
   1. age + school (10)
   2. company rhythm since May 2026 (13)
   3. Toulouse + passion (9)
   4. homelab numbers (10)
   5. apprenticeship ask (12) */
const statementEn = `I'm 21, a student at ESGI Toulouse, in B3 SRC. Three afternoons per week, I work in an IT company since May 2026. I live in Toulouse, passionate about infrastructure and security. I operate my homelab: 2 servers, 53 guests, 41 services. I'm seeking an apprenticeship in cybersecurity: SOC or offensive, for September 2027.`
const statementFr = fr(
  `J'ai 21 ans, étudiant à l'ESGI Toulouse, en B3 SRC. Trois après-midis par semaine, je travaille dans une entreprise informatique depuis mai 2026. Je vis à Toulouse, passionné d'infrastructure et de sécurité. Je gère mon homelab : 2 serveurs, 53 invités, 41 services. Je cherche une alternance en cybersécurité : SOC ou offensif, pour septembre 2027.`,
)

const statementMarks: Record<number, { strong?: boolean; tone?: StatementTone }> = {
  1: { strong: true },
  3: { strong: true },
  6: { tone: 'blue' },
  15: { strong: true },
  27: { strong: true, tone: 'pink' },
  35: { strong: true, tone: 'olive' },
  45: { strong: true, tone: 'red' },
  47: { strong: true, tone: 'cyan' },
  53: { strong: true, tone: 'yellow' },
}

function statementWordsV2(): StatementWord[] {
  const enWords = statementEn.split(' ')
  const frWords = statementFr.split(' ')
  if (enWords.length !== frWords.length) {
    throw new Error('v2 statement: FR and EN token counts drifted')
  }
  return frWords.map((word, index) => ({
    text: { en: enWords[index], fr: word },
    ...statementMarks[index],
  }))
}

export const statementV2: {
  title: Bi
  words: StatementWord[]
  source: Bi
} = {
  title: { en: 'in short', fr: 'en clair' },
  words: statementWordsV2(),
  source: {
    en: 'declared status and homelab inventory, read 08/11/2026',
    fr: fr('statut déclaré et inventaire du labo, relevés le 08/11/2026'),
  },
}

/* Shorter chapter leads for the preview; every number is derived. */
export const servicesLeadV2: Bi = {
  en: `${serviceTotals.total} services, ${serviceTotals.groups} groups, sorted by use.`,
  fr: fr(`${serviceTotals.total} services, ${serviceTotals.groups} groupes, rangés par usage.`),
}

export const defenseLeadV2: Bi = {
  en: `${inventory.security.defense.agents} Wazuh agents, one firewall, one SSH door, nightly backups.`,
  fr: fr(
    `${inventory.security.defense.agents} agents Wazuh, un pare-feu, une porte SSH, des sauvegardes chaque nuit.`,
  ),
}
