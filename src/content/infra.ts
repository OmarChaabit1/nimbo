import type { Unit } from '../types';
import { res } from './resources';

export const u4: Unit = {
  id: 'u4',
  n: 4,
  title: 'Virtualisation',
  tag: 'Une machine, plusieurs ordinateurs',
  art: 'vm',
  lessons: [
    {
      title: 'Hyperviseur et machines virtuelles',
      cards: [
        { t: "Virtualiser, c'est quoi ?", b: "C'est créer des **versions logicielles** de ressources physiques. Une seule machine physique fait tourner plusieurs **machines virtuelles** (VM) isolées, chacune avec son propre système d'exploitation, comme si c'étaient des ordinateurs séparés.", en: 'Virtualization · virtual machine (VM)' },
        { t: "L'hyperviseur", b: "C'est le logiciel qui crée et gère les VMs. Il partage le CPU, la RAM, le disque et le réseau entre elles et les **isole** : une VM qui plante n'emporte pas les autres.", en: 'Hypervisor · VMM (virtual machine monitor)' },
        { t: 'Type 1 : directement sur le matériel', b: "L'hyperviseur **de type 1** s'installe directement sur le matériel, sans OS en dessous : rapide et robuste. C'est lui qui tourne dans les datacenters du cloud.", en: 'Type 1 · bare-metal', ex: 'VMware ESXi, Microsoft Hyper-V, Xen, KVM (intégré au noyau Linux).' },
        { t: 'Type 2 : sur ton système', b: "L'hyperviseur **de type 2** est un logiciel installé sur un OS existant, comme une application. Plus simple, un peu moins performant : parfait pour un poste de travail.", en: 'Type 2 · hosted', ex: 'VirtualBox, VMware Workstation, Parallels.' },
        { t: 'Hôte et invité', b: "La machine physique et son OS s'appellent l'**hôte** ; chaque VM est un **invité**. Dans le TP : le laptop est l'hôte, la VM Ubuntu installée dans VirtualBox est l'invitée.", en: 'Host · guest' },
        { t: 'Le processeur doit aider', b: 'Les processeurs modernes ont des instructions dédiées à la virtualisation : **Intel VT-x** et **AMD-V**. Si elles sont désactivées dans le BIOS, les VMs sont très lentes ou ne démarrent pas.', en: 'Hardware-assisted virtualization', cmd: 'lscpu | grep Virtualization    # affiche VT-x ou AMD-V' },
        { t: 'Pourquoi c’est la base du cloud', b: "La virtualisation permet la **mutualisation** (plusieurs clients sur une machine), l'**isolation** entre eux, l'**élasticité** (une VM se crée en secondes) et la **migration** d'une VM d'un serveur à un autre sans l'arrêter." },
      ],
      quiz: [
        { k: 'match', q: 'Associe chaque hyperviseur à sa description', pairs: [['ESXi', 'Type 1, dans les datacenters'], ['VirtualBox', 'Type 2, sur un laptop'], ['KVM', 'Intégré au noyau Linux'], ['Hyper-V', 'L’hyperviseur de Microsoft']], why: 'Type 1 = directement sur le matériel. Type 2 = une application sur un OS.' },
        { k: 'mcq', q: "Quel est le rôle de l'hyperviseur ?", o: ['Traduire les noms de domaine', 'Créer, isoler et gérer les machines virtuelles', 'Chiffrer les mots de passe', 'Compiler le code'], a: 1, why: "L'hyperviseur partage le matériel entre les VMs et les isole les unes des autres." },
        { k: 'mcq', q: 'Dans le TP, le laptop qui fait tourner VirtualBox est…', o: ["L'invité", "L'hôte", "L'hyperviseur", 'Le conteneur'], a: 1, why: "La machine physique est l'hôte ; la VM est l'invitée." },
        { k: 'tf', q: 'Les clouds publics utilisent surtout des hyperviseurs de type 2.', a: false, why: 'Ils utilisent des hyperviseurs de type 1 (KVM, Xen, Hyper-V…), plus performants.' },
        { k: 'mcq', q: 'Ta VM refuse de démarrer : « VT-x is disabled ». Que faire ?', o: ['Changer de navigateur', 'Activer la virtualisation dans le BIOS', 'Ajouter de la RAM', 'Passer le réseau en NAT'], a: 1, why: 'VT-x ou AMD-V doivent être activés dans le BIOS/UEFI.' },
      ],
    },
    {
      title: 'Réseau des VMs et conteneurs',
      cards: [
        { t: "NAT : caché derrière l'hôte", b: "En mode **NAT**, la VM sort sur Internet en passant par l'hôte, mais **personne ne peut la joindre** depuis le réseau. Dans VirtualBox, elle reçoit une adresse comme 10.0.2.15.", en: 'NAT (Network Address Translation)' },
        { t: 'Pont : une vraie machine du réseau', b: "En mode **pont**, la VM se branche directement sur le réseau de l'hôte et reçoit **sa propre IP** de la box, comme un vrai ordinateur. C'est ce qu'il faut pour que les VMs de tes camarades se parlent.", en: 'Bridged adapter', ex: 'Ta VM est passée de 10.0.2.15 (NAT) à 192.168.1.10 (pont), et le ping vers 192.168.1.11 a répondu.' },
        { t: 'Réseau interne et privé hôte', b: "Deux autres modes : **réseau interne** (les VMs se parlent entre elles, sans l'hôte ni Internet) et **privé hôte** (les VMs et l'hôte seulement). Utiles pour des labos isolés.", en: 'Internal network · host-only' },
        { t: 'Session live ou installation ?', b: "Une ISO « live » démarre un système **sans l'installer** : tout ce que tu fais est perdu au redémarrage. Pour garder Docker, tes fichiers et ta configuration, il faut **installer** l'OS sur le disque de la VM." },
        { t: 'VM ou conteneur ?', b: 'Compare les deux empilements :', w: 'vm' },
        { t: 'La différence clé', b: "Une **VM** embarque un OS complet, avec son propre noyau : isolation forte, mais lourde (des Go) et lente à démarrer (des minutes). Un **conteneur** partage le noyau de l'hôte et n'emporte que l'application et ses dépendances : léger (des Mo) et rapide (des secondes), avec une isolation plus faible.", en: 'kernel · container' },
      ],
      quiz: [
        { k: 'mcq', q: "Ta VM a l'IP 10.0.2.15 et tes camarades n'arrivent pas à la pinger. Pourquoi ?", o: ['Le DNS est en panne', 'Elle est en mode NAT', "Apache n'est pas installé", 'Le ping est interdit sous Linux'], a: 1, why: "En NAT, la VM est cachée derrière l'hôte. Passe-la en mode pont pour qu'elle ait une IP du réseau." },
        { k: 'tf', q: 'Un conteneur contient son propre noyau, comme une VM.', a: false, why: "Le conteneur partage le noyau de l'hôte : c'est pour ça qu'il est si léger." },
        { k: 'match', q: 'Associe chaque mode réseau à sa description', pairs: [['NAT', 'Sort sur Internet, invisible du réseau'], ['Pont', 'Une IP propre sur le réseau local'], ['Réseau interne', 'Les VMs entre elles seulement'], ['Privé hôte', "Les VMs et l'hôte seulement"]], why: 'Le mode réseau décide qui peut parler à ta VM.' },
        { k: 'mcq', q: "Qu'est-ce qui démarre le plus vite ?", o: ['Une VM', 'Un conteneur', 'Les deux pareil', 'Ça dépend du DNS'], a: 1, why: "Le conteneur n'a pas d'OS à démarrer : quelques secondes, contre des minutes pour une VM." },
        { k: 'mcq', q: 'Tu as installé Docker dans la session live, puis redémarré. Docker a disparu. Pourquoi ?', o: ['Docker se désinstalle seul', 'Une session live ne garde rien sur le disque', 'Le mode pont efface les logiciels', 'Il faut payer une licence'], a: 1, why: "La session live tourne en mémoire : rien n'est sauvegardé. Il faut installer l'OS sur le disque de la VM." },
      ],
    },
  ],
  oral: [
    { q: "Qu'est-ce que la virtualisation ?", a: "C'est la création de versions logicielles de ressources physiques. Grâce à un hyperviseur, une machine physique exécute plusieurs machines virtuelles isolées, chacune avec son propre OS. C'est le socle du cloud : mutualisation, isolation et élasticité.", keys: ['versions logicielles', 'hyperviseur', 'plusieurs VMs isolées'] },
    { q: 'Différence entre hyperviseur de type 1 et de type 2 ?', a: "Le type 1 (bare-metal) s'installe directement sur le matériel : ESXi, Hyper-V, Xen, KVM ; on le trouve dans les datacenters. Le type 2 (hébergé) s'installe sur un OS existant : VirtualBox, VMware Workstation ; on le trouve sur les postes de travail, plus simple mais moins performant.", keys: ['matériel ou OS', 'exemples', 'usage'] },
    { q: 'Différence entre une machine virtuelle et un conteneur ?', a: "La VM virtualise le matériel et embarque un OS complet avec son noyau : isolation forte, plusieurs Go, démarrage en minutes. Le conteneur virtualise au niveau de l'OS : il partage le noyau de l'hôte et ne contient que l'application et ses dépendances, donc il pèse quelques Mo et démarre en secondes, avec une isolation plus faible.", keys: ['noyau partagé', 'taille', 'démarrage', 'isolation'] },
    { q: 'Pourquoi avez-vous mis vos VMs en mode pont ?', a: "En NAT, chaque VM est cachée derrière son hôte et ne peut pas être jointe par les autres. En mode pont, chaque VM obtient sa propre adresse IP sur le réseau local (par exemple 192.168.1.10), donc le manager et les workers peuvent communiquer directement : c'est indispensable pour former un cluster.", keys: ['NAT cache la VM', 'pont = IP propre', 'nécessaire au cluster'] },
  ],
  res: res.u4,
};

export const u5: Unit = {
  id: 'u5',
  n: 5,
  title: 'Docker et orchestration',
  tag: 'Un manager, deux workers',
  art: 'ship',
  lessons: [
    {
      title: 'Docker : images et conteneurs',
      cards: [
        { t: '« Ça marche sur ma machine… »', b: "Le problème classique : ton code marche chez toi mais pas chez le prof, à cause d'une autre version de Python ou d'une bibliothèque manquante. **Docker** emballe l'application **avec tout ce dont elle a besoin**, pour qu'elle tourne partout pareil.", en: 'Containerization' },
        { t: 'Image et conteneur', b: "Une **image** est un modèle en lecture seule : un mini-système de base, ton code et ses dépendances. Un **conteneur** est une **instance en cours d'exécution** d'une image. Une image peut lancer autant de conteneurs que tu veux, comme une classe et ses objets.", en: 'image · container', ex: "L'image `httpd` (Apache) → 3 conteneurs Apache identiques." },
        { t: 'Le Dockerfile, la recette', b: 'Un fichier texte qui décrit comment construire une image, ligne par ligne :', cmd: "FROM httpd:2.4                          # partir de l'image officielle d'Apache\nCOPY ./site/ /usr/local/apache2/htdocs/  # ajouter mon site\nEXPOSE 80                               # le conteneur écoute le port 80" },
        { t: 'Le registre', b: 'Les images se partagent sur un **registre**, une bibliothèque d’images. Le plus connu : **Docker Hub** (nginx, httpd, mysql, python…). `docker pull` télécharge, `docker push` publie.', en: 'registry · Docker Hub' },
        { t: 'Les commandes à connaître', b: 'Avec ces commandes, tu fais 90 % du travail :', cmd: 'docker run -d -p 8080:80 --name web httpd   # lancer Apache\ndocker ps                  # conteneurs en cours\ndocker logs web            # lire ses messages\ndocker exec -it web bash   # entrer dedans\ndocker stop web            # l’arrêter\ndocker build -t monsite .  # construire une image' },
        { t: '-p 8080:80, ça veut dire quoi ?', b: "**port de l'hôte : port du conteneur**. Le trafic qui arrive sur le port 8080 de ta VM est envoyé au port 80 du conteneur. Donc `http://192.168.1.10:8080` affiche l'Apache du conteneur.", en: 'port mapping' },
        { t: 'Les volumes', b: 'Un conteneur est jetable : supprime-le et ses données disparaissent. Pour garder des données (une base, des fichiers envoyés), on monte un **volume**, un espace qui survit au conteneur.', en: 'volume', cmd: 'docker run -d -v mesdonnees:/var/lib/mysql mysql' },
      ],
      quiz: [
        { k: 'mcq', q: 'Quelle est la différence entre une image et un conteneur ?', o: ['Aucune, ce sont deux noms pour la même chose', "L'image est le modèle, le conteneur est une instance en cours d'exécution", "Le conteneur est le modèle, l'image est l'instance", "L'image est sur Internet, le conteneur sur le disque"], a: 1, why: "Image = modèle en lecture seule ; conteneur = l'image qui tourne. Une image peut lancer plusieurs conteneurs." },
        { k: 'mcq', q: '`docker run -p 8080:80 httpd` sur ta VM : quelle adresse ouvre Apache depuis un autre PC ?', o: ['http://IP-de-la-VM:80', 'http://IP-de-la-VM:8080', 'http://localhost:80, depuis l’autre PC', 'http://httpd:8080'], a: 1, why: 'Le premier nombre est le port de l’hôte (la VM) : on arrive par le 8080, Docker renvoie vers le 80 du conteneur.' },
        { k: 'match', q: 'Associe chaque commande à son effet', pairs: [['docker ps', 'Lister les conteneurs actifs'], ['docker build', 'Construire une image'], ['docker pull', 'Télécharger une image'], ['docker logs', "Lire les messages d'un conteneur"]], why: 'Ces quatre commandes reviennent tous les jours.' },
        { k: 'tf', q: 'Si je supprime un conteneur, ses données sont gardées automatiquement.', a: false, why: 'Sans volume, les données d’un conteneur disparaissent avec lui.' },
        { k: 'mcq', q: 'Dans un Dockerfile, que fait `FROM` ?', o: ["Il choisit l'image de départ", 'Il copie des fichiers', 'Il ouvre un port', 'Il lance le conteneur'], a: 0, why: '`FROM` définit l’image de base sur laquelle on construit.' },
      ],
    },
    {
      title: 'Orchestration : le cluster',
      cards: [
        { t: 'Orchestrer, c’est quoi ?', b: 'Quand on a des dizaines de conteneurs sur plusieurs machines, il faut décider **où** les lancer, les **relancer** s’ils plantent, en ajouter quand la charge monte, les mettre à jour sans coupure. C’est le travail d’un **orchestrateur**.', en: 'orchestration · scheduling · self-healing' },
        { t: 'Manager et workers', b: 'Le **manager** (ou master) reçoit les ordres et décide où tourne chaque conteneur. Les **workers** exécutent. C’est le TP classique : un manager et deux workers, chacun sur son laptop.', en: 'manager (master) node · worker node' },
        { t: 'Le cluster en action', b: 'Ajoute des réplicas, puis touche un worker pour simuler une panne :', w: 'cluster' },
        { t: "Docker Swarm, l'orchestrateur intégré", b: 'Swarm est inclus dans Docker : rien d’autre à installer. Ces commandes suffisent à monter ton cluster :', cmd: '# sur le manager (192.168.1.10)\ndocker swarm init --advertise-addr 192.168.1.10\n\n# sur chaque worker : la commande affichée par init\ndocker swarm join --token SWMTKN-... 192.168.1.10:2377\n\n# de retour sur le manager\ndocker node ls\ndocker service create --name web --replicas 3 -p 80:80 httpd\ndocker service ps web' },
        { t: 'Les ports du cluster', b: 'Pour que les machines se parlent, ces ports doivent être ouverts entre elles : **2377/tcp** (gestion du cluster), **7946 tcp et udp** (communication entre nœuds), **4789/udp** (réseau overlay des conteneurs).' },
        { t: 'Kubernetes, le standard', b: "**Kubernetes** (K8s) est l'orchestrateur le plus utilisé au monde, plus puissant et plus complexe que Swarm. Côté cerveau (control plane) : l'**API server**, le **scheduler**, **etcd** (la base qui garde l'état du cluster) et le **controller manager**. Sur chaque nœud : le **kubelet**, **kube-proxy** et le moteur de conteneurs. L'unité de base est le **pod**.", en: 'control plane · node · pod · deployment · service', ex: 'k3s est une version légère de Kubernetes, pratique sur des VMs modestes.' },
      ],
      quiz: [
        { k: 'mcq', q: 'Dans un cluster, qui décide sur quelle machine tourne chaque conteneur ?', o: ['Chaque worker, seul', 'Le manager', 'Le DNS', 'Le navigateur'], a: 1, why: 'Le manager planifie ; les workers exécutent.' },
        { k: 'order', q: 'Remets dans l’ordre la mise en place du cluster', steps: ['Installer Ubuntu sur chaque VM', 'Passer chaque VM en mode pont', 'Installer Docker sur les 3 VMs', 'docker swarm init sur le manager', 'docker swarm join sur chaque worker', 'docker service create … --replicas 3'], why: 'On construit de bas en haut : système, réseau, Docker, cluster, puis le service.' },
        { k: 'mcq', q: "Un worker tombe en panne. Que fait l'orchestrateur ?", o: ['Rien, le service est perdu', 'Il relance les conteneurs perdus sur les nœuds restants', 'Il redémarre le manager', "Il supprime l'image"], a: 1, why: "C'est l'auto-réparation : l'état voulu (3 réplicas) est rétabli sur les nœuds encore vivants." },
        { k: 'mcq', q: "Dans Kubernetes, quel composant garde l'état du cluster ?", o: ['kubelet', 'etcd', 'kube-proxy', 'Docker Hub'], a: 1, why: "etcd est la base clé-valeur du control plane : toute la configuration et l'état du cluster y sont stockés." },
        { k: 'tf', q: 'Docker Swarm doit être installé à part, en plus de Docker.', a: false, why: 'Swarm est intégré à Docker : `docker swarm init` suffit.' },
      ],
    },
  ],
  oral: [
    { q: 'Quelle est la différence entre une image et un conteneur Docker ?', a: "L'image est un modèle en lecture seule qui contient un système de base, l'application et ses dépendances ; on la construit à partir d'un Dockerfile. Le conteneur est une instance en cours d'exécution de cette image. On peut lancer plusieurs conteneurs à partir d'une même image.", keys: ['modèle ou instance', 'Dockerfile', 'plusieurs conteneurs'] },
    { q: 'Expliquez votre projet.', a: "Trois VMs Ubuntu sous VirtualBox, sur trois laptops, en mode pont pour avoir chacune une IP sur le même réseau. Docker est installé sur chacune. Une VM est le manager du cluster Swarm (`docker swarm init`) ; les deux autres l'ont rejoint comme workers (`docker swarm join`). On déploie un service web (Apache) avec plusieurs réplicas, répartis automatiquement, et si un worker tombe, ses conteneurs sont relancés ailleurs.", keys: ['3 VMs en pont', 'Docker', 'manager et workers', 'réplicas', 'tolérance aux pannes'] },
    { q: 'Pourquoi utiliser un orchestrateur ?', a: 'Pour gérer automatiquement de nombreux conteneurs sur plusieurs machines : placement, redémarrage en cas de panne (auto-réparation), mise à l’échelle selon la charge, mises à jour progressives sans coupure et répartition du trafic.', keys: ['placement', 'auto-réparation', 'mise à l’échelle', 'mises à jour'] },
    { q: 'Docker Swarm ou Kubernetes ?', a: "Swarm est intégré à Docker et simple à mettre en place : idéal pour un petit cluster ou un TP. Kubernetes est le standard de l'industrie, beaucoup plus riche (pods, deployments, autoscaling, énorme écosystème), mais plus complexe. Pour trois VMs, Swarm suffit ; en entreprise, on trouve surtout Kubernetes.", keys: ['simplicité', 'standard industriel', 'choix justifié'] },
  ],
  res: res.u5,
};

export const u6: Unit = {
  id: 'u6',
  n: 6,
  title: 'Sécurité',
  tag: 'Qui protège quoi, et comment',
  art: 'shield',
  lessons: [
    {
      title: 'Responsabilité partagée et identités',
      cards: [
        { t: 'Les trois objectifs : DIC', b: 'La sécurité protège trois choses. **Disponibilité** : le service répond quand on en a besoin. **Intégrité** : les données ne sont pas modifiées sans autorisation. **Confidentialité** : seules les bonnes personnes y accèdent.', en: 'CIA triad · Confidentiality, Integrity, Availability' },
        { t: 'Le modèle de responsabilité partagée', b: 'Le fournisseur sécurise **le cloud** (datacenters, matériel, hyperviseur, réseau physique). Toi, tu sécurises **ce que tu mets dans le cloud** (données, comptes, configuration). Plus tu montes vers le SaaS, plus le fournisseur en prend, mais tes données et tes accès restent toujours à toi.', w: 'stack', en: 'shared responsibility model' },
        { t: 'Authentification ou autorisation ?', b: "**Authentification** : prouver qui tu es (mot de passe, code, empreinte). **Autorisation** : ce que tu as le droit de faire une fois identifié (lire, modifier, supprimer). On s'authentifie d'abord, on est autorisé ensuite.", en: 'authentication (AuthN) · authorization (AuthZ)' },
        { t: "L'IAM", b: "La **gestion des identités et des accès** : des utilisateurs, des groupes, des **rôles** et des **politiques** qui disent qui peut faire quoi sur quelle ressource. Règle d'or : le **moindre privilège**, donner seulement les droits nécessaires.", en: 'Identity and Access Management · least privilege' },
        { t: 'La MFA', b: "L'**authentification multifacteur** combine au moins deux preuves de nature différente : ce que tu **sais** (mot de passe), ce que tu **as** (téléphone, clé de sécurité), ce que tu **es** (empreinte, visage). Un mot de passe volé ne suffit plus.", en: 'multi-factor authentication (MFA)' },
      ],
      quiz: [
        { k: 'mcq', q: "Entrer son mot de passe, c'est…", o: ["De l'autorisation", "De l'authentification", 'Du chiffrement', 'De la réplication'], a: 1, why: "Prouver son identité = authentification. Les droits viennent ensuite (autorisation)." },
        { k: 'mcq', q: "En IaaS, qui doit appliquer les mises à jour de sécurité de l'OS ?", o: ['Le fournisseur', 'Le client', 'Le courtier', 'Personne'], a: 1, why: "En IaaS, l'OS est sous la responsabilité du client." },
        { k: 'match', q: 'Associe chaque facteur à sa catégorie', pairs: [['Mot de passe', 'Ce que je sais'], ['Téléphone avec un code', "Ce que j'ai"], ['Empreinte digitale', 'Ce que je suis']], why: 'La MFA combine des facteurs de catégories différentes.' },
        { k: 'tf', q: 'Le moindre privilège consiste à donner tous les droits aux administrateurs pour gagner du temps.', a: false, why: "C'est l'inverse : chaque compte reçoit seulement les droits dont il a besoin." },
        { k: 'mcq', q: 'Le service est en panne depuis 3 heures. Quel objectif est touché ?', o: ['Confidentialité', 'Intégrité', 'Disponibilité', 'Authentification'], a: 2, why: "Un service qui ne répond pas, c'est une atteinte à la disponibilité." },
      ],
    },
    {
      title: 'Chiffrement, réseau et menaces',
      cards: [
        { t: 'Chiffrer en transit et au repos', b: "**En transit** : les données qui voyagent sont chiffrées par **TLS** (le S de HTTPS). **Au repos** : les disques, sauvegardes et bases de données sont chiffrés, pour qu'un disque volé soit illisible.", en: 'encryption in transit / at rest' },
        { t: 'Symétrique ou asymétrique ?', b: '**Symétrique** : une seule clé pour chiffrer et déchiffrer (AES), rapide. **Asymétrique** : une paire de clés, une **publique** pour chiffrer et une **privée** pour déchiffrer (RSA, courbes elliptiques). TLS utilise l’asymétrique pour s’entendre sur une clé, puis le symétrique pour le reste.' },
        { t: "Hacher n'est pas chiffrer", b: "Un **hachage** (SHA-256) transforme une donnée en empreinte **irréversible**. On ne stocke jamais un mot de passe en clair ni chiffré : on stocke son hachage, avec un sel et un algorithme lent (bcrypt, Argon2).", en: 'hashing · salt' },
        { t: 'Fermer les portes', b: 'Un **pare-feu** (un « groupe de sécurité » dans le cloud) n’ouvre que les ports nécessaires. Sur ta VM : 22 pour SSH, 80/443 pour le web, les ports du cluster entre tes VMs, et rien d’autre. Pour SSH, préfère les **clés** aux mots de passe.', cmd: 'sudo ufw allow 22/tcp\nsudo ufw allow 80/tcp\nsudo ufw enable\nssh-keygen -t ed25519     # créer une paire de clés SSH' },
        { t: 'Les menaces du cloud', b: 'Les plus fréquentes : **mauvaise configuration** (un stockage laissé public), **identifiants volés**, **API mal protégées**, attaques **DDoS**, menaces internes, et dans le multi-locataire, une fuite entre clients si l’isolation échoue.' },
        { t: 'Où vivent les données ?', b: "Les lois s'appliquent selon le pays : **RGPD** en Europe, **loi 09-08** au Maroc, contrôlée par la CNDP. C'est pourquoi on choisit la **région** du datacenter et on vérifie la conformité du fournisseur. Pour les sauvegardes, la règle **3-2-1** : 3 copies, 2 supports, 1 hors site." },
      ],
      quiz: [
        { k: 'mcq', q: 'Quelle est la bonne façon de stocker un mot de passe ?', o: ['En clair', 'Chiffré avec AES', 'Haché avec un sel (bcrypt, Argon2)', 'Encodé en Base64'], a: 2, why: 'Un hachage salé et lent est irréversible : même en cas de fuite, les mots de passe restent difficiles à retrouver.' },
        { k: 'tf', q: 'Un hachage se « déchiffre » si on possède la clé.', a: false, why: 'Un hachage n’a pas de clé : c’est une empreinte à sens unique.' },
        { k: 'mcq', q: 'Le S de HTTPS protège les données…', o: ['Au repos sur le disque', 'En transit sur le réseau', 'Dans la RAM du serveur', 'Dans les sauvegardes'], a: 1, why: 'TLS chiffre les échanges entre le navigateur et le serveur : en transit.' },
        { k: 'mcq', q: 'Une entreprise découvre que son stockage cloud était ouvert à tout Internet. Quel type de menace ?', o: ['DDoS', 'Mauvaise configuration', 'Panne matérielle', "Virus sur l'hyperviseur"], a: 1, why: "C'est la cause la plus fréquente des fuites dans le cloud : une mauvaise configuration côté client." },
        { k: 'match', q: 'Associe chaque outil à son usage', pairs: [['TLS', 'Chiffrer les échanges'], ['ufw', 'Filtrer les ports'], ['bcrypt', 'Hacher les mots de passe'], ['ssh-keygen', 'Créer une paire de clés']], why: 'Chaque couche a son outil de protection.' },
      ],
    },
  ],
  oral: [
    { q: 'Expliquez le modèle de responsabilité partagée.', a: "La sécurité est partagée entre le fournisseur et le client. Le fournisseur sécurise l'infrastructure du cloud : datacenters, matériel, hyperviseur, réseau physique. Le client sécurise ce qu'il y met : données, identités, configuration, et selon le modèle l'OS et les applications. En IaaS, le client en gère beaucoup ; en SaaS, très peu, mais les données et les accès restent toujours à sa charge.", keys: ['sécurité DU cloud / DANS le cloud', 'varie selon IaaS, PaaS, SaaS', 'données toujours au client'] },
    { q: 'Différence entre authentification et autorisation ?', a: "L'authentification vérifie l'identité (qui es-tu ?) par un mot de passe, un code ou la biométrie, idéalement en MFA. L'autorisation détermine ce que cette identité a le droit de faire (quelles ressources, quelles actions), par des rôles et des politiques IAM. L'authentification vient toujours en premier.", keys: ['qui es-tu ?', 'que peux-tu faire ?', "l'ordre"] },
    { q: 'Quels sont les principaux risques de sécurité dans le cloud ?', a: 'Les mauvaises configurations (stockage public, ports ouverts), le vol d’identifiants, les API non sécurisées, les attaques DDoS, les menaces internes, la perte de données sans sauvegarde, et les risques du multi-locataire. Plus la question légale : où sont stockées les données (RGPD, loi 09-08 au Maroc).', keys: ['mauvaise configuration', 'identifiants', 'API', 'multi-locataire', 'conformité'] },
    { q: 'Comment sécuriseriez-vous les VMs de votre projet ?', a: 'Mises à jour régulières, pare-feu ufw avec seulement les ports utiles (22, 80/443 et les ports Swarm entre nos VMs), SSH par clés plutôt que par mot de passe, un utilisateur non-root avec sudo, des images Docker officielles et à jour, et des sauvegardes.', keys: ['mises à jour', 'pare-feu', 'clés SSH', 'moindre privilège'] },
  ],
  res: res.u6,
};
