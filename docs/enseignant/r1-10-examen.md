# R1.10 Intégration (S1) : épreuve sur machine, sujet, corrigé, barème

Contenu réservé aux enseignants, non publié (voir [README](README.md)). Ne le recopiez ni dans
une page du livre ni dans une `<TeacherNote>`.

Conforme au PN 2027 (lot 6 : relecture des sujets du S1 et du S2, décembre 2026) : codes, intitulés et
renvois aux chapitres vérifiés, durée calée sur la séance IN15 du plan, réponses de la partie A
revérifiées dans Chrome. Le sujet ne change pas sur le fond.

| | |
|---|---|
| **Ressource** | R1.10 Intégration, PN 2027 (25 h dont 20 de TP) ; AC14.01 « Produire des pages web fluides à partir de maquettes graphiques et de recommandations ergonomiques ». L'épreuve n'évalue pas AC14.02 « Comprendre les bénéfices et limites des IA en termes de génération de code » ni AC14.06 « Construire un site web en utilisant des outils métiers (IA, CMS, low code, no code...) », évalués en SAÉ 1.05. Au PN 2022 : R1.11 |
| **Chapitres évalués** | 1.1.2 HTML, structure du web · 1.1.3 DevTools · 1.2.1 à 1.2.5 HTML sémantique, accessibilité, formulaires, tableaux, médias · 1.3.1 à 1.3.4 CSS : sélecteurs et cascade, modèle de boîte, Flexbox, premiers layouts. Le PN 2027 ne cite plus les formulaires ni Flexbox au S1 ; le plan les garde (IN5, IN10), l'épreuve aussi |
| **Format** | Trois temps : prédiction sur papier (25 min), intégration sur machine (1 h 15), oral au poste avec modification en direct (10 min par étudiant, pendant la partie B) |
| **Durée totale** | 1 h 40 de composition (séance IN15 du plan, 2 h), oral compris dans la partie B |
| **Note** | /20 : A prédiction /5, B intégration /11, C oral /4 |

## Conditions

- **Documents autorisés** : le livre (site), MDN, les DevTools. Ce sont les outils que
  l'étudiant aura toujours ; l'épreuve ne mesure pas la mémoire des propriétés.
- **IA non autorisée pendant l'épreuve** (assistant de code, chat, extension d'éditeur). Le livre
  n'interdit pas l'IA pour apprendre (prologue, [Apprendre avec l'IA](../../src/content/docs/00-prologue/04-apprendre-avec-ia.mdx)),
  mais cette épreuve évalue ce que l'étudiant sait faire **seul** : produire une page sémantique
  et accessible, prédire le comportement du CSS, l'expliquer. Une page de ce niveau est
  exactement ce qu'un modèle récent produit sans erreur ; la noter avec l'IA ne mesurerait rien.
- **Mise en œuvre** : réseau coupé ou filtré (le site du livre et MDN seulement), ou à défaut
  surveillance des écrans. Si le contrôle est impossible, l'oral (C) et la partie A sur papier
  portent l'évaluation : appliquez strictement la règle de plafonnement n° 3.
- **Partie A** : sur papier, sans machine, avant d'allumer les postes. Ramassée avant la partie B.
- **Oral** : pendant la partie B, au poste. En 1 h 15, un examinateur fait passer sept étudiants ;
  au-delà, prévoyez un second examinateur, ou l'oral au début de la séance suivante.
- **Rendu** : un dossier `NOM-Prenom-R110/` (`index.html`, `styles.css`, l'image) déposé sur
  l'espace de rendu de l'établissement, ou un dépôt Git si le cours l'a utilisé (1.1.4).

## Partie A : prédire (papier, 25 min, /5)

Distribuez ce texte. Chaque réponse doit être **justifiée en une ou deux phrases** : une bonne
réponse sans justification vaut la moitié des points.

**A1 (1 pt).** Quelle est la largeur totale occupée à l'écran (bordures comprises) par chacune des
deux boîtes ? Aucune autre règle ne s'applique.

```css
.boite      { width: 300px; padding: 20px; border: 5px solid; }
.boite.bb   { box-sizing: border-box; }
```
```html
<div class="boite"></div>
<div class="boite bb"></div>
```

**A2 (1 pt).** Quelle distance verticale sépare les deux paragraphes ?

```css
* { margin: 0; }
.intro  { margin-bottom: 24px; }
.suite  { margin-top: 16px; }
```
```html
<p class="intro">Bienvenue.</p>
<p class="suite">Voici le programme.</p>
```

**A3 (1 pt).** De quelle couleur est le texte « 12 € » ?

```css
.carte p.prix  { color: red; }
article .prix  { color: blue; }
p              { color: black !important; }
.promo         { color: orange; }
```
```html
<article class="carte">
  <span><b class="prix promo">12 €</b></span>
</article>
```

**A4 (1 pt).** Le conteneur mesure 40rem de large (1rem = 16px). Combien de cartes y a-t-il sur la
première ligne, et quelle est la largeur de la dernière carte ?

```css
.cartes { display: flex; flex-wrap: wrap; gap: 1rem; width: 40rem; }
.carte  { flex: 1 1 15rem; }
```
```html
<div class="cartes">
  <div class="carte"></div><div class="carte"></div><div class="carte"></div>
</div>
```

**A5 (1 pt).** Qu'annonce un lecteur d'écran sur ce bouton, et comment le corriger sans changer
l'apparence ?

```html
<button class="fermer"><img src="croix.svg" alt=""></button>
```

### Réponses attendues (A)

Toutes ces réponses ont été vérifiées dans Chromium (calcul de `getBoundingClientRect`, styles
calculés ; revérifiées en décembre 2026).

| | Réponse | Justification attendue | Chapitre |
|---|---|---|---|
| A1 | 350px, puis 300px | `content-box` par défaut : 300 + 2×20 + 2×5. Avec `border-box`, `width` inclut padding et bordure | 1.3.2, « box-sizing: border-box » |
| A2 | 24px | Fusion des marges verticales : la plus grande des deux l'emporte, elles ne s'additionnent pas | 1.3.2, « La fusion des marges verticales » |
| A3 | Bleu | `.carte p.prix` ne s'applique pas (l'élément est un `b`, pas un `p`) ; `p … !important` non plus (ce n'est pas un `p`, et la couleur héritée d'un parent perd toujours contre une règle qui cible l'élément) ; `article .prix` (0,1,1) bat `.promo` (0,1,0) | 1.3.1, « Calculer la spécificité » et « L'héritage » |
| A4 | 2 cartes ; la 3e occupe toute la largeur (40rem, 640px) | 3 × 15rem + 2 × 1rem = 47rem > 40rem : la 3e passe à la ligne ; seule sur sa ligne, `flex-grow: 1` l'étire | 1.3.3, « Partager l'espace » ; 1.3.4, « Des cartes qui passent à la ligne » |
| A5 | « bouton », sans nom | L'image a un `alt` vide (décorative) et le bouton n'a pas d'autre texte. Corrections acceptées : `alt="Fermer"` sur l'image, ou `aria-label="Fermer"` sur le bouton, ou un texte visuellement masqué | 1.2.2, réflexes 3 et 5 |

Barème : 1 pt par question (0,5 réponse, 0,5 justification). En A3, « bleu » justifié par « la
dernière règle gagne » vaut 0 pour la justification.

## Partie B : intégrer (machine, 1 h 15, /11)

### Énoncé distribué

> **La Ressourcerie des Tilleuls** veut une page pour ses ateliers de réparation. Vous partez
> d'un dossier vide. Écrivez `index.html` et `styles.css` à partir du contenu ci-dessous. La
> mise en forme est libre ; le barème valorise la structure, l'accessibilité et le comportement
> sur petit écran, **pas** la ressemblance à une maquette.
>
> **Contenu (à reprendre tel quel, l'ordre est imposé)**
>
> - Nom du site : La Ressourcerie des Tilleuls. Navigation : Ateliers, Horaires, Inscription
>   (liens vers les sections de la page).
> - Titre de la page : Réparer plutôt que jeter.
> - Texte d'introduction : « Chaque mois, des bénévoles vous aident à réparer vos objets : vélos,
>   petit électroménager, vêtements. Apportez l'objet, repartez avec, et avec la façon de le
>   réparer. »
> - Une photo `atelier.jpg` (800 × 533 pixels, fournie) : deux bénévoles démontent la roue
>   arrière d'un vélo posé sur un pied d'atelier. Légende visible : « L'atelier vélo de mars.
>   Photo : Camille Roux, CC BY 4.0. »
> - Section « Les prochains ateliers », trois ateliers :
>   - Atelier vélo, samedi 6 février, de 14 h à 17 h : « Crevaisons, freins, dérailleurs : on
>     répare ensemble. »
>   - Petit électroménager, samedi 13 février, de 10 h à 12 h : « Grille-pain, bouilloire,
>     sèche-cheveux : diagnostic et réparation. »
>   - Couture, samedi 20 février, de 14 h à 16 h : « Ourlets, fermetures éclair, accrocs :
>     machines à disposition. »
> - Section « Horaires d'ouverture » : mercredi fermé le matin, 14 h – 18 h l'après-midi ;
>   vendredi 10 h – 12 h et 14 h – 18 h ; samedi 10 h – 12 h 30 et 14 h – 17 h. Hors jours fériés.
> - Section « S'inscrire à un atelier », un formulaire : nom et prénom (obligatoire), adresse
>   e-mail (obligatoire), choix de l'atelier parmi les trois (obligatoire), « J'apporte un objet à
>   réparer » ou « Je viens apprendre sans objet » (un seul choix), nombre de personnes de 1 à 4,
>   bouton d'envoi. L'envoi réel n'est pas demandé (`action="#"`).
> - Pied de page : La Ressourcerie des Tilleuls, 12 rue des Tilleuls, 86000 Poitiers.
>
> **Exigences**
>
> 1. HTML valide et sémantique : les éléments de structure et de texte qui ont un sens.
> 2. Le formulaire est utilisable au clavier seul et chaque champ a un nom accessible.
> 3. Les horaires sont un tableau de données lisible par un lecteur d'écran.
> 4. Le contenu ne dépasse pas 60rem de large et reste centré ; sur un écran large, les trois
>    ateliers sont côte à côte ; à 320px de large, ils sont empilés et **la page ne défile pas
>    horizontalement**.
> 5. Le focus clavier est visible sur tous les éléments interactifs.
> 6. Pas de largeur fixe en pixels pour la mise en page.
>
> **À rendre** : le dossier, et, en commentaire en tête de `styles.css`, trois lignes : ce que
> vous avez vérifié, avec quel outil (validateur, onglet Éléments, Lighthouse, test du clavier,
> mode responsive), et ce que vous n'avez pas eu le temps de vérifier.

Fournissez une image `atelier.jpg` quelconque de 800 × 533 pixels (une photo libre de droits, ou
un aplat de couleur : la qualité n'est pas évaluée).

### Éléments de corrigé (B)

Un corrigé complet (HTML et CSS) a été vérifié dans Chromium : aucun défilement horizontal à 320px,
trois cartes alignées à 1280px, empilées à 320px, aucune violation axe (WCAG 2.2 A et AA). Points
qu'il doit contenir, et que le correcteur cherche :

- **Structure** : `<html lang="fr">`, `<meta name="viewport">`, `<title>` qui décrit la page ;
  `header` > `nav` > `ul` de liens ; un seul `h1` ; une `section` par bloc, chacune avec son `h2` ;
  les ateliers en `article` (contenu autonome) avec `h3` ; `figure` et `figcaption` ;
  `footer`. Les dates en `<time datetime="2027-02-06">` sont un bonus, pas une exigence.
  (1.2.1 « Les balises structurantes », « section ou article ? », « Les titres ».)
- **Image** : `alt` qui décrit ce que la photo apporte (pas « image de vélo », pas le nom du
  fichier), `width="800" height="533"`, `max-width: 100%; height: auto` en CSS. La légende ne
  répète pas l'`alt`. (1.2.5 « Les attributs essentiels », « Réserver la place ».)
- **Tableau** : `caption`, `thead`, `th scope="col"` pour Jour, Matin, Après-midi,
  `th scope="row"` pour chaque jour ; « Fermé » écrit dans la cellule (pas une cellule vide) ;
  conteneur `overflow-x: auto` accepté. (1.2.4 « En-têtes et accessibilité ».)
- **Formulaire** : chaque `input` et `select` a un `<label for>` relié ; `type="email"`,
  `type="number" min="1" max="4"`, `required` ; les deux choix en `radio` de même `name` dans un
  `fieldset` avec `legend` ; un `select` dont la première option vide oblige à choisir ;
  `<button type="submit">` ; `autocomplete="name"` et `"email"` en bonus. (1.2.3 en entier.)
- **CSS** : `box-sizing: border-box` ; `body` en colonne avec `min-height: 100vh` (et non
  `height`) ; `main` avec `max-width: 60rem; margin: 0 auto; width: 100%` ; ateliers en
  `display: flex; flex-wrap: wrap; gap` et `flex: 1 1 <base en rem>` ; menu en flex qui passe à
  la ligne. Aucune media query n'est nécessaire : leur absence n'est pas pénalisée si le
  comportement est correct. (1.3.4 « Une méthode en cinq étapes » et suivantes.)
- **Focus** : `:focus-visible` avec un `outline` contrasté ; aucun `outline: none` sans
  remplacement. (1.3.4 « Une navigation utilisable au clavier ».)

Extrait du CSS de référence, pour la partie mise en page :

```css
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; min-height: 100vh; display: flex; flex-direction: column;
       font-family: system-ui, sans-serif; line-height: 1.6; }
img { max-width: 100%; height: auto; }
.entete { display: flex; flex-wrap: wrap; justify-content: space-between;
          align-items: center; gap: 1rem; padding: 1rem 1.5rem; }
.contenu { flex: 1; width: 100%; max-width: 60rem; margin: 0 auto; padding: 2rem 1.5rem; }
.cartes { display: flex; flex-wrap: wrap; gap: 1rem; }
.carte  { flex: 1 1 15rem; padding: 1.5rem; border: 1px solid #cbd5e1; border-radius: 8px; }
.tableau-defilant { overflow-x: auto; }
a:focus-visible, button:focus-visible, input:focus-visible, select:focus-visible {
  outline: 3px solid #f59e0b; outline-offset: 3px; }
```

### Procédure de correction (10 min par copie)

1. Ouvrir la page, DevTools : mode responsive à 320px puis 1280px (défilement horizontal ?
   cartes ?).
2. Désactiver le CSS (ou lire l'onglet Éléments) : ordre et titres.
3. Test du clavier : Tab de haut en bas, focus visible, formulaire rempli et envoyé sans souris.
4. Arbre d'accessibilité ou Lighthouse (accessibilité) : noms des champs, `alt`, tableau.
5. Validateur HTML du W3C (fichier envoyé) : erreurs bloquantes seulement.

### Barème B (/11)

| Critère | Points | Attendu pour le maximum |
|---|---|---|
| Structure sémantique | 3 | `header`, `nav`, `main`, `section` titrées, `article`, `footer`, un seul `h1`, titres sans saut de niveau |
| Formulaire accessible | 2 | Tous les champs nommés (`label for`), bons types, `fieldset`/`legend` pour les radios, vrai bouton |
| Tableau de données | 1,5 | `caption`, `th` avec `scope` en ligne et en colonne |
| Image et légende | 1 | `alt` pertinent, `width`/`height`, `figure`/`figcaption` |
| Mise en page et responsive | 2,5 | Largeur limitée et centrée, cartes en flex qui passent à la ligne, aucun défilement horizontal à 320px, aucune largeur fixe en px |
| Focus visible et langue | 0,5 | `lang="fr"`, focus visible partout |
| Commentaire de vérification | 0,5 | Trois lignes honnêtes : ce qui a été vérifié, avec quoi, ce qui ne l'a pas été |

## Partie C : expliquer et modifier en direct (oral au poste, 10 min, /4)

L'enseignant s'assoit au poste, la page de l'étudiant ouverte. Pas d'IA, pas d'aide. Choisissez
**deux questions d'explication** et **une modification** dans les listes ; changez de choix d'un
étudiant à l'autre.

**Questions d'explication (1 pt chacune)**

- « Pourquoi `article` pour un atelier et `section` pour le bloc ? Que perdrait-on avec des
  `div` ? » (Attendu : autonomie du contenu, titres, repères pour les lecteurs d'écran.)
- « Montrez-moi, dans l'arbre d'accessibilité, le nom du champ e-mail. D'où vient-il ? »
- « Qu'annonce un lecteur d'écran sur la cellule "14 h – 18 h" du vendredi ? » (Attendu :
  « Vendredi, Après-midi » grâce aux `th`.)
- « Pourquoi vos trois cartes s'empilent-elles à 320px alors que vous n'avez pas écrit de media
  query ? » (Attendu : `flex-wrap` + `flex-basis`.)
- « Retirez `box-sizing: border-box`. Qu'est-ce qui change, et pourquoi ? » (Prédire avant de
  le faire.)
- « Supprimez `min-height: 100vh` du `body`. Que se passe-t-il pour le pied de page si la page
  est courte ? »

**Modification en direct (2 pts, 5 min maximum, l'étudiant prédit avant d'essayer)**

- Ajouter un quatrième atelier « Informatique » : où, et que devient la grille à 1280px ?
- Faire que les cartes ne dépassent jamais 20rem de large.
- Ajouter un champ facultatif « Objet à réparer (marque, modèle) » correctement étiqueté.
- Ajouter la ligne « Jeudi : fermé toute la journée » au tableau.
- Rendre visible le lien actif du menu au survol **et** au focus, sans dupliquer la règle.

Barème C : explication juste et dans ses mots (1), partielle (0,5), récitée ou absente (0).
Modification : réussie avec prédiction juste (2), réussie après tâtonnement (1), non réussie (0).

## Règles de plafonnement

1. **Page non utilisable au clavier** (un champ ou un bouton inatteignable par Tab, ou focus
   invisible partout) : partie B plafonnée à 5,5/11.
2. **Formulaire sans aucun `label` relié** : critère « Formulaire » à 0, quelle que soit la
   qualité visuelle.
3. **Code non expliqué** : si l'étudiant ne sait expliquer aucune des deux questions portant sur
   son propre code (0 aux deux), la note finale est plafonnée à 10/20. Une page que l'on ne
   sait pas expliquer n'est pas une page que l'on sait faire.
4. **Largeurs fixes en pixels** qui provoquent un défilement horizontal à 320px : critère « Mise
   en page » plafonné à 1/2,5.

## Variantes (pour éviter la circulation du sujet)

**Variante « à partir d'une maquette »** (au choix de l'équipe). L'énoncé donne le contenu, pas une
maquette : la part « à partir de maquettes graphiques » d'AC14.01 est travaillée dans l'atelier
[Intégrer une maquette](../../src/content/docs/01-fondations/03-css-les-bases/06-integrer-une-maquette.mdx)
(IN13) et dans la SAÉ 1.05. Une équipe qui veut l'évaluer ici distribue, avec l'énoncé, une
maquette en zones à deux largeurs (comme celle de l'épreuve de R2.11) et ajoute au critère « Mise
en page » l'exigence « l'ordre et les proportions suivent la maquette », sans changer le barème.

Changez le domaine et les valeurs ; gardez la structure (navigation, image, trois à quatre
contenus autonomes, tableau à double entrée, formulaire avec un groupe de choix).

| Variante | Contenu autonome | Tableau | Groupe de choix du formulaire |
|---|---|---|---|
| Médiathèque du Clain | Trois clubs de lecture (ados, polar, BD) | Horaires par jour et par étage | « Sur place » ou « En ligne » |
| Club d'escalade Les Dévers | Trois créneaux de cours (débutant, perfectionnement, enfants) | Tarifs par public (adulte, étudiant, enfant) et par formule (séance, carnet, année) : en-têtes sur deux axes | « Je possède mon matériel » ou « Je loue le matériel » |
| Jardin partagé du Pont-Neuf | Trois chantiers collectifs | Calendrier des semis par mois et par légume | « Parcelle individuelle » ou « Parcelle collective » |

Pour la partie A, faites varier les nombres (A1 : `width`, `padding`, `border` ; A2 : marges ;
A4 : largeur du conteneur, `flex-basis` et `gap`) et l'ordre des règles de A3 (par exemple
`.carte .prix` contre `b.prix`, ou l'ajout d'un style en ligne). Recalculez chaque réponse dans
les DevTools avant de distribuer.
