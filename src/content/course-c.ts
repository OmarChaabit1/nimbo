// New lessons for chapters 4 to 6 of the course: deployment, Edge, Fog, governance, attacks, adoption, costs.
import type { Lesson } from '../types';
import { match, mcq, order, table, tf } from './make';

// ---------------- Chapter 4 ----------------
export const deployment: Lesson = {
  id: 'd1',
  title: 'Public, privé, hybride, multi-cloud',
  ref: 'Cours P4, p. 44 à 56',
  cards: [
    { t: 'Une autre question', b: 'Les modèles de **service** (IaaS, PaaS, SaaS) disent **ce que** tu loues. Les modèles de **déploiement** disent **où ça tourne et pour qui**. Les deux se combinent : on peut faire de l’IaaS dans un cloud privé.' },
    { t: 'Cloud public', b: 'L’infrastructure appartient au fournisseur et sert **beaucoup de clients** par Internet. Coût d’entrée faible, scalabilité quasi illimitée, mais peu de contrôle.', ex: 'AWS, Microsoft Azure, Google Cloud.', en: 'public cloud' },
    { t: 'Cloud privé', b: 'L’infrastructure est réservée à **une seule organisation**, chez elle ou chez un hébergeur. Contrôle et sécurité élevés, mais coût élevé et capacité limitée à ce qu’on a acheté.', ex: 'Une banque avec VMware vSphere ou OpenStack dans son datacenter.', en: 'private cloud · on-premises', plus: 'Un parc de VMs n’est pas encore un cloud privé. Il lui faut les **5 caractéristiques** du NIST : libre-service, élasticité, mesure… Sans portail ni automatisation, c’est de la virtualisation.' },
    { t: 'Cloud hybride', b: 'Un cloud privé et un cloud public **reliés entre eux**. Les données sensibles restent en privé, les pics partent dans le public.', ex: 'Un hôpital garde les dossiers des patients chez lui et utilise le public pour son site web. Outils : Azure Arc, AWS Outposts, Google Anthos.', en: 'hybrid cloud · cloud bursting', plus: 'Des noms ont changé : **Azure Stack HCI** s’appelle **Azure Local** depuis novembre 2024, et les clusters **Anthos** sur site font aujourd’hui partie de **Google Distributed Cloud**.' },
    { t: 'Multi-cloud', b: 'Plusieurs fournisseurs **publics** en même temps. On évite de dépendre d’un seul et on prend le meilleur service de chacun. En échange, tout se complique : compétences, sécurité, factures.', ex: 'Le site sur AWS, l’analyse de données sur Google Cloud.', en: 'multi-cloud' },
    { t: 'Hybride ou multi-cloud ?', b: 'La confusion classique. **Hybride** : privé **+** public. **Multi-cloud** : public **+** public. On peut être les deux à la fois.' },
    { t: 'Le tableau du cours', b: 'Cinq critères à savoir justifier :', tb: { h: ['Critère', 'Public', 'Privé', 'Hybride', 'Multi-cloud'], r: [['Contrôle', 'Faible', 'Élevé', 'Moyen', 'Variable'], ['Coût', 'Faible', 'Élevé', 'Moyen', 'Variable'], ['Sécurité', 'Modérée', 'Élevée', 'Élevée', 'Variable'], ['Scalabilité', 'Élevée', 'Moyenne', 'Élevée', 'Élevée'], ['Flexibilité', 'Faible', 'Élevée', 'Élevée', 'Élevée']] }, plus: 'À nuancer à l’oral : « privé = plus sûr » n’est pas automatique. Un cloud public bien configuré est souvent mieux protégé qu’un petit datacenter mal mis à jour. Le privé donne surtout plus de **contrôle**.' },
    { t: 'La nuance qui rapporte des points', b: 'Le cours cite public, privé, hybride et **multi-cloud**. La définition officielle du **NIST** cite public, privé, hybride et **communautaire** : un cloud partagé par des organisations qui ont les mêmes besoins, par exemple plusieurs universités.', plus: 'Phrase prête : « Le NIST définit quatre modèles, dont le communautaire. Le multi-cloud n’en fait pas partie : c’est une **stratégie d’utilisation** de plusieurs fournisseurs, devenue très courante depuis. »', en: 'community cloud' },
  ],
  quiz: [
    table('Quel modèle de déploiement ?', ['Public', 'Privé', 'Hybride', 'Multi'], [['OpenStack réservé à une banque', 1], ['Un site chez un seul fournisseur public', 0], ['Dossiers en privé, site web en public', 2], ['AWS et Google Cloud en même temps', 3]], 'Hybride = privé + public. Multi-cloud = plusieurs publics.'),
    mcq('Quel modèle du NIST ne figure pas dans la liste du cours ?', ['Public', 'Hybride', 'Privé', 'Communautaire'], 3, 'Le cours le remplace par le multi-cloud. Connais les deux listes.'),
    mcq('Une boutique déborde de son datacenter vers le public pendant les soldes. C’est…', ['Du cloud bursting', 'Du single-tenant', 'Du fog', 'Un SLA'], 0, 'Le débordement (bursting) est l’usage typique du cloud hybride.'),
    tf('Des VMs dans une salle serveur forment toujours un cloud privé.', false, 'Il faut aussi le libre-service, l’élasticité et la mesure. Sinon, c’est de la virtualisation.'),
    mcq('Quel est le principal inconvénient du multi-cloud ?', ['Une seule panne arrête tout', 'La complexité de gestion', 'L’absence de scalabilité', 'L’interdiction des conteneurs'], 1, 'Plusieurs consoles, plusieurs modèles de sécurité, plusieurs factures.'),
    match('Associe chaque outil à son usage', [['OpenStack', 'Construire un cloud privé'], ['AWS Outposts', 'Du matériel AWS chez le client'], ['Azure Arc', 'Gérer des ressources partout depuis Azure']], 'Le premier crée un cloud privé, les deux autres relient privé et public.'),
  ],
};

export const edge: Lesson = {
  id: 'd2',
  title: 'Edge computing : calculer sur place',
  ref: 'Cours P4, p. 57 à 63',
  cards: [
    { t: 'L’idée', b: 'Au lieu d’envoyer toutes les données dans un cloud lointain, on les traite **au plus près de l’endroit où elles naissent** : dans la caméra, la voiture ou la machine. On n’envoie au cloud que l’essentiel.', en: 'edge computing · at the edge' },
    { t: 'Trois exemples', b: '**Caméra intelligente** : elle repère un intrus elle-même et n’envoie qu’une alerte. **Voiture autonome** : elle freine sans attendre une réponse d’Internet. **Usine** : un capteur arrête la machine dès qu’une vibration est anormale.' },
    { t: '4 avantages', b: '**Latence très faible**. **Moins de bande passante** : on n’envoie pas tout. **Confidentialité** : les données brutes restent sur place. **Autonomie** : ça marche même si la connexion tombe.' },
    { t: 'Fais le calcul de latence', b: 'À 120 km/h, une voiture avance de **33 mètres par seconde**. Si la réponse du cloud prend 100 ms, elle a déjà roulé **plus de 3 mètres** avant de freiner. Sur place, la décision prend quelques millisecondes.', plus: 'Même avec un réseau parfait, la physique impose un minimum. Dans la fibre, la lumière parcourt environ **200 000 km/s** : 1 000 km coûtent au moins **10 ms aller-retour**. Aucun fournisseur ne peut négocier ça : il faut rapprocher le calcul.', en: 'latency · round-trip time' },
    { t: 'Fais le calcul de bande passante', b: 'Une caméra à 4 Mbit/s produit environ **43 Go par jour**. Cent caméras : **4,3 To par jour**. Si chaque caméra analyse l’image et n’envoie que les alertes, il reste quelques mégaoctets.', cmd: '4 Mbit/s × 86 400 s = 345 600 Mbit\n345 600 / 8         = 43 200 Mo ≈ 43 Go' },
    { t: 'Les limites', b: '**Peu de puissance** et de stockage sur chaque appareil. **Beaucoup d’appareils** à mettre à jour. **Sécurité physique** : on peut voler ou ouvrir la caméra. **Pas de vue globale** : c’est le cloud qui rassemble tout.', plus: 'L’edge ne remplace pas le cloud, il le complète. En IA, le partage habituel est : **entraînement dans le cloud, inférence à l’edge**. On compresse alors le modèle (quantification) pour qu’il tienne sur l’appareil.', en: 'edge AI · inference · quantization' },
    { t: 'Plusieurs « bords »', b: '**Dans l’appareil** : caméra, téléphone. **Sur site** : un petit serveur dans l’usine. **Chez l’opérateur télécom** : dans le réseau 5G. **Dans un CDN** : du code exécuté dans la ville la plus proche de l’utilisateur.', ex: 'AWS IoT Greengrass, Azure IoT Edge, Cloudflare Workers.', plus: 'Un exemple local : Orange Maroc exploite une zone **AWS Wavelength**, présentée comme la première d’Afrique. Le calcul AWS y est placé dans le réseau de l’opérateur.', en: 'MEC, multi-access edge computing · CDN' },
  ],
  quiz: [
    mcq('Pourquoi une voiture autonome ne laisse-t-elle pas le cloud décider du freinage ?', ['Le cloud est interdit aux voitures', 'Les données sont trop petites', 'La latence serait dangereuse', 'Le cloud ne fait pas de calcul'], 2, 'En 100 ms, elle parcourt plus de 3 mètres à 120 km/h.'),
    table('Edge ou cloud ?', ['Edge', 'Cloud'], [['Arrêter une machine en 5 ms', 0], ['Entraîner un grand modèle d’IA', 1], ['Continuer sans connexion', 0], ['Comparer 5 ans de données de 40 usines', 1], ['Flouter les visages avant l’envoi', 0]], 'Vite et sur place : edge. Beaucoup et partout : cloud.'),
    mcq('Combien de Go produit par jour une caméra à 4 Mbit/s ?', ['Environ 43', 'Environ 4', 'Environ 430', 'Environ 1'], 0, '4 Mbit/s × 86 400 s ÷ 8 = 43 200 Mo.'),
    tf('L’edge computing remplace complètement le cloud.', false, 'Il le complète : le cloud garde l’historique, la vue globale et l’entraînement des modèles.'),
    mcq('Quel risque augmente avec l’edge ?', ['La latence', 'La sécurité physique des appareils', 'Le trafic vers le cloud', 'Le nombre de datacenters'], 1, 'Un appareil dans la rue peut être volé, ouvert ou modifié.'),
    match('Associe chaque avantage à sa raison', [['Faible latence', 'Le calcul est tout près'], ['Moins de bande passante', 'On n’envoie que l’essentiel'], ['Autonomie', 'Ça marche hors connexion'], ['Confidentialité', 'Les données brutes restent sur place']], 'Les 4 avantages à citer à l’oral.'),
  ],
};

export const fog: Lesson = {
  id: 'd3',
  title: 'Fog computing et le trio final',
  ref: 'Cours P4, p. 64 à 71',
  cards: [
    { t: 'L’idée', b: 'Le **Fog** est une **couche intermédiaire** entre les appareils et le cloud : des serveurs ou passerelles du réseau local qui rassemblent, filtrent et analysent les données de **plusieurs** appareils. Un **mini-cloud local**.', en: 'fog computing · fog node' },
    { t: 'Pourquoi « brouillard » ?', b: 'Le brouillard est un nuage **près du sol**. Le terme a été popularisé par **Cisco** au début des années 2010, pour l’Internet des objets.', plus: 'Le NIST lui a consacré un modèle en 2018 (**SP 500-325**). Il y ajoute le **mist computing**, la « brume » : une couche encore plus légère, tout au bord du réseau, dans les microcontrôleurs et les capteurs.', en: 'mist computing' },
    { t: 'Deux exemples', b: '**Ville intelligente** : les caméras d’un quartier envoient leurs données à un nœud local, qui règle les feux du quartier. Le cloud reçoit les statistiques. **Réseau électrique** : un nœud équilibre la consommation d’une zone en temps réel.', en: 'smart city · smart grid' },
    { t: 'Edge ou Fog ?', b: 'Demande-toi **qui décide**. **Edge** : l’appareil lui-même, pour lui seul. **Fog** : un nœud du réseau local, pour plusieurs appareils à la fois.', ex: 'La caméra qui voit un accident : edge. Le nœud du quartier qui change tous les feux autour : fog.', plus: 'Dans l’industrie, le mot « fog » recule : on dit souvent « edge » pour les deux, en précisant device edge ou on-premises edge. Le concept d’étage intermédiaire, lui, reste partout. À l’examen, garde la distinction du cours.' },
    { t: 'Le trio en un tableau', b: 'La comparaison à savoir refaire :', tb: { h: ['Critère', 'Edge', 'Fog', 'Cloud'], r: [['Où ?', 'Dans l’appareil', 'Réseau local', 'Datacenter distant'], ['Latence', 'Très faible', 'Faible', 'Plus élevée'], ['Puissance', 'Limitée', 'Moyenne', 'Très grande'], ['Vue', 'Un appareil', 'Une zone', 'Tout le système'], ['Rôle', 'Réagir', 'Coordonner', 'Stocker, analyser, entraîner']] } },
    { t: 'Raconte le trajet d’une donnée', b: 'Un capteur mesure → l’**edge** réagit tout de suite → le **fog** regroupe les données de la zone et coordonne → le **cloud** garde l’historique, trouve les tendances, entraîne le modèle → le modèle amélioré redescend vers l’edge. C’est une boucle.', plus: 'Le nom savant : **cloud continuum**, ou continuum edge-cloud. On ne choisit plus un étage, on répartit le travail entre eux.', en: 'edge-to-cloud continuum' },
  ],
  quiz: [
    table('Edge, Fog ou Cloud ?', ['Edge', 'Fog', 'Cloud'], [['La caméra reconnaît une plaque', 0], ['Un nœud règle les feux d’un quartier', 1], ['L’historique de toute la ville', 2], ['Une montre détecte une chute', 0], ['Entraîner le modèle de prévision', 2]], 'Un appareil, une zone, tout le système.'),
    order('Classe de la latence la plus faible à la plus élevée', ['Edge', 'Fog', 'Cloud'], 'Plus on s’éloigne de l’appareil, plus la réponse est longue.'),
    mcq('Quelle entreprise a popularisé le mot « fog computing » ?', ['Amazon', 'Docker', 'Cisco', 'Salesforce'], 2, 'Cisco, un géant du réseau : logique, le fog vit dans le réseau local.'),
    order('Suis une donnée, du capteur au modèle amélioré', ['Le capteur mesure', 'L’edge réagit', 'Le fog regroupe la zone', 'Le cloud entraîne le modèle', 'Le modèle amélioré redescend'], 'Réagir, coordonner, apprendre, puis recommencer.'),
    tf('Le fog traite les données de plusieurs appareils d’une même zone.', true, 'C’est sa différence avec l’edge, qui décide pour un seul appareil.'),
    mcq('Le « mist computing » du NIST se situe…', ['Dans un datacenter lointain', 'Chez le courtier cloud', 'Entre deux clouds publics', 'Tout au bord, dans les capteurs et microcontrôleurs'], 3, 'La brume est encore plus près du sol que le brouillard.'),
  ],
};

// ---------------- Chapter 5 ----------------
export const governance: Lesson = {
  id: 'g1',
  title: 'Gouvernance et conformité',
  expert: true,
  cards: [
    { t: 'Sécurité, gouvernance, conformité', b: '**Sécurité** : protéger. **Gouvernance** : décider qui a le droit de faire quoi, avec quelles règles et quel budget. **Conformité** : prouver qu’on respecte la loi et les normes. On peut être sécurisé sans être conforme, et l’inverse aussi.', en: 'security · governance · compliance (GRC)' },
    { t: 'La gouvernance en pratique', b: '**Comptes séparés** pour la production et les tests. **Étiquettes** sur chaque ressource (projet, équipe, budget). **Règles automatiques** qui bloquent ce qui est interdit. **Journal d’audit** de toutes les actions.', ex: 'Règle : « aucun stockage public ». Celui qui essaie reçoit une erreur, pas un rappel par email.', plus: 'On parle de **policy as code** : les règles sont des fichiers versionnés et testés. Exemples : Azure Policy, AWS Organizations (SCP), Open Policy Agent. Le tout forme une **landing zone**, un environnement cloud déjà réglé avant d’y poser la première application.', en: 'tags · guardrails · policy as code · landing zone' },
    { t: 'Le Maroc', b: '**Loi 09-08** : données personnelles, contrôlée par la **CNDP**. Envoyer des données personnelles sur des serveurs à l’étranger est un **transfert**, encadré par la loi et souvent soumis à une autorisation. **Loi 05-20** : cybersécurité, suivie par la **DGSSI**.', plus: 'Très récent : le **décret 2-24-921** (octobre 2024) encadre les fournisseurs cloud qui servent les entités vitales du pays. Il prévoit une qualification à **deux niveaux**, le plus haut demandant une souveraineté complète au Maroc.', en: 'data protection · data transfer' },
    { t: 'L’Europe', b: 'Le **RGPD** s’applique depuis mai 2018 dès qu’on vise des personnes dans l’Union européenne, même depuis le Maroc. Principes : finalité, minimisation, consentement, droit à l’effacement. Amende maximale : **20 millions d’euros ou 4 %** du chiffre d’affaires mondial.', plus: 'Le **Data Act** s’applique depuis septembre 2025 et facilite le changement de fournisseur cloud. Les frais de départ, y compris la sortie des données, seront interdits à partir du **12 janvier 2027**.', en: 'GDPR · Data Act' },
    { t: 'Où sont les données ?', b: '**Résidence** : le pays où elles sont stockées. **Souveraineté** : la loi à laquelle elles obéissent. Ce n’est pas pareil !', plus: 'L’exemple clé : le **CLOUD Act** américain (2018) permet à la justice américaine de demander des données à un fournisseur américain **même si le serveur est à Paris**. Choisir une région européenne règle donc la résidence, pas complètement la souveraineté. Pour réduire ce risque : chiffrer avec ses propres clés, ou choisir un fournisseur local qualifié.', en: 'data residency · data sovereignty' },
    { t: 'Les normes à reconnaître', b: 'Un certificat prouve qu’un auditeur a vérifié :', tb: { h: ['Norme', 'Sujet'], r: [['ISO 27001', 'Gestion de la sécurité'], ['ISO 27017', 'Sécurité propre au cloud'], ['ISO 27018', 'Données personnelles dans le cloud'], ['SOC 2', 'Rapport d’audit sur les contrôles'], ['PCI DSS', 'Cartes bancaires']] }, plus: 'Le piège : si AWS est certifié ISO 27001, **ton application ne l’est pas**. Le certificat couvre la partie du fournisseur. C’est encore la responsabilité partagée.' },
  ],
  quiz: [
    match('Associe chaque texte à son sujet', [['Loi 09-08', 'Données personnelles au Maroc'], ['Loi 05-20', 'Cybersécurité au Maroc'], ['RGPD', 'Données personnelles en Europe'], ['CLOUD Act', 'Accès de la justice américaine']], 'Deux textes marocains, un européen, un américain.'),
    tf('Si les données sont dans une région européenne d’un fournisseur américain, la loi américaine ne les concerne jamais.', false, 'La résidence est européenne, mais le CLOUD Act vise le fournisseur, où que soit le serveur.'),
    mcq('Ton fournisseur est certifié ISO 27001. Ton application est donc…', ['Certifiée aussi', 'Exemptée du RGPD', 'À vérifier : seule sa partie est couverte', 'Interdite aux mineurs'], 2, 'La conformité est partagée, comme la sécurité.'),
    mcq('Une règle automatique bloque la création d’un stockage public. C’est…', ['Du policy as code', 'Un cold start', 'Du scale up', 'Une DLQ'], 0, 'La règle s’applique toute seule, avant l’erreur.'),
    table('Sécurité, gouvernance ou conformité ?', ['Sécurité', 'Gouvernance', 'Conformité'], [['Chiffrer un disque', 0], ['Décider qui peut créer des serveurs', 1], ['Passer un audit ISO', 2], ['Étiqueter les ressources par équipe', 1], ['Déclarer un traitement à la CNDP', 2]], 'Protéger, décider, prouver.'),
    mcq('Quel organisme marocain protège les données personnelles ?', ['La CNIL', 'La CNDP', 'Le NIST', 'La CNCF'], 1, 'La CNIL est française, le NIST américain, la CNCF gère des logiciels comme Kubernetes.'),
  ],
};

export const attacks: Lesson = {
  id: 'g2',
  title: 'Attaques réelles et Zero Trust',
  expert: true,
  cards: [
    { t: 'Comment on se fait pirater', b: 'Rarement par un génie. Les causes habituelles : **mauvaise configuration** (stockage public), **identifiants volés** (clé dans GitHub, hameçonnage), **droits trop larges**, **logiciels pas à jour**.' },
    { t: 'Cas d’école : Capital One, 2019', b: 'Une banque américaine, des données sur AWS, environ **106 millions** de personnes touchées. L’attaque a exploité un pare-feu applicatif mal configuré, puis un rôle qui avait **trop de droits** sur le stockage. Amende : **80 millions de dollars**.', plus: 'La technique : une **SSRF**. L’attaquant fait envoyer une requête par le serveur lui-même vers l’adresse interne `169.254.169.254`, qui distribue les identifiants temporaires de la machine. AWS a ensuite sorti **IMDSv2**, qui exige un jeton pour y répondre.', en: 'SSRF, server-side request forgery · instance metadata' },
    { t: 'La leçon', b: 'AWS n’a pas été percé : c’est la partie **du client** qui était mal réglée. Avec le moindre privilège, la même faille aurait donné accès à presque rien.' },
    { t: 'Zero Trust', b: 'L’ancien modèle est un château : une fois dans le réseau, on te fait confiance. Le **Zero Trust** dit : **ne jamais faire confiance, toujours vérifier**. Chaque demande est contrôlée : qui, quel appareil, quel droit, à chaque fois.', plus: 'La référence est le **NIST SP 800-207** (2020). Trois idées à citer : vérifier explicitement, donner le moindre privilège par session, et supposer que l’attaquant est **déjà entré** (assume breach).', en: 'zero trust · never trust, always verify' },
    { t: 'Défense en profondeur', b: 'On empile les protections : si une couche cède, la suivante tient. Réseau (VPC, pare-feu) → identité (MFA, IAM) → application (WAF, validation) → données (chiffrement) → surveillance (journaux, alertes).', ex: 'Un mot de passe volé ne suffit pas s’il y a une MFA et si le compte a peu de droits.', en: 'defense in depth · WAF' },
    { t: 'Rançongiciel et sauvegarde 3-2-1', b: '**3** copies des données, sur **2** supports différents, dont **1** hors site. Et une sauvegarde qu’on n’a jamais restaurée n’est pas une sauvegarde : **teste-la**.', plus: 'La version moderne est **3-2-1-1-0** : une copie **immuable** ou hors ligne, et **zéro** erreur au test de restauration. Une copie immuable ne peut pas être modifiée avant une date, même par un administrateur piraté.', en: 'ransomware · immutable backup' },
    { t: 'Quand ça arrive', b: '**1. Détecter. 2. Contenir** (couper l’accès, changer les clés). **3. Éradiquer** la cause. **4. Restaurer** le service. **5. Apprendre** et corriger.', plus: 'Avec le RGPD, une fuite de données personnelles se notifie à l’autorité sous **72 heures** si elle présente un risque. Les journaux doivent donc exister **avant** l’incident.', en: 'incident response' },
  ],
  quiz: [
    order('Remets dans l’ordre la réponse à un incident', ['Détecter', 'Contenir', 'Éradiquer la cause', 'Restaurer le service', 'Apprendre et corriger'], 'On arrête l’hémorragie avant de réparer.'),
    mcq('Que retenir de l’attaque de Capital One ?', ['Le cloud public est interdit aux banques', 'AWS avait perdu ses clés', 'Le chiffrement ne sert à rien', 'Un rôle avait trop de droits, côté client'], 3, 'Une mauvaise configuration et des droits trop larges : la partie du client.'),
    table('Château fort ou Zero Trust ?', ['Château', 'Zero Trust'], [['Une fois dans le réseau, on est de confiance', 0], ['Chaque demande est vérifiée', 1], ['On suppose que l’attaquant est déjà entré', 1], ['Tout repose sur le mur extérieur', 0]], 'Le Zero Trust ne donne aucune confiance à l’emplacement réseau.'),
    mcq('Dans la règle 3-2-1, que signifie le « 1 » ?', ['Une sauvegarde par an', 'Une copie hors site', 'Un seul administrateur', 'Un seul disque'], 1, 'Un incendie ne doit pas détruire l’original et toutes les copies.'),
    tf('Une MFA protège encore si le mot de passe est volé.', true, 'Il manque la deuxième preuve à l’attaquant. C’est la défense en profondeur.'),
    mcq('Une clé AWS est partie dans un dépôt GitHub public. Premier geste ?', ['Révoquer la clé tout de suite', 'Supprimer le commit et oublier', 'Attendre la facture', 'Rendre le dépôt privé, c’est tout'], 0, 'Des robots lisent GitHub en continu. La clé est compromise, même si le commit disparaît.'),
  ],
};

// ---------------- Chapter 6 ----------------
export const adoption: Lesson = {
  id: 'e1',
  title: 'Faut-il passer au cloud ?',
  expert: true,
  cards: [
    { t: 'Pour et contre', b: 'Une réponse équilibrée cite les deux côtés :', tb: { h: ['Avantages', 'Inconvénients'], r: [['Pas d’investissement initial', 'Facture qui peut déraper'], ['Élasticité', 'Dépendance au fournisseur'], ['Mise en ligne rapide', 'Dépendance à Internet'], ['Services avancés (IA, Big Data)', 'Conformité, données à l’étranger'], ['Disponibilité mondiale', 'Compétences à acquérir']] } },
    { t: '7 facteurs de choix', b: '**Coût** sur 3 à 5 ans. **Charge** : stable ou variable ? **Données** : sensibles, réglementées ? **Latence** exigée. **Compétences** de l’équipe. **Existant** : vieux logiciels, licences. **Stratégie** : accepte-t-on de dépendre d’un fournisseur ?' },
    { t: 'La charge décide souvent', b: 'Charge **variable ou inconnue** : le cloud gagne, car on paie ce qu’on utilise. Charge **stable, forte et prévisible** pendant des années : posséder ses serveurs peut coûter moins cher.', ex: 'Résultats d’examens : un pic deux fois par an, donc cloud. Un calcul qui tourne 24 h/24 depuis 5 ans : à étudier.' },
    { t: 'Le bon réflexe', b: 'Le choix n’est pas « tout ou rien ». On décide **application par application**. Le résultat est souvent hybride.', plus: 'Le vocabulaire a changé : après « cloud first » (le cloud par défaut), on parle de **cloud smart** : le bon emplacement pour chaque charge. Et ramener une application chez soi s’appelle le **rapatriement**.', en: 'cloud first · cloud smart · repatriation' },
    { t: 'Les 5 étapes d’une adoption', b: '**1. Évaluer** : inventaire et objectifs. **2. Préparer** : comptes, sécurité, formation. **3. Pilote** : une application peu risquée. **4. Migrer** par vagues. **5. Optimiser** les coûts et la sécurité, sans fin.', plus: 'Le vrai obstacle est rarement technique. Ce sont les habitudes, les rôles et les compétences : on parle de **conduite du changement**. Un projet pilote réussi convainc mieux qu’un long rapport.', en: 'cloud adoption framework · pilot' },
  ],
  quiz: [
    table('Avantage ou inconvénient du cloud ?', ['Avantage', 'Inconvénient'], [['Pas d’achat de serveurs au départ', 0], ['Dépendance au fournisseur', 1], ['Montée en charge rapide', 0], ['Facture difficile à prévoir', 1], ['Accès à des services d’IA', 0]], 'Une bonne réponse d’examen cite toujours les deux.'),
    mcq('Quelle charge convient le mieux au cloud ?', ['Constante depuis 5 ans', 'Très variable, avec des pics', 'Nulle', 'Toujours à 100 %'], 1, 'On paie le pic seulement quand il a lieu.'),
    order('Remets dans l’ordre une adoption réussie', ['Évaluer l’existant', 'Préparer les comptes et la sécurité', 'Lancer un pilote', 'Migrer par vagues', 'Optimiser en continu'], 'On apprend sur une petite application avant de déplacer les grandes.'),
    mcq('Ramener une application du cloud vers son propre datacenter, c’est…', ['Du bursting', 'Du sharding', 'Un rapatriement', 'Une élasticité'], 2, 'En anglais : cloud repatriation.'),
    tf('Une entreprise doit choisir entre tout mettre dans le cloud et ne rien y mettre.', false, 'On décide application par application, d’où tant d’architectures hybrides.'),
  ],
};

export const money: Lesson = {
  id: 'e2',
  title: 'TCO, 7 R et FinOps',
  expert: true,
  cards: [
    { t: 'Le TCO, ligne par ligne', b: 'Le **coût total de possession** compte tout ce que l’achat cache : matériel, électricité, climatisation, local, réseau, licences, **salaires**, pannes, renouvellement. Dans le cloud, il faut aussi compter la formation, la migration et la **sortie des données**.', en: 'Total Cost of Ownership' },
    { t: 'Un calcul à refaire au tableau', b: 'Chiffres inventés pour l’exemple. **Serveur** : 6 000 € d’achat, puis 250 € par mois. **Cloud** : 500 € par mois. Le cloud coûte 250 € de plus par mois, donc l’achat est amorti en 6 000 ÷ 250 = **24 mois**.', cmd: 'Seuil = achat ÷ (cloud mensuel − frais mensuels sur site)\n      = 6 000 ÷ (500 − 250) = 24 mois', plus: 'La suite de la réponse compte plus que le chiffre : « Si le projet dure moins de 24 mois, ou si la charge varie, le cloud gagne. Et si le serveur dort la moitié du temps, je peux éteindre la VM, donc le seuil recule. »', en: 'break-even point' },
    { t: 'Les 7 R de la migration', b: 'Sept décisions possibles pour chaque application :', tb: { h: ['R', 'Ce qu’on fait'], r: [['Retire', 'On l’arrête, plus personne ne l’utilise'], ['Retain', 'On la garde où elle est'], ['Rehost', 'On la copie telle quelle'], ['Relocate', 'On déplace la plateforme de VMs entière'], ['Repurchase', 'On la remplace par un SaaS'], ['Replatform', 'De petits ajustements, ex. base gérée'], ['Refactor', 'On la réécrit pour le cloud']] }, plus: 'Commence toujours par **Retire** : une partie du parc ne sert plus. C’est la migration la moins chère du monde.' },
    { t: 'FinOps : trois phases', b: '**Informer** : qui dépense quoi, grâce aux étiquettes. **Optimiser** : éteindre, réduire, réserver. **Opérer** : en faire une habitude, avec budgets et alertes. Ingénieurs, finance et métiers décident **ensemble**.', en: 'inform · optimize · operate' },
    { t: 'Les fuites d’argent', b: 'Machines de test allumées la nuit et le week-end. Machines trop grosses. Disques et adresses IP oubliés. Journaux gardés sans limite. Données qui sortent du cloud.', ex: 'Éteindre un serveur de test hors des heures de bureau : il tourne 50 h sur 168 par semaine, soit environ **70 % d’économie**.', plus: 'Regarde le **coût unitaire**, pas la facture totale : le coût par étudiant, par commande, par requête. Une facture qui double avec trois fois plus d’utilisateurs est une bonne nouvelle.', en: 'rightsizing · unit economics' },
  ],
  quiz: [
    match('Associe chaque R à sa décision', [['Retire', 'Arrêter l’application'], ['Rehost', 'Copier telle quelle'], ['Repurchase', 'Passer à un SaaS'], ['Refactor', 'Réécrire pour le cloud']], 'Il reste Retain, Relocate et Replatform.'),
    mcq('Achat 9 000 €, puis 200 € par mois. Cloud : 500 € par mois. Amorti en…', ['18 mois', '45 mois', '30 mois', '12 mois'], 2, '9 000 ÷ (500 − 200) = 30 mois.'),
    order('Remets dans l’ordre les phases du FinOps', ['Informer', 'Optimiser', 'Opérer'], 'On ne peut pas optimiser ce qu’on ne voit pas.'),
    mcq('Remplacer sa base MySQL sur une VM par une base gérée, sans réécrire l’application, c’est…', ['Replatform', 'Retire', 'Refactor', 'Retain'], 0, 'Un petit ajustement qui profite d’un service géré.'),
    tf('Une facture cloud qui augmente est toujours un problème.', false, 'Il faut regarder le coût par utilisateur. S’il baisse, l’entreprise grandit bien.'),
    mcq('Un serveur de test tourne 50 h par semaine au lieu de 168. Économie ?', ['Environ 30 %', 'Environ 50 %', 'Environ 95 %', 'Environ 70 %'], 3, '1 − 50 ÷ 168 = 0,70.'),
  ],
};

export const cases: Lesson = {
  id: 'e3',
  title: 'Études de cas : entrer, sortir, corriger',
  expert: true,
  cards: [
    { t: 'Netflix : tout dans le cloud', b: 'En août **2008**, une base de données corrompue empêche Netflix d’envoyer ses DVD pendant trois jours. L’entreprise décide de quitter ses datacenters. La migration se termine en **janvier 2016** : sept ans, parce qu’elle a **réécrit** ses applications en microservices au lieu de les copier.', plus: 'Netflix est aussi connue pour **Chaos Monkey** : un programme qui éteint des serveurs au hasard, en production, pour vérifier que le service tient.' },
    { t: 'Dropbox : sortir du cloud public', b: 'Dropbox stocke des quantités énormes de fichiers, de façon stable. L’entreprise a construit sa propre infrastructure et a annoncé près de **75 millions de dollars** économisés en deux ans, après de lourds investissements.', plus: 'Ce n’est pas une règle générale : stocker des fichiers **est** le métier de Dropbox, avec une taille et une équipe que presque personne n’a.' },
    { t: '37signals : le petit qui sort', b: 'L’éditeur de Basecamp a acheté ses serveurs en 2023. Sa facture cloud est passée d’environ **3,2 à 1,3 million de dollars par an**, et il attend plus de 10 millions d’économies sur cinq ans.', plus: 'Le contexte compte : une charge stable, des logiciels simples à héberger et une équipe déjà compétente. C’est exactement le cas où posséder peut gagner.' },
    { t: 'Prime Video : revenir au simple', b: 'En 2023, une équipe d’Amazon Prime Video a regroupé un outil de contrôle vidéo fait de fonctions serverless dans **une seule application** sur des serveurs. Coût annoncé : **−90 %**.', plus: 'La raison : les fonctions s’échangeaient sans arrêt des images via le stockage. La leçon n’est pas « les microservices sont mauvais », mais « l’architecture doit suivre **la circulation des données** ».' },
    { t: 'La grille pour analyser un cas', b: 'Devant n’importe quelle étude de cas, réponds à cinq questions : **1.** Quel était le problème ? **2.** La charge est-elle stable ou variable ? **3.** Quelle stratégie (les 7 R) ? **4.** Quel gain, mesuré comment ? **5.** Est-ce que ça s’applique à **nous** ?' },
  ],
  quiz: [
    match('Associe chaque entreprise à sa décision', [['Netflix', 'Tout migrer en réécrivant'], ['Dropbox', 'Construire son propre stockage'], ['37signals', 'Racheter des serveurs'], ['Prime Video', 'Regrouper des fonctions']], 'Quatre contextes, quatre bonnes réponses différentes.'),
    mcq('Pourquoi la migration de Netflix a-t-elle duré sept ans ?', ['Internet était trop lent', 'Elle a réécrit ses applications', 'AWS n’existait pas', 'Elle a changé trois fois de nom'], 1, 'C’est un Refactor, le plus long des 7 R, mais celui qui profite le plus du cloud.'),
    tf('Le cas Dropbox prouve que toute entreprise devrait quitter le cloud.', false, 'Il montre qu’à très grande échelle, avec une charge stable, posséder peut coûter moins cher.'),
    mcq('Quel point commun entre Dropbox et 37signals ?', ['Une charge plutôt stable et prévisible', 'Aucun client', 'Un mainframe', 'Une obligation légale'], 0, 'C’est la situation où l’achat s’amortit le mieux.'),
    mcq('Que mesure Chaos Monkey ?', ['Le prix du stockage', 'La vitesse des disques', 'La résistance aux pannes', 'Le nombre de clients'], 2, 'Il provoque de vraies pannes pour vérifier que le service continue.'),
  ],
};
