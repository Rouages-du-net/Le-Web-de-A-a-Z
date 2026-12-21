# R1.11 Développement web (S1) : épreuve, sujet, corrigé, barème

Contenu réservé aux enseignants, non publié (voir [README](README.md)).

Conforme au PN 2027 (lot 6 : relecture des sujets du S1 et du S2, décembre 2026) : codes, intitulés et
renvois aux chapitres vérifiés, durée calée sur la séance DW11 du plan, partie A et corrigé de B
réexécutés (Node 22, jsdom). Le sujet ne change pas sur le fond.

| | |
|---|---|
| **Ressource** | R1.11 Développement Web, PN 2027 (20 h dont 15 de TP) ; AC14.03 « Générer des vues à partir de données structurées ». La partie B suit la « séparation des vues, données et traitements » de la fiche (séance DW10) : un tableau de données, des fonctions de calcul, une fonction de rendu. L'épreuve n'évalue pas AC14.06, ciblé aussi par la ressource, évalué en SAÉ 1.05. Au PN 2022 : R1.12 |
| **Chapitres évalués** | 1.4.1 Variables et types · 1.4.2 Conditions · 1.4.3 Boucles · 1.4.4 Fonctions · 1.4.5 Algorithmes pas à pas · 1.4.6 Le DOM · 1.4.7 Premiers événements · 1.1.3 DevTools (console, débogueur) |
| **Format** | Prédiction et trace sur papier (30 min), programmation sur machine (1 h 20), oral au poste avec modification en direct (10 min par étudiant, pendant la partie B) |
| **Durée totale** | 1 h 50 de composition (séance DW11 du plan, 2 h), oral compris dans la partie B |
| **Note** | /20 : A papier /6, B machine /10, C oral /4 |

## Conditions

- **Documents autorisés** : le livre, MDN, les DevTools. **IA non autorisée** pendant l'épreuve.
- **Pourquoi** : au S1, le livre demande de comprendre avant de demander (niveau 1 du prologue
  [Apprendre avec l'IA](../../src/content/docs/00-prologue/04-apprendre-avec-ia.mdx)). Ce que
  l'on évalue ici, c'est la lecture et l'écriture de code par l'étudiant : prédire une valeur,
  tracer une boucle, traduire un énoncé en fonction, relier un événement à une mise à jour du DOM.
  Un assistant écrit ces fonctions sans erreur ; il ne dira rien de ce que l'étudiant sait faire.
- **Partie A** sur papier, sans machine, ramassée avant la partie B. Comme le recommandent les
  notes enseignant de 1.4.4 et 1.4.5 : « faire prédire chaque résultat », « la trace compte
  autant que le code ».
- **Oral** : pendant la partie B, au poste. En 1 h 20, un examinateur fait passer huit étudiants ;
  au-delà, prévoyez un second examinateur, ou l'oral au début de la séance suivante.
- **Rendu** : `script.js` (et rien d'autre : le HTML et le CSS sont fournis et ne doivent pas être
  modifiés, sauf indication).

## Partie A : prédire et tracer (papier, 30 min, /6)

Pour chaque question, écrivez ce qu'affiche la console, **puis une phrase d'explication**.

**A1 (1 pt).**
```js
console.log('3' + 2);
console.log('3' * 2);
console.log(Number('3') + 2);
console.log('10' > '9');
console.log(10 > '9');
```

**A2 (1 pt).**
```js
const notes = [12, 15, 9];
let total = 0;
for (let i = 0; i <= notes.length; i++) {
  total += notes[i];
}
console.log(total);
```
Corrigez la boucle, puis réécrivez-la avec `for...of`.

**A3 (1 pt).**
```js
const panier = ['pain', 'lait'];
const copie = panier;
copie.push('œufs');
console.log(panier.length);

let compteur = 0;
function incrementer() {
  let compteur = 10;
  compteur++;
  return compteur;
}
console.log(incrementer(), compteur);
```

**A4 (1,5 pt).**
```js
function tarif(age, etudiant = false) {
  if (age < 12) return 5;
  if (etudiant || age >= 65) return 7;
  return 10;
}
console.log(tarif(12));
console.log(tarif(30, true));
console.log(tarif(65));
console.log(tarif('8'));
console.log(tarif(20, 'non'));
```
Le dernier appel donne-t-il le résultat voulu par la personne qui l'a écrit ? Que faudrait-il
changer, dans l'appel ou dans la fonction ?

**A5 (1,5 pt).**
```js
function plusHaute(temperatures) {
  let max = 0;
  for (const t of temperatures) {
    if (t > max) max = t;
  }
  return max;
}
```
1. Tracez l'appel `plusHaute([3, 8, 5])` dans un tableau (une ligne par tour : `t`, `t > max`,
   `max`).
2. Donnez un appel pour lequel la fonction renvoie un résultat faux, et le résultat qu'elle
   renvoie.
3. Corrigez-la. Que doit-elle renvoyer pour un tableau vide ? Choisissez et justifiez.

### Réponses attendues (A)

Toutes les sorties ont été obtenues en exécutant le code (Node 22 ; réexécuté en décembre 2026).

| | Sortie | Explication attendue | Chapitre |
|---|---|---|---|
| A1 | `32`, `6`, `5`, `false`, `true` | `+` avec une chaîne concatène ; `*` convertit en nombre ; deux chaînes se comparent caractère par caractère (`'1'` < `'9'`) ; une chaîne et un nombre : la chaîne est convertie | 1.4.1 « Quand le + colle au lieu d'additionner » ; 1.4.2 « Les opérateurs de comparaison » |
| A2 | `NaN` | `i <= notes.length` fait un tour de trop : `notes[3]` vaut `undefined`, et `36 + undefined` donne `NaN`. Correction : `<`, ou `for (const note of notes) total += note;` | 1.4.3 « Le décalage d'une case » |
| A3 | `3`, puis `11 0` | `copie` et `panier` désignent le même tableau ; `const` protège l'étiquette, pas le contenu. Le `compteur` de la fonction est une autre variable (portée de la fonction) : le `compteur` extérieur reste 0 | 1.4.1 « const protège l'étiquette » ; 1.4.4 « Portée » |
| A4 | `10`, `7`, `7`, `5`, `7` | 12 n'est pas < 12 (limite) ; `'8' < 12` convertit la chaîne : 5. `'non'` est une chaîne non vide, donc « vraie » : 7, alors que l'auteur voulait 10. Correction : passer `false`, ou tester `etudiant === true` dans la fonction | 1.4.2 « Les opérateurs logiques », « Clauses de garde » ; 1.4.4 « Valeurs par défaut » |
| A5 | Trace : `3` vrai `3` ; `8` vrai `8` ; `5` faux `8` → `8`. Appel faux : `plusHaute([-4, -2, -9])` renvoie `0` | L'initialisation à 0 suppose des valeurs positives. Correction : `let max = temperatures[0]` (ou `-Infinity`) et un choix explicite pour `[]` : renvoyer `null` (« pas de valeur ») ou `undefined`, à condition de le dire. `0` pour un tableau vide est un mauvais choix, car c'est une température possible | 1.4.5 « Problème 1 », « Tester les cas limites » |

Barème : A1 à A3, 0,5 pour la sortie, 0,5 pour l'explication ; A4 : 0,5 pour les cinq sorties
justes, 1 pour l'analyse du dernier appel ; A5 : 0,5 trace, 0,5 cas faux, 0,5 correction et choix
pour le tableau vide.

## Partie B : programmer (machine, 1 h 20, /10)

### Matériel distribué

Trois fichiers dans un dossier `cine-club/`. L'étudiant ne modifie que `script.js`.

`index.html`
```html
<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Billetterie du ciné-club</title>
  <link rel="stylesheet" href="styles.css">
  <script src="script.js" defer></script>
</head>
<body>
  <main>
    <h1>Ciné-club des Minimes : séances de la semaine</h1>

    <p>Places restantes cette semaine : <strong id="total-places">?</strong></p>
    <p>Séance la moins chère : <strong id="moins-chere">?</strong></p>

    <button type="button" id="bouton-complets" aria-pressed="false">Masquer les séances complètes</button>
    <ul id="liste"></ul>

    <h2>Réserver</h2>
    <form id="reservation">
      <p>
        <label for="seance">Séance</label>
        <select id="seance" name="seance">
          <option value="0">Le Voyage de Chihiro</option>
          <option value="1">Les Glaneurs et la Glaneuse</option>
          <option value="2">Paterson</option>
          <option value="3">La Haine</option>
        </select>
      </p>
      <p>
        <label for="nombre">Nombre de places</label>
        <input id="nombre" name="nombre" type="number" value="1">
      </p>
      <button type="submit">Réserver</button>
    </form>
    <p id="message" role="status"></p>
  </main>
</body>
</html>
```

`styles.css`
```css
body { font-family: system-ui, sans-serif; line-height: 1.5; max-width: 40rem; margin: 0 auto; padding: 1rem; }
.complet { color: #6b7280; text-decoration: line-through; }
.masquer-complets .complet { display: none; }
.erreur { color: #b91c1c; }
```

`script.js` (départ)
```js
// Données de la semaine : ne modifiez pas leur forme.
const seances = [
  { titre: 'Le Voyage de Chihiro', jour: 'mardi', heure: '18 h 30', places: 12, prix: 5 },
  { titre: 'Les Glaneurs et la Glaneuse', jour: 'mercredi', heure: '20 h', places: 0, prix: 4 },
  { titre: 'Paterson', jour: 'jeudi', heure: '20 h 30', places: 3, prix: 6 },
  { titre: 'La Haine', jour: 'samedi', heure: '17 h', places: 25, prix: 4 },
];

// B1. Renvoie le nombre total de places restantes.
function totalPlaces(liste) {
  // à écrire
}

// B2. Renvoie la séance la moins chère qui a encore des places, ou null s'il n'y en a aucune.
function moinsChere(liste) {
  // à écrire
}

// B3. Affiche les séances dans <ul id="liste">.
function afficherSeances(liste) {
  // à écrire
}

// B4 et B5 : à écrire ci-dessous.
```

### Énoncé

> 1. **B1.** Écrivez `totalPlaces(liste)`. Écrivez sous la fonction deux `console.assert` : un
>    avec les données, un avec un cas limite.
> 2. **B2.** Écrivez `moinsChere(liste)`. Avant de coder, écrivez en commentaire le pseudo-code
>    (méthode de 1.4.5) et la réponse attendue pour les données fournies. En cas d'égalité de
>    prix, gardez la première séance rencontrée. Deux `console.assert` au moins, dont un cas
>    limite.
> 3. **B3.** Écrivez `afficherSeances(liste)` : un `<li>` par séance, au format
>    `Paterson — jeudi à 20 h 30 — 3 places`, ou `… — complet` si `places` vaut 0 ; un `<li>`
>    complet porte la classe `complet`. La fonction met aussi à jour `#total-places` et
>    `#moins-chere` (format `La Haine (4 €)`, ou `aucune`). Appelez-la au chargement.
> 4. **B4.** À l'envoi du formulaire : la page ne se recharge pas ; si le nombre de places
>    demandé n'est pas un entier de 1 à 6, ou dépasse les places restantes, `#message` l'explique
>    (et prend la classe `erreur`) et rien ne change ; sinon, les places sont décomptées, la
>    liste et les totaux sont mis à jour, et `#message` confirme la réservation.
> 5. **B5.** Le bouton `#bouton-complets` masque ou réaffiche les séances complètes à chaque clic,
>    **sans modifier le style en JavaScript**, et son attribut `aria-pressed` reflète l'état.
>
> Contraintes : pas d'`innerHTML` ; pas de `style.` en JavaScript ; des noms de variables qui
> disent ce qu'elles contiennent.

### Corrigé (B)

Exécuté dans jsdom (réexécuté en décembre 2026) : les cinq assertions passent ; l'affichage initial donne 40 places et
« La Haine (4 €) » ; réserver 4 places pour Paterson est refusé (« Il ne reste que 3 places ») ;
3 places sont acceptées et Paterson passe en `complet` (37 places) ; `0`, `2.5` et un champ vide
sont refusés ; le bouton bascule la classe et `aria-pressed`.

```js
// B1
function totalPlaces(liste) {
  let total = 0;
  for (const seance of liste) {
    total += seance.places;
  }
  return total;
}

// B2 — pour chaque séance : si elle est complète, passer ; si aucune n'est retenue
// ou si elle est moins chère que la retenue, la retenir. Attendu : La Haine (4 €),
// car les Glaneurs (4 €) sont complets.
function moinsChere(liste) {
  let meilleure = null;
  for (const seance of liste) {
    if (seance.places === 0) continue;
    if (meilleure === null || seance.prix < meilleure.prix) {
      meilleure = seance;
    }
  }
  return meilleure;
}

// B3
function afficherSeances(liste) {
  const ul = document.querySelector('#liste');
  ul.textContent = '';
  for (const seance of liste) {
    const li = document.createElement('li');
    const texte = seance.places === 0 ? 'complet' : `${seance.places} places`;
    li.textContent = `${seance.titre} — ${seance.jour} à ${seance.heure} — ${texte}`;
    if (seance.places === 0) li.classList.add('complet');
    ul.append(li);
  }
  document.querySelector('#total-places').textContent = totalPlaces(liste);
  const moins = moinsChere(liste);
  document.querySelector('#moins-chere').textContent =
    moins === null ? 'aucune' : `${moins.titre} (${moins.prix} €)`;
}

// B4
const formulaire = document.querySelector('#reservation');
const message = document.querySelector('#message');

formulaire.addEventListener('submit', (event) => {
  event.preventDefault();
  const seance = seances[Number(document.querySelector('#seance').value)];
  const nombre = Number(document.querySelector('#nombre').value);

  message.classList.remove('erreur');
  if (!Number.isInteger(nombre) || nombre < 1 || nombre > 6) {
    message.textContent = 'Indiquez un nombre de places entre 1 et 6.';
    message.classList.add('erreur');
    return;
  }
  if (nombre > seance.places) {
    message.textContent = `Il ne reste que ${seance.places} places pour ${seance.titre}.`;
    message.classList.add('erreur');
    return;
  }
  seance.places -= nombre;
  message.textContent = `${nombre} place(s) réservée(s) pour ${seance.titre}.`;
  afficherSeances(seances);
});

// B5
const boutonComplets = document.querySelector('#bouton-complets');
boutonComplets.addEventListener('click', () => {
  const masque = document.querySelector('#liste').classList.toggle('masquer-complets');
  boutonComplets.setAttribute('aria-pressed', String(masque));
});

console.assert(totalPlaces(seances) === 40, 'total');
console.assert(totalPlaces([]) === 0, 'total vide');
console.assert(moinsChere(seances).titre === 'La Haine', 'égalité de prix, la complète est ignorée');
console.assert(moinsChere([]) === null, 'liste vide');
console.assert(moinsChere([{ titre: 'X', places: 0, prix: 1 }]) === null, 'toutes complètes');

afficherSeances(seances);
```

Variantes acceptées : `reduce` ou `filter` (vus au S2, mais pas interdits) ; `while` ;
`innerHTML = ''` pour **vider** la liste (toléré, ce n'est pas une injection) ; un test
`!(nombre >= 1 && nombre <= 6)`. Non accepté : `nombre` laissé en chaîne (`'10' > '6'` vaut
`false`, la garde laisse passer 10 places) ; `parseInt` sans traiter `2.5` (accepte 2 places
pour une saisie de 2,5 : à signaler à l'oral, pas éliminatoire).

### Barème B (/10)

| Critère | Points | Attendu |
|---|---|---|
| B1 total et ses tests | 1,5 | Boucle juste ; deux `console.assert` dont un cas limite (`[]`) |
| B2 moins chère | 2 | Pseudo-code écrit avant ; complètes ignorées ; `null` si aucune ; égalité tranchée ; tests |
| B3 affichage | 2,5 | `createElement`, `textContent`, `classList.add`, liste vidée avant d'être remplie (sinon doublons au 2e rendu), totaux mis à jour |
| B4 formulaire | 2,5 | `submit` sur le `form` et `preventDefault` ; `Number()` ; clauses de garde ; message ; nouveau rendu après réservation |
| B5 bouton | 1 | `classList.toggle` sur un parent, `aria-pressed` mis à jour, aucun `style.` |
| Lisibilité | 0,5 | Noms explicites, pas de code mort, commentaires du « pourquoi » (P01, P04) |

## Partie C : expliquer et modifier (oral au poste, 10 min, /4)

Au poste, le code de l'étudiant ouvert, sans IA. Deux questions et une modification, différentes
d'un étudiant à l'autre.

**Questions (1 pt chacune)**

- « Posez un point d'arrêt dans votre fonction `moinsChere` et montrez-moi la valeur de
  `meilleure` au troisième tour. » (1.4.5 « debugger et les DevTools ».)
- « Pourquoi `textContent` et pas `innerHTML` pour le titre du film ? Que se passerait-il si un
  titre valait `<img src=x onerror=alert(1)>` ? »
- « Que se passe-t-il si vous retirez `event.preventDefault()` ? Prédisez, puis essayez. »
- « Où sont, dans votre script, les données, les traitements et la vue ? Si l'on ajoute une
  séance, que faut-il modifier ? » (Attendu : seulement le tableau `seances` et l'option du
  `select` ; les fonctions ne changent pas. Séance DW10.)
- « Pourquoi le masquage passe-t-il par une classe sur le `ul` plutôt que par une boucle qui
  change le style de chaque `li` ? »
- « Votre script est chargé avec `defer`. Que se passerait-il sans, avec la balise dans le
  `head` ? » (1.4.6 « Charger le script au bon moment ».)

**Modification en direct (2 pts, 5 min, prédire avant d'exécuter)**

- Afficher aussi la recette potentielle de la semaine (places restantes × prix).
- Limiter la réservation à 6 places **par séance et par personne sur toute la session** : il faut
  un état en plus ; lequel ?
- Trier l'affichage par prix croissant sans modifier l'ordre du tableau `seances` (les options du
  `select` reposent sur cet ordre).
- Ajouter le texte « dernières places » quand il en reste 3 ou moins.

Barème C : comme pour R1.10 (explication juste dans ses mots 1, partielle 0,5 ; modification
réussie avec prédiction 2, après tâtonnement 1).

## Règles de plafonnement

1. **Code non expliqué** : 0 aux deux questions de C sur le code de l'étudiant, note finale
   plafonnée à 10/20.
2. **Page qui ne s'affiche pas** (erreur bloquante dans la console au chargement) : B plafonnée à
   4/10. L'étudiant devait la voir : la console est un outil du chapitre 1.1.3.
3. **`innerHTML` avec les données** (titre de film injecté) : B3 plafonné à 1/2,5.
4. **Partie A** : une sortie juste sans explication rapporte au plus la moitié des points.

## Variantes

Gardez la structure (un tableau d'objets, un total, une recherche du « meilleur » avec un filtre
et un cas `null`, un rendu de liste, un formulaire gardé, un bouton bascule) et changez le domaine
et les valeurs :

| Variante | Données | B2 | B4 |
|---|---|---|---|
| Covoiturage vers l'IUT | Trajets `{ depart, heure, places, prix }` | Le trajet le moins cher avec des places | Réserver 1 à 4 places |
| Bibliothèque d'outils partagés | Outils `{ nom, categorie, disponibles, caution }` | L'outil disponible à la plus faible caution | Emprunter 1 à 2 exemplaires |
| Inscriptions aux ateliers d'un festival | Ateliers `{ titre, jour, heure, places, duree }` | L'atelier le plus court avec des places | S'inscrire à 1 à 3 |

En partie A, changez les valeurs (`'5' + 1`, `'20' > '3'`), la borne de la boucle (`<=` sur une
autre longueur), les âges de `tarif` (limites 12 et 65 remplacées par 18 et 60), et remplacez
`plusHaute` par `moinsCher` initialisé à `0` (même erreur, symétrique : tout prix positif est
« plus cher » que 0). Exécutez chaque variante avant de la distribuer.
