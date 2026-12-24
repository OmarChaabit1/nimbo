// Words of the course that open a source when touched, inside a lesson, a question or an
// oral answer. Each entry: the ways the word is written, then the titles of its sources,
// best first (French text before English video). The admin's own videos come before these.
import type { Res } from '../types';
import { UNITS } from './index';

export const TERMS: [string, string[]][] = [
  ['HTTPS', ['How HTTPS works, en bande dessinée', 'Comment fonctionne SSL/TLS ?']],
  ['HTTP', ['Généralités sur HTTP']],
  ['GET|POST|méthodes HTTP', ['Les méthodes HTTP']],
  ['codes de réponse|codes HTTP', ['Les codes de réponse HTTP']],
  ['DNS', ['Domain Name System', 'What is DNS?']],
  ['TCP', ['Transmission Control Protocol', 'TCP vs UDP']],
  ['UDP', ['TCP vs UDP', 'Différence entre TCP et UDP']],
  ['adresse IP|adresses IP|IP', ['What is an IP Address?']],
  ['port|ports', ['Network Ports Explained', 'Quelle différence entre un port et un socket ?']],
  ['socket|sockets', ['Quelle différence entre un port et un socket ?']],
  ['serveur|serveurs', ['What is a Server?']],
  ['DHCP', ['DHCP Explained']],
  ['NAT', ['NAT Explained', 'NAT, pont, privé hôte : quelle différence ?']],
  ['OSI', ['Le modèle OSI', 'The OSI Model']],
  ['localhost|127.0.0.1|0.0.0.0', ['0.0.0.0, 127.0.0.1 et localhost : quelle différence ?']],
  ['processus|thread|threads', ['Processus ou thread ?']],
  ['Linux', ['Initiez-vous à Linux', 'Linux in 100 Seconds']],
  ['terminal|ligne de commande', ['La ligne de commande pour débutants']],
  ['mainframe|mainframes', ['Le mainframe']],
  ['FaaS', ["Qu'est-ce que le FaaS ?"]],
  ['CaaS', ["Qu'est-ce que le CaaS ?"]],
  ['AWS Lambda|Lambda', ["Qu'est-ce qu'AWS Lambda ?"]],
  ['idempotence|idempotente', ['Idempotence']],
  ['DLQ|Dead Letter Queue|retry|retries', ['Lambda : appels asynchrones, retries et DLQ']],
  ['broker|brokers|événementielle', ["L'architecture orientée événements"]],
  ['multi-tenant|single-tenant', ['Concevoir une solution multi-tenant']],
  ['multi-cloud', ['Le multi-cloud']],
  ['hybride', ['Le cloud hybride']],
  ['edge computing|edge', ["Qu'est-ce que l'edge computing ?", 'Edge computing']],
  ['fog computing|fog', ['Fog computing']],
  ['OpenStack', ['Comprendre OpenStack', 'OpenStack']],
  ['répartiteur de charge|répartiteur', ["Qu'est-ce que l'équilibrage de charge ?", 'Répartition de charge']],
  ['auto-scaling|HPA', ['Kubernetes : l’auto-scaling des pods (HPA)']],
  ['disjoncteur', ['Le disjoncteur (Circuit Breaker)']],
  ['SLO|SLI', ['SLI, SLO et SLA expliqués par Google']],
  ['chaos engineering', ['Les principes du chaos engineering']],
  ['Zero Trust', ['NIST SP 800-207 : Zero Trust']],
  ['DGSSI|loi 05-20', ['DGSSI : la cybersécurité au Maroc (loi 05-20)']],
  ['Spark', ['Apache Spark']],
  ['Big Data', ['Big data']],
  ['RAG', ["Qu'est-ce que le RAG ?"]],
  ['MLOps', ["Qu'est-ce que le MLOps ?"]],
  ['Gateway API', ['Kubernetes : la Gateway API']],
  ['cloud computing', ['Cloud computing', 'Cloud Computing In 6 Minutes']],
  ['IaaS', ['IaaS, PaaS et SaaS', 'IaaS vs PaaS vs SaaS']],
  ['PaaS', ['IaaS, PaaS et SaaS', 'Plate-forme en tant que service']],
  ['SaaS', ['IaaS, PaaS et SaaS', 'Logiciel en tant que service']],
  ['NIST', ['NIST SP 800-145 : la définition officielle (PDF, 7 pages)']],
  ['cloud public|cloud privé|cloud hybride', ['Cloud public, privé, hybride']],
  ['élasticité', ["Qu'est-ce que le cloud computing ?"]],
  ['courtier', ['Architecture de référence (les acteurs, dont le courtier)']],
  ['hyperviseur|hyperviseurs', ['Hyperviseur', 'What is a Hypervisor?']],
  ['virtualisation', ['Virtualisation', "Qu'est-ce que la virtualisation ?"]],
  ['machine virtuelle|machines virtuelles|VM|VMs', ["Qu'est-ce que la virtualisation ?", 'Virtual Machines']],
  ['KVM', ["Qu'est-ce que KVM ?"]],
  ['VirtualBox', ['VirtualBox : les modes réseau', 'Documentation VirtualBox']],
  ['mode pont|bridge', ['NAT, pont, privé hôte : quelle différence ?', 'VirtualBox : les modes réseau']],
  ['conteneur|conteneurs', ["Qu'est-ce qu'un conteneur Linux ?", 'Virtual Machines vs Containers']],
  ['Dockerfile', ['Référence du Dockerfile', 'CMD ou ENTRYPOINT dans un Dockerfile']],
  ['image Docker|images Docker|Docker Hub|registre', ["Vue d'ensemble de Docker"]],
  ['Docker', ['Docker', 'Docker in 100 Seconds']],
  ['Kubernetes', ['Kubernetes', "Kubernetes : vue d'ensemble"]],
  ['Swarm', ['Swarm : les concepts clés']],
  ['orchestrateur|orchestration', ["Qu'est-ce que Kubernetes ?", 'Swarm : les concepts clés']],
  ['pod|pods', ['Les composants de Kubernetes']],
  ['réplica|réplicas', ['Swarm : les concepts clés']],
  ['responsabilité partagée', ['Responsabilité partagée dans le cloud', 'Le modèle de responsabilité partagée']],
  ['IAM', ['Gestion des identités et des accès', "Qu'est-ce que IAM ?"]],
  ['rôle IAM|identifiants temporaires|clés temporaires', ['Les rôles IAM']],
  ['moindre privilège', ['Les bonnes pratiques IAM']],
  ['SCP', ['Comment AWS évalue une politique']],
  ['Azure RBAC', ['Azure RBAC : le contrôle d’accès par rôle']],
  ['RBAC', ['Contrôle d’accès à base de rôles']],
  ['Entra ID', ['Microsoft Entra : la famille des identités']],
  ['PIM|PAM', ['PIM : des droits administrateur temporaires']],
  ['SSO', ['Authentification unique (SSO)']],
  ['RADIUS', ['RADIUS']],
  ['JWT', ['JSON Web Token (JWT)']],
  ['eduroam', ['eduroam']],
  ['SECaaS', ['Security as a service (SECaaS)']],
  ['IDS', ['Système de détection d’intrusion (IDS)', 'IDS & IPS Explained in 3 minutes']],
  ['IPS', ['Système de prévention d’intrusion (IPS)']],
  ['pot de miel', ['Honeypot, le pot de miel']],
  ['DMARC|SPF|DKIM', ['DMARC']],
  ['OWASP', ['OWASP Top 10, version 2025']],
  ['BOLA', ['OWASP : les 10 risques des API']],
  ['XSS', ['Cross-site scripting (XSS)']],
  ['CSRF', ['Cross-site request forgery (CSRF)']],
  ['NetworkPolicy', ['Les NetworkPolicies']],
  ['Falco', ['Falco : surveiller les conteneurs']],
  ['SLSA', ['SLSA : la chaîne d’approvisionnement']],
  ['évasion de VM', ['L’évasion de machine virtuelle']],
  ['CVE', ['CVE : le numéro des failles']],
  ['CVSS', ['CVSS : la gravité des failles']],
  ['EPSS', ['EPSS : la probabilité d’exploitation']],
  ['PCA', ['Plan de continuité d’activité (PCA)']],
  ['PRA', ['Plan de reprise d’activité (PRA)']],
  ['injection de prompt', ['OWASP : les 10 risques des LLM']],
  ['STRIDE', ['Le modèle STRIDE']],
  ['MITRE ATT&CK', ['MITRE ATT&CK : la matrice cloud']],
  ['DGSSI', ['DGSSI : les prestataires cloud qualifiés']],
  ['ML-KEM|post-quantique', ['Cryptographie post-quantique']],
  ['chiffrement homomorphe', ['Chiffrement homomorphe']],
  ['LDAP|LDAPS|OpenLDAP', ['LDAP', 'LDAP, en moins de 3 minutes !']],
  ['Active Directory', ['Active Directory', 'Active Directory ou Entra ID ?']],
  ['Kerberos', ['Kerberos']],
  ['SCIM|provisioning', ['SCIM', 'Le provisionnement automatique des comptes']],
  ['SAML 2.0|SAML', ['SAML', 'SAML vs OpenID Connect, Explained in Plain English']],
  ['OAuth 2.0|OAuth', ['OAuth']],
  ['OpenID Connect', ['OpenID Connect', 'Comment fonctionne OpenID Connect']],
  ['passkey|passkeys', ['NIST SP 800-63B-4 : mots de passe et MFA']],
  ['NACL|groupe de sécurité', ['Groupes de sécurité et NACL : la comparaison']],
  ['WAF', ['Web application firewall (WAF)', 'AWS WAF et Shield']],
  ['Shield Standard|Shield', ['AWS WAF et Shield']],
  ['DDoS', ['Attaque par déni de service']],
  ['gestionnaire de secrets|AWS Secrets Manager|Secrets Manager', ['AWS Secrets Manager']],
  ['CloudTrail', ['AWS CloudTrail : qui a fait quoi']],
  ['GuardDuty', ['Amazon GuardDuty']],
  ['Microsoft Sentinel|Sentinel', ['Microsoft Sentinel, un SIEM cloud']],
  ['SIEM', ['SIEM', 'SIEM, EDR, XDR, SOAR Explained in 7 Minutes']],
  ['EDR', ['EDR']],
  ['XDR|SOAR', ['SIEM, EDR, XDR, SOAR Explained in 7 Minutes']],
  ['CSPM|CWPP|CIEM', ['CSPM, CIEM, CWPP, CNAPP : qui fait quoi']],
  ['CNAPP', ['What is a CNAPP?', 'CSPM, CIEM, CWPP, CNAPP : qui fait quoi']],
  ['Security Hub', ['AWS Security Hub']],
  ['Defender for Cloud', ['Microsoft Defender for Cloud']],
  ['CIS Benchmarks', ['CIS Benchmarks : les listes de bons réglages']],
  ['authentification|autorisation', ['Authentification ou autorisation ?']],
  ['hachage', ['Hachage ou chiffrement ?', 'Hashing Algorithms and Security']],
  ['chiffrement de bout en bout|bout en bout|E2EE', ['Chiffrement de bout en bout', 'Les pratiques de chiffrement dans le cloud public']],
  ['chiffrement', ['Chiffrement', 'Hachage ou chiffrement ?', 'Public Key Cryptography']],
  ['KMS|chiffrement d’enveloppe', ['AWS KMS : gérer ses clés']],
  ['HSM', ['Hardware security module', 'AWS CloudHSM : un HSM dédié']],
  ['BYOK|HYOK', ['Les pratiques de chiffrement dans le cloud public']],
  ['PKI', ['Infrastructure à clés publiques']],
  ['certificat|certificats|certificat numérique', ['Certificat électronique', 'Comment fonctionne SSL/TLS ?']],
  ['ACM', ['AWS Certificate Manager (ACM)']],
  ['Private CA', ['AWS Private CA (ex ACM Private CA)']],
  ['SSE|CSE|SSE-S3|SSE-KMS|SSE-C|S3', ['Chiffrement dans Amazon S3']],
  ['EBS|chiffrement de disque', ['Chiffrement des volumes EBS']],
  ['TEE|TEEs|calcul confidentiel|SGX', ['Le calcul confidentiel sur Azure', 'Confidential Computing Explained', 'Confidential Computing Technology: Protecting Data in Use']],
  ['Nitro Enclaves', ['AWS Nitro Enclaves']],
  ['TLS mutuel', ['Docker Swarm : certificats et PKI']],
  ['certificat client|tlsverify', ['Protéger l’accès au démon Docker (TLS)']],
  ['pare-feu|firewall', ['Firewalls']],
  ['VPN', ['VPN']],
  ['SSL|TLS', ['Comment fonctionne SSL/TLS ?']],
  ['injection SQL|injections SQL', ['Injection SQL', 'Comment fonctionne une injection SQL ?']],
  ['RGPD', ['Le RGPD']],
  ['API REST|API|APIs|REST', ["Qu'est-ce qu'une API REST ?", 'RESTful APIs in 100 Seconds']],
  ['microservice|microservices', ['Les microservices', 'Microservices']],
  ['CI/CD', ["Qu'est-ce que le CI/CD ?", 'DevOps CI/CD Explained in 100 Seconds']],
  ['DevOps', ['What is DevOps?']],
  ['serverless', ["Qu'est-ce que le serverless ?"]],
  ['Terraform', ['Introduction à Terraform']],
  ['IaC|infrastructure en code', ["L'infrastructure en code"]],
  ['Git', ['Le livre Pro Git (en français)']],
  ['sans état|stateless', ['Sans état ou avec état ?']],
  ['stockage objet|stockage bloc', ['Stockage bloc, fichier ou objet']],
  ['zone de disponibilité|zones de disponibilité', ['Régions et zones de disponibilité']],
  ['théorème CAP|CAP', ['Le théorème CAP']],
  ['SQL', ['SQL Explained in 100 Seconds']],
  ['machine learning', ['Cours accéléré de machine learning']],
  ['SLA', ['Service-level agreement', 'Les SLA d’AWS']],
  ['scalabilité', ['Scalabilité horizontale ou verticale ?']],
  ['FinOps', ["Qu'est-ce que le FinOps ?"]],
  ['Prometheus', ['How Prometheus Monitoring works', 'Prometheus : vue d’ensemble']],
  ['SRE', ['Le livre SRE de Google (gratuit)']],
];

const LETTER = 'A-Za-zÀ-ÖØ-öø-ÿŒœ0-9_';
/** NAT, IaaS or GET must be written that way; "serveur" may start a sentence. */
const strict = (w: string) => /^[A-Z]+$|[A-Z].*[A-Z]/.test(w);
const same = (a: string, b: string) => (strict(a) ? a === b : a.toLowerCase() === b.toLowerCase());

/** The source a touched word opens, if there is one. */
export function sourceFor(word: string): Res | undefined {
  const entry = TERMS.find(([words]) => words.split('|').some((w) => same(w, word)));
  const names = (entry ? entry[0].split('|') : [word]).map((w) => w.toLowerCase());
  const all = UNITS.flatMap((u) => u.res);
  const mine = all.find((r) => r.words?.some((w) => names.includes(w.toLowerCase())));
  if (mine) return mine;
  for (const title of entry?.[1] ?? []) {
    const r = all.find((x) => x.t === title);
    if (r) return r;
  }
  return undefined;
}

/** Cuts a sentence into plain text and words to link. A word is linked once per `used` set. */
export function splitTerms(text: string, used: Set<string>): (string | { word: string })[] {
  const words = [...TERMS.flatMap(([w]) => w.split('|')), ...UNITS.flatMap((u) => u.res.flatMap((r) => r.words ?? []))];
  const alternatives = words
    .sort((a, b) => b.length - a.length) // "adresse IP" before "IP"
    .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('|');
  const find = new RegExp(`(^|[^${LETTER}])(${alternatives})(?![${LETTER}])`, 'gi');
  const out: (string | { word: string })[] = [];
  let from = 0;
  for (let m = find.exec(text); m; m = find.exec(text)) {
    const word = m[2];
    const key = word.toLowerCase().replace(/s$/, '');
    if (used.has(key) || !sourceFor(word)) continue;
    used.add(key);
    const at = m.index + m[1].length;
    out.push(text.slice(from, at), { word });
    from = at + word.length;
  }
  out.push(text.slice(from));
  return out;
}
