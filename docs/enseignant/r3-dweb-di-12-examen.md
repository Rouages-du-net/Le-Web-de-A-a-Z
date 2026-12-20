# R3.DWeb-DI.12 Développement front et événementiel (S3) : épreuve, sujet, corrigé, barème

Contenu réservé aux enseignants, non publié (voir [README](README.md)).

Conforme au PN 2027 (lot 6). Les questions qui dépendaient de chapitres sortis du plan de séances
(3.2.3 routage, 3.4.1 structures de données, 3.4.3 mémoïsation, 3.6.1 nettoyage des données) sont
remplacées par les médias (3.2.6) et les patterns de comportement (3.5.4). La fonction de
nettoyage du CSV (3.6.1) est désormais **fournie** ; la partie B demande à la place un tri par
stratégies. Sass est évalué en R3.11.

| | |
|---|---|
| **Ressource** | R3.DWeb-DI.12 Développement front et événementiel, PN 2027 (20 h dont 10 de TP) ; AC24.04 « Intégrer, produire ou développer des interactions riches ou des dispositifs interactifs » ; AC24.05 « Exploiter une IA pour accélérer, optimiser et contrôler ses développements ». Au PN 2022 : R3.12 |
| **Chapitres évalués** | 3.1.1 à 3.1.3 Penser en composants · 3.2.1 et 3.2.2 Templates vanilla, premiers pas dans un framework · 3.2.6 Médias riches · 3.4.2 Complexité · 3.5.4 Patterns de comportement · 3.6.2 Graphiques interactifs (première partie : échelles, SVG, responsive, accessibilité) |
| **Format** | Prédiction sur papier (30 min) ; développement sur machine dans un projet fourni (1 h 50) ; oral au poste (10 min par étudiant, pendant la partie B) |
| **Durée totale** | 2 h 20 de composition (séance F10 du plan : 2 h 30, dix minutes de marge pour l'installation), oral compris dans la partie B |
| **Note** | /20 : A papier /6, B machine /10, C oral /4 |

Correspondance avec les AC : composants, lecteur de média, commandes annulables, graphique
navigable au clavier relèvent de AC24.04 ; les valeurs attendues écrites **avant** de coder et
confrontées aux valeurs obtenues (B2, B5), geste qui permet de contrôler un code généré, relèvent
de AC24.05.

## Conditions

- **Documents autorisés** : le livre (dont les playgrounds), MDN, la documentation du framework.
  **IA non autorisée pendant l'épreuve**, autocomplétion par IA comprise.
- **Pourquoi** : le S3 est au niveau 3 de l'usage de l'IA dans le livre (« Spécifier et vérifier
  ») ; 3.2.6 se termine par « Faire générer un lecteur, puis le vérifier », 3.6.2 par « Prouver
  qu'un graphique généré est juste ». Pour vérifier, il faut savoir faire : ne pas transformer un
  manque en zéro, choisir une structure, dériver un état, rendre un graphique accessible.
  L'épreuve évalue ces gestes, et la capacité à les expliquer.
- **Framework** : le corrigé de B3-B4 est en React (TSX), la branche la plus développée du livre.
  Un IUT qui enseigne Vue ou Svelte garde l'énoncé (il décrit un comportement, pas une syntaxe) et
  adapte le corrigé ; la partie A1, propre à React, est alors remplacée (voir « Variantes »).
- **Postes** : projet Vite + React + TypeScript fourni **avec `node_modules`** (créé par
  `npm create vite@latest -- --template react-ts`, puis les fichiers ci-dessous). Vérifier
  `npm run dev` et `npx tsc -b` avant l'épreuve.
- **Rendu** : le dossier `src/` et le fichier `preuves.md`.
- **Oral** : l'enseignant appelle les étudiants un par un pendant la partie B (dix minutes, au
  poste). Avec plus de dix étudiants par surveillant, prévoyez un second examinateur, ou l'oral au
  début de la séance suivante.

## Partie A : prédire (papier, 30 min, /6)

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

**A4 (1 pt).** Avec la fonction `echelleLineaire` du chapitre 3.6.2 :

```ts
const y = echelleLineaire([0, 2000], [300, 20]);
```

Que valent `y(0)`, `y(500)`, `y(2000)` ? Quels attributs `y` et `height` aura le `<rect>` d'une
barre de valeur 500 ? Pourquoi l'étendue est-elle « à l'envers » ?

**A5 (1 pt).** Un audioguide a un fichier `episode.mp3` d'une minute.

```ts
const media = new Audio('episode.mp3');
console.log(media.duration);              // (1)

const promesse = media.play();            // dans un écouteur de clic
media.pause();
promesse.catch((e) => console.log(e.name)); // (2)
```

1. Qu'affichent (1) et (2) ?
2. Le bouton du lecteur est géré ainsi :

   ```ts
   let enLecture = false;
   bouton.addEventListener('click', () => {
     enLecture ? media.pause() : media.play();
     enLecture = !enLecture;
     bouton.textContent = enLecture ? 'Pause' : 'Lecture';
   });
   ```

   L'auditeur lance l'épisode et l'écoute jusqu'au bout. Que dit le bouton à la fin ? Que se
   passe-t-il au clic suivant ? Que faut-il changer ?

**A6 (1 pt).** Une liste de tâches utilise Command : chaque action est un objet
`{ libelle, executer(), annuler() }`, et deux piles `historique` et `aRefaire` gardent le passé et
le futur.

```ts
function executer(c: Commande): void {
  c.executer();
  historique.push(c);
  aRefaire.length = 0;
}
function annuler(): void {
  const c = historique.pop();
  if (c) { c.annuler(); aRefaire.push(c); }
}
function retablir(): void {
  const c = aRefaire.pop();
  if (c) { c.executer(); historique.push(c); }
}

executer(ajouterTache('A'));
executer(ajouterTache('B'));
executer(ajouterTache('C'));
annuler();
annuler();
retablir();
executer(ajouterTache('D'));
annuler();
```

1. Que contiennent la liste des tâches, `historique` et `aRefaire` à la fin ?
2. Pourquoi `executer` vide-t-il `aRefaire` ?
3. Le tri du tableau de bord se choisit dans une liste (« nom », « total », « moyenne »). Pourquoi
   le chapitre préfère-t-il un `Record<Tri, comparateur>` à un `switch` ?

### Réponses attendues (A)

Sorties de A1 vérifiées en rendant le composant avec React 19 (jsdom) ; A3, A4 et A6 exécutées ;
A5 observée dans Chrome (fichier audio d'une seconde, lecteur ci-dessus).

| | Réponse | Chapitre |
|---|---|---|
| A1 | Clic 1 : `log 10`, « 11 entrées ». Clic 2 : « 13 entrées ». Clic 3 : `log 13`, « 14 entrées ». La valeur d'état est une photo du rendu ; seule la mise à jour fonctionnelle part de la valeur la plus récente | 3.1.2 « L'état est une photo, pas une variable » |
| A2 | `visibles` est un **état dérivé stocké** : copie calculable, rendu double, une image périmée au premier rendu. `const visibles = piscines.filter(…)` dans le corps du composant (ou `useMemo` si une mesure montre un coût), et suppression de l'effet | 3.1.2 « Dériver plutôt que dupliquer », « Vous n'avez peut-être pas besoin d'un effet » |
| A3 | 1. P × R : 3 × 18 = **54** ; 40 × 60 × 40 = 40 × 2 400 = **96 000**. 2. Une `Map<string, number>` remplie en un parcours : R opérations, O(R) (plus P pour la lecture), au lieu de O(P × R). Accepter un objet indexé par le nom de la piscine. Valoriser la remarque, hors barème : `?? 0` compte un mois manquant comme zéro | 3.4.2 « Compter les boucles », « Les boucles imbriquées cachées » |
| A4 | `300`, `230`, `20`. `y="230"`, `height="70"` (`y(0) − y(500)`). L'axe vertical du SVG est dirigé vers le bas : 0 doit être en bas de la zone | 3.6.2 « Les échelles » |
| A5 | 1. (1) **`NaN`** : la durée est inconnue tant que les métadonnées ne sont pas chargées (`loadedmetadata`) ; (2) **`AbortError`** : la lecture demandée a été interrompue par `pause()` avant de commencer. 2. Le bouton dit toujours **« Pause »** alors que rien ne joue ; au clic suivant, `pause()` ne fait rien et le bouton passe à « Lecture » : il faut **deux clics** pour relancer. Supprimer le booléen : `if (media.paused) media.play(); else media.pause();`, et mettre à jour le libellé dans les écouteurs `play` et `pause` (et attraper la promesse de `play()`) | 3.2.6 « L'élément média est un objet », « play() renvoie une promesse », « Un booléen enLecture à côté du média » |
| A6 | 1. Tâches **A, B** ; `historique` : A, B ; `aRefaire` : **D**. 2. Une nouvelle action ouvre une autre branche : on ne peut plus « refaire » C après avoir fait D (comportement de tous les éditeurs). 3. Ajouter un mode, c'est ajouter une ligne sans toucher au code qui trie (ouvert/fermé), et le `Record<Tri, …>` fait signaler par TypeScript un mode oublié | 3.5.4 « Command : annuler et rétablir », « Strategy : des algorithmes interchangeables » |

Barème : 1 point par question ; A3 : 0,5 + 0,5 ; A5 : 0,5 + 0,5 ; A6 : 0,5 (les trois contenus), 0,25, 0,25.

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

`src/donnees.ts` (fourni complet : le nettoyage relève de 3.6.1, hors du plan de séances)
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

// Transforme le CSV en relevés typés, et liste les anomalies : un manque ne devient jamais 0.
export function nettoyer(csv: string): { releves: Releve[]; anomalies: Anomalie[] } {
  const lignes = csv.replace(/^\uFEFF/, '').trim().split(/\r?\n/);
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

// B1. Classer les bilans : 'nom' (ordre alphabétique français), 'total' (décroissant),
// 'moyenne' (décroissante, une moyenne inconnue en dernier). Le tableau reçu n'est pas modifié.
export type TriBilan = 'nom' | 'total' | 'moyenne';
export function trierBilans(bilans: Bilan[], tri: TriBilan): Bilan[] {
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

> - **B1.** Écrivez `trierBilans` **sans `switch` ni `if` sur le mode de tri** : une stratégie
>   par mode (patron Strategy), choisie par `tri`. Ajouter un mode doit se faire en ajoutant une
>   ligne. Écrivez dans `preuves.md` l'ordre attendu des trois piscines pour chaque mode.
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
// B1 — src/indicateurs.ts (fin du fichier)
// B1. Trois façons de classer les bilans, interchangeables (Strategy).
export type TriBilan = 'nom' | 'total' | 'moyenne';

const comparateurs: Record<TriBilan, (a: Bilan, b: Bilan) => number> = {
  nom: (a, b) => a.piscine.localeCompare(b.piscine, 'fr'),
  total: (a, b) => b.total - a.total,
  // Moyenne décroissante ; une moyenne inconnue (null) passe toujours en dernier.
  moyenne: (a, b) => {
    if (a.moyenne === null || b.moyenne === null) return (a.moyenne === null ? 1 : 0) - (b.moyenne === null ? 1 : 0);
    return b.moyenne - a.moyenne;
  },
};

export function trierBilans(bilans: Bilan[], tri: TriBilan): Bilan[] {
  return [...bilans].sort(comparateurs[tri]); // copie : le tableau reçu n'est pas modifié
}
```

Ordres obtenus : `nom` : Bellevue, Les Couronneries, Saint-Éloi ; `total` et `moyenne` : Les
Couronneries, Bellevue, Saint-Éloi ; tableau reçu inchangé. Avec un bilan ajouté sans mois connu
(moyenne `null`), il passe en dernier pour `moyenne`. Erreurs à repérer : `bilans.sort(…)` sans
copie (modifie le tableau du composant appelant) ; `b.moyenne! - a.moyenne!` (une moyenne `null`
devient 0 et la comparaison est fausse) ; `localeCompare` sans `'fr'` (accepté ici, aucun nom ne
commence par une lettre accentuée, à signaler).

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
  (règle de plafonnement 2), pas de forme.
- Deuxième état `points` synchronisé par `useEffect` : contraire à l'énoncé et à 3.1.2.
- `document.createElement('rect')` si l'étudiant construit le SVG à la main : rien ne s'affiche
  (3.6.2, « createElement('rect') ne dessine rien »).
- Identifiants fixes (`id="titre"`) : collision si deux graphiques ; `useId` attendu au S3, mais
  non pénalisé s'il n'y a qu'un graphique.

### Barème B (/10)

| Critère | Points | Attendu |
|---|---|---|
| B1 Strategy | 1,5 | Un objet de stratégies indexé par le mode (`Record<TriBilan, …>`), copie avant tri, `null` en dernier, ordres attendus écrits avant |
| B2 indicateurs | 2 | `Map` en un parcours, moyennes sur les mois connus, `evolution` à `null` si manque ; valeurs attendues écrites avant |
| B3 graphique | 2,5 | Échelle juste (barres proportionnelles), `viewBox` et CSS responsive, titre et description reliés, barres focalisables et nommées, étiquettes `aria-hidden`, mois manquant visible |
| B4 composant | 2,5 | Liste déroulante étiquetée et contrôlée, une seule variable d'état, tout le reste dérivé, tableau alternatif juste, description dynamique |
| B5 preuves | 1,5 | Attendu contre obtenu, trois vérifications d'accessibilité réelles (lecteur d'écran, arbre d'accessibilité, clavier, axe), limite reconnue |

## Partie C : oral au poste (15 min, /4)

Deux questions (1 pt chacune) et une modification en direct (2 pts), sans IA.

- « Dessinez l'arbre de vos composants et dites où vit l'état. Si une seconde vue devait afficher
  la même piscine, où le remonteriez-vous ? » (3.1.1, 3.1.3 « Remonter l'état ».)
- « Combien d'opérations fait `bilanParPiscine` pour 2 000 piscines et 5 ans de relevés ? Et une
  version qui ferait un `filter` par piscine ? » (3.4.2.)
- « Votre `TableauDeBord` recalcule tout à chaque rendu. Est-ce un problème ? Comment le
  sauriez-vous ? » (3.4.2 « Quand ne PAS optimiser » : mesurer d'abord.)
- « Demain, le CSV arrive par `fetch`. Quels états l'écran peut-il prendre ? Pourquoi pas deux
  booléens `enChargement` et `enErreur` ? » (3.5.4 « State » : union discriminée, transitions
  autorisées.)
- « Ajoutez un mode de tri : combien de lignes changez-vous, et où ? » (Strategy.)
- « Désactivez le CSS : que reste-t-il de compréhensible ? Faites lire le graphique au lecteur
  d'écran. »
- « Pourquoi le mois le plus fréquenté est-il dans la description, et pas seulement visible ? »
- **Relecture d'un code généré** : « Un agent a "simplifié" `bilanParPiscine` : il compte un mois
  manquant comme 0, et il a mis à jour la valeur attendue du test pour qu'il passe. Les tests sont
  verts. Acceptez-vous la pull request ? » (Non : un test dont l'attendu suit le code ne prouve plus
  rien ; la moyenne et l'évolution deviennent fausses, c'est le plafond 2 de cette épreuve. Geste
  attendu : restaurer l'attendu calculé à la main, voir le test échouer ; 3.8.5 « Relire le diff ».
  D'autres *diffs* à relire, avec corrigés : [banque de diffs](banque-diffs/).)

**Modifications (5 min, prédire d'abord)** :

- Ajouter une option « Toutes les piscines » qui affiche les totaux mensuels **sans** compter un
  mois manquant comme zéro (que montre-t-on en avril ?).
- Mettre en évidence le mois maximal autrement que par la couleur (3.6.2, règle 4).
- Afficher sous la liste déroulante un tableau des bilans, avec une seconde liste qui choisit le
  mode de `trierBilans`.
- Afficher l'évolution janvier → juin sous la liste déroulante, ou « non calculable ».

## Règles de plafonnement

1. **`tsc` en erreur** : chaque fichier qui ne compile pas compte pour 0 dans son critère.
2. **Valeur manquante transformée en zéro** dans les calculs, le tri ou le graphique : B2 et B3
   plafonnés à la moitié. C'est l'erreur de fond des graphiques de données.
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
- **A5** : remplacez le bouton par le changement de chapitre d'un audioguide (`currentTime`), ou
  les sous-titres (`TextTrack.mode` : `disabled`, `hidden`, `showing`). Rejouez dans un navigateur.
- **A6 et B1** : Strategy pour des frais de livraison (l'exercice de 3.5.4), ou State pour le
  lecteur (`arrete`, `chargement`, `lecture`, `pause`, `erreur`) avec une fonction `transition`.
- **A3** : changez la structure (un `includes` dans une boucle sur un tableau de 10 000 identifiants,
  à remplacer par un `Set`).
- **A4** : autre domaine et autre étendue (`[0, 160]` vers `[284, 28]`, comme le chapitre, puis
  une valeur à calculer).
- **B3** : barres horizontales (échelle sur l'axe x, étiquettes à gauche), qui changent tous les
  calculs de position sans changer les exigences d'accessibilité.

### Variante « IA autorisée + oral » (option locale)

Pour évaluer AC24.05 dans les conditions du métier : la partie B se fait avec les outils IA de
l'établissement, déclarés dans un fichier `IA.md` de dix lignes au plus (outil, demande, ce qui a été
gardé, refusé, vérifié). Partie A inchangée (/6) ; **B ramenée à /6** (chaque critère multiplié par
0,6) ; **oral porté à /8 et à 20 minutes**, sans assistant :

| Oral | Points | Attendu |
|---|---|---|
| Expliquer un bloc désigné | 3 | L'examinateur choisit un bloc de B2 ou de B4 ; l'étudiant dit ce qu'il fait, ce qui casse si on retire une ligne désignée, comment il saurait qu'il est faux |
| Modifier ce bloc en direct | 3 | Une des modifications de la partie C, prédite d'abord, sur le bloc désigné |
| `IA.md` et refus | 2 | « Qu'avez-vous refusé, et comment l'avez-vous vu ? » ; une valeur attendue écrite **avant** la génération (B2, B5) le prouve |

Le plafond « code non expliqué » s'applique au bloc désigné. Prévoir un second examinateur ou une
séance d'oral à part : vingt minutes par étudiant ne tiennent pas dans la partie B.
