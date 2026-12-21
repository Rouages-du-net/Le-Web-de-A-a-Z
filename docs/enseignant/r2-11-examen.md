# R2.11 Intégration (S2) : épreuve, sujet, corrigé, barème

Contenu réservé aux enseignants, non publié (voir [README](README.md)). Ne le recopiez ni dans
une page du livre ni dans une `<TeacherNote>`.

Conforme au PN 2027 (lot 6 : relecture des sujets du S1 et du S2, décembre 2026). Ce fichier ne contenait que
des fragments du PN 2022 (questions « TD4 », grille d'accessibilité dont le total ne tombait pas
juste) ; l'index de la partie 2 demandait à l'enseignant de préparer lui-même la page de
l'examen I10. Le sujet est désormais complet, avec sa page de départ, au format commun.

| | |
|---|---|
| **Ressource** | R2.11 Intégration, PN 2027 (20 h dont 15 de TP) ; AC14.01 « Produire des pages web fluides à partir de maquettes graphiques et de recommandations ergonomiques ». L'épreuve n'évalue pas AC14.02 « Comprendre les bénéfices et limites des IA en termes de génération de code », évalué en SAÉ 2.01 (journal et déclaration d'usage, voir `audit-evaluation-ia.md`). Au PN 2022 : R2.12 |
| **Chapitres évalués** | 2.1.1 CSS Grid · 2.1.2 Animations et transitions · 2.1.3 Responsive design · 2.1.4 Variables CSS · 2.1.5 Positionner et superposer · 2.5.3 Accessibilité WCAG (WCAG et RGAA). Pas 2.1.6 Frameworks CSS (séance I11, après l'épreuve) ni le groupe 2.3 JavaScript événementiel (*choix local*, I6 à I8 : voir les variantes) |
| **Format** | Prédiction sur papier (25 min) ; audit, correction et amélioration d'une page fournie, sur machine, à partir d'une maquette en zones (1 h 05) ; oral au poste (10 min par étudiant, pendant la partie B) |
| **Durée totale** | 1 h 30 de composition (séance I10 du plan, TD de 1 h 30), oral compris dans la partie B |
| **Note** | /20 : A papier /6, B machine /10, C oral /4 |

## Conditions

- **Documents autorisés** : le livre (site, dont les playgrounds), MDN, les DevTools. **IA non
  autorisée pendant l'épreuve.**
- **Pourquoi** : le S2 du livre est au niveau 2 de l'usage de l'IA (« Vérifier en exécutant »). Les
  activités IA de 2.1.2, 2.1.5 et 2.5.3 (« Prouver l'accessibilité d'un code généré ») demandent
  toutes de prouver ce qu'un assistant a produit : prédire le rendu, tester au clavier, mesurer un
  contraste. L'épreuve vérifie que l'étudiant sait faire ces preuves seul. Une page de ce niveau
  est exactement ce qu'un modèle récent corrige sans erreur ; la noter avec l'IA ne mesurerait
  rien.
- **Postes** : Chrome ou Chromium (DevTools : inspecteur Grid, panneau Rendering pour émuler
  `prefers-reduced-motion` et `prefers-color-scheme`, Lighthouse), l'extension axe DevTools ou
  WAVE si l'établissement l'a installée. Aucun réseau nécessaire.
- **Partie A** : sur papier, avant d'allumer les postes. Ramassée avant la partie B.
- **Oral** : pendant la partie B, au poste. En 1 h 05, un examinateur fait passer six étudiants ;
  au-delà, prévoyez un second examinateur, ou l'oral au début de la séance suivante (I11).
- **Rendu** : le dossier `nuits-du-court/` corrigé (`index.html`, `styles.css` ; `menu.js` n'est
  pas modifié) et `audit.md`.

## Partie A : prédire (papier, 25 min, /6)

Chaque réponse est justifiée en une ou deux phrases : une réponse juste sans justification vaut la
moitié des points.

**A1 (1 pt).** Combien de lignes compte la grille ? Où se place chaque élément, et quelle largeur
a l'élément 2 ?

```css
.grille { display: grid; width: 42rem; grid-template-columns: 10rem 1fr 2fr; gap: 1rem; }
.large  { grid-column: 2 / 4; }
```
```html
<div class="grille">
  <div>1</div><div class="large">2</div><div>3</div><div>4</div><div>5</div>
</div>
```

**A2 (1 pt).** Au survol, la carte monte de 6 pixels et son fond s'éclaircit. Quelles étapes du
pipeline de rendu chaque propriété animée oblige-t-elle à refaire, à chaque image ? Réécrivez les
deux règles pour obtenir le même effet sans recalcul de la mise en page.

```css
.carte       { transition: all 0.3s; }
.carte:hover { margin-top: -6px; background: #eff6ff; }
```

**A3 (1 pt).** Le sous-menu est ouvert. Passe-t-il devant ou derrière l'encadré « Bienvenue » ?
Pourquoi ? Proposez une correction.

```css
.entete     { position: relative; z-index: 0; }
.a-sous-menu { position: relative; }
.sous-menu  { position: absolute; top: 100%; left: 0; z-index: 10; }
.encadre    { position: relative; z-index: 1; }
```
```html
<header class="entete">
  <div class="a-sous-menu">
    <button type="button" aria-expanded="true">Collections</button>
    <ul class="sous-menu">…</ul>
  </div>
</header>
<div class="encadre">Bienvenue à la médiathèque</div>
```

**A4 (1 pt).** De quelle couleur sont le fond et le texte des boutons A et B ? Un script exécute
ensuite `document.documentElement.style.setProperty('--accent', 'green')` : quel bouton change ?

```css
:root   { --accent: #1d4ed8; }
.alerte { --accent: #b42318; }
.bouton { background: var(--accent); color: var(--sur-accent, white); }
```
```html
<div class="alerte"><button class="bouton">A</button></div>
<button class="bouton">B</button>
```

**A5 (1 pt).** La page a la balise `viewport` minimale. Pour une fenêtre de 375, 800 et
1280 pixels de large (1rem = 16px), combien de colonnes de cartes, et quelle taille pour le
`h1` ? Que deviendrait l'affichage sur un téléphone si la balise `viewport` manquait ?

```css
.cartes { display: grid; gap: 1rem; }
@media (min-width: 40rem) { .cartes { grid-template-columns: 1fr 1fr; } }
@media (min-width: 64rem) { .cartes { grid-template-columns: repeat(3, 1fr); } }
h1 { font-size: clamp(1.5rem, 1rem + 2vw, 2.5rem); }
```

**A6 (1 pt).**
1. Lighthouse donne 100 en accessibilité à une page. Pouvez-vous écrire « page accessible » dans
   votre rapport ? Citez deux problèmes qu'un outil automatique ne voit pas.
2. Un lien reçoit le focus clavier, mais il est caché sous un en-tête en `position: sticky`. Quel
   critère des WCAG 2.2 est en cause, et quelle propriété CSS corrige le cas d'une ancre de la
   page ?

### Réponses attendues (A)

Les réponses de A1, A3, A4 et A5 ont été vérifiées dans Chrome (positions par
`getBoundingClientRect`, `elementFromPoint`, styles calculés).

| | Réponse | Justification attendue | Chapitre |
|---|---|---|---|
| A1 | 2 lignes. Ligne 1 : 1 dans la colonne 1, 2 sur les colonnes 2 et 3. Ligne 2 : 3, 4, 5. Colonnes de 10rem, 10rem et 20rem ; l'élément 2 mesure 31rem | 42 − 10 − 2 × 1 = 30rem à partager en 3 *fr* ; `2 / 4` va de la ligne de grille 2 à la ligne 4, donc les colonnes 2 et 3 **et** la gouttière entre elles ; les éléments suivants créent une ligne implicite | 2.1.1 « Les fondamentaux », « grid-column: 2 / 4 ≠ colonnes 2 et 4 » (erreur fréquente), quiz de la grille implicite |
| A2 | `margin-top` : Layout, Paint, Composite ; `background` : Paint et Composite. Réécriture : `.carte { transition: transform 0.3s, background-color 0.3s; }` et `.carte:hover { transform: translateY(-6px); background: #eff6ff; }` | `margin` déplace aussi les voisins et oblige à recalculer la mise en page ; `transform` ne touche que le rendu (Composite) ; `transition: all` anime sans le dire tout ce qui change | 2.1.2 « Les propriétés à animer : transform et opacity », « transition: all — le faux ami » |
| A3 | Derrière. Correction : retirer `z-index: 0` de `.entete` (ou lui donner un `z-index` supérieur à celui de l'encadré, 2 par exemple) | `.entete` en `position: relative` avec un `z-index` crée un **contexte d'empilement** de niveau 0 : le `z-index: 10` du sous-menu ne vaut qu'à l'intérieur, et l'encadré, de niveau 1, recouvre l'en-tête et tout son contenu. Le repère du sous-menu est `.a-sous-menu`, le plus proche ancêtre positionné | 2.1.5 « `z-index` et contextes d'empilement », « Un menu déroulant accessible » |
| A4 | A : fond `#b42318`, texte blanc ; B : fond `#1d4ed8`, texte blanc. Après le script, seul B devient vert | La variable est héritée : `.alerte` la redéfinit pour ses descendants. `--sur-accent` n'existe pas, la valeur de repli s'applique. `setProperty` écrit la variable sur `<html>` ; A garde celle de `.alerte`, plus proche | 2.1.4 « La valeur de repli », « Portée et héritage », « Modifier une variable depuis le script » |
| A5 | 375 : 1 colonne, 24px ; 800 : 2 colonnes, 32px ; 1280 : 3 colonnes, 40px. Sans `viewport` : la page est mise en page sur une largeur de bureau puis réduite, texte minuscule, et les media queries prévues pour le mobile ne s'appliquent pas | 375px = 23,4rem, 800px = 50rem, 1280px = 80rem ; `1rem + 2vw` vaut 23,5px (sous le minimum de 24px), 32px, puis 41,6px (plafonné à 40px). Mobile d'abord : la règle sans media query vaut pour le plus petit écran | 2.1.3 « Le préalable : la balise viewport », « Mobile-first : la bonne approche », « clamp() — le responsive sans media queries » |
| A6 | 1. Non : un score de 100 prouve seulement que les tests automatiques n'ont rien trouvé. Exemples : un `alt` qui ne décrit pas l'image, un ordre de tabulation illogique, une modale qui ne se ferme pas avec Échap, un message dynamique jamais annoncé, un libellé ambigu. 2. Critère 2.4.11 (focus non masqué) ; `scroll-padding-top` sur `html` | Tableau « Ce que les outils trouvent / ne trouvent pas » ; les deux critères ajoutés par les WCAG 2.2 | 2.5.3 « Les outils automatiques, et leurs limites », « Les 10 quick wins » |

Barème : 1 pt par question (0,5 réponse, 0,5 justification ; en A6, 0,5 par sous-question).

## Partie B : auditer, corriger, améliorer (machine, 1 h 05, /10)

### Énoncé distribué

> **Les Nuits du court** ont une page de programme écrite à la hâte. Le dossier `nuits-du-court/`
> contient `index.html`, `styles.css` et `menu.js` (le menu « Infos pratiques », qui fonctionne :
> ne le modifiez pas).
>
> 1. **Auditer.** Dans `audit.md`, une ligne par problème : constat, élément en cause, critère
>    WCAG ou règle du livre, correction, gravité (bloquant ou gênant). Testez au clavier, à 320 px
>    de large (mode responsive des DevTools), avec Lighthouse ou axe, et mesurez les contrastes
>    dans le sélecteur de couleur des DevTools.
> 2. **Corriger** la page pour qu'elle suive la maquette ci-dessous, sans changer son contenu ni
>    ses couleurs (sauf pour un contraste insuffisant).
> 3. **Améliorer** : rassemblez les couleurs dans des variables CSS et ajoutez un thème sombre qui
>    suit la préférence du système.
>
> **Maquette (zones)**
>
> ```
> Moins de 48rem                    48rem et plus (contenu limité à 60rem, centré)
> ┌──────────────────┐              ┌───────────────────────────┬────────────┐
> │ titre            │              │ titre                                  │
> ├──────────────────┤              ├───────────────────────────┬────────────┤
> │ programme        │              │ programme                 │ infos      │
> │ (cartes empilées)│              │ (cartes côte à côte,      │ (16rem)    │
> ├──────────────────┤              │  autant que la place      │            │
> │ infos            │              │  le permet)               │            │
> └──────────────────┘              └───────────────────────────┴────────────┘
> ```
>
> **Exigences**
>
> - Aucun défilement horizontal à 320 px ; aucune largeur fixe en pixels pour la mise en page.
> - Grille de page en zones nommées, écrite mobile d'abord.
> - Tout se fait au clavier, le focus est toujours visible et jamais caché par l'en-tête ; le
>   sous-menu fermé est invisible, Échap le ferme.
> - Les animations ne recalculent pas la mise en page et respectent `prefers-reduced-motion`.
> - Contrastes AA (4,5:1 pour le texte courant).
>
> **Preuves** : en fin d'`audit.md`, pour chaque exigence, ce que vous avez vérifié et avec quel
> outil (mode responsive, test du clavier, Lighthouse ou axe, sélecteur de couleur, émulation du
> panneau Rendering), et ce que vous n'avez pas eu le temps de vérifier.

### Matériel distribué

Le dossier `nuits-du-court/`. Le CSS de 2.1 étant écrit en JavaScript dans le livre (TypeScript
commence en 2.2), le script du menu est un `menu.js`.

`index.html`
```html
<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <title>Les Nuits du court : programme</title>
  <link rel="stylesheet" href="styles.css">
  <script src="menu.js" defer></script>
</head>
<body>
  <header class="entete">
    <a class="logo" href="#">Les Nuits du court</a>
    <nav aria-label="Navigation principale">
      <ul class="menu">
        <li><a href="#programme">Programme</a></li>
        <li class="a-sous-menu">
          <button type="button" aria-expanded="false" aria-controls="sous-menu-infos">Infos pratiques</button>
          <ul class="sous-menu" id="sous-menu-infos" hidden>
            <li><a href="#acces">Accès</a></li>
            <li><a href="#tarifs">Tarifs</a></li>
          </ul>
        </li>
      </ul>
    </nav>
    <button type="button" class="recherche">🔍</button>
  </header>

  <main class="page">
    <h1 class="titre">Trois soirs de courts métrages en plein air</h1>

    <section class="programme" id="programme">
      <h2>Programme</h2>
      <div class="cartes">
        <article class="carte">
          <h4>Vendredi : animation</h4>
          <p class="meta">21 h 30 · 6 films · 75 minutes</p>
          <p>Des films d'animation du monde entier, en version originale sous-titrée.</p>
        </article>
        <article class="carte">
          <h4>Samedi : documentaire</h4>
          <p class="meta">21 h 30 · 4 films · 80 minutes</p>
          <p>Quatre regards sur le travail, suivis d'une rencontre avec deux réalisatrices.</p>
          <p><span class="badge">Presque complet</span></p>
        </article>
        <article class="carte">
          <h4>Dimanche : comédie</h4>
          <p class="meta">21 h · 7 films · 70 minutes</p>
          <p>Une soirée pour rire, avec le vote du public pour le prix de clôture.</p>
        </article>
      </div>
    </section>

    <aside class="infos">
      <h2 id="acces">Accès</h2>
      <p>Parc des Tilleuls, entrée par la rue des Écoles. Bus ligne 2, arrêt Mairie.</p>
      <h2 id="tarifs">Tarifs</h2>
      <p>Une soirée : 5 €. Les trois soirées : 12 €. Gratuit pour les moins de 12 ans.</p>
    </aside>
  </main>

  <footer class="pied">
    <p>Les Nuits du court, association loi 1901. Programme sous réserve de météo.</p>
  </footer>
</body>
</html>
```

`styles.css`
```css
body { margin: 0; font-family: system-ui, sans-serif; line-height: 1.5; color: #1f2937; background: #ffffff; }
*:focus { outline: none; }

.entete { position: sticky; top: 0; z-index: 1; display: flex; flex-wrap: wrap; align-items: center;
          justify-content: space-between; gap: 1rem; padding: 0.75rem 1rem; background: #1e3a8a; }
.entete a, .entete button { color: #ffffff; font: inherit; }
.entete button { background: none; border: 0; cursor: pointer; }
.menu { display: flex; gap: 1rem; list-style: none; margin: 0; padding: 0; }
.a-sous-menu { position: relative; }
.sous-menu { position: absolute; top: 100%; left: 0; display: flex; flex-direction: column;
             margin: 0; padding: 0.5rem 1rem; list-style: none; background: #1e3a8a; }

.page { display: grid; grid-template-columns: 300px 300px 300px;
        grid-template-areas: "titre titre titre" "programme programme infos";
        gap: 20px; max-width: 60rem; margin: 0 auto; padding: 1rem; }
.titre { grid-area: titre; }
.programme { grid-area: programme; }
.infos { grid-area: infos; }

.cartes { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1rem; }
.carte { border: 1px solid #1e3a8a; border-radius: 8px; padding: 1rem; transition: all 0.3s; }
.carte:hover { margin-top: -6px; }
.meta { color: #9ca3af; }
.badge { display: inline-block; padding: 0 0.5rem; border-radius: 4px; background: #b42318; color: #ffffff;
         animation: pulse 1s ease-in-out infinite alternate; }
@keyframes pulse { from { transform: scale(1); } to { transform: scale(1.15); } }

.pied { padding: 1rem; background: #1e3a8a; color: #ffffff; }
```

`menu.js`
```js
// Menu « Infos pratiques » : bouton de divulgation (2.1.5). Ce fichier fonctionne : ne le modifiez pas.
const bouton = document.querySelector('.a-sous-menu button');
const sousMenu = document.querySelector('#sous-menu-infos');

function basculer(ouvrir) {
  bouton.setAttribute('aria-expanded', String(ouvrir));
  sousMenu.hidden = !ouvrir;
}

bouton.addEventListener('click', () => basculer(bouton.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !sousMenu.hidden) {
    basculer(false);
    bouton.focus();
  }
});
```

### Les onze défauts de la page de départ

| | Défaut | Critère ou règle | Correction attendue | Chapitre |
|---|---|---|---|---|
| 1 | `<html>` sans `lang` | WCAG 3.1.1 | `lang="fr"` | 2.5.3 « Les 10 quick wins » (1) |
| 2 | Pas de balise `viewport` : sur un téléphone, page de 980 px réduite | Responsive | `<meta name="viewport" content="width=device-width, initial-scale=1">` | 2.1.3 « Le préalable : la balise viewport » |
| 3 | Bouton de recherche sans nom : l'emoji seul n'est pas un libellé fiable (axe ne le signale pas) | WCAG 4.1.2 | `aria-label="Rechercher"` (ou un texte visuellement masqué) | 2.5.3, exercice « Auditer et réparer la page des ateliers » |
| 4 | Titres des cartes en `h4` sous un `h2` | Hiérarchie des titres | `h3` | 2.5.3 « Les 10 quick wins » (3) |
| 5 | `*:focus { outline: none; }` | WCAG 2.4.7 | Supprimer la règle, ou `:focus-visible` avec un contour contrasté | 2.5.3 (exercice, défaut 2) |
| 6 | Sous-menu toujours visible : `display: flex` écrase `hidden` (Échap n'a aucun effet visible) | WCAG 2.1.1, comportement du bouton de divulgation | `.sous-menu[hidden] { display: none; }` | 2.1.5 « Un sous-menu qui ne se ferme plus, ou qui est coupé » (erreur fréquente) |
| 7 | Focus des ancres caché sous l'en-tête collant | WCAG 2.4.11 | `html { scroll-padding-top: … }` | 2.5.3 « Les 10 quick wins » (WCAG 2.2) ; 2.1.5 « `sticky` » |
| 8 | Grille de page en `300px 300px 300px`, cartes en trois colonnes fixes : défilement horizontal | WCAG 1.4.10 (redistribution) ; règle du livre | Zones nommées mobile d'abord ; cartes en `repeat(auto-fit, minmax(12rem, 1fr))` | 2.1.1 « Zones nommées », exercice du projet ; 2.1.3 « Mobile-first » |
| 9 | `.meta` en `#9ca3af` sur blanc : 2,54:1 | WCAG 1.4.3 | `#4b5563` (7,56:1) ou toute couleur ≥ 4,5:1 mesurée | 2.5.3 (exercice, défaut 3) |
| 10 | Survol animé par `margin-top` et `transition: all` | Performance (Layout à chaque image) | `transform: translateY(-6px)`, `transition: transform 0.3s` | 2.1.2 « Les propriétés à animer » |
| 11 | Badge en boucle infinie sans variante réduite | WCAG 2.2.2 ; règle du livre | `@media (prefers-reduced-motion: reduce) { .badge { animation: none; } }` | 2.1.2 « Respecter prefers-reduced-motion » |

### Corrigé (B)

Vérifié dans Chrome (Playwright, axe-core) : page de départ à 320 px en mode mobile, mise en page
sur 980 px faute de `viewport`, sous-menu visible fermé, contour de focus absent, axe signale
`html-has-lang`, `color-contrast` (×3) et `heading-order`. Page corrigée : aucun défilement
horizontal à 320 px (cartes empilées, infos sous le programme), trois cartes côte à côte et infos
à droite à 1280 px, sous-menu masqué au chargement, ouvert par Entrée, fermé par Échap avec le
focus rendu au bouton, aucune violation axe (WCAG 2.2 A et AA, bonnes pratiques) en thème clair
comme en thème sombre.

`index.html` : `lang="fr"`, balise `viewport`, `aria-label="Rechercher"`, `h3` dans les cartes.

`styles.css`
```css
:root {
  --fond: #ffffff;
  --texte: #1f2937;
  --discret: #4b5563;      /* 7,56:1 sur blanc (au lieu de #9ca3af, 2,54:1) */
  --marque: #1e3a8a;       /* en-tête, pied, bordures */
  --sur-marque: #ffffff;
  --alerte: #b42318;
  --focus: #f59e0b;
}
@media (prefers-color-scheme: dark) {
  :root {
    --fond: #0f172a;
    --texte: #e5e7eb;
    --discret: #cbd5e1;
    --marque: #1e3a8a;
    --sur-marque: #ffffff;
  }
  .carte { border-color: #93c5fd; }
}

html { scroll-padding-top: 6rem; }   /* 2.4.11 : la cible d'une ancre ne passe pas sous l'en-tête */
body { margin: 0; font-family: system-ui, sans-serif; line-height: 1.5; color: var(--texte); background: var(--fond); }
:focus-visible { outline: 3px solid var(--focus); outline-offset: 2px; }

.entete { position: sticky; top: 0; z-index: 1; display: flex; flex-wrap: wrap; align-items: center;
          justify-content: space-between; gap: 1rem; padding: 0.75rem 1rem; background: var(--marque); }
.entete a, .entete button { color: var(--sur-marque); font: inherit; }
.entete button { background: none; border: 0; cursor: pointer; }
.menu { display: flex; gap: 1rem; list-style: none; margin: 0; padding: 0; }
.a-sous-menu { position: relative; }
.sous-menu { position: absolute; top: 100%; left: 0; display: flex; flex-direction: column;
             margin: 0; padding: 0.5rem 1rem; list-style: none; background: var(--marque); }
.sous-menu[hidden] { display: none; }

/* Mobile d'abord : une colonne, dans l'ordre de la maquette */
.page { display: grid; grid-template-columns: 1fr;
        grid-template-areas: "titre" "programme" "infos";
        gap: 1.25rem; max-width: 60rem; margin: 0 auto; padding: 1rem; }
@media (min-width: 48rem) {
  .page { grid-template-columns: 1fr 16rem;
          grid-template-areas: "titre titre" "programme infos"; }
}
.titre { grid-area: titre; }
.programme { grid-area: programme; }
.infos { grid-area: infos; }

.cartes { display: grid; grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr)); gap: 1rem; }
.carte { border: 1px solid var(--marque); border-radius: 8px; padding: 1rem; transition: transform 0.3s; }
.carte:hover { transform: translateY(-6px); }
.meta { color: var(--discret); }
.badge { display: inline-block; padding: 0 0.5rem; border-radius: 4px; background: var(--alerte); color: #ffffff;
         animation: pulse 1s ease-in-out infinite alternate; }
@keyframes pulse { from { transform: scale(1); } to { transform: scale(1.15); } }
@media (prefers-reduced-motion: reduce) {
  .badge { animation: none; }
  .carte { transition: none; }
}

.pied { padding: 1rem; background: var(--marque); color: var(--sur-marque); }
```

Variantes acceptées : des points de rupture différents s'ils sont en `rem` et cohérents avec la
maquette ; `grid-template-columns: 1fr` omis (c'est la valeur par défaut d'une grille d'une
colonne) ; un thème sombre par `data-theme` en plus de `prefers-color-scheme` ; la carte animée en
`scale` plutôt qu'en `translate`. Non accepté : `overflow-x: hidden` sur `body` pour masquer le
défilement (le contenu reste coupé) ; `maximum-scale=1` dans la balise `viewport` (empêche le
zoom, WCAG 1.4.4).

### Barème B (/10)

| Critère | Points | Attendu pour le maximum |
|---|---|---|
| Audit | 2,5 | 0,25 par défaut repéré avec son critère ou sa règle et une gravité plausible (dix suffisent pour le maximum) |
| Corrections d'accessibilité | 3 | Défauts 1, 3, 4, 5, 6, 7 et 9 corrigés, contraste mesuré et noté |
| Mise en page selon la maquette | 2,5 | `viewport` ; zones nommées mobile d'abord ; cartes qui passent à la ligne sans media query ; infos à 16rem au-delà de 48rem ; aucun défilement à 320 px ; aucune largeur fixe en px |
| Animations | 1 | `transform` et transition ciblée ; variante `prefers-reduced-motion` testée par émulation |
| Variables et thème sombre | 1 | Couleurs dans `:root`, thème sombre par `prefers-color-scheme` qui garde des contrastes AA |

Une correction sans preuve dans `audit.md` (outil, mesure, test) rapporte la moitié de ses points.

## Partie C : expliquer et modifier en direct (oral au poste, 10 min, /4)

L'enseignant s'assoit au poste, la page de l'étudiant ouverte. Pas d'IA, pas d'aide. **Deux
questions d'explication** et **une modification**, différentes d'un étudiant à l'autre.

**Questions d'explication (1 pt chacune)**

- « Pourquoi Grid plutôt que Flexbox pour la page, et Flexbox pour le menu ? » (Attendu : deux
  dimensions et zones nommées pour la structure de page ; alignement sur un axe pour un
  composant. 2.1.1 « Flexbox ou Grid — quand utiliser quoi ? ».)
- « Montrez-moi vos zones dans l'inspecteur Grid. Que se passe-t-il si une carte a un titre trois
  fois plus long ? » (Prédire, puis essayer.)
- « Pourquoi `transform` plutôt que `margin` pour faire monter la carte ? » (Pipeline de rendu,
  Layout contre Composite.)
- « Pourquoi le sous-menu restait-il visible alors que le script mettait `hidden` ? »
  (`display: flex` l'emporte sur le style par défaut de `hidden`.)
- « Montrez-moi votre thème sombre sans changer le réglage du système. » (Panneau Rendering,
  émulation de `prefers-color-scheme`.)
- « Axe ne signalait pas le bouton de recherche : pourquoi l'avez-vous corrigé quand même ? »
  (L'emoji n'est pas un libellé fiable ; un outil voit qu'un nom existe, pas qu'il est bon.)

**Modification en direct (2 pts, 5 min maximum, l'étudiant prédit avant d'essayer)**

- Ajouter une quatrième carte « Lundi : séance jeune public » : où va-t-elle à 1280 px ?
- À partir de 64rem, placer les infos sous le titre, au-dessus du programme, sans toucher au HTML.
- Faire que l'en-tête ne soit collant qu'à partir de 48rem.
- Donner à la carte du samedi une bordure rouge par une variable, sans dupliquer la règle
  `.carte`.

Barème C : explication juste et dans ses mots (1), partielle (0,5), récitée ou absente (0).
Modification : réussie avec prédiction juste (2), réussie après tâtonnement (1), non réussie (0).

## Règles de plafonnement

1. **Page non utilisable au clavier au rendu** (un bouton ou un lien inatteignable, sous-menu qui
   ne se ferme pas, ou focus invisible partout) : partie B plafonnée à 5/10.
2. **Défilement horizontal à 320 px** au rendu : critère « Mise en page » plafonné à 1/2,5.
3. **Code non expliqué** : 0 aux deux questions d'explication, note finale plafonnée à 10/20.
4. **Partie A** : une réponse juste sans justification rapporte au plus la moitié des points.

## Variantes

Gardez la structure (en-tête collant avec un bouton de divulgation, grille de page en deux zones,
cartes, un contraste, une animation en boucle, onze défauts de même nature) et changez le domaine
et les valeurs :

| Variante | Cartes | Encart | Défauts à permuter |
|---|---|---|---|
| Fête de la science du campus | Trois ateliers (chimie, astronomie, robotique) | Plan et horaires | Contraste sur un fond coloré au lieu du blanc ; `left` animé au lieu de `margin-top` |
| Saison de la salle de concert | Trois concerts | Billetterie | Grille en `%` qui déborde avec le `gap` ; sous-menu coupé par `overflow: hidden` sur l'en-tête au lieu de `display` |
| Bibliothèque universitaire | Trois services (prêt, salles, formation) | Horaires | Lien « En savoir plus » répété ; `z-index` d'un encadré qui passe devant le sous-menu (A3 sur machine) |

**Si l'équipe a pris le JavaScript événementiel** (séances I6 à I8, *choix local*) : ajoutez une
consigne B4 (1 pt, pris sur l'audit, ramené à 1,5) : des boutons de filtre par soir, écrits en
`<span>` dans le départ, à rendre utilisables au clavier (`<button>`, `aria-pressed`) et à brancher
sur un état (2.3.1 « event → state → render »). Ne l'ajoutez pas si 2.3 a été reporté.

Pour la partie A, changez les nombres (A1 : largeur, colonnes, `grid-column` ; A5 : points de
rupture et bornes de `clamp`), l'ordre des `z-index` de A3 et la variable redéfinie de A4.
Recalculez chaque réponse dans les DevTools avant de distribuer.
