import type { Bi } from '../lib/i18n'

/* ============================================================================
   copy.ts — interface micro-copy (v14)
   ----------------------------------------------------------------------------
   Labels that belong to the chrome or to a control. Every sentence of the
   dossier and every number live in `content/site.ts`, `content/services.ts`
   and `content/inventory.ts`.
   ========================================================================== */

export const ui = {
  skip: { en: 'skip to the chapters', fr: 'aller aux chapitres' } as Bi,
  brand: 'cleeryy',
  kicker: { en: 'Toulouse · FR', fr: 'Toulouse · FR' } as Bi,
  available: { en: 'available', fr: 'disponible' } as Bi,
  alternance: { en: 'alternance', fr: 'alternance' } as Bi,
  cvPdf: { en: 'cv (pdf)', fr: 'cv (pdf)' } as Bi,
  chapters: { en: 'chapters', fr: 'chapitres' } as Bi,
  close: { en: 'close', fr: 'fermer' } as Bi,
  closeButton: { en: 'Close', fr: 'Fermer' } as Bi,
  menuButton: { en: 'Menu', fr: 'Menu' } as Bi,
  openMenu: { en: 'Open menu', fr: 'Ouvrir le menu' } as Bi,
  closeMenu: { en: 'Close menu', fr: 'Fermer le menu' } as Bi,
  copy: { en: 'copy', fr: 'copier' } as Bi,
  copied: { en: 'copied', fr: 'copié' } as Bi,
  copyEmail: { en: 'copy the email address', fr: 'copier l’adresse e-mail' } as Bi,
  source: { en: 'source', fr: 'source' } as Bi,
  school: { en: 'school', fr: 'école' } as Bi,
  start: { en: 'start', fr: 'début' } as Bi,
  place: { en: 'place', fr: 'lieu' } as Bi,
  rhythm: { en: 'rhythm', fr: 'rythme' } as Bi,
  inProgress: { en: 'in progress', fr: 'en cours' } as Bi,
  alerte: { en: 'alerts', fr: 'alertes' } as Bi,
  guestOne: { en: 'guest', fr: 'invité' } as Bi,
  guestsPlural: { en: 'guests', fr: 'invités' } as Bi,
  serviceOne: { en: 'service', fr: 'service' } as Bi,
  servicesPlural: { en: 'services', fr: 'services' } as Bi,
  oneCell: { en: '1 cell', fr: '1 case' } as Bi,
  cribleFilter: { en: 'filter the noise', fr: 'filtrer le bruit' } as Bi,
  cribleAll: { en: 'show every alert', fr: 'voir toutes les alertes' } as Bi,
  cribleLabel: { en: 'alert screen', fr: 'crible des alertes' } as Bi,
  mapFigure: { en: 'segmentation map', fr: 'carte de segmentation' } as Bi,
  backToTop: { en: 'back to the top', fr: 'retour en haut' } as Bi,
  credit: { en: 'designed and coded by cleeryy', fr: 'conçu et codé par cleeryy' } as Bi,
  language: { en: 'Language', fr: 'Langue' } as Bi,
  availability: { en: 'Availability', fr: 'Disponibilité' } as Bi,
  sayHello: { en: 'Say hello', fr: 'Dire bonjour' } as Bi,
  menuElsewhere: { en: 'Elsewhere', fr: 'Ailleurs' } as Bi,
  all: { en: 'all', fr: 'tous' } as Bi,
  segmentHint: { en: 'hover or tap a segment', fr: 'survolez ou touchez un segment' } as Bi,
  exposed: { en: 'exposed', fr: 'exposé' } as Bi,
  stopped: { en: 'stopped', fr: 'arrêté' } as Bi,
  agents: { en: 'agents', fr: 'agents' } as Bi,
  unitTests: { en: 'unit tests', fr: 'tests unitaires' } as Bi,
  silentDays: { en: 'silent days', fr: 'jours muets' } as Bi,
  top: { en: 'top', fr: 'top' } as Bi,
  cbc: { en: 'CBC 2025', fr: 'CBC 2025' } as Bi,
  thcon: { en: 'THCon 2025', fr: 'THCon 2025' } as Bi,
  cpts: { en: 'CPTS', fr: 'CPTS' } as Bi,
  built: { en: 'what I built', fr: 'ce que j’ai construit' } as Bi,
  loading: { en: '(Loading)', fr: '(Chargement)' } as Bi,
  welcome: { en: '(Welcome)', fr: '(Bienvenue)' } as Bi,
  slideHint: { en: 'swipe', fr: 'glisser' } as Bi,
  clockLabel: { en: 'Local time in Toulouse', fr: 'Heure locale à Toulouse' } as Bi,
  indexLabel: { en: 'chapters', fr: 'chapitres' } as Bi,
  readWriteup: { en: 'read the writeup', fr: 'lire le writeup' } as Bi,
  academy: { en: 'Hack The Box Academy', fr: 'Hack The Box Academy' } as Bi,
} as const

export type UiKey = keyof typeof ui
