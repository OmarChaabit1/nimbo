// The path, in the order of the course: 9 chapters, plus what goes further ("bonus").
//
// Saved progress is keyed by lesson ids ("u2-l1") and oral keys ("u9:0"), and the admin's
// videos by unit ids. Lessons may move from one unit to another, their ids never change.
import type { Lesson, Oral, Unit } from '../types';
import { u1, u2, u3 } from './basics';
import { containers, history, kubernetes, orchestration, virtualisation } from './course-a';
import { caas, choosing, faas, faasLimits, faasReliability, iaas, paas, saas } from './course-b';
import { adoption, attacks, cases, deployment, edge, fog, governance, money } from './course-c';
import { bigdata, catalog, finalMix, future, genai, market, nuances, pricing, resilience, scaling } from './course-d';
import { access, automation, detection, directory, iam, netsec, plan, posture, secrets } from './course-e';
import { ai, apps, control, incident, intrusion, k8s, lifecycle, models, quantum, review, risk, secaas, tenants, vendor, vulns } from './course-f';
import { u10, u7, u8, u9 } from './dev';
import { u4, u5, u6 } from './infra';
import { res } from './resources';

const lesson = (u: Unit, i: number, ref?: string): Lesson => ({ id: `${u.id}-l${i}`, ...(ref ? { ref } : null), ...u.lessons[i] });
const oral = (u: Unit, ...at: number[]): Oral[] => at.map((i) => ({ key: `${u.id}:${i}`, ...u.oral[i] }));
const ask = (key: string, q: string, a: string, keys: string[]): Oral => ({ key, q, a, keys });
/** A question put to the class during the course. */
const asked = (key: string, q: string, a: string, keys: string[]): Oral => ({ key, q, a, keys, asked: true });

const units: Omit<Unit, 'n'>[] = [
  { ...u1, ch: 'Avant de commencer', oral: oral(u1, 0, 1, 2, 3, 4) },
  {
    ...u2,
    ch: 'Chapitre 1',
    title: 'Histoire et définition du cloud',
    tag: 'Du mainframe au « 5-3-4 » du NIST',
    lessons: [history, lesson(u2, 0, 'Cours P1, p. 21 à 35')],
    oral: [
      ...oral(u2, 0, 1),
      ask('u2:5', 'Retracez l’évolution qui a mené au cloud.', 'Quatre époques. 1960-1980 : le mainframe, une machine centrale et des terminaux passifs. 1980-2000 : le client-serveur, chaque entreprise achète et entretient ses serveurs. 2000-2010 : Internet et la virtualisation permettent le cloud public, avec AWS en 2006, Google App Engine en 2008 et Azure en 2010. Depuis : hybride, multi-cloud et cloud natif. Le fil conducteur est le passage du matériel au service. L’idée est ancienne : John McCarthy l’imaginait dès 1961.', ['4 époques', 'une limite par époque', '2006, 2008, 2010', 'du matériel au service']),
      ask('u2:6', 'Quelle différence entre virtualisation et cloud ?', 'La virtualisation est une technologie : elle découpe une machine physique en plusieurs machines virtuelles. Le cloud est un modèle de service : il utilise souvent la virtualisation, et y ajoute le libre-service, l’accès par le réseau, l’élasticité et la facturation à l’usage. On peut donc virtualiser sans faire de cloud, par exemple avec trois VMs dans une salle serveur.', ['technologie', 'modèle de service', '5 caractéristiques', 'un exemple']),
      ...oral(u2, 4),
    ],
  },
  {
    ...u4,
    ch: 'Chapitre 2',
    lessons: [lesson(u4, 0, 'Cours P1, p. 36 à 44'), virtualisation, lesson(u4, 1)],
    oral: [
      ...oral(u4, 0, 1, 2, 3),
      ask('u4:4', 'Citez les avantages et les limites de la virtualisation.', 'Avantages : meilleure utilisation du matériel, coûts réduits, création rapide de VMs, isolation, sauvegarde et migration faciles. Limites : une légère perte de performance, des licences, et surtout un serveur physique qui tombe emporte toutes ses VMs. On répond à cette limite avec plusieurs hôtes et une bascule automatique.', ['5 avantages', 'perte de performance', 'panne de l’hôte', 'une solution']),
      ask('u4:5', 'KVM est-il un hyperviseur de type 1 ou de type 2 ?', 'On le classe en général en type 1. KVM est un module du noyau Linux : quand il est chargé, le noyau devient lui-même l’hyperviseur et accède directement au matériel. Certains le discutent, car un Linux complet est présent sur la machine. L’essentiel est de justifier : en type 2, l’hyperviseur est une application posée sur un système hôte, comme VirtualBox.', ['module du noyau', 'type 1', 'justification', 'comparer à VirtualBox']),
    ],
  },
  {
    ...u5,
    ch: 'Chapitre 2',
    title: 'Conteneurs et orchestration',
    tag: 'Docker, Swarm, Kubernetes',
    lessons: [containers, lesson(u5, 0, 'Cours P2, p. 10 à 14'), orchestration, lesson(u5, 1, 'Cours P2, p. 33 à 35'), kubernetes],
    oral: [
      ...oral(u5, 0, 1, 2, 3),
      ask('u5:4', 'Quelles sont les limites des conteneurs ?', 'Cinq. L’isolation est plus faible qu’avec une VM, car le noyau est partagé. Le conteneur dépend du noyau de l’hôte. La gestion à grande échelle est difficile sans orchestrateur. Les performances varient quand les conteneurs se disputent les ressources. Enfin, un conteneur est éphémère : ses données disparaissent sans volume.', ['isolation', 'noyau de l’hôte', 'échelle', 'performances', 'persistance']),
      ask('u5:5', 'Pourquoi Docker a-t-il besoin de WSL 2 sous Windows ?', 'Un conteneur utilise le noyau de son hôte. Un conteneur Linux a donc besoin d’un noyau Linux, que Windows n’a pas. WSL 2 fournit un vrai noyau Linux dans une machine virtuelle légère, et Docker Desktop y lance les conteneurs. Sur macOS, Docker utilise aussi une petite VM Linux.', ['noyau partagé', 'noyau Linux', 'VM légère', 'macOS aussi']),
      ask('u5:6', 'Citez les missions d’un orchestrateur.', 'Planifier : choisir le nœud de chaque conteneur. Surveiller : vérifier la santé et redémarrer ce qui plante. Mettre à l’échelle selon la charge. Gérer le réseau et le stockage. Mettre à jour progressivement, sans coupure. Le tout repose sur un état voulu : on décrit ce qu’on veut, et l’outil corrige l’écart.', ['planifier', 'surveiller', 'mettre à l’échelle', 'réseau et stockage', 'rolling update']),
      ask('u5:7', 'Un pod est supprimé par erreur. Que se passe-t-il ?', 'S’il appartient à un Deployment, Kubernetes compare l’état réel, par exemple 2 pods, à l’état voulu, 3 pods, et en recrée un. Le nouveau pod a une autre adresse IP, mais les clients ne le voient pas : ils passent par un Service, dont l’adresse reste stable. Un pod créé seul, sans Deployment, ne revient pas.', ['état voulu', 'recréation', 'nouvelle IP', 'rôle du Service']),
    ],
  },
  { ...u3, ch: 'Chapitre 2', lessons: [lesson(u3, 0), lesson(u3, 1)], oral: oral(u3, 0, 1, 2, 3) },
  {
    id: 'c3',
    ch: 'Chapitre 3',
    title: 'IaaS, PaaS et SaaS',
    tag: 'Qui gère quoi, couche par couche',
    art: 'stack',
    res: res.c3,
    lessons: [lesson(u2, 1, 'Cours P3, p. 2 à 4'), iaas, paas, saas],
    oral: [
      ...oral(u2, 2),
      ask('c3:0', 'Une université veut une plateforme e-learning en IaaS. Qui fait quoi ?', 'Le fournisseur gère le matériel, le réseau, le stockage et la virtualisation. L’université crée ses VMs, installe Linux, Apache, PHP et MySQL, met à jour les systèmes, crée les comptes, configure le pare-feu et sauvegarde ses données. Elle ajoute des ressources pendant les examens et les libère ensuite. Avec un PaaS, elle n’aurait géré que l’application et les données.', ['partie du fournisseur', 'OS et mises à jour', 'élasticité aux examens', 'comparer au PaaS']),
      ask('c3:1', 'Multi-tenant ou single-tenant : quelle différence ?', 'En multi-tenant, une seule instance du logiciel sert tous les clients et leurs données sont isolées logiquement. C’est moins cher et mis à jour une seule fois. En single-tenant, chaque client a sa propre instance : plus cher, mais plus isolé et plus personnalisable, ce qui convient à une banque. L’isolation logique peut se faire par une colonne, un schéma ou une base par client.', ['une instance ou plusieurs', 'coût', 'isolation', 'un cas d’usage']),
      ask('c3:2', 'Quels sont les avantages et les limites du PaaS ?', 'Avantages : le développeur se concentre sur son code, le déploiement prend quelques minutes, la montée en charge est automatique et le CI/CD souvent intégré. Limites : moins de contrôle, des versions imposées, un verrouillage fournisseur et une facture qui varie. On limite le verrouillage avec des conteneurs et une base standard comme PostgreSQL.', ['productivité', 'scalabilité', 'moins de contrôle', 'verrouillage']),
      ask('c3:3', 'Que reste-t-il à la charge du client en SaaS ?', 'Le fournisseur gère le logiciel, l’infrastructure, les mises à jour et souvent les sauvegardes. Le client garde ses utilisateurs, leurs droits, la MFA, le respect des règles d’usage et la qualité de ses données. Il doit aussi vérifier la réversibilité : comment récupérer ses données s’il part.', ['comptes et accès', 'données', 'règles d’usage', 'réversibilité']),
    ],
  },
  {
    id: 'c3b',
    ch: 'Chapitre 3',
    title: 'FaaS et CaaS',
    tag: 'Fonctions, événements et conteneurs gérés',
    art: 'bolt',
    res: res.c3b,
    lessons: [faas, faasReliability, faasLimits, caas, choosing],
    oral: [
      asked('c3b:0', '1 000 étudiants déposent leur rapport au même moment. Faut-il préparer 1 000 serveurs ?', 'Non. Avec le FaaS, chaque dépôt est un événement et la plateforme crée autant d’exécutions parallèles que nécessaire, puis les retire. On ne prépare rien et on ne paie que le temps d’exécution. À surveiller : le quota d’exécutions simultanées et la base de données, qui peut saturer. Une file de messages lisse alors le pic.', ['non', 'scalabilité automatique', 'paiement à l’exécution', 'quota ou file']),
      asked('c3b:1', 'Le service de notification est indisponible. Le dépôt des rapports doit-il s’arrêter ?', 'Non. Dans une architecture événementielle, le service de dépôt publie un événement et ne connaît pas ceux qui le consomment. L’événement attend dans le broker. Quand la notification revient, elle le traite. C’est le découplage : une panne reste locale.', ['non', 'découplage', 'rôle du broker', 'traitement plus tard']),
      asked('c3b:2', '500 utilisateurs demandent un rapport PDF en même temps. Chacun doit-il attendre la fin de tous les traitements ?', 'Non, on choisit l’asynchrone. On répond tout de suite que la demande est reçue, on place chaque demande dans une file et des fonctions les traitent en parallèle, en arrière-plan. L’utilisateur est prévenu quand son PDF est prêt. Le synchrone ne se justifie que si le résultat est nécessaire pour continuer.', ['asynchrone', 'réponse immédiate', 'file et parallélisme', 'notification']),
      asked('c3b:3', 'Le même événement de dépôt est reçu deux fois. Quel mécanisme évite deux enregistrements ?', 'L’idempotence. Chaque événement porte un identifiant unique. La fonction vérifie si cet identifiant a déjà été traité ; si oui, elle ne refait rien. C’est nécessaire parce que les retries et la plupart des brokers garantissent une livraison au moins une fois, donc des doublons sont possibles.', ['idempotence', 'identifiant unique', 'vérifier avant d’agir', 'au moins une fois']),
      asked('c3b:4', 'Trois fonctions vérifient, enregistrent et notifient. Ont-elles besoin d’accéder à toutes les ressources ?', 'Non. On applique le moindre privilège : la première lit seulement le fichier déposé, la deuxième écrit seulement dans la base des dépôts, la troisième envoie seulement des emails. Chaque fonction a son propre rôle IAM. Si l’une est compromise, les dégâts restent limités.', ['moindre privilège', 'un rôle par fonction', 'exemples de droits', 'dégâts limités']),
      asked('c3b:5', 'Une fonction qui vérifie des PDF a un accès complet à toutes les bases. Est-ce une bonne pratique ?', 'Non. Elle n’a besoin que de lire le fichier. Un PDF piégé ou une bibliothèque vulnérable donnerait à l’attaquant l’accès à toutes les données de l’université. Il faut réduire le rôle à la lecture du dossier des dépôts, garder les secrets dans un gestionnaire et surveiller les journaux.', ['non', 'moindre privilège', 'conséquence d’une faille', 'correction proposée']),
      asked('c3b:6', 'Il faut déployer dix conteneurs identiques. Faut-il créer dix images ?', 'Non, une seule image. L’image est un modèle immuable et chaque conteneur en est une exécution. On la publie une fois dans un registre, puis l’orchestrateur lance dix réplicas. Pour une nouvelle version, on construit une image v2 et on remplace les conteneurs progressivement.', ['une seule image', 'modèle immuable', 'registre', 'réplicas']),
      ask('c3b:7', 'Qu’est-ce que le FaaS ? Décrivez le cycle de vie d’une fonction.', 'Un modèle serverless où l’on écrit des fonctions déclenchées par des événements, sans gérer de serveur, avec une facturation au temps d’exécution. Le cycle : un événement se produit, la plateforme le détecte, prépare l’environnement, exécute la fonction, retourne le résultat, puis réutilise ou arrête l’environnement. Limites : durée limitée, démarrage à froid, pas d’état conservé.', ['événement', 'cycle en 6 étapes', 'paiement à l’usage', 'limites']),
      ask('c3b:8', 'Expliquez retry, timeout, Dead Letter Queue et idempotence.', 'Le retry relance un traitement après une erreur temporaire, en espaçant les essais. Le timeout arrête une exécution trop longue. La Dead Letter Queue garde les événements qui échouent après toutes les tentatives, pour les analyser. L’idempotence garantit que traiter deux fois le même événement a le même effet qu’une fois. Ensemble, ils rendent un système asynchrone fiable.', ['les 4 définitions', 'un problème pour chacun', 'espacer les essais', 'doublons']),
      ask('c3b:9', 'FaaS ou CaaS : comment choisir ?', 'Le FaaS pour des tâches courtes, événementielles, sans état et au trafic irrégulier : on paie à l’exécution et tout est géré. Le CaaS pour des applications complètes, des microservices, des traitements longs ou avec état : on paie les ressources allouées et on gère images et orchestration. La frontière s’efface avec des services comme Cloud Run, qui fait tourner des conteneurs facturés à l’usage.', ['durée', 'état', 'facturation', 'complexité', 'nuance']),
      ask('c3b:10', 'Qu’est-ce qu’un cold start et comment le réduire ?', 'C’est le délai quand la plateforme doit créer un nouvel environnement : après une période d’inactivité ou pendant une montée en charge. On le réduit avec un paquet plus léger, un langage qui démarre vite, des environnements gardés prêts ou restaurés depuis un instantané. Garder des environnements prêts a un coût : c’est un arbitrage.', ['définition', 'quand il arrive', 'deux solutions', 'coût']),
    ],
  },
  {
    id: 'c4',
    ch: 'Chapitre 4',
    title: 'Déploiement, Edge et Fog',
    tag: 'Où tourne le cloud, et pour qui',
    art: 'edge',
    res: res.c4,
    lessons: [deployment, edge, fog],
    oral: [
      { key: 'u2:3', q: 'Quels sont les modèles de déploiement ?', a: 'Dans le cours : public, ouvert à tous, comme AWS ; privé, réservé à une organisation ; hybride, privé et public reliés ; multi-cloud, plusieurs fournisseurs publics. Le NIST, lui, cite public, privé, hybride et communautaire, un cloud partagé par des organisations aux besoins communs, comme des universités. Le multi-cloud est plutôt une stratégie d’utilisation.', keys: ['les 4 du cours', 'un exemple chacun', 'la liste du NIST'] },
      ask('c4:0', 'Quelle différence entre cloud hybride et multi-cloud ?', 'L’hybride relie un cloud privé et un cloud public : les données sensibles restent en privé et les pics partent dans le public. Le multi-cloud utilise plusieurs clouds publics pour éviter de dépendre d’un seul et prendre le meilleur de chacun. Une entreprise peut faire les deux. Dans les deux cas, la gestion devient plus complexe.', ['privé + public', 'public + public', 'raison de chacun', 'complexité']),
      ask('c4:1', 'Comparez Edge, Fog et Cloud.', 'L’edge traite la donnée dans l’appareil ou juste à côté : latence très faible, peu de puissance, vue d’un seul appareil. Le fog est une couche du réseau local qui coordonne plusieurs appareils d’une zone. Le cloud est distant et très puissant : historique, analyse globale, entraînement des modèles. Exemple : la caméra détecte un accident, le nœud du quartier change les feux, le cloud améliore le modèle.', ['où', 'latence', 'puissance', 'rôle', 'un exemple commun']),
      ask('c4:2', 'Pourquoi ne pas tout envoyer dans le cloud ?', 'Quatre raisons. La latence : à 120 km/h, une voiture parcourt plus de 3 mètres en 100 ms. La bande passante : une caméra à 4 Mbit/s produit environ 43 Go par jour. La confidentialité : des images brutes peuvent rester sur place. L’autonomie : le système doit marcher sans connexion.', ['latence', 'bande passante', 'confidentialité', 'autonomie', 'un chiffre']),
      ask('c4:3', 'Un cloud privé est-il toujours plus sûr qu’un cloud public ?', 'Non. Le privé donne plus de contrôle et facilite certaines conformités. Mais la sécurité dépend de la configuration, des mises à jour et de l’équipe. Un cloud public bien configuré est souvent mieux protégé qu’un petit datacenter mal entretenu. La bonne question est : de quel contrôle ai-je besoin, et ai-je les moyens de l’exercer ?', ['non', 'contrôle', 'dépend de l’équipe', 'nuance']),
    ],
  },
  {
    id: 'c5',
    ch: 'Chapitre 5',
    title: 'Identités et accès',
    tag: 'IAM, LDAP, SSO, modèles d’accès',
    art: 'shield',
    res: res.c5,
    lessons: [iam, directory, models, access, control, automation],
    oral: [
      ask('c5:11', 'Expliquez identité, rôle et politique.', 'L’identité dit qui se connecte : une personne ou une application. Le rôle correspond à une fonction, par exemple enseignant. La politique est le texte qui dit ce que ce rôle peut faire, et sur quelle ressource. On vérifie l’identité, on regarde son rôle, puis on applique la politique.', ['identité : qui', 'rôle : fonction', 'politique : droits']),
      ask('c5:12', 'Comment donne-t-on un accès de façon traditionnelle, et comment l’automatiser ?', 'À la main, l’administrateur crée le compte, choisit un mot de passe, donne un rôle et définit les droits, puis recommence pour chaque application. C’est lent et on oublie des comptes. Pour automatiser : les RH sont la source de vérité, l’identité est créée dans l’annuaire, une règle donne le groupe et le rôle, SCIM crée les comptes, le SSO remplace les mots de passe, et Terraform écrit les politiques. Au départ, tout est coupé.', ['étapes manuelles', 'source de vérité RH', 'SCIM et SSO', 'groupes par règle', 'politique en code']),
      ask('c5:13', 'Qu’est-ce que LDAP ?', 'Lightweight Directory Access Protocol : le protocole qui permet aux applications d’interroger un annuaire central de personnes et de groupes. L’annuaire est un arbre, et chaque entrée a une adresse unique, le DN. Active Directory et OpenLDAP sont des annuaires, LDAP est le protocole pour leur parler. On le protège avec TLS : LDAPS sur le port 636.', ['protocole, pas annuaire', 'arbre et DN', 'Active Directory, OpenLDAP', 'LDAPS']),
      ask('c5:14', 'Comparez les modèles centralisé, décentralisé et fédéré.', 'En centralisé, un seul annuaire gère tout : mêmes règles, un seul compte à couper, mais un point unique de défaillance. En décentralisé, chaque application gère ses comptes : autonomie, mais doublons et comptes oubliés. En fédéré, chaque organisation garde son annuaire et fait confiance aux autres, comme avec eduroam. En pratique, on centralise les règles et on délègue la gestion.', ['un annuaire ou plusieurs', 'point unique de défaillance', 'fédération : confiance', 'centraliser les règles, déléguer la gestion']),
      ask('c5:15', 'Que signifie AAA ? Citez un protocole.', 'Authentification : qui es-tu. Autorisation : ce que tu peux faire. Traçabilité : ce que tu as fait. RADIUS est utilisé pour le Wi-Fi d’entreprise et le VPN, TACACS+ pour administrer les équipements réseau, et Kerberos authentifie avec des tickets dans un réseau interne.', ['authentification, autorisation, traçabilité', 'RADIUS', 'Kerberos']),
      ask('c5:16', 'Comparez DAC, MAC, RBAC et ABAC.', 'La question est : qui décide ? En DAC, le propriétaire de la ressource, comme avec chmod. En MAC, le système, selon des niveaux imposés, comme à l’armée. En RBAC, le rôle de la personne. En ABAC, des attributs comme l’heure, le lieu ou le projet.', ['DAC : propriétaire', 'MAC : niveaux imposés', 'RBAC : rôle', 'ABAC : attributs']),
      ask('c5:0', 'Qu’est-ce que l’IAM ? Citez ses éléments.', 'L’IAM gère les identités et les accès : qui se connecte, ce qu’il a le droit de faire, et la trace de ses actions. Ses éléments sont l’utilisateur, le groupe, le rôle et la politique. La règle est le moindre privilège. Par défaut, tout est refusé, et un refus explicite gagne toujours.', ['authentification et autorisation', 'utilisateur, groupe, rôle, politique', 'moindre privilège', 'refus par défaut']),
      ask('c5:1', 'Pourquoi préférer un rôle à une clé d’accès ?', 'Une clé d’accès est permanente : volée, elle marche jusqu’à ce qu’on la coupe. Un rôle donne des identifiants temporaires, renouvelés automatiquement. Une VM ou une fonction endosse son rôle, donc aucun secret n’est écrit dans le code.', ['clé permanente', 'identifiants temporaires', 'rien dans le code']),
      ask('c5:2', 'Quelle différence entre RBAC et ABAC ?', 'Le RBAC donne les droits selon le rôle, par exemple enseignant ou étudiant. C’est simple, mais le nombre de rôles grandit. L’ABAC décide selon des attributs : étiquette du projet, heure, appareil, lieu. C’est plus précis, mais plus difficile à vérifier. On combine souvent les deux.', ['rôle', 'attributs', 'simplicité contre précision']),
      ask('c5:3', 'Expliquez SSO, SAML, OAuth et OpenID Connect.', 'Le SSO permet une seule connexion pour toutes les applications, grâce à un fournisseur d’identité. SAML et OpenID Connect sont deux protocoles pour le faire : SAML surtout en entreprise, OpenID Connect sur le web et le mobile. OAuth 2.0 ne sert pas à se connecter : il délègue un accès limité. OpenID Connect ajoute l’identité au-dessus d’OAuth.', ['fournisseur d’identité', 'SAML en entreprise', 'OAuth autorise', 'OpenID Connect authentifie']),
      ask('c5:4', 'Comment protéger les comptes administrateurs ?', 'Une MFA résistante au phishing, comme une clé de sécurité ou une passkey. Aucune clé d’accès pour le compte root, qu’on n’utilise presque jamais. Un PAM pour donner les droits à la demande, avec approbation, pour une durée limitée et avec enregistrement. Enfin, un compte de secours surveillé.', ['MFA résistante au phishing', 'root sans clé', 'PAM, accès temporaire', 'compte de secours']),
    ],
  },
  {
    id: 'c5b',
    ch: 'Chapitre 5',
    title: 'Solutions de sécurité',
    tag: 'Réseau, applications, données, conteneurs',
    art: 'net',
    res: res.c5b,
    lessons: [secaas, netsec, intrusion, apps, secrets, lifecycle, tenants, k8s],
    oral: [
      ask('c5b:0', 'Citez les grandes familles de solutions de sécurité cloud.', 'Les identités : IAM, SSO, MFA. Les données : chiffrement, KMS, DLP. Le réseau : pare-feu, anti-DDoS. Le web et l’email : WAF, anti-phishing. Les intrusions : IDS, IPS, EDR. La surveillance : SIEM. L’évaluation : scan, test d’intrusion, CSPM. La continuité : sauvegarde et reprise. Quand elles sont fournies par abonnement, on parle de SECaaS.', ['identités', 'données', 'réseau et web', 'surveillance', 'continuité']),
      ask('c5:5', 'Groupe de sécurité, NACL et WAF : quelles différences ?', 'Dans AWS, le groupe de sécurité protège une machine, autorise seulement, et il est stateful : la réponse passe seule. La NACL protège un sous-réseau, peut refuser, et elle est stateless. Le WAF travaille à la couche 7 : il lit la requête HTTP et bloque une injection SQL ou un XSS.', ['machine, stateful', 'sous-réseau, stateless', 'couche 7, HTTP']),
      ask('c5b:1', 'Quelle différence entre un IDS et un IPS ?', 'L’IDS détecte et alerte, sans bloquer : c’est une caméra. L’IPS est placé sur le passage du trafic et bloque l’attaque. Son risque est le faux positif, qui coupe un vrai utilisateur. Tous deux travaillent par signature, pour les attaques connues, ou par anomalie, pour les comportements inhabituels.', ['IDS : alerter', 'IPS : bloquer', 'faux positif', 'signature ou anomalie']),
      ask('c5b:2', 'Qu’est-ce que la micro-segmentation ?', 'On n’ouvre que les liaisons utiles entre les serveurs. Le site parle à l’API, l’API à la base, mais le site ne parle pas à la base. Un attaquant entré par le site ne peut plus avancer de serveur en serveur : on bloque le mouvement latéral.', ['liaisons utiles seulement', 'trafic est-ouest', 'mouvement latéral']),
      ask('c5b:3', 'Citez trois risques du Top 10 de l’OWASP et leur protection.', 'Le contrôle d’accès défaillant, premier en 2025 : vérifier à chaque demande que l’objet appartient à l’utilisateur. L’injection SQL : utiliser des requêtes préparées. La mauvaise configuration : des réglages sûrs et un contrôle automatique. On peut ajouter la chaîne d’approvisionnement logicielle : vérifier ses bibliothèques.', ['contrôle d’accès', 'injection, requête préparée', 'mauvaise configuration', 'version 2025']),
      ask('c5b:4', 'Comment sécuriser un cluster Kubernetes ?', 'Avec cinq réglages. Le RBAC, pour limiter qui agit sur le cluster. Des NetworkPolicy, car sans elles tous les pods se parlent. Pod Security, pour interdire les pods privilégiés. Le chiffrement des Secrets dans etcd, car ils sont seulement encodés. Un contrôle d’admission, pour refuser une image non signée. Et des images petites, scannées et non root.', ['RBAC', 'NetworkPolicy', 'Pod Security', 'Secrets chiffrés', 'images scannées']),
      ask('c5b:5', 'Quels sont les risques du multi-tenant ?', 'L’évasion de VM, très rare mais grave. Les canaux auxiliaires, comme Spectre. Le voisin bruyant, qui touche la disponibilité. Et dans un SaaS, un filtre oublié qui montre les données d’un autre client. On répond par un hyperviseur à jour, des quotas, une clé par client et, pour les cas sensibles, un hôte dédié.', ['évasion de VM', 'canal auxiliaire', 'voisin bruyant', 'isolation logique']),
      ask('c5b:6', 'Décrivez le cycle de vie d’une donnée et sa protection.', 'Six étapes. Créer : classer. Stocker : chiffrer et limiter les droits. Utiliser : masquer et journaliser. Partager : DLP et liens qui expirent. Archiver : chiffrer et fixer une durée. Détruire : dans le cloud, on efface la clé de chiffrement, car on ne peut pas broyer le disque.', ['créer, stocker, utiliser', 'partager, archiver, détruire', 'effacement cryptographique']),
      ask('c5:6', 'Comment se protéger d’une attaque DDoS ?', 'On distingue l’attaque volumétrique, couches 3 et 4, et l’attaque applicative, couche 7. Contre la première : un CDN et le service anti-DDoS du fournisseur. Contre la seconde : un WAF et une limite de requêtes par client. L’autoscaling aide à tenir, mais seul, il fait exploser la facture.', ['volumétrique et applicative', 'CDN, anti-DDoS', 'WAF, limite de requêtes', 'attention à la facture']),
      ask('c5:7', 'Où stocker les mots de passe d’une application ?', 'Jamais dans le code, ni dans Git, ni dans l’image Docker. On utilise un gestionnaire de secrets : le secret est chiffré, l’accès passe par l’IAM, chaque lecture est journalisée et le mot de passe change automatiquement. Et si un rôle IAM suffit, il n’y a plus de secret du tout.', ['pas dans le code', 'gestionnaire de secrets', 'rotation et journal', 'rôle IAM']),
    ],
  },
  {
    id: 'c5c',
    ch: 'Chapitre 5',
    title: 'Surveiller et réagir',
    tag: 'SIEM, vulnérabilités, incidents, IA',
    art: 'gauge',
    res: res.c5c,
    lessons: [detection, vulns, posture, incident, ai],
    oral: [
      ask('c5:8', 'Quelle différence entre EDR, SIEM, SOAR et SOC ?', 'L’EDR surveille une machine et peut l’isoler. Le SIEM centralise les journaux et les corrèle pour trouver une attaque. Le SOAR exécute automatiquement la réponse. Le SOC est l’équipe humaine qui utilise ces outils et enquête.', ['EDR : machine', 'SIEM : corrélation', 'SOAR : réponse automatique', 'SOC : équipe']),
      ask('c5:9', 'Que signifient CSPM, CWPP, CIEM et CNAPP ?', 'Le CSPM vérifie la configuration du cloud, par exemple un stockage public. Le CWPP protège ce qui s’exécute : VMs, conteneurs, fonctions. Le CIEM trouve les droits en trop. Le CNAPP réunit tout dans une plateforme et montre les chemins d’attaque.', ['CSPM : configuration', 'CWPP : charges de travail', 'CIEM : droits', 'CNAPP : tout réunir']),
      ask('c5c:0', 'Comment choisir quelle vulnérabilité corriger en premier ?', 'Le CVE identifie la faille et le CVSS donne sa gravité, mais cela ne suffit pas. Je regarde d’abord les failles déjà exploitées, dans la liste KEV, puis la probabilité d’exploitation avec l’EPSS, et si la machine est exposée à Internet. Sans correctif, j’isole ou je bloque avec une règle WAF ou IPS.', ['CVE et CVSS', 'KEV, EPSS', 'exposition', 'correctif virtuel']),
      ask('c5c:1', 'Quelle différence entre PCA et PRA ? Et entre RTO et RPO ?', 'Le PCA permet de continuer pendant la crise, le PRA de redémarrer après. Le RTO est la durée maximale d’interruption. Le RPO est la quantité maximale de données perdues, mesurée en temps. Une sauvegarde chaque nuit donne un RPO de 24 heures. Et un plan doit être testé.', ['PCA : continuer', 'PRA : redémarrer', 'RTO : durée', 'RPO : données perdues']),
      ask('c5c:2', 'Une VM est piratée. Que faites-vous ?', 'Je l’isole du réseau sans l’éteindre, pour garder la mémoire. Je copie la mémoire et le disque comme preuves, avec une empreinte. Je coupe les identifiants touchés. Je cherche la cause dans les journaux. Puis je reconstruis une VM propre à partir d’une image saine, je préviens les personnes et autorités concernées, et je corrige la cause.', ['isoler, ne pas éteindre', 'garder les preuves', 'changer les identifiants', 'reconstruire']),
      ask('c5c:3', 'Quels risques l’IA apporte-t-elle ?', 'L’injection de prompt : une consigne cachée dans une donnée. La fuite d’informations sensibles. Trop d’autonomie donnée à un agent. Le shadow AI, quand des employés utilisent un outil non validé. On répond par le moindre privilège, une validation humaine, un journal, et un outil validé. L’IA aide aussi à défendre, par exemple pour trier les alertes.', ['injection de prompt', 'autonomie excessive', 'shadow AI', 'validation humaine']),
    ],
  },
  {
    ...u6,
    ch: 'Chapitre 5',
    title: 'Chiffrement',
    tag: 'Clés, certificats, après-quantique',
    lessons: [lesson(u6, 0), lesson(u6, 1), lesson(u6, 2), lesson(u6, 3), lesson(u6, 4), quantum],
    oral: [
      ...oral(u6, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11),
      ask('u6:15', 'L’ordinateur quantique menace-t-il le chiffrement ?', 'Oui pour RSA et les courbes elliptiques, non pour AES-256. La machine n’existe pas encore, mais on peut enregistrer des données aujourd’hui et les déchiffrer plus tard. Le NIST a publié de nouvelles normes en 2024, comme ML-KEM et ML-DSA, et prévoit d’interdire RSA après 2035. On commence par un mode hybride et par faire l’inventaire.', ['RSA menacé, AES-256 non', 'enregistrer puis déchiffrer', 'ML-KEM, ML-DSA', 'mode hybride']),
    ],
  },
  {
    id: 'c5d',
    ch: 'Chapitre 5',
    title: 'Risque, lois et audit',
    tag: 'Gouvernance, fournisseurs, étude de cas',
    art: 'arch',
    res: res.c5d,
    lessons: [risk, governance, vendor, attacks, plan, review],
    oral: [
      ask('c5d:0', 'Comment analyser et traiter un risque ?', 'On évalue la probabilité et l’impact, puis on classe. Quatre réponses : réduire, transférer, éviter ou accepter. Ce qui reste est le risque résiduel. Pour trouver les menaces, on peut utiliser STRIDE, et MITRE ATT&CK pour les techniques réelles des attaquants.', ['probabilité et impact', 'réduire, transférer, éviter, accepter', 'risque résiduel', 'STRIDE']),
      ask('c5d:1', 'Citez les six fonctions du NIST CSF 2.0.', 'Gouverner, identifier, protéger, détecter, répondre, rétablir. Gouverner a été ajoutée en 2024. C’est un bon plan pour construire une stratégie : au moins une mesure par fonction.', ['gouverner, identifier', 'protéger, détecter', 'répondre, rétablir']),
      ask('c5d:2', 'Comment vérifier la sécurité d’un fournisseur cloud ?', 'On ne peut pas visiter ses datacenters, donc on lit ses rapports : SOC 2 type II, ISO 27001, CSA STAR, en vérifiant le périmètre. On lit le contrat : lieu des données, sous-traitants, délai de notification, audit, réversibilité. Au Maroc, pour les données sensibles des entités d’importance vitale, il faut un fournisseur qualifié par la DGSSI.', ['SOC 2 type II', 'périmètre', 'clauses du contrat', 'qualification DGSSI']),
      ask('u6:12', 'Des données marocaines sont hébergées en France chez un fournisseur américain. Quelles lois s’appliquent ?', 'Plusieurs à la fois. La loi 09-08, car il s’agit de données personnelles traitées depuis le Maroc et transférées à l’étranger, sous le contrôle de la CNDP. Le RGPD peut s’appliquer aussi, notamment au prestataire établi en Europe. Et le CLOUD Act américain vise le fournisseur, où que soit le serveur. Il faut distinguer résidence et souveraineté des données. Chiffrer avec ses propres clés réduit le risque.', ['loi 09-08 et CNDP', 'RGPD', 'CLOUD Act', 'résidence ou souveraineté']),
      ask('u6:13', 'Qu’est-ce que le Zero Trust ?', 'Un modèle de sécurité qui ne fait confiance à personne par défaut, même à l’intérieur du réseau. Chaque accès est vérifié : identité, appareil, droit, à chaque session. Il s’oppose au modèle du château, où tout repose sur le mur extérieur. Référence : NIST SP 800-207. En pratique : MFA, moindre privilège, segmentation et surveillance.', ['jamais confiance par défaut', 'vérifier chaque accès', 'modèle du château', 'moyens concrets']),
      ask('u6:14', 'Racontez un incident de sécurité cloud et sa leçon.', 'Capital One, en 2019. Un attaquant exploite un pare-feu applicatif mal configuré, obtient les identifiants temporaires d’un serveur et lit des données de 106 millions de personnes dans S3. AWS n’a pas été percé : c’est la configuration du client, avec un rôle trop large. Leçon : moindre privilège, surveillance et responsabilité partagée.', ['les faits', 'la cause', 'responsabilité du client', 'la leçon']),
      ask('c5:10', 'Vous devez sécuriser la plateforme cloud d’une université. Par quoi commencez-vous ?', 'Je pars de la responsabilité partagée, puis j’avance par priorité. Les identités : MFA, SSO, moindre privilège, plus de compte partagé. L’exposition : base en réseau privé, ports fermés, WAF. Les données : chiffrement et coffre à secrets. La surveillance : journaux dans un compte séparé et alertes. Enfin des sauvegardes isolées et testées, et un contrôle continu de la configuration.', ['identités d’abord', 'réduire l’exposition', 'protéger les données', 'surveiller', 'sauvegardes testées']),
    ],
  },
  {
    ...u9,
    ch: 'Chapitre 6',
    title: 'Économie et adoption',
    tag: 'Pourquoi, quand et comment migrer',
    lessons: [adoption, lesson(u9, 1), money, cases],
    oral: [
      ...oral(u9, 2, 3),
      ask('u9:4', 'Comment décider si une application doit aller dans le cloud ?', 'J’étudie application par application. La charge est-elle variable ou stable ? Les données sont-elles sensibles ou réglementées ? Quelle latence faut-il ? L’équipe a-t-elle les compétences ? Je compare le coût total sur 3 à 5 ans, sortie comprise. Une charge variable va au cloud ; une charge stable et très forte peut rester sur site. Le résultat est souvent hybride.', ['par application', 'type de charge', 'données', 'TCO', 'souvent hybride']),
      ask('u9:5', 'Présentez les stratégies de migration.', 'Les 7 R : Retire, arrêter ; Retain, garder sur place ; Rehost, copier tel quel ; Relocate, déplacer la plateforme de VMs ; Repurchase, passer à un SaaS ; Replatform, ajuster légèrement ; Refactor, réécrire pour le cloud. Rehost est rapide mais profite peu du cloud ; Refactor est long mais en profite le plus. On commence par retirer ce qui ne sert plus.', ['les 7 R', 'rehost ou refactor', 'effort et bénéfice', 'retirer d’abord']),
      ask('u9:6', 'Netflix entre dans le cloud, Dropbox en sort en partie. Qui a raison ?', 'Les deux, car leurs contextes diffèrent. Netflix a une charge très variable et mondiale, et a réécrit ses applications. Dropbox stocke des volumes énormes et stables : posséder son infrastructure lui a coûté moins cher, à une taille que peu d’entreprises ont. La décision dépend de la charge, de l’échelle et des compétences.', ['contexte', 'charge variable ou stable', 'échelle', 'pas de règle unique']),
    ],
  },
  {
    id: 'c7',
    ch: 'Chapitre 7',
    title: 'Les offres cloud',
    tag: 'AWS, Azure, Google, OpenStack et leurs prix',
    art: 'market',
    res: res.c7,
    lessons: [market, catalog, pricing],
    oral: [
      ask('c7:0', 'Comparez AWS, Azure et Google Cloud.', 'AWS est le plus ancien et a le catalogue le plus large. Azure est fort dans les entreprises déjà équipées en Microsoft. Google Cloud est réputé pour les données, l’IA et Kubernetes. Leurs services de base sont équivalents : EC2, Virtual Machines et Compute Engine. Je choisis selon les services, le prix complet, la région, la conformité et les compétences de l’équipe, pas selon la marque.', ['une force chacun', 'services équivalents', 'critères de choix']),
      ask('c7:1', 'Qu’est-ce qu’OpenStack ? Citez ses composants.', 'Un ensemble de logiciels libres pour construire un cloud IaaS, lancé en 2010 par la NASA et Rackspace. Nova gère les VMs, Neutron le réseau, Cinder le stockage bloc, Swift le stockage objet, Glance les images, Keystone les identités et Horizon l’interface web. Il donne du contrôle et évite les licences, mais demande une équipe pour l’exploiter.', ['open source IaaS', 'Nova, Neutron, Cinder…', 'contrôle', 'coût humain']),
      ask('c7:2', 'Expliquez les modèles de tarification du cloud.', 'À la demande : sans engagement, le plus cher. Engagement d’un ou trois ans : jusqu’à 72 % de remise chez AWS, pour une charge stable. Spot : jusqu’à 90 %, mais la machine peut être reprise avec 2 minutes de préavis. On paie aussi le stockage et surtout la sortie des données. On contrôle avec des étiquettes, des alertes et une calculatrice.', ['à la demande', 'engagement', 'spot', 'sortie des données']),
    ],
  },
  {
    id: 'c8',
    ch: 'Chapitre 8',
    title: 'Passage à l’échelle et disponibilité',
    tag: 'Tenir la charge, survivre aux pannes',
    art: 'scale',
    res: res.c8,
    lessons: [lesson(u9, 0), scaling, resilience],
    oral: [
      ...oral(u9, 0, 1),
      ask('c8:0', 'Comment fonctionne un répartiteur de charge ?', 'Il reçoit les requêtes et les distribue entre plusieurs serveurs, selon un algorithme : chacun son tour, pondéré ou moins de connexions. Il vérifie la santé des serveurs et retire ceux qui ne répondent plus. En couche 4, il regarde l’IP et le port ; en couche 7, il comprend HTTP et peut router selon l’URL. Il doit lui-même être redondant.', ['distribution', 'health check', 'L4 ou L7', 'redondance']),
      ask('c8:1', 'Deux serveurs disponibles à 99 % sont en parallèle. Quelle disponibilité totale ?', '1 − 0,01 × 0,01 = 99,99 %, si un seul suffit et si les pannes sont indépendantes. S’il fallait les deux, ils seraient en série : 0,99 × 0,99, soit environ 98 %. En pratique, l’indépendance n’est vraie que s’ils sont dans des zones séparées, sans dépendance commune.', ['99,99 %', 'la formule', 'pannes indépendantes', 'cas en série']),
      ask('c8:2', 'Comment concevoir une application qui résiste à la panne d’un datacenter ?', 'Plusieurs réplicas sans état sur au moins deux ou trois zones, derrière un répartiteur avec vérification de santé. Une base répliquée dans une autre zone, avec bascule automatique. Des sauvegardes hors site, testées. Des timeouts, des disjoncteurs et un mode dégradé. Et on provoque la panne exprès pour vérifier. Le niveau dépend du RTO et du RPO que le métier accepte.', ['plusieurs zones', 'sans état', 'base répliquée', 'tester', 'RTO et RPO']),
      ask('c8:3', 'Racontez une grande panne du cloud et ce qu’elle apprend.', 'AWS, octobre 2025, région de Virginie. Un bug dans la gestion automatique du DNS de DynamoDB laisse une adresse vide. Beaucoup de services dépendent de DynamoDB, donc la panne se propage, pendant environ 15 heures. Leçons : connaître ses dépendances cachées, ne pas dépendre d’une seule région pour le critique, et prévoir un mode dégradé.', ['les faits', 'la cause', 'l’effet en chaîne', 'les leçons']),
    ],
  },
  {
    ...u8,
    ch: 'Chapitre 9',
    title: 'Données, IA et tendances',
    tag: 'Big Data, IA générative, énergie, souveraineté',
    lessons: [lesson(u8, 0), bigdata, lesson(u8, 1), genai, future],
    oral: [
      ...oral(u8, 0, 1, 2, 3),
      ask('u8:4', 'Entrepôt de données, lac de données : quelle différence ?', 'L’entrepôt contient des données propres et structurées en tables, prêtes pour l’analyse, comme BigQuery. Le lac garde tout, brut et dans tous les formats, sur un stockage objet bon marché. Le lakehouse combine les deux : un lac avec les transactions et les schémas d’un entrepôt. Sans catalogue, un lac devient un marécage.', ['structuré ou brut', 'un exemple', 'lakehouse', 'risque du lac']),
      ask('u8:5', 'Comment faire répondre un modèle d’IA sur les documents d’une université ?', 'Avec du RAG. On découpe les documents, on calcule un vecteur pour chaque passage et on les range dans une base vectorielle. À chaque question, on cherche les passages les plus proches et on les donne au modèle, qui répond en citant ses sources. Avantages : à jour sans réentraîner et moins d’inventions. À prévoir : les droits d’accès et la confidentialité des documents.', ['RAG', 'vecteurs', 'citer les sources', 'droits d’accès']),
      ask('u8:6', 'Le cloud est-il écologique ?', 'Ça dépend. Un grand datacenter est plus efficace qu’une petite salle serveur, avec un PUE proche de 1,2 contre souvent bien plus. Mais la consommation totale augmente : environ 415 TWh en 2024 et 945 TWh prévus en 2030 selon l’AIE, surtout à cause de l’IA. On agit en éteignant l’inutile, en choisissant une région peu carbonée et en gardant moins de données.', ['efficacité et PUE', 'consommation totale', 'effet de l’IA', 'actions']),
    ],
  },
  { ...u7, ch: 'Bonus', lessons: [lesson(u7, 0), lesson(u7, 1)], oral: oral(u7, 0, 1, 2, 3) },
  { ...u10, ch: 'Examen', lessons: [lesson(u10, 0), lesson(u10, 1), finalMix, nuances] },
];

export const UNITS: Unit[] = units.map((u, i) => ({ ...u, n: i + 1 }));
