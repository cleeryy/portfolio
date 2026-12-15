import type { Bi } from '../lib/i18n'
import { fr } from '../lib/typo'

/* ============================================================================
   paths.ts — the road a request takes through the lab
   ----------------------------------------------------------------------------
   Data for the Lab interactive: hovering a service lights the stations its
   request crosses, from the internet to the machine that answers. Seven
   stations in pipeline order (edge, proxy, SSO, bastion, cluster, VPS) and
   ten real services from `services.ts`.

   Facts come from `/root/homelab/content/services/**` and
   `/root/homelab/content/architecture/**`, read on 08/11/2026. Where the wiki
   is thin or contradicts itself, the note sits on the demo and the route
   takes the conservative path:

   - `immich` and `wazuh` pages say "no SSO gate" while Authentik declares
     providers for them; the route stops at the proxy instead of claiming SSO;
   - `forgejo` page (September) says no gate, the Authentik page (26/10) lists
     Forgejo under `forward_auth`; the newer line wins and the route passes SSO;
   - `nextcloud`, `openwebui` and `fleett` do their login inside the app over
     OIDC (no Caddy `forward_auth`); the route still passes the Authentik
     station because the browser is redirected there;
   - `stalwart` mail (SMTP) never goes through Caddy: port 25 is forwarded
     straight to the mail server;
   - `pbs` is internal only and starts at the cluster;
   - no demo ends on the `vps` station (the ten core services all live in the
     cluster); a VPS-hosted route, such as the Uptime Kuma part of `monitoring`,
     would end on `vps`.
   ========================================================================== */

export type PathStationId = 'internet' | 'firewall' | 'proxy' | 'sso' | 'bastion' | 'cluster' | 'vps'

export type PathStation = {
  id: PathStationId
  label: Bi
  /** What happens here, one plain line. */
  note: Bi
}

export const stations: PathStation[] = [
  {
    id: 'internet',
    label: { en: 'internet', fr: 'internet' },
    note: {
      en: 'The request starts outside the house.',
      fr: fr('La requête part de l’extérieur de la maison.'),
    },
  },
  {
    id: 'firewall',
    label: { en: 'OPNsense + CrowdSec', fr: 'OPNsense + CrowdSec' },
    note: {
      en: 'The firewall routes the VLANs, drops the rest, and CrowdSec bans the scanners.',
      fr: fr('Le pare-feu route les VLAN, bloque le reste, et CrowdSec bannit les scanners.'),
    },
  },
  {
    id: 'proxy',
    label: { en: 'Caddy', fr: 'Caddy' },
    note: {
      en: 'The reverse proxy terminates TLS and sends each hostname to the right machine.',
      fr: fr('Le proxy inverse termine le TLS et envoie chaque nom d’hôte vers la bonne machine.'),
    },
  },
  {
    id: 'sso',
    label: { en: 'Authentik', fr: 'Authentik' },
    note: {
      en: 'Single sign-on: one account and one login for every protected application.',
      fr: fr('Connexion unique\u00a0: un compte et une connexion pour chaque application protégée.'),
    },
  },
  {
    id: 'bastion',
    label: { en: 'Warpgate', fr: 'Warpgate' },
    note: {
      en: 'The only SSH door: it checks the login against Authentik, then opens the shell.',
      fr: fr('La seule porte SSH\u00a0: il vérifie la connexion auprès d’Authentik, puis ouvre le shell.'),
    },
  },
  {
    id: 'cluster',
    label: { en: 'Proxmox · pve1 / pve3', fr: 'Proxmox · pve1 / pve3' },
    note: {
      en: 'The two nodes run the guest that answers.',
      fr: fr('Les deux nœuds font tourner l’invité qui répond.'),
    },
  },
  {
    id: 'vps',
    label: { en: 'VPS OVH', fr: 'VPS OVH' },
    note: {
      en: 'The off-site machine, with its own CrowdSec and the public status page.',
      fr: fr('La machine hors site, avec son propre CrowdSec et la page de statut publique.'),
    },
  },
]

export type PathDemo = {
  /** Id from `services.ts`. */
  serviceId: string
  /** Stations crossed, in order. */
  route: PathStationId[]
  host: Bi
  kind: Bi
}

const prod: Bi = { en: 'Proxmox · VLAN 20', fr: 'Proxmox · VLAN 20' }
const mgmt: Bi = { en: 'Proxmox · VLAN 50', fr: 'Proxmox · VLAN 50' }

export const demos: PathDemo[] = [
  {
    // immich.mdx (26/10): "currently with no SSO gate", dashboard open without
    // SSO; Authentik declares an Immich OIDC provider. Conservative: no SSO.
    serviceId: 'immich',
    route: ['internet', 'firewall', 'proxy', 'cluster'],
    host: prod,
    kind: { en: 'web', fr: 'web' },
  },
  {
    // jellyfin.mdx: Jellyfin and Jellyseerr are "both Authentik-gated per Caddy".
    serviceId: 'jellyfin',
    route: ['internet', 'firewall', 'proxy', 'sso', 'cluster'],
    host: prod,
    kind: { en: 'web · SSO', fr: 'web · SSO' },
  },
  {
    // Authentik lists Nextcloud as an OAuth2/OIDC provider; no Caddy gate.
    serviceId: 'nextcloud',
    route: ['internet', 'firewall', 'proxy', 'sso', 'cluster'],
    host: prod,
    kind: { en: 'web · OIDC', fr: 'web · OIDC' },
  },
  {
    // authentik.mdx (26/10) lists Forgejo under the forward_auth outpost;
    // forgejo.mdx (September) still says "no SSO gate". Newer line wins.
    serviceId: 'forgejo',
    route: ['internet', 'firewall', 'proxy', 'sso', 'cluster'],
    host: prod,
    kind: { en: 'web · SSO', fr: 'web · SSO' },
  },
  {
    // openwebui.mdx: gated by Authentik over OIDC, password login disabled.
    serviceId: 'openwebui',
    route: ['internet', 'firewall', 'proxy', 'sso', 'cluster'],
    host: prod,
    kind: { en: 'web · OIDC', fr: 'web · OIDC' },
  },
  {
    // warpgate.mdx: WAN SSH is NAT-forwarded to Warpgate alone, then Authentik
    // validates the login and 222 proxies to the target guest.
    serviceId: 'warpgate',
    route: ['internet', 'firewall', 'bastion', 'cluster'],
    host: prod,
    kind: { en: 'SSH', fr: 'SSH' },
  },
  {
    // wazuh.mdx: public via Caddy, "no SSO gate yet". Hosted on the
    // management VLAN with PBS, DNS and metrics.
    serviceId: 'wazuh',
    route: ['internet', 'firewall', 'proxy', 'cluster'],
    host: mgmt,
    kind: { en: 'web', fr: 'web' },
  },
  {
    // pbs.mdx: internal only, admin UI on the private zone, management VLAN.
    serviceId: 'pbs',
    route: ['cluster'],
    host: mgmt,
    kind: { en: 'internal', fr: 'interne' },
  },
  {
    // stalwart.mdx: SMTP port 25 is forwarded straight by OPNsense; the web UI
    // rides Caddy on the private zone but the mail path bypasses Caddy.
    serviceId: 'stalwart',
    route: ['internet', 'firewall', 'cluster'],
    host: prod,
    kind: { en: 'mail', fr: 'mail' },
  },
  {
    // fleett.mdx: private zone via Caddy (`fleett.home.cleeryy.cloud`), no
    // Caddy gate; the console does its own OIDC against Authentik.
    serviceId: 'fleett',
    route: ['internet', 'firewall', 'proxy', 'sso', 'cluster'],
    host: prod,
    kind: { en: 'web · OIDC', fr: 'web · OIDC' },
  },
]
