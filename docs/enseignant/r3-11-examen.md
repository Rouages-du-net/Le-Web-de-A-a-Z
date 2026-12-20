# R3.11 Intégration avancée (S3) : épreuve, sujet, corrigé, barème

Contenu réservé aux enseignants, non publié (voir [README](README.md)). Ne le recopiez ni dans
une page du livre ni dans une `<TeacherNote>`.

Conforme au PN 2027 (lot 6). Ressource nouvelle au PN 2027 (le code R3.11 désignait l'audiovisuel
au PN 2022) : premier sujet, écrit au lot 6.

| | |
|---|---|
| **Ressource** | R3.11 Intégration avancée, PN 2027 (15 h dont 10 de TP) ; AC24.01 « Produire et optimiser des pages et applications web responsives » et AC24.05 « Exploiter une IA pour accélérer, optimiser et contrôler ses développements » (ce dernier par l'oral : contrôler une correction proposée) |
| **Chapitres évalués** | 3.8.1 Sass et frameworks CSS · 3.8.2 Accessibilité : auditer selon le RGAA · 3.8.3 Écoconcevoir une interface · 3.8.4 De la maquette au code |
| **Format** | Prédiction sur papier (30 min) ; audit et correction d'une page fournie, sur machine (1 h 20) ; oral au poste avec une correction « proposée par une IA » à juger (10 min par étudiant, pendant la partie B) |
| **Durée totale** | 1 h 50 de composition (séance AV10 du plan, 2 h), oral compris dans la partie B |
| **Note** | /20 : A papier /6, B machine /10, C oral /4 |

## Conditions

- **Documents autorisés** : le livre (site, dont les playgrounds), MDN, le site du RGAA
  (accessibilite.numerique.gouv.fr : critères, tests et méthodologies), la documentation de Sass.
  **IA non autorisée pendant l'épreuve.**
- **Pourquoi** : les activités IA des quatre chapitres demandent toutes la même chose, prouver ce
  qu'un assistant a produit (« Faire corriger par une IA, et le prouver » en 3.8.2, « Une page
  générée depuis la maquette, prouvée composant par composant » en 3.8.4). Pour prouver, il faut
  savoir auditer seul : citer le critère, montrer l'élément, mesurer avant et après. L'oral
  (partie C) fait juger à l'étudiant une correction présentée comme générée : c'est là qu'est
  évalué AC24.05.
- **Postes** : Chrome ou Chromium avec l'extension axe DevTools, Firefox (affichage sans style), un
  lecteur d'écran (NVDA sous Windows, Orca sous Linux, VoiceOver sous macOS), Node.js avec le
  paquet `sass` installé dans le dossier de l'épreuve. Pas de réseau nécessaire.
- **Partie A** : sur papier, avant d'allumer les postes. Ramassée avant la partie B.
- **Rendu** : le dossier `soirees-jeux/` corrigé (sources `.scss` **et** `styles.css` compilé) et
  `audit.md`.

## Partie A : prédire (papier, 30 min, /6)

Chaque réponse est justifiée en une ou deux phrases : une réponse juste sans justification vaut la
moitié des points.

**A1 (1,5 pt).** Écrivez le CSS que produit le compilateur Sass. Que se passe-t-il si l'on écrit
`@include a-partir-de('mobile')` ?

```scss
@use 'sass:map';

$couleurs: ('marque': #1d6b4f, 'alerte': #b42318);
$points: ('tablette': 40rem, 'bureau': 60rem);

@mixin a-partir-de($nom) {
  @if not map.has-key($points, $nom) {
    @error "Point de rupture inconnu : #{$nom}";
  }
  @media (min-width: map.get($points, $nom)) {
    @content;
  }
}

.soiree {
  padding: 1rem;

  &__titre { color: map.get($couleurs, 'marque'); }
  .liste--compacte & { padding: 0.5rem; }

  @include a-partir-de('bureau') {
    padding: 2rem;
  }
}

:root {
  @each $nom, $valeur in $couleurs {
    --couleur-#{$nom}: #{$valeur};
  }
}
```

**A2 (1 pt).** Le projet utilise Tailwind CSS 4. Comment s'affiche la pastille ? Quel CSS
produisent les classes `md:grid-cols-[12rem_1fr]` et `px-2` ?

```tsx
export function Pastille({ complete }: { complete: boolean }) {
  const couleur = complete ? 'red' : 'green';
  return <span className={`rounded px-2 text-white bg-${couleur}-700`}>{complete ? 'Complet' : 'Places libres'}</span>;
}
```

**A3 (1 pt).** Grille d'audit RGAA d'un site, sur un échantillon de trois pages. Quel est le taux de
conformité ? Quelle mention la déclaration d'accessibilité affichera-t-elle ? Une collègue annonce
85 % : d'où vient son chiffre ?

| Critère | Accueil | Soirée | Inscription |
|---|---|---|---|
| 1.1 Images porteuses d'information | C | C | NC |
| 3.2 Contraste du texte | C | C | C |
| 4.1 Transcription des médias | NA | NA | NA |
| 6.1 Liens explicites | NC | C | C |
| 10.7 Focus visible | C | C | C |
| 11.1 Étiquettes des champs | NA | NA | C |

**A4 (1 pt).** Combien de colonnes, et de quelle largeur (1rem = 16px) ?

```css
.soirees {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
  gap: 1.5rem;
  width: 50rem;
}
```

**A5 (1 pt).** L'onglet Réseau d'une page, cache désactivé, donne ces lignes (poids transférés).
Quelles sont vos deux premières actions, dans l'ordre, et pourquoi pas la minification du CSS ?
Quel en-tête `Cache-Control` mettez-vous sur `index-B3f9a1c2.js`, et lequel sur `index.html` ?

| Fichier | Type | Poids |
|---|---|---|
| `index.html` | document | 9 Ko |
| `styles.css` | feuille de style | 6 Ko |
| `index-B3f9a1c2.js` | script | 48 Ko |
| `fond-festival.mp4` (en lecture automatique, en fond d'en-tête) | média | 7,8 Mo |
| `photo-scene.jpg` (4 000 × 2 667, affichée sur 600 pixels de large) | image | 2,1 Mo |
| trois scripts de statistiques, sur deux domaines tiers | script | 310 Ko |

**A6 (0,5 pt).** De quelle couleur est le fond de chacun des deux boutons ? Comparez avec le
chapitre 3.8.4, où `--action-fond` est déclarée sur `:root`.

```css
:root   { --couleur-primaire: #1d6b4f; }
.bouton { --action-fond: var(--couleur-primaire); background: var(--action-fond); }
.carte  { --couleur-primaire: #b45309; }
```
```html
<div class="carte"><button class="bouton">Réserver</button></div>
<button class="bouton">Réserver</button>
```

### Réponses attendues (A)

A1 compilé avec Dart Sass 1.109 ; A2 avec Tailwind CSS 4.3 (CLI) ; A4 et A6 mesurés dans Chromium
(`getComputedStyle`).

| | Réponse | Chapitre |
|---|---|---|
| A1 | `.soiree { padding: 1rem; }` · `.soiree__titre { color: #1d6b4f; }` · `.liste--compacte .soiree { padding: 0.5rem; }` · `@media (min-width: 60rem) { .soiree { padding: 2rem; } }` · `:root { --couleur-marque: #1d6b4f; --couleur-alerte: #b42318; }`. Avec `'mobile'` : la compilation **échoue** (`Error: "Point de rupture inconnu : mobile"`), aucune règle fausse n'est produite | 3.8.1 « Imbrication et `&` » (quiz), « Mixins », « Modules » (`@each`) |
| A2 | Texte blanc **sans fond**, donc invisible sur fond blanc : le nom de classe est assemblé à l'exécution, Tailwind lit le fichier comme du texte et ne génère ni `bg-red-700` ni `bg-green-700` (aucune erreur). Écrire les noms complets (`complete ? 'bg-red-700' : 'bg-green-700'`). `md:grid-cols-[12rem_1fr]` : `@media (width >= 48rem) { grid-template-columns: 12rem 1fr }` ; `px-2` : `padding-inline: calc(var(--spacing) * 2)`, soit 0,5rem par défaut | 3.8.1 « Lire et écrire des classes utilitaires », « Ce que l'outil génère, et ce qu'il ne voit pas » |
| A3 | 4.1 est NA partout : non applicable. Restent 5 critères applicables ; 1.1 et 6.1 ne sont pas validés (NC sur une page suffit) ; 3 validés : **60 %**, mention « **partiellement conforme** » (au moins 50 %). 85 % est le **taux moyen** des pages (75 %, 100 %, 80 %) : ce n'est pas le taux de conformité | 3.8.2 « 6. Le taux de conformité » (quiz) |
| A4 | **2 colonnes de 388px** : trois colonnes demanderaient 3 × 256 + 2 × 24 = 816px > 800px ; `1fr` partage (800 − 24) ÷ 2. Le minimum n'est jamais rogné | 3.8.4 « Étape 1 : lire une maquette responsive » (quiz `auto-fill`) |
| A5 | 1. La vidéo de fond (7,8 Mo, n'apporte pas d'information, lecture automatique) : la retirer ou la remplacer par une image légère. 2. La photo : redimensionnée pour l'affichage (600 et 1 200 de large avec `srcset` et `sizes`), en AVIF ou WebP. Ensuite les scripts tiers (les garder ou non : on ne peut pas les optimiser). Minifier 6 Ko, c'est « optimiser ce qui ne pèse rien ». Script à empreinte : `public, max-age=31536000, immutable` ; HTML : `no-cache` (revalidé à chaque visite) | 3.8.3 « Agir, du plus rentable au moins rentable », « Le cache », « Optimiser ce qui ne pèse rien » |
| A6 | Bouton dans la carte : **orange** (`rgb(180, 83, 9)`) ; l'autre : **vert** (`rgb(29, 107, 79)`). Ici `--action-fond` est calculée **sur chaque bouton**, avec la `--couleur-primaire` qu'il hérite : celle de `.carte` pour le premier. Dans le chapitre, elle est calculée sur `:root` et les descendants héritent de la valeur déjà résolue : redéfinir le primitif dans `.carte` ne change rien | 3.8.4 « Étape 2 : des jetons de design aux variables » (quiz) |

Barème : A1 1 pour le CSS (0,25 par règle juste : titre, parent `&`, media query, `:root`), 0,5
pour l'erreur ; A2 0,5 + 0,5 ; A3 0,5 taux et mention, 0,5 taux moyen ; A4 1 ; A5 0,5 actions,
0,5 en-têtes ; A6 0,5.

## Partie B : auditer, corriger, alléger (machine, 1 h 20, /10)

### Matériel distribué : le dossier `soirees-jeux/`

La page d'accueil d'une ludothèque associative, intégrée vite par un bénévole à partir d'un ancien
site. Les styles sont écrits en Sass ; `npx sass styles/main.scss styles.css` les compile.

`index.html`
```html
<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Accueil</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <div class="entete">
    <img src="images/de.png" alt="icône dé" class="logo"> <span class="nom">La Fabrique à jeux</span>
    <div class="liens"><a href="#soirees">Soirées</a> <a href="#inscription">Inscription</a> <a href="#acces">Accès</a></div>
  </div>
  <div class="contenu">
    <div class="titre">Les soirées jeux de mars</div>
    <img src="images/affiche.jpg" class="affiche">
    <p class="aide">Une soirée par semaine, à la ludothèque. Gratuit pour les adhérents, 3 € sinon.</p>

    <h4 id="soirees">Au programme</h4>
    <div class="soirees">
      <div class="soiree">
        <h4 class="soiree__titre">Jeux de plateau en famille</h4>
        <p>Vendredi 6 mars, 18 h 30</p>
        <p class="soiree__places">8 places</p>
        <a href="soiree-famille.html">en savoir plus</a>
      </div>
      <div class="soiree">
        <h4 class="soiree__titre">Jeux d'enquête</h4>
        <p>Vendredi 13 mars, 20 h</p>
        <p class="soiree__places soiree__places--complet">0 place</p>
        <a href="soiree-enquete.html">en savoir plus</a>
      </div>
      <div class="soiree">
        <h4 class="soiree__titre">Tournoi de jeux de cartes</h4>
        <p>Vendredi 20 mars, 20 h</p>
        <p class="soiree__places">12 places</p>
        <a href="soiree-tournoi.html">en savoir plus</a>
      </div>
    </div>

    <h4 id="inscription">S'inscrire</h4>
    <form id="formulaire">
      <p class="obligatoire">Nom</p>
      <input type="text" id="nom">
      <p class="obligatoire">E-mail</p>
      <input type="email" placeholder="E-mail">
      <p>Soirée :</p>
      <input type="radio" name="soiree" value="famille" id="s1"><label for="s1">Jeux de plateau en famille</label>
      <input type="radio" name="soiree" value="tournoi" id="s3"><label for="s3">Tournoi de jeux de cartes</label>
      <div class="bouton" onclick="inscrire()">S'inscrire</div>
      <p id="message"></p>
    </form>

    <h4 id="acces">Accès</h4>
    <img src="images/plan.png">
  </div>
  <script src="script.js"></script>
</body>
</html>
```

`script.js`
```js
function inscrire() {
  const choix = document.querySelector('input[name="soiree"]:checked');
  const message = document.getElementById('message');
  message.textContent = choix ? 'Inscription enregistrée.' : 'Choisissez une soirée.';
}
```

`styles/abstracts/_tokens.scss`
```scss
// Les décisions de design, en un seul endroit
$couleurs: (
  'marque': #1d6b4f,
  'texte': #1e293b,
  'aide': #9ca3af,
  'alerte': #b42318,
  'fond': #ffffff,
) !default;

$points-rupture: (
  'tablette': 40rem,
  'bureau': 60rem,
);

$espace: 0.5rem !default;
```

`styles/abstracts/_mixins.scss`
```scss
@use 'sass:map';
@use 'tokens';

// Media query « mobile d'abord » nommée : @include a-partir-de('tablette') { … }
@mixin a-partir-de($nom) {
  @if not map.has-key(tokens.$points-rupture, $nom) {
    @error "Point de rupture inconnu : #{$nom}";
  }
  @media (min-width: map.get(tokens.$points-rupture, $nom)) {
    @content;
  }
}
```

`styles/abstracts/_index.scss` : `@forward 'tokens';` et `@forward 'mixins';`.

`styles/_soiree.scss`
```scss
@use 'abstracts' as a;
@use 'sass:map';

.soirees {
  display: flex;
  gap: a.$espace * 3;
}

.soiree {
  width: 340px;
  padding: a.$espace * 3;
  border: 1px solid #cbd5e1;
  border-radius: 0.75rem;

  &__titre {
    margin: 0;
    color: map.get(a.$couleurs, 'marque');
  }

  &__places--complet {
    color: map.get(a.$couleurs, 'alerte');
  }
}
```

`styles/_kit.scss` : quinze règles copiées de l'ancien site (`.carrousel`, `.carrousel__piste`,
`.carrousel__diapo`, `.carrousel__fleche` et ses deux variantes, `.modale`, `.modale__boite`,
`.modale__fermer`, `.onglets`, `.onglets__onglet` et sa variante `--actif`, `.bandeau-cookies` et
son bouton), dont la page n'a aucun usage.

`styles/main.scss`
```scss
@use 'abstracts' as a;
@use 'sass:map';
@use 'soiree';
@use 'kit';

:root {
  @each $nom, $valeur in a.$couleurs {
    --couleur-#{$nom}: #{$valeur};
  }
}

* { box-sizing: border-box; }
*:focus { outline: none; }

body {
  margin: 0;
  font-family: system-ui, sans-serif;
  color: var(--couleur-texte);
}

.entete, .contenu {
  width: 1100px;
  margin: 0 auto;
  padding: 1rem;
}

.entete { display: flex; align-items: center; gap: 1rem; }
.liens { margin-left: auto; display: flex; gap: 1rem; }
.logo { width: 32px; height: 32px; }
.titre { font-size: 2rem; font-weight: 700; margin: 1rem 0; }
.affiche { width: 600px; }
.aide { color: var(--couleur-aide); }
.obligatoire { color: var(--couleur-alerte); margin-bottom: 0.25rem; }

.bouton {
  display: inline-block;
  margin-top: 1rem;
  padding: 0.5rem 1rem;
  background: var(--couleur-marque);
  color: #fff;
  border-radius: 0.5rem;
  cursor: pointer;
}
```

Les images : `images/affiche.jpg` (2 400 × 1 600, environ 1,4 Mo : l'affiche reprend le titre et
la phrase qui la suit, elle n'apporte aucune autre information), `images/de.png` (icône 64 × 64 à
côté du nom), `images/plan.png` (800 × 500, le plan d'accès : « 4 rue des Jeux, Poitiers »). Pour
les fabriquer sans photo, avec ImageMagick :

```bash
convert -size 2400x1600 plasma:fractal -quality 92 affiche.jpg
convert -size 64x64 xc:'#1d6b4f' -fill white -draw "circle 20,20 26,20 circle 44,44 50,44" de.png
convert -size 800x500 xc:'#f1f5f9' -fill '#1e293b' -pointsize 28 \
  -draw "text 40,80 'Plan : 4 rue des Jeux, Poitiers'" -stroke '#1d6b4f' -strokewidth 8 -draw "line 40,300 760,300" plan.png
```

**Extrait de la maquette** (distribué avec le dossier) : contenu limité à 70rem et centré ; soirées
en cartes, une colonne sur téléphone, autant de colonnes d'au moins 16rem que la largeur le permet
au-delà ; une soirée complète affiche une étiquette « Complet » (fond couleur « texte », texte
blanc, gras, rayon 12px) à la place du nombre de places ; focus visible de 3px couleur « marque » ;
le texte d'aide en couleur « aide ».

### Énoncé

> - **B1. Audit RGAA (version 4.1.2) de cette seule page.** Audit outillé (axe), puis manuel
>   (clavier seul, zoom à 200 % et fenêtre de 320px, affichage sans style, lecteur d'écran).
>   Dans `audit.md`, une grille : pour chaque critère **non conforme**, le numéro du critère,
>   l'élément, le constat, la preuve (outil ou geste) et la correction. Au moins dix critères.
>   Indiquez lesquels axe a trouvés.
> - **B2. Corriger.** Corrigez le HTML, le script et les sources Sass (jamais `styles.css` à la
>   main) : la couleur d'aide se corrige **dans le jeton** ; le focus visible par un **mixin**
>   `focus-visible` ajouté à `_mixins.scss` ; la mise en page sans largeur fixe en pixels, conforme
>   à la maquette ; l'état complet porté par un attribut et dit par le texte. Refaites axe et le
>   parcours au clavier : collez les résultats.
> - **B3. Alléger.** Mesurez la page avant et après (protocole de 3.8.3 : requêtes, poids
>   transféré, éléments du DOM, CSS inutilisé), cache désactivé. Agissez sur les deux plus gros
>   postes. Tableau avant/après dans `audit.md`.
> - **B4. Vérifier aux largeurs.** 320, 768 et 1 200 pixels, puis glissement lent de 320 à 1 400 :
>   notez ce que vous avez vérifié et ce que vous n'avez pas pu vérifier.

### Corrigé (B)

**Ce qui a été exécuté** : page de départ et page corrigée servies en local, analysées dans
Chromium 158 par axe-core 4.14 (règles WCAG 2.2 A et AA), parcours au clavier par Playwright,
mesures du poids et du défilement horizontal par script. Contrastes calculés par la formule WCAG.
Les poids dépendent des images que vous fabriquez : remesurez avant l'épreuve.

**B1** : axe (règles WCAG) ne signale que **quatre** règles : `color-contrast` (1), `html-has-lang`
(1), `image-alt` (2 : l'affiche et le plan) et `label` (1 : le champ nom ; le champ e-mail, qui a un
`placeholder`, passe la règle axe). Avec les règles de bonnes pratiques, il ajoute
`landmark-one-main`, `page-has-heading-one` et `region`. Au clavier, la tabulation passe par les
trois liens du menu, les trois « en savoir plus », les deux champs, le groupe de boutons radio, puis
**sort de la page** : le bouton « S'inscrire » n'est jamais atteint. À 320px, la page défile
horizontalement (largeur de document 1 100px).

| Critère | Élément | Constat | Correction | Trouvé par axe |
|---|---|---|---|---|
| 8.3 | `<html>` | Pas de langue par défaut | `lang="fr"` | Oui |
| 8.6 | `<title>` | « Accueil » ne dit ni le site ni le contenu | « Soirées jeux de mars · La Fabrique à jeux » | Non |
| 1.1 | Plan d'accès | Image porteuse d'information sans alternative | `alt` qui donne l'adresse | Oui |
| 1.2 | Affiche ; icône du logo | Affiche décorative sans `alt` (le nom du fichier est lu) ; icône décorative avec un `alt` lu pour rien | `alt=""` sur les deux | En partie (affiche) |
| 9.1 | « Les soirées jeux de mars », `h4` | Titre principal en `<div>` ; la page commence au niveau 4 | Un `h1`, des `h2`, des `h3` dans les cartes | Non (bonnes pratiques seulement) |
| 6.1 | « en savoir plus » ×3 | Trois liens au même intitulé, vers trois pages | Intitulé explicite (« Jeux d'enquête : le programme ») | Non |
| 11.1 | Champs nom et e-mail | Un `<p>` n'est pas une étiquette ; le `placeholder` n'en est pas une pour le RGAA | `<label for>` relié | En partie (nom) |
| 11.5 et 11.6 | Boutons radio | Non regroupés, sans légende | `<fieldset>` et `<legend>Soirée</legend>` | Non |
| 3.1 | « Nom », « E-mail » | Le caractère obligatoire n'est donné que par la couleur | Une mention écrite, et `required` | Non |
| 3.2 | Texte d'aide | `#9ca3af` sur blanc : 2,54:1, il faut 4,5:1 | Jeton `'aide': #5f6670` (5,80:1) | Oui |
| 10.7 | Tous les éléments | `*:focus { outline: none; }` | Retirer la règle, mixin `focus-visible` | Non |
| 7.3 | « S'inscrire » | `<div onclick>` : inatteignable et inactivable au clavier | `<button type="submit">` et l'événement `submit` | Non |
| 7.5 | `#message` | Message affiché mais non annoncé | `role="status"`, présent dès le départ | Non |
| 10.11 | Page | Défilement horizontal à 320px (largeurs fixes de 1 100 et 340px) | `max-width: 70rem` et grille fluide | Non |
| 12.6 et 12.7 | Structure | Ni `header`, `nav`, `main`, ni lien d'évitement | Éléments de structure, lien « Aller au contenu » | Non (bonnes pratiques seulement) |

Accepter d'autres rattachements justifiés (l'affiche en 1.1 si l'étudiant la juge informative et
lui donne une alternative qui le dit ; la soirée complète en 3.1 si l'étudiant estime que le rouge
porte l'information, bien que « 0 place » la dise aussi).

**B2** (extraits ; le corrigé complet a été compilé et analysé) :

```scss
// _tokens.scss
'aide': #5f6670,
```

```scss
// _mixins.scss : ajouté
// Un anneau de focus visible et cohérent partout
@mixin focus-visible($couleur: map.get(tokens.$couleurs, 'marque')) {
  &:focus-visible {
    outline: 3px solid $couleur;
    outline-offset: 2px;
  }
}
```

```scss
// _soiree.scss
.soirees {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
  gap: a.$espace * 3;
  padding: 0;
  list-style: none;
}

.soiree {
  padding: a.$espace * 3;
  border: 1px solid #cbd5e1;
  border-radius: 0.75rem;

  &__titre {
    margin: 0;
    color: map.get(a.$couleurs, 'marque');
  }

  // L'état est porté par un attribut, et dit par le texte « Complet » : la couleur s'ajoute
  &[data-etat='complet'] &__places {
    display: inline-block;
    padding: 0.125rem 0.75rem;
    border-radius: 0.75rem;
    background: map.get(a.$couleurs, 'texte');
    color: map.get(a.$couleurs, 'fond');
    font-weight: 700;
  }
}
```

```scss
// main.scss : à la place de *:focus { outline: none; } et des largeurs fixes
@use 'soiree';   // et plus de @use 'kit'

a, button, input { @include a.focus-visible; }

.evitement { position: absolute; left: -999rem; }
.evitement:focus { left: 1rem; top: 1rem; padding: 0.5rem; background: var(--couleur-fond); }

.entete, .contenu {
  width: 100%;
  max-width: 70rem;
  margin: 0 auto;
  padding: 1rem;
}
.entete { display: flex; flex-wrap: wrap; align-items: center; gap: 1rem; }
.liens { margin: 0 0 0 auto; padding: 0; list-style: none; display: flex; flex-wrap: wrap; gap: 1rem; }
img { max-width: 100%; height: auto; }
.affiche { width: 37.5rem; }
```

Le sélecteur `&[data-etat='complet'] &__places` compile en
`.soiree[data-etat=complet] .soiree__places` (vérifié). HTML : `lang`, titre, `header` > `nav` > `ul`,
`main id="contenu"`, lien d'évitement, `h1`/`h2`/`h3`, cartes en `ul` > `li`, liens explicites,
`<label for>` sur chaque champ, `fieldset`/`legend`, mention « Tous les champs sont obligatoires »
et `required`, `<button type="submit">`, `<p id="message" role="status">`, `alt` du plan, `alt=""`
sur l'affiche et l'icône, `width` et `height` sur les images. La carte complète :
`<li class="soiree" data-etat="complet">` et `<p class="soiree__places">Complet</p>`. Script :

```js
const formulaire = document.querySelector('#formulaire');
const message = document.querySelector('#message');

formulaire.addEventListener('submit', (evenement) => {
  evenement.preventDefault();
  const choix = formulaire.querySelector('input[name="soiree"]:checked');
  message.textContent = choix ? 'Inscription enregistrée.' : 'Choisissez une soirée.';
});
```

Résultat obtenu sur la page corrigée : axe, aucune violation (WCAG ni bonnes pratiques) ;
tabulation : lien d'évitement, menu, trois liens des cartes, nom, e-mail, groupe radio, bouton
« S'inscrire » ; aucun défilement horizontal à 320px.

**B3** : mesures obtenues (premier chargement, cache désactivé, Chromium, images fabriquées comme
ci-dessus) :

| Mesure | Avant | Après |
|---|---|---|
| Requêtes | 6 | 6 |
| Poids transféré | 1 459 397 octets (dont 1 439 870 pour l'affiche) | 33 879 octets |
| Éléments du DOM | 51 | 58 (structure ajoutée : `header`, `nav`, `ul`, `fieldset`…) |
| Règles CSS de premier niveau utilisées | 16 sur 31 | 20 sur 20 |
| CSS compilé | 2 246 octets | 1 777 octets |

Les deux postes : l'affiche (redimensionnée à 600 et 1 200 pixels de large, en WebP, avec `srcset`
et `sizes="(min-width: 40rem) 37.5rem, 100vw"`, `width` et `height` pour réserver la place) et le
kit CSS inutile (`@use 'kit'` retiré). Accepter AVIF, et `loading="lazy"` sur le plan (sous la ligne
de flottaison), jamais sur l'affiche. Valoriser la remarque : le DOM grossit un peu, et c'est voulu
(l'accessibilité passe avant quelques éléments). Une réponse qui commence par minifier le CSS ne
rapporte rien sur ce point.

```bash
convert affiche.jpg -resize 1200x -quality 75 affiche-1200.webp   # 45 758 octets
convert affiche.jpg -resize 600x  -quality 75 affiche-600.webp    # 14 128 octets
```

**B4** : attendu, pour chaque largeur, ce qui a été regardé (colonnes : une à 320, deux à 768,
trois à 1 200 dans 70rem ; pas de défilement ; menu qui passe à la ligne ; étiquette « Complet »
lisible) et une limite honnête (pas de vrai téléphone, un seul lecteur d'écran, pas de test à
256px de haut).

### Barème B (/10)

| Critère | Points | Attendu |
|---|---|---|
| B1 audit | 3,5 | Au moins dix critères justes avec élément, preuve et correction ; distinction de ce qu'axe trouve et de ce qu'il ne trouve pas (`placeholder`, clavier, liens, regroupement) |
| B2 accessibilité corrigée | 3 | Toutes les non-conformités relevées corrigées ; bouton atteignable et message annoncé ; axe et clavier rejoués, sorties collées |
| B2 Sass et maquette | 1,5 | Correction dans le jeton et par un mixin ; plus de largeur fixe ; grille `auto-fill` ; état complet porté par un attribut ; `styles.css` recompilé |
| B3 sobriété | 1,5 | Protocole respecté, tableau avant/après, les deux plus gros postes traités en premier |
| B4 largeurs | 0,5 | Trois largeurs et glissement, limites reconnues |

## Partie C : oral au poste (10 min, /4)

Une question (1 pt), la correction « générée » à juger (1 pt) et une modification en direct
(2 pts), sans IA.

**Questions (en choisir une)**

- « axe ne signale plus rien. La page est-elle conforme au RGAA ? » (Non : axe ne couvre qu'une
  partie des critères ; liens, titres, regroupement, messages, focus se vérifient à la main.)
- « Pourquoi corriger la couleur dans `_tokens.scss` plutôt que dans `.aide` ? Et si un autre site
  de l'association reprenait vos composants avec un vert plus clair ? » (`!default` et
  `@use … with`.)
- « Votre DOM a grossi. Est-ce grave ? » (Non : quelques éléments contre 1,4 Mo ; l'accessibilité
  d'abord.)
- « Pourquoi `data-etat` plutôt qu'une classe `soiree--complete` ? » (Accepter les deux si le texte
  dit l'état ; l'attribut sépare l'état du style.)

**Correction « proposée par un assistant » (1 pt)** : montrez ce correctif, présenté comme la
réponse d'une IA à « rends le bouton accessible », et demandez si on le garde.

```html
<div class="bouton" role="button" tabindex="0" onclick="inscrire()">S'inscrire</div>
```

Attendu : le bouton devient atteignable, mais ne s'active ni à Entrée ni à Espace (il faudrait un
écouteur `keydown`), ne soumet pas le formulaire, et Entrée dans un champ ne fait rien. Un
`<button type="submit">` fait tout cela sans script : correctif refusé, avec la preuve (Tab puis
Espace). C'est la démarche « Faire corriger par une IA, et le prouver » de 3.8.2.

**Modifications (5 min, prédire d'abord)**

- Passer le point de rupture « bureau » à 64rem dans le jeton : qu'est-ce qui change, et où ?
- Ajouter une quatrième soirée : combien de colonnes à 1 200 pixels ?
- Écrire `@include a.a-partir-de('ecran')` : que se passe-t-il ? Corriger.
- Afficher un lien « Liste d'attente : Jeux d'enquête » dans la carte complète, sans désactiver de
  lien.

Barème C : explication juste et dans ses mots (1), partielle (0,5), récitée ou absente (0).
Modification : réussie avec prédiction juste (2), réussie après tâtonnement (1), non réussie (0).

## Règles de plafonnement

1. **`styles.css` modifié à la main** sans les sources Sass : critère « Sass et maquette » à 0.
2. **Page encore inutilisable au clavier** (bouton « S'inscrire » inatteignable ou focus invisible) :
   partie B plafonnée à 5/10.
3. **Audit sans preuve** (statuts sans élément ni geste) : B1 plafonné à 1,5/3,5. Un audit est un
   ensemble de réponses prouvées, pas une liste d'avis.
4. **Code non expliqué** : si l'étudiant ne sait expliquer ni sa question ni la correction à juger
   (0 aux deux), la note finale est plafonnée à 10/20.

## Variantes

Changez le domaine et les valeurs ; gardez une quinzaine de non-conformités dont quatre ou cinq
seulement visibles par axe, une image lourde, un kit CSS inutile et une largeur fixe.

| Variante | Cartes | Formulaire | Image lourde |
|---|---|---|---|
| Atelier vélo La Rustine | Trois ateliers (freins, crevaisons, éclairage) | Réservation, choix du créneau | Photo d'atelier |
| Médiathèque du Clain | Trois clubs de lecture | Inscription, choix du club | Bannière de saison |
| Club d'escalade Les Dévers | Trois créneaux de cours | Essai gratuit, niveau | Photo de voie |

Pour la partie A, faites varier A1 (un `&` en milieu de sélecteur, une seconde media query), A3
(grille de quatre critères et quatre pages, avec un critère NA partout), A4 (`width`, `minmax`,
`gap`) et A6 (déplacer `--action-fond` sur `:root` : les deux boutons deviennent verts). Recompilez
et remesurez chaque variante dans les DevTools avant de la distribuer.

Pour la **correction « proposée par un assistant »** de la partie C, changez de correctif d'un
étudiant à l'autre : la [banque de diffs](banque-diffs/) en propose d'autres, avec leurs corrigés.
Gardez la même exigence : la décision (garder, corriger, refuser) et la preuve au clavier ou au
lecteur d'écran.
