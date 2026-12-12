import type { Unit } from '../types';
import { res } from './resources';

export const u1: Unit = {
  id: 'u1',
  n: 1,
  title: 'Les fondations',
  tag: 'Comment les machines se parlent',
  art: 'net',
  lessons: [
    {
      title: 'Ordinateur, OS, client et serveur',
      cards: [
        {
          t: "Un ordinateur, c'est quoi au juste ?",
          b: "Du **matériel** : le processeur (CPU) calcule, la mémoire vive (RAM) garde ce qui est en cours, le disque stocke durablement, la carte réseau communique. Au-dessus, le **système d'exploitation** (OS) partage ce matériel entre tous les programmes.",
          en: 'hardware · CPU · RAM · disk · operating system (OS)',
          ex: "Ubuntu, Windows, macOS et Android sont des OS. Une VM Ubuntu a son propre OS, posé sur celui de ton ordinateur.",
        },
        {
          t: 'Programme ou processus ?',
          b: "Un **programme** est un fichier qui dort sur le disque. Quand tu le lances, il devient un **processus** : il reçoit de la RAM, du temps CPU et un numéro (PID). Un même programme peut tourner en plusieurs processus.",
          en: 'program · process · PID',
          cmd: 'ps aux      # liste les processus\ntop         # les processus en direct',
        },
        {
          t: 'Client et serveur',
          b: "Le **client** demande, le **serveur** répond. Un serveur, c'est d'abord **un programme qui attend des requêtes** (Apache, Nginx, une base de données) ; par extension, la machine qui l'héberge. Ton ordinateur peut être un serveur : il suffit d'y lancer Apache.",
          en: 'client-server model · request · response',
          ex: 'Firefox (client) demande une page, Apache (serveur) renvoie le HTML.',
        },
        {
          t: 'Front-end et back-end',
          b: "Le **front-end**, c'est ce que l'utilisateur voit et touche : l'interface web, mobile ou desktop. Le **back-end**, c'est ce qui travaille derrière : la logique, les calculs, les données, côté serveur. Entre les deux : le réseau, souvent Internet.",
          note: "Architecture du cloud = front-end (client, utilisé par l'usager) + back-end (serveur, traitement), reliés par Internet.",
        },
        {
          t: 'Le terminal, ton nouvel ami',
          b: "Les serveurs n'ont souvent pas d'interface graphique : on les pilote au **terminal**, la ligne de commande. Une commande = un programme + des options. Attention : Linux distingue majuscules et minuscules (`ip a` marche, `IP A` non).",
          cmd: 'pwd                     # où suis-je ?\nls -l                   # que contient ce dossier ?\ncd /etc                 # aller dans /etc\nsudo apt install apache2   # installer un logiciel (en admin)',
        },
      ],
      quiz: [
        { k: 'mcq', q: "Qu'est-ce qu'un processus ?", o: ['Un fichier rangé sur le disque', "Un programme en cours d'exécution", 'Un composant du processeur', 'Un type de serveur'], a: 1, why: "Un programme devient un processus quand il s'exécute : il reçoit de la RAM, du temps CPU et un PID." },
        { k: 'tf', q: 'Un serveur est forcément une grosse machine dans un datacenter.', a: false, why: "Un serveur est d'abord un programme qui répond à des requêtes. Ta VM avec Apache est un serveur." },
        { k: 'match', q: 'Associe chaque élément à son rôle', pairs: [['Firefox', 'Client'], ['Apache', 'Serveur web'], ['Ubuntu', "Système d'exploitation"], ['RAM', 'Mémoire de travail']], why: 'Le navigateur demande, Apache répond, Ubuntu gère le matériel, la RAM garde ce qui est en cours.' },
        { k: 'mcq', q: "Le front-end, c'est…", o: ['La base de données du fournisseur', "La partie que l'utilisateur voit et manipule", 'Le câble réseau entre deux serveurs', 'Le système de facturation'], a: 1, why: 'Front-end = interface (web, mobile, desktop). Back-end = traitement et données côté serveur.' },
        { k: 'mcq', q: 'Tu tapes `IP A` et le terminal répond « command not found ». Pourquoi ?', o: ['La carte réseau est en panne', 'Linux distingue majuscules et minuscules', 'Il faut redémarrer la VM', 'Il manque sudo'], a: 1, why: "La commande s'appelle `ip`, en minuscules. Pour Linux, `IP` est un autre nom, qui n'existe pas." },
      ],
    },
    {
      title: 'Réseau : IP, ports, DNS, TCP, HTTP',
      cards: [
        {
          t: "L'adresse IP",
          b: "Chaque machine d'un réseau a une **adresse IP**, comme une adresse postale. Les adresses **privées** (192.168.x.x, 10.x.x.x, 172.16 à 172.31.x.x) ne servent qu'à l'intérieur d'un réseau local ; une adresse **publique** est joignable depuis Internet. IPv4 = 32 bits (192.168.1.10), IPv6 = 128 bits.",
          en: 'IP address · private / public · IPv4 / IPv6 · DHCP',
          ex: 'Une VM en mode pont reçoit une adresse comme 192.168.1.10 : une adresse privée, donnée automatiquement par la box Wi-Fi (DHCP).',
        },
        {
          t: 'Le port',
          b: "L'IP désigne la machine, le **port** désigne le programme sur cette machine. Image : l'IP est l'immeuble, le port est le numéro de l'appartement. À connaître : **22** SSH, **53** DNS, **80** HTTP, **443** HTTPS.",
          en: 'port · socket (IP + port)',
        },
        {
          t: "Le DNS, l'annuaire d'Internet",
          b: "Les humains retiennent des noms (google.com), les machines utilisent des IP. Le **DNS** traduit le nom en adresse IP. Ton ordinateur demande à un résolveur, qui interroge si besoin les serveurs racine, puis ceux du `.com`, puis ceux du domaine.",
          en: 'Domain Name System · resolver',
          cmd: 'nslookup google.com\ncat /etc/hosts     # l’annuaire local, lu avant le DNS',
        },
        {
          t: 'TCP ou UDP ?',
          b: "**TCP** ouvre une connexion (poignée de main SYN, SYN-ACK, ACK), numérote les paquets et renvoie ceux qui se perdent : fiable et dans l'ordre. Utilisé par HTTP, SSH, les e-mails. **UDP** envoie sans connexion ni garantie : plus léger et plus rapide. Utilisé par le DNS (petites requêtes), la vidéo en direct, la voix, les jeux.",
          en: 'Transmission Control Protocol · User Datagram Protocol · three-way handshake',
          note: 'TCP → HTTP, UDP → DNS.',
        },
        {
          t: 'HTTP, la langue du web',
          b: "Le client envoie une **requête** : une méthode (GET lire, POST créer, PUT modifier, DELETE supprimer) et une URL. Le serveur renvoie une **réponse** avec un code : **200** OK, **301** déplacé, **404** introuvable, **500** erreur du serveur. **HTTPS** = HTTP chiffré par TLS.",
          en: 'request · response · status code · TLS',
        },
        {
          t: 'Ce qui se passe quand tu tapes une URL',
          b: "La question préférée des profs et des entretiens. Avance étape par étape :",
          w: 'url',
        },
        {
          t: 'LAN, MAN, WAN',
          b: "Un classement par taille. **LAN** : réseau local (une maison, une salle, un bâtiment). **MAN** : une ville ou un grand campus. **WAN** : un pays, un continent. Internet est le plus grand des WAN : un réseau de réseaux.",
          en: 'Local / Metropolitan / Wide Area Network',
        },
      ],
      quiz: [
        { k: 'mcq', q: 'Quel service traduit « google.com » en adresse IP ?', o: ['HTTP', 'DNS', 'SSH', 'DHCP'], a: 1, why: "Le DNS est l'annuaire d'Internet : nom de domaine → adresse IP." },
        { k: 'match', q: 'Associe chaque port à son service', pairs: [['22', 'SSH'], ['53', 'DNS'], ['80', 'HTTP'], ['443', 'HTTPS']], why: 'À connaître par cœur : 22 SSH, 53 DNS, 80 HTTP, 443 HTTPS.' },
        { k: 'order', q: 'Remets dans l’ordre ce qui se passe quand tu tapes une URL', steps: ["Le navigateur demande l'adresse IP au DNS", 'Il ouvre une connexion TCP vers cette IP, port 443', 'Client et serveur négocient le chiffrement TLS', 'Le navigateur envoie la requête HTTP GET', 'Le serveur répond : 200 OK + le HTML', 'Le navigateur affiche la page'], why: 'DNS → TCP → TLS → requête HTTP → réponse → affichage.' },
        { k: 'tf', q: '192.168.1.10 est joignable directement depuis n’importe où sur Internet.', a: false, why: "192.168.x.x est une plage privée : elle n'existe qu'à l'intérieur d'un réseau local." },
        { k: 'mcq', q: 'Pourquoi le DNS utilise surtout UDP ?', o: ['Parce que UDP est chiffré', 'Parce que ses requêtes sont courtes et que la vitesse compte', 'Parce que TCP est interdit sur Internet', "Parce que UDP garantit l'ordre des paquets"], a: 1, why: 'Une requête DNS tient en un petit paquet : pas besoin de connexion. Si la réponse se perd, on redemande. Pour les grosses réponses, le DNS passe en TCP.' },
        { k: 'mcq', q: "Le réseau d'une salle de cours, c'est un…", o: ['LAN', 'MAN', 'WAN', 'Internet'], a: 0, why: 'Un réseau local (bâtiment, salle, maison) est un LAN.' },
        { k: 'mcq', q: 'Le serveur répond « 404 ». Ça veut dire…', o: ['Tout va bien', 'La ressource demandée est introuvable', 'Le serveur a planté', 'Il faut se connecter'], a: 1, why: '4xx = erreur côté client (ici : ressource introuvable). 5xx = erreur côté serveur.' },
      ],
    },
  ],
  oral: [
    { q: 'Quelle est la différence entre un client et un serveur ?', a: "Le client envoie des requêtes, le serveur les traite et renvoie des réponses. Un serveur est d'abord un programme qui écoute sur un port (Apache sur le port 80, par exemple) ; par extension, on appelle aussi serveur la machine qui l'héberge. Exemple : mon navigateur demande une page, Apache la renvoie.", keys: ['requête / réponse', 'programme qui écoute un port', 'exemple concret'] },
    { q: 'Que se passe-t-il quand on tape une URL dans le navigateur ?', a: "1) Résolution DNS : le nom devient une adresse IP. 2) Connexion TCP vers cette IP, port 443. 3) Négociation TLS pour chiffrer. 4) Envoi d'une requête HTTP GET. 5) Le serveur répond, par exemple 200 OK avec le HTML. 6) Le navigateur affiche la page et charge le reste (CSS, images).", keys: ['DNS', 'TCP', 'TLS', 'HTTP', 'réponse'] },
    { q: 'Différence entre TCP et UDP ? Un exemple pour chacun.', a: "TCP est orienté connexion et fiable : poignée de main, accusés de réception, retransmission et ordre garanti. Exemples : HTTP, SSH. UDP est sans connexion et sans garantie, mais plus léger et plus rapide. Exemples : DNS, streaming en direct, voix sur IP.", keys: ['connexion', 'fiabilité', 'exemples'] },
    { q: 'À quoi sert le DNS ?', a: "Le DNS traduit un nom de domaine lisible (google.com) en adresse IP utilisable par les machines. Il fonctionne de façon hiérarchique (racine, puis .com, puis le domaine) et utilise surtout UDP, port 53.", keys: ['nom → IP', 'hiérarchique', 'port 53'] },
    { q: 'Quelle est la différence entre LAN, MAN et WAN ?', a: "C'est l'étendue géographique : un LAN couvre un lieu (maison, bâtiment), un MAN une ville ou un campus, un WAN une région, un pays ou le monde. Internet est le plus grand WAN : un réseau de réseaux.", keys: ['étendue', 'exemples', 'Internet = WAN'] },
  ],
  res: res.u1,
};

export const u2: Unit = {
  id: 'u2',
  n: 2,
  title: 'Le cloud : définition et modèles',
  tag: 'Le « 5-3-4 » du NIST',
  art: 'cloud',
  lessons: [
    {
      title: 'Définition et 5 caractéristiques',
      cards: [
        {
          t: 'Le cloud en une phrase',
          b: "Le cloud computing, c'est la **fourniture à la demande de ressources informatiques** (serveurs, stockage, bases de données, logiciels) **via le réseau**, payées à l'usage. Tu ne possèdes pas les machines : tu les loues, quand tu veux, autant que tu veux.",
          note: '« Cloud = fourniture à la demande de ressources informatiques. »',
        },
        {
          t: 'La définition de référence : le NIST',
          b: "En 2011, le NIST, l'institut américain des normes, publie la définition que tout le monde cite (SP 800-145) : **5 caractéristiques essentielles, 3 modèles de service, 4 modèles de déploiement**. Retiens ce « 5-3-4 » : c'est la colonne vertébrale du cours.",
          en: 'NIST SP 800-145',
        },
        {
          t: '1. Libre-service à la demande',
          b: 'Tu crées toi-même un serveur ou une base de données, en quelques clics ou une commande, **sans appeler un humain** chez le fournisseur.',
          en: 'On-demand self-service',
          ex: 'Sur AWS, lancer une VM prend une minute, sans signer de bon de commande.',
        },
        {
          t: '2. Large accès réseau',
          b: "Les services sont accessibles **par le réseau, avec des protocoles standards** (HTTP…), depuis n'importe quel appareil : PC, téléphone, tablette.",
          en: 'Broad network access',
        },
        {
          t: '3. Mutualisation des ressources',
          b: "Le fournisseur regroupe ses machines dans un grand « pool » partagé entre **plusieurs clients** (multi-locataire). Les ressources sont attribuées dynamiquement ; tu ne sais pas sur quelle machine physique tu tournes, mais tu peux choisir une région. C'est possible grâce à la **virtualisation**.",
          en: 'Resource pooling · multi-tenancy',
        },
        {
          t: '4. Élasticité rapide',
          b: 'Les ressources **augmentent ou diminuent vite**, parfois automatiquement, selon la demande. Pour toi, elles semblent illimitées.',
          en: 'Rapid elasticity',
          ex: 'Le jour des résultats du bac, le site passe de 1 000 à 500 000 visiteurs : on ajoute des serveurs pendant le pic, on les rend ensuite.',
        },
        {
          t: '5. Service mesuré',
          b: "La consommation est **mesurée** (heures de CPU, Go stockés, trafic) et **facturée à l'usage**, comme l'électricité ou l'eau.",
          en: 'Measured service · pay-as-you-go',
          note: "« Service mesuré = facturation à l'usage. »",
        },
        {
          t: 'Pourquoi maintenant ?',
          b: 'Le passage au cloud a été possible grâce à trois choses réunies : la **virtualisation** (découper une machine en plusieurs), des **réseaux rapides** et **Internet** partout.',
          note: '« Passage au cloud : virtualisation, réseau, Internet. »',
        },
      ],
      quiz: [
        { k: 'mcq', q: 'Le site du bac passe de 1 000 à 500 000 visiteurs et le cloud ajoute des serveurs tout seul. Quelle caractéristique ?', o: ['Service mesuré', 'Élasticité rapide', 'Large accès réseau', 'Libre-service à la demande'], a: 1, why: "Augmenter et réduire les ressources selon la charge, c'est l'élasticité." },
        { k: 'match', q: 'Associe chaque caractéristique à un exemple', pairs: [['Libre-service', 'Je crée une VM seul, en une minute'], ['Large accès réseau', "J'y accède depuis mon téléphone"], ['Mutualisation', "Mes VMs partagent des machines avec d'autres clients"], ['Service mesuré', 'Je paie à l’heure de VM']], why: 'Chaque caractéristique du NIST correspond à un vécu concret côté client.' },
        { k: 'tf', q: "Le cloud, c'est seulement stocker des fichiers en ligne, comme Google Drive.", a: false, why: "Le stockage n'est qu'une partie : le cloud fournit aussi du calcul, des bases de données, des réseaux, des logiciels complets…" },
        { k: 'mcq', q: 'Combien le NIST compte-t-il de caractéristiques essentielles ?', o: ['3', '4', '5', '7'], a: 2, why: '5 caractéristiques, 3 modèles de service, 4 modèles de déploiement : le « 5-3-4 ».' },
        { k: 'mcq', q: 'Quelle technologie rend la mutualisation des ressources possible ?', o: ['Le DNS', 'La virtualisation', 'Le HTML', 'Le Wi-Fi'], a: 1, why: 'La virtualisation découpe une machine physique en plusieurs machines virtuelles isolées, partageables entre clients.' },
      ],
    },
    {
      title: 'IaaS, PaaS, SaaS et déploiement',
      cards: [
        {
          t: 'Trois façons de louer',
          b: "Plus tu montes, moins tu gères. **IaaS** : on te loue l'infrastructure (VMs, réseau, stockage). **PaaS** : on te loue une plateforme prête pour ton code. **SaaS** : on te loue un logiciel fini, prêt à l'emploi.",
          en: 'Infrastructure / Platform / Software as a Service',
        },
        { t: 'Qui gère quoi ?', b: "Choisis un modèle et regarde qui s'occupe de chaque couche :", w: 'stack' },
        {
          t: 'IaaS : tu loues la machine',
          b: "Le fournisseur gère le matériel, le réseau, le stockage et la virtualisation. **Toi** : le système d'exploitation et ses mises à jour, le runtime, l'application et les données. C'est la flexibilité maximale.",
          ex: 'AWS EC2, Azure Virtual Machines, Google Compute Engine. Une VM louée chez un fournisseur, c’est de l’IaaS.',
        },
        {
          t: 'PaaS : tu apportes ton code',
          b: "Le fournisseur gère aussi l'OS, le runtime et le middleware. **Toi** : ton application et tes données. Tu envoies ton code, la plateforme le construit, le déploie et le fait grandir.",
          ex: 'Heroku, Google App Engine, Azure App Service, AWS Elastic Beanstalk.',
        },
        {
          t: 'SaaS : tu utilises le logiciel',
          b: "Tout est géré par le fournisseur : tu utilises l'application dans ton navigateur, avec un abonnement. **Toi** : tes données, tes utilisateurs et leurs droits.",
          ex: 'Gmail, Microsoft 365, Zoom, Canva, Salesforce.',
          note: "« SaaS → responsabilité totale du fournisseur. » Nuance utile à l'oral : même en SaaS, tes données et tes comptes restent sous ta responsabilité.",
        },
        {
          t: 'Les 4 modèles de déploiement',
          b: "**Public** : ouvert à tous, ressources mutualisées (AWS, Azure, Google Cloud). **Privé** : réservé à **une seule organisation**, dans ses locaux ou chez un hébergeur. **Communautaire** : partagé par plusieurs organisations aux besoins communs (des universités, des hôpitaux). **Hybride** : un mélange, par exemple privé + public.",
          en: 'Public / Private / Community / Hybrid cloud',
          note: 'Attention : Microsoft Azure est un cloud public. Un cloud privé, c’est par exemple le datacenter d’une banque, virtualisé avec VMware ou OpenStack.',
        },
        {
          t: 'Le courtier cloud',
          b: "Le NIST décrit aussi des acteurs : le **consommateur**, le **fournisseur**, l'**auditeur**, le **transporteur** (le réseau) et le **courtier**, un intermédiaire qui choisit, combine et négocie des services de plusieurs fournisseurs pour ses clients.",
          en: 'Cloud broker · NIST SP 500-292',
          note: '« Médiateur cloud » : c’est le courtier.',
        },
      ],
      quiz: [
        { k: 'match', q: 'Associe chaque service à son modèle', pairs: [['Gmail', 'SaaS'], ['AWS EC2', 'IaaS'], ['Heroku', 'PaaS']], why: 'Logiciel prêt à l’emploi = SaaS ; plateforme pour ton code = PaaS ; VM brute = IaaS.' },
        { k: 'mcq', q: "En IaaS, qui installe et met à jour le système d'exploitation ?", o: ['Le fournisseur', 'Le client', 'Le courtier', 'Personne'], a: 1, why: "En IaaS, le fournisseur s'arrête à la virtualisation : l'OS et tout ce qui est au-dessus sont pour le client." },
        { k: 'mcq', q: 'Plusieurs universités partagent la même infrastructure. Quel modèle ?', o: ['Public', 'Privé', 'Communautaire', 'Hybride'], a: 2, why: 'Plusieurs organisations aux besoins communs → cloud communautaire.' },
        { k: 'mcq', q: 'Une banque garde les données clients sur ses serveurs et loue AWS pendant les pics. Quel modèle ?', o: ['Public', 'Privé', 'Communautaire', 'Hybride'], a: 3, why: 'Privé + public combinés = hybride. Déborder vers le public pendant les pics s’appelle le « cloud bursting ».' },
        { k: 'tf', q: "En SaaS, la sécurité des mots de passe des utilisateurs n'est plus ton problème.", a: false, why: 'Le fournisseur protège la plateforme, mais les comptes, les accès et les données restent sous ta responsabilité.' },
        { k: 'mcq', q: "Microsoft Azure, c'est…", o: ['Un cloud privé', 'Un cloud public', 'Un cloud communautaire', 'Un hyperviseur'], a: 1, why: 'Azure est ouvert à tous les clients : c’est un cloud public, comme AWS et Google Cloud.' },
      ],
    },
  ],
  oral: [
    { q: 'Donnez une définition du cloud computing.', a: "D'après le NIST, c'est un modèle qui permet d'accéder par le réseau, à la demande, à un pool partagé de ressources informatiques configurables (serveurs, stockage, applications…), qu'on peut obtenir et libérer rapidement avec un minimum de gestion. Plus simplement : on loue des ressources informatiques via Internet et on paie à l'usage.", keys: ['à la demande', 'via le réseau', 'ressources partagées', "paiement à l'usage"] },
    { q: 'Citez et expliquez les 5 caractéristiques du cloud.', a: "1) Libre-service à la demande : le client obtient seul ses ressources. 2) Large accès réseau : accessible depuis tout appareil via des protocoles standards. 3) Mutualisation : les ressources sont partagées entre clients (multi-locataire) grâce à la virtualisation. 4) Élasticité rapide : on augmente ou réduit vite selon la charge. 5) Service mesuré : la consommation est mesurée et facturée à l'usage.", keys: ['les 5 noms', 'un exemple chacun'] },
    { q: 'Quelle est la différence entre IaaS, PaaS et SaaS ?', a: "C'est la répartition des responsabilités. IaaS : le fournisseur gère le matériel et la virtualisation, le client gère l'OS, le runtime, l'appli et les données (ex. AWS EC2). PaaS : le fournisseur gère aussi l'OS et le runtime, le client apporte son code et ses données (ex. Heroku). SaaS : tout est géré, le client utilise le logiciel (ex. Gmail).", keys: ['qui gère quoi', 'un exemple chacun'] },
    { q: 'Quels sont les modèles de déploiement ?', a: 'Public (ouvert à tous, ex. AWS), privé (une seule organisation), communautaire (plusieurs organisations aux besoins communs, ex. des universités) et hybride (une combinaison, typiquement privé pour les données sensibles et public pour les pics).', keys: ['4 modèles', 'un exemple chacun'] },
    { q: "Qu'est-ce qu'un courtier cloud ?", a: "Un intermédiaire, défini dans l'architecture de référence du NIST, qui aide le client à choisir, combiner et gérer des services de plusieurs fournisseurs, et qui négocie avec eux. Les autres acteurs sont le consommateur, le fournisseur, l'auditeur et le transporteur.", keys: ['intermédiaire', 'plusieurs fournisseurs', 'acteurs du NIST'] },
  ],
  res: res.u2,
};

export const u3: Unit = {
  id: 'u3',
  n: 3,
  title: 'Architecture du cloud',
  tag: 'Le schéma à savoir dessiner',
  art: 'arch',
  lessons: [
    {
      title: 'Front-end, back-end et le grand schéma',
      cards: [
        {
          t: 'Deux côtés et un pont',
          b: "Une architecture cloud a deux grandes parties. Le **front-end**, côté client : l'interface (navigateur, appli mobile ou desktop) utilisée par l'usager. Le **back-end**, côté fournisseur : tout ce qui traite, stocke et sécurise. Entre les deux : le **réseau**, en général Internet.",
        },
        {
          t: 'Le schéma à savoir dessiner',
          b: 'Touche chaque couche pour voir son rôle. Les bandes **Gestion** et **Sécurité** traversent toutes les couches :',
          w: 'arch',
          note: 'Interface utilisateur → Internet → application → service → runtime → stockage → infrastructure, avec gestion et sécurité sur les côtés.',
        },
        {
          t: 'Pourquoi gestion et sécurité sont verticales',
          b: "Parce qu'elles concernent **chaque** couche : on surveille, configure et protège autant l'application que le stockage ou le matériel. Une faille à n'importe quel étage compromet tout l'édifice.",
        },
        {
          t: 'Le TP Docker dans ce schéma',
          b: "Une VM Ubuntu vit dans l'**infrastructure**, et VirtualBox joue l'hyperviseur. Docker, c'est le **runtime** : il exécute les conteneurs. Apache dans un conteneur, c'est l'**application**. Firefox sur un autre PC, c'est le **front-end**.",
        },
      ],
      quiz: [
        { k: 'mcq', q: "Le navigateur et l'appli mobile font partie…", o: ['Du back-end', 'Du front-end', "De l'infrastructure", 'Du stockage'], a: 1, why: "L'interface utilisée par l'usager, c'est le front-end." },
        { k: 'order', q: "Remets les couches dans l'ordre, de l'usager vers le matériel", steps: ['Interface utilisateur', 'Internet', 'Application', 'Service', 'Runtime', 'Stockage', 'Infrastructure'], why: "C'est le schéma du cours : on descend de l'usager jusqu'au matériel." },
        { k: 'tf', q: 'La sécurité ne concerne que la couche infrastructure.', a: false, why: "Sécurité et gestion traversent toutes les couches : c'est pour ça qu'on les dessine à la verticale." },
        { k: 'mcq', q: 'Dans le TP, Docker correspond à quelle couche ?', o: ['Interface utilisateur', 'Runtime', 'Stockage', 'Internet'], a: 1, why: "Docker est l'environnement d'exécution (runtime) de tes conteneurs." },
      ],
    },
    {
      title: 'Les 8 composants du back-end',
      cards: [
        { t: 'Application', b: "Le logiciel ou la plateforme auquel le client accède. En SaaS, c'est l'application complète ; en IaaS, c'est toi qui la fournis.", en: 'Application' },
        { t: 'Service', b: 'Le « as a Service » : ce que le back-end rend comme service. Par exemple le stockage, la gestion de bases de données, ou la création et le test d’applications.', en: 'Service', note: '« Les services incluent : stockage, récupération de données, création et test d’applications. »' },
        { t: 'Runtime cloud', b: "L'environnement d'exécution : le système d'exploitation et les moteurs qui font tourner les services, comme **Docker** pour les conteneurs.", en: 'Runtime cloud' },
        { t: 'Stockage', b: 'Là où les données vivent. Chaque fournisseur a ses méthodes : stockage objet (Amazon S3), disques de VM (Amazon EBS), fichiers partagés (Amazon EFS).', en: 'Storage' },
        { t: 'Infrastructure', b: "Le matériel et ce qui le pilote : serveurs, processeurs, RAM, disques, routeurs, switchs… et l'**hyperviseur**, qui découpe ce matériel en machines virtuelles à la demande.", en: 'Infrastructure · hypervisor', note: '« Demande → ressources → l’hyperviseur crée une machine virtuelle : c’est sa tâche principale. »' },
        { t: 'Gestion', b: "Le chef d'orchestre : il alloue les ressources, surveille, automatise, répartit la charge. Les outils d'orchestration comme Kubernetes et Swarm en font partie.", en: 'Management' },
        { t: 'Sécurité', b: 'Protéger chaque couche : gestion des identités et des accès (**IAM**), chiffrement, pare-feu, sauvegardes, surveillance.', en: 'Security · IAM' },
        { t: 'Internet', b: 'Le pont entre le front-end et le back-end. Sans réseau, pas de cloud : c’est pour ça que le « large accès réseau » fait partie des 5 caractéristiques.', en: 'Internet', note: 'Selon les sources, la liste compte 7, 8 ou 9 composants. Retiens cette liste de 8, et dis-le si on te le demande.' },
      ],
      quiz: [
        { k: 'match', q: 'Associe chaque outil à sa couche', pairs: [['Hyperviseur', 'Infrastructure'], ['IAM', 'Sécurité'], ['Docker', 'Runtime'], ['Amazon S3', 'Stockage']], why: 'Infrastructure, sécurité, runtime, stockage : chaque outil a sa couche.' },
        { k: 'mcq', q: 'Les routeurs et les switchs appartiennent à…', o: ["L'application", "L'infrastructure", 'Le service', 'La gestion'], a: 1, why: "C'est du matériel réseau : couche infrastructure." },
        { k: 'mcq', q: "Quel composant alloue les ressources et surveille l'ensemble ?", o: ['Gestion', 'Stockage', 'Application', 'Internet'], a: 0, why: 'La gestion (management) coordonne, surveille et automatise.' },
        { k: 'tf', q: "En SaaS, l'application est fournie par le fournisseur.", a: true, why: "C'est la définition même du SaaS : un logiciel fini, géré par le fournisseur." },
        { k: 'mcq', q: "Quelle est la tâche principale de l'hyperviseur ?", o: ['Afficher les pages web', 'Créer et gérer les machines virtuelles', 'Traduire les noms de domaine', 'Facturer les clients'], a: 1, why: "L'hyperviseur découpe le matériel et crée les VMs à la demande." },
      ],
    },
  ],
  oral: [
    { q: "Décrivez l'architecture du cloud computing.", a: "Deux parties reliées par Internet. Le front-end, côté client : l'interface utilisée par l'usager (navigateur, application mobile ou desktop). Le back-end, côté fournisseur : application, service, runtime, stockage et infrastructure, avec la gestion et la sécurité qui traversent toutes les couches.", keys: ['front-end', 'back-end', 'Internet', 'gestion et sécurité transversales'] },
    { q: 'Citez les composants du back-end.', a: "Application, service, runtime cloud, stockage, infrastructure, gestion, sécurité, et Internet comme pont avec le front-end. Les listes varient légèrement selon les sources, mais ces blocs reviennent toujours.", keys: ['8 composants', 'rôle de chacun'] },
    { q: "Quel est le rôle de l'hyperviseur dans l'infrastructure ?", a: "Il s'installe sur le matériel (ou sur un OS) et crée, isole et gère des machines virtuelles, en leur partageant le CPU, la RAM, le stockage et le réseau. Quand un client demande une ressource, c'est lui qui crée la VM.", keys: ['crée les VMs', 'partage le matériel', 'isolation'] },
    { q: 'Pourquoi la sécurité est-elle dessinée sur toute la hauteur du schéma ?', a: "Parce qu'elle concerne chaque couche : identités et accès pour l'application, chiffrement pour le stockage, pare-feu pour le réseau, isolation pour l'infrastructure. Une faille à un seul niveau suffit à compromettre l'ensemble. Même logique pour la gestion.", keys: ['toutes les couches', 'un exemple par couche'] },
  ],
  res: res.u3,
};
