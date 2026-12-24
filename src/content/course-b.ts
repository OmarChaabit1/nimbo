// New lessons for chapter 3 of the course: IaaS, PaaS, SaaS, then FaaS and CaaS.
import type { Lesson } from '../types';
import { match, mcq, order, table, tf } from './make';

export const iaas: Lesson = {
  id: 's1',
  title: 'IaaS : un datacenter virtuel',
  ref: 'Cours P3, p. 5 à 24',
  cards: [
    { t: 'La définition', b: 'L’IaaS loue une **infrastructure complète** : serveurs, stockage, réseau, sécurité. Tu l’utilises comme si elle était à toi, sans l’acheter. En une image : l’entreprise loue un **datacenter virtuel** sur Internet. L’investissement devient une dépense d’exploitation.', en: 'Infrastructure as a Service' },
    { t: 'Ses 3 couches', b: '**Physique** : datacenters, serveurs, stockage, routeurs. **Virtualisation** : l’hyperviseur (ESXi, KVM, Hyper-V) crée et isole les VMs. **Gestion** : l’interface web ou l’API pour créer et arrêter les VMs, suivre la consommation et automatiser.', plus: 'Chez AWS, le système **Nitro** déplace le réseau, le stockage et la sécurité sur des cartes dédiées : presque tout le processeur reste pour le client. Et si même l’hyperviseur gêne, on peut louer une machine entière : c’est le **bare metal**.' },
    { t: 'Qui gère quoi en IaaS', b: 'Le fournisseur s’arrête à la virtualisation. Tout le logiciel est à toi, **y compris sa sécurité** :', tb: { h: ['Élément', 'Fournisseur', 'Client'], r: [['Matériel, réseau', '✓', ''], ['Virtualisation', '✓', ''], ['Système d’exploitation', '', '✓'], ['Middleware', '', '✓'], ['Application, données', '', '✓'], ['Sécurité logicielle', '', '✓']] } },
    { t: '5 avantages', b: '**Flexibilité et élasticité** pendant les pics. **Coûts réduits** : paiement à l’usage. **Rapidité** : un serveur en quelques minutes. **Haute disponibilité** : datacenters redondants et répartis. **Accès mondial** par Internet.' },
    { t: '4 limites', b: '**Compétences** nécessaires : tu administres l’OS, les mises à jour, la sécurité. **Coûts imprévisibles** : une VM oubliée continue de coûter. **Dépendance** au fournisseur : réseaux et formats de VM varient. **Sécurité partagée** : le pare-feu et les accès sont ton travail.' },
    { t: 'Les cas d’usage', b: 'Environnements de **test**, hébergement de **sites et d’applications**, **calcul scientifique**, **sauvegarde et reprise après sinistre**, **extension d’un datacenter** pendant les pics (cloud hybride).', ex: 'Une université marocaine loue des VMs pour son e-learning. Le fournisseur gère le matériel ; elle installe Ubuntu, Apache, PHP et MySQL, crée les comptes et configure le pare-feu. Elle ajoute des ressources pendant les examens.' },
    { t: 'Les services à citer', b: 'Un nom par fournisseur suffit :', tb: { h: ['Fournisseur', 'Service'], r: [['AWS', 'EC2'], ['Microsoft', 'Azure Virtual Machines'], ['Google', 'Compute Engine'], ['IBM', 'Virtual Servers'], ['OVHcloud', 'Public Cloud, VPS'], ['Oracle', 'OCI Compute']] }, plus: 'Un exemple local qui marque : **Oracle a ouvert une région de cloud public à Casablanca en avril 2026**, présentée comme la première d’un géant du cloud en Afrique du Nord. Une seconde est prévue à Settat.' },
  ],
  quiz: [
    table('En IaaS, qui s’en occupe ?', ['Fournisseur', 'Client'], [['Serveurs physiques', 0], ['Hyperviseur', 0], ['Mises à jour d’Ubuntu', 1], ['Pare-feu logiciel', 1], ['Données des étudiants', 1]], 'La frontière passe juste au-dessus de la virtualisation.'),
    mcq('Une VM de test oubliée tout l’été. Quelle limite de l’IaaS ?', ['Isolation faible', 'Manque d’accès mondial', 'Coûts variables et imprévisibles', 'Absence d’API'], 2, 'On paie ce qui est allumé, utile ou non. D’où les alertes de budget et l’arrêt automatique.'),
    match('Associe chaque fournisseur à son service IaaS', [['AWS', 'EC2'], ['Google', 'Compute Engine'], ['Microsoft', 'Azure Virtual Machines'], ['OVHcloud', 'Public Cloud']], 'Tous louent des machines virtuelles, sous des noms différents.'),
    order('Remets les couches de l’IaaS dans l’ordre, de bas en haut', ['Couche physique', 'Couche de virtualisation', 'Couche de gestion'], 'Le matériel, puis l’hyperviseur, puis l’interface et l’API.'),
    tf('En IaaS, si ta VM est piratée car Linux n’était pas à jour, c’est la faute du fournisseur.', false, 'L’OS et ses mises à jour sont de la responsabilité du client.'),
    mcq('Louer un serveur entier, sans hyperviseur, s’appelle…', ['Du serverless', 'Du bare metal', 'Du SaaS', 'Du fog'], 1, 'Le bare metal donne tout le matériel à un seul client, facturé comme du cloud.'),
  ],
};

export const paas: Lesson = {
  id: 's2',
  title: 'PaaS : tu apportes le code',
  ref: 'Cours P3, p. 25 à 42',
  cards: [
    { t: 'La définition', b: 'Le PaaS fournit un **environnement prêt à l’emploi** pour développer, déployer et exécuter une application : système, bases de données, serveurs d’applications, langages, outils. Toi, tu te concentres sur le **code**, sa configuration et les **données**.', en: 'Platform as a Service' },
    { t: 'Ses 5 couches', b: '**1.** Infrastructure physique. **2.** Virtualisation. **3.** Système et **middleware** : bases, serveurs d’applications, moteurs. **4.** Plateforme de développement : Node.js, Django, Spring, .NET. **5.** Interface : portail web ou API pour créer, tester et déployer.' },
    { t: 'L’exemple de l’étudiant', b: 'Il a écrit une application web en Python avec Flask. En IaaS, il devrait louer un serveur et tout installer. En PaaS, il **envoie son code** ; la plateforme prépare l’environnement, gère la base et la montée en charge.', cmd: '# app.yaml, pour Google App Engine\nruntime: python312\n\n# puis une seule commande\ngcloud app deploy', plus: 'Comment la plateforme sait-elle construire ton application ? Avec un **buildpack** : il lit tes fichiers (`requirements.txt`, `package.json`), reconnaît le langage et fabrique une image de conteneur. Un PaaS moderne est donc souvent du CaaS caché.' },
    { t: 'Les services à citer', b: 'Cinq plateformes du cours :', tb: { h: ['Fournisseur', 'PaaS', 'À retenir'], r: [['Google', 'App Engine', 'Déployer sans gérer de serveur'], ['Microsoft', 'Azure App Service', 'Plusieurs langages, CI/CD'], ['AWS', 'Elastic Beanstalk', 'Déploiement et scaling automatiques'], ['Red Hat', 'OpenShift', 'Basé sur Kubernetes'], ['Salesforce', 'Heroku', 'Très simple, web et mobile']] }, plus: 'Les PaaS que les développeurs utilisent aujourd’hui : Vercel, Netlify, Render, Railway, Fly.io. Et une base gérée comme Amazon RDS est aussi un service de plateforme, appelé **DBaaS**.' },
    { t: 'Avantages', b: '**Productivité** : on code au lieu d’administrer. **Déploiement en minutes**. **Scalabilité automatique**. **Collaboration** facile. **CI/CD intégré**. **Moins de maintenance**.' },
    { t: 'Limites', b: '**Moins de contrôle** : versions et configurations imposées. **Verrouillage fournisseur**. **Compatibilité limitée** : certains modules ne passent pas. **Sécurité partagée** : ton code et tes données restent à toi. **Facture variable** selon le trafic.', plus: 'Pour limiter le verrouillage : garder une application « **12 facteurs** » (configuration dans l’environnement, pas d’état local), une base standard comme PostgreSQL, et un conteneur comme format de livraison.' },
  ],
  quiz: [
    table('En PaaS, qui s’en occupe ?', ['Fournisseur', 'Client'], [['Système d’exploitation', 0], ['Middleware et base de données', 0], ['Application', 1], ['Données', 1], ['Virtualisation', 0]], 'Par rapport à l’IaaS, l’OS et le middleware passent chez le fournisseur.'),
    mcq('Pourquoi un PaaS crée-t-il plus de verrouillage qu’un IaaS ?', ['Il est toujours plus cher', 'On dépend de ses outils et de ses versions imposées', 'Il n’a pas d’interface web', 'Il interdit les bases de données'], 1, 'Plus le fournisseur en fait, plus il est difficile de partir.'),
    match('Associe chaque PaaS à son éditeur', [['App Engine', 'Google'], ['Elastic Beanstalk', 'AWS'], ['OpenShift', 'Red Hat'], ['Heroku', 'Salesforce']], 'Azure App Service complète la liste, côté Microsoft.'),
    tf('En PaaS, une injection SQL dans ton code est la responsabilité du fournisseur.', false, 'La plateforme est à lui, mais la sécurité de ton code reste la tienne.'),
    mcq('Une startup de 2 développeurs veut mettre en ligne un site demain. Le plus adapté ?', ['PaaS', 'Acheter un serveur', 'IaaS avec un cluster', 'Un mainframe'], 0, 'Pas d’administrateur, pas de serveur à configurer : ils poussent le code.'),
    mcq('Qui détecte le langage et fabrique l’image de ton application ?', ['Le DNS', 'Le SLA', 'Le registre', 'Le buildpack'], 3, 'Le buildpack transforme du code source en conteneur prêt à tourner.'),
  ],
};

export const saas: Lesson = {
  id: 's3',
  title: 'SaaS : multi-tenant ou single-tenant',
  ref: 'Cours P3, p. 43 à 56',
  cards: [
    { t: 'La définition', b: 'Le SaaS est un **logiciel hébergé par le fournisseur**, utilisé par Internet, sans installation. Tout le traitement se fait **côté serveur** ; ton navigateur affiche le résultat.', ex: 'Gmail, Google Docs, Salesforce. Dans Google Drive, créer, modifier et stocker se passe sur les serveurs de Google.', en: 'Software as a Service' },
    { t: 'Les 5 principes', b: '**1.** Hébergement centralisé. **2.** Accès à distance, par navigateur ou application mobile. **3.** Traitement dans le cloud. **4.** Mises à jour automatiques. **5.** Sécurité et sauvegarde assurées par le fournisseur, souvent sur plusieurs centres de données.' },
    { t: 'Ses 4 couches', b: '**Client** : le navigateur. **Serveur applicatif** : il exécute le logiciel. **Base de données** : elle sépare les données de chaque client. **Infrastructure cloud** : serveurs, stockage, réseau.' },
    { t: 'Multi-tenant ou single-tenant ?', b: 'La question la plus technique du chapitre :', tb: { h: ['Critère', 'Multi-tenant', 'Single-tenant'], r: [['Instance', 'Une seule pour tous', 'Une par client'], ['Données', 'Isolées logiquement', 'Isolées physiquement'], ['Coût', 'Réduit', 'Plus élevé'], ['Mises à jour', 'Une fois pour tous', 'Client par client'], ['Atout', 'Économie, simplicité', 'Personnalisation, conformité']] }, plus: 'Il existe trois niveaux d’isolation des données. **Pool** : une table commune avec une colonne `tenant_id`. **Bridge** : un schéma par client. **Silo** : une base par client. Un seul oubli de filtre `tenant_id` et un client voit les données d’un autre : PostgreSQL propose la sécurité par ligne (RLS) pour l’éviter.', en: 'multi-tenancy · tenant isolation' },
    { t: 'Avantages', b: '**Accessible partout**, **maintenance simplifiée**, **abonnement** au lieu de licences, **scalabilité** (ajouter des utilisateurs), **sécurité** souvent meilleure que celle d’une petite structure.' },
    { t: 'Limites', b: '**Dépendance à Internet**. **Moins de contrôle** sur les fonctions. **Verrouillage** : récupérer ses données peut être difficile. **Confidentialité** : des données sensibles sont hébergées ailleurs, sous une autre législation.', plus: 'Avant de signer, vérifie la **réversibilité** : dans quel format et sous quel délai récupères-tu tes données ? En Europe, le Data Act impose des règles de changement de fournisseur depuis septembre 2025. Autre risque réel : le **shadow IT**, des employés qui utilisent des SaaS sans prévenir l’entreprise.' },
    { t: 'Qui gère quoi en SaaS', b: 'Le fournisseur gère le logiciel, l’infrastructure, les mises à jour et souvent la sauvegarde. Le client garde la **gestion des utilisateurs et des accès** et le **respect des règles d’usage**.', plus: 'Le « souvent » compte. La plupart des SaaS protègent leur service, pas tes erreurs : un dossier effacé par un employé peut être perdu après quelques semaines. Beaucoup d’entreprises sauvegardent donc aussi leur SaaS.' },
  ],
  quiz: [
    table('Multi-tenant ou single-tenant ?', ['Multi-tenant', 'Single-tenant'], [['Une instance pour tous les clients', 0], ['Personnalisation poussée', 1], ['Le moins cher', 0], ['Isolation la plus forte', 1], ['Une seule mise à jour pour tout le monde', 0]], 'Partager réduit le coût ; séparer renforce l’isolation.'),
    table('Quel modèle de service ?', ['IaaS', 'PaaS', 'SaaS'], [['Trello', 2], ['Azure Virtual Machines', 0], ['Heroku', 1], ['Google Classroom', 2], ['Amazon EC2', 0], ['Google App Engine', 1]], 'Logiciel fini, machine brute, ou plateforme pour ton code.'),
    mcq('En SaaS, que garde le client ?', ['Les mises à jour du logiciel', 'La gestion des comptes et des accès', 'Les serveurs', 'Le système d’exploitation'], 1, 'Le fournisseur s’occupe de la technique, le client de l’utilisation correcte.'),
    mcq('Une banque exige sa propre instance pour respecter la réglementation. On choisit…', ['Multi-tenant', 'Un pool commun', 'Single-tenant', 'Un compte gratuit'], 2, 'Isolation et conformité justifient le surcoût.'),
    tf('Dans un SaaS multi-tenant, les clients voient les données des autres.', false, 'L’application est partagée, mais les données sont isolées.'),
    mcq('Pouvoir récupérer ses données et partir s’appelle…', ['L’élasticité', 'La latence', 'La colocation', 'La réversibilité'], 3, 'À vérifier avant de signer : format d’export, délai, coût.'),
  ],
};

export const faas: Lesson = {
  id: 'f1',
  title: 'FaaS : des fonctions et des événements',
  ref: 'Cours P4, p. 2 à 12',
  cards: [
    { t: 'La définition', b: 'Le FaaS est un modèle **serverless** : tu écris seulement des **fonctions**, sans gérer de serveur, de stockage ni de mise à l’échelle. Une fonction dort, un événement la réveille, elle travaille, puis elle s’arrête.', en: 'Function as a Service · serverless', plus: '« Serverless » est plus large que FaaS. Une base comme DynamoDB ou un stockage comme S3 sont aussi serverless : pas de serveur à gérer, paiement à l’usage. **FaaS est la partie calcul du serverless.**' },
    { t: '4 caractéristiques', b: '**Déclenchée par un événement**. **Facturée à l’usage réel** : on paie le temps d’exécution. **Scalabilité automatique**, à la hausse comme à la baisse. **Infrastructure gérée** : disponibilité et tolérance aux pannes comprises.', en: 'event-driven · pay-per-use' },
    { t: 'Les 4 éléments', b: '**Le déclencheur** : dépôt d’un fichier, requête HTTP, message. **La fonction** : le code. **L’environnement d’exécution** : la plateforme qui le fait tourner. **Le gestionnaire d’événements** : il relie chaque événement à la bonne fonction.', en: 'trigger · function · runtime · event manager' },
    { t: 'La vie d’une fonction', b: 'Six étapes, dans cet ordre : déclenchement → détection de l’événement → préparation de l’environnement → exécution → retour du résultat → fin, où l’environnement est **réutilisé ou arrêté**.', ex: 'Un étudiant dépose son rapport en PDF. Le stockage émet un événement, la fonction vérifie le format, enregistre le résultat et envoie une notification.', cmd: 'def handler(event, context):        # Python, AWS Lambda\n    fichier = event["Records"][0]["s3"]["object"]["key"]\n    if not fichier.endswith(".pdf"):\n        return {"ok": False, "raison": "PDF attendu"}\n    return {"ok": True}' },
    { t: 'L’architecture événementielle', b: 'Les composants ne s’appellent pas directement : ils échangent des **événements**, c’est-à-dire l’annonce qu’il s’est passé quelque chose. **Producteur** : il émet. **Événement** : le message. **Broker** : il reçoit et distribue. **Consommateur** : il réagit, par exemple une fonction FaaS.', en: 'producer · event · broker · consumer', plus: 'Ne confonds pas trois brokers. **File** (Amazon SQS, RabbitMQ) : un message, un seul consommateur. **Publication/abonnement** (SNS, Pub/Sub) : un message, plusieurs abonnés. **Flux** (Kafka, Kinesis) : les messages sont gardés et on peut les relire.' },
    { t: 'Pourquoi c’est puissant : le découplage', b: 'Le producteur ne connaît pas les consommateurs. Si le service de notification tombe, le dépôt des rapports **continue** : l’événement attend dans le broker et sera traité plus tard.', en: 'loose coupling' },
    { t: '1 000 dépôts en même temps ?', b: 'Faut-il créer 1 000 serveurs à la main ? **Non.** La plateforme lance autant d’exécutions parallèles que nécessaire, puis les retire.', plus: 'Un environnement Lambda classique traite **une requête à la fois** : 1 000 dépôts simultanés demandent donc jusqu’à 1 000 environnements. Or le quota par défaut d’AWS est justement de **1 000 exécutions simultanées par région** (on peut le faire augmenter). En mettant une file devant, on lisse le pic et on protège la base de données.', en: 'concurrency · quota · throttling' },
  ],
  quiz: [
    order('Remets dans l’ordre la vie d’une fonction FaaS', ['Un événement se produit', 'La plateforme le détecte', 'Elle prépare l’environnement', 'La fonction s’exécute', 'Le résultat est retourné', 'L’environnement est réutilisé ou arrêté'], 'Déclencher, détecter, préparer, exécuter, retourner, finir.'),
    match('Associe chaque rôle à la plateforme universitaire', [['Producteur', 'Le service de dépôt'], ['Événement', '« Un fichier est arrivé »'], ['Broker', 'Distribue l’information'], ['Consommateur', 'La fonction qui vérifie le PDF']], 'Producteur → événement → broker → consommateur.'),
    mcq('Le service de notification est en panne. Le dépôt des rapports doit-il s’arrêter ?', ['Oui, tout est lié', 'Oui, sauf la nuit', 'Non, l’événement attend dans le broker', 'Non, car le fichier est supprimé'], 2, 'C’est le découplage : chaque composant tombe et revient sans arrêter les autres.'),
    mcq('Que paie-t-on quand aucune fonction ne s’exécute ?', ['Le calcul : rien', 'Un serveur au mois', 'La moitié du prix', 'Une licence par fonction'], 0, 'On paie le temps d’exécution. Le stockage des données, lui, se paie à part.'),
    tf('1 000 fichiers arrivent ensemble : il faut préparer 1 000 serveurs à l’avance.', false, 'La plateforme monte en charge seule, dans la limite du quota d’exécutions simultanées.'),
    mcq('Un même événement doit déclencher trois traitements différents. Quel broker ?', ['Une file simple', 'Un DNS', 'Un hyperviseur', 'Une publication/abonnement'], 3, 'Dans une file, un seul consommateur prend le message. En pub/sub, chaque abonné reçoit sa copie.'),
  ],
};

export const faasReliability: Lesson = {
  id: 'f2',
  title: 'Synchrone, asynchrone et fiabilité',
  ref: 'Cours P4, p. 13 à 21',
  cards: [
    { t: 'Attendre ou ne pas attendre', b: '**Synchrone** : l’appelant attend la réponse. **Asynchrone** : l’appelant dépose sa demande et continue ; le travail se fait en arrière-plan.', tb: { h: ['Critère', 'Synchrone', 'Asynchrone'], r: [['L’appelant', 'Attend le résultat', 'Continue tout de suite'], ['Réponse', 'Directe', 'Plus tard, ou à un autre service'], ['Exemple', 'Calculer un total à payer', 'Redimensionner une image'], ['En cas d’échec', 'L’appelant le voit et réessaie', 'La plateforme réessaie']] }, en: 'synchronous / asynchronous invocation' },
    { t: 'Comment choisir ?', b: 'Pose une seule question : **l’utilisateur a-t-il besoin du résultat pour continuer ?** Oui : synchrone. Non, ou c’est long : asynchrone.', ex: '500 demandes de rapports PDF : asynchrone. On répond « reçu », on génère en arrière-plan, puis on prévient l’utilisateur.', plus: 'En HTTP, la bonne réponse à un travail asynchrone est **202 Accepted** avec un lien de suivi. L’utilisateur vérifie l’état, ou reçoit une notification.' },
    { t: 'Retry : réessayer', b: 'Une erreur **temporaire** (base de données occupée) disparaît souvent seule. On relance donc automatiquement.', en: 'retry · exponential backoff · jitter', plus: 'Réessayer tout de suite aggrave la panne. On attend de plus en plus longtemps (**1 s, 2 s, 4 s…**) avec une part de hasard, le **jitter**, pour que tous les clients ne reviennent pas ensemble. AWS Lambda réessaie **2 fois** par défaut en asynchrone et garde un événement **6 heures** au maximum.' },
    { t: 'Timeout : ne pas attendre sans fin', b: 'On fixe une **durée maximale**. Au-delà, l’exécution est interrompue et considérée comme un échec. Sans timeout, une fonction bloquée coûte de l’argent et occupe une place.' },
    { t: 'Dead Letter Queue : la file des échecs', b: 'Après toutes les tentatives, l’événement qui échoue encore est rangé dans une **file spéciale**. Rien n’est perdu : on l’analyse, on corrige, on le retraite.', ex: 'Un événement de paiement qui échoue plusieurs fois est mis de côté pour être examiné.', en: 'DLQ' },
    { t: 'Idempotence : deux fois = une fois', b: 'Une fonction est **idempotente** si traiter deux fois le même événement donne le même effet qu’une seule fois. Indispensable, car avec les retries, un doublon finit **toujours** par arriver.', cmd: 'def handler(event, context):\n    cle = event["id"]                 # identifiant unique de l’événement\n    if deja_traite(cle):              # déjà vu ? on ne refait rien\n        return "déjà fait"\n    enregistrer(cle)                  # écriture « seulement si absent »\n    debiter_client(event["montant"])', plus: 'La plupart des brokers garantissent une livraison **au moins une fois**, pas exactement une fois. Le duo gagnant : livraison au moins une fois **+** traitement idempotent. Et l’écriture de la clé doit être **atomique**, sinon deux copies simultanées passent toutes les deux.', en: 'idempotency key · at-least-once delivery' },
    { t: 'Les quatre ensemble', b: 'Base indisponible → **Retry**. Trop long → **Timeout**. Échec répété → **DLQ**. Événement reçu deux fois → **Idempotence**. Apprends ces quatre flèches : elles répondent à presque toutes les questions sur la fiabilité.', plus: 'Le cran au-dessus : le **disjoncteur** (circuit breaker). Si un service échoue trop, on arrête de l’appeler un moment pour le laisser respirer, puis on teste à nouveau.' },
  ],
  quiz: [
    match('Associe chaque problème à son mécanisme', [['Base momentanément indisponible', 'Retry'], ['Fonction bloquée', 'Timeout'], ['Échec après toutes les tentatives', 'Dead Letter Queue'], ['Même événement reçu deux fois', 'Idempotence']], 'Les quatre réflexes de la fiabilité.'),
    table('Synchrone ou asynchrone ?', ['Synchrone', 'Asynchrone'], [['Calculer le total du panier', 0], ['Traiter un PDF de 100 pages', 1], ['Vérifier un mot de passe', 0], ['Envoyer un email de confirmation', 1], ['Générer 500 rapports', 1]], 'L’utilisateur a-t-il besoin du résultat pour continuer ?'),
    mcq('Un rapport est envoyé deux fois à cause du réseau. Qu’est-ce qui évite le double enregistrement ?', ['Le timeout', 'L’idempotence', 'Le cold start', 'La DLQ'], 1, 'La fonction reconnaît l’identifiant de l’événement et ne refait rien.'),
    tf('Réessayer immédiatement et sans pause est la meilleure stratégie.', false, 'On surcharge un service déjà en difficulté. On espace les essais, avec un peu de hasard.'),
    mcq('Que contient une Dead Letter Queue ?', ['Les fonctions supprimées', 'Les utilisateurs bloqués', 'Les factures', 'Les événements qui ont échoué après toutes les tentatives'], 3, 'On les analyse puis, si possible, on les retraite.'),
    mcq('Quel code HTTP dit « reçu, je m’en occupe plus tard » ?', ['202', '200', '404', '500'], 0, '202 Accepted : la demande est acceptée, le traitement n’est pas terminé.'),
  ],
};

export const faasLimits: Lesson = {
  id: 'f3',
  title: 'FaaS : sécurité, limites et usages',
  ref: 'Cours P4, p. 22 à 31',
  cards: [
    { t: '4 règles de sécurité', b: '**IAM** : définir ce que chaque fonction peut faire. **Moindre privilège** : seulement le nécessaire. **Secrets** : jamais dans le code, toujours dans un gestionnaire de secrets. **Journaux** : enregistrer exécutions, erreurs et accès inhabituels.', en: 'IAM · least privilege · secrets manager · logging' },
    { t: 'Une fonction, une permission', b: 'Trois fonctions ne doivent pas toutes avoir accès à tout :', tb: { h: ['Fonction', 'Permission utile'], r: [['Vérifier le PDF', 'Lire le fichier déposé'], ['Enregistrer le dépôt', 'Écrire dans la base'], ['Notifier', 'Envoyer un email']] }, plus: 'Pourquoi c’est vital : si un PDF piégé prend le contrôle de la première fonction, l’attaquant peut seulement… lire un fichier. On appelle cela réduire le **rayon d’explosion**. Avec un accès à toutes les bases, il aurait tout.', en: 'blast radius' },
    { t: 'Avantages', b: '**Coût** : on paie le calcul consommé. **Déploiement rapide** : du code petit et ciblé. **Scalabilité automatique**. **Maintenance simplifiée** : pas de serveur ni de runtime à gérer.' },
    { t: 'Limites', b: '**Durée limitée** : 15 minutes pour AWS Lambda. **Cold start** : un délai au réveil. **Pas d’état conservé** entre deux exécutions. **Ressources limitées** en mémoire et en CPU.', plus: 'À jour : AWS propose depuis fin 2025 des fonctions **durables**. Elles enregistrent leur progression, peuvent se mettre en pause et suivre un processus pendant **jusqu’à un an**. Chaque exécution, elle, reste limitée à 15 minutes.' },
    { t: 'Le cold start en détail', b: 'Après une période sans activité, la plateforme doit **créer un environnement**, charger le code et démarrer le langage. Le premier utilisateur attend. Les suivants profitent d’un environnement déjà chaud.', plus: 'Pour le réduire : un paquet plus petit, un langage qui démarre vite, des environnements gardés prêts (**provisioned concurrency**) ou restaurés depuis un instantané (**SnapStart**). Depuis août 2025, AWS **facture aussi** la phase d’initialisation : le cold start coûte donc du temps et de l’argent.', en: 'cold start · warm start' },
    { t: 'Cas d’usage', b: '**Données en temps réel** : journaux, IoT. **API légères**. **Automatisation** : fichiers, notifications, CI/CD. **Tâches ponctuelles** : rapports, calculs, emails.' },
    { t: 'Les plateformes', b: 'Les quatre du cours, et ce qu’elles sont devenues :', tb: { h: ['Dans le cours', 'Aujourd’hui'], r: [['AWS Lambda', 'Toujours la référence'], ['Azure Functions', 'Toujours là, plusieurs langages'], ['Google Cloud Functions', 'Renommé Cloud Run functions (août 2024)'], ['IBM Cloud Functions', 'Arrêté, remplacé par Code Engine']] }, plus: 'À l’oral, dis-le avec tact : « Le cours cite IBM Cloud Functions ; le service a depuis été remplacé par Code Engine. » Tu montres que tu suis l’actualité sans contredire le prof.' },
  ],
  quiz: [
    match('Donne à chaque fonction la bonne permission', [['Vérifier le PDF', 'Lire le fichier'], ['Enregistrer le dépôt', 'Écrire dans la base'], ['Notifier', 'Envoyer un email']], 'Le moindre privilège : rien de plus que nécessaire.'),
    mcq('Une fonction qui vérifie des PDF a accès à toutes les bases de l’université. Bonne pratique ?', ['Oui, c’est plus simple', 'Oui, si elle est rapide', 'Non, elle viole le moindre privilège', 'Non, car FaaS interdit les bases'], 2, 'Elle a seulement besoin de lire le fichier déposé.'),
    mcq('Un traitement vidéo dure 3 heures d’un seul bloc. Pourquoi pas une fonction Lambda classique ?', ['Elle est limitée à 15 minutes', 'Elle ne lit pas les fichiers', 'Elle est interdite la nuit', 'Elle exige un mainframe'], 0, 'Un conteneur ou un service de traitement par lots convient mieux, ou il faut découper le travail.'),
    tf('Le cold start touche chaque requête.', false, 'Seulement celles qui demandent un nouvel environnement : après une pause, ou pendant une montée en charge.'),
    table('Bon ou mauvais cas pour FaaS ?', ['Bon', 'Mauvais'], [['Redimensionner des images', 0], ['Serveur de jeu avec connexions longues', 1], ['Rapport envoyé chaque nuit', 0], ['Petite API REST', 0], ['Base de données', 1]], 'FaaS aime les tâches courtes, sans état et déclenchées par un événement.'),
    mcq('Où ranger la clé API utilisée par une fonction ?', ['Dans le code', 'Dans un gestionnaire de secrets', 'Dans le nom de la fonction', 'Dans un commentaire'], 1, 'Dans le code, elle finit dans Git et dans les journaux.'),
  ],
};

export const caas: Lesson = {
  id: 'k4',
  title: 'CaaS : images, registre et déploiement',
  ref: 'Cours P4, p. 32 à 42',
  cards: [
    { t: 'La définition', b: 'Le CaaS permet de **déployer, gérer et orchestrer des conteneurs** dans le cloud, sans gérer directement l’infrastructure. FaaS fait tourner des **fonctions** ; CaaS fait tourner des **applications complètes**, souvent faites de plusieurs services.', en: 'Container as a Service' },
    { t: 'Ses 4 éléments', b: '**Les conteneurs** : l’application et ses dépendances. **L’orchestrateur** : déploiement, échelle, communication (Kubernetes). **L’infrastructure cloud** : les serveurs virtuels dessous. **L’interface ou l’API** : déployer, surveiller, gérer.' },
    { t: 'L’image est immuable', b: 'Une **image** ne change jamais : pour modifier l’application, on construit une nouvelle image. Une seule image permet de lancer autant de conteneurs identiques que l’on veut.', ex: 'Dix conteneurs identiques ? **Une seule image**, pas dix.', en: 'immutable image' },
    { t: 'Le registre et les versions', b: 'Le **registre** stocke et distribue les images, privées ou publiques : Docker Hub, Amazon ECR, Azure ACR, Google Artifact Registry. Les **tags** donnent les versions : `application:v1`, `application:v2`. On déploie la v2, et si elle casse, on revient à la v1.', cmd: 'docker build -t monregistre/inscriptions:v2 .\ndocker push monregistre/inscriptions:v2\nkubectl set image deployment/inscriptions app=monregistre/inscriptions:v2\nkubectl rollout undo deployment/inscriptions   # retour à la v1', plus: 'Un tag peut être **déplacé** : `v2` peut désigner demain une autre image. Pour être certain, on utilise l’empreinte : `image@sha256:…`. Et évite `latest` en production : personne ne sait quelle version tourne.', en: 'registry · tag · digest · rollback' },
    { t: 'Du code au conteneur', b: '**1.** Écrire le code. **2.** Construire l’image. **3.** La publier dans un registre. **4.** La plateforme la récupère et crée les conteneurs. **5.** Nouvelle version : on publie la v2 et on la déploie.', plus: 'Une équipe sérieuse ajoute trois étapes : **analyser** l’image pour trouver les failles connues (Trivy), la **signer** (Sigstore) pour prouver son origine, et garder la liste de ses composants, le **SBOM**.' },
    { t: 'Avantages et limites', b: '**Avantages** : portabilité, isolation, scalabilité, déploiement rapide, gestion simplifiée. **Limites** : orchestration **complexe**, **coût** supérieur au FaaS pour de petites tâches, **images à maintenir**, un peu de **ressources** consommées par chaque conteneur.' },
    { t: 'Les plateformes', b: 'Trois sigles à retenir :', tb: { h: ['Service', 'Fournisseur'], r: [['GKE', 'Google Kubernetes Engine'], ['EKS', 'Amazon Elastic Kubernetes Service'], ['AKS', 'Azure Kubernetes Service'], ['IBM Cloud Kubernetes Service', 'IBM']] }, plus: 'Il existe aussi du CaaS **sans cluster à gérer** : Google Cloud Run, AWS Fargate, Azure Container Apps. Tu donnes une image, la plateforme fait le reste. Cloud Run peut même descendre à zéro conteneur, comme du FaaS.' },
  ],
  quiz: [
    mcq('Il faut déployer dix conteneurs identiques. Combien d’images construire ?', ['Dix', 'Une seule', 'Deux', 'Aucune'], 1, 'L’image est le modèle : on en lance autant de copies que nécessaire.'),
    order('Remets dans l’ordre le chemin vers la production', ['Écrire le code', 'Construire l’image', 'Publier l’image dans le registre', 'La plateforme récupère l’image', 'Les conteneurs démarrent'], 'Le registre est le point de passage entre le développeur et la plateforme.'),
    match('Associe chaque service à son fournisseur', [['EKS', 'AWS'], ['AKS', 'Microsoft'], ['GKE', 'Google']], 'Trois Kubernetes gérés, trois fournisseurs.'),
    tf('Pour corriger un bug, on modifie directement l’image déjà publiée.', false, 'Une image est immuable : on en construit une nouvelle, avec un nouveau tag.'),
    mcq('Pourquoi éviter le tag `latest` en production ?', ['Il est payant', 'Il est plus lourd', 'Il interdit les volumes', 'On ne sait pas quelle version tourne vraiment'], 3, 'Un tag précis, ou mieux l’empreinte sha256, rend le déploiement reproductible.'),
    mcq('Où l’orchestrateur récupère-t-il l’image ?', ['Dans le registre', 'Dans le DNS', 'Dans le navigateur', 'Dans l’hyperviseur'], 0, 'Docker Hub, ECR, ACR ou Artifact Registry.'),
  ],
};

export const choosing: Lesson = {
  id: 'k5',
  title: 'FaaS ou CaaS ? Savoir choisir',
  ref: 'Cours P4, p. 43',
  cards: [
    { t: 'Le comparatif du cours', b: 'Sept critères. Celui du coût et celui de la durée tombent le plus souvent :', tb: { h: ['Critère', 'FaaS', 'CaaS'], r: [['Unité', 'Une fonction', 'Un conteneur'], ['Infrastructure', '100 % gérée', 'Serveurs gérés, orchestration à toi'], ['Scalabilité', 'Automatique, par événement', 'Automatique ou contrôlée'], ['Durée', 'Limitée (Lambda : 15 min)', 'Illimitée'], ['Coût', 'Temps d’exécution', 'Ressources allouées, même inactives'], ['Complexité', 'Simple', 'Images, réseau, orchestrateur'], ['Usage', 'Événements, API légères', 'Microservices, applications avec état']] } },
    { t: 'Quatre questions pour décider', b: '**1.** Ça dure plus de 15 minutes ? → conteneur. **2.** Il faut garder un état ou une connexion ouverte ? → conteneur. **3.** Le trafic est rare ou imprévisible ? → fonction. **4.** Le trafic est fort et constant ? → conteneur, souvent moins cher.' },
    { t: 'Un calcul de coût', b: 'Une fonction reçoit **1 million** de requêtes par mois, dure 200 ms et utilise 512 Mo. Consommation : 1 000 000 × 0,2 s × 0,5 Go = **100 000 Go-secondes**. Au tarif de base d’AWS, cela fait **moins de 2 $ par mois**. Un conteneur allumé en permanence coûte plus. Mais avec 100 fois plus de trafic, le résultat s’inverse souvent.', cmd: '100 000 Go-s × 0,0000166667 $ = 1,67 $\n1 million de requêtes          = 0,20 $\ntotal                          = 1,87 $', plus: 'Ce volume tient même dans le niveau gratuit de Lambda (400 000 Go-secondes et 1 million de requêtes par mois). Faire le calcul devant le prof vaut mieux que dire « c’est moins cher ».' },
    { t: 'La frontière s’efface', b: 'Lambda accepte des **images de conteneur**. Cloud Run fait tourner des conteneurs **facturés à l’usage**, qui descendent à zéro. Le tableau du cours reste la bonne base, mais il décrit deux extrémités, avec beaucoup de services entre les deux.', plus: 'Phrase à garder : « La vraie question n’est plus fonction ou conteneur, mais **combien d’exploitation je veux gérer** et **comment je paie quand rien ne tourne**. »' },
    { t: 'Les autres « as a Service »', b: '**DBaaS** : une base de données gérée (Amazon RDS). **BaaS** : un back-end prêt pour les applications mobiles (Firebase, Supabase). **DaaS** : un bureau à distance. **DRaaS** : la reprise après sinistre. **MLaaS** : des modèles d’IA par API. On regroupe tout sous **XaaS**, « tout en tant que service ».', en: 'Anything as a Service' },
    { t: 'L’échelle complète', b: 'De « je gère tout » à « je ne gère rien » : **sur site → IaaS → CaaS → PaaS → FaaS → SaaS**. À chaque marche, tu gagnes en simplicité et tu perds en contrôle.' },
  ],
  quiz: [
    table('FaaS ou CaaS ?', ['FaaS', 'CaaS'], [['Payé même quand il est inactif', 1], ['Durée d’exécution limitée', 0], ['Application complète avec état', 1], ['Déclenché par un événement', 0], ['Demande un orchestrateur', 1]], 'Une fonction courte et événementielle, ou une application complète.'),
    order('Classe du plus de contrôle au moins de contrôle', ['Sur site', 'IaaS', 'CaaS', 'PaaS', 'FaaS', 'SaaS'], 'Plus on avance, plus le fournisseur en fait.'),
    mcq('Un chat en direct garde des connexions ouvertes des heures. Quel choix ?', ['FaaS classique', 'Un tableur', 'CaaS', 'Une DLQ'], 2, 'Connexions longues et état : un conteneur est plus naturel.'),
    mcq('Une fonction de 1 Go dure 500 ms et est appelée 200 000 fois. Combien de Go-secondes ?', ['100 000', '200 000', '400 000', '50 000'], 0, '200 000 × 0,5 s × 1 Go = 100 000 Go-secondes.'),
    match('Associe chaque sigle à son exemple', [['DBaaS', 'Amazon RDS'], ['BaaS', 'Firebase'], ['CaaS', 'GKE'], ['FaaS', 'AWS Lambda']], 'Tous vendent un service géré, à un niveau différent.'),
    tf('Un trafic très fort et constant est toujours moins cher en FaaS.', false, 'Payer à l’exécution est idéal pour un trafic irrégulier. Quand ça tourne sans arrêt, des conteneurs réservés coûtent souvent moins.'),
  ],
};
