import type { Unit } from '../types';
import { res } from './resources';

export const u7: Unit = {
  id: 'u7',
  n: 7,
  title: 'Développer pour le cloud',
  tag: 'API, microservices, CI/CD',
  art: 'code',
  lessons: [
    {
      title: 'API REST et microservices',
      cards: [
        { t: 'Une API, c’est un contrat', b: "Une **API** est une porte d'entrée vers un programme : elle définit quelles demandes on peut faire et ce qu'on reçoit en retour. Dans le cloud, tout passe par des API, même créer une VM.", en: 'Application Programming Interface' },
        { t: 'REST en pratique', b: "Une API **REST** expose des **ressources** par des URL et utilise les méthodes HTTP : **GET** lire, **POST** créer, **PUT/PATCH** modifier, **DELETE** supprimer. Les réponses sont souvent en **JSON**.", en: 'REST · resource · endpoint · JSON', cmd: 'GET    /etudiants        # liste\nGET    /etudiants/42     # un étudiant\nPOST   /etudiants        # créer\nDELETE /etudiants/42     # supprimer' },
        { t: 'Sans état', b: "En REST, chaque requête contient **tout ce qu'il faut** pour être traitée (dont l'identité, via un jeton). Le serveur ne garde pas de mémoire de la conversation : n'importe quel serveur peut répondre, ce qui facilite la montée en charge.", en: 'stateless' },
        { t: 'Monolithe ou microservices ?', b: "Un **monolithe** : toute l'application dans un seul bloc, simple au début mais difficile à faire grandir. Des **microservices** : de petits services indépendants (utilisateurs, paiement, catalogue) qui communiquent par API. Chacun se déploie et grandit seul, souvent dans son propre conteneur.", en: 'monolith · microservices' },
        { t: 'Cloud-native et 12 facteurs', b: "Une application **cloud-native** est pensée pour le cloud : en conteneurs, sans état, configurée par des variables d'environnement, avec des journaux envoyés en flux. La méthode des **12 facteurs** résume ces bonnes pratiques.", en: 'cloud-native · twelve-factor app' },
      ],
      quiz: [
        { k: 'match', q: 'Associe chaque méthode HTTP à son action', pairs: [['GET', 'Lire'], ['POST', 'Créer'], ['PUT', 'Modifier'], ['DELETE', 'Supprimer']], why: 'Les quatre verbes du CRUD en REST.' },
        { k: 'mcq', q: 'Pourquoi le « sans état » aide-t-il à monter en charge ?', o: ['Parce qu’il chiffre les données', "Parce que n'importe quel serveur peut traiter n'importe quelle requête", 'Parce qu’il supprime le DNS', 'Parce qu’il n’utilise pas HTTP'], a: 1, why: "Aucun serveur ne garde de session : on peut en ajouter ou en retirer librement derrière un répartiteur de charge." },
        { k: 'tf', q: 'Dans une architecture microservices, chaque service peut être déployé indépendamment.', a: true, why: "C'est l'intérêt principal : on met à jour ou on fait grandir un service sans toucher aux autres." },
        { k: 'mcq', q: "Une boutique en ligne sépare paiement, catalogue et utilisateurs en services distincts. C'est…", o: ['Un monolithe', 'Des microservices', 'Un hyperviseur', 'Un cloud privé'], a: 1, why: 'Des services indépendants qui communiquent par API = microservices.' },
      ],
    },
    {
      title: 'DevOps, CI/CD, IaC et serverless',
      cards: [
        { t: 'DevOps', b: "Une **culture** qui rapproche les développeurs (Dev) et les équipes d'exploitation (Ops) : automatiser, livrer souvent par petits morceaux, mesurer et corriger vite.", en: 'DevOps' },
        { t: 'CI/CD', b: "**Intégration continue** (CI) : à chaque push, le code est automatiquement construit et testé. **Livraison continue** : il est toujours prêt à être déployé, d'un clic. **Déploiement continu** : il part en production automatiquement si les tests passent.", en: 'Continuous Integration · Continuous Delivery / Deployment', ex: 'GitHub Actions, GitLab CI, Jenkins.' },
        { t: 'Le pipeline', b: 'Les étapes typiques, déclenchées par un `git push` :', cmd: 'git push\n → build    (installer, compiler)\n → test     (tests automatiques)\n → image    (docker build + push)\n → deploy   (docker service update / kubectl apply)' },
        { t: "L'infrastructure en code", b: "**IaC** : on décrit serveurs, réseaux et bases dans des **fichiers versionnés** au lieu de cliquer dans une console. Résultat : reproductible, relisible, annulable avec Git.", en: 'Infrastructure as Code', ex: 'Terraform, Ansible, AWS CloudFormation. Un `docker-compose.yml` suit la même idée.' },
        { t: 'Serverless', b: "Il y a toujours des serveurs, mais **tu ne les gères pas**. Tu écris des **fonctions** déclenchées par des événements (une requête HTTP, un fichier envoyé) ; tu paies à l'exécution, et c'est gratuit quand rien ne tourne.", en: 'serverless · FaaS (Function as a Service)', ex: 'AWS Lambda, Azure Functions, Google Cloud Run functions.' },
      ],
      quiz: [
        { k: 'order', q: 'Remets dans l’ordre les étapes d’un pipeline CI/CD', steps: ['git push', 'Build', 'Tests automatiques', "Construction de l'image Docker", 'Déploiement'], why: 'On ne déploie que ce qui a été construit et testé.' },
        { k: 'mcq', q: 'Terraform sert à…', o: ['Tester du code JavaScript', 'Décrire une infrastructure dans des fichiers', 'Chiffrer des disques', 'Héberger des sites statiques'], a: 1, why: "Terraform est un outil d'infrastructure en code (IaC)." },
        { k: 'tf', q: "« Serverless » veut dire qu'il n'y a aucun serveur.", a: false, why: 'Les serveurs existent, mais le fournisseur les gère entièrement à ta place.' },
        { k: 'mcq', q: 'À chaque push, le code est construit et testé automatiquement. C’est…', o: ["L'intégration continue", 'Le serverless', 'La virtualisation', "L'élasticité"], a: 0, why: 'CI = construire et tester automatiquement chaque changement.' },
        { k: 'mcq', q: 'Une fonction qui redimensionne chaque photo envoyée, facturée à l’exécution. Quel modèle ?', o: ['IaaS', 'Serverless (FaaS)', 'Cloud privé', 'Monolithe'], a: 1, why: 'Déclenchée par un événement, sans serveur à gérer, payée à l’exécution : c’est du FaaS.' },
      ],
    },
  ],
  oral: [
    { q: "Qu'est-ce qu'une API REST ?", a: "Une interface qui expose des ressources par des URL et utilise les méthodes HTTP standard : GET pour lire, POST pour créer, PUT/PATCH pour modifier, DELETE pour supprimer. Elle est sans état : chaque requête contient tout le nécessaire. Les échanges se font souvent en JSON.", keys: ['ressources et URL', 'verbes HTTP', 'sans état', 'JSON'] },
    { q: 'Monolithe ou microservices : avantages et inconvénients ?', a: "Le monolithe est simple à développer, tester et déployer au début, mais devient lourd : tout redéployer pour un petit changement, tout faire grandir ensemble. Les microservices se déploient et grandissent indépendamment et chaque équipe avance seule, mais ils ajoutent de la complexité : réseau, surveillance, cohérence des données, orchestration.", keys: ['simplicité', 'indépendance', 'complexité ajoutée'] },
    { q: 'Expliquez le CI/CD.', a: "L'intégration continue construit et teste automatiquement chaque modification poussée. La livraison continue garde le code toujours prêt à déployer ; le déploiement continu va jusqu'à la mise en production automatique quand les tests passent. Le but : livrer souvent, par petits morceaux, avec moins d'erreurs.", keys: ['CI', 'livraison ou déploiement', 'automatisation', 'petits morceaux'] },
    { q: "Qu'est-ce que le serverless ?", a: "Un modèle où le fournisseur gère entièrement les serveurs : on écrit des fonctions déclenchées par des événements, la mise à l'échelle est automatique et on paie à l'exécution, sans rien payer quand rien ne tourne. Exemple : AWS Lambda. Limites : démarrage à froid, durée d'exécution limitée, dépendance au fournisseur.", keys: ['pas de gestion de serveur', 'événements', "paiement à l'exécution", 'limites'] },
  ],
  res: res.u7,
};

export const u8: Unit = {
  id: 'u8',
  n: 8,
  title: 'Données, stockage et ML',
  tag: 'Où vivent les données, et ce qu’on en fait',
  art: 'db',
  lessons: [
    {
      title: 'Stockage et bases de données',
      cards: [
        { t: 'Bloc, fichier, objet', b: "**Bloc** : un disque brut attaché à une VM, très rapide (Amazon EBS). **Fichier** : des dossiers partagés entre machines (NFS, Amazon EFS). **Objet** : des fichiers avec métadonnées dans des « buckets », accessibles par HTTP, quasi illimité et bon marché (Amazon S3, Azure Blob).", en: 'block · file · object storage' },
        { t: 'SQL', b: "Les bases **relationnelles** rangent les données en **tables** liées entre elles, avec un schéma strict, et garantissent des transactions fiables (**ACID**). Idéal quand la cohérence compte : banque, inscriptions, notes.", en: 'relational database · ACID', ex: 'MySQL, PostgreSQL, Oracle ; dans le cloud : Amazon RDS, Cloud SQL.' },
        { t: 'NoSQL', b: "Des modèles plus souples, sans schéma fixe : **documents** (MongoDB), **clé-valeur** (Redis), **colonnes** (Cassandra), **graphes** (Neo4j). Ils se répartissent facilement sur beaucoup de machines.", en: 'NoSQL · document · key-value · graph' },
        { t: 'Régions et zones', b: "Les fournisseurs ont des **régions** (une zone géographique, par exemple Paris) qui contiennent plusieurs **zones de disponibilité** (des datacenters séparés). Répartir ses serveurs sur plusieurs zones permet de survivre à la panne d'un datacenter.", en: 'region · availability zone (AZ)' },
        { t: 'Le théorème CAP', b: "Un système distribué ne peut garantir à la fois les trois : **Cohérence** (tous voient la même donnée), **Disponibilité** (toujours une réponse), **Tolérance au partitionnement** (survit à une coupure réseau). Comme les coupures arrivent, il faut choisir entre cohérence et disponibilité pendant une coupure.", en: 'CAP: Consistency, Availability, Partition tolerance' },
      ],
      quiz: [
        { k: 'match', q: 'Associe chaque besoin au bon stockage', pairs: [['Le disque système d’une VM', 'Bloc'], ['Un dossier partagé entre serveurs', 'Fichier'], ['Des millions de photos d’utilisateurs', 'Objet']], why: 'Bloc = disque, fichier = partage, objet = gros volume accessible par HTTP.' },
        { k: 'mcq', q: 'Pour les virements d’une banque, quel type de base ?', o: ['Relationnelle (SQL)', 'Graphe', 'Cache clé-valeur', 'Stockage objet'], a: 0, why: 'Les transactions ACID garantissent qu’un virement est complet ou annulé, jamais à moitié.' },
        { k: 'tf', q: 'Une région cloud contient en général plusieurs datacenters séparés.', a: true, why: 'Ce sont les zones de disponibilité : on y répartit les serveurs pour tolérer une panne.' },
        { k: 'mcq', q: 'Selon CAP, pendant une coupure réseau, il faut choisir entre…', o: ['Cohérence et disponibilité', 'SQL et NoSQL', 'Prix et vitesse', 'IaaS et SaaS'], a: 0, why: 'La tolérance au partitionnement est obligatoire ; on arbitre entre cohérence et disponibilité.' },
      ],
    },
    {
      title: 'Big data et machine learning',
      cards: [
        { t: 'Pourquoi le ML aime le cloud', b: "Entraîner un modèle demande beaucoup de **calcul** (GPU) et de **données**, mais seulement pendant un moment. Le cloud loue des GPU à l'heure et stocke les données à bas prix : pas besoin d'acheter des machines qui dormiraient ensuite." },
        { t: 'Le pipeline ML', b: 'Les étapes d’un projet de machine learning, de la donnée brute à la prédiction :', cmd: '1. Collecter les données\n2. Nettoyer et préparer\n3. Entraîner le modèle\n4. Évaluer (sur des données jamais vues)\n5. Déployer (souvent derrière une API)\n6. Surveiller et réentraîner', en: 'ML pipeline · MLOps' },
        { t: "L'exemple du cours", b: "Prédire le **prix de location** d'un logement selon la **zone**, la surface, le nombre de pièces. Les données viennent d'annonces, sont nettoyées, servent à entraîner une régression, puis le modèle est déployé dans le cloud et répond via une API : on envoie les caractéristiques, on reçoit un prix estimé.", note: 'Exemple ML du cours : prix de location par zone.' },
        { t: 'Les services ML du cloud', b: "Les fournisseurs proposent des plateformes ML gérées pour préparer les données, entraîner, déployer et surveiller : **Amazon SageMaker**, **Google Vertex AI**, **Azure Machine Learning**. Pour les grosses données : Spark, BigQuery, des data lakes sur stockage objet.", en: 'managed ML platform · data lake' },
      ],
      quiz: [
        { k: 'order', q: 'Remets dans l’ordre le pipeline ML', steps: ['Collecter les données', 'Nettoyer et préparer', 'Entraîner le modèle', 'Évaluer', 'Déployer derrière une API', 'Surveiller et réentraîner'], why: 'On ne déploie que ce qui a été évalué, puis on surveille la qualité dans le temps.' },
        { k: 'mcq', q: 'Pourquoi entraîner un modèle dans le cloud plutôt que sur un PC ?', o: ['Le cloud rend le modèle plus intelligent', 'On loue des GPU puissants seulement le temps nécessaire', 'Les PC ne savent pas faire de calculs', 'C’est obligatoire légalement'], a: 1, why: 'Le cloud donne une puissance élastique, payée à l’usage.' },
        { k: 'match', q: 'Associe chaque service à son fournisseur', pairs: [['SageMaker', 'AWS'], ['Vertex AI', 'Google Cloud'], ['Azure Machine Learning', 'Microsoft']], why: 'Chaque grand fournisseur a sa plateforme ML gérée.' },
        { k: 'tf', q: 'On évalue un modèle sur les mêmes données que celles qui ont servi à l’entraîner.', a: false, why: 'Il faut des données jamais vues, sinon on mesure la mémoire du modèle et non sa capacité à généraliser.' },
      ],
    },
  ],
  oral: [
    { q: 'Différence entre stockage bloc, fichier et objet ?', a: "Le bloc est un disque brut attaché à une machine, rapide, pour un OS ou une base (EBS). Le fichier est une arborescence partagée entre plusieurs machines (NFS, EFS). L'objet stocke des fichiers avec métadonnées dans des buckets, accessibles par HTTP, quasi illimité et peu cher, idéal pour les médias et les sauvegardes (S3).", keys: ['bloc = disque', 'fichier = partage', 'objet = HTTP et volume'] },
    { q: 'SQL ou NoSQL : comment choisir ?', a: "SQL quand les données sont structurées et liées et que la cohérence est critique (transactions ACID) : banque, inscriptions. NoSQL quand le schéma change souvent, les volumes sont énormes ou il faut répartir sur beaucoup de machines : journaux, catalogues, cache, réseaux sociaux.", keys: ['structure', 'ACID', 'volume et répartition', 'exemples'] },
    { q: 'Comment le cloud aide-t-il un projet de machine learning ?', a: "Il fournit du calcul élastique (GPU à l'heure) pour l'entraînement, un stockage bon marché pour les données, des plateformes gérées (SageMaker, Vertex AI) pour tout le pipeline, et un déploiement facile du modèle derrière une API qui grandit avec la demande. Exemple : prédire un prix de location selon la zone.", keys: ['GPU à la demande', 'stockage', 'plateformes gérées', 'déploiement par API'] },
    { q: 'Expliquez le théorème CAP.', a: "Un système distribué ne peut garantir simultanément la cohérence, la disponibilité et la tolérance au partitionnement. Les coupures réseau étant inévitables, on choisit, pendant une coupure, entre la cohérence (refuser de répondre plutôt que répondre faux) et la disponibilité (répondre, quitte à donner une donnée ancienne).", keys: ['C, A, P', 'P inévitable', 'arbitrage C ou A'] },
  ],
  res: res.u8,
};

export const u9: Unit = {
  id: 'u9',
  n: 9,
  title: 'Exploitation et coûts',
  tag: 'Disponibilité, élasticité, argent',
  art: 'gauge',
  lessons: [
    {
      title: 'Disponibilité et montée en charge',
      cards: [
        { t: 'Le SLA', b: "Un **accord de niveau de service** : le contrat où le fournisseur promet une disponibilité (99,9 %, 99,99 %…) et prévoit des compensations s'il ne la tient pas. Chaque « 9 » en plus divise le temps de panne autorisé par dix.", en: 'Service Level Agreement' },
        { t: 'Combien de pannes par an ?', b: 'Choisis un niveau et regarde le temps d’arrêt autorisé :', w: 'sla' },
        { t: 'Vertical ou horizontal ?', b: "**Vertical** (scale up) : une machine plus grosse, plus de CPU et de RAM. Simple, mais limité et souvent avec un redémarrage. **Horizontal** (scale out) : plus de machines, derrière un répartiteur de charge. Quasi sans limite, et c'est ce que fait un cluster Swarm avec ses réplicas.", en: 'vertical / horizontal scaling · load balancer' },
        { t: 'Le point unique de défaillance', b: "Un **SPOF** est un élément dont la panne arrête tout. La **haute disponibilité** consiste à les supprimer : plusieurs réplicas, plusieurs zones, des sauvegardes. Dans le TP, un seul manager est un SPOF : Swarm recommande 3 managers en production.", en: 'single point of failure · high availability' },
        { t: 'RTO et RPO', b: "Pour un plan de reprise après sinistre. **RTO** : en combien de temps le service doit revenir. **RPO** : combien de données on accepte de perdre, en temps (une sauvegarde par heure → RPO d'une heure).", en: 'Recovery Time / Point Objective' },
        { t: 'Surveiller', b: 'On ne répare bien que ce qu’on voit : **métriques** (CPU, RAM, temps de réponse), **journaux** et **alertes**. Outils courants : Prometheus pour collecter, Grafana pour les tableaux de bord.', en: 'monitoring · observability' },
      ],
      quiz: [
        { k: 'mcq', q: 'Un SLA de 99,9 % autorise environ combien de panne par an ?', o: ['5 minutes', '52 minutes', '8 h 46 min', '3 jours'], a: 2, why: '0,1 % de 8 760 heures ≈ 8,76 h, soit environ 8 h 46 min.' },
        { k: 'mcq', q: 'Ajouter deux serveurs derrière un répartiteur de charge, c’est…', o: ['Scale up (vertical)', 'Scale out (horizontal)', 'Un SLA', 'Un RPO'], a: 1, why: 'Plus de machines = horizontal. Une machine plus grosse = vertical.' },
        { k: 'tf', q: 'Dans le cluster du TP, le manager unique est un point unique de défaillance.', a: true, why: "S'il tombe, plus personne ne pilote le cluster. D'où la recommandation de 3 managers en production." },
        { k: 'mcq', q: 'Une sauvegarde par jour, à minuit. Panne à 23 h. Quel RPO ?', o: ['1 heure', '23 heures, soit jusqu’à 24 h de données perdues', '0', '1 minute'], a: 1, why: 'Le RPO mesure les données perdues : ici, tout ce qui s’est passé depuis minuit.' },
      ],
    },
    {
      title: 'Coûts et migration',
      cards: [
        { t: 'CapEx ou OpEx ?', b: "**CapEx** : acheter ses serveurs, un gros investissement au départ. **OpEx** : louer, une dépense de fonctionnement mensuelle qui suit l'usage. Le cloud transforme du CapEx en OpEx : pas besoin d'acheter pour le pic.", en: 'capital / operational expenditure' },
        { t: 'Les modèles de prix', b: "**À la demande** : à l'heure, sans engagement, le plus cher à l'unité. **Réservé** : engagement sur 1 ou 3 ans, grosse réduction. **Spot** : capacité inutilisée vendue à prix cassé, mais reprise à tout moment. Plus **le niveau gratuit** pour apprendre.", en: 'on-demand · reserved · spot · free tier' },
        { t: 'Le SaaS, toujours plus cher ?', b: "Pas forcément. L'abonnement SaaS paraît cher, mais il inclut le matériel, les mises à jour, la sécurité et le support. On compare le **coût total de possession** (TCO), pas seulement la facture.", en: 'Total Cost of Ownership', note: 'Nuance à « SaaS plus cher » dans les notes : tout dépend de ce que tu comptes.' },
        { t: 'Le verrouillage', b: "Plus on utilise de services propres à un fournisseur, plus il est difficile d'en partir : c'est le **vendor lock-in**. Les conteneurs, Kubernetes et Terraform aident à rester portable. Certains choisissent le **multi-cloud**.", en: 'vendor lock-in · multi-cloud' },
        { t: 'Migrer vers le cloud', b: "Les stratégies classiques, souvent appelées « les R » : **réhéberger** (copier tel quel, lift-and-shift), **replateformer** (petits ajustements), **refactoriser** (réécrire en cloud-native), **racheter** (passer à un SaaS), **retirer**, **conserver**.", en: 'rehost · replatform · refactor · repurchase · retire · retain' },
      ],
      quiz: [
        { k: 'mcq', q: 'Un calcul de nuit qui peut être interrompu et relancé. Quel tarif ?', o: ['À la demande', 'Réservé 3 ans', 'Spot', 'Dédié'], a: 2, why: "Le spot est très bon marché et convient aux tâches qui tolèrent l'interruption." },
        { k: 'match', q: 'Associe chaque stratégie de migration à sa description', pairs: [['Réhéberger', 'Copier tel quel sur des VMs'], ['Refactoriser', 'Réécrire en cloud-native'], ['Racheter', 'Passer à un SaaS']], why: 'Du moins au plus d’effort : réhéberger, replateformer, refactoriser.' },
        { k: 'tf', q: 'Le cloud transforme des dépenses d’investissement (CapEx) en dépenses de fonctionnement (OpEx).', a: true, why: "On loue à l'usage au lieu d'acheter du matériel à l'avance." },
        { k: 'mcq', q: "Une entreprise utilise 15 services propres à un seul fournisseur et n'arrive plus à partir. C'est…", o: ["L'élasticité", 'Le verrouillage fournisseur', 'Le multi-cloud', 'Le serverless'], a: 1, why: 'Le vendor lock-in : la dépendance aux services propriétaires.' },
      ],
    },
  ],
  oral: [
    { q: "Qu'est-ce qu'un SLA ? Donnez des ordres de grandeur.", a: "Un accord de niveau de service : l'engagement contractuel du fournisseur sur la disponibilité, avec des compensations s'il n'est pas tenu. 99,9 % autorise environ 8 h 46 min de panne par an, 99,99 % environ 52 minutes, 99,999 % environ 5 minutes.", keys: ['contrat', 'disponibilité', 'ordres de grandeur'] },
    { q: 'Scalabilité verticale ou horizontale ?', a: "Verticale : augmenter les ressources d'une machine (CPU, RAM). Simple, mais limité, et souvent avec une interruption. Horizontale : ajouter des machines derrière un répartiteur de charge. Plus résilient et quasi illimité, mais l'application doit être sans état. Le cloud et les orchestrateurs favorisent l'horizontal.", keys: ['up ou out', 'limites', 'sans état', 'répartiteur'] },
    { q: 'Le cloud est-il toujours moins cher ?', a: "Non. Il évite l'investissement initial et facture à l'usage, ce qui est idéal pour une charge variable ou un projet qui démarre. Pour une charge stable et forte sur des années, posséder ses serveurs peut coûter moins cher. Il faut comparer le coût total de possession et optimiser : instances réservées, spot, extinction des ressources inutilisées (c'est le FinOps).", keys: ['dépend de la charge', 'TCO', 'optimisations'] },
    { q: 'Quels sont les risques du passage au cloud ?', a: "La dépendance au fournisseur (lock-in), la dépendance à Internet, la localisation des données et la conformité (RGPD, loi 09-08), les coûts qui dérapent sans surveillance, et la sécurité partagée, qui demande de bien configurer sa partie.", keys: ['lock-in', 'réseau', 'conformité', 'coûts', 'sécurité'] },
  ],
  res: res.u9,
};

export const u10: Unit = {
  id: 'u10',
  n: 10,
  title: 'Examen final',
  tag: 'Tout le cours, en mode examen',
  art: 'trophy',
  lessons: [
    {
      title: 'Révision générale, partie 1',
      cards: [
        { t: 'Prêt pour le grand mélange ?', b: "Cette dernière étape mélange tout le cours. Une erreur n'est pas un échec : la question revient à la fin, jusqu'à ce que tu la réussisses. Lis bien chaque « Pourquoi ? »." },
        { t: 'Le fil rouge à raconter', b: "Si le prof dit « résumez le cours », raconte cette histoire : du mainframe au service loué à la demande (NIST, 5 caractéristiques) → grâce à la virtualisation, puis aux conteneurs orchestrés → proposé en IaaS, PaaS, SaaS, FaaS ou CaaS → dans un cloud public, privé, hybride, ou tout près de l'utilisateur (edge, fog) → protégé à chaque couche (sécurité partagée, gouvernance) → avec un coût à maîtriser (TCO, FinOps) → chez AWS, Azure, Google ou avec OpenStack → capable de grandir et de survivre aux pannes → et porté aujourd'hui par le Big Data et l'IA." },
      ],
      quiz: [
        { k: 'mcq', q: 'Quel port utilise HTTPS ?', o: ['22', '53', '80', '443'], a: 3, why: '443 = HTTPS ; 80 = HTTP ; 22 = SSH ; 53 = DNS.' },
        { k: 'mcq', q: 'Quelle caractéristique du NIST correspond au paiement à l’usage ?', o: ['Élasticité', 'Service mesuré', 'Mutualisation', 'Libre-service'], a: 1, why: 'Service mesuré = consommation mesurée et facturée à l’usage.' },
        { k: 'match', q: 'Associe chaque exemple à son modèle', pairs: [['Microsoft 365', 'SaaS'], ['Google App Engine', 'PaaS'], ['Azure Virtual Machines', 'IaaS']], why: 'Logiciel fini, plateforme pour le code, VM brute.' },
        { k: 'mcq', q: 'VirtualBox est un hyperviseur de…', o: ['Type 1', 'Type 2', 'Type 3', "Ce n'est pas un hyperviseur"], a: 1, why: 'Il s’installe sur un OS existant : type 2.' },
        { k: 'tf', q: 'Un conteneur démarre généralement plus vite qu’une VM.', a: true, why: "Il n'a pas d'OS complet à démarrer." },
        { k: 'mcq', q: "Quelle commande crée un cluster Swarm sur le manager ?", o: ['docker swarm join', 'docker swarm init', 'docker run --cluster', 'kubectl init'], a: 1, why: '`init` sur le manager, `join` sur les workers.' },
      ],
    },
    {
      title: 'Révision générale, partie 2',
      cards: [
        { t: 'Dernière ligne droite', b: 'Sécurité, développement, données et coûts. Après ce quiz, passe à l’**Oral blanc** : c’est l’entraînement le plus proche du vrai examen.' },
      ],
      quiz: [
        { k: 'mcq', q: "Prouver qui on est, c'est…", o: ["L'autorisation", "L'authentification", 'Le chiffrement', "L'audit"], a: 1, why: "Authentification = identité ; autorisation = droits." },
        { k: 'mcq', q: 'En SaaS, qui reste responsable des comptes utilisateurs et des données ?', o: ['Le fournisseur', 'Le client', 'Le courtier', 'Le transporteur'], a: 1, why: 'Même en SaaS, les données et les accès restent au client.' },
        { k: 'match', q: 'Associe chaque notion à sa définition', pairs: [['CI', 'Build et tests à chaque push'], ['IaC', "L'infrastructure décrite en fichiers"], ['Serverless', 'Des fonctions sans serveur à gérer']], why: 'Trois piliers du développement cloud.' },
        { k: 'mcq', q: 'Des millions de photos d’utilisateurs, accessibles par HTTP : quel stockage ?', o: ['Bloc', 'Fichier', 'Objet', 'RAM'], a: 2, why: 'Le stockage objet (S3, Blob) est fait pour les gros volumes de fichiers accessibles par HTTP.' },
        { k: 'mcq', q: 'Passer de 2 à 6 serveurs derrière un répartiteur, c’est…', o: ['Vertical', 'Horizontal', 'Un SLA', 'Du CapEx'], a: 1, why: 'Ajouter des machines = scalabilité horizontale.' },
        { k: 'tf', q: '99,99 % de disponibilité autorise environ 52 minutes de panne par an.', a: true, why: '0,01 % de 525 600 minutes ≈ 52,6 minutes.' },
      ],
    },
  ],
  oral: [],
  res: res.u10,
};
