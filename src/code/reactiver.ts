// Questions des encadrés « Réactiver » (src/components/pedagogy/Reactiver.astro).
//
// Une entrée par groupe de chapitres (« 2.3 » = groupe 3 de la Partie 2), placée en tête de la
// première page du groupe. Chaque question porte sur une notion d'un cycle précédent dont le groupe
// a besoin, en allant volontairement chercher deux ou trois semestres en arrière (voir l'annexe
// « Les spirales du livre »). La réponse reprend ce que dit le chapitre d'origine : en cas de
// modification de ce chapitre, vérifiez la réponse et le lien.
//
// Mise en forme permise dans `question` et `reponse` : `code` et **gras** (le reste est échappé).

export interface Rappel {
  question: string;
  reponse: string;
  /** Numéro et titre du chapitre d'origine, ex. « 1.3.3 Flexbox ». */
  chapitre: string;
  /** Adresse du chapitre d'origine, avec la barre finale. */
  lien: string;
}

/** « S1 » pour « 1.3.3 Flexbox », « Prologue » pour « 0.4 … ». */
export function cycleDe(chapitre: string): string {
  const semestre = chapitre.trim().split('.')[0];
  return semestre === '0' ? 'Prologue' : `S${semestre}`;
}

const S1 = '/01-fondations';
const S2 = '/02-integration-maitrisee';
const S3 = '/03-front-moderne';
const S4 = '/04-specialisation';
const S5 = '/05-autonomie-professionnelle';

export const reactiver: Record<string, Rappel[]> = {
  // ---------------------------------------------------------------- Partie 1
  '1.3': [
    {
      question: 'Dans une page HTML, quel élément regroupe les métadonnées, ce qui ne s\'affiche pas dans la page elle-même ?',
      reponse:
        '`<head>` : l\'encodage (`<meta charset="UTF-8">`), le réglage du viewport, le `<title>` de l\'onglet. Le contenu visible va dans `<body>`. C\'est aussi dans `<head>` que vous relierez votre feuille de style.',
      chapitre: '1.1.2 HTML, structure du web',
      lien: `${S1}/01-comment-fonctionne-le-web/02-html-structure/`,
    },
    {
      question: 'Pourquoi écrire `<nav>` plutôt qu\'un `<div>` pour un bloc de liens de navigation ?',
      reponse:
        'Un `<div>` n\'a aucun sens : c\'est une boîte neutre. `<nav>` annonce « ici se trouve un bloc de liens de navigation » à tous les lecteurs du HTML (navigateur, lecteurs d\'écran, moteurs de recherche, mode lecture), sans une ligne de CSS. Le CSS habille ce sens, il ne le remplace pas.',
      chapitre: '1.2.1 Balises et sens',
      lien: `${S1}/02-html-semantique/01-balises-et-sens/`,
    },
    {
      question: 'Dans les DevTools, où voir les règles CSS appliquées à un élément, et les essayer sans risque ?',
      reponse:
        'Onglet **Elements** : sélectionnez l\'élément (icône de sélection, ou `Ctrl+Shift+C`), le panneau **Styles** (**Règles** dans Firefox) liste ses règles. Modifiez une valeur ou décochez une propriété : tout revient au rechargement, car ces modifications n\'existent que dans votre navigateur.',
      chapitre: '1.1.3 Premier contact avec les DevTools',
      lien: `${S1}/01-comment-fonctionne-le-web/03-devtools/`,
    },
  ],
  '1.4': [
    {
      question: 'Que cible le sélecteur `.carte` ? Et `#hero` ?',
      reponse:
        '`.carte` cible tous les éléments qui portent la classe `carte` ; `#hero`, l\'élément dont l\'id est `hero` (rare : préférez les classes). JavaScript réutilise exactement ces sélecteurs pour retrouver des éléments dans la page, par exemple `document.querySelector(\'#message\')`.',
      chapitre: '1.3.1 Sélecteurs et cascade',
      lien: `${S1}/03-css-les-bases/01-selecteurs-cascade/`,
    },
    {
      question: 'Une page ne réagit pas comme prévu. Quel onglet des DevTools ouvrir en premier ?',
      reponse:
        'La **Console** : elle affiche les erreurs en rouge, les avertissements en jaune, et bientôt les messages de votre code (`console.log()`). Elle exécute aussi du JavaScript sur la page ouverte : tapez une expression, `Entrée`, le résultat s\'affiche.',
      chapitre: '1.1.3 Premier contact avec les DevTools',
      lien: `${S1}/01-comment-fonctionne-le-web/03-devtools/`,
    },
    {
      question: 'Pourquoi un `<div>` cliquable ne suffit-il pas pour déclencher une action ?',
      reponse:
        'Il ne réagit qu\'à la souris : `Tab` ne l\'atteint pas, `Entrée` et `Espace` ne le déclenchent pas, et le lecteur d\'écran ne l\'annonce pas comme un bouton. Un `<button>` fait tout cela nativement. Un lien mène à une autre adresse ; un bouton déclenche une action sur la page.',
      chapitre: '1.2.2 Accessibilité dès le départ',
      lien: `${S1}/02-html-semantique/02-accessibilite/`,
    },
  ],
  '1.5': [
    {
      question: 'Que fait le DNS quand vous tapez une adresse dans le navigateur ?',
      reponse:
        'Il traduit le nom de domaine en **adresse IP**, la suite de nombres par laquelle les machines se trouvent sur Internet (comme `203.0.113.42`). La réponse est gardée en cache quelque temps : à la visite suivante, la traduction est souvent immédiate.',
      chapitre: '1.1.1 Le navigateur et les requêtes',
      lien: `${S1}/01-comment-fonctionne-le-web/01-navigateur-et-requetes/`,
    },
    {
      question: 'Un serveur répond `404`, un autre `500`. Que vous dit chaque code ?',
      reponse:
        'Le premier chiffre donne la famille : `2xx` succès, `3xx` redirection, `4xx` erreur du côté client, `5xx` erreur du côté serveur. `404` : cette page n\'existe pas ; `500` : le serveur a un problème. Le code se lit dans l\'onglet Network (Réseau) des DevTools.',
      chapitre: '1.1.1 Le navigateur et les requêtes',
      lien: `${S1}/01-comment-fonctionne-le-web/01-navigateur-et-requetes/`,
    },
    {
      question: 'Vous avez poussé par erreur un mot de passe sur un dépôt public, puis supprimé le fichier dans un nouveau commit. Est-ce réglé ?',
      reponse:
        'Non : un dépôt public est lisible par tout le monde, **historique compris**, et l\'ancienne version du fichier y reste. Considérez le secret comme compromis et changez-le. Pour éviter l\'accident : `git status` avant chaque commit, et un `.gitignore` créé avant le premier.',
      chapitre: '1.1.4 Git, premiers pas',
      lien: `${S1}/01-comment-fonctionne-le-web/04-git-premiers-pas/`,
    },
  ],

  // ---------------------------------------------------------------- Partie 2
  '2.1': [
    {
      question: 'En Flexbox, avec `flex-direction: column`, dans quelle direction va l\'axe principal ?',
      reponse:
        'Vertical : les éléments s\'empilent, et l\'axe secondaire devient horizontal. Les propriétés d\'alignement suivent les axes, pas l\'écran : posez-vous toujours la question « quel est mon axe principal ? ».',
      chapitre: '1.3.3 Flexbox',
      lien: `${S1}/03-css-les-bases/03-flexbox/`,
    },
    {
      question: 'Une boîte a `width: 200px`, `padding: 20px` et `border: 5px solid`. Quelle largeur occupe-t-elle sans `box-sizing: border-box`, et avec ?',
      reponse:
        'Sans : 200 + 20 × 2 + 5 × 2 = **250px**, car `width` ne compte que le contenu. Avec `border-box`, la boîte fait **200px** (la marge reste en plus) et le contenu rétrécit à 150px. D\'où la règle `*, *::before, *::after { box-sizing: border-box; }` en tête de chaque projet.',
      chapitre: '1.3.2 Modèle de boîte',
      lien: `${S1}/03-css-les-bases/02-modele-de-boite/`,
    },
    {
      question: 'Deux règles donnent une couleur différente au même lien : `nav a` et `.menu a`. Laquelle gagne ?',
      reponse:
        '`.menu a`, de spécificité (0, 1, 1), contre (0, 0, 2) pour `nav a` : on compare colonne par colonne, de gauche à droite, et une classe bat n\'importe quel nombre d\'éléments. L\'ordre d\'apparition ne départage qu\'à spécificité égale.',
      chapitre: '1.3.1 Sélecteurs et cascade',
      lien: `${S1}/03-css-les-bases/01-selecteurs-cascade/`,
    },
  ],
  '2.2': [
    {
      question: 'Que vaut `\'3\' + 4` en JavaScript ? Et `\'3\' * 4` ?',
      reponse:
        '`\'34\'` : dès qu\'un côté du `+` est une chaîne, l\'autre est converti et les deux sont collés. `\'3\' * 4` vaut `12`, car `*` ne sait que multiplier. Ces conversions automatiques (la **coercition**) ne déclenchent aucune erreur : c\'est ce qui rend le premier cas dangereux.',
      chapitre: '1.4.1 Variables et types',
      lien: `${S1}/04-javascript-premiers-pas/01-variables-types/`,
    },
    {
      question: '`const panier = [\'carnet\'];` Peut-on ensuite écrire `panier.push(\'stylo\')` ? Et `panier = [\'gomme\']` ?',
      reponse:
        'Oui pour `push` : `const` n\'empêche pas de modifier l\'intérieur d\'un tableau ou d\'un objet. Non pour la réaffectation : `const` interdit de donner une autre valeur à la variable avec `=` (`TypeError`). Règle du livre : `const` par défaut, `let` seulement si la valeur doit changer.',
      chapitre: '1.4.1 Variables et types',
      lien: `${S1}/04-javascript-premiers-pas/01-variables-types/`,
    },
    {
      question: 'Que valent `\'10\' === 10` et `\'10\' > \'9\'` ? Quel réflexe en tirer pour `input.value` ?',
      reponse:
        'Les deux sont faux. `===` compare la valeur **et** le type, sans conversion ; deux chaînes se comparent caractère par caractère, et `\'1\'` vient avant `\'9\'`. Or `input.value` est toujours une chaîne, même pour un `type="number"` : convertissez dès la lecture, `Number(input.value)`.',
      chapitre: '1.4.2 Conditions',
      lien: `${S1}/04-javascript-premiers-pas/02-conditions/`,
    },
  ],
  '2.3': [
    {
      question: 'Un pseudo saisi par un visiteur doit s\'afficher dans la page. `textContent` ou `innerHTML` ?',
      reponse:
        '`textContent`, qui affiche la chaîne telle quelle, chevrons compris. `innerHTML` l\'interpréterait comme du HTML : un pseudo contenant une balise, voire du code, serait inséré dans la page des autres visiteurs (faille **XSS**). Règle du S1 : `textContent` pour le texte, `createElement` pour la structure.',
      chapitre: '1.4.6 Le DOM',
      lien: `${S1}/04-javascript-premiers-pas/06-le-dom/`,
    },
    {
      question: 'Pour traiter un formulaire en JavaScript, quel événement écouter, sur quel élément, et pourquoi appeler `event.preventDefault()` ?',
      reponse:
        '`submit`, sur le `<form>` (pas `click` sur le bouton) : il se déclenche aussi avec `Entrée` dans un champ. Par défaut, le navigateur envoie le formulaire et **recharge la page**, ce qui efface ce que votre script a affiché ; `preventDefault()` annule ce comportement.',
      chapitre: '1.4.7 Premiers événements',
      lien: `${S1}/04-javascript-premiers-pas/07-premiers-evenements/`,
    },
    {
      question: 'Pour changer l\'apparence d\'un élément, pourquoi préférer `classList.toggle(\'ouvert\')` à `element.style` ?',
      reponse:
        'JavaScript ajoute ou retire une classe, le CSS décide de ce qu\'elle fait visuellement : chaque langage garde son rôle, et l\'apparence reste réglable dans la feuille de style. Pour un bouton qui ouvre ou ferme une zone, le même code met aussi à jour `aria-expanded`.',
      chapitre: '1.4.7 Premiers événements',
      lien: `${S1}/04-javascript-premiers-pas/07-premiers-evenements/`,
    },
  ],
  '2.4': [
    {
      question: 'Quels sont les trois temps d\'un accumulateur (une somme, un compteur) ?',
      reponse:
        'Initialiser la variable **avant** la boucle (`let total = 0;`), la mettre à jour **à chaque tour** (`total += ligne.prix * ligne.quantite;`), la lire **après** la boucle.',
      chapitre: '1.4.3 Boucles',
      lien: `${S1}/04-javascript-premiers-pas/03-boucles/`,
    },
    {
      question: 'Pourquoi `for (let i = 0; i <= fruits.length; i++)` est-il un bug, et pourquoi passe-t-il souvent inaperçu ?',
      reponse:
        'Un tableau de 3 éléments a les index 0, 1 et 2 : avec `<=`, la boucle fait un tour de trop. `fruits[3]` ne plante pas, il renvoie `undefined`, jusqu\'à ce qu\'on lise une propriété de cet `undefined`. `for...of` évite ce piège.',
      chapitre: '1.4.3 Boucles',
      lien: `${S1}/04-javascript-premiers-pas/03-boucles/`,
    },
    {
      question: 'Quelles sont les cinq étapes de la méthode pour écrire un algorithme ?',
      reponse:
        'Comprendre (entrées, résultat attendu, 2 ou 3 exemples à la main) ; écrire en français (pseudo-code) ; coder ; **tracer** à la main, tour par tour ; tester les **cas limites** (tableau vide, un seul élément, valeurs égales, texte vide).',
      chapitre: '1.4.5 Algorithmes pas à pas',
      lien: `${S1}/04-javascript-premiers-pas/05-algorithmes-pas-a-pas/`,
    },
  ],
  '2.5': [
    {
      question: 'Quelle différence entre `git add` et `git commit` ?',
      reponse:
        '`git add` place des modifications dans l\'**index** : « je choisis ce que je photographie ». `git commit` enregistre le contenu de l\'index dans le dépôt : « je prends la photo ». Avec un index vide, `git commit` n\'enregistre rien. `git status`, avant et après chaque action, dit où en est chaque fichier.',
      chapitre: '1.1.4 Git, premiers pas',
      lien: `${S1}/01-comment-fonctionne-le-web/04-git-premiers-pas/`,
    },
    {
      question: 'Pourquoi se méfier de `git add .`, et à quoi sert le fichier `.gitignore` ?',
      reponse:
        '`git add .` ajoute **tout** le dossier : une vidéo de 300 Mo, un fichier de notes avec un mot de passe, les fichiers du système. Le `.gitignore`, créé avant le premier commit, liste ce qui n\'a rien à faire dans l\'historique (`.DS_Store`, `Thumbs.db`, réglages de l\'éditeur) ; avec une étape de compilation, on y ajoute `node_modules/` et `dist/`.',
      chapitre: '1.1.4 Git, premiers pas',
      lien: `${S1}/01-comment-fonctionne-le-web/04-git-premiers-pas/`,
    },
    {
      question: 'Vous êtes dans `/home/lea/sites/festival`. Où vous amène `cd ../portfolio` ? Et pourquoi `Affiche.jpg` et `affiche.jpg` posent-ils problème sur un serveur ?',
      reponse:
        'Dans `/home/lea/sites/portfolio` : `..` remonte d\'un dossier, puis on descend dans `portfolio`. Sur un serveur Linux, `Affiche.jpg` et `affiche.jpg` sont deux fichiers différents : une page qui demande l\'un alors que le disque contient l\'autre obtient une 404. D\'où la règle : minuscules, sans espace ni accent, mots séparés par des tirets.',
      chapitre: '1.5.1 Le terminal et le système',
      lien: `${S1}/05-heberger-son-site/01-terminal-et-systeme/`,
    },
  ],
  '2.6': [
    {
      question: 'Dans un formulaire, à quoi servent l\'attribut `name` d\'un champ et l\'attribut `method` du `<form>` ?',
      reponse:
        '`name` donne le nom sous lequel la valeur **part vers le serveur** : un champ sans `name` n\'est pas envoyé (l\'`id`, lui, sert dans la page, pour le `<label>`). `method="get"` place les données dans l\'URL (une recherche) ; `method="post"`, dans le corps de la requête (une inscription, un mot de passe).',
      chapitre: '1.2.3 Formulaires',
      lien: `${S1}/02-html-semantique/03-formulaires/`,
    },
    {
      question: 'Un champ porte `required`. Le serveur peut-il compter sur cette vérification ?',
      reponse:
        'Non. La validation du navigateur est un **confort** pour l\'utilisateur honnête, pas une sécurité : n\'importe qui peut retirer `required` dans les DevTools et envoyer ce qu\'il veut. Le serveur doit toujours revérifier les données reçues.',
      chapitre: '1.2.3 Formulaires',
      lien: `${S1}/02-html-semantique/03-formulaires/`,
    },
    {
      question: 'Que désigne l\'adresse `http://localhost:3000` ?',
      reponse:
        'Votre propre machine (`localhost` se traduit en `127.0.0.1` ou `::1`), sans passer par le réseau, et sur cette machine le programme qui **écoute** sur le port 3000. L\'adresse désigne la machine, le port désigne le programme ; 3000 ou 5173 sont des conventions des serveurs de développement, pas des normes.',
      chapitre: '1.5.2 Internet et ses protocoles',
      lien: `${S1}/05-heberger-son-site/02-internet-et-protocoles/`,
    },
  ],
  '2.7': [
    {
      question: 'Quelle différence entre IPv4 et IPv6 ? Et que désigne une adresse comme `192.168.1.23` ?',
      reponse:
        'IPv4 : 32 bits, quatre nombres de 0 à 255, environ 4,3 milliards d\'adresses, trop peu. IPv6 : 128 bits, écrits en hexadécimal. `192.168.1.23` est une adresse **privée**, valable seulement sur votre réseau local : comment elle se traduit en adresse publique est justement l\'objet de ce chapitre.',
      chapitre: '1.5.2 Internet et ses protocoles',
      lien: `${S1}/05-heberger-son-site/02-internet-et-protocoles/`,
    },
    {
      question: 'Un domaine change d\'adresse IP à 10 h. Pourquoi certains visiteurs arrivent-ils encore sur l\'ancien serveur à 10 h 20 ?',
      reponse:
        'Leur résolveur DNS a gardé l\'ancienne réponse **en cache** pendant sa durée de vie, le **TTL** : tant qu\'elle n\'a pas expiré, il la renvoie sans interroger le serveur faisant autorité. Rien ne « se propage » : ce sont les caches qui expirent.',
      chapitre: '1.5.2 Internet et ses protocoles',
      lien: `${S1}/05-heberger-son-site/02-internet-et-protocoles/`,
    },
    {
      question: 'Que permettent les droits `-rw-r--r--` sur un fichier, et à qui ?',
      reponse:
        'Le propriétaire peut le lire et le modifier (`rw-`) ; les membres du groupe et tous les autres, seulement le lire (`r--`). Pour un dossier, `x` permet de le traverser. Sur un serveur Linux, le serveur web tourne souvent sous un compte dédié, avec le moins de droits possible (`www-data` sous Debian et Ubuntu).',
      chapitre: '1.5.1 Le terminal et le système',
      lien: `${S1}/05-heberger-son-site/01-terminal-et-systeme/`,
    },
  ],

  // En tête de 2.8.1 WordPress en local, et non de 2.8.0 (outils métiers, panorama sans code) :
  // les rappels préparent l'installation d'un CMS.
  '2.8': [
    {
      question: 'Vous voulez servir un site local sous le nom `sentiers.test`. Que faut-il, côté système puis côté serveur web ?',
      reponse:
        'Côté système, une ligne dans le fichier **hosts** (`127.0.0.1   sentiers.test`), consulté avant le DNS. Côté serveur, un **hôte virtuel** qui associe ce nom à son dossier racine : c\'est l\'en-tête `Host` de la requête qui choisit le site.',
      chapitre: '2.7.2 Exploiter un hébergement',
      lien: `${S2}/07-heberger-et-reseaux/02-exploiter-un-hebergement/`,
    },
    {
      question: 'Pourquoi un CMS stocke-t-il ses contenus dans une base de données, et quelle clé relie un commentaire à son article ?',
      reponse:
        'Parce que les contenus sont des données structurées, interrogées et modifiées sans toucher au code. Le commentaire porte une **clé étrangère** qui contient la **clé primaire** de l\'article : la relation un-à-plusieurs vue dans la modélisation.',
      chapitre: '2.6.2 Modéliser et stocker',
      lien: `${S2}/06-cote-serveur/02-modeliser-et-stocker/`,
    },
    {
      question: 'Une image téléversée dans la médiathèque illustre un article. Quel texte alternatif lui donner si elle est purement décorative ?',
      reponse:
        'Un texte alternatif **vide** (`alt=""`) : le lecteur d\'écran l\'ignore. Une image qui porte une information reçoit au contraire un `alt` qui dit ce qu\'elle apporte à cette page.',
      chapitre: '1.2.5 Images, audio et vidéo',
      lien: `${S1}/02-html-semantique/05-medias/`,
    },
  ],

  // ---------------------------------------------------------------- Partie 3
  '3.1': [
    {
      question: 'Dans le modèle événement → état → rendu, que doit faire un écouteur d\'événement ?',
      reponse:
        'Modifier l\'**état**, puis appeler `render()`, qui reconstruit l\'affichage à partir de l\'état. La règle d\'or : jamais de modification du DOM directement dans le listener. Un état modifié sans nouveau rendu fait mentir la page (l\'état dit « 5 likes », l\'écran affiche « 3 likes »).',
      chapitre: '2.3.1 Le modèle event → state → render',
      lien: `${S2}/03-js-evenementiel/01-event-state-render/`,
    },
    {
      question: 'Comment décrire en TypeScript une commande (`id`, `total`) dont le `statut` ne peut valoir que `\'en-attente\'`, `\'payee\'` ou `\'expediee\'` ?',
      reponse:
        'Une `interface` (ou un `type`) pour la forme de l\'objet, et une **union de littéraux** pour le statut : `type Statut = \'en-attente\' | \'payee\' | \'expediee\';`. Une faute de frappe devient une erreur signalée par TypeScript au lieu d\'un bug silencieux. Les props d\'un composant se décrivent de la même façon.',
      chapitre: '2.2.2 Objets et unions',
      lien: `${S2}/02-typescript/02-objets-et-unions/`,
    },
    {
      question: 'Avec `flex: 1 1 250px` et `flex-wrap: wrap` sur des cartes, que se passe-t-il quand la ligne n\'a plus la place pour une carte de plus ?',
      reponse:
        'La carte passe à la ligne suivante, où elle grandit à son tour : trois cartes par ligne sur un ordinateur, une seule sur un téléphone, sans règle propre aux petits écrans. Un même bloc HTML et CSS, répété et qui s\'adapte : c\'est déjà l\'idée d\'un composant.',
      chapitre: '1.3.4 Premiers layouts',
      lien: `${S1}/03-css-les-bases/04-premiers-layouts/`,
    },
  ],
  '3.2': [
    {
      question: 'Une liste de cent tâches, chacune avec un bouton « Supprimer » : faut-il cent écouteurs ?',
      reponse:
        'Non : la **délégation** place un seul écouteur sur le parent. Un clic remonte (il « bouillonne ») de l\'élément cliqué jusqu\'au document ; l\'écouteur retrouve le bouton avec `closest(sélecteur)` et lit son identifiant avec `dataset` (toujours une chaîne, d\'où `Number(…)`).',
      chapitre: '2.3.2 Manipulation DOM avancée',
      lien: `${S2}/03-js-evenementiel/02-dom-avance/`,
    },
    {
      question: 'Vous construisez une liste avec `innerHTML` et un gabarit qui contient le texte saisi par l\'utilisateur. Quel risque, et quelle alternative ?',
      reponse:
        'Une injection **XSS** : `innerHTML` interprète le texte comme du HTML. `createElement` puis `textContent` affichent du texte brut, toujours sans risque. Règle : `textContent` pour le texte utilisateur, `createElement` pour construire du HTML dynamique.',
      chapitre: '2.3.2 Manipulation DOM avancée',
      lien: `${S2}/03-js-evenementiel/02-dom-avance/`,
    },
    {
      question: 'Quelle différence entre `addEventListener(\'click\', ouvrirMenu)` et `addEventListener(\'click\', ouvrirMenu())` ?',
      reponse:
        'Sans parenthèses, `ouvrirMenu` désigne **la fonction elle-même** : le navigateur l\'appellera au clic. Avec parenthèses, `ouvrirMenu()` désigne **son résultat** : la fonction est appelée tout de suite. Une fonction est une valeur, qu\'on peut passer à une autre fonction qui l\'appellera plus tard.',
      chapitre: '1.4.4 Fonctions',
      lien: `${S1}/04-javascript-premiers-pas/04-fonctions/`,
    },
  ],
  '3.3': [
    {
      question: 'Pourquoi écrire `db.prepare(\'SELECT id, titre FROM projets WHERE titre = ?\').all(recherche)` plutôt que coller `recherche` dans le texte SQL ?',
      reponse:
        'Avec une **requête préparée**, la valeur est transmise à part et reste une valeur, quoi qu\'elle contienne. Collée dans le SQL, une saisie comme `\' OR \'1\'=\'1` devient du SQL et renvoie toute la table : c\'est l\'**injection SQL**. Règle sans exception : toute valeur venue de l\'extérieur passe par un `?`.',
      chapitre: '2.6.2 Modéliser et stocker',
      lien: `${S2}/06-cote-serveur/02-modeliser-et-stocker/`,
    },
    {
      question: '`return (await reponse.json()) as Produit[];` : que garantit ce `as` ?',
      reponse:
        'Rien : c\'est une **assertion**, « fais-moi confiance ». TypeScript ne vérifie pas la donnée, et si elle porte `"prix": "49"`, le bug réapparaît loin de sa cause. Une donnée extérieure se reçoit en `unknown` et se **valide** (fonction de garde `x is Produit`), elle ne s\'affirme pas.',
      chapitre: '2.2.4 TypeScript dans le navigateur',
      lien: `${S2}/02-typescript/04-typescript-dans-le-navigateur/`,
    },
    {
      question: 'Votre serveur ne trouve pas la ressource demandée ; une autre fois, il plante sur une erreur de code. Quelle famille de codes HTTP pour chaque cas ?',
      reponse:
        '`4xx`, erreur du côté client : `404`, la ressource n\'existe pas. `5xx`, erreur du côté serveur : `500`, le serveur a un problème. Le premier chiffre donne la famille : `2xx` succès, `3xx` redirection.',
      chapitre: '1.1.1 Le navigateur et les requêtes',
      lien: `${S1}/01-comment-fonctionne-le-web/01-navigateur-et-requetes/`,
    },
  ],
  '3.4': [
    {
      question: 'Que suppose la recherche dichotomique, et pourquoi est-elle si rapide ?',
      reponse:
        'Une liste **triée**. À chaque tour, on regarde l\'élément du milieu et on élimine la moitié qui ne peut pas contenir la cible : pour 1 000 éléments triés, une dizaine de tours suffisent, contre jusqu\'à 1 000 en recherche linéaire. Sur une liste non triée, elle ne plante pas : elle répond `-1` alors que l\'élément est présent.',
      chapitre: '2.4.1 Parcourir, rechercher, compter',
      lien: `${S2}/04-algorithmique/01-parcourir-rechercher-compter/`,
    },
    {
      question: 'Que doit toujours contenir une fonction récursive, et que se passe-t-il dans la pile d\'appels ?',
      reponse:
        'Un **cas de base**, qui renvoie un résultat sans s\'appeler (la somme d\'une liste vide vaut 0), et un appel sur un problème plus petit. Chaque appel attend la réponse du suivant : les appels s\'empilent dans la **pile d\'appels**, puis se dépilent dans l\'ordre inverse ; le dernier appelé est le premier à finir.',
      chapitre: '2.4.3 La récursivité',
      lien: `${S2}/04-algorithmique/03-recursivite/`,
    },
    {
      question: 'Une boucle externe de 3 tours contient une boucle interne de 4 tours. Combien de fois le corps de la boucle interne s\'exécute-t-il ?',
      reponse:
        '**12 fois** (3 × 4) : pour chaque tour de la boucle externe, la boucle interne fait tous ses tours. Deux boucles imbriquées sur une même liste de n éléments font donc n × n passages.',
      chapitre: '1.4.3 Boucles',
      lien: `${S1}/04-javascript-premiers-pas/03-boucles/`,
    },
  ],
  '3.5': [
    {
      question: '`produits.sort((a, b) => a.prix - b.prix)` : que doit renvoyer le comparateur ? Et que donne `[10, 9, 1].sort()` sans comparateur ?',
      reponse:
        'Un **nombre** : négatif, `a` passe avant `b` ; positif, `b` passe avant `a` ; zéro, l\'ordre d\'origine est conservé. Sans comparateur, `sort` compare des chaînes : `[1, 10, 9]`. `sort` ne sait rien des prix : il délègue la décision à la fonction qu\'on lui passe.',
      chapitre: '2.4.2 Trier',
      lien: `${S2}/04-algorithmique/02-trier/`,
    },
    {
      question: 'Dans le patron MVC du serveur du S2, quel est le rôle du modèle, de la vue et du contrôleur ?',
      reponse:
        'Le **modèle** sait où sont les données et comment y accéder ; la **vue** les met en forme pour le client (du JSON ou une page HTML) ; le **contrôleur** reçoit la requête, demande au modèle, choisit le statut et la vue. Le routeur associe chaque adresse à une fonction du contrôleur.',
      chapitre: '2.6.1 Un premier serveur',
      lien: `${S2}/06-cote-serveur/01-un-premier-serveur/`,
    },
    {
      question: 'Vous copiez-collez le même calcul de prix TTC à trois endroits. Que dit le principe DRY ?',
      reponse:
        'Chaque fragment de connaissance doit avoir une **représentation unique** : créez une fonction, `calculerTTC(prixHT, taux)`. Chaque copie est un bug en attente : en corrigeant l\'original, vous oublierez une des copies.',
      chapitre: '1.4.4 Fonctions',
      lien: `${S1}/04-javascript-premiers-pas/04-fonctions/`,
    },
  ],
  '3.6': [
    {
      question: 'Pour compter combien de fois chaque navigateur apparaît dans une liste, pourquoi écrire `(compte[nav] ?? 0) + 1` ?',
      reponse:
        'La première fois qu\'on rencontre un navigateur, `compte[nav]` vaut `undefined`, et `undefined + 1` donne `NaN`. `?? 0` remplace l\'absence par 0. Le résultat est un objet « clé → nombre », typé `Record<string, number>` ; une `Map` fait le même travail avec `get` et `set`.',
      chapitre: '2.4.1 Parcourir, rechercher, compter',
      lien: `${S2}/04-algorithmique/01-parcourir-rechercher-compter/`,
    },
    {
      question: 'Quelle différence entre `filter` et `map`, et dans quel ordre les enchaîner pour obtenir les titres des projets étiquetés « JS » ?',
      reponse:
        '`filter` **garde** certains éléments, `map` **transforme** chaque élément. On filtre, puis on transforme : `projets.filter(p => p.tags.includes(\'JS\')).map(p => p.titre)`. `reduce`, lui, accumule une seule valeur : un total, un compte par année.',
      chapitre: '2.3.3 Tableaux et objets',
      lien: `${S2}/03-js-evenementiel/03-tableaux-objets/`,
    },
    {
      question: 'Dans un tableau de données HTML, à quoi servent `<caption>` et l\'attribut `scope` de `<th>` ?',
      reponse:
        '`<caption>` donne son **nom** au tableau, annoncé par les lecteurs d\'écran. `scope="col"` indique qu\'un en-tête porte sur la colonne située en dessous, `scope="row"` sur la ligne située à droite : le lecteur d\'écran, qui lit une cellule à la fois, peut dire à quoi correspond chaque valeur.',
      chapitre: '1.2.4 Tableaux de données',
      lien: `${S1}/02-html-semantique/04-tableaux/`,
    },
  ],
  '3.7': [
    {
      question: 'Deux sites sur la même machine, la même adresse IP et le même port : comment le serveur sait-il lequel envoyer ?',
      reponse:
        'Par l\'en-tête `Host` de la requête HTTP, qui contient le nom tapé dans la barre d\'adresse. Chaque site est déclaré dans un **hôte virtuel** : un nom, une racine, des journaux.',
      chapitre: '2.7.2 Exploiter un hébergement',
      lien: `${S2}/07-heberger-et-reseaux/02-exploiter-un-hebergement/`,
    },
    {
      question: 'Qu\'est-ce qu\'un certificat, et pourquoi le navigateur lui fait-il confiance ?',
      reponse:
        'Une clé publique accompagnée d\'un nom de domaine et d\'une durée de validité, le tout **signé** par une autorité de certification. Le navigateur vérifie la signature avec la clé publique de l\'autorité, elle-même signée par une autorité racine livrée avec le système et le navigateur : c\'est la **chaîne de confiance**.',
      chapitre: '2.7.3 Sécurité : chiffrement et clés',
      lien: `${S2}/07-heberger-et-reseaux/03-securite-et-chiffrement/`,
    },
    {
      question: 'Sur quel port du serveur le navigateur se connecte-t-il pour `https://exemple.fr` ? Et un client SSH ou SFTP ?',
      reponse:
        '**443**, le port par défaut de HTTPS (80 pour `http://`) ; SSH et SFTP utilisent le port **22**. L\'adresse IP désigne la machine, le port désigne le programme qui écoute.',
      chapitre: '1.5.2 Internet et ses protocoles',
      lien: `${S1}/05-heberger-son-site/02-internet-et-protocoles/`,
    },
  ],

  // Intégration avancée (R3.11) : en tête de 3.8.1 Sass et frameworks CSS.
  '3.8': [
    {
      question: 'Une variable CSS `--primaire` et une variable Sass `$primaire` : laquelle existe encore dans le navigateur, et laquelle peut changer pour un thème sombre ?',
      reponse:
        'La variable **CSS** : elle reste dans le CSS final, suit la cascade et l\'héritage, et se redéfinit dans une media query ou depuis le script. La variable **Sass** est résolue à la compilation, sur votre machine : elle disparaît, remplacée par sa valeur. Seule exception en faveur de Sass : une condition `@media` accepte une variable Sass, pas une variable CSS.',
      chapitre: '2.1.4 Variables CSS (custom properties)',
      lien: `${S2}/01-css-avance/04-variables-css/`,
    },
    {
      question: 'Lighthouse donne 100 en accessibilité à votre page. Est-elle accessible ?',
      reponse:
        'Pas forcément : un score de 100 prouve seulement que les **tests automatiques** n\'ont rien trouvé. Les outils voient qu\'un `alt` existe, pas qu\'il décrit la bonne chose ; ils ne savent pas si l\'ordre de tabulation est logique ni si une modale se ferme avec Échap. Restent le test du clavier, le zoom à 200 % et le lecteur d\'écran.',
      chapitre: '2.5.3 Accessibilité WCAG',
      lien: `${S2}/05-outils-workflow/03-accessibilite/`,
    },
    {
      question: 'Comment mesurer le poids d\'une page dans les DevTools, et quel chiffre noter ?',
      reponse:
        'Onglet **Réseau**, **cache désactivé**, puis rechargement : la barre de résumé donne le nombre de requêtes et deux poids. Notez le poids **transféré**, ce qui a traversé le réseau (compressé). Triez par taille pour voir où va le poids : les images et les vidéos sont presque toujours la plus grosse part.',
      chapitre: '1.2.5 Images, audio et vidéo',
      lien: `${S1}/02-html-semantique/05-medias/`,
    },
  ],

  // ---------------------------------------------------------------- Partie 4
  '4.1': [
    {
      question: 'Dans un gestionnaire React, `setLikes(likes + 1)` est appelé trois fois de suite, avec `likes` à 0. Combien vaut `likes` après le rendu ?',
      reponse:
        '**1** : `likes` garde sa valeur (0) pendant tout le gestionnaire, et React regroupe les mises à jour avant un seul rendu. L\'état est une photo, pas une variable. Quand la nouvelle valeur dépend de l\'ancienne, utilisez la mise à jour fonctionnelle : `setLikes((n) => n + 1)`.',
      chapitre: '3.1.2 Props, état, cycle de vie',
      lien: `${S3}/01-penser-en-composants/02-props-etat-cycle/`,
    },
    {
      question: 'Quels sont les trois niveaux de partage d\'état, et par lequel commencer ?',
      reponse:
        '**État local** (`useState`, `ref`, `$state`) pour un seul composant ; **contexte** pour des données ambiantes qui changent rarement (thème, langue, utilisateur connecté) ; **store** pour l\'état métier partagé (panier, données d\'API). Commencez toujours par l\'état local, et ne montez qu\'au besoin.',
      chapitre: '3.2.4 État global',
      lien: `${S3}/02-du-vanilla-aux-frameworks/04-etat-global/`,
    },
    {
      question: 'Deux audits Lighthouse de la même page donnent 78 puis 84 en Performance. Lequel croire ?',
      reponse:
        'Aucun isolément : Lighthouse fait une **mesure de laboratoire**, dans des conditions simulées sur votre machine, et le score varie d\'une exécution à l\'autre selon la charge de l\'ordinateur et du réseau. Comparez plusieurs exécutions, en navigation privée (les extensions faussent la mesure). Un bon score prouve seulement que la page passe les vérifications de l\'outil.',
      chapitre: '1.1.3 Premier contact avec les DevTools',
      lien: `${S1}/01-comment-fonctionne-le-web/03-devtools/`,
    },
  ],
  '4.2': [
    {
      question: 'Pour l\'API des avis d\'un produit, quelles routes REST écrire, et quel code renvoie une création réussie ?',
      reponse:
        'Des **noms** dans l\'URL, la méthode HTTP pour l\'action : `GET /api/produits/42/avis` pour lister, `POST /api/produits/42/avis` pour créer, `DELETE /api/avis/7` pour supprimer. Une création réussie répond `201` avec la ressource créée ; une note invalide, `400`. Jamais de verbe dans l\'URL (`/api/ajouterAvis`).',
      chapitre: '3.3.2 API REST',
      lien: `${S3}/03-serveur-et-donnees/02-api-rest/`,
    },
    {
      question: 'Une page affiche 50 articles et, pour chacun, le nom de son auteur, demandé par une requête à part. Combien de requêtes, et quel remède ?',
      reponse:
        '**51** : une pour la liste, puis une par article, l\'une après l\'autre. C\'est le problème **N+1**. Le remède : une seule requête qui renvoie les articles avec leurs auteurs (une jointure SQL côté serveur), ou une route qui accepte plusieurs identifiants. Le même problème existe entre le serveur et la base : l\'ORM le rend facile à créer sans le voir.',
      chapitre: '3.4.2 Complexité',
      lien: `${S3}/04-structures-et-complexite/02-complexite/`,
    },
    {
      question: 'Que veut dire « injecter une dépendance », et qu\'est-ce que cela change pour les tests ?',
      reponse:
        'Recevoir la dépendance **en paramètre** au lieu d\'aller la chercher (`localStorage`, `fetch`, une base) à l\'intérieur de la fonction. L\'appelant branche les vraies dépendances en production, et des fausses en test, sans réseau ni navigateur. C\'est ce que fait un framework serveur à grande échelle quand il fournit un service à un contrôleur.',
      chapitre: '3.5.2 Patterns de création',
      lien: `${S3}/05-patterns-de-conception/02-patterns-de-creation/`,
    },
  ],
  '4.3': [
    {
      question: 'Pour héberger le blog d\'une association, comment choisir entre SaaS, mutualisé, PaaS, VPS et auto-hébergement ?',
      reponse:
        'Partir des **besoins** (quel service, quelles données, combien de visiteurs, qui administrera, quel budget). Plus vous déléguez, moins vous administrez, et moins vous contrôlez : le bon choix est celui dont quelqu\'un assumera réellement la maintenance. Pour un service PHP existant, le mutualisé est souvent le meilleur compromis.',
      chapitre: '3.7.1 Installer un service web',
      lien: `${S3}/07-heberger-un-service/01-installer-un-service/`,
    },
    {
      question: 'Sous quel compte tourne souvent un serveur web Linux, et pourquoi ne travaille-t-on pas en `root` ?',
      reponse:
        'Sous un compte dédié, avec le moins de droits possible (`www-data` sous Debian et Ubuntu). `root` a tous les droits : on n\'y travaille jamais en permanence, on emprunte ses droits pour une seule commande avec `sudo`, qui demande **votre** mot de passe.',
      chapitre: '1.5.1 Le terminal et le système',
      lien: `${S1}/05-heberger-son-site/01-terminal-et-systeme/`,
    },
    {
      question: 'HTTP n\'a aucune mémoire d\'une requête à l\'autre. Comment le serveur reconnaît-il un utilisateur connecté, et pourquoi ne pas écrire `role=admin` dans un cookie ?',
      reponse:
        'Par une **session** : le serveur garde « cette session appartient à Alice, éditrice », et le cookie ne contient qu\'un identifiant long et aléatoire, renvoyé automatiquement à chaque requête. Un cookie est une donnée envoyée par le client, modifiable dans les DevTools : les droits se décident à partir des données du serveur, jamais d\'une valeur reçue.',
      chapitre: '3.3.5 Sessions, cookies et droits d\'accès',
      lien: `${S3}/03-serveur-et-donnees/05-sessions-et-droits/`,
    },
  ],
  '4.4': [
    {
      question: 'Un écran est décrit par deux booléens, `enChargement` et `enErreur`. Quel problème, et quelle alternative ?',
      reponse:
        'Ils autorisent des combinaisons absurdes (« en chargement ET en erreur »). Une **machine à états**, écrite comme une union discriminée (`{ statut: \'chargement\' }`, `{ statut: \'erreur\'; message: string }`…), ne laisse exister que les états réels, et une fonction `transition` liste les passages autorisés.',
      chapitre: '3.5.4 Patterns de comportement',
      lien: `${S3}/05-patterns-de-conception/04-patterns-de-comportement/`,
    },
    {
      question: 'Que demande la règle du livre sur `prefers-reduced-motion` ?',
      reponse:
        'Chaque animation prévoit sa variante réduite, dans `@media (prefers-reduced-motion: reduce)`. Ce sont les déplacements, les zooms et les boucles qui posent problème (vertiges, nausées) ; un fondu est généralement bien toléré, et un indicateur de chargement se ralentit plutôt que de se figer.',
      chapitre: '2.1.2 Animations et transitions',
      lien: `${S2}/01-css-avance/02-animations/`,
    },
    {
      question: 'Comment réagir à la touche Échap, et que contient l\'objet `event` reçu par l\'écouteur ?',
      reponse:
        'Écouter `keydown` (sur `document`, par exemple) et tester `event.key === \'Escape\'`. L\'objet `event` décrit ce qui vient de se passer : `event.target` est l\'élément concerné, `event.key` la touche pressée (`\'Enter\'`, `\'Escape\'`, `\'a\'`…), et `event.preventDefault()` empêche le comportement par défaut du navigateur.',
      chapitre: '1.4.7 Premiers événements',
      lien: `${S1}/04-javascript-premiers-pas/07-premiers-evenements/`,
    },
  ],
  '4.5': [
    {
      question: 'Qu\'est-ce qu\'une bonne pull request, et un commentaire de revue utile ?',
      reponse:
        'Un titre qui résume le changement, une description courte (ce qui change, pourquoi, **comment le tester**) et un petit diff : une fonctionnalité par PR. Un commentaire utile est précis, justifié et actionnable (fichier, ligne, correction proposée) ; il porte sur le code, jamais sur la personne.',
      chapitre: '2.5.2 Travail collaboratif',
      lien: `${S2}/05-outils-workflow/02-collaboratif/`,
    },
    {
      question: 'Qu\'est-ce qu\'un bon message de commit ?',
      reponse:
        'Une ligne qui dit ce que le commit **fait**, au présent, lisible sans ouvrir le code : « Corrige le lien cassé vers la page contact », pas « modif ». Des commits petits et fréquents, un par étape qui fonctionne : `git log --oneline` doit se lire comme le journal du projet.',
      chapitre: '1.1.4 Git, premiers pas',
      lien: `${S1}/01-comment-fonctionne-le-web/04-git-premiers-pas/`,
    },
    {
      question: 'Avant de demander à une IA de vous aider sur la gestion d\'état, que met-on dans un brief technique ?',
      reponse:
        'Quelle donnée, quels composants la lisent, lesquels la modifient, quel est le flux : « ProductCard ajoute des articles, CartSidebar les supprime, CheckoutPage les lit ». « Comment gérer l\'état dans React ? » est un mauvais brief : il ne dit rien de votre situation.',
      chapitre: '3.2.4 État global',
      lien: `${S3}/02-du-vanilla-aux-frameworks/04-etat-global/`,
    },
  ],

  // ---------------------------------------------------------------- Partie 5
  '5.1': [
    {
      question: 'Une fonction de calcul tourne pendant une seconde : pourquoi l\'interface gèle-t-elle, et quel est le premier remède ?',
      reponse:
        'Le navigateur exécute le JavaScript, calcule la mise en page et peint l\'écran sur un seul fil, le **fil principal** : tant que la fonction tourne, il ne peut ni peindre ni traiter un clic. Découper le travail et rendre la main entre deux lots garde l\'interface réactive ; mais le premier remède reste de **faire moins de travail**.',
      chapitre: '4.1.2 Performance front-end',
      lien: `${S4}/01-front-profondeur/02-performance/`,
    },
    {
      question: 'Dans une SPA, l\'adresse `/blog/2` fonctionne en naviguant, mais répond 404 après F5. Pourquoi, et quelle limite garde la correction ?',
      reponse:
        'Au rechargement, le navigateur demande `/blog/2` au serveur, qui ne possède qu\'`index.html`. Une **réécriture** renvoie `index.html` pour toute adresse qui n\'est pas un fichier réel. Mais alors `/n-importe-quoi` répond `200` : pour un moteur de recherche, la page existe. C\'est une des raisons du rendu côté serveur.',
      chapitre: '3.2.3 Routage côté client',
      lien: `${S3}/02-du-vanilla-aux-frameworks/03-routage/`,
    },
    {
      question: 'En quoi consiste le test du clavier ?',
      reponse:
        'Parcourir la page sans souris : `Tab` (élément suivant), `Maj` + `Tab` (précédent), `Entrée` et `Espace`. Le contour du focus montre quel élément reçoit les frappes. Si vous ne pouvez pas tout faire sans souris, une partie de vos utilisateurs non plus.',
      chapitre: '1.2.2 Accessibilité dès le départ',
      lien: `${S1}/02-html-semantique/02-accessibilite/`,
    },
  ],
  // Architecture full stack, côté serveur (R5.DWeb-DI.07) : en tête de 5.2.4 MVC et patrons, premier
  // chapitre du dossier 02-back-avance dans la barre latérale (5.1.1, 5.2.4, 5.2.2, 5.2.5, 5.2.3,
  // 5.2.1, 5.2.6).
  '5.2': [
    {
      question: 'Dans une architecture en couches, que font le contrôleur, le service et le repository ? Dans quel sens vont les dépendances ?',
      reponse:
        'Le **contrôleur** parle HTTP (lit la requête, vérifie la forme des données, choisit le statut) ; le **service** porte les règles métier, sans `req` ni SQL ; le **repository** lit et écrit les données. Les dépendances descendent et ne remontent jamais : un service n\'importe pas Express.',
      chapitre: '4.2.1 Architecture serveur',
      lien: `${S4}/02-back-profondeur/01-architecture/`,
    },
    {
      question: 'Le serveur répond `500` à votre `fetch`. La promesse est-elle rejetée ? Quels états l\'interface doit-elle gérer ?',
      reponse:
        'Non : `fetch` ne rejette que sur une erreur **réseau** (serveur injoignable, connexion coupée, requête bloquée par CORS). Un `404` ou un `500` est une réponse « réussie » : vérifiez `reponse.ok` avant `.json()`. Une requête réseau a toujours trois états à gérer : chargement, succès, erreur.',
      chapitre: '2.3.4 API et fetch',
      lien: `${S2}/03-js-evenementiel/04-api-fetch/`,
    },
    {
      question: 'Qu\'est-ce qu\'une méthode HTTP **idempotente** ? `POST` l\'est-elle ?',
      reponse:
        'L\'envoyer une fois ou dix fois laisse le serveur dans le même état : c\'est le cas de `GET`, `PUT` et `DELETE`. `POST` ne l\'est pas : deux envois créent deux produits. C\'est ce qui permet, ou non, de **renvoyer** une requête sans risque quand le réseau a coupé.',
      chapitre: '3.3.2 API REST',
      lien: `${S3}/03-serveur-et-donnees/02-api-rest/`,
    },
  ],
  // Déploiement continu (R5.DWeb-DI.10) : en tête de 5.3.4 Intégration et déploiement continus.
  '5.3': [
    {
      question: 'Sur le serveur d\'un projet d\'équipe, d\'où vient la version qui tourne, et où vivent les secrets (mot de passe de la base, clé d\'API) ?',
      reponse:
        'Le serveur reçoit ce que contient la **branche principale** du dépôt, jamais des fichiers déposés depuis le poste de chacun. Les secrets restent hors du dépôt, dans un `.env` non versionné ; le dépôt contient seulement un `.env.example` qui liste les variables attendues, sans leurs valeurs. Une configuration corrigée en urgence sur le serveur est reportée dans le dépôt le jour même.',
      chapitre: '3.7.3 Configurer un serveur web',
      lien: `${S3}/07-heberger-un-service/03-configurer-un-serveur-web/`,
    },
    {
      question: 'Sur un serveur, pourquoi installer les paquets avec `npm ci` plutôt qu\'avec `npm install` ?',
      reponse:
        '`npm ci` efface `node_modules/` et installe **exactement** ce que dit `package-lock.json` ; il échoue si le lockfile ne correspond pas à `package.json`. L\'installation est donc la même sur toutes les machines. `npm install` peut, lui, mettre à jour le lockfile : à réserver au poste de développement, quand on ajoute ou met à jour une dépendance.',
      chapitre: '4.3.2 Déployer une application',
      lien: `${S4}/03-deploiement/02-deploiement/`,
    },
    {
      question: 'Quelle différence entre une image et un conteneur ?',
      reponse:
        'L\'**image** est la recette, construite à partir du Dockerfile ; le **conteneur** est une instance de cette image en cours d\'exécution. On lance plusieurs conteneurs depuis la même image, et un conteneur est jetable : ce qui doit survivre à sa suppression va dans un volume.',
      chapitre: '4.3.3 Introduction aux conteneurs (Docker)',
      lien: `${S4}/03-deploiement/03-conteneurs-introduction/`,
    },
  ],
  // En tête de 5.4.1 De l'idée au déploiement, et non de 5.4.0 (boucle UX) : les rappels portent
  // sur le découpage, le déploiement et la revue, que 5.4.1 met en œuvre.
  '5.4': [
    {
      question: 'Pourquoi découper une fonctionnalité **verticalement** plutôt qu\'horizontalement ?',
      reponse:
        'Chaque morceau vertical traverse toutes les couches (interface, API, base) et apporte quelque chose de démontrable. Un découpage horizontal (toute la base, puis toute l\'API, puis tout le front) ne produit rien d\'utilisable avant la fin, et cache les problèmes d\'intégration jusqu\'au dernier moment.',
      chapitre: '4.5.1 Travailler en agile',
      lien: `${S4}/05-vers-le-stage/01-travailler-en-agile/`,
    },
    {
      question: 'Une mise en production casse le site. Quels mécanismes de retour arrière, et quelle limite ?',
      reponse:
        'Un build échoué ne remplace rien (le script s\'arrête à la première erreur) ; on peut redéployer la version précédente ; `git revert` crée un commit qui annule le fautif, puis on redéploie. Limite : revenir en arrière dans le code ne défait pas une **migration de base de données** ; sauvegardez la base avant chaque migration.',
      chapitre: '4.3.2 Déployer une application',
      lien: `${S4}/03-deploiement/02-deploiement/`,
    },
    {
      question: 'Comment empêcher qu\'un code non relu arrive sur `main` ?',
      reponse:
        'Par une **règle de protection** de la branche dans les réglages du dépôt GitHub : tout changement passe par une pull request avec au moins une approbation, et la règle peut aussi exiger que les vérifications automatiques réussissent avant la fusion.',
      chapitre: '2.5.2 Travail collaboratif',
      lien: `${S2}/05-outils-workflow/02-collaboratif/`,
    },
  ],

  // Intégrer l'IA (R5.DWeb-DI.08) : en tête de 5.6.1 Choisir un modèle d'IA.
  '5.6': [
    {
      question: 'Comment un modèle de langage fabrique-t-il sa réponse, et pourquoi peut-il affirmer avec assurance quelque chose de faux ?',
      reponse:
        'Token par token : à partir de tout ce qui précède, il calcule pour chaque token possible une **probabilité d\'être le suivant**, en choisit un (avec une part de hasard réglable) et recommence. Il produit la suite la plus vraisemblable, sans consulter de base de faits vérifiés, sauf s\'il est relié à des outils. Vraisemblable n\'est pas vrai : c\'est l\'**hallucination**.',
      chapitre: '0.4 Apprendre avec l\'IA',
      lien: '/00-prologue/04-apprendre-avec-ia/',
    },
    {
      question: 'Une donnée arrive d\'un service extérieur au format JSON. Pourquoi ne pas écrire `donnees as Produit[]`, et que faire à la place ?',
      reponse:
        '`as` est une affirmation que TypeScript croit **sans rien vérifier** : si le service renvoie autre chose, l\'erreur arrive plus loin, à l\'exécution. Recevez la donnée en `unknown`, puis **prouvez** sa forme avec une fonction de garde (`x is Produit`) avant de l\'utiliser. La réponse d\'un modèle d\'IA est une donnée extérieure comme une autre.',
      chapitre: '2.2.4 TypeScript dans le navigateur',
      lien: `${S2}/02-typescript/04-typescript-dans-le-navigateur/`,
    },
    {
      question: 'En stage, pourquoi ne pas coller le code de l\'entreprise dans un assistant d\'IA grand public, et que demander le premier jour ?',
      reponse:
        'Le code quitte l\'entreprise : selon l\'offre et ses réglages, il peut être conservé et servir à entraîner des modèles, et il emporte parfois des noms de clients, des adresses d\'API internes ou un secret oublié. Demandez à votre tuteur **la règle de l\'entreprise** : quels outils d\'IA, avec quel compte, pour quels usages. Sans règle, la réponse par défaut est non.',
      chapitre: '4.5.2 Arriver sur un projet',
      lien: `${S4}/05-vers-le-stage/02-arriver-sur-un-projet/`,
    },
  ],

  // Compléments (hors ressource du PN 2027) : en tête de 5.7.6 OWASP, premier chapitre de sécurité.
  '5.7': [
    {
      question: 'Une route vérifie que l\'utilisateur est connecté, puis renvoie la commande demandée par `/api/commandes/:id`. Quelle faille ?',
      reponse:
        'Un **contrôle d\'accès défaillant**, première catégorie du Top 10 de l\'OWASP en 2021 comme en 2025 : la route ne vérifie pas que la commande appartient à l\'utilisateur, et changer `1042` en `1043` dans l\'URL suffit. On cherche la ressource par son id **et** par son propriétaire, et on répond 404 sinon.',
      chapitre: '4.3.6 Sécurité web fondamentale',
      lien: `${S4}/03-deploiement/06-securite-web/`,
    },
    {
      question: 'Que protègent les attributs `HttpOnly` et `SameSite=Lax` d\'un cookie de session ?',
      reponse:
        '`HttpOnly` : le JavaScript de la page ne peut pas lire le cookie, donc une faille XSS ne permet pas de le voler. `SameSite=Lax` : le cookie n\'est pas envoyé avec un formulaire `POST` venu d\'un autre site, ce qui protège contre la plupart des requêtes forgées (CSRF). `Secure` le réserve à HTTPS.',
      chapitre: '3.3.5 Sessions, cookies et droits d\'accès',
      lien: `${S3}/03-serveur-et-donnees/05-sessions-et-droits/`,
    },
    {
      question: 'En cryptographie asymétrique, avec quelle clé chiffre-t-on un message pour Léa ? Avec quelle clé signe-t-on ?',
      reponse:
        'On chiffre avec la clé **publique** de Léa : seule sa clé privée déchiffre. On signe avec sa propre clé **privée** : tout le monde vérifie avec la clé publique correspondante, ce qui garantit l\'origine du message et qu\'il n\'a pas été modifié. TLS et SSH s\'en servent pour authentifier le serveur et convenir d\'une clé symétrique, plus rapide.',
      chapitre: '2.7.3 Sécurité : chiffrement et clés',
      lien: `${S2}/07-heberger-et-reseaux/03-securite-et-chiffrement/`,
    },
  ],

  // Dispositifs interactifs (R5.DWeb-DI.09) : en tête de 5.8.1 Graphismes interactifs.
  '5.8': [
    {
      question: 'Une manette ne déclenche aucun événement quand on appuie sur un bouton. Comment la lire, et comment éviter que le code du jeu dépende du type d\'entrée ?',
      reponse:
        'Avec la Gamepad API, on **lit l\'état** des manettes à chaque image, dans la boucle (`navigator.getGamepads()`), avec une **zone morte** sur les joysticks. Une **couche d\'actions** traduit chaque entrée (touche, doigt, joystick, capteur) en intention (« aller à gauche », « sauter ») ; la mise à jour ne lit que ces actions, et ajouter un contrôleur ne touche plus au reste du code.',
      chapitre: '4.4.2 Entrées et capteurs',
      lien: `${S4}/04-dispositifs-interactifs/02-entrees-et-capteurs/`,
    },
    {
      question: 'Dans Three.js, quelle unité choisir pour une scène, et où se trouve une lune ajoutée à un groupe qui tourne ?',
      reponse:
        'Un **mètre par unité** : c\'est la convention de WebXR, et les modèles 3D d\'un graphiste seront à la bonne échelle. Les transformations sont **relatives au parent** : la lune garde sa `position` dans le repère du groupe, mais sa position dans le monde change quand le groupe tourne (`getWorldPosition` la donne).',
      chapitre: '4.4.3 Premiers pas en 3D',
      lien: `${S4}/04-dispositifs-interactifs/03-premiers-pas-en-3d/`,
    },
    {
      question: 'Quels mouvements à l\'écran posent problème aux personnes sensibles, et que prévoit la règle du livre ?',
      reponse:
        'Les déplacements, les zooms et les boucles (vertiges, nausées) ; un fondu est généralement bien toléré. Chaque animation prévoit sa variante réduite, dans `@media (prefers-reduced-motion: reduce)`. En immersion, le casque rend ces malaises plus fréquents : le confort devient une contrainte de conception.',
      chapitre: '2.1.2 Animations et transitions',
      lien: `${S2}/01-css-avance/02-animations/`,
    },
  ],

  // ---------------------------------------------------------------- Partie 6
  '6.1': [
    {
      question: 'Quels sont les trois niveaux de tests, et combien en écrire à chaque niveau ?',
      reponse:
        '**Unitaire** (des fonctions isolées, Vitest), **composant** (un composant et ses interactions, Testing Library), **de bout en bout** (l\'application complète dans un vrai navigateur, Playwright). Plus on monte, plus le test ressemble à l\'utilisateur, mais plus il est lent et fragile : beaucoup de tests rapides, quelques tests de bout en bout sur les parcours critiques.',
      chapitre: '4.1.3 Tests front-end',
      lien: `${S4}/01-front-profondeur/03-tests/`,
    },
    {
      question: 'La CI échoue sur une pull request. GitHub empêche-t-il la fusion ?',
      reponse:
        'Pas par défaut : une croix rouge est une information, pas une interdiction. Il faut une **règle sur `main`** qui exige une pull request et des *status checks* réussis (le job du workflow) ; le bouton de fusion reste alors grisé tant que la CI n\'est pas verte.',
      chapitre: '5.3.4 Intégration et déploiement continus',
      lien: `${S5}/03-cybersecurite/04-ci-cd/`,
    },
    {
      question: 'Que fait `console.assert(condition, message)`, et pourquoi comparer deux tableaux avec `JSON.stringify` ?',
      reponse:
        'Rien si la condition est vraie ; `Assertion failed: message` dans la console si elle est fausse, **sans arrêter** le programme. `[1, 2] === [1, 2]` est faux, car ce sont deux références différentes : on compare donc leurs représentations JSON.',
      chapitre: '2.4.4 Résoudre un problème',
      lien: `${S2}/04-algorithmique/04-resoudre-un-probleme/`,
    },
  ],
  '6.2': [
    {
      question: 'Que faut-il pour ouvrir une session WebXR immersive ?',
      reponse:
        'Un **geste de l\'utilisateur** (l\'ouverture se fait au clic, par exemple sur le bouton « Enter VR ») et un **contexte sécurisé** : HTTPS, ou `localhost` en développement. Dans une iframe, la page parente doit en plus l\'autoriser (`allow="xr-spatial-tracking"`).',
      chapitre: '5.8.1 Graphismes interactifs',
      lien: `${S5}/08-dispositifs-interactifs/01-graphismes-interactifs/`,
    },
    {
      question: 'Quelles sont les six briques d\'une scène Three.js ?',
      reponse:
        'Une **scène** qui contient les objets ; une **caméra** qui la regarde ; un **moteur de rendu** (`WebGLRenderer`) qui dessine dans un canvas ce que voit la caméra ; des **maillages** (`Mesh`), chacun une géométrie et un matériau ; des **lumières** ; une **boucle** qui met à jour et redessine à chaque image.',
      chapitre: '4.4.3 Premiers pas en 3D',
      lien: `${S4}/04-dispositifs-interactifs/03-premiers-pas-en-3d/`,
    },
    {
      question: 'Comment demander l\'accès à un capteur de mouvement sans que l\'utilisateur le refuse d\'emblée ?',
      reponse:
        'Dans un contexte sécurisé (HTTPS), et pas au chargement de la page : expliquez d\'abord à quoi sert le capteur, proposez un bouton pour l\'activer (sur Safari pour iOS, `requestPermission()` doit être appelé dans un écouteur de geste), et gardez une commande de repli (boutons, clavier) pour qui refuse ou n\'a pas de capteur.',
      chapitre: '4.4.2 Entrées et capteurs',
      lien: `${S4}/04-dispositifs-interactifs/02-entrees-et-capteurs/`,
    },
  ],
  '6.3': [
    {
      question: 'Dans une API REST, que disent l\'URL et la méthode ? Quels codes répondre à une création et à une suppression ?',
      reponse:
        'L\'URL désigne la **ressource**, par un nom (`/api/produits/42`) ; la **méthode** dit quoi faire (`DELETE` = supprimer) : jamais de verbe dans l\'URL. Une création répond `201` avec la ressource créée ; une suppression, `204` sans corps.',
      chapitre: '3.3.2 API REST',
      lien: `${S3}/03-serveur-et-donnees/02-api-rest/`,
    },
    {
      question: 'Développement, préproduction, production : qu\'est-ce qui change d\'un environnement à l\'autre ?',
      reponse:
        'Pas le code, seulement la **configuration** : l\'adresse, les données (factices ; jeu de test ou copie anonymisée ; réelles) et les secrets. La préproduction, sur le même type d\'hébergement que la production, sert à vérifier une version avant de la publier : le client y valide, on y répète les migrations.',
      chapitre: '4.3.2 Déployer une application',
      lien: `${S4}/03-deploiement/02-deploiement/`,
    },
    {
      question: 'Comment interroger les journaux d\'un serveur web, et peut-on les garder indéfiniment ?',
      reponse:
        'En ligne de commande : `tail -f` pour les suivre en direct, `grep` pour filtrer (toutes les réponses 404, par exemple). Non : une adresse IP associée à des dates et des pages consultées est une **donnée personnelle** au sens du RGPD ; les journaux ont une durée de conservation définie, et logrotate les fait tourner.',
      chapitre: '2.7.2 Exploiter un hébergement',
      lien: `${S2}/07-heberger-et-reseaux/02-exploiter-un-hebergement/`,
    },
  ],
};
