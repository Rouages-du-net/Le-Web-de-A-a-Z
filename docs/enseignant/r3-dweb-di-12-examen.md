# R3.DWeb-DI.12 Développement front et événementiel (S3 ; R3.12 au PN 2022) : épreuve, sujet, corrigé, barème

Contenu réservé aux enseignants, non publié (voir [README](README.md)).

> **Passage au PN 2027 (lot 2) :** ce fichier s'appelait `r3-12-examen.md`. Le sujet a été écrit pour
> le R3.12 du PN 2022 (35 h) ; R3.DWeb-DI.12 en a 20. Il évalue des chapitres sortis du plan de
> séances (3.2.3 routage, 3.2.4 état global, 3.4.1 et 3.4.3, 3.6.1) : retirez les questions qui en
> dépendent (A3 en partie, A5, A6, questions d'oral sur 3.4.1 et 3.4.3) ou traitez ces chapitres
> avant l'épreuve. Il n'évalue ni Sass (passé en R3.11) ni les médias (3.2.6) ni les patterns de
> comportement (3.5.4), désormais dans le plan.

| | |
|---|---|
| **Ressource** | R3.DWeb-DI.12 Développement front et événementiel (PN 2027 : AC24.04, AC24.05) |
| **Chapitres évalués** | 3.1.1 à 3.1.3 Penser en composants · 3.2.1 à 3.2.4 Du vanilla aux frameworks · 3.4.1 à 3.4.3 Structures de données, complexité, mémoïsation · 3.6.1 Des données aux indicateurs · 3.6.2 Graphiques interactifs |
| **Format** | Prédiction sur papier (35 min) ; développement sur machine dans un projet fourni (1 h 50) ; oral au poste (15 min) |
| **Durée totale** | 2 h 25 de composition, plus 15 min d'oral |
| **Note** | /20 : A papier /6, B machine /10, C oral /4 |

## Conditions

- **Documents autorisés** : le livre (dont les playgrounds), MDN, la documentation du framework.
  **IA non autorisée pendant l'épreuve**, autocomplétion par IA comprise.
- **Pourquoi** : le S3 est au niveau 3 de l'usage de l'IA dans le livre (« Spécifier et vérifier
  ») ; les activités de 3.6 font justement « Vérifier du code généré » et « Prouver qu'un graphique
  généré est juste ». Pour vérifier, il faut savoir faire : nettoyer des données sans transformer
  un manque en zéro, choisir une structure, dériver un état, rendre un graphique accessible.
  L'épreuve évalue ces gestes, et la capacité à les expliquer.
- **Framework** : le corrigé de B3-B4 est en React (TSX), la branche la plus développée du livre.
  Un IUT qui enseigne Vue ou Svelte garde l'énoncé (il décrit un comportement, pas une syntaxe) et
  adapte le corrigé ; la partie A1, propre à React, est alors remplacée (voir « Variantes »).
- **Postes** : projet Vite + React + TypeScript fourni **avec `node_modules`** (créé par
  `npm create vite@latest -- --template react-ts`, puis les fichiers ci-dessous). Vérifier
  `npm run dev` et `npx tsc -b` avant l'épreuve.
- **Rendu** : le dossier `src/` et le fichier `preuves.md`.

## Partie A : prédire (papier, 35 min, /6)

**A1 (1 pt).** On clique **une fois** sur « +2 », puis **une fois** sur « +2 vraiment », puis
encore **une fois** sur « +2 ». Qu'affiche la console, et quel texte affiche le paragraphe après
chaque clic ?

```tsx
function Compteur() {
  const [entrees, setEntrees] = useState(10);
  function deuxEntrees() {
    setEntrees(entrees + 1);
    setEntrees(entrees + 1);
    console.log('log', entrees);
  }
  function deuxEntreesVraiment() {
    setEntrees((n) => n + 1);
    setEntrees((n) => n + 1);
  }
  return (
    <>
      <p>{entrees} entrées</p>
      <button onClick={deuxEntrees}>+2</button>
      <button onClick={deuxEntreesVraiment}>+2 vraiment</button>
    </>
  );
}
```

**A2 (1 pt).** Qu'est-ce qui ne va pas dans ce composant ? Réécrivez les lignes concernées.

```tsx
function ListePiscines({ piscines }: { piscines: Piscine[] }) {
  const [recherche, setRecherche] = useState('');
  const [visibles, setVisibles] = useState(piscines);
  useEffect(() => {
    setVisibles(piscines.filter((p) => p.nom.toLowerCase().includes(recherche.toLowerCase())));
  }, [piscines, recherche]);
  // … rendu de `visibles` et d'un champ contrôlé par `recherche`
}
```

**A3 (1 pt).** `releves` contient R relevés (une piscine, un mois, un nombre d'entrées) et
`piscines` la liste des P piscines.

```ts
function totalParPiscine(releves: Releve[], piscines: string[]) {
  return piscines.map((p) => ({
    piscine: p,
    total: releves.filter((r) => r.piscine === p).reduce((s, r) => s + (r.entrees ?? 0), 0),
  }));
}
```

1. Combien de comparaisons `r.piscine === p` pour 3 piscines et 18 relevés ? Pour 40 piscines et
   5 ans de relevés mensuels ?
2. Proposez une version en un seul parcours. Quelle structure, et quelle complexité ?
3. Ce code a un second défaut, sans rapport avec la complexité : lequel ?

**A4 (1 pt).** Avec la fonction `echelleLineaire` du chapitre 3.6.2 :

```ts
const y = echelleLineaire([0, 2000], [300, 20]);
```

Que valent `y(0)`, `y(500)`, `y(2000)` ? Quels attributs `y` et `height` aura le `<rect>` d'une
barre de valeur 500 ? Pourquoi l'étendue est-elle « à l'envers » ?

**A5 (1 pt).** Qu'affiche chaque ligne ?

```ts
console.log(Number(''));
console.log(Number('1 234,5'));
console.log(parseFloat('12,5'));
console.log(parseInt('2 410'));
```

Lequel de ces résultats est le plus dangereux dans un tableau de bord, et pourquoi ?

**A6 (1 pt).** Une application monopage utilise l'API History : un clic sur « Saint-Éloi » appelle
`history.pushState({}, '', '/piscines/saint-eloi')` puis affiche la fiche. Le site est déployé
comme un dossier statique.

1. L'événement `popstate` est-il déclenché par cet appel ?
2. L'utilisatrice recharge la page sur `/piscines/saint-eloi`. Que se passe-t-il, et que faut-il
   configurer côté serveur ?
3. Qu'entend un utilisateur de lecteur d'écran après le clic, si l'application ne fait rien de
   plus ?

### Réponses attendues (A)

Sorties de A1 vérifiées en rendant le composant avec React 19 (jsdom) ; A3 à A5 exécutées.

| | Réponse | Chapitre |
|---|---|---|
| A1 | Clic 1 : `log 10`, « 11 entrées ». Clic 2 : « 13 entrées ». Clic 3 : `log 13`, « 14 entrées ». La valeur d'état est une photo du rendu ; seule la mise à jour fonctionnelle part de la valeur la plus récente | 3.1.2 « L'état est une photo, pas une variable » |
| A2 | `visibles` est un **état dérivé stocké** : copie calculable, rendu double, une image périmée au premier rendu. `const visibles = piscines.filter(…)` dans le corps du composant (ou `useMemo` si une mesure montre un coût), et suppression de l'effet | 3.1.2 « Dériver plutôt que dupliquer », « Vous n'avez peut-être pas besoin d'un effet » |
| A3 | 1. P × R : 3 × 18 = **54** ; 40 × 60 × 40 = 40 × 2 400 = **96 000**. 2. Une `Map<string, number>` remplie en un parcours : R opérations, O(R) (plus P pour la lecture), au lieu de O(P × R). 3. `r.entrees ?? 0` compte un **mois manquant comme zéro** : le total paraît exact alors qu'il manque une donnée | 3.4.2 « Les boucles imbriquées cachées » ; 3.4.1 « Indexer par id : Map » ; 3.6.1 « Remplacer une valeur manquante par zéro » |
| A4 | `300`, `230`, `20`. `y="230"`, `height="70"` (`y(0) − y(500)`). L'axe vertical du SVG est dirigé vers le bas : 0 doit être en bas de la zone | 3.6.2 « Les échelles » |
| A5 | `0`, `NaN`, `12`, `2`. Le plus dangereux : `Number('') === 0` (une cellule vide devient une vraie mesure) ; `parseFloat` et `parseInt` aussi, car ils renvoient un nombre faux sans erreur | 3.6.1 « Nettoyer : nombres, dates, valeurs manquantes » |
| A6 | 1. Non : `popstate` vient des boutons précédent et suivant. 2. Le serveur cherche un fichier `/piscines/saint-eloi` : 404 ; il faut renvoyer `index.html` pour toute route de l'application (*fallback*). 3. Rien : le changement de contenu n'est pas annoncé ; déplacer le focus sur le nouveau titre et mettre à jour `document.title` | 3.2.3 « L'API History », « Recharger la page », « Annoncer le changement de page » |

Barème : 1 point par question ; A3 : 0,25, 0,5, 0,25 ; A6 : un tiers par sous-question.

## Partie B : développer (machine, 1 h 50, /10)

### Matériel distribué

Le service des sports d'une ville publie la fréquentation mensuelle de ses trois piscines. Le
projet contient les fichiers suivants (en plus de ceux du gabarit Vite).

`src/frequentation.csv.ts` (export brut, à ne pas corriger à la main)
```ts
export const CSV = `mois;piscine;entrees
2026-01;Bellevue;1 820
2026-01;Les Couronneries;2 410
2026-01;Saint-Éloi;980
2026-02;Bellevue;1 640
2026-02;Les Couronneries;2 205
2026-02;Saint-Éloi;n.d.
2026-03;Bellevue;1 905
2026-03;Les Couronneries;2 650
2026-03;Saint-Éloi;1 120
2026-04;Bellevue;
2026-04;Les Couronneries;3 010
2026-04;Saint-Éloi;1 340
2026-05;Bellevue;2 480
2026-05;Les Couronneries;3 395
2026-05;Saint-Éloi;1 515
2026-06;Bellevue;3 120
2026-06;Les Couronneries; 4 020
2026-06;Saint-Éloi;1 890`;
```

`src/echelle.ts` (repris du chapitre 3.6.2)
```ts
export function echelleLineaire(domaine: [number, number], etendue: [number, number]) {
  const [d0, d1] = domaine;
  const [r0, r1] = etendue;
  return (v: number): number => r0 + ((v - d0) / (d1 - d0)) * (r1 - r0);
}
```

`src/donnees.ts` (départ)
```ts
export interface Releve {
  mois: string;           // "2026-01"
  piscine: string;
  entrees: number | null; // null : valeur absente ou illisible
}

export interface Anomalie {
  ligne: number;          // numéro de ligne dans le fichier (en-têtes = 1)
  valeur: string;
  decision: string;
}

export function lireNombreFr(texte: string): number | null {
  const compact = texte.replace(/\s/g, '').replace(',', '.');
  if (compact === '') return null;
  const n = Number(compact);
  return Number.isFinite(n) ? n : null;
}

// B1. Transforme le CSV en relevés typés, et liste les anomalies.
export function nettoyer(csv: string): { releves: Releve[]; anomalies: Anomalie[] } {
  // à écrire
}
```

`src/indicateurs.ts` (départ)
```ts
import type { Releve } from './donnees.ts';

export interface Bilan {
  piscine: string;
  total: number;          // somme des mois connus
  moisConnus: number;
  moyenne: number | null; // moyenne des mois connus
}

// B2.a Un bilan par piscine, dans l'ordre de première apparition. Un seul parcours des relevés.
export function bilanParPiscine(releves: Releve[]): Bilan[] {
  // à écrire
}

// B2.b Évolution en % entre deux mois pour une piscine, arrondie à l'unité ; null si une valeur manque.
export function evolution(releves: Releve[], piscine: string, debut: string, fin: string): number | null {
  // à écrire
}
```

`src/Graphique.tsx` (départ)
```tsx
export interface Point {
  etiquette: string;     // "janv."
  valeur: number | null;
}

interface Props {
  titre: string;
  description: string;
  unite: string;
  points: Point[];
}

// B3. Diagramme en barres SVG accessible.
export function Graphique({ titre, description, unite, points }: Props) {
  // à écrire
}
```

`src/App.tsx`
```tsx
import { nettoyer } from './donnees.ts';
import { CSV } from './frequentation.csv.ts';
import { TableauDeBord } from './TableauDeBord.tsx';

const { releves } = nettoyer(CSV);

export default function App() {
  return <main><h1>Piscines municipales : premier semestre 2026</h1><TableauDeBord releves={releves} /></main>;
}
```

### Énoncé

> - **B1.** Écrivez `nettoyer`. Une valeur absente ou illisible donne `entrees: null` **et** une
>   anomalie (numéro de ligne du fichier, valeur lue, décision prise). Elle ne devient jamais 0.
> - **B2.** Écrivez `bilanParPiscine` (une `Map`, un seul parcours) et `evolution`. Avant de
>   coder, écrivez dans `preuves.md` les bilans et les évolutions janvier → juin que vous attendez,
>   calculés à la main pour **une** piscine.
> - **B3.** Écrivez `Graphique` : un `<svg>` avec `viewBox` qui s'adapte à la largeur de son
>   conteneur ; une barre par mois ; un mois sans valeur est **visible comme tel** (pas une barre
>   nulle) ; titre et description accessibles ; chaque barre atteignable au clavier, avec un nom
>   complet (« mars : 1 905 entrées ») ; les étiquettes d'axe, redondantes, cachées aux lecteurs
>   d'écran.
> - **B4.** Écrivez `src/TableauDeBord.tsx` : une liste déroulante **étiquetée** choisit la
>   piscine ; le graphique et un tableau de données (dans un `<details>`) montrent ses six mois ;
>   la description du graphique dit le mois le plus fréquenté et le nombre de mois manquants. Une
>   seule variable d'état. Aucun `useEffect`.
> - **B5 (preuves).** Dans `preuves.md` : vos valeurs attendues (B2) et obtenues ; trois
>   vérifications d'accessibilité faites (outil ou geste, résultat) ; une phrase qui dit ce que
>   vos vérifications ne couvrent pas.

### Corrigé (B)

Vérifié : `tsc` sans erreur (React 19, `strict`) ; fonctions exécutées sur le CSV ; composant rendu
dans jsdom avec React 19, puis changement de piscine simulé.

```ts
// B1 — src/donnees.ts
export function nettoyer(csv: string): { releves: Releve[]; anomalies: Anomalie[] } {
  const lignes = csv.replace(/^﻿/, '').trim().split(/\r?\n/);
  const releves: Releve[] = [];
  const anomalies: Anomalie[] = [];
  lignes.slice(1).forEach((ligne, i) => {
    const [mois = '', piscine = '', brut = ''] = ligne.split(';').map((c) => c.trim());
    const entrees = lireNombreFr(brut);
    if (entrees === null) {
      anomalies.push({ ligne: i + 2, valeur: brut, decision: 'valeur absente : exclue des calculs' });
    }
    releves.push({ mois, piscine, entrees });
  });
  return { releves, anomalies };
}
```

```ts
// B2 — src/indicateurs.ts
export function bilanParPiscine(releves: Releve[]): Bilan[] {
  const bilans = new Map<string, Bilan>();
  for (const r of releves) {
    let b = bilans.get(r.piscine);
    if (!b) {
      b = { piscine: r.piscine, total: 0, moisConnus: 0, moyenne: null };
      bilans.set(r.piscine, b);
    }
    if (r.entrees !== null) {
      b.total += r.entrees;
      b.moisConnus += 1;
    }
  }
  for (const b of bilans.values()) b.moyenne = b.moisConnus === 0 ? null : b.total / b.moisConnus;
  return [...bilans.values()];
}

export function evolution(releves: Releve[], piscine: string, debut: string, fin: string): number | null {
  const valeur = (mois: string) =>
    releves.find((r) => r.piscine === piscine && r.mois === mois)?.entrees ?? null;
  const a = valeur(debut);
  const b = valeur(fin);
  if (a === null || b === null || a === 0) return null;
  return Math.round(((b - a) / a) * 100);
}
```

Valeurs obtenues : 18 relevés, 2 anomalies (ligne 7 `n.d.`, ligne 11 vide). Bilans : Bellevue
10 965 entrées sur 5 mois connus (moyenne 2 193) ; Les Couronneries 17 690 sur 6 (moyenne
2 948,3) ; Saint-Éloi 6 845 sur 5 (moyenne 1 369). Évolutions janvier → juin : +71 %, +67 %,
+93 % ; Saint-Éloi janvier → février : `null`. Le ` 4 020` de juin (espace en tête) est lu
correctement grâce au `trim`.

```tsx
// B3 — src/Graphique.tsx
import { useId } from 'react';
import { echelleLineaire } from './echelle.ts';

const LARGEUR = 600, HAUTEUR = 300, GAUCHE = 20, BAS = 270, HAUT = 20;

export function Graphique({ titre, description, unite, points }: Props) {
  const id = useId();
  const max = Math.max(1, ...points.map((p) => p.valeur ?? 0));
  const y = echelleLineaire([0, max], [BAS, HAUT]);
  const pas = (LARGEUR - GAUCHE) / Math.max(1, points.length);
  const largeurBarre = pas * 0.7;
  return (
    <svg viewBox={`0 0 ${LARGEUR} ${HAUTEUR}`} role="group"
         aria-labelledby={`${id}-titre`} aria-describedby={`${id}-desc`}>
      <title id={`${id}-titre`}>{titre}</title>
      <desc id={`${id}-desc`}>{description}</desc>
      <g role="list" aria-label={titre}>
        {points.map((p, i) => {
          const x = GAUCHE + i * pas + (pas - largeurBarre) / 2;
          if (p.valeur === null) {
            return (
              <text key={p.etiquette} role="listitem" aria-label={`${p.etiquette} : non disponible`}
                    x={x + largeurBarre / 2} y={BAS - 6} textAnchor="middle" className="nd">n.d.</text>
            );
          }
          return (
            <rect key={p.etiquette} role="listitem" tabIndex={0}
                  aria-label={`${p.etiquette} : ${p.valeur.toLocaleString('fr-FR')} ${unite}`}
                  x={x} y={y(p.valeur)} width={largeurBarre} height={BAS - y(p.valeur)} />
          );
        })}
      </g>
      <g aria-hidden="true">
        {points.map((p, i) => (
          <text key={p.etiquette} x={GAUCHE + i * pas + pas / 2} y={BAS + 18} textAnchor="middle">
            {p.etiquette}
          </text>
        ))}
      </g>
    </svg>
  );
}
```

CSS attendu : `svg { width: 100%; height: auto; }`, barres colorées en CSS (`rect { fill: … }`),
focus visible (`rect:focus-visible { outline: … }` ou contour `stroke`).

```tsx
// B4 — src/TableauDeBord.tsx
import { useState } from 'react';
import type { Releve } from './donnees.ts';
import { Graphique, type Point } from './Graphique.tsx';
import { bilanParPiscine } from './indicateurs.ts';

const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin'];

export function TableauDeBord({ releves }: { releves: Releve[] }) {
  const piscines = bilanParPiscine(releves).map((b) => b.piscine);
  const [piscine, setPiscine] = useState(piscines[0] ?? '');

  // État dérivé : recalculé à chaque rendu, jamais stocké.
  const selection = releves.filter((r) => r.piscine === piscine);
  const points: Point[] = selection.map((r) => ({
    etiquette: MOIS[Number(r.mois.slice(5, 7)) - 1] ?? r.mois,
    valeur: r.entrees,
  }));
  const connus = points.filter((p) => p.valeur !== null);
  const meilleur = connus.reduce<Point | null>((m, p) => (m === null || p.valeur! > m.valeur! ? p : m), null);
  const description =
    `Entrées mensuelles de la piscine ${piscine}, de janvier à juin 2026.` +
    (meilleur ? ` Mois le plus fréquenté : ${meilleur.etiquette} (${meilleur.valeur} entrées).` : '') +
    (connus.length < points.length ? ` ${points.length - connus.length} mois non disponible(s).` : '');

  return (
    <section aria-labelledby="titre-tdb">
      <h2 id="titre-tdb">Fréquentation des piscines</h2>
      <label htmlFor="choix-piscine">Piscine</label>
      <select id="choix-piscine" value={piscine} onChange={(e) => setPiscine(e.target.value)}>
        {piscines.map((p) => <option key={p} value={p}>{p}</option>)}
      </select>
      <Graphique titre={`Entrées par mois : ${piscine}`} description={description} unite="entrées" points={points} />
      <details>
        <summary>Données du graphique</summary>
        <table>
          <caption>Entrées par mois, piscine {piscine}</caption>
          <thead><tr><th scope="col">Mois</th><th scope="col">Entrées</th></tr></thead>
          <tbody>
            {points.map((p) => (
              <tr key={p.etiquette}><th scope="row">{p.etiquette}</th><td>{p.valeur ?? 'non disponible'}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  );
}
```

Rendu obtenu pour Bellevue : cinq barres (`janv. : 1 820 entrées` … `juin : 3 120 entrées`), un
élément `n.d.` pour avril, description « … Mois le plus fréquenté : juin (3120 entrées). 1 mois
non disponible(s). », tableau avec « non disponible » en avril. Après sélection de Saint-Éloi :
février `n.d.`, juin le plus fréquenté (1890).

**Erreurs à repérer en correction** :

- `role="img"` sur le `<svg>` : ses enfants deviennent présentationnels, les noms des barres ne
  sont plus exposés (le chapitre 3.6.2 utilise `role="group"` et une liste).
- Mois manquant dessiné comme une barre de hauteur 0, ou `?? 0` dans les calculs : faute de fond
  (A3, 3.6.1), pas de forme.
- Deuxième état `points` synchronisé par `useEffect` : contraire à l'énoncé et à 3.1.2.
- `document.createElement('rect')` si l'étudiant construit le SVG à la main : rien ne s'affiche
  (3.6.2, « createElement('rect') ne dessine rien »).
- Identifiants fixes (`id="titre"`) : collision si deux graphiques ; `useId` attendu au S3, mais
  non pénalisé s'il n'y a qu'un graphique.

### Barème B (/10)

| Critère | Points | Attendu |
|---|---|---|
| B1 nettoyage | 1,5 | `null` jamais 0, anomalies avec numéro de ligne juste, `trim` |
| B2 indicateurs | 2 | `Map` en un parcours, moyennes sur les mois connus, `evolution` à `null` si manque ; valeurs attendues écrites avant |
| B3 graphique | 2,5 | Échelle juste (barres proportionnelles), `viewBox` et CSS responsive, titre et description reliés, barres focalisables et nommées, étiquettes `aria-hidden`, mois manquant visible |
| B4 composant | 2,5 | Liste déroulante étiquetée et contrôlée, une seule variable d'état, tout le reste dérivé, tableau alternatif juste, description dynamique |
| B5 preuves | 1,5 | Attendu contre obtenu, trois vérifications d'accessibilité réelles (lecteur d'écran, arbre d'accessibilité, clavier, axe), limite reconnue |

## Partie C : oral au poste (15 min, /4)

Deux questions (1 pt chacune) et une modification en direct (2 pts), sans IA.

- « Dessinez l'arbre de vos composants et dites où vit l'état. Si une seconde vue devait afficher
  la même piscine, où le remonteriez-vous ? » (3.1.1, 3.1.3 « Remonter l'état ».)
- « Pourquoi `bilanParPiscine` utilise-t-elle une `Map` plutôt qu'un objet ou un tableau ? Et si
  l'on passait à 2 000 piscines ? » (3.4.1, 3.4.2.)
- « Votre `TableauDeBord` recalcule tout à chaque rendu. Est-ce un problème ? Comment le
  sauriez-vous ? Quand mettriez-vous un `useMemo` ? » (3.4.3, « Quand ne PAS optimiser » de
  3.4.2.)
- « Désactivez le CSS : que reste-t-il de compréhensible ? Faites lire le graphique au lecteur
  d'écran. »
- « Pourquoi le mois le plus fréquenté est-il dans la description, et pas seulement visible ? »

**Modifications (5 min, prédire d'abord)** :

- Ajouter une option « Toutes les piscines » qui affiche les totaux mensuels **sans** compter un
  mois manquant comme zéro (que montre-t-on en avril ?).
- Mettre en évidence le mois maximal autrement que par la couleur (3.6.2, règle 4).
- Ajouter un bouton qui trie les barres par nombre d'entrées, sans modifier `releves`.
- Afficher l'évolution janvier → juin sous la liste déroulante, ou « non calculable ».

## Règles de plafonnement

1. **`tsc` en erreur** : chaque fichier qui ne compile pas compte pour 0 dans son critère.
2. **Valeur manquante transformée en zéro** dans les calculs ou le graphique : B1 et B2 plafonnés
   à la moitié. C'est l'erreur de fond du groupe 3.6.
3. **Graphique sans alternative textuelle** (ni description, ni tableau, ni noms de barres) : B3
   plafonné à 1/2,5.
4. **Code non expliqué** à l'oral (0 aux deux questions) : note finale plafonnée à 10/20.

## Variantes

- **Données** : même structure de CSV (mois, lieu, valeur, deux trous de formes différentes, une
  cellule avec espace parasite), autres domaines : prêts de trois médiathèques, passages de trois
  compteurs vélo, consommation électrique de trois bâtiments de l'IUT (unité : kWh, nombre décimal
  avec virgule, ce qui teste `lireNombreFr` davantage). Recalculez les valeurs avant l'épreuve.
- **A1 pour Vue ou Svelte** : remplacez-la par une question sur l'état dérivé (`computed` en Vue,
  `$derived` en Svelte 5) contre une copie synchronisée par `watch` ou `$effect`, construite et
  exécutée dans le playground Vue ou Svelte du chapitre 3.2.2.
- **A3** : changez la structure (un `includes` dans une boucle sur un tableau de 10 000 identifiants,
  à remplacer par un `Set`).
- **A4** : autre domaine et autre étendue (`[0, 160]` vers `[284, 28]`, comme le chapitre, puis
  une valeur à calculer).
- **B3** : barres horizontales (échelle sur l'axe x, étiquettes à gauche), qui changent tous les
  calculs de position sans changer les exigences d'accessibilité.
