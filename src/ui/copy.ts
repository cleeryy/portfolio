import type { Bi } from '../lib/i18n'

/* ============================================================================
   copy.ts — interface micro-copy
   ----------------------------------------------------------------------------
   Only labels that belong to the chrome or to a control: navigation words,
   button verbs, the cover kicker. Every sentence of the dossier and every
   number live in `content/site.ts` and `content/inventory.ts`.
   ========================================================================== */

export const ui = {
  skip: { en: 'skip to the chapters', fr: 'aller aux chapitres' } as Bi,
  brand: 'cleeryy',
  kicker: { en: 'Toulouse · FR', fr: 'Toulouse · FR' } as Bi,
  available: { en: 'available', fr: 'disponible' } as Bi,
  alternance: { en: 'alternance', fr: 'alternance' } as Bi,
  seeNetwork: { en: 'see the network', fr: 'voir le réseau' } as Bi,
  cvPdf: { en: 'cv (pdf)', fr: 'cv (pdf)' } as Bi,
  chapters: { en: 'chapters', fr: 'chapitres' } as Bi,
  menu: { en: 'chapters', fr: 'chapitres' } as Bi,
  close: { en: 'close', fr: 'fermer' } as Bi,
  copy: { en: 'copy', fr: 'copier' } as Bi,
  copied: { en: 'copied', fr: 'copié' } as Bi,
  copyEmail: { en: 'copy the email address', fr: 'copier l’adresse e-mail' } as Bi,
  cartoucheTitle: { en: 'four readings, one scale', fr: 'quatre relevés, une échelle' } as Bi,
  source: { en: 'source', fr: 'source' } as Bi,
  school: { en: 'school', fr: 'école' } as Bi,
  start: { en: 'start', fr: 'début' } as Bi,
  place: { en: 'place', fr: 'lieu' } as Bi,
  rhythm: { en: 'rhythm', fr: 'rythme' } as Bi,
  inProgress: { en: 'in progress', fr: 'en cours' } as Bi,
  provisional: { en: 'interim', fr: 'provisoire' } as Bi,
  alerte: { en: 'alerts', fr: 'alertes' } as Bi,
  guestOne: { en: 'guest', fr: 'invité' } as Bi,
  serviceOne: { en: 'service', fr: 'service' } as Bi,
  oneCell: { en: '1 cell', fr: '1 case' } as Bi,
  toggleLabel: { en: 'map state', fr: 'état de la carte' } as Bi,
  language: { en: 'language', fr: 'langue' } as Bi,
  cribleFilter: { en: 'filter the noise', fr: 'filtrer le bruit' } as Bi,
  cribleAll: { en: 'show every alert', fr: 'voir toutes les alertes' } as Bi,
  cribleLabel: { en: 'alert screen', fr: 'crible des alertes' } as Bi,
  beforeBlock: 'vmbr0',
  mapFigure: { en: 'segmentation map', fr: 'carte de segmentation' } as Bi,
  annexTitle: { en: 'annex', fr: 'annexe' } as Bi,
  receipt: { en: 'receipt', fr: 'reçu' } as Bi,
  backToTop: { en: 'back to the top', fr: 'retour en haut' } as Bi,
  credit: { en: 'drawn and hosted by cleeryy', fr: 'dessiné et hébergé par cleeryy' } as Bi,
  navCurrent: { en: 'current chapter', fr: 'chapitre courant' } as Bi,
  scroll: { en: 'SCROLL', fr: 'DÉFILER' } as Bi,
  openMenu: { en: 'Open menu', fr: 'Ouvrir le menu' } as Bi,
  closeMenu: { en: 'Close menu', fr: 'Fermer le menu' } as Bi,
  menuTitle: { en: 'Contents', fr: 'Sommaire' } as Bi,
  menuElsewhere: { en: 'Elsewhere', fr: 'Ailleurs' } as Bi,
  footerExplore: { en: 'Explore', fr: 'Explorer' } as Bi,
  footerElsewhere: { en: 'Elsewhere', fr: 'Ailleurs' } as Bi,
  clockLabel: { en: 'Local time in Toulouse', fr: 'Heure locale à Toulouse' } as Bi,
  marqueeGuests: { en: 'GUESTS', fr: 'INVITÉS' } as Bi,
  marqueeServices: { en: 'SERVICES', fr: 'SERVICES' } as Bi,
  marqueeSegments: { en: 'SEGMENTS', fr: 'SEGMENTS' } as Bi,
  marqueeDoors: { en: 'DOORS', fr: 'PORTES' } as Bi,
  marqueeNodes: { en: 'NODES', fr: 'NŒUDS' } as Bi,
  marqueeRead: { en: 'READ', fr: 'RELEVÉ' } as Bi,
  bandStatus: { en: 'ALTERNANCE', fr: 'ALTERNANCE' } as Bi,
  cvNoteShort: { en: 'PDF', fr: 'PDF' } as Bi,
} as const

export type UiKey = keyof typeof ui
