// New lessons for chapters 7 to 9 of the course (offers, scaling, trends) and for the final exam.
import type { Lesson } from '../types';
import { match, mcq, order, table, tf } from './make';

// ---------------- Chapter 7 ----------------
export const market: Lesson = {
  id: 'o1',
  title: 'Les acteurs du marché',
  expert: true,
  cards: [
    { t: 'Les trois géants', b: '**AWS** : le premier arrivé (2006) et le catalogue le plus large. **Microsoft Azure** : très fort dans les entreprises qui utilisent déjà Windows et Microsoft 365. **Google Cloud** : réputé pour les données, l’IA et Kubernetes, qu’il a créé. On les appelle les **hyperscalers**.', en: 'hyperscaler' },
    { t: 'Leur poids', b: 'Au **3e trimestre 2026**, selon Synergy Research : AWS environ **26 %**, Microsoft **19 %**, Google **16 %**. À eux trois, plus de 60 % du marché mondial.', plus: 'La tendance vaut plus que le chiffre : un an plus tôt, c’était 29, 20 et 13 %. AWS grandit toujours, mais moins vite que le marché. Donne toujours **la date et la source** d’une part de marché.', en: 'market share' },
    { t: 'Les autres', b: '**Oracle** (bases de données, IA), **IBM** et **Red Hat** (hybride), **Alibaba Cloud** (Asie). En Europe : **OVHcloud** et **Scaleway** en France, **Hetzner** en Allemagne. Et de nouveaux loueurs de GPU comme **CoreWeave**.', plus: 'Pour le Maroc : Oracle a ouvert une région publique à **Casablanca** en avril 2026. Il existe aussi des hébergeurs marocains, un argument quand les données doivent rester dans le pays.' },
    { t: 'Régions et zones', b: 'Une **région** est un lieu géographique avec plusieurs datacenters. Une **zone de disponibilité** est un ou plusieurs datacenters isolés dans cette région. On choisit la région selon 4 critères : **loi, latence, prix, services disponibles**.', ex: 'Pour des utilisateurs marocains, les régions d’Espagne ou de France sont proches. Vérifie d’abord ce que la loi 09-08 permet pour tes données.', en: 'region · availability zone' },
    { t: 'Comment comparer des offres', b: 'Ne réponds jamais « le meilleur, c’est X ». Compare sur des critères : **services** dont j’ai besoin, **prix complet**, **région**, **conformité**, **compétences** de l’équipe, **facilité de départ**, **support**.', plus: 'La méthode qui impressionne : une **matrice pondérée**. On donne un poids à chaque critère, une note à chaque offre, on multiplie et on additionne. Tu reconnais une **somme pondérée**, comme en optimisation multicritère !', en: 'weighted decision matrix' },
  ],
  quiz: [
    match('Associe chaque fournisseur à sa force', [['AWS', 'Le catalogue le plus large'], ['Azure', 'Les entreprises déjà chez Microsoft'], ['Google Cloud', 'Données, IA et Kubernetes'], ['OVHcloud', 'Un acteur européen']], 'Aucun n’est le meilleur partout.'),
    order('Classe par part de marché, fin 2026', ['AWS', 'Microsoft', 'Google'], 'Environ 26, 19 et 16 % au troisième trimestre 2026.'),
    mcq('Quel critère n’aide pas à choisir une région ?', ['La latence', 'La loi applicable', 'La couleur du logo', 'Le prix'], 2, 'Loi, latence, prix et services disponibles.'),
    tf('Une région contient en général plusieurs zones de disponibilité.', true, 'On répartit ses serveurs sur plusieurs zones pour survivre à la panne d’un datacenter.'),
    mcq('Critères : prix (poids 0,6) et conformité (0,4). L’offre A a 5 et 10. Son score ?', ['7', '7,5', '15', '6'], 0, '0,6 × 5 + 0,4 × 10 = 3 + 4 = 7.'),
  ],
};

export const catalog: Lesson = {
  id: 'o2',
  title: 'AWS, Azure, Google, OpenStack : la table de traduction',
  expert: true,
  cards: [
    { t: 'Même service, autre nom', b: 'Apprends une colonne, et tu connais les autres :', tb: { h: ['Besoin', 'AWS', 'Azure', 'Google Cloud'], r: [['Machines virtuelles', 'EC2', 'Virtual Machines', 'Compute Engine'], ['Stockage objet', 'S3', 'Blob Storage', 'Cloud Storage'], ['Disque de VM', 'EBS', 'Managed Disks', 'Persistent Disk'], ['Kubernetes', 'EKS', 'AKS', 'GKE'], ['Fonctions', 'Lambda', 'Azure Functions', 'Cloud Run functions'], ['Base SQL gérée', 'RDS', 'Azure SQL Database', 'Cloud SQL'], ['Base NoSQL', 'DynamoDB', 'Cosmos DB', 'Firestore'], ['Réseau privé', 'VPC', 'Virtual Network', 'VPC'], ['Identités', 'IAM', 'Entra ID', 'Cloud IAM'], ['Supervision', 'CloudWatch', 'Azure Monitor', 'Cloud Monitoring']] } },
    { t: 'OpenStack', b: 'Un ensemble de logiciels **libres** pour construire son propre cloud IaaS, privé ou public. Lancé en **2010** par la NASA et Rackspace. C’est l’équivalent, chez toi, de ce que propose un AWS.', en: 'open source IaaS' },
    { t: 'Les composants d’OpenStack', b: 'Chaque projet a un nom et un équivalent AWS :', tb: { h: ['Projet', 'Rôle', 'Comme chez AWS'], r: [['Nova', 'Calcul, les VMs', 'EC2'], ['Neutron', 'Réseau', 'VPC'], ['Cinder', 'Stockage bloc', 'EBS'], ['Swift', 'Stockage objet', 'S3'], ['Glance', 'Images de VM', 'AMI'], ['Keystone', 'Identités', 'IAM'], ['Horizon', 'Interface web', 'La console'], ['Heat', 'Infrastructure en code', 'CloudFormation']] } },
    { t: 'Créer une VM avec OpenStack', b: 'Tu cliques dans **Horizon** → **Keystone** vérifie qui tu es → **Nova** choisit un serveur → **Glance** fournit l’image → **Neutron** branche le réseau → **Cinder** attache le disque → la VM démarre.', cmd: 'openstack server create \\\n  --image ubuntu-24.04 --flavor m1.small \\\n  --network prive --key-name ma-cle  web1', plus: 'Raconter ce trajet prouve que tu as compris ce qui se passe **derrière** le bouton « Créer » de n’importe quel cloud.' },
    { t: 'OpenStack ou cloud public ?', b: 'OpenStack : **contrôle**, données chez toi, pas de licence. Mais il faut **une équipe** pour l’installer, le mettre à jour et le réparer. Le cloud public : rien à exploiter, mais dépendance et facture.', plus: 'Le sujet est redevenu chaud : depuis le rachat de **VMware par Broadcom** (fin 2023) et ses nouvelles licences, beaucoup d’entreprises étudient des alternatives comme OpenStack ou Proxmox.' },
  ],
  quiz: [
    match('Traduis d’AWS vers Google Cloud', [['EC2', 'Compute Engine'], ['S3', 'Cloud Storage'], ['EKS', 'GKE'], ['RDS', 'Cloud SQL']], 'Quatre services que tout ingénieur cloud reconnaît.'),
    match('Associe chaque composant d’OpenStack à son rôle', [['Nova', 'Machines virtuelles'], ['Neutron', 'Réseau'], ['Swift', 'Stockage objet'], ['Keystone', 'Identités']], 'Keystone = la clé. Neutron = le réseau. Swift = l’objet.'),
    order('Remets dans l’ordre la création d’une VM OpenStack', ['Demande dans Horizon', 'Keystone vérifie l’identité', 'Nova choisit un serveur', 'Glance fournit l’image', 'La VM démarre'], 'Entre l’image et le démarrage, Neutron branche le réseau et Cinder le disque.'),
    mcq('Quel composant d’OpenStack correspond à Amazon EBS ?', ['Swift', 'Glance', 'Heat', 'Cinder'], 3, 'Cinder = bloc, comme EBS. Swift = objet, comme S3.'),
    tf('OpenStack est gratuit, donc il ne coûte rien à une entreprise.', false, 'Pas de licence, mais du matériel et surtout une équipe pour l’exploiter.'),
    table('AWS, Azure ou Google ?', ['AWS', 'Azure', 'Google'], [['Lambda', 0], ['Blob Storage', 1], ['BigQuery', 2], ['DynamoDB', 0], ['Entra ID', 1]], 'BigQuery est l’entrepôt de données de Google.'),
  ],
};

export const pricing: Lesson = {
  id: 'o3',
  title: 'La tarification sans surprise',
  expert: true,
  cards: [
    { t: 'On paie quoi ?', b: 'Trois familles : le **calcul** (par seconde ou par heure), le **stockage** (par Go et par mois) et le **réseau** (surtout les données qui **sortent**). Plus les requêtes, les licences et le support.' },
    { t: 'Quatre façons d’acheter une VM', b: 'Du plus souple au moins cher :', tb: { h: ['Formule', 'Remise', 'Pour quoi ?'], r: [['À la demande', 'Aucune', 'Tests, charge inconnue'], ['Engagement 1 ou 3 ans', 'Jusqu’à 72 %', 'Charge stable'], ['Spot', 'Jusqu’à 90 %', 'Calcul interruptible'], ['Serveur dédié', 'Plus cher', 'Licences, conformité']] }, plus: 'Ce sont les maximums annoncés par AWS, pas des moyennes. En Spot, AWS prévient **2 minutes** avant de reprendre la machine : il faut sauvegarder son avancement régulièrement (checkpoint).', en: 'on-demand · Savings Plans · Spot' },
    { t: 'Le piège : la sortie des données', b: 'Entrer dans le cloud est gratuit, **en sortir est payant**. Chez AWS, les 100 premiers Go par mois sont offerts, puis comptez environ **0,09 $ par Go** au premier palier.', ex: '1 000 Go envoyés aux utilisateurs : (1 000 − 100) × 0,09 = **81 $**.', plus: 'C’est aussi une forme de **verrouillage** : plus tu as de données, plus partir coûte cher. On parle de **gravité des données** : les applications viennent là où sont les données.', en: 'egress fees · data gravity' },
    { t: 'Les classes de stockage', b: '**Chaud** : lu souvent, cher à garder. **Froid** : lu rarement, moins cher. **Archive** : très bon marché, mais il faut parfois attendre des heures pour relire. Une **règle de cycle de vie** déplace les fichiers toute seule.', ex: 'Journaux : 30 jours en chaud, un an en froid, puis archive ou suppression.', en: 'hot · cool · archive · lifecycle policy' },
    { t: 'Estimer avant de lancer', b: 'Utilise la **calculatrice** du fournisseur, liste calcul + stockage + réseau, ajoute une marge, et crée une **alerte de budget** le premier jour. Elle t’avertit, mais ne coupe rien toute seule.', plus: 'Compte étudiant : active la MFA et une alerte à 1 $ avant toute chose. Les grosses factures surprises viennent presque toujours d’une clé volée ou d’un service oublié.', en: 'pricing calculator · budget alert' },
  ],
  quiz: [
    table('Quelle formule d’achat ?', ['À la demande', 'Engagement', 'Spot'], [['Un site stable depuis 3 ans', 1], ['Un test de deux jours', 0], ['Un rendu 3D qu’on peut reprendre', 2], ['Une base allumée 24 h/24', 1], ['Une charge encore inconnue', 0]], 'Stable : engagement. Interruptible : Spot. Inconnu : à la demande.'),
    mcq('600 Go sortent dans le mois, 100 Go gratuits, 0,09 $ par Go. Coût ?', ['54 $', '45 $', '9 $', '0 $'], 1, '(600 − 100) × 0,09 = 45 $.'),
    mcq('Que se passe-t-il quand AWS reprend une instance Spot ?', ['Rien, elle est garantie', 'Elle devient gratuite', 'Elle s’arrête, avec 2 minutes de préavis', 'Elle double de taille'], 2, 'D’où l’importance de sauvegarder l’avancement du calcul.'),
    tf('Une alerte de budget arrête automatiquement les services.', false, 'Elle prévient. Pour couper, il faut l’automatiser soi-même.'),
    order('Classe du stockage le plus cher à garder au moins cher', ['Chaud', 'Froid', 'Archive'], 'Moins on lit les données, moins leur stockage coûte, mais plus la relecture est lente ou chère.'),
  ],
};

// ---------------- Chapter 8 ----------------
export const scaling: Lesson = {
  id: 'r1',
  title: 'Load balancing et auto-scaling',
  expert: true,
  cards: [
    { t: 'Le répartiteur de charge', b: 'Il reçoit toutes les requêtes et les distribue entre plusieurs serveurs. Il **vérifie leur santé** et retire ceux qui ne répondent plus. L’utilisateur ne voit qu’une seule adresse.', en: 'load balancer · health check' },
    { t: 'Couche 4 ou couche 7 ?', b: '**L4** regarde l’adresse IP et le port : très rapide, mais aveugle au contenu. **L7** comprend HTTP : il peut envoyer `/api` vers un groupe et `/images` vers un autre.', ex: 'AWS : Network Load Balancer (L4) et Application Load Balancer (L7).', en: 'L4 / L7 load balancing' },
    { t: 'Comment il choisit', b: '**Tourniquet** : chacun son tour. **Pondéré** : plus de requêtes aux gros serveurs. **Moins de connexions** : au serveur le moins occupé. **Hachage de l’IP** : le même client va toujours au même serveur.', plus: 'Attention aux **sessions collantes** : si l’état est gardé dans un serveur, il disparaît avec lui. La bonne solution est de sortir l’état dans un cache partagé comme Redis, pour que tous les serveurs soient interchangeables.', en: 'round robin · least connections · sticky session' },
    { t: 'L’auto-scaling, réglage par réglage', b: 'Un **minimum**, un **maximum**, et une **règle**. Exemple : entre 2 et 10 serveurs, viser 60 % de CPU. Il peut être **réactif** (selon la charge), **planifié** (chaque lundi à 8 h) ou **prédictif**.', en: 'reactive · scheduled · predictive scaling' },
    { t: 'La formule de Kubernetes', b: 'Le HPA calcule : **copies voulues = copies actuelles × mesure ÷ cible**, arrondi au-dessus. Avec 4 pods à 90 % de CPU et une cible de 60 % : 4 × 90 ÷ 60 = **6 pods**.', cmd: 'kubectl autoscale deployment web \\\n  --cpu-percent=60 --min=2 --max=10', plus: 'Le danger est l’**oscillation** : on ajoute, on retire, on ajoute… On l’évite avec un temps d’attente avant de réduire. Kubernetes attend 5 minutes par défaut avant de retirer des pods.', en: 'cooldown · stabilization window · flapping' },
    { t: 'Combien de serveurs ? La loi de Little', b: '**Requêtes en cours = débit × durée.** À 200 requêtes par seconde de 0,5 s chacune, il y en a **100 en même temps**. Si un serveur en traite 25, il en faut 4, plus une marge.', plus: 'Cette loi simple vient de la théorie des files d’attente. Elle dit aussi que diviser la durée par deux divise par deux les serveurs nécessaires : **optimiser le code est une forme de mise à l’échelle**.', en: 'Little’s law' },
    { t: 'Et la base de données ?', b: 'C’est souvent elle qui bloque, car elle garde l’état. Quatre remèdes, dans l’ordre : **cache** (Redis), **réplicas en lecture**, machine **plus grosse**, puis **partitionnement** des données sur plusieurs bases. Pour les fichiers : un **CDN**, proche des utilisateurs.', en: 'cache · read replica · sharding · CDN' },
  ],
  quiz: [
    mcq('3 pods tournent à 80 % de CPU, la cible est 40 %. Combien de pods veut le HPA ?', ['4', '5', '12', '6'], 3, '3 × 80 ÷ 40 = 6.'),
    table('Couche 4 ou couche 7 ?', ['L4', 'L7'], [['Regarde seulement IP et port', 0], ['Envoie /api vers un autre groupe', 1], ['Lit les en-têtes HTTP', 1], ['Le plus rapide', 0]], 'L4 voit l’enveloppe, L7 lit la lettre.'),
    mcq('100 requêtes par seconde, 0,3 s chacune. Combien en même temps ?', ['30', '300', '33', '3'], 0, 'Loi de Little : 100 × 0,3 = 30.'),
    tf('Garder la session dans la mémoire d’un serveur facilite la montée en charge.', false, 'Si ce serveur disparaît, la session aussi. On la met dans un cache partagé.'),
    order('Remets dans l’ordre les remèdes pour une base trop lente', ['Ajouter un cache', 'Ajouter des réplicas en lecture', 'Agrandir la machine', 'Partitionner les données'], 'Du plus simple au plus complexe. Le partitionnement est difficile à défaire.'),
    match('Associe chaque type d’auto-scaling à son exemple', [['Réactif', 'Le CPU dépasse 60 %'], ['Planifié', 'Chaque lundi à 8 h'], ['Prédictif', 'Un modèle prévoit le pic']], 'On les combine souvent.'),
  ],
};

export const resilience: Lesson = {
  id: 'r2',
  title: 'Résilience : survivre aux pannes',
  expert: true,
  cards: [
    { t: 'Le principe', b: '« Tout tombe en panne, tout le temps », dit Werner Vogels, le directeur technique d’Amazon. La question n’est donc pas **si**, mais **comment le service continue quand** ça arrive.', en: 'design for failure' },
    { t: 'Calculer une disponibilité', b: '**En série** (il faut les deux) : on multiplie. 99,9 % × 99,9 % = **99,8 %**. **En parallèle** (un seul suffit) : on multiplie les risques de panne. Deux serveurs à 99 % : 1 − 0,01 × 0,01 = **99,99 %**.', cmd: 'série     : A × B\nparallèle : 1 − (1 − A) × (1 − B)', plus: 'Le calcul en parallèle suppose des pannes **indépendantes**. Deux serveurs dans la même salle, sur la même prise ou avec le même bug ne le sont pas. C’est pour ça qu’on utilise plusieurs zones.', en: 'serial / parallel availability' },
    { t: 'SLI, SLO, SLA', b: '**SLI** : ce qu’on mesure (99,95 % de requêtes réussies). **SLO** : l’objectif interne (99,9 %). **SLA** : la promesse au client, avec compensation (99,5 %). Le SLO est plus strict que le SLA, pour garder une marge.', plus: 'L’écart entre 100 % et le SLO est le **budget d’erreur**. Tant qu’il en reste, on livre des nouveautés ; quand il est épuisé, on stabilise. C’est l’idée centrale du **SRE** de Google.', en: 'error budget · SRE' },
    { t: 'Les réflexes de conception', b: '**Redondance** sur plusieurs zones. **Disjoncteur** : on arrête d’appeler un service en panne. **Cloisonnement** : une panne reste dans son compartiment. **Mode dégradé** : mieux vaut une page sans recommandations que pas de page.', en: 'circuit breaker · bulkhead · graceful degradation' },
    { t: '4 stratégies de reprise', b: 'Plus on veut revenir vite, plus on paie :', tb: { h: ['Stratégie', 'Reprise', 'Coût'], r: [['Sauvegarde et restauration', 'Heures', 'Faible'], ['Veilleuse', 'Dizaines de minutes', 'Moyen'], ['Secours actif réduit', 'Minutes', 'Élevé'], ['Multi-site actif-actif', 'Presque immédiat', 'Très élevé']] }, plus: 'Le bon choix part du **métier** : combien coûte une heure d’arrêt ? Si une heure coûte 100 €, l’actif-actif est une erreur. Si elle coûte 1 million, la sauvegarde seule en est une autre.', en: 'backup & restore · pilot light · warm standby · active-active' },
    { t: 'Trois pannes à raconter', b: '**OVHcloud, mars 2021** : un incendie détruit un datacenter à Strasbourg ; des clients perdent aussi leurs sauvegardes, stockées au même endroit. **CrowdStrike, juillet 2024** : une mise à jour défectueuse bloque des millions de PC Windows. **AWS, octobre 2025** : un bug vide l’adresse DNS de DynamoDB en Virginie et des services du monde entier s’arrêtent.', plus: 'Une leçon par panne. OVH : la sauvegarde doit être **ailleurs**. CrowdStrike : on déploie **progressivement** (canary). AWS : connais tes **dépendances cachées** ; la panne a duré environ 15 heures.' },
    { t: 'Le chaos engineering', b: 'On **provoque** de petites pannes contrôlées pour vérifier que le système tient : hypothèse → panne → mesure → correction. On commence petit, avec un bouton d’arrêt.', ex: 'Dans ton TP : éteins un worker Swarm et regarde les conteneurs repartir ailleurs. C’est déjà du chaos engineering.', en: 'chaos engineering · game day' },
  ],
  quiz: [
    mcq('Deux services à 99 % sont tous les deux nécessaires. Disponibilité totale ?', ['99,99 %', 'Environ 98 %', '99 %', '50 %'], 1, 'En série : 0,99 × 0,99 = 0,9801.'),
    mcq('Deux serveurs à 90 %, un seul suffit, pannes indépendantes. Disponibilité ?', ['81 %', '90 %', '99 %', '180 %'], 2, '1 − 0,1 × 0,1 = 0,99.'),
    match('Associe chaque sigle à son sens', [['SLI', 'Ce qu’on mesure'], ['SLO', 'L’objectif interne'], ['SLA', 'La promesse au client']], 'Indicateur, objectif, accord.'),
    order('Classe de la reprise la plus lente à la plus rapide', ['Sauvegarde et restauration', 'Veilleuse', 'Secours actif réduit', 'Multi-site actif-actif'], 'Et du moins cher au plus cher.'),
    match('Associe chaque panne à sa leçon', [['OVHcloud 2021', 'Sauvegarder ailleurs'], ['CrowdStrike 2024', 'Déployer progressivement'], ['AWS octobre 2025', 'Connaître ses dépendances']], 'Citer une vraie panne rend une réponse mémorable.'),
    tf('Le SLO interne est en général plus strict que le SLA promis au client.', true, 'Il donne une marge : on réagit avant de casser la promesse.'),
  ],
};

// ---------------- Chapter 9 ----------------
export const bigdata: Lesson = {
  id: 't1',
  title: 'Big Data dans le cloud',
  expert: true,
  cards: [
    { t: 'Les 5 V', b: '**Volume** : beaucoup. **Vitesse** : en continu. **Variété** : textes, images, capteurs. **Véracité** : données fiables ou non. **Valeur** : ce qu’on en tire. Sans la dernière, les autres ne servent à rien.', en: 'volume, velocity, variety, veracity, value' },
    { t: 'Amener le calcul vers les données', b: 'Déplacer 100 To est lent et cher. On découpe donc les données sur beaucoup de machines et **chacune calcule sur sa part**, puis on rassemble. C’est l’idée de **MapReduce** (Google, 2004) et de Hadoop.', ex: 'Compter les mots de mille livres : chaque machine compte un livre (map), puis on additionne (reduce).', plus: '**Apache Spark** a pris la relève : il garde les résultats intermédiaires en mémoire au lieu de les écrire sur disque à chaque étape, ce qui change tout pour les calculs répétés comme le machine learning.', en: 'MapReduce · Hadoop · Spark' },
    { t: 'Entrepôt, lac, lakehouse', b: 'Trois façons de ranger :', tb: { h: ['Solution', 'Contenu', 'Exemple'], r: [['Entrepôt', 'Données propres, en tables', 'BigQuery, Redshift, Snowflake'], ['Lac', 'Tout, brut', 'Fichiers sur S3'], ['Lakehouse', 'Un lac avec les garanties d’un entrepôt', 'Databricks, Apache Iceberg']] }, plus: 'Un lac sans catalogue devient un **marécage** (data swamp) : tout est dedans, personne ne retrouve rien.', en: 'data warehouse · data lake · lakehouse' },
    { t: 'Par lots ou en continu ?', b: '**Par lots** : on traite tout d’un coup, chaque nuit. Simple et peu cher. **En continu** : chaque événement est traité à son arrivée. Pour la fraude, les capteurs, les alertes.', ex: 'Le rapport des ventes : par lots. Le blocage d’une carte volée : en continu, avec Kafka et Flink.', en: 'batch · streaming' },
    { t: 'ETL ou ELT ?', b: '**ETL** : extraire, transformer, puis charger. **ELT** : extraire, charger brut, puis transformer **dans** l’entrepôt. Le cloud a rendu l’ELT courant, parce que le stockage est bon marché et le calcul élastique.', plus: 'La raison profonde est la **séparation du stockage et du calcul** : on garde 1 Po pour peu cher et on n’allume les machines que pendant la requête. Dans Hadoop classique, les deux étaient liés.', en: 'ETL / ELT · storage-compute separation' },
  ],
  quiz: [
    match('Associe chaque V à sa question', [['Volume', 'Combien ?'], ['Vitesse', 'À quel rythme ?'], ['Variété', 'Quels formats ?'], ['Véracité', 'Peut-on s’y fier ?']], 'Le cinquième, la Valeur, demande : à quoi ça sert ?'),
    table('Par lots ou en continu ?', ['Lots', 'Continu'], [['Rapport mensuel', 0], ['Détection de fraude', 1], ['Alerte d’un capteur', 1], ['Paie des salariés', 0]], 'A-t-on besoin de la réponse tout de suite ?'),
    mcq('Pourquoi Spark est-il souvent plus rapide que MapReduce ?', ['Il utilise moins de données', 'Il évite le réseau', 'Il n’a pas de serveurs', 'Il garde les résultats intermédiaires en mémoire'], 3, 'Moins d’allers-retours sur disque, surtout pour les calculs répétés.'),
    mcq('Des fichiers bruts de tous types, sur un stockage objet. C’est…', ['Un lac de données', 'Un entrepôt', 'Un registre', 'Un hyperviseur'], 0, 'L’entrepôt, lui, contient des données propres et structurées.'),
    order('Remets dans l’ordre un ELT', ['Extraire', 'Charger', 'Transformer'], 'On charge le brut d’abord, on transforme dans l’entrepôt.'),
  ],
};

export const genai: Lesson = {
  id: 't2',
  title: 'IA générative, GPU et MLOps',
  expert: true,
  cards: [
    { t: 'Entraîner ou utiliser ?', b: '**Entraînement** : apprendre à partir de données. Très long, des milliers de GPU, une fois de temps en temps. **Inférence** : répondre à une question. Court, mais à **chaque** utilisation. À grande échelle, c’est souvent l’inférence qui coûte le plus.', en: 'training · inference' },
    { t: 'Pourquoi des GPU ?', b: 'Un réseau de neurones, ce sont surtout des **multiplications de matrices**. Un CPU a quelques cœurs très malins ; un GPU a des milliers de petits cœurs qui font le même calcul **en parallèle**.', plus: 'Les fournisseurs fabriquent aussi leurs propres puces pour dépendre moins de Nvidia : **TPU** chez Google, **Trainium** et **Inferentia** chez AWS, **Maia** chez Microsoft.', en: 'GPU · TPU · accelerator' },
    { t: 'Trois façons d’utiliser un modèle', b: '**Par API** : rien à gérer, payé au token. **Modèle ouvert hébergé chez soi** : données maîtrisées, mais GPU à payer. **Modèle adapté** à son domaine (fine-tuning).', ex: 'Plateformes : Amazon Bedrock, Google Vertex AI, l’offre IA de Microsoft Azure.', plus: 'C’est encore la même échelle « contrôle contre simplicité » que IaaS → SaaS. On parle de **MaaS**, Model as a Service. Si le prof demande « où ranges-tu l’API d’un modèle ? », voilà la réponse.', en: 'token · fine-tuning · Model as a Service' },
    { t: 'Le RAG', b: 'Un modèle ne connaît pas tes documents et peut **inventer**. Avec le **RAG**, on cherche d’abord les passages utiles dans tes documents, puis on les donne au modèle avec la question. Les réponses citent leurs sources.', cmd: 'question → vecteur → recherche dans la base vectorielle\n        → passages trouvés + question → modèle → réponse', en: 'Retrieval-Augmented Generation · embedding · vector database' },
    { t: 'MLOps', b: 'Le DevOps du machine learning : versionner **le code, les données et le modèle**, automatiser l’entraînement, déployer, surveiller, réentraîner.', plus: 'Le mot à placer est la **dérive** (drift). Un modèle qui prédit les loyers se dégrade tout seul, sans aucun bug, parce que **le monde change**. Il faut donc comparer ses prédictions à la réalité et le réentraîner.', en: 'MLOps · data drift · model registry' },
    { t: 'Les risques', b: '**Confidentialité** : ne colle pas de données sensibles dans un service non validé. **Coût** au token. **Erreurs** crédibles. **Injection d’instructions** : un document piégé qui donne des ordres au modèle. **Loi** : l’Union européenne a son règlement sur l’IA.', en: 'hallucination · prompt injection · AI Act' },
  ],
  quiz: [
    table('Entraînement ou inférence ?', ['Entraînement', 'Inférence'], [['Répondre à un utilisateur', 1], ['Ajuster les poids sur des données', 0], ['Prédire un loyer via l’API', 1], ['Dure des jours sur de nombreux GPU', 0]], 'Apprendre une fois, répondre des millions de fois.'),
    order('Remets dans l’ordre un RAG', ['L’utilisateur pose une question', 'On cherche les passages proches', 'On ajoute les passages à la question', 'Le modèle répond avec ses sources'], 'Chercher d’abord, générer ensuite.'),
    mcq('Un modèle de loyers devient mauvais sans aucun changement de code. Cause probable ?', ['Un cold start', 'Une DLQ pleine', 'La dérive des données', 'Un port fermé'], 2, 'Le marché a changé : il faut réentraîner avec des données récentes.'),
    mcq('Pourquoi un GPU pour l’apprentissage profond ?', ['Il est toujours moins cher', 'Il fait beaucoup de calculs identiques en parallèle', 'Il a plus de disque', 'Il n’utilise pas d’électricité'], 1, 'Les multiplications de matrices se découpent très bien.'),
    tf('Le RAG apprend tes documents en modifiant les poids du modèle.', false, 'C’est le fine-tuning qui modifie les poids. Le RAG ajoute les passages dans la question.'),
  ],
};

export const future: Lesson = {
  id: 't3',
  title: 'Énergie, souveraineté et demain',
  expert: true,
  cards: [
    { t: 'Le cloud a un poids physique', b: 'Les centres de données ont consommé environ **415 TWh en 2024**, soit près de **1,5 %** de l’électricité mondiale. L’Agence internationale de l’énergie prévoit environ **945 TWh en 2030**, surtout à cause de l’IA.', en: 'IEA · data centre energy' },
    { t: 'Le PUE', b: '**PUE = énergie totale ÷ énergie des serveurs.** Un PUE de 1,5 veut dire que pour 1 kWh de calcul, on dépense 0,5 kWh de plus, surtout pour refroidir. Le parfait serait **1**.', ex: '1 200 kWh au total, 1 000 pour les serveurs : PUE = 1,2.', plus: 'Le PUE a une limite : il ne dit rien de l’origine de l’électricité, de l’eau utilisée, ni des serveurs allumés pour rien. Un datacenter peut avoir un excellent PUE et tourner au charbon.', en: 'Power Usage Effectiveness' },
    { t: 'Être plus sobre', b: 'Éteindre ce qui dort, choisir une région à électricité peu carbonée, décaler les calculs aux heures vertes, garder moins de données. Bonne nouvelle : **ce qui réduit l’empreinte réduit souvent la facture**.', en: 'GreenOps · carbon-aware computing' },
    { t: 'La souveraineté', b: 'Qui peut couper le service ? Quelle loi s’applique ? Ces questions sont devenues politiques. La France a le label **SecNumCloud**, le Maroc sa **qualification** des fournisseurs, et les géants américains proposent des offres « souveraines ».', plus: 'Garde l’esprit critique : une offre souveraine se juge sur trois questions. Où sont les données ? **Qui a les clés ?** Quelle loi s’impose à l’entreprise qui l’exploite ?', en: 'sovereign cloud' },
    { t: 'Le quantique et tes données', b: 'Un ordinateur quantique assez puissant casserait RSA et les courbes elliptiques. Il n’existe pas encore, mais des attaquants peuvent **copier aujourd’hui et déchiffrer plus tard**.', plus: 'Le NIST a publié en **août 2024** les premiers standards résistants : **FIPS 203** (ML-KEM, échange de clés), **204** et **205** (signatures). AES-256 et les bons hachages, eux, restent solides.', en: 'post-quantum cryptography · harvest now, decrypt later' },
    { t: 'Ce qui monte', b: '**Platform engineering** : une plateforme interne prête à l’emploi pour les développeurs. **WebAssembly** côté serveur : démarre en millisecondes. **Agents d’IA** qui agissent sur l’infrastructure. **Edge AI**. **Calcul confidentiel** pour l’IA sur données sensibles.', plus: 'À l’oral, ne récite pas une liste de tendances. Choisis-en **une**, explique le problème qu’elle résout, puis sa limite.' },
  ],
  quiz: [
    mcq('Un datacenter consomme 1 500 kWh, dont 1 000 pour les serveurs. Son PUE ?', ['0,67', '1,5', '2,5', '500'], 1, '1 500 ÷ 1 000 = 1,5. Plus proche de 1, c’est mieux.'),
    tf('Un bon PUE garantit une électricité propre.', false, 'Il mesure l’efficacité du bâtiment, pas l’origine de l’énergie.'),
    mcq('« Copier aujourd’hui, déchiffrer plus tard » menace surtout…', ['Les données publiques', 'Les pages web statiques', 'Les compteurs électriques', 'Les secrets qui doivent durer des années'], 3, 'Dossiers médicaux, secrets d’État : ils seront encore sensibles dans dix ans.'),
    match('Associe chaque notion à son sujet', [['PUE', 'Énergie'], ['SecNumCloud', 'Souveraineté'], ['ML-KEM', 'Cryptographie post-quantique'], ['WebAssembly', 'Exécution rapide de code']], 'Quatre mots pour montrer que tu suis l’actualité.'),
    mcq('Quel geste réduit à la fois l’empreinte et la facture ?', ['Éteindre les serveurs inutilisés', 'Doubler les réplicas', 'Garder tous les journaux', 'Ajouter une région'], 0, 'Un serveur éteint ne coûte rien et ne consomme rien.'),
  ],
};

// ---------------- Final exam ----------------
export const nuances: Lesson = {
  id: 'x1',
  title: 'Les nuances qui font la différence',
  expert: true,
  cards: [
    { t: 'Le but', b: 'Le cours donne la base, et c’est elle qui est notée. Ces nuances viennent **après** la réponse attendue, jamais à la place. La bonne formule : « Dans le cours, on dit… On peut ajouter que… ».' },
    { t: 'Ce qui a changé depuis', b: 'À citer avec tact :', tb: { h: ['Dans le cours', 'Aujourd’hui'], r: [['Google Cloud Functions', 'Cloud Run functions'], ['IBM Cloud Functions', 'Arrêté, remplacé par Code Engine'], ['Apache Mesos', 'Retiré en 2025'], ['Azure Stack', 'Azure Local pour la version HCI'], ['Lambda : 15 minutes', 'Vrai, mais les fonctions durables enchaînent jusqu’à un an']] } },
    { t: 'Ce qui dépend du point de vue', b: '**4 modèles de déploiement** : multi-cloud dans le cours, communautaire au NIST. **KVM** : type 1 pour la plupart, mais on discute. **Fog** : distinct de l’edge dans le cours, souvent confondu dans l’industrie. **Isolation** du conteneur : partielle, sauf avec une micro-VM.' },
    { t: 'Les phrases trop absolues', b: '« Le cloud est toujours moins cher » → **ça dépend de la charge**. « Le privé est plus sûr » → **il donne plus de contrôle**. « Serverless = sans serveur » → **sans serveur à gérer**. « Le fournisseur s’occupe de la sécurité » → **de sa partie**.' },
    { t: 'Répondre comme un ingénieur', b: 'Quatre temps : **définition** en une phrase → **exemple** vécu → **limite** → **quand je ne l’utiliserais pas**. Le quatrième temps est celui que presque personne ne donne.', ex: '« Kubernetes orchestre des conteneurs. Dans mon TP, j’ai utilisé Swarm. Sa limite est la complexité. Pour deux conteneurs, je ne l’utiliserais pas. »' },
  ],
  quiz: [
    table('Vrai tel quel, ou à nuancer ?', ['Vrai', 'À nuancer'], [['Le cloud est toujours moins cher', 1], ['Un conteneur partage le noyau de l’hôte', 0], ['Le cloud privé est toujours plus sûr', 1], ['En IaaS, le client met à jour l’OS', 0], ['Serverless : il n’y a aucun serveur', 1]], '« Toujours » et « aucun » sont des mots à surveiller.'),
    order('Construis une réponse d’ingénieur', ['Définition en une phrase', 'Exemple vécu', 'Limite', 'Quand je ne l’utiliserais pas'], 'La dernière étape montre que tu sais choisir.'),
    mcq('Le prof cite IBM Cloud Functions. Que dis-tu ?', ['« C’est faux »', 'Rien, jamais', '« Oui, et ce service a depuis été remplacé par Code Engine »', '« Je préfère AWS »'], 2, 'Tu confirmes, puis tu complètes.'),
    mcq('Quand placer une nuance qui dépasse le cours ?', ['À la place de la réponse attendue', 'Après la réponse attendue', 'Avant la question', 'Seulement par écrit'], 1, 'On note d’abord la réponse du cours. La nuance est le bonus.'),
  ],
};

export const finalMix: Lesson = {
  id: 'x2',
  title: 'Révision générale, partie 3 : les tableaux',
  cards: [
    { t: 'Les tableaux à savoir refaire', b: 'Cinq comparaisons reviennent sans cesse : **VM / conteneur**, **qui gère quoi** (IaaS, PaaS, SaaS), **FaaS / CaaS**, **les modèles de déploiement**, **Edge / Fog / Cloud**. Prends une feuille, refais-les de mémoire, puis passe au quiz.' },
  ],
  quiz: [
    table('Qui met à jour le système d’exploitation ?', ['Client', 'Fournisseur'], [['IaaS', 0], ['PaaS', 1], ['FaaS', 1], ['SaaS', 1]], 'Seul l’IaaS te laisse administrer l’OS.'),
    table('VM, conteneur ou fonction ?', ['VM', 'Conteneur', 'Fonction'], [['Embarque son propre noyau', 0], ['Lancé depuis une image et partage le noyau', 1], ['Dort jusqu’au prochain événement', 2], ['Isolation la plus forte', 0], ['Limité à 15 minutes chez AWS', 2]], 'Du plus lourd au plus léger, du plus libre au plus géré.'),
    table('Edge, Fog ou Cloud ?', ['Edge', 'Fog', 'Cloud'], [['Dans la voiture', 0], ['Le nœud du quartier', 1], ['Le datacenter en Irlande', 2], ['La plus grande puissance', 2], ['La plus faible latence', 0]], 'Réagir, coordonner, apprendre.'),
    table('Hybride ou multi-cloud ?', ['Hybride', 'Multi-cloud'], [['Datacenter privé + Azure', 0], ['AWS + Google Cloud', 1], ['Débordement vers le public', 0], ['Éviter de dépendre d’un seul fournisseur public', 1]], 'Privé + public, ou public + public.'),
    match('Associe chaque problème à sa solution', [['Même événement deux fois', 'Idempotence'], ['Service qui échoue sans arrêt', 'Disjoncteur'], ['Un seul manager', 'Redondance'], ['Clé dans le code', 'Gestionnaire de secrets']], 'Quatre réflexes de conception.'),
    mcq('Une appli : trafic rare, tâches de 10 secondes, déclenchée par un fichier. Tu choisis…', ['Un cluster Kubernetes', 'Un mainframe', 'Trois VMs allumées', 'Une fonction FaaS'], 3, 'Court, événementiel et irrégulier : le cas parfait du FaaS.'),
  ],
};
