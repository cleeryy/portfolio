# SERVICES-MATRIX — la matrice des 47 services (v13)

Source : `/root/homelab/content/services/**` (relevé 08/11/2026). 47 pages, 7 groupes, 6+9+7+5+5+9+6 = 47.
Les phrases sont volontairement sans jargon. `exposé` = joignable depuis internet via un nom public (souvent derrière la connexion unique), pas « sans protection ».

## Groupes (ordre visiteur)

| id | label FR | label EN | description FR (1 ligne) |
| --- | --- | --- | --- |
| media | Médias, jeux & loisirs | Media, games & leisure | Ce qui se regarde, se joue et se collectionne. |
| files | Fichiers, documents & quotidien | Files, documents & daily life | Les outils de tous les jours. |
| dev | Développement & IA | Development & AI | Écrire, héberger du code, automatiser, discuter avec une IA. |
| access | Accès, identité & secrets | Access, identity & secrets | Une seule porte d'entrée : connexion unique, administration à distance, mots de passe. |
| ops | Supervision, sauvegarde & sécurité | Monitoring, backup & security | Voir ce qui tourne, être alerté, sauvegarder, repérer les anomalies. |
| net | Réseau, mail & infrastructure | Network, mail & infrastructure | La plomberie : routeur, noms de machines, portail web, tunnels, messagerie. |
| lab | Bac à sable & labo | Sandbox & lab | Les machines d'expérimentation, qui peuvent casser sans conséquence. |

## Les 8 services à nommer d'abord (hors matrice)

Immich (photos), Nextcloud (nuage personnel), Authentik (connexion unique), Warpgate (porte d'administration),
Wazuh (SIEM), Forgejo (forge de code), Proxmox Backup Server (sauvegardes), OpenWebUI (IA).

## Glossaire (si un terme doit être expliqué sur le site)

- **SIEM** : outil qui collecte les événements de toutes les machines pour repérer une attaque ou une anomalie.
- **SSO** : connexion unique ; un seul compte ouvre plusieurs applications.
- **VLAN** : réseau séparé logiquement sur le même matériel, pour isoler les usages.
- **PBS** : logiciel de sauvegarde dédié aux machines Proxmox, avec copies vérifiables hors site.
- **LXC** : conteneur léger qui isole un service comme une petite machine.
- **Reverse proxy** : portail qui reçoit les visites web et les transmet au bon service interne.
- **IDS** : détecteur d'intrusion qui surveille le trafic réseau.
- **Bastion** : point de passage unique et sécurisé pour se connecter aux machines internes.

## Matrice (47)

| id | nom affiché | groupe | phrase FR (≤ 90 car.) | exposé | statut |
| --- | --- | --- | --- | --- | --- |
| immich | Immich | media | Sauvegarde et affiche les photos de famille sur ses propres disques. | oui | actif |
| jellyfin | Jellyfin | media | Le cinéma maison : films et séries sur tous les écrans. | oui | actif |
| servarr | *arr stack | media | Cherche, télécharge et range automatiquement films et séries. | oui | actif |
| qbittorrent | qBittorrent | media | Télécharge via un tunnel chiffré qui masque la connexion. | oui | actif |
| gamevault | Gamevault | media | Bibliothèque de jeux vidéo, exclue des sauvegardes. | oui | actif |
| discopanel | DiscoPanel | media | Panneau web pour créer et gérer des serveurs de jeu. | oui | actif |
| nextcloud | Nextcloud | files | Le nuage personnel : fichiers, calendrier, contacts, documents. | oui | actif |
| affine | AFFiNE | files | Espace de travail partagé : notes, documents, tableaux blancs. | oui | actif |
| sure | Sure | files | Suit les comptes bancaires, le budget et l'épargne. | oui | actif |
| rustypaste | RustyPaste | files | Colle un texte ou un fichier et renvoie un lien à partager. | oui | actif |
| bentopdf | BentoPDF | files | Boîte à outils PDF dans le navigateur : fusionner, découper, compresser. | oui | actif |
| searxng | SearXNG | files | Moteur de recherche privé qui mélange plusieurs sources. | oui | actif |
| webapps | Webapps (ntfy) | files | Petites applications et notifications push. | oui | actif |
| dynacat | Dynacat | files | Page d'accueil avec un raccourci vers chaque service. | oui | actif |
| umami | Umami | files | Compte les visites des sites sans cookies, données gardées ici. | oui | actif |
| forgejo | Forgejo | dev | Forge privée : code source et tests automatiques. | oui | actif |
| postgresql | PostgreSQL | dev | Base de données de la forge. | non | actif |
| code | Code | dev | Poste de développement dans le navigateur, protégé par mot de passe. | oui | actif |
| fumadocs | Fumadocs | dev | Documentation technique du homelab, seulement de l'intérieur. | non | actif |
| supabase | Supabase | dev | Brique de création d'applis : base, comptes, fichiers. | oui | actif |
| n8n | n8n | dev | Automatisations qui relient les services entre eux. | oui | actif |
| openwebui | OpenWebUI | dev | Interface unique pour interroger plusieurs modèles d'IA. | oui | actif |
| authentik | Authentik | access | Connexion unique : un seul mot de passe pour tous les services protégés. | oui | actif |
| warpgate | Warpgate | access | Seule porte d'entrée pour administrer les machines à distance. | oui | actif |
| guacamole | Guacamole | access | Ouvre un bureau ou un terminal depuis le navigateur. | oui | actif |
| vaultwarden | Vaultwarden | access | Coffre-fort des mots de passe. | oui | actif |
| infisical | Infisical | access | Coffre des clés et secrets techniques des applications. | oui | actif |
| wazuh | Wazuh | ops | Détecte les comportements suspects sur les machines et garde l'historique. | oui | actif |
| pbs | Proxmox Backup Server | ops | Sauvegarde toutes les machines la nuit, avec copie chiffrée hors site. | non | actif |
| monitoring | Monitoring | ops | Graphiques de santé des machines et pages de statut. | oui | actif |
| checkmk | Checkmk | ops | Alertes quand un serveur ne répond plus. | oui | arrêté |
| atlas-live | Atlas live | ops | Carte interactive du cluster. | oui | arrêté |
| stalwart | Stalwart | net | Serveur de messagerie : envoie, reçoit et consulte les e-mails. | oui | actif |
| synapse | Synapse (Matrix) | net | Messagerie chiffrée du foyer, hébergée localement. | oui | actif |
| reverse-proxy | Reverse proxy | net | Portail unique qui dirige chaque visite web vers le bon service. | oui | actif |
| dns | DNS | net | Annuaire des noms de machines. | non | actif |
| firewall | OPNsense | net | Routeur et pare-feu : sépare les réseaux et filtre le trafic. | non | actif |
| connectivity | Connectivity | net | Tunnels privés pour administrer à distance. | oui | actif |
| cloudflared | Cloudflared | net | Tunnels sortants qui publient sans ouvrir de port sur la box. | non | actif |
| nginx-proxy | Nginx Proxy | net | Ancien portail web encore allumé, en attente de retrait. | oui | actif |
| wake-on-lan | Wake-on-LAN | net | Réveille l'ordinateur à distance. | oui | actif |
| fleett | fleett | lab | Console de gestion d'une flotte d'agents d'IA. | non | actif |
| hermes-agent | Hermes Agent | lab | Bac à sable pour tester des automatisations par agent. | non | actif |
| mint | Mint | lab | Bureau Linux complet pour les tâches qui demandent une souris. | non | actif |
| taoxd | TaoXD | lab | Machine virtuelle arrêtée, rôle non documenté. | non | arrêté |
| test-systems | Test systems | lab | Inventaire des machines d'expérimentation. | non | actif |
| alpine-docker | Alpine Docker | lab | Machine Docker de réserve pour tester de petits conteneurs. | non | actif |

Notes :
- Deux services sont arrêtés (`checkmk`, `atlas-live` depuis le 30/10/2026) et `taoxd` est une VM arrêtée non documentée.
- `exposé` = un nom public existe ; presque tout est derrière Authentik.
- 45 des 47 pages décrivent un hôte sur site ; les 2 autres tournent hors site (VPS et Pi de Toulouse).
