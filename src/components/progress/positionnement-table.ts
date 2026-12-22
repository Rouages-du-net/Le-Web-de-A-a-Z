// Table du test de positionnement (page /positionnement/) : LA source unique. Une ligne = un
// prérequis réellement utilisé dans le semestre visé, une question reprise d'un quiz du livre, le
// chapitre qui s'en sert. Le texte des questions n'est PAS ici : il est lu dans les pages au build
// (src/lib/quiz-contenu.mjs).
//
// Pour ajouter ou remplacer une ligne :
// - `quiz` : identifiant du quiz, « /chemin/de/la/page/#rang » ou « …#id » (le même que dans
//   progress.ts), d'un semestre antérieur à `entree` ;
// - `reponse` : début exact de la bonne réponse. Garde-fou : un rang désigne un autre quiz dès qu'on en
//   insère un avant lui dans la page ; le build échoue alors au lieu de poser une autre question ;
// - `utilise` : la page du semestre visé qui a besoin de la notion, et `pour` : à quoi elle y sert
//   (complète la phrase « Sert dans … : ») ;
// - `rattrapage` : page à relire, seulement si ce n'est pas celle du quiz ;
// - `note` : précision affichée avec la question.
// Écarter les quiz qui renvoient à leur page (« le playground ci-dessus ») : ici, ils sont seuls.
//
// Choix faits à la main, en croisant les encadrés « Avant de commencer » des chapitres, ceux des
// pages de partie et les renvois explicites d'un chapitre à l'autre. Contrôles au build
// (positionnement.ts) : pages et quiz connus, semestres cohérents, 10 à 15 lignes par test.

export interface LignePositionnement {
  /** la notion, telle qu'elle apparaît dans le bilan */
  notion: string;
  quiz: string;
  reponse: string;
  utilise: { page: string; pour: string };
  rattrapage?: string;
  note?: string;
}

export interface TestPositionnement {
  /** semestre d'entrée visé */
  entree: 2 | 3 | 4 | 5 | 6;
  /** ce que le test ne vérifie pas et qu'il faut avoir (matériel, comptes, pratique) */
  aussi: string;
  lignes: LignePositionnement[];
}

const S1 = '/01-fondations';
const S2 = '/02-integration-maitrisee';
const S3 = '/03-front-moderne';
const S4 = '/04-specialisation';
const S5 = '/05-autonomie-professionnelle';
const S6 = '/06-vers-le-metier';

const REACT = "L'exemple est en React. Si vous avez appris Vue ou Svelte, répondez « Je ne sais pas » si le code ne vous dit rien.";

export const TESTS: TestPositionnement[] = [
  {
    entree: 2,
    aussi: 'un éditeur de code installé et un compte GitHub',
    lignes: [
      {
        notion: 'Le code de statut HTTP',
        quiz: `${S1}/01-comment-fonctionne-le-web/01-navigateur-et-requetes/#0`,
        reponse: '404 Not Found',
        utilise: { page: `${S2}/03-js-evenementiel/04-api-fetch/`, pour: "distinguer une réponse en erreur d'une réponse utilisable" },
      },
      {
        notion: 'Le code source et la page affichée (DevTools)',
        quiz: `${S1}/01-comment-fonctionne-le-web/03-devtools/#0`,
        reponse: '1 dans le code source, 2 dans Elements',
        utilise: { page: `${S2}/03-js-evenementiel/02-dom-avance/`, pour: 'vérifier dans la page ce que le script a créé' },
      },
      {
        notion: 'Préparer puis enregistrer un commit',
        quiz: `${S1}/01-comment-fonctionne-le-web/04-git-premiers-pas/#0`,
        reponse: "Il n'enregistre rien",
        utilise: { page: `${S2}/05-outils-workflow/01-git/`, pour: "lire l'historique, annuler, publier" },
      },
      {
        notion: 'Ce qui reçoit le focus au clavier',
        quiz: `${S1}/02-html-semantique/02-accessibilite/#1`,
        reponse: 'Le lien et le bouton seulement',
        utilise: { page: `${S2}/05-outils-workflow/03-accessibilite/`, pour: 'tester une page au clavier' },
      },
      {
        notion: "L'envoi d'un formulaire",
        quiz: `${S1}/02-html-semantique/03-formulaires/#1`,
        reponse: 'Le formulaire est envoyé à /panier',
        utilise: { page: `${S2}/06-cote-serveur/01-un-premier-serveur/`, pour: "recevoir et valider ce qu'envoie une page" },
      },
      {
        notion: 'La cascade et la spécificité',
        quiz: `${S1}/03-css-les-bases/01-selecteurs-cascade/#1`,
        reponse: 'green',
        utilise: { page: `${S2}/01-css-avance/04-variables-css/`, pour: 'comprendre quelle valeur prend une variable CSS' },
      },
      {
        notion: 'Le modèle de boîte',
        quiz: `${S1}/03-css-les-bases/02-modele-de-boite/#0`,
        reponse: '250px',
        utilise: { page: `${S2}/01-css-avance/01-grid/`, pour: "dimensionner les zones d'une grille et leurs espaces" },
      },
      {
        notion: 'Flexbox',
        quiz: `${S1}/03-css-les-bases/03-flexbox/#0`,
        reponse: 'Parfaitement centré',
        utilise: { page: `${S2}/01-css-avance/01-grid/`, pour: 'choisir entre un axe (Flexbox) et un quadrillage (Grid)' },
      },
      {
        notion: 'Texte ou nombre : les types',
        quiz: `${S1}/04-javascript-premiers-pas/01-variables-types/#1`,
        reponse: '34, 12, 7',
        utilise: { page: `${S2}/02-typescript/01-pourquoi-typescript/`, pour: 'comprendre quelles erreurs TypeScript évite' },
      },
      {
        notion: 'Les conditions',
        quiz: `${S1}/04-javascript-premiers-pas/02-conditions/#0`,
        reponse: '4.9',
        utilise: { page: `${S2}/02-typescript/02-objets-et-unions/`, pour: 'affiner un type par un test' },
      },
      {
        notion: 'Les boucles',
        quiz: `${S1}/04-javascript-premiers-pas/03-boucles/#0`,
        reponse: '47 1',
        utilise: { page: `${S2}/04-algorithmique/01-parcourir-rechercher-compter/`, pour: 'accumuler, compter, chercher' },
      },
      {
        notion: 'Les fonctions : paramètres et valeur renvoyée',
        quiz: `${S1}/04-javascript-premiers-pas/04-fonctions/#1`,
        reponse: '15 10',
        utilise: { page: `${S2}/02-typescript/03-fonctions-et-generiques/`, pour: "annoter ce qu'une fonction reçoit et renvoie" },
      },
      {
        notion: 'Créer et insérer un élément dans la page',
        quiz: `${S1}/04-javascript-premiers-pas/06-le-dom/#1`,
        reponse: '0 puis 1',
        utilise: { page: `${S2}/03-js-evenementiel/02-dom-avance/`, pour: 'construire une liste à partir de données' },
      },
      {
        notion: 'Écouter un clic',
        quiz: `${S1}/04-javascript-premiers-pas/07-premiers-evenements/#1`,
        reponse: 'Bonjour une seule fois',
        utilise: { page: `${S2}/03-js-evenementiel/01-event-state-render/`, pour: 'relier un événement, un état et un affichage' },
      },
      {
        notion: 'Se déplacer dans un terminal',
        quiz: `${S1}/05-heberger-son-site/01-terminal-et-systeme/#chemins-pwd`,
        reponse: '/home/lea/sites/portfolio',
        utilise: { page: `${S2}/05-outils-workflow/01-git/`, pour: 'lancer Git dans le bon dossier' },
      },
    ],
  },
  {
    entree: 3,
    aussi: 'Node.js installé sur votre poste et un dépôt Git à vous',
    lignes: [
      {
        notion: 'CSS Grid',
        quiz: `${S2}/01-css-avance/01-grid/#0`,
        reponse: '2 lignes (3 + 2)',
        utilise: { page: `${S3}/08-integration-avancee/04-de-la-maquette-au-code/`, pour: "intégrer la grille d'une maquette" },
      },
      {
        notion: 'Les media queries',
        quiz: `${S2}/01-css-avance/03-responsive/#0`,
        reponse: '2 colonnes',
        utilise: { page: `${S3}/08-integration-avancee/01-sass-et-frameworks-css/`, pour: 'rendre une application responsive' },
      },
      {
        notion: 'Les variables CSS',
        quiz: `${S2}/01-css-avance/04-variables-css/#1`,
        reponse: 'green',
        utilise: { page: `${S3}/08-integration-avancee/04-de-la-maquette-au-code/`, pour: "transformer les couleurs d'une maquette en jetons" },
      },
      {
        notion: 'Les types union en TypeScript',
        quiz: `${S2}/02-typescript/02-objets-et-unions/#2`,
        reponse: "Non : 'livree' ne fait pas partie",
        utilise: { page: `${S3}/03-serveur-et-donnees/07-modeliser-une-interface/`, pour: "décrire les états et les événements d'une interface" },
      },
      {
        notion: 'Les génériques en TypeScript',
        quiz: `${S2}/02-typescript/03-fonctions-et-generiques/#0`,
        reponse: 'Non : nom est string | undefined',
        utilise: { page: `${S3}/04-structures-et-complexite/01-structures-de-donnees/`, pour: 'écrire une pile ou une file réutilisable' },
      },
      {
        notion: 'Le modèle event → state → render',
        quiz: `${S2}/03-js-evenementiel/01-event-state-render/#0`,
        reponse: '0',
        utilise: { page: `${S3}/02-du-vanilla-aux-frameworks/02-premiers-pas-framework/`, pour: 'comprendre ce que le framework fait à votre place' },
      },
      {
        notion: "filter et map sur un tableau d'objets",
        quiz: `${S2}/03-js-evenementiel/03-tableaux-objets/#0`,
        reponse: "['Clavier', 'Souris', 'Écran']",
        utilise: { page: `${S3}/01-penser-en-composants/01-decomposer/`, pour: "afficher un composant par élément d'une liste" },
      },
      {
        notion: 'fetch et ses erreurs',
        quiz: `${S2}/03-js-evenementiel/04-api-fetch/#0`,
        reponse: 'reponse.json() échoue',
        utilise: { page: `${S3}/03-serveur-et-donnees/02-api-rest/`, pour: "appeler l'API que vous écrivez" },
      },
      {
        notion: "L'ordre d'exécution du code asynchrone",
        quiz: `${S2}/03-js-evenementiel/05-stocker-et-attendre/#ordre-boucle`,
        reponse: '1, 4, 3, 2',
        utilise: { page: `${S3}/05-patterns-de-conception/03-patterns-de-structure/`, pour: 'lire du code qui attend une réponse (await, Promise)' },
      },
      {
        notion: 'La recherche dichotomique',
        quiz: `${S2}/04-algorithmique/01-parcourir-rechercher-compter/#2`,
        reponse: '26, 41, 47',
        utilise: { page: `${S3}/04-structures-et-complexite/02-complexite/`, pour: "comparer deux algorithmes par leur nombre d'étapes" },
      },
      {
        notion: 'Branches et conflits avec Git',
        quiz: `${S2}/05-outils-workflow/02-collaboratif/#1`,
        reponse: 'src/style.css uniquement',
        utilise: { page: `${S3}/08-integration-avancee/05-piloter-un-agent-de-code/`, pour: 'isoler un travail dans une branche et relire son diff' },
      },
      {
        notion: 'Le contraste des textes',
        quiz: `${S2}/05-outils-workflow/03-accessibilite/#1`,
        reponse: 'b uniquement',
        utilise: { page: `${S3}/08-integration-avancee/02-accessibilite-rgaa/`, pour: 'auditer une page critère par critère' },
      },
      {
        notion: "Les routes d'un serveur Express",
        quiz: `${S2}/06-cote-serveur/01-un-premier-serveur/#0`,
        reponse: "404 et { erreur: 'Projet introuvable' }",
        utilise: { page: `${S3}/03-serveur-et-donnees/01-comprendre-backend/`, pour: 'organiser un serveur plus complet' },
      },
      {
        notion: 'La jointure SQL',
        quiz: `${S2}/06-cote-serveur/02-modeliser-et-stocker/#1`,
        reponse: '2 lignes, toutes deux pour',
        utilise: { page: `${S3}/03-serveur-et-donnees/04-bases-de-donnees/`, pour: 'croiser et regrouper des données' },
      },
      {
        notion: "Les hôtes virtuels d'un serveur web",
        quiz: `${S2}/07-heberger-et-reseaux/02-exploiter-un-hebergement/#hote-par-defaut`,
        reponse: 'Le site défini par 000-default.conf',
        utilise: { page: `${S3}/07-heberger-un-service/03-configurer-un-serveur-web/`, pour: 'configurer plusieurs sites et leurs redirections' },
      },
    ],
  },
  {
    entree: 4,
    aussi: 'un projet fait avec un framework front (React, Vue ou Svelte), même petit',
    lignes: [
      {
        notion: 'Branche locale et branche distante',
        quiz: `${S2}/05-outils-workflow/02-collaboratif/#0`,
        reponse: 'Non : le commit est téléchargé',
        utilise: { page: `${S4}/05-vers-le-stage/02-arriver-sur-un-projet/`, pour: "travailler dans le dépôt d'une équipe" },
      },
      {
        notion: "Le contenu passé à un composant (children)",
        quiz: `${S3}/01-penser-en-composants/01-decomposer/#1`,
        reponse: 'Seulement le titre',
        utilise: { page: `${S4}/01-front-profondeur/04-design-systems/`, pour: 'écrire un bouton ou un panneau réutilisable' },
        note: REACT,
      },
      {
        notion: "Où placer l'état partagé",
        quiz: `${S3}/01-penser-en-composants/03-communication/#1`,
        reponse: 'App',
        utilise: { page: `${S4}/01-front-profondeur/01-state-management/`, pour: 'savoir quand un état global devient utile' },
      },
      {
        notion: 'Classes et objets',
        quiz: `${S3}/01-penser-en-composants/04-objets-et-classes/#1`,
        reponse: 'Dune false undefined',
        utilise: { page: `${S4}/02-back-profondeur/05-framework-serveur/`, pour: 'écrire des contrôleurs et des services sous forme de classes' },
      },
      {
        notion: "Mettre à jour l'état d'un composant",
        quiz: `${S3}/02-du-vanilla-aux-frameworks/02-premiers-pas-framework/#0`,
        reponse: '1',
        utilise: { page: `${S4}/01-front-profondeur/03-tests/`, pour: "prévoir ce qu'un composant doit afficher après un clic" },
        note: REACT,
      },
      {
        notion: 'État local ou état global',
        quiz: `${S3}/02-du-vanilla-aux-frameworks/04-etat-global/#0`,
        reponse: '2 et 0',
        utilise: { page: `${S4}/01-front-profondeur/01-state-management/`, pour: 'partager un état entre composants éloignés' },
        note: REACT,
      },
      {
        notion: 'La validation côté serveur',
        quiz: `${S3}/03-serveur-et-donnees/01-comprendre-backend/#1`,
        reponse: 'La commande est enregistrée avec une quantité de -50',
        utilise: { page: `${S4}/02-back-profondeur/01-architecture/`, pour: 'décider où placer la validation' },
      },
      {
        notion: "Les paramètres d'une API REST",
        quiz: `${S3}/03-serveur-et-donnees/02-api-rest/#0`,
        reponse: '{ page: "2", suivante: "21" }',
        utilise: { page: `${S4}/02-back-profondeur/07-au-dela-rest/`, pour: 'comparer REST aux autres approches' },
      },
      {
        notion: 'LEFT JOIN et GROUP BY',
        quiz: `${S3}/03-serveur-et-donnees/04-bases-de-donnees/#1`,
        reponse: '3 lignes, et 0 pour',
        utilise: { page: `${S4}/02-back-profondeur/03-orm-bdd/`, pour: 'savoir quelle requête écrit un ORM' },
      },
      {
        notion: 'Protéger une route',
        quiz: `${S3}/03-serveur-et-donnees/05-sessions-et-droits/#0`,
        reponse: 'La sauvegarde (200)',
        utilise: { page: `${S4}/03-deploiement/05-authentification-et-sessions/`, pour: 'vérifier la connexion, puis le rôle' },
      },
      {
        notion: 'Regrouper les appels (debounce)',
        quiz: `${S3}/04-structures-et-complexite/03-memoisation-et-cache/#2`,
        reponse: '1',
        utilise: { page: `${S4}/01-front-profondeur/02-performance/`, pour: 'faire moins de requêtes' },
      },
      {
        notion: "S'abonner et se désabonner (Observer)",
        quiz: `${S3}/05-patterns-de-conception/04-patterns-de-comportement/#0`,
        reponse: 'badge puis total',
        utilise: { page: `${S4}/01-front-profondeur/01-state-management/`, pour: 'comprendre comment un store prévient les composants' },
      },
      {
        notion: "L'enchaînement des middlewares",
        quiz: `${S3}/05-patterns-de-conception/05-patterns-du-web/#0`,
        reponse: 'A avant, B avant, route, B après, A après',
        utilise: { page: `${S4}/02-back-profondeur/01-architecture/`, pour: 'traiter les erreurs après les routes' },
      },
      {
        notion: 'Les droits du serveur web sur les fichiers',
        quiz: `${S3}/07-heberger-un-service/03-configurer-un-serveur-web/#1`,
        reponse: 'Lire .env et index.html',
        utilise: { page: `${S4}/03-deploiement/02-deploiement/`, pour: 'mettre une application en ligne sans exposer ses secrets' },
      },
    ],
  },
  {
    entree: 5,
    aussi: 'une application complète (front, API, base de données) déjà mise en ligne, seul ou en équipe',
    lignes: [
      {
        notion: "L'image qui retarde l'affichage (LCP)",
        quiz: `${S4}/01-front-profondeur/02-performance/#0`,
        reponse: 'Retirer loading="lazy" de l\'image hero',
        utilise: { page: `${S5}/01-front-avance/01-rendering-moderne/`, pour: 'choisir une stratégie de rendu' },
      },
      {
        notion: 'Écrire un test de composant',
        quiz: `${S4}/01-front-profondeur/03-tests/#0`,
        reponse: 'Il échoue : getByText',
        utilise: { page: `${S5}/02-back-avance/05-tests-et-doc-generes-par-ia/`, pour: 'juger les tests écrits par une IA' },
        note: "Le composant est en React, le test utilise Vitest et Testing Library. Si vous avez testé autrement, répondez « Je ne sais pas » si le code ne vous dit rien.",
      },
      {
        notion: "Les couches d'une API",
        quiz: `${S4}/02-back-profondeur/01-architecture/#0`,
        reponse: 'Il mélange validation',
        utilise: { page: `${S5}/02-back-avance/04-mvc-et-patrons/`, pour: "lire l'architecture d'un framework full stack" },
      },
      {
        notion: 'La transaction en base de données',
        quiz: `${S4}/02-back-profondeur/03-orm-bdd/#1`,
        reponse: '3',
        utilise: { page: `${S5}/05-ateliers/21-atelier-api-complete/`, pour: 'enregistrer un emprunt en une seule opération' },
      },
      {
        notion: 'La validation dans un framework serveur (DTO)',
        quiz: `${S4}/02-back-profondeur/05-framework-serveur/#dto-salleid`,
        reponse: '400',
        utilise: { page: `${S5}/05-ateliers/21-atelier-api-complete/`, pour: 'décrire ce que chaque route accepte' },
      },
      {
        notion: 'Les secrets et le front',
        quiz: `${S4}/03-deploiement/02-deploiement/#1`,
        reponse: "N'importe quel visiteur",
        utilise: { page: `${S5}/06-integrer-l-ia/02-modele-distant-ou-local/`, pour: "appeler un modèle d'IA sans publier la clé" },
      },
      {
        notion: "Un script de déploiement qui s'arrête à la première erreur",
        quiz: `${S4}/03-deploiement/02-deploiement/#3`,
        reponse: 'rsync envoie le dist/',
        utilise: { page: `${S5}/03-cybersecurite/04-ci-cd/`, pour: 'passer du script au déploiement continu' },
      },
      {
        notion: "Les ports d'un conteneur",
        quiz: `${S4}/03-deploiement/03-conteneurs-introduction/#port-hote-conteneur`,
        reponse: 'http://localhost:8080',
        utilise: { page: `${S5}/03-cybersecurite/05-docker/`, pour: 'faire tourner plusieurs conteneurs ensemble' },
      },
      {
        notion: 'Les critères de sécurité DICP',
        quiz: `${S4}/03-deploiement/04-dicp-et-cryptographie/#dicp-incident`,
        reponse: "L'intégrité et la preuve",
        utilise: { page: `${S5}/02-back-avance/06-authentification-forte/`, pour: 'justifier un second facteur' },
      },
      {
        notion: 'Connexion (401) ou autorisation (403)',
        quiz: `${S4}/03-deploiement/05-authentification-et-sessions/#1`,
        reponse: '403 Accès refusé',
        utilise: { page: `${S5}/02-back-avance/06-authentification-forte/`, pour: 'renforcer une connexion qui existe déjà' },
      },
      {
        notion: 'La faille XSS',
        quiz: `${S4}/03-deploiement/06-securite-web/#0`,
        reponse: 'XSS',
        utilise: { page: `${S5}/06-integrer-l-ia/03-enrichir-le-contexte-et-agents/`, pour: "afficher sans danger la réponse d'un modèle" },
      },
      {
        notion: 'Détecter une collision',
        quiz: `${S4}/04-dispositifs-interactifs/01-mini-jeu-canvas/#0`,
        reponse: 'false, true, false',
        utilise: { page: `${S5}/08-dispositifs-interactifs/01-graphismes-interactifs/`, pour: 'programmer une boucle de jeu et ses collisions' },
      },
      {
        notion: 'Du pixel aux coordonnées de la scène 3D',
        quiz: `${S4}/04-dispositifs-interactifs/03-premiers-pas-en-3d/#0`,
        reponse: '0.5 0.5',
        utilise: { page: `${S5}/08-dispositifs-interactifs/01-graphismes-interactifs/`, pour: 'savoir quel objet de la scène est visé' },
      },
    ],
  },
  {
    entree: 6,
    aussi: 'un projet du S5 dont vous pouvez parler : code, tests, mise en ligne, choix',
    lignes: [
      {
        notion: "Tester ce que voit l'utilisateur",
        quiz: `${S4}/01-front-profondeur/03-tests/#1`,
        reponse: 'B — il teste ce que',
        utilise: { page: `${S6}/01-qualite-et-tests/02-strategie-de-test/`, pour: 'choisir à quel niveau tester' },
      },
      {
        notion: 'Monolithe ou microservices',
        quiz: `${S5}/02-back-avance/02-microservices/#0`,
        reponse: 'Monolithe Next.js',
        utilise: { page: `${S6}/03-livrer-en-pro/01-microservices-et-livraison/`, pour: 'décider quand découper une application' },
      },
      {
        notion: 'Un test qui peut échouer',
        quiz: `${S5}/02-back-avance/05-tests-et-doc-generes-par-ia/#test-genere-tautologique`,
        reponse: 'D seulement',
        utilise: { page: `${S6}/01-qualite-et-tests/02-strategie-de-test/`, pour: 'repérer une couverture qui ment' },
      },
      {
        notion: "Ce que bloque l'intégration continue",
        quiz: `${S5}/03-cybersecurite/04-ci-cd/#1`,
        reponse: 'Le merge est accepté : sans règle de branche',
        utilise: { page: `${S6}/03-livrer-en-pro/01-microservices-et-livraison/`, pour: 'livrer chaque service par son pipeline' },
      },
      {
        notion: 'Le réseau entre conteneurs',
        quiz: `${S5}/03-cybersecurite/05-docker/#compose-localhost`,
        reponse: 'Non : dans le conteneur api',
        utilise: { page: `${S6}/03-livrer-en-pro/01-microservices-et-livraison/`, pour: 'faire communiquer des services séparés' },
      },
      {
        notion: "Les niveaux d'un journal",
        quiz: `${S5}/03-cybersecurite/06-surveiller-en-production/#0`,
        reponse: 'Les lignes warn et error',
        utilise: { page: `${S6}/03-livrer-en-pro/01-microservices-et-livraison/`, pour: "suivre une requête d'un service à l'autre" },
      },
      {
        notion: 'Attendre au bon endroit dans un test de bout en bout',
        quiz: `${S5}/03-cybersecurite/10-tests-de-bout-en-bout/#1`,
        reponse: 'A seulement',
        utilise: { page: `${S6}/01-qualite-et-tests/02-strategie-de-test/`, pour: 'garder peu de tests de bout en bout, mais fiables' },
      },
      {
        notion: 'Un README qui permet de démarrer',
        quiz: `${S5}/04-projet-integrateur/02-documentation/#0`,
        reponse: "L'étape de configuration",
        utilise: { page: `${S6}/03-livrer-en-pro/02-reussir-le-stage-final/`, pour: 'passer la main à la fin du stage' },
      },
      {
        notion: 'Défendre un choix technique',
        quiz: `${S5}/04-projet-integrateur/04-soutenance/#1`,
        reponse: 'B',
        utilise: { page: `${S6}/03-livrer-en-pro/02-reussir-le-stage-final/`, pour: 'préparer la soutenance de stage' },
      },
      {
        notion: "Le nom accessible d'un bouton",
        quiz: `${S5}/07-complements/02-accessibilite-avancee/#1`,
        reponse: '« Fermer la fenêtre, bouton »',
        utilise: { page: `${S6}/01-qualite-et-tests/02-strategie-de-test/`, pour: "compléter les tests d'accessibilité automatiques" },
      },
      {
        notion: "L'accessibilité d'un canvas",
        quiz: `${S5}/08-dispositifs-interactifs/01-graphismes-interactifs/#1`,
        reponse: "Rien d'utile",
        utilise: { page: `${S6}/02-realite-augmentee/01-webxr-immersive-ar/`, pour: 'prévoir un repli à côté de la scène 3D' },
      },
      {
        notion: 'La position de la tête en réalité virtuelle',
        quiz: `${S5}/08-dispositifs-interactifs/02-tp-realite-virtuelle/#0`,
        reponse: "D'environ 1,41 m",
        utilise: { page: `${S6}/02-realite-augmentee/01-webxr-immersive-ar/`, pour: "placer des objets dans un espace que l'appareil mesure" },
      },
    ],
  },
];
