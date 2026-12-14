import type { Bi } from '../lib/i18n'
import { fr } from '../lib/typo'

/* ============================================================================
   services.ts — the 47 services, once, grouped by what they are for
   ----------------------------------------------------------------------------
   Source: `/root/homelab/content/services/**`, read on 08/11/2026, laid out in
   SERVICES-MATRIX.md. One page per service, seven groups in visitor order.

   Rules that hold here:

   - `line` is a plain sentence a non-specialist can read; no jargon, no
     acronym left unexplained. French is written, English is written;
   - `exposed` means a public name exists, not that the service is unprotected.
     Almost everything exposed sits behind single sign-on;
   - `status` is the observed state on the reading day. Three rows are stopped:
     two services (`checkmk`, `atlas-live`) and one lab VM (`taoxd`) whose role
     is not documented — the grid must not silently hide them;
   - there is no address, no port and no hostname here. `inventory.ts` derives
     its service count from this list, so the cover and the grid cannot drift.

   The eight services worth naming first (photos, personal cloud, single sign-on,
   admin door, SIEM, code forge, backups, AI) are exported as `spotlight`, in
   that order, for the chapter lead or a shortlist.
   ========================================================================== */

export type ServiceGroupId = 'media' | 'files' | 'dev' | 'access' | 'ops' | 'net' | 'lab'

export type ServiceGroup = {
  id: ServiceGroupId
  label: Bi
  /** One line: what this group of services is for. */
  description: Bi
}

export type ServiceStatus = 'active' | 'stopped'

export type Service = {
  id: string
  /** Display name, language-invariant: a product name is not translated. */
  name: string
  group: ServiceGroupId
  /** One line, plain language. */
  line: Bi
  /** True when a public name exists (usually behind single sign-on). */
  exposed: boolean
  status: ServiceStatus
}

export const groups: ServiceGroup[] = [
  {
    id: 'media',
    label: { en: 'Media, games & leisure', fr: fr('Médias, jeux & loisirs') },
    description: {
      en: 'What gets watched, played and collected.',
      fr: fr('Ce qui se regarde, se joue et se collectionne.'),
    },
  },
  {
    id: 'files',
    label: { en: 'Files, documents & daily life', fr: fr('Fichiers, documents & quotidien') },
    description: {
      en: 'The everyday tools.',
      fr: fr('Les outils de tous les jours.'),
    },
  },
  {
    id: 'dev',
    label: { en: 'Development & AI', fr: fr('Développement & IA') },
    description: {
      en: 'Write, host code, automate, talk to an AI.',
      fr: fr('Écrire, héberger du code, automatiser, discuter avec une IA.'),
    },
  },
  {
    id: 'access',
    label: { en: 'Access, identity & secrets', fr: fr('Accès, identité & secrets') },
    description: {
      en: 'One front door: single sign-on, remote administration, passwords.',
      fr: fr('Une seule porte d’entrée\u00a0: connexion unique, administration à distance, mots de passe.'),
    },
  },
  {
    id: 'ops',
    label: { en: 'Monitoring, backup & security', fr: fr('Supervision, sauvegarde & sécurité') },
    description: {
      en: 'See what runs, get alerted, back up, spot anomalies.',
      fr: fr('Voir ce qui tourne, être alerté, sauvegarder, repérer les anomalies.'),
    },
  },
  {
    id: 'net',
    label: { en: 'Network, mail & infrastructure', fr: fr('Réseau, mail & infrastructure') },
    description: {
      en: 'The plumbing: router, machine names, web portal, tunnels, mail.',
      fr: fr('La plomberie\u00a0: routeur, noms de machines, portail web, tunnels, messagerie.'),
    },
  },
  {
    id: 'lab',
    label: { en: 'Sandbox & lab', fr: fr('Bac à sable & labo') },
    description: {
      en: 'Experiment machines that can break without consequence.',
      fr: fr('Les machines d’expérimentation, qui peuvent casser sans conséquence.'),
    },
  },
]

export const services: Service[] = [
  /* media */
  {
    id: 'immich',
    name: 'Immich',
    group: 'media',
    line: {
      en: 'Stores and shows the family photos on its own disks.',
      fr: fr('Sauvegarde et affiche les photos de famille sur ses propres disques.'),
    },
    exposed: true,
    status: 'active',
  },
  {
    id: 'jellyfin',
    name: 'Jellyfin',
    group: 'media',
    line: {
      en: 'The home cinema: films and series on every screen.',
      fr: fr('Le cinéma maison\u00a0: films et séries sur tous les écrans.'),
    },
    exposed: true,
    status: 'active',
  },
  {
    id: 'servarr',
    name: '*arr stack',
    group: 'media',
    line: {
      en: 'Finds, downloads and files films and series automatically.',
      fr: fr('Cherche, télécharge et range automatiquement films et séries.'),
    },
    exposed: true,
    status: 'active',
  },
  {
    id: 'qbittorrent',
    name: 'qBittorrent',
    group: 'media',
    line: {
      en: 'Downloads through an encrypted tunnel that hides the connection.',
      fr: fr('Télécharge via un tunnel chiffré qui masque la connexion.'),
    },
    exposed: true,
    status: 'active',
  },
  {
    id: 'gamevault',
    name: 'Gamevault',
    group: 'media',
    line: {
      en: 'Video game library, left out of backups.',
      fr: fr('Bibliothèque de jeux vidéo, exclue des sauvegardes.'),
    },
    exposed: true,
    status: 'active',
  },
  {
    id: 'discopanel',
    name: 'DiscoPanel',
    group: 'media',
    line: {
      en: 'Web panel to create and manage game servers.',
      fr: fr('Panneau web pour créer et gérer des serveurs de jeu.'),
    },
    exposed: true,
    status: 'active',
  },

  /* files */
  {
    id: 'nextcloud',
    name: 'Nextcloud',
    group: 'files',
    line: {
      en: 'The personal cloud: files, calendar, contacts, documents.',
      fr: fr('Le nuage personnel\u00a0: fichiers, calendrier, contacts, documents.'),
    },
    exposed: true,
    status: 'active',
  },
  {
    id: 'affine',
    name: 'AFFiNE',
    group: 'files',
    line: {
      en: 'Shared workspace: notes, documents and whiteboards.',
      fr: fr('Espace de travail partagé\u00a0: notes, documents, tableaux blancs.'),
    },
    exposed: true,
    status: 'active',
  },
  {
    id: 'sure',
    name: 'Sure',
    group: 'files',
    line: {
      en: 'Tracks bank accounts, the budget and savings.',
      fr: fr('Suit les comptes bancaires, le budget et l’épargne.'),
    },
    exposed: true,
    status: 'active',
  },
  {
    id: 'rustypaste',
    name: 'RustyPaste',
    group: 'files',
    line: {
      en: 'Paste a text or a file, get a link to share.',
      fr: fr('Colle un texte ou un fichier et renvoie un lien à partager.'),
    },
    exposed: true,
    status: 'active',
  },
  {
    id: 'bentopdf',
    name: 'BentoPDF',
    group: 'files',
    line: {
      en: 'PDF toolbox in the browser: merge, split, compress.',
      fr: fr('Boîte à outils PDF dans le navigateur\u00a0: fusionner, découper, compresser.'),
    },
    exposed: true,
    status: 'active',
  },
  {
    id: 'searxng',
    name: 'SearXNG',
    group: 'files',
    line: {
      en: 'Private search engine that mixes several sources.',
      fr: fr('Moteur de recherche privé qui mélange plusieurs sources.'),
    },
    exposed: true,
    status: 'active',
  },
  {
    id: 'webapps',
    name: 'Webapps (ntfy)',
    group: 'files',
    line: {
      en: 'Small apps and push notifications.',
      fr: fr('Petites applications et notifications push.'),
    },
    exposed: true,
    status: 'active',
  },
  {
    id: 'dynacat',
    name: 'Dynacat',
    group: 'files',
    line: {
      en: 'Home page with a shortcut to every service.',
      fr: fr('Page d’accueil avec un raccourci vers chaque service.'),
    },
    exposed: true,
    status: 'active',
  },
  {
    id: 'umami',
    name: 'Umami',
    group: 'files',
    line: {
      en: 'Counts site visits without cookies; the data stays here.',
      fr: fr('Compte les visites des sites sans cookies, données gardées ici.'),
    },
    exposed: true,
    status: 'active',
  },

  /* dev */
  {
    id: 'forgejo',
    name: 'Forgejo',
    group: 'dev',
    line: {
      en: 'Private forge: source code and automated tests.',
      fr: fr('Forge privée\u00a0: code source et tests automatiques.'),
    },
    exposed: true,
    status: 'active',
  },
  {
    id: 'postgresql',
    name: 'PostgreSQL',
    group: 'dev',
    line: {
      en: 'The forge’s database.',
      fr: fr('Base de données de la forge.'),
    },
    exposed: false,
    status: 'active',
  },
  {
    id: 'code',
    name: 'Code',
    group: 'dev',
    line: {
      en: 'Development workstation in the browser, password-protected.',
      fr: fr('Poste de développement dans le navigateur, protégé par mot de passe.'),
    },
    exposed: true,
    status: 'active',
  },
  {
    id: 'fumadocs',
    name: 'Fumadocs',
    group: 'dev',
    line: {
      en: 'Technical documentation of the homelab, from the inside only.',
      fr: fr('Documentation technique du homelab, seulement de l’intérieur.'),
    },
    exposed: false,
    status: 'active',
  },
  {
    id: 'supabase',
    name: 'Supabase',
    group: 'dev',
    line: {
      en: 'App-building block: database, accounts, files.',
      fr: fr('Brique de création d’applis\u00a0: base, comptes, fichiers.'),
    },
    exposed: true,
    status: 'active',
  },
  {
    id: 'n8n',
    name: 'n8n',
    group: 'dev',
    line: {
      en: 'Automations that wire the services together.',
      fr: fr('Automatisations qui relient les services entre eux.'),
    },
    exposed: true,
    status: 'active',
  },
  {
    id: 'openwebui',
    name: 'OpenWebUI',
    group: 'dev',
    line: {
      en: 'One interface to query several AI models.',
      fr: fr('Interface unique pour interroger plusieurs modèles d’IA.'),
    },
    exposed: true,
    status: 'active',
  },

  /* access */
  {
    id: 'authentik',
    name: 'Authentik',
    group: 'access',
    line: {
      en: 'Single sign-on: one password for every protected service.',
      fr: fr('Connexion unique\u00a0: un seul mot de passe pour tous les services protégés.'),
    },
    exposed: true,
    status: 'active',
  },
  {
    id: 'warpgate',
    name: 'Warpgate',
    group: 'access',
    line: {
      en: 'The only front door to administer machines remotely.',
      fr: fr('Seule porte d’entrée pour administrer les machines à distance.'),
    },
    exposed: true,
    status: 'active',
  },
  {
    id: 'guacamole',
    name: 'Guacamole',
    group: 'access',
    line: {
      en: 'Opens a desktop or a terminal from the browser.',
      fr: fr('Ouvre un bureau ou un terminal depuis le navigateur.'),
    },
    exposed: true,
    status: 'active',
  },
  {
    id: 'vaultwarden',
    name: 'Vaultwarden',
    group: 'access',
    line: {
      en: 'The password vault.',
      fr: fr('Coffre-fort des mots de passe.'),
    },
    exposed: true,
    status: 'active',
  },
  {
    id: 'infisical',
    name: 'Infisical',
    group: 'access',
    line: {
      en: 'Vault for the technical keys and secrets of the apps.',
      fr: fr('Coffre des clés et secrets techniques des applications.'),
    },
    exposed: true,
    status: 'active',
  },

  /* ops */
  {
    id: 'wazuh',
    name: 'Wazuh',
    group: 'ops',
    line: {
      en: 'Spots suspicious behaviour on the machines and keeps the history.',
      fr: fr('Détecte les comportements suspects sur les machines et garde l’historique.'),
    },
    exposed: true,
    status: 'active',
  },
  {
    id: 'pbs',
    name: 'Proxmox Backup Server',
    group: 'ops',
    line: {
      en: 'Backs up every machine at night, with an encrypted off-site copy.',
      fr: fr('Sauvegarde toutes les machines la nuit, avec copie chiffrée hors site.'),
    },
    exposed: false,
    status: 'active',
  },
  {
    id: 'monitoring',
    name: 'Monitoring',
    group: 'ops',
    line: {
      en: 'Machine health graphs and status pages.',
      fr: fr('Graphiques de santé des machines et pages de statut.'),
    },
    exposed: true,
    status: 'active',
  },
  {
    id: 'checkmk',
    name: 'Checkmk',
    group: 'ops',
    line: {
      en: 'Alerts when a server stops answering.',
      fr: fr('Alertes quand un serveur ne répond plus.'),
    },
    exposed: true,
    status: 'stopped',
  },
  {
    id: 'atlas-live',
    name: 'Atlas live',
    group: 'ops',
    line: {
      en: 'Interactive map of the cluster.',
      fr: fr('Carte interactive du cluster.'),
    },
    exposed: true,
    status: 'stopped',
  },

  /* net */
  {
    id: 'stalwart',
    name: 'Stalwart',
    group: 'net',
    line: {
      en: 'Mail server: sends, receives and reads email.',
      fr: fr('Serveur de messagerie\u00a0: envoie, reçoit et consulte les e-mails.'),
    },
    exposed: true,
    status: 'active',
  },
  {
    id: 'synapse',
    name: 'Synapse (Matrix)',
    group: 'net',
    line: {
      en: 'Encrypted messaging for the household, hosted locally.',
      fr: fr('Messagerie chiffrée du foyer, hébergée localement.'),
    },
    exposed: true,
    status: 'active',
  },
  {
    id: 'reverse-proxy',
    name: 'Reverse proxy',
    group: 'net',
    line: {
      en: 'One portal that sends each web visit to the right service.',
      fr: fr('Portail unique qui dirige chaque visite web vers le bon service.'),
    },
    exposed: true,
    status: 'active',
  },
  {
    id: 'dns',
    name: 'DNS',
    group: 'net',
    line: {
      en: 'Directory of machine names.',
      fr: fr('Annuaire des noms de machines.'),
    },
    exposed: false,
    status: 'active',
  },
  {
    id: 'firewall',
    name: 'OPNsense',
    group: 'net',
    line: {
      en: 'Router and firewall: splits the networks and filters traffic.',
      fr: fr('Routeur et pare-feu\u00a0: sépare les réseaux et filtre le trafic.'),
    },
    exposed: false,
    status: 'active',
  },
  {
    id: 'connectivity',
    name: 'Connectivity',
    group: 'net',
    line: {
      en: 'Private tunnels for remote administration.',
      fr: fr('Tunnels privés pour administrer à distance.'),
    },
    exposed: true,
    status: 'active',
  },
  {
    id: 'cloudflared',
    name: 'Cloudflared',
    group: 'net',
    line: {
      en: 'Outbound tunnels that publish without opening a port on the box.',
      fr: fr('Tunnels sortants qui publient sans ouvrir de port sur la box.'),
    },
    exposed: false,
    status: 'active',
  },
  {
    id: 'nginx-proxy',
    name: 'Nginx Proxy',
    group: 'net',
    line: {
      en: 'Old web portal still running, waiting to be removed.',
      fr: fr('Ancien portail web encore allumé, en attente de retrait.'),
    },
    exposed: true,
    status: 'active',
  },
  {
    id: 'wake-on-lan',
    name: 'Wake-on-LAN',
    group: 'net',
    line: {
      en: 'Wakes the computer from a distance.',
      fr: fr('Réveille l’ordinateur à distance.'),
    },
    exposed: true,
    status: 'active',
  },

  /* lab */
  {
    id: 'fleett',
    name: 'fleett',
    group: 'lab',
    line: {
      en: 'Console for managing a fleet of AI agents.',
      fr: fr('Console de gestion d’une flotte d’agents d’IA.'),
    },
    exposed: false,
    status: 'active',
  },
  {
    id: 'hermes-agent',
    name: 'Hermes Agent',
    group: 'lab',
    line: {
      en: 'Sandbox for trying agent automations.',
      fr: fr('Bac à sable pour tester des automatisations par agent.'),
    },
    exposed: false,
    status: 'active',
  },
  {
    id: 'mint',
    name: 'Mint',
    group: 'lab',
    line: {
      en: 'Full Linux desktop for tasks that need a mouse.',
      fr: fr('Bureau Linux complet pour les tâches qui demandent une souris.'),
    },
    exposed: false,
    status: 'active',
  },
  {
    id: 'taoxd',
    name: 'TaoXD',
    group: 'lab',
    line: {
      en: 'Stopped virtual machine, role not documented.',
      fr: fr('Machine virtuelle arrêtée, rôle non documenté.'),
    },
    exposed: false,
    status: 'stopped',
  },
  {
    id: 'test-systems',
    name: 'Test systems',
    group: 'lab',
    line: {
      en: 'Inventory of the experiment machines.',
      fr: fr('Inventaire des machines d’expérimentation.'),
    },
    exposed: false,
    status: 'active',
  },
  {
    id: 'alpine-docker',
    name: 'Alpine Docker',
    group: 'lab',
    line: {
      en: 'Spare Docker host for trying small containers.',
      fr: fr('Machine Docker de réserve pour tester de petits conteneurs.'),
    },
    exposed: false,
    status: 'active',
  },
]

/** The eight services worth naming first, in reading order. Ids, not copy. */
export const spotlight: string[] = [
  'immich',
  'nextcloud',
  'authentik',
  'warpgate',
  'wazuh',
  'forgejo',
  'pbs',
  'openwebui',
]

/** Totals derived from the list above — never typed twice. */
export const serviceTotals = {
  groups: groups.length,
  total: services.length,
  exposed: services.filter((service) => service.exposed).length,
  stopped: services.filter((service) => service.status === 'stopped').length,
}
