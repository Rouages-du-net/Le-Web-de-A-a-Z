# R4.DWeb-DI.07 Développement front (S4) : épreuve, sujet, corrigé, barème

Contenu réservé aux enseignants, non publié (voir [README](README.md)).

Conforme au PN 2027 (lot 6). Sujet ramené à 2 h. Les questions et le module de jeu qui portaient sur
le groupe 4.4 (Canvas, capteurs, 3D, désormais en R4.DWeb-DI.05) sont retirés, ainsi que la
question d'oral sur les design systems (4.1.4, complément). Une question sur les tests (4.1.3) est
remplacée par l'outillage front (4.1.6 : `package.json`, plages de versions, lockfile et `npm ci`,
dépendances fantômes, PostCSS et Lightning CSS, paquets suggérés par une IA), qui n'était pas
évalué.

| | |
|---|---|
| **Ressource** | R4.DWeb-DI.07 Développement front, PN 2027 (15 h dont 10 de TP) ; AC24.01 « Produire et optimiser des pages et applications web responsives » ; AC24.04 « Intégrer, produire ou développer des interactions riches ou des dispositifs interactifs » ; AC24.05 « Exploiter une IA pour accélérer, optimiser et contrôler ses développements ». Au PN 2022 : R4.DWeb-DI.06 |
| **Chapitres évalués** | 4.1.1 State management · 4.1.2 Performance · 4.1.6 Outillage front. Vitest (4.1.3) est l'outil de la SAÉ 4.DWeb-DI.01 : la partie B suppose qu'il a été pris en main pendant la SAÉ, et le sujet en rappelle la syntaxe utile |
| **Format** | Prédiction sur papier (30 min) ; « tests d'abord » sur machine : écrire les tests d'un code fourni, trouver ses défauts, le corriger, remettre d'aplomb son `package.json` (1 h 30) ; oral au poste (10 min par étudiant, pendant la partie B) |
| **Durée totale** | 2 h de composition (séance F6 du plan), oral compris dans la partie B |
| **Note** | /20 : A papier /6, B machine /10, C oral /4 |

Correspondance avec les AC : le store et le travail découpé par lots (une interface qui reste
réactive pendant un traitement) relèvent de AC24.04 ; les Core Web Vitals, la chaîne CSS et ses
cibles relèvent de AC24.01 ; la vérification d'un paquet proposé par un assistant (A7) et le geste
« tests d'abord », celui qui permet de juger un code généré, relèvent de AC24.05.

## Conditions

- **Documents autorisés** : le livre, MDN, la documentation de Vitest et de npm. **IA non
  autorisée.**
- **Pourquoi** : le S4 est au niveau 4 de l'usage de l'IA dans le livre (« Spécifier et superviser
  un agent ») : écrire les critères d'acceptation et les tests **avant** de déléguer. Cette épreuve
  demande d'écrire seul les tests qui trouvent des défauts réels, puis de corriger, et de relire un
  `package.json` comme on relit le *diff* qu'un agent propose : c'est la compétence que l'on
  mobilise quand on supervise un outil.
- **Postes** : Node.js LTS, projet fourni avec `node_modules` (Vitest, TypeScript). Aucune page à
  afficher : tout le code est de la logique pure, testable sans navigateur. L'épreuve ne demande
  aucune installation (pas de réseau nécessaire).
- **Rendu** : `src/`, les fichiers `*.test.ts`, `package.json`, `preuves.md`.
- **Oral** : l'enseignant appelle les étudiants un par un pendant la partie B (dix minutes, au
  poste). Avec plus de neuf étudiants par surveillant, prévoyez un second examinateur, ou l'oral au
  début de la séance suivante.

## Partie A : prédire (papier, 30 min, /6)

**A1 (1,5 pt).** Trois composants React lisent un store maison par `useSyncExternalStore`, chacun
avec son sélecteur : `Entete` lit `nombreArticles(etat)` (un nombre), `Resume` lit `etat.lignes`,
`ChampPromo` lit `etat.codePromo`. Le store est celui-ci :

```ts
export function creerStore<T extends object>(initial: T) {
  const etat = { ...initial };
  const ecouteurs = new Set<() => void>();
  return {
    getState: () => etat,
    setState(maj: (etat: T) => Partial<T>) {
      Object.assign(etat, maj(etat));
      ecouteurs.forEach((e) => e());
    },
    subscribe(ecouteur: () => void) {
      ecouteurs.add(ecouteur);
      return () => ecouteurs.delete(ecouteur);
    },
  };
}

export function ajouter(produit: Produit): void {
  panier.setState((etat) => {
    const ligne = etat.lignes.find((l) => l.produit.id === produit.id);
    if (ligne) { ligne.quantite += 1; return { lignes: etat.lignes }; }
    etat.lignes.push({ produit, quantite: 1 });
    return { lignes: etat.lignes };
  });
}
```

Le panier est vide. On appelle `ajouter(cafe)`. Quels composants se re-rendent ? Qu'affiche
l'écran ? Pourquoi ? Que faut-il changer, dans le store **et** dans `ajouter` ?

**A2 (0,75 pt).** Associez chaque symptôme à une Core Web Vital (LCP, CLS, INP) et à un levier :

1. La page d'accueil saute quand la grande image d'en-tête arrive.
2. Cliquer sur « Exporter » gèle l'interface une seconde.
3. L'image d'en-tête, visible dès l'arrivée, est chargée avec `loading="lazy"` et apparaît
   tard.
**A3 (1 pt).** Le registre publie ces versions du paquet `pastilles` :
`0.4.1  0.4.6  0.5.0  1.2.0  1.2.5  1.3.0  2.0.0  2.1.0-rc.1`. Quatre projets, **sans lockfile**,
lancent `npm install`. Quelle version chacun obtient-il ?

| Projet | Plage dans `package.json` |
|---|---|
| A | `"pastilles": "^1.2.0"` |
| B | `"pastilles": "~1.2.0"` |
| C | `"pastilles": "^0.4.1"` |
| D | `"pastilles": ">=1.2.0"` |

**A4 (0,75 pt).** Sur la CI, `npm ci` s'arrête :

```text
npm error code EUSAGE
npm error
npm error `npm ci` can only install packages when your package.json and package-lock.json or npm-shrinkwrap.json are in sync. Please update your lock file with `npm install` before continuing.
npm error
npm error Missing: dayjs@1.11.23 from lock file
```

Que s'est-il passé ? Que faites-vous ? Un camarade propose de supprimer `package-lock.json` et de
relancer `npm install` : qu'en pensez-vous ?

**A5 (0,5 pt).** Un projet ne déclare que `"express": "^5.0.0"`, et son code contient
`import accepts from 'accepts';` (une dépendance d'express). L'équipe 1 installe avec npm, l'équipe 2
avec pnpm. Que se passe-t-il au lancement pour chacune ? Quelle correction ?

**A6 (0,75 pt).** La borne du festival tourne sur un Safari 14. Le projet a un `postcss.config.js` avec
Autoprefixer seul, et un `.browserslistrc` qui contient `safari 14`.

```css
.vignette {
  user-select: none;
  mask-image: linear-gradient(black 70%, transparent);
  color: oklch(50% 0.15 30);

  &:hover {
    opacity: 0.8;
  }
}
```

Qu'ajoute Autoprefixer ? Que laisse-t-il tel quel, et qu'en fera Safari 14 ? Quel outil, vu dans
le chapitre, traite aussi le reste ?

**A7 (0,75 pt).** Pour un carrousel accessible, un assistant de code propose
`npm install carrousel-a11y-facile`. Avant d'installer, que vérifiez-vous, avec quelles commandes ?
Pourquoi un `E404` ne règle-t-il pas la question ?

### Réponses attendues (A)

A1 a été rejoué avec React 19 (jsdom, `useSyncExternalStore`) ; A3 calculé avec le paquet
`semver` (celui de npm) ; A4 observé avec npm 10.9 ; A6 exécuté avec Autoprefixer 10.7 et
Lightning CSS 1.33.

| | Réponse | Justification | Chapitre |
|---|---|---|---|
| A1 | Seul **`Entete`** se re-rend : il affiche « 1 article(s) », mais la liste de `Resume` reste **vide**. Corriger : `etat = { ...etat, ...maj(etat) }` dans le store, et un nouveau tableau dans `ajouter` (`[...lignes, …]`, `map` avec `{ ...l, quantite: l.quantite + 1 }`) | Le store **modifie** l'objet état et le tableau `lignes` au lieu d'en créer de nouveaux : la référence lue par `Resume` est la même, `Object.is` dit « rien n'a changé ». `Entete` calcule un **nombre**, qui, lui, a changé | 4.1.1 « Sous le capot : un store en trente lignes », « L'immutabilité n'est pas une option » |
| A2 | 1. CLS : `width` et `height` sur l'image (ou `aspect-ratio`). 2. INP : découper le travail et rendre la main (ou en faire moins). 3. LCP : chargement normal (pas de `lazy` sur l'image principale), voire `fetchpriority="high"` | Chaque métrique mesure un moment : stabilité de la mise en page, réponse à une interaction, affichage du plus grand élément | 4.1.2 « Les Core Web Vitals », « Les leviers de performance », « Réactivité : ne pas bloquer le fil principal » |
| A3 | A : **1.3.0** ; B : **1.2.5** ; C : **0.4.6** ; D : **2.0.0** | `^` : compatible, même majeure ; `~` : correctifs seulement ; avant 1.0.0, `^0.4.1` reste dans la 0.4 ; `>=` n'a pas de borne haute et accepte une majeure. La préversion `2.1.0-rc.1` n'est jamais proposée sans être citée dans la plage | 4.1.6 « Versions sémantiques et plages » |
| A4 | `dayjs` a été ajouté à la main dans `package.json` sans `npm install` : le lockfile n'est plus en accord. Lancer `npm install`, relire le *diff* du lockfile, commiter les deux fichiers ensemble. Supprimer le lockfile : **non**, toutes les versions de l'arbre seraient résolues à nouveau, des dizaines de paquets pourraient changer sans décision | `npm ci` refuse plutôt que de deviner : c'est ce qui rend l'installation reproductible | 4.1.6 « Le lockfile et `npm ci` » et l'erreur fréquente qui suit |
| A5 | Équipe 1 (npm) : **ça marche**, par accident ; équipe 2 (pnpm) : **erreur**, module introuvable. Corriger : déclarer ce qu'on importe (`npm install accepts`) | npm installe à plat, et `accepts` se trouve au premier niveau de `node_modules` ; pnpm n'y place que les dépendances déclarées. Le jour où express n'utilise plus `accepts`, le projet npm casse aussi | 4.1.6 « npm, pnpm, Yarn : ce qui change vraiment » |
| A6 | Autoprefixer ajoute `-webkit-user-select` et `-webkit-mask-image`. Il laisse `oklch()` et l'imbrication (`&:hover`) **tels quels** : Safari 14 ignore la couleur et la règle imbriquée. **Lightning CSS** (ou un module de plus, `postcss-preset-env`) déplie l'imbrication et donne des valeurs de repli à la couleur | Autoprefixer ne fait qu'une chose : les préfixes. Sortie de Lightning CSS avec `--targets "safari 14"` : `.vignette:hover` séparé, `color: color(display-p3 …)` puis `color: lab(…)`, et les deux formes de `mask-image` | 4.1.6 « PostCSS, Autoprefixer, Lightning CSS » |
| A7 | `npm view carrousel-a11y-facile` (existe-t-il ?), puis `npm view … time.created repository.url maintainers` ; partir de la documentation officielle pour le nom exact. Un `E404` veut dire que le nom est **libre** : n'importe qui peut le publier demain (*slopsquatting*) | Les assistants inventent des noms de paquets plausibles, et ces noms reviennent d'une demande à l'autre. Un paquet récent, sans dépôt, au nom proche d'un paquet connu mérite aussi la méfiance | 4.1.6 « Les paquets qui n'existent pas encore », « Une IA dans la chaîne d'outils » |

Barème : A1 0,5 composants, 0,5 explication par les références, 0,5 correction ; A2 0,25 par
symptôme ; A3 0,25 par projet ; A4 0,25 cause, 0,25 correction, 0,25 lockfile ; A5 0,25 + 0,25 ;
A6 0,25 préfixes, 0,25 ce qui reste et ses conséquences, 0,25 outil ; A7 0,5 vérifications, 0,25
`E404`.

## Partie B : tests d'abord (machine, 1 h 30, /10)

### Matériel distribué : le projet `caisse-borne/`

Deux modules d'une borne de commande de festival : un store maison et le panier qui l'utilise. Un
troisième module est à écrire. **Le code fourni contient des défauts.** Vous ne savez ni combien ni
où. Le dossier contient aussi un `pnpm-lock.yaml` laissé par l'ancienne équipe, et un README qui dit
« installer avec npm install ».

`package.json`
```json
{
  "name": "caisse-borne",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "test": "npx vitest",
    "check": "tsc"
  },
  "dependencies": {
    "vitest": "latest",
    "typescript": "*",
    "@types/node": "^22.0.0"
  }
}
```

`tsconfig.json`
```json
{
  "compilerOptions": {
    "target": "es2023", "module": "nodenext", "moduleResolution": "nodenext",
    "strict": true, "noEmit": true, "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true, "skipLibCheck": true, "types": ["node"]
  },
  "include": ["src"]
}
```

`src/store.ts`
```ts
// Un store minimal (chapitre 4.1.1, « Sous le capot ») : getState, setState, subscribe.
export interface Store<T> {
  getState(): T;
  setState(maj: (etat: T) => Partial<T>): void;
  subscribe(ecouteur: () => void): () => void;
}

export function creerStore<T extends object>(initial: T): Store<T> {
  const etat = { ...initial };
  const ecouteurs = new Set<() => void>();
  return {
    getState: () => etat,
    setState(maj) {
      Object.assign(etat, maj(etat));
      ecouteurs.forEach((e) => e());
    },
    subscribe(ecouteur) {
      ecouteurs.add(ecouteur);
      return () => ecouteurs.delete(ecouteur);
    },
  };
}
```

`src/panier.ts`
```ts
import { creerStore } from './store.ts';

export interface Produit { id: number; nom: string; prix: number }
export interface Ligne { produit: Produit; quantite: number }
export interface EtatPanier { lignes: Ligne[]; codePromo: string }

export const panier = creerStore<EtatPanier>({ lignes: [], codePromo: '' });

export function ajouter(produit: Produit): void {
  panier.setState((etat) => {
    const ligne = etat.lignes.find((l) => l.produit.id === produit.id);
    if (ligne) {
      ligne.quantite += 1;
      return { lignes: etat.lignes };
    }
    etat.lignes.push({ produit, quantite: 1 });
    return { lignes: etat.lignes };
  });
}

// Retire une unité ; la ligne disparaît à 0.
export function retirer(id: number): void {
  panier.setState((etat) => {
    const ligne = etat.lignes.find((l) => l.produit.id === id)!;
    if (ligne.quantite > 1) {
      return { lignes: etat.lignes.map((l) => (l.produit.id === id ? { ...l, quantite: l.quantite - 1 } : l)) };
    }
    return { lignes: etat.lignes.filter((l) => l.produit.id !== id) };
  });
}

// Sélecteurs
export const nombreArticles = (etat: EtatPanier): number =>
  etat.lignes.reduce((n, l) => n + l.quantite, 0);
export const total = (etat: EtatPanier): number =>
  etat.lignes.reduce((s, l) => s + l.produit.prix * l.quantite, 0);
```

`src/lots.ts`
```ts
// B3. Applique `traiter` à chaque élément, par lots de `taille`, en rendant la main au
// navigateur entre deux lots. Renvoie les résultats dans l'ordre.
export async function traiterParLots<E, R>(
  elements: E[],
  taille: number,
  traiter: (e: E) => R,
): Promise<R[]> {
  throw new Error('à écrire');
}
```

Rappel Vitest, imprimé sur le sujet : `describe`, `it`, `expect(x).toBe(y)` (même référence ou même
valeur primitive), `toEqual` (même contenu), `not.toBe`, `toBeCloseTo`, `toThrow`,
`await expect(promesse).rejects.toThrow(…)`, `vi.fn()` et `toHaveBeenCalledTimes(n)`.

### Énoncé

> **Règle de l'épreuve : les tests d'abord.** Pour chaque module, écrivez les tests à partir de la
> spécification ci-dessous, lancez-les sur le code **tel qu'il est fourni**, et notez dans
> `preuves.md` quels tests échouent et pourquoi. Ensuite seulement, corrigez le code. Ne modifiez
> pas un test pour le faire passer.
>
> - **B1. Store** : `setState` produit un **nouvel** objet état (l'ancien n'est pas modifié) ; les
>   abonnés sont prévenus à chaque `setState` ; un abonné retiré ne l'est plus.
> - **B1. Panier** : `ajouter` crée une ligne ou incrémente la quantité, **sans modifier** le
>   tableau de lignes précédent ; `retirer` décrémente, supprime la ligne à 0, et ne change rien
>   (sans erreur) pour un produit absent ; `nombreArticles` et `total` sont justes, y compris pour
>   un panier vide.
> - **B2. Lots** : écrivez `traiterParLots` **et** ses tests : tout est traité, dans l'ordre ; une
>   autre tâche programmée avec `setTimeout(…, 0)` avant l'appel s'exécute **entre** deux lots ;
>   liste vide ; taille invalide (`RangeError`).
> - **B3. Outillage** : relevez dans `preuves.md` au moins quatre problèmes du `package.json` et du
>   dossier, avec, pour chacun, ce qui peut arriver. Corrigez le `package.json` : `npm test` doit
>   lancer les tests **une fois** et rendre la main, `npm run check` doit passer. N'installez rien :
>   écrivez les commandes que vous lanceriez ensuite, avec le réseau, pour repartir d'une base
>   saine.
>
> Dans `preuves.md` : le tableau « test → défaut trouvé → correction », et deux lignes sur ce que
> vos tests ne couvrent pas.

### Corrigé (B)

Exécuté avec Vitest 5.1 et TypeScript 5.9 et 7.1 : sur le code fourni, `tsc` passe et **6 tests
échouent sur 10** (dont les trois de `traiterParLots`, non écrit) ; après correction, les 10
passent, `npm test` (`vitest run`) rend la main avec le code 0 et `npm run check` passe.

```ts
// src/tous.test.ts (un fichier par module est aussi accepté)
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { creerStore } from './store.ts';
import { panier, ajouter, retirer, nombreArticles, total } from './panier.ts';
import { traiterParLots } from './lots.ts';

const cafe = { id: 1, nom: 'Café', prix: 2.5 };
const the = { id: 2, nom: 'Thé', prix: 2 };

describe('store', () => {
  it('setState produit un nouvel objet état', () => {
    const s = creerStore({ n: 0 });
    const avant = s.getState();
    s.setState((e) => ({ n: e.n + 1 }));
    expect(s.getState()).not.toBe(avant);
    expect(avant.n).toBe(0);
    expect(s.getState().n).toBe(1);
  });
  it('prévient les abonnés, et plus après désabonnement', () => {
    const s = creerStore({ n: 0 });
    const ecouteur = vi.fn();
    const retirerEcouteur = s.subscribe(ecouteur);
    s.setState(() => ({ n: 1 }));
    retirerEcouteur();
    s.setState(() => ({ n: 2 }));
    expect(ecouteur).toHaveBeenCalledTimes(1);
  });
});

describe('panier', () => {
  beforeEach(() => panier.setState(() => ({ lignes: [], codePromo: '' })));
  it('ajoute puis incrémente sans modifier l’ancien tableau', () => {
    ajouter(cafe);
    const lignesAvant = panier.getState().lignes;
    ajouter(cafe);
    expect(panier.getState().lignes).not.toBe(lignesAvant);
    expect(lignesAvant[0]!.quantite).toBe(1);
    expect(nombreArticles(panier.getState())).toBe(2);
  });
  it('total', () => {
    ajouter(cafe); ajouter(cafe); ajouter(the);
    expect(total(panier.getState())).toBeCloseTo(7);
  });
  it('panier vide', () => {
    expect(nombreArticles(panier.getState())).toBe(0);
    expect(total(panier.getState())).toBe(0);
  });
  it('retirer décrémente, puis supprime la ligne à 0', () => {
    ajouter(cafe); ajouter(cafe); ajouter(the);
    retirer(1);
    expect(panier.getState().lignes.map((l) => [l.produit.id, l.quantite])).toEqual([[1, 1], [2, 1]]);
    retirer(1);
    expect(panier.getState().lignes.map((l) => l.produit.id)).toEqual([2]);
  });
  it('retirer un produit absent ne change rien et ne lève pas d’erreur', () => {
    ajouter(the);
    const avant = panier.getState();
    expect(() => retirer(99)).not.toThrow();
    expect(panier.getState().lignes).toEqual(avant.lignes);
  });
});

describe('traiterParLots', () => {
  it('traite tout, dans l’ordre', async () => {
    expect(await traiterParLots([1, 2, 3, 4, 5], 2, (n) => n * 10)).toEqual([10, 20, 30, 40, 50]);
  });
  it('rend la main entre deux lots', async () => {
    const journal: string[] = [];
    setTimeout(() => journal.push('autre tâche'), 0);
    await traiterParLots([1, 2, 3, 4], 2, (n) => journal.push('lot ' + n));
    expect(journal).toEqual(['lot 1', 'lot 2', 'autre tâche', 'lot 3', 'lot 4']);
  });
  it('liste vide et taille invalide', async () => {
    expect(await traiterParLots([], 3, (n) => n)).toEqual([]);
    await expect(traiterParLots([1], 0, (n) => n)).rejects.toThrow(RangeError);
  });
});
```

Défauts du code fourni, et test qui les révèle (attendu dans `preuves.md`) :

| Module | Défaut | Test qui échoue |
|---|---|---|
| `store.ts` | `Object.assign` sur l'objet existant : la référence ne change jamais | « nouvel objet état » |
| `panier.ts` | `push` et `quantite += 1` modifient le tableau et la ligne existants | « sans modifier l'ancien tableau » |
| `panier.ts` | `retirer` suppose que le produit est présent (`!`) : `TypeError` sur `ligne.quantite` pour un produit absent | « retirer un produit absent » |

Le désabonnement fonctionne, `total` et `nombreArticles` sont justes, et `retirer` décrémente
correctement un produit présent : un étudiant qui écrit ces tests et les voit passer a raison de
le noter, ce n'est pas un échec. Le `!` de `retirer` est la faute à faire remarquer : il fait taire
TypeScript sans rien vérifier.

Code corrigé :

```ts
// src/store.ts
// Un store minimal (chapitre 4.1.1, « Sous le capot ») : getState, setState, subscribe.
export interface Store<T> {
  getState(): T;
  setState(maj: (etat: T) => Partial<T>): void;
  subscribe(ecouteur: () => void): () => void;
}

export function creerStore<T extends object>(initial: T): Store<T> {
  let etat = { ...initial };
  const ecouteurs = new Set<() => void>();
  return {
    getState: () => etat,
    setState(maj) {
      etat = { ...etat, ...maj(etat) }; // un NOUVEL objet : la référence change
      ecouteurs.forEach((e) => e());
    },
    subscribe(ecouteur) {
      ecouteurs.add(ecouteur);
      return () => {
        ecouteurs.delete(ecouteur);
      };
    },
  };
}
```

```ts
// src/panier.ts
import { creerStore } from './store.ts';

export interface Produit { id: number; nom: string; prix: number }
export interface Ligne { produit: Produit; quantite: number }
export interface EtatPanier { lignes: Ligne[]; codePromo: string }

export const panier = creerStore<EtatPanier>({ lignes: [], codePromo: '' });

export function ajouter(produit: Produit): void {
  panier.setState((etat) => {
    const existe = etat.lignes.some((l) => l.produit.id === produit.id);
    return {
      lignes: existe
        ? etat.lignes.map((l) => (l.produit.id === produit.id ? { ...l, quantite: l.quantite + 1 } : l))
        : [...etat.lignes, { produit, quantite: 1 }],
    };
  });
}

// Retire une unité ; la ligne disparaît à 0.
export function retirer(id: number): void {
  panier.setState((etat) => {
    const ligne = etat.lignes.find((l) => l.produit.id === id);
    if (!ligne) return {}; // produit absent : rien ne change
    if (ligne.quantite > 1) {
      return { lignes: etat.lignes.map((l) => (l.produit.id === id ? { ...l, quantite: l.quantite - 1 } : l)) };
    }
    return { lignes: etat.lignes.filter((l) => l.produit.id !== id) };
  });
}

// Sélecteurs
export const nombreArticles = (etat: EtatPanier): number =>
  etat.lignes.reduce((n, l) => n + l.quantite, 0);
export const total = (etat: EtatPanier): number =>
  etat.lignes.reduce((s, l) => s + l.produit.prix * l.quantite, 0);
```

```ts
// src/lots.ts
// B3. Applique `traiter` à chaque élément, par lots de `taille`, en rendant la main au
// navigateur entre deux lots. Renvoie les résultats dans l'ordre.
export async function traiterParLots<E, R>(
  elements: E[],
  taille: number,
  traiter: (e: E) => R,
): Promise<R[]> {
  if (!Number.isInteger(taille) || taille < 1) throw new RangeError('taille : entier ≥ 1');
  const resultats: R[] = [];
  for (let debut = 0; debut < elements.length; debut += taille) {
    for (const e of elements.slice(debut, debut + taille)) resultats.push(traiter(e));
    if (debut + taille < elements.length) {
      await new Promise<void>((resoudre) => setTimeout(resoudre, 0)); // rendre la main
    }
  }
  return resultats;
}
```

(Dans une fonction `async`, le `throw` devient une promesse rejetée : d'où `rejects.toThrow` dans
le test. Accepter `scheduler.yield()` avec un repli sur `setTimeout`.)

**B3.** Problèmes attendus (quatre suffisent) :

- **`"vitest": "latest"`, `"typescript": "*"`** : sans lockfile valable, la prochaine installation
  prend n'importe quelle version majeure, peut-être incompatible avec le code ou la configuration.
- **Outils de développement dans `dependencies`** (`vitest`, `typescript`, `@types/node`) : trompeur
  pour le lecteur, et installés pour rien par un `npm ci --omit=dev`.
- **`npx vitest` dans un script** : l'outil doit être une `devDependency` appelée par son nom ;
  `npx` téléchargerait un outil absent au lieu d'échouer.
- **`vitest` sans `run`** : dans un terminal, Vitest reste en mode surveillance et ne rend pas la
  main ; un script `test` doit lancer les tests une fois (la CI, un agent, un camarade).
- **Deux gestionnaires** : un `pnpm-lock.yaml` et un README qui dit npm. `npm install` ignorerait
  le lockfile de pnpm et en créerait un autre, qui ne fige pas les mêmes versions.
- Pas de `private: true` (publication par erreur sur le registre), pas d'`engines`.

`package.json` corrigé (choisir pnpm est aussi valable, à condition de s'y tenir et de corriger le
README) :

```json
{
  "name": "caisse-borne",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "engines": { "node": ">=22" },
  "scripts": {
    "test": "vitest run",
    "check": "tsc"
  },
  "devDependencies": {
    "@types/node": "^22.0.0",
    "typescript": "^5.7.0",
    "vitest": "^5.0.0"
  }
}
```

```bash
git rm pnpm-lock.yaml        # on garde un seul gestionnaire : npm
rm -rf node_modules
npm install                  # crée package-lock.json à partir des nouvelles plages
npm test && npm run check
git add package.json package-lock.json && git commit
```

### Barème B (/10)

| Critère | Points | Attendu |
|---|---|---|
| B1 tests du store et du panier | 2,5 | Références comparées (`not.toBe`), ancien état intact, abonnement, `retirer` (décrément, suppression à 0, produit absent), cas vide |
| Échecs relevés **avant** correction | 1,5 | `preuves.md` liste les échecs sur le code fourni, avec la cause |
| B1 corrections | 1,5 | Les trois défauts corrigés sans modifier les tests |
| B2 lots | 2 | Implémentation et trois tests, dont « rend la main » vérifié par l'ordre des tâches |
| B3 outillage | 2 | Quatre problèmes avec leur conséquence (1) ; `package.json` corrigé, `npm test` rend la main, commandes de remise à plat (1) |
| Limites | 0,5 | Deux limites justes (pas de test du rendu React, de l'interface réelle, du temps réel…) |

## Partie C : oral au poste (10 min, /4)

Trois questions (0,5 pt chacune), puis une modification en direct (2,5 pts).

- « Montrez un test qui aurait pu passer sur le code défectueux alors qu'il est censé détecter le
  défaut. Qu'est-ce qui le rend fiable ? » (Un test d'`ajouter` qui ne compare que le contenu,
  avec `toEqual`, et jamais les références.)
- « Dans React, que voyait-on à l'écran avec le store fourni ? Pourquoi le compteur se mettait-il
  à jour et pas la liste ? » (Lien avec A1.)
- « Comment sauriez-vous que l'export bloque l'interface ? Quel outil, quelle mesure ? »
  (Onglet Performance, tâches longues, INP.)
- « Un agent vous propose ce *diff* de `package.json` et de lockfile. Que relisez-vous avant
  d'accepter ? » (Les plages, la section où chaque paquet est ajouté, les scripts, l'existence et
  l'origine de chaque nouveau paquet, `npm audit`.)

**Modifications (5 min, test d'abord)** :

- Ajouter `appliquerPromo(code)` au panier (`'FESTIVAL10'` : 10 % sur le total, un code inconnu est
  refusé) : écrire le test, le voir échouer, puis coder.
- Ajouter un sélecteur `lignesTriees` (par nom), sans modifier `etat.lignes`.
- Faire que `traiterParLots` accepte une fonction `surProgression(fait, total)` appelée après
  chaque lot.

## Règles de plafonnement

1. **Tests modifiés pour passer** (attendus changés pour correspondre au code défectueux) : critère
   « B1 corrections » à 0.
2. **Aucun échec relevé avant correction** (tests écrits après) : critère « Échecs relevés » à 0 et
   B plafonnée à 6/10.
3. **`npm test` qui ne s'exécute pas** (erreur de syntaxe, import faux, `package.json` invalide) au
   rendu : B plafonnée à 4/10.
4. **Paquet installé pendant l'épreuve** : B3 à 0 (la consigne l'interdit).
5. **Code non expliqué** à l'oral : note finale plafonnée à 10/20.

## Variantes

- **Store** : remplacer le défaut d'immutabilité par un désabonnement qui ne retire rien
  (`ecouteurs.delete(() => ecouteur)`) ; le panier par une file d'attente de commandes
  (`ajouterCommande`, `servir`).
- **B3** : le `package.json` de l'exercice de 4.1.6 (« Remettre d'aplomb l'outillage d'un projet
  hérité »), si la promotion ne l'a pas traité en TP ; ou un `postcss.config.js` avec Autoprefixer
  dans un projet Vite, à justifier ou retirer.
- **A3** : d'autres versions publiées ; ajoutez une plage `1.2.x` ou une préversion citée
  (`^2.1.0-rc.0`). Recalculez avec `semver` avant de distribuer.
- **A1** : changer le sélecteur qui « voit » le changement (un `total` en nombre se met à jour, un
  objet `{ lignes, total }` jamais, ou en boucle avec Zustand 5 : 4.1.1, dernière précision).
  Rejouez la question avec React avant de distribuer.

### Variante « IA autorisée + oral » (option locale)

Au niveau 4 du livre, l'étudiant supervise un agent : cette variante l'évalue en situation. La
partie B se fait avec les outils IA de l'établissement ; le rendu est un dépôt Git (un commit
par étape, pour que l'ordre « tests, échecs relevés, correction » se lise dans l'historique) et un
`IA.md` de dix lignes au plus (outil, demande, ce qui a été gardé, refusé, vérifié). Partie A
inchangée (/6) ; **B ramenée à /6** (chaque critère multiplié par 0,6) ; **oral porté à /8 et à
20 minutes**, sans assistant :

| Oral | Points | Attendu |
|---|---|---|
| Expliquer un bloc désigné | 3 | Un test de B1 ou la fonction de B2 : ce qu'il vérifie, pourquoi il aurait échoué sur le code fourni, ce qui casse si on retire une ligne désignée |
| Modifier en direct | 3 | Une des modifications de la partie C, test d'abord, sur le code rendu |
| `IA.md` et refus | 2 | « Qu'avez-vous refusé à l'agent, et comment l'avez-vous vu ? » ; un test modifié pour passer, repéré et restauré, vaut les 2 points ; la question sur le *diff* de `package.json` (partie C) peut servir de support |

Les plafonds 1 et 2 (tests modifiés pour passer, aucun échec relevé avant correction) restent
valables et se vérifient dans l'historique. Prévoir un second examinateur ou une séance d'oral à
part. *Diffs* d'agent à relire pour s'entraîner ou varier la question : [banque de diffs](banque-diffs/).
