import type { PathNode, Unit } from '../types';
import { u1, u2, u3 } from './basics';
import { u4, u5, u6 } from './infra';
import { u7, u8, u9, u10 } from './dev';

export const UNITS: Unit[] = [u1, u2, u3, u4, u5, u6, u7, u8, u9, u10];

// Unit 10 has no oral of its own: its "Oral blanc" mixes every unit.
export const ALL_ORAL = UNITS.flatMap((u) => u.oral.map((o, i) => ({ ...o, unit: u.n, key: `u${u.n}:${i}` })));

export const PATH: PathNode[] = UNITS.flatMap((u) => {
  const nodes: PathNode[] = u.lessons.map((l, i) => ({ id: `${u.id}-l${i}`, unit: u.n, kind: 'lesson' as const, lesson: i, label: l.title }));
  nodes.push(
    u.n === 10
      ? { id: `${u.id}-oral`, unit: u.n, kind: 'review', label: 'Oral blanc : 10 questions au hasard' }
      : { id: `${u.id}-oral`, unit: u.n, kind: 'oral', label: 'L’oral du prof' },
  );
  return nodes;
});

export const unitOf = (n: number) => UNITS[n - 1];

export type Term = { fr: string; en: string; d: string; u: number };

export const GLOSSARY: Term[] = [
  { fr: 'Adresse IP', en: 'IP address', d: "L'adresse d'une machine sur un réseau (ex. 192.168.1.10).", u: 1 },
  { fr: 'Port', en: 'Port', d: 'Numéro qui désigne un programme sur une machine : 22 SSH, 80 HTTP, 443 HTTPS.', u: 1 },
  { fr: 'DNS', en: 'Domain Name System', d: 'Traduit un nom de domaine en adresse IP.', u: 1 },
  { fr: 'TCP', en: 'Transmission Control Protocol', d: 'Transport fiable avec connexion, dans l’ordre. Utilisé par HTTP et SSH.', u: 1 },
  { fr: 'UDP', en: 'User Datagram Protocol', d: 'Transport rapide, sans connexion ni garantie. Utilisé par le DNS et le streaming.', u: 1 },
  { fr: 'HTTP / HTTPS', en: 'HyperText Transfer Protocol (Secure)', d: 'Le protocole du web ; HTTPS = chiffré par TLS.', u: 1 },
  { fr: 'Processus', en: 'Process', d: "Un programme en cours d'exécution, avec sa mémoire et son PID.", u: 1 },
  { fr: 'Client / serveur', en: 'Client-server', d: 'Le client demande, le serveur répond.', u: 1 },
  { fr: 'DHCP', en: 'Dynamic Host Configuration Protocol', d: 'Attribue automatiquement une adresse IP aux machines.', u: 1 },
  { fr: 'Cloud computing', en: 'Cloud computing', d: "Ressources informatiques fournies à la demande via le réseau, payées à l'usage.", u: 2 },
  { fr: 'NIST', en: 'National Institute of Standards and Technology', d: 'L’institut américain qui a écrit la définition de référence : 5 caractéristiques, 3 services, 4 déploiements.', u: 2 },
  { fr: 'Élasticité', en: 'Elasticity', d: 'Ajouter ou retirer des ressources rapidement selon la charge.', u: 2 },
  { fr: 'Mutualisation', en: 'Resource pooling', d: 'Les mêmes ressources physiques sont partagées entre plusieurs clients.', u: 2 },
  { fr: 'Multi-locataire', en: 'Multi-tenancy', d: 'Plusieurs clients isolés sur la même infrastructure.', u: 2 },
  { fr: 'IaaS', en: 'Infrastructure as a Service', d: 'On loue des VMs, du réseau, du stockage (ex. AWS EC2).', u: 2 },
  { fr: 'PaaS', en: 'Platform as a Service', d: 'On apporte son code, la plateforme gère le reste (ex. Heroku).', u: 2 },
  { fr: 'SaaS', en: 'Software as a Service', d: 'On utilise un logiciel fini par abonnement (ex. Gmail).', u: 2 },
  { fr: 'Cloud hybride', en: 'Hybrid cloud', d: 'Combinaison de cloud privé et public.', u: 2 },
  { fr: 'Courtier cloud', en: 'Cloud broker', d: 'Intermédiaire qui choisit et combine les services de plusieurs fournisseurs.', u: 2 },
  { fr: 'Front-end', en: 'Front-end', d: "La partie que l'utilisateur voit et manipule.", u: 3 },
  { fr: 'Back-end', en: 'Back-end', d: 'La partie serveur : traitement, données, sécurité.', u: 3 },
  { fr: 'Runtime', en: 'Runtime', d: "L'environnement qui exécute les applications (ex. Docker).", u: 3 },
  { fr: 'Virtualisation', en: 'Virtualization', d: 'Faire tourner plusieurs machines virtuelles sur une machine physique.', u: 4 },
  { fr: 'Hyperviseur', en: 'Hypervisor', d: 'Le logiciel qui crée et gère les VMs. Type 1 : sur le matériel ; type 2 : sur un OS.', u: 4 },
  { fr: 'Machine virtuelle', en: 'Virtual machine (VM)', d: 'Un ordinateur simulé avec son propre OS.', u: 4 },
  { fr: 'Hôte / invité', en: 'Host / guest', d: "La machine physique (hôte) et la VM qu'elle fait tourner (invité).", u: 4 },
  { fr: 'Mode pont', en: 'Bridged networking', d: 'La VM reçoit sa propre IP sur le réseau local.', u: 4 },
  { fr: 'NAT', en: 'Network Address Translation', d: "Plusieurs machines sortent sur Internet derrière une seule adresse ; la VM est cachée derrière l'hôte.", u: 4 },
  { fr: 'Conteneur', en: 'Container', d: "Une application isolée avec ses dépendances, qui partage le noyau de l'hôte.", u: 5 },
  { fr: 'Image', en: 'Image', d: 'Le modèle en lecture seule à partir duquel on lance des conteneurs.', u: 5 },
  { fr: 'Dockerfile', en: 'Dockerfile', d: 'La recette qui construit une image.', u: 5 },
  { fr: 'Registre', en: 'Registry', d: "L'endroit où l'on partage les images (ex. Docker Hub).", u: 5 },
  { fr: 'Volume', en: 'Volume', d: 'Un espace de données qui survit à la suppression du conteneur.', u: 5 },
  { fr: 'Orchestrateur', en: 'Orchestrator', d: 'Gère automatiquement les conteneurs sur plusieurs machines (Swarm, Kubernetes).', u: 5 },
  { fr: 'Réplica', en: 'Replica', d: "Une copie identique d'un conteneur, pour la charge et la tolérance aux pannes.", u: 5 },
  { fr: 'Pod', en: 'Pod', d: "La plus petite unité de Kubernetes : un ou plusieurs conteneurs ensemble.", u: 5 },
  { fr: 'Responsabilité partagée', en: 'Shared responsibility model', d: 'Le fournisseur sécurise le cloud, le client sécurise ce qu’il y met.', u: 6 },
  { fr: 'Authentification', en: 'Authentication', d: 'Prouver qui on est.', u: 6 },
  { fr: 'Autorisation', en: 'Authorization', d: 'Ce qu’on a le droit de faire.', u: 6 },
  { fr: 'IAM', en: 'Identity and Access Management', d: 'Gestion des identités, rôles et permissions.', u: 6 },
  { fr: 'MFA', en: 'Multi-factor authentication', d: 'Au moins deux preuves de nature différente.', u: 6 },
  { fr: 'Hachage', en: 'Hashing', d: 'Empreinte irréversible d’une donnée (pour les mots de passe).', u: 6 },
  { fr: 'Chiffrement', en: 'Encryption', d: 'Rendre une donnée illisible sans la clé ; réversible avec la clé.', u: 6 },
  { fr: 'Données au repos', en: 'Data at rest', d: 'Données stockées (disque, base, sauvegarde) : on les protège par le chiffrement de disque ou de fichiers.', u: 6 },
  { fr: 'Données en transit', en: 'Data in transit', d: 'Données qui voyagent sur un réseau : protégées par TLS, VPN ou SSH.', u: 6 },
  { fr: 'Données en usage', en: 'Data in use', d: 'Données traitées par le CPU et la RAM, donc en clair : protégées par le calcul confidentiel.', u: 6 },
  { fr: 'Chiffrement de disque', en: 'Full-disk encryption', d: 'Chiffre un volume entier au niveau bloc (AWS EBS, BitLocker, LUKS).', u: 6 },
  { fr: 'CSE', en: 'Client-side encryption', d: 'Le client chiffre avant l’envoi, avec sa propre clé ; le fournisseur ne lit rien.', u: 6 },
  { fr: 'SSE', en: 'Server-side encryption', d: 'Le fournisseur chiffre à la réception (S3 : SSE-S3, SSE-KMS, SSE-C).', u: 6 },
  { fr: 'Chiffrement de bout en bout', en: 'End-to-end encryption', d: 'Seules les deux extrémités ont les clés ; le cloud ne voit que du chiffré.', u: 6 },
  { fr: 'KMS', en: 'Key Management Service', d: 'Service qui crée, stocke, fait tourner et audite les clés (AWS KMS).', u: 6 },
  { fr: 'Chiffrement d’enveloppe', en: 'Envelope encryption', d: 'Une clé de données chiffre les données ; une clé maîtresse chiffre la clé de données.', u: 6 },
  { fr: 'HSM', en: 'Hardware Security Module', d: 'Boîtier matériel inviolable qui garde les clés sans les laisser sortir.', u: 6 },
  { fr: 'BYOK', en: 'Bring Your Own Key', d: 'Le client génère sa clé et l’importe chez le fournisseur.', u: 6 },
  { fr: 'HYOK', en: 'Hold Your Own Key', d: 'La clé ne quitte jamais le contrôle du client.', u: 6 },
  { fr: 'Certificat numérique', en: 'Digital certificate', d: 'Preuve d’identité : lie une identité à une clé publique, signée par une autorité de certification.', u: 6 },
  { fr: 'PKI', en: 'Public Key Infrastructure', d: 'Infrastructure à clés publiques : émet, renouvelle et révoque les certificats.', u: 6 },
  { fr: 'ACM', en: 'AWS Certificate Manager', d: 'Crée et renouvelle automatiquement les certificats TLS sur AWS. AWS Private CA : autorité de certification privée.', u: 6 },
  { fr: 'TLS', en: 'Transport Layer Security', d: 'Protocole qui chiffre les échanges (HTTPS) après vérification du certificat du serveur.', u: 6 },
  { fr: 'Calcul confidentiel', en: 'Confidential computing', d: 'Protéger les données pendant leur traitement grâce à un TEE.', u: 6 },
  { fr: 'TEE', en: 'Trusted Execution Environment', d: 'Zone isolée et chiffrée du processeur : Intel SGX, AMD SEV-SNP, ARM TrustZone, AWS Nitro Enclaves.', u: 6 },
  { fr: 'API', en: 'Application Programming Interface', d: 'Le contrat qui permet à un programme d’en utiliser un autre.', u: 7 },
  { fr: 'REST', en: 'Representational State Transfer', d: 'Style d’API : ressources, URL, verbes HTTP, sans état.', u: 7 },
  { fr: 'Microservices', en: 'Microservices', d: 'Une application découpée en petits services indépendants.', u: 7 },
  { fr: 'CI/CD', en: 'Continuous Integration / Delivery', d: 'Construire, tester et livrer automatiquement chaque changement.', u: 7 },
  { fr: 'IaC', en: 'Infrastructure as Code', d: "Décrire l'infrastructure dans des fichiers versionnés (ex. Terraform).", u: 7 },
  { fr: 'Serverless', en: 'Serverless / FaaS', d: "Des fonctions déclenchées par des événements, sans serveur à gérer.", u: 7 },
  { fr: 'Stockage objet', en: 'Object storage', d: 'Fichiers et métadonnées dans des buckets accessibles par HTTP (ex. S3).', u: 8 },
  { fr: 'Zone de disponibilité', en: 'Availability zone', d: "Un datacenter isolé à l'intérieur d'une région.", u: 8 },
  { fr: 'Théorème CAP', en: 'CAP theorem', d: 'Cohérence, disponibilité, tolérance au partitionnement : pas les trois à la fois.', u: 8 },
  { fr: 'SLA', en: 'Service Level Agreement', d: "L'engagement contractuel de disponibilité.", u: 9 },
  { fr: 'Scalabilité horizontale', en: 'Horizontal scaling', d: 'Ajouter des machines.', u: 9 },
  { fr: 'Scalabilité verticale', en: 'Vertical scaling', d: 'Agrandir une machine.', u: 9 },
  { fr: 'SPOF', en: 'Single point of failure', d: 'Un élément dont la panne arrête tout.', u: 9 },
  { fr: 'RTO / RPO', en: 'Recovery Time / Point Objective', d: 'Temps de reprise visé et perte de données acceptable.', u: 9 },
  { fr: 'CapEx / OpEx', en: 'Capital / operational expenditure', d: "Investir dans du matériel ou payer à l'usage.", u: 9 },
  { fr: 'Verrouillage fournisseur', en: 'Vendor lock-in', d: "La difficulté à quitter un fournisseur dont on utilise les services propres.", u: 9 },
];
