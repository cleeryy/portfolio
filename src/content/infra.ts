import type { Bi } from '../lib/i18n'
import { fr } from '../lib/typo'
import { inventory } from './inventory'
import type { StatementTone } from './site'

/* ============================================================================
   infra.ts — data for the Lab architecture diagram (v24)
   ----------------------------------------------------------------------------
   Grounded in the homelab wiki read on 08/11/2026 (architecture/*,
   inventory/*, services/**, operations/backups) and the service list in
   `services.ts`. This file invents no placement: every service id of
   `services.ts` appears once in `placements`, with the node or zone that the
   wiki actually records.

   Reading rules:
   - `zones` are layout regions, not hosts: the edge is OPNsense VM 503, which
     itself runs on pve3, and the storage zone holds the two NAS boxes while
     PBS is CT 578 on pve3;
   - `nodes` are the physical or logical boxes the diagram draws;
   - `placements` map the 41 service ids to a node (`nodeId`) or, when the
     service is the zone itself or spans hosts, a zone (`zoneId`);
   - `flows` point at zones, nodes or services through `InfraRef`; strings are
     never ambiguous between the node id `vps` and the zone id `vps`;
   - a flow partly inferred from the wiki carries a `//` comment saying so;
   - `tone` uses the same six flash palette names as `StatementTone`
     (blue, red, yellow, pink, cyan, olive), no hex here.
   ========================================================================== */

export type ZoneId = 'internet' | 'edge' | 'proxmox' | 'vps' | 'storage' | 'toulouse'
export type NodeId = 'pve1' | 'pve3' | 'vps' | 'nas' | 'scarif' | 'pi'
export type NodeKind = 'router' | 'node' | 'vps' | 'nas' | 'other'
export type FlowTypeId = 'public' | 'admin' | 'dns' | 'monitoring' | 'backup' | 'security'

export type InfraZone = { id: ZoneId; label: Bi; note: Bi }

export type InfraNode = {
  id: NodeId
  label: Bi
  sub: Bi
  /** Layout zone, not an extra host. */
  zone: ZoneId
  kind: NodeKind
}

export type Placement =
  | { serviceId: string; nodeId: NodeId; zoneId?: never; note?: Bi }
  | { serviceId: string; zoneId: ZoneId; nodeId?: never; note?: Bi }

export type FlowType = {
  id: FlowTypeId
  label: Bi
  /** Flash palette name, shared with the statement marks. */
  tone: StatementTone
}

export type InfraRef =
  | { kind: 'zone'; id: ZoneId }
  | { kind: 'node'; id: NodeId }
  | { kind: 'service'; id: string }

export type InfraFlow = {
  id: string
  from: InfraRef
  to: InfraRef
  type: FlowTypeId
  /** One plain line describing what crosses the edge. */
  note: Bi
}

const same = (value: string): Bi => ({ en: value, fr: value })
const bi = (en: string, frText: string): Bi => ({ en, fr: fr(frText) })
const zone = (id: ZoneId): InfraRef => ({ kind: 'zone', id })
const node = (id: NodeId): InfraRef => ({ kind: 'node', id })
const svc = (id: string): InfraRef => ({ kind: 'service', id })

const { counts } = inventory

function nodeSpec(id: 'pve1' | 'pve3') {
  const row = inventory.nodes.members.find((member) => member.id === id)
  if (!row) throw new Error(`infra: ${id} missing from inventory.nodes`)
  return row
}

const pve1Spec = nodeSpec('pve1')
const pve3Spec = nodeSpec('pve3')

/* -------------------------------------------------------------------------- */
/* Zones                                                                      */
/* -------------------------------------------------------------------------- */

export const zones: InfraZone[] = [
  { id: 'internet', label: same('Internet'),
    note: bi('Users, Cloudflare and remote mail servers. Nothing here is trusted.',
      'Utilisateurs, Cloudflare et serveurs de mail distants. Rien ici n’est de confiance.') },
  { id: 'edge', label: bi('Edge', 'Périphérie'),
    note: bi('OPNsense VM 503 on pve3: router and firewall, double NAT behind the ISP CPE, CrowdSec bouncer, Suricata IDS on WAN, PROD and MGMT, Unbound resolver on :53.',
      'VM OPNsense 503 sur pve3 : routeur et pare-feu, double NAT derrière la box du FAI, bouncer CrowdSec, IDS Suricata sur WAN, PROD et MGMT, résolveur Unbound sur le port 53.') },
  { id: 'proxmox', label: same('Proxmox'),
    note: bi(`Cluster home: pve1 and pve3, ${counts.guests} guests (${counts.lxc} LXC + ${counts.vm} VM, ${counts.running} running), ${counts.segments} routed segments.`,
      `Cluster home : pve1 et pve3, ${counts.guests} invités (${counts.lxc} LXC + ${counts.vm} VM, ${counts.running} en marche), ${counts.segments} segments routés.`) },
  { id: 'vps', label: same('VPS OVH'),
    note: bi('Off-site machine: NetBird control plane, public Uptime Kuma status page, CrowdSec. It reaches the cluster only through its NetBird peer.',
      'Machine hors site : plan de contrôle NetBird, page de statut publique Uptime Kuma, CrowdSec. Elle n’atteint le cluster que par son pair NetBird.') },
  { id: 'storage', label: bi('Storage', 'Stockages'),
    note: bi('NAS Hoth (NFS nas on both nodes) and NAS Scarif (cold mirror of the PBS datastore). PBS itself is CT 578 on pve3.',
      'NAS Hoth (NFS nas sur les deux nœuds) et NAS Scarif (miroir froid du datastore PBS). PBS lui-même est le CT 578 sur pve3.') },
  { id: 'toulouse', label: same('Toulouse (site 2)'),
    note: bi('Home site: Raspberry Pi with hello (wake-on-lan) and the Scarif mirror relay; the Fortigate 81E is present but not configured.',
      'Site maison : Raspberry Pi avec hello (wake-on-lan) et le relais du miroir Scarif ; le Fortigate 81E est présent mais pas configuré.') },
]

/* -------------------------------------------------------------------------- */
/* Nodes                                                                      */
/* -------------------------------------------------------------------------- */

export const nodes: InfraNode[] = [
  { id: 'pve1', label: same('pve1'), zone: 'proxmox', kind: 'node',
    sub: bi(`${pve1Spec.cpu} · ${pve1Spec.ramGb} GB · 7 LXC + 5 VM`, `${pve1Spec.cpu} · ${pve1Spec.ramGb} Go · 7 LXC + 5 VM`) },
  { id: 'pve3', label: same('pve3'), zone: 'proxmox', kind: 'node',
    sub: bi(`${pve3Spec.cpu} · ${pve3Spec.ramGb} GB · 35 LXC + 6 VM`, `${pve3Spec.cpu} · ${pve3Spec.ramGb} Go · 35 LXC + 6 VM`) },
  { id: 'vps', label: same('VPS OVH'), zone: 'vps', kind: 'vps',
    sub: bi('NetBird server, Uptime Kuma, CrowdSec; Checkmk stopped since 27/10.',
      'Serveur NetBird, Uptime Kuma, CrowdSec ; Checkmk arrêté depuis le 27/10.') },
  { id: 'nas', label: same('NAS Hoth'), zone: 'storage', kind: 'nas',
    sub: bi('ReadyNAS 2120 v2 · NFS export /data/pve mounted as nas on both nodes.',
      'ReadyNAS 2120 v2 · export NFS /data/pve monté en nas sur les deux nœuds.') },
  { id: 'scarif', label: same('NAS Scarif'), zone: 'storage', kind: 'nas',
    sub: bi('ReadyNAS 422 · site 2, RAID 0, cold mirror of the PBS datastore.',
      'ReadyNAS 422 · site 2, RAID 0, miroir froid du datastore PBS.') },
  { id: 'pi', label: same('Pi Toulouse'), zone: 'toulouse', kind: 'other',
    sub: bi('Raspberry Pi arm64 · hello wake-on-lan on :8083 and the Scarif mirror relay; NetBird peer.',
      'Raspberry Pi arm64 · hello wake-on-lan sur :8083 et relais du miroir Scarif ; pair NetBird.') },
]

/* -------------------------------------------------------------------------- */
/* Placements: all 41 service ids from services.ts                            */
/* -------------------------------------------------------------------------- */

export const placements: Placement[] = [
  /* media */
  { serviceId: 'immich', nodeId: 'pve3', note: same('CT 276') },
  { serviceId: 'jellyfin', nodeId: 'pve3', note: same('VM 300') },
  { serviceId: 'servarr', nodeId: 'pve3', note: same('VM 301') },
  { serviceId: 'qbittorrent', nodeId: 'pve3', note: same('VM 302') },
  { serviceId: 'gamevault', nodeId: 'pve3', note: bi('CT 258 · excluded from backups', 'CT 258 · exclu des sauvegardes') },
  { serviceId: 'discopanel', nodeId: 'pve3', note: same('CT 110') },

  /* files */
  { serviceId: 'nextcloud', nodeId: 'pve1', note: same('VM 200') },
  { serviceId: 'affine', nodeId: 'pve3', note: same('CT 126') },
  { serviceId: 'sure', nodeId: 'pve3', note: same('CT 128') },
  { serviceId: 'rustypaste', nodeId: 'pve1', note: same('CT 101') },
  { serviceId: 'bentopdf', nodeId: 'pve1', note: same('CT 104') },
  { serviceId: 'searxng', nodeId: 'pve3', note: same('CT 132') },
  { serviceId: 'webapps', nodeId: 'pve1', note: same('VM 102') },
  { serviceId: 'dynacat', nodeId: 'pve3', note: same('CT 151') },
  { serviceId: 'umami', nodeId: 'pve3', note: same('CT 561 · VLAN 50') },

  /* dev */
  { serviceId: 'forgejo', nodeId: 'pve1', note: same('CT 111') },
  { serviceId: 'postgresql', nodeId: 'pve1', note: same('CT 112') },
  { serviceId: 'code', nodeId: 'pve3', note: same('CT 119') },
  { serviceId: 'fumadocs', nodeId: 'pve3', note: same('Dokploy on obiwan (CT 205), :3545') },
  { serviceId: 'supabase', nodeId: 'pve3', note: same('docker compose on obiwan (CT 205), :8110') },
  { serviceId: 'n8n', nodeId: 'pve1', note: same('VM 204') },
  { serviceId: 'openwebui', nodeId: 'pve3', note: same('CT 131') },

  /* access */
  { serviceId: 'authentik', nodeId: 'pve3', note: same('CT 130') },
  { serviceId: 'warpgate', nodeId: 'pve3', note: same('CT 222') },
  { serviceId: 'guacamole', nodeId: 'pve3', note: same('CT 106') },
  { serviceId: 'vaultwarden', nodeId: 'pve1', note: bi('Docker container on VM 102 (webapps)', 'conteneur Docker sur la VM 102 (webapps)') },
  { serviceId: 'infisical', nodeId: 'pve3', note: bi('CT 270 · rootfs on NFS nas', 'CT 270 · rootfs sur le NFS nas') },

  /* ops */
  { serviceId: 'wazuh', nodeId: 'pve3', note: same('CT 129') },
  { serviceId: 'pbs', nodeId: 'pve3', note: same('CT 578 · VLAN 50') },
  { serviceId: 'monitoring', nodeId: 'pve3',
    note: bi('Prometheus 566, Grafana 567, exporters 576 and 577; legacy Beszel VM 202 on pve1; Uptime Kuma on the VPS.',
      'Prometheus 566, Grafana 567, exporters 576 et 577 ; Beszel hérité VM 202 sur pve1 ; Uptime Kuma sur le VPS.') },

  /* net */
  { serviceId: 'stalwart', nodeId: 'pve3', note: same('CT 260') },
  { serviceId: 'synapse', nodeId: 'pve1', note: same('CT 107') },
  { serviceId: 'reverse-proxy', nodeId: 'pve3', note: same('CT 2010') },
  { serviceId: 'dns', nodeId: 'pve3', note: bi('CT 553 · VLAN 50; Unbound stays on OPNsense', 'CT 553 · VLAN 50 ; Unbound reste sur OPNsense') },
  { serviceId: 'firewall', zoneId: 'edge', note: bi('VM 503 on pve3, double NAT behind the ISP CPE', 'VM 503 sur pve3, double NAT derrière la box du FAI') },
  { serviceId: 'connectivity', zoneId: 'edge',
    note: bi('WireGuard, AirVPN and the NetBird peer on OPNsense; the NetBird control plane runs on the VPS.',
      'WireGuard, AirVPN et le pair NetBird sur OPNsense ; le plan de contrôle NetBird tourne sur le VPS.') },
  { serviceId: 'cloudflared', nodeId: 'pve1', note: bi('CT 103 on pve1; CT 511 and 240 on pve3', 'CT 103 sur pve1 ; CT 511 et 240 sur pve3') },
  { serviceId: 'wake-on-lan', nodeId: 'pi', note: bi('hello container on the Toulouse Pi, :8083', 'conteneur hello sur le Pi Toulouse, :8083') },

  /* lab */
  { serviceId: 'fleett', nodeId: 'pve3', note: same('CT 2090') },
  { serviceId: 'hermes-agent', nodeId: 'pve3', note: same('CT 125') },
  { serviceId: 'mint', nodeId: 'pve3', note: same('VM 10001 · manual start') },
]

/* -------------------------------------------------------------------------- */
/* Flow types                                                                 */
/* -------------------------------------------------------------------------- */

export const flowTypes: FlowType[] = [
  { id: 'public', label: bi('Public', 'Public'), tone: 'blue' },
  { id: 'admin', label: bi('Admin', 'Admin'), tone: 'pink' },
  { id: 'dns', label: same('DNS'), tone: 'yellow' },
  { id: 'monitoring', label: bi('Monitoring', 'Supervision'), tone: 'cyan' },
  { id: 'backup', label: bi('Backups', 'Sauvegardes'), tone: 'olive' },
  { id: 'security', label: bi('Security', 'Sécurité'), tone: 'red' },
]

/* -------------------------------------------------------------------------- */
/* Flows                                                                      */
/* -------------------------------------------------------------------------- */

export const flows: InfraFlow[] = [
  /* public */
  { id: 'wan-web', from: zone('internet'), to: svc('firewall'), type: 'public',
    note: bi('WAN TCP 80/443 forwarded to Caddy', 'TCP 80/443 du WAN renvoyé vers Caddy') },
  { id: 'nat-caddy', from: svc('firewall'), to: svc('reverse-proxy'), type: 'public',
    note: bi('NAT to 10.1.20.10:80/443', 'NAT vers 10.1.20.10:80/443') },
  { id: 'nat-smtp', from: svc('firewall'), to: svc('stalwart'), type: 'public',
    note: bi('WAN TCP 25 forwarded to 10.1.20.60', 'TCP 25 du WAN renvoyé vers 10.1.20.60') },
  { id: 'smtp-out', from: svc('stalwart'), to: zone('internet'), type: 'public',
    note: bi('Outbound mail from the mail server', 'Mail sortant depuis le serveur de messagerie') },
  { id: 'egress', from: svc('firewall'), to: zone('internet'), type: 'public',
    note: bi('NAT egress; the INTERNAL group leaves through AirVPN with a kill-switch',
      'Sortie NAT ; le groupe INTERNAL passe par AirVPN avec un kill-switch') },
  { id: 'cloudflared-out', from: svc('cloudflared'), to: zone('internet'), type: 'public',
    note: bi('Outbound Cloudflare tunnels, no inbound port', 'Tunnels Cloudflare sortants, sans port entrant') },
  { id: 'cloudflared-nextcloud', from: svc('cloudflared'), to: svc('nextcloud'), type: 'public',
    note: bi('CT 103 serves nextcloud.cleeryy.cloud and friends', 'CT 103 sert nextcloud.cleeryy.cloud et ses voisins') },
  { id: 'caddy-immich', from: svc('reverse-proxy'), to: svc('immich'), type: 'public',
    note: bi('immich → immich:2283', 'immich → immich:2283') },
  { id: 'caddy-jellyfin', from: svc('reverse-proxy'), to: svc('jellyfin'), type: 'public',
    note: bi('Caddy → 10.1.20.61:8096', 'Caddy → 10.1.20.61:8096') },
  { id: 'caddy-nextcloud', from: svc('reverse-proxy'), to: svc('nextcloud'), type: 'public',
    note: bi('Caddy → 10.1.20.44:8080', 'Caddy → 10.1.20.44:8080') },
  { id: 'caddy-forgejo', from: svc('reverse-proxy'), to: svc('forgejo'), type: 'public',
    note: bi('git.cleeryy.cloud, behind Authentik forward_auth', 'git.cleeryy.cloud, derrière Authentik forward_auth') },
  { id: 'caddy-openwebui', from: svc('reverse-proxy'), to: svc('openwebui'), type: 'public',
    note: bi('chat.cleeryy.cloud → openwebui:8080', 'chat.cleeryy.cloud → openwebui:8080') },
  { id: 'caddy-wazuh', from: svc('reverse-proxy'), to: svc('wazuh'), type: 'public',
    note: bi('wazuh.cleeryy.cloud → wazuh:443', 'wazuh.cleeryy.cloud → wazuh:443') },

  /* admin */
  { id: 'wan-admin', from: zone('internet'), to: svc('firewall'), type: 'admin',
    note: bi('WAN TCP 22 (Warpgate), UDP 51920 (WireGuard), UDP 51825 (NetBird P2P)',
      'TCP 22 du WAN (Warpgate), UDP 51920 (WireGuard), UDP 51825 (NetBird P2P)') },
  { id: 'nat-warpgate', from: svc('firewall'), to: svc('warpgate'), type: 'admin',
    note: bi('WAN 22 NAT to 10.1.20.22:2222', 'NAT du 22 WAN vers 10.1.20.22:2222') },
  { id: 'caddy-authentik', from: svc('reverse-proxy'), to: svc('authentik'), type: 'admin',
    note: bi('forward_auth checks and OIDC routes', 'contrôles forward_auth et routes OIDC') },
  { id: 'warpgate-authentik', from: svc('warpgate'), to: svc('authentik'), type: 'admin',
    note: bi('SSO validation before opening a shell', 'validation SSO avant d’ouvrir un shell') },
  { id: 'warpgate-cluster', from: svc('warpgate'), to: zone('proxmox'), type: 'admin',
    note: bi('Proxies SSH to nodes and guests', 'Relaye SSH vers les nœuds et les invités') },
  { id: 'caddy-fleett', from: svc('reverse-proxy'), to: svc('fleett'), type: 'admin',
    note: bi('fleett.home.cleeryy.cloud → 10.1.20.90:8090; own OIDC login',
      'fleett.home.cleeryy.cloud → 10.1.20.90:8090 ; connexion OIDC propre') },
  { id: 'caddy-wol', from: svc('reverse-proxy'), to: svc('wake-on-lan'), type: 'admin',
    note: bi('wol.home.cleeryy.cloud → Toulouse Pi through NetBird', 'wol.home.cleeryy.cloud → Pi Toulouse via NetBird') },
  { id: 'netbird-vps', from: svc('connectivity'), to: node('vps'), type: 'admin',
    note: bi('NetBird control plane on the VPS; peer routes 10.1.50.0/24, Caddy and DNS',
      'Plan de contrôle NetBird sur le VPS ; le pair route 10.1.50.0/24, Caddy et le DNS') },
  { id: 'netbird-cluster', from: svc('connectivity'), to: zone('proxmox'), type: 'admin',
    note: bi('Mesh paths into production hosts and pve1', 'Chemins du maillage vers les hôtes de production et pve1') },

  /* dns */
  { id: 'unbound-technitium', from: svc('firewall'), to: svc('dns'), type: 'dns',
    note: bi('Unbound :53 forwards internal.cleeryy.cloud to Technitium 10.1.50.53',
      'Unbound sur 53 renvoie internal.cleeryy.cloud vers Technitium 10.1.50.53') },
  { id: 'guests-unbound', from: zone('proxmox'), to: svc('firewall'), type: 'dns',
    note: bi('Guests resolve through OPNsense Unbound :53', 'Les invités résolvent via Unbound sur OPNsense, port 53') },
  { id: 'caddy-technitium', from: svc('reverse-proxy'), to: svc('dns'), type: 'dns',
    note: bi('Caddy resolves short upstream names through Technitium',
      'Caddy résout les noms courts des backends via Technitium') },

  /* monitoring */
  { id: 'prometheus-scrape', from: svc('monitoring'), to: zone('proxmox'), type: 'monitoring',
    note: bi('Prometheus scrapes pve-exporter 576, scraparr 577 and legacy Beszel 202',
      'Prometheus scrape pve-exporter 576, scraparr 577 et Beszel hérité 202') },
  { id: 'kuma-vps', from: node('vps'), to: zone('internet'), type: 'monitoring',
    note: bi('Uptime Kuma publishes status.cleeryy.cloud and probes public routes from the VPS',
      'Uptime Kuma publie status.cleeryy.cloud et sonde les routes publiques depuis le VPS') },

  /* backup */
  { id: 'pve1-pbs', from: node('pve1'), to: svc('pbs'), type: 'backup',
    note: bi('02:00 critical job (keep-last 7) and 04:00 general job (keep-last 3)',
      'Job critique de 02h00 (keep-last 7) et job général de 04h00 (keep-last 3)') },
  { id: 'pve3-pbs', from: node('pve3'), to: svc('pbs'), type: 'backup',
    note: bi('Same nightly jobs, target 10.1.50.78:8007', 'Mêmes jobs nocturnes, cible 10.1.50.78:8007') },
  { id: 'pbs-gdrive', from: svc('pbs'), to: zone('internet'), type: 'backup',
    note: bi('rclone crypt to Google Drive, daily 06:00 from CT 578 under flock',
      'rclone crypt vers Google Drive, chaque jour à 06h00 depuis le CT 578 sous flock') },
  { id: 'pbs-scarif', from: svc('pbs'), to: node('scarif'), type: 'backup',
    note: bi('Cold mirror through a reverse SSH tunnel opened by the Toulouse Pi, rsync daily 07:00 UTC',
      'Miroir froid via un tunnel SSH inverse ouvert par le Pi Toulouse, rsync chaque jour à 07h00 UTC') },
  { id: 'pve3-nas', from: node('pve3'), to: node('nas'), type: 'backup',
    note: bi('NFS nas mount for rootfs, ISOs and legacy vzdump; keep-all, no pruning',
      'Montage NFS nas pour rootfs, ISO et vzdump hérité ; keep-all, sans purge') },

  /* security */
  { id: 'internet-firewall-security', from: zone('internet'), to: svc('firewall'), type: 'security',
    note: bi('CrowdSec inbound bans and Suricata IDS on WAN', 'Bans entrants CrowdSec et IDS Suricata sur le WAN') },
  { id: 'firewall-proxmox-security', from: svc('firewall'), to: zone('proxmox'), type: 'security',
    note: bi('Suricata IDS on PRODUCTION and MANAGEMENT interfaces', 'IDS Suricata sur les interfaces PRODUCTION et MANAGEMENT') },
  { id: 'vps-crowdsec', from: node('vps'), to: zone('internet'), type: 'security',
    note: bi('CrowdSec and the nftables bouncer on the VPS', 'CrowdSec et le bouncer nftables sur le VPS') },
  // Partly verified: site.ts says CrowdSec runs on the firewall, Caddy and the
  // VPS; the wiki security page only records CrowdSec on OPNsense and a ban
  // naming the Caddy host, not the exact Caddy integration.
  { id: 'caddy-crowdsec', from: svc('reverse-proxy'), to: svc('firewall'), type: 'security',
    note: bi('CrowdSec on Caddy; exact wiring not detailed in the wiki', 'CrowdSec sur Caddy ; câblage exact non détaillé dans le wiki') },
  { id: 'proxmox-wazuh', from: zone('proxmox'), to: svc('wazuh'), type: 'security',
    note: bi('Wazuh agents on the nodes and core guests; 28 active in total', 'Agents Wazuh sur les nœuds et les invités cœur ; 28 actifs en tout') },
  { id: 'firewall-wazuh', from: svc('firewall'), to: svc('wazuh'), type: 'security',
    note: bi('OPNsense instances enrolled as Wazuh agents', 'Instances OPNsense inscrites comme agents Wazuh') },
  { id: 'vps-wazuh', from: node('vps'), to: svc('wazuh'), type: 'security',
    note: bi('Agent vps-a832be34 enrolled', 'Agent vps-a832be34 inscrit') },
  { id: 'pi-wazuh', from: node('pi'), to: svc('wazuh'), type: 'security',
    note: bi('Agent ubuntu (Toulouse) enrolled', 'Agent ubuntu (Toulouse) inscrit') },
]
