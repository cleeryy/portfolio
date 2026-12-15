import type { Bi } from '../lib/i18n'

/* ============================================================================
   copy.ts — interface micro-copy (v15)
   ----------------------------------------------------------------------------
   Labels that belong to the chrome or to a control. Every sentence of the
   dossier and every number live in `content/site.ts`, `content/services.ts`
   and `content/inventory.ts`.
   ========================================================================== */

export const ui = {
  skip: { en: 'skip to the chapters', fr: 'aller aux chapitres' } as Bi,
  brand: 'cleeryy',
  cvPdf: { en: 'cv (pdf)', fr: 'cv (pdf)' } as Bi,
  chapters: { en: 'chapters', fr: 'chapitres' } as Bi,
  closeButton: { en: 'Close', fr: 'Fermer' } as Bi,
  menuButton: { en: 'Menu', fr: 'Menu' } as Bi,
  openMenu: { en: 'Open menu', fr: 'Ouvrir le menu' } as Bi,
  closeMenu: { en: 'Close menu', fr: 'Fermer le menu' } as Bi,
  copy: { en: 'copy', fr: 'copier' } as Bi,
  copied: { en: 'copied', fr: 'copié' } as Bi,
  copyEmail: { en: 'copy the email address', fr: 'copier l’adresse e-mail' } as Bi,
  school: { en: 'school', fr: 'école' } as Bi,
  start: { en: 'start', fr: 'début' } as Bi,
  place: { en: 'place', fr: 'lieu' } as Bi,
  rhythm: { en: 'rhythm', fr: 'rythme' } as Bi,
  servicesPlural: { en: 'services', fr: 'services' } as Bi,
  backToTop: { en: 'back to the top', fr: 'retour en haut' } as Bi,
  credit: { en: 'designed and coded by cleeryy', fr: 'conçu et codé par cleeryy' } as Bi,
  language: { en: 'Language', fr: 'Langue' } as Bi,
  legalNav: { en: 'legal pages', fr: 'pages légales' } as Bi,
  availability: { en: 'Availability', fr: 'Disponibilité' } as Bi,
  sayHello: { en: 'Say hello', fr: 'Dire bonjour' } as Bi,
  menuElsewhere: { en: 'Elsewhere', fr: 'Ailleurs' } as Bi,
  exposed: { en: 'exposed', fr: 'exposé' } as Bi,
  top: { en: 'top', fr: 'top' } as Bi,
  cbc: { en: 'CBC 2025', fr: 'CBC 2025' } as Bi,
  thcon: { en: 'THCon 2025', fr: 'THCon 2025' } as Bi,
  cpts: { en: 'CPTS', fr: 'CPTS' } as Bi,
  built: { en: 'what I built', fr: 'ce que j’ai construit' } as Bi,
  loading: { en: '(Loading)', fr: '(Chargement)' } as Bi,
  welcome: { en: '(Welcome)', fr: '(Bienvenue)' } as Bi,
  readWriteup: { en: 'read the writeup', fr: 'lire le writeup' } as Bi,
  statementLead: { en: 'the whole thing, in one breath', fr: 'tout, en une respiration' } as Bi,
  requestPath: { en: 'request path', fr: 'chemin d’une requête' } as Bi,
  requestHint: { en: 'hover, focus or tap a service', fr: 'survolez, ciblez ou touchez un service' } as Bi,
  host: { en: 'host', fr: 'hôte' } as Bi,
  kind: { en: 'kind', fr: 'type' } as Bi,
  group: { en: 'group', fr: 'groupe' } as Bi,
  route: { en: 'route', fr: 'parcours' } as Bi,
  serviceHint: { en: 'hover or focus a service name', fr: 'survolez ou ciblez un nom de service' } as Bi,
  internal: { en: 'internal', fr: 'interne' } as Bi,
  defenseChain: { en: 'defense layers', fr: 'couches de défense' } as Bi,
  layerHint: { en: 'hover, focus or tap a layer', fr: 'survolez, ciblez ou touchez une couche' } as Bi,
  academy: { en: 'Hack The Box Academy', fr: 'Hack The Box Academy' } as Bi,
} as const

export type UiKey = keyof typeof ui
