# R4.DWeb-DI.07 Développement front (S4 ; R4.DWeb-DI.06 au PN 2022) : épreuve, sujet, corrigé, barème

Contenu réservé aux enseignants, non publié (voir [README](README.md)).

> **Passage au PN 2027 (lot 3) :** ce fichier s'appelait `r4-dweb-di-06-examen.md` : au PN 2027, le
> développement front est R4.DWeb-DI.07 (15 h dont 10 de TP, AC24.01, AC24.04 et AC24.05), et
> R4.DWeb-DI.06 désigne le déploiement de services. Le sujet a été écrit pour le front de 2022, qui
> comprenait le groupe 4.4 : les questions A4 à A6 et les questions d'oral sur 4.4.1 et 4.4.3
> relèvent désormais de R4.DWeb-DI.05 (dispositifs interactifs « créatifs », compétence Créer) ;
> retirez-les ou évaluez-les dans cette ressource. 4.1.3 Tests et 4.1.4 Design systems sont hors du
> plan de R4.DWeb-DI.07 (outil de la SAÉ 4.DWeb-DI.01, complément) : la partie B « tests d'abord »
> suppose que 4.1.3 a été traité dans les heures de la SAÉ. Le sujet n'évalue pas encore
> l'outillage front (4.1.6 : npm, PostCSS) : à ajouter. Durée à ramener à 2 h (plan de séances).

| | |
|---|---|
| **Ressource** | R4.DWeb-DI.07 Développement front (PN 2027 : AC24.01, AC24.04, AC24.05 ; au PN 2022 : R4.DWeb-DI.06, AC24.01 et AC24.03) |
| **Chapitres évalués** | 4.1.1 State management · 4.1.2 Performance · 4.1.3 Tests · 4.1.4 Design systems · 4.4.1 Mini-jeu en Canvas · 4.4.2 Entrées et capteurs · 4.4.3 Premiers pas en 3D |
| **Format** | Prédiction sur papier (30 min) ; « tests d'abord » sur machine : écrire les tests d'un code fourni, trouver ses défauts, le corriger (1 h 45) ; oral au poste (15 min) |
| **Durée totale** | 2 h 15 de composition, plus 15 min d'oral |
| **Note** | /20 : A papier /6, B machine /10, C oral /4 |

## Conditions

- **Documents autorisés** : le livre, MDN, la documentation de Vitest et du framework. **IA non
  autorisée.**
- **Pourquoi** : le S4 est au niveau 4 de l'usage de l'IA dans le livre (« Spécifier et superviser
  un agent ») : écrire les critères d'acceptation et les tests **avant** de déléguer. L'activité
  « Générer des tests avec l'IA » de 4.1.3 suppose de savoir juger un test : ce qu'il prouve, ce
  qu'il laisse passer. Cette épreuve demande d'écrire seul les tests qui trouvent des défauts réels,
  puis de corriger : c'est la compétence que l'on mobilise quand on supervise un agent.
- **Postes** : Node.js LTS, projet fourni avec `node_modules` (Vitest installé). Aucune page à
  afficher : tout le code est de la logique pure, testable sans navigateur.
- **Rendu** : `src/`, les fichiers `*.test.ts`, `preuves.md`.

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

**A2 (1 pt).** Associez chaque symptôme à une Core Web Vital (LCP, CLS, INP) et à un levier :

1. La page d'accueil saute quand la grande image d'en-tête arrive.
2. Cliquer sur « Exporter » gèle l'interface une seconde.
3. L'image d'en-tête, visible dès l'arrivée, est chargée avec `loading="lazy"` et apparaît
   tard.

**A3 (1 pt).** Ce test passe. Que prouve-t-il ? Écrivez **un** test qui distingue une remise de
10 % d'une remise de 10 €.

```ts
// appliquerRemise(prix, pourcentage)
it('applique une remise de 10 %', () => {
  expect(appliquerRemise(100, 10)).toBe(90);
});
```

**A4 (1 pt).** Avec le test AABB du chapitre 4.4.1
(`a.x < b.x + b.l && a.x + a.l > b.x && a.y < b.y + b.h && a.y + a.h > b.y`) et
`joueur = { x: 0, y: 0, l: 10, h: 10 }`, que renvoient :

```ts
chevauche(joueur, { x: 9,  y: 9,   l: 5, h: 5 });
chevauche(joueur, { x: 0,  y: 10,  l: 10, h: 10 });
chevauche(joueur, { x: -3, y: -3,  l: 20, h: 20 });
```

**A5 (0,75 pt).** Un jeu déplace le joueur de `vitesse` pixels **à chaque image**. Sur un écran à
120 Hz, que se passe-t-il ? Avec la correction `x += vitesse * dt` sans borne sur `dt`, que se
passe-t-il quand on revient sur l'onglet après 3 secondes ailleurs ?

**A6 (0,75 pt).** Un canvas Three.js occupe un rectangle de 600 × 300 pixels, en haut à gauche de
la page. Un clic a lieu en (150, 225) dans ce rectangle. Quelles coordonnées normalisées passer au
lancer de rayon ?

### Réponses attendues (A)

A1 a été rejoué avec React 19 (jsdom, `useSyncExternalStore`) ; A3 à A6 exécutés.

| | Réponse | Chapitre |
|---|---|---|
| A1 | Seul **`Entete`** se re-rend : il affiche « 1 article(s) », mais la liste de `Resume` reste **vide**. Le store **modifie** l'objet état et le tableau `lignes` au lieu d'en créer de nouveaux : la référence lue par `Resume` est la même, `Object.is` dit « rien n'a changé ». `Entete` calcule un **nombre**, qui, lui, a changé. Corriger : `etat = { ...etat, ...maj(etat) }` dans le store, et un nouveau tableau dans `ajouter` (`[...lignes, …]`, `map` avec `{ ...l, quantite: l.quantite + 1 }`) | 4.1.1 « Sous le capot », « L'immutabilité n'est pas une option » |
| A2 | 1. CLS : `width` et `height` sur l'image (ou `aspect-ratio`). 2. INP : découper le travail et rendre la main (ou en faire moins). 3. LCP : chargement normal (pas de `lazy` sur l'image principale), voire `fetchpriority="high"` | 4.1.2 « Les Core Web Vitals », « Les leviers » |
| A3 | Rien qui distingue 10 % de 10 € : sur 100, c'est la même chose. `expect(appliquerRemise(200, 10)).toBe(180)` (une remise fausse en euros donnerait 190) | 4.1.3, « À vous : faire passer les tests au vert » |
| A4 | `true` (chevauchement d'un pixel sur 1 × 1) ; `false` (bord commun) ; `true` (le joueur est contenu) | 4.4.1 « Collisions : le test AABB » |
| A5 | Le jeu va **deux fois plus vite** qu'à 60 Hz. Sans borne, `dt` vaut 3 : le joueur se « téléporte » de `3 × vitesse` pixels et peut traverser un obstacle. Borner `dt` (0,1 s dans le livre) | 4.4.1 « La boucle de jeu » |
| A6 | x = 150 / 600 × 2 − 1 = **−0,5** ; y = −(225 / 300 × 2 − 1) = **−0,5** (le signe moins retourne l'axe : le bas du canvas vaut −1) | 4.4.3 « Interagir : le lancer de rayon » |

Barème : A1 0,5 composants, 0,5 explication par les références, 0,5 correction ; A2 0,33 par
symptôme ; A3 0,5 + 0,5 ; A4 0,33 par appel ; A5 et A6 0,75.

## Partie B : tests d'abord (machine, 1 h 45, /10)

### Matériel distribué : le projet `caisse-et-jeu/`

Deux modules d'une borne interactive de festival : un panier (store maison) et un mini-jeu
d'attente. Un troisième module est à écrire. **Le code fourni contient des défauts.** Vous ne
savez ni combien ni où.

`package.json`
```json
{
  "name": "caisse-et-jeu",
  "private": true,
  "type": "module",
  "scripts": { "test": "vitest", "check": "tsc" },
  "devDependencies": { "typescript": "^5.7.0", "vitest": "^5.0.0", "@types/node": "^22.0.0" }
}
```

`tsconfig.json` : celui de R2.12 (`ES2023`, `strict`, `allowImportingTsExtensions`), avec
`"include": ["src"]`.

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

// Sélecteurs
export const nombreArticles = (etat: EtatPanier): number =>
  etat.lignes.reduce((n, l) => n + l.quantite, 0);
export const total = (etat: EtatPanier): number =>
  etat.lignes.reduce((s, l) => s + l.produit.prix * l.quantite, 0);
```

`src/jeu.ts`
```ts
export interface Rect { x: number; y: number; l: number; h: number }
export type Ecran = 'accueil' | 'jeu' | 'pause' | 'fin';
export interface EtatJeu { ecran: Ecran; joueur: Rect; vitesse: number; score: number }

export const LARGEUR = 480;

// Temps écoulé en secondes depuis l'image précédente.
export function calculerDt(maintenant: number, precedent: number | null): number {
  return (maintenant - (precedent ?? maintenant)) / 1000;
}

// Deux rectangles alignés sur les axes se chevauchent-ils ?
export function chevauche(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.l && a.x + a.l > b.x && a.y < b.y + b.h;
}

// Fait avancer le jeu : `touches` contient les e.code enfoncés ; vitesse en pixels par seconde.
export function mettreAJour(etat: EtatJeu, touches: Set<string>, dt: number): EtatJeu {
  let x = etat.joueur.x;
  if (touches.has('ArrowLeft')) x -= etat.vitesse;
  if (touches.has('ArrowRight')) x += etat.vitesse;
  return { ...etat, joueur: { ...etat.joueur, x } };
}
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

### Énoncé

> **Règle de l'épreuve : les tests d'abord.** Pour chaque module, écrivez les tests à partir de la
> spécification ci-dessous, lancez-les sur le code **tel qu'il est fourni**, et notez dans
> `preuves.md` quels tests échouent et pourquoi. Ensuite seulement, corrigez le code. Ne modifiez
> pas un test pour le faire passer.
>
> Spécification :
>
> - **Store** : `setState` produit un **nouvel** objet état (l'ancien n'est pas modifié) ; les
>   abonnés sont prévenus à chaque `setState` ; un abonné retiré ne l'est plus.
> - **Panier** : `ajouter` crée une ligne ou incrémente la quantité, **sans modifier** le tableau
>   de lignes précédent ; `nombreArticles` et `total` sont justes, y compris pour un panier vide.
> - **Jeu** : `calculerDt` vaut 0 à la première image et ne dépasse jamais 0,1 s ; `chevauche`
>   suit le test AABB (deux rectangles qui se touchent par un bord ne se chevauchent pas) ;
>   `mettreAJour` déplace le joueur de `vitesse × dt` pixels, le garde dans `[0, LARGEUR − l]`,
>   ne fait rien hors de l'écran `jeu`, et ne modifie pas l'état reçu.
> - **Lots (B3)** : écrivez `traiterParLots` **et** ses tests : tout est traité, dans l'ordre ; une
>   autre tâche programmée avec `setTimeout(…, 0)` avant l'appel s'exécute **entre** deux lots ;
>   liste vide ; taille invalide (`RangeError`).
>
> Dans `preuves.md` : le tableau « test → défaut trouvé → correction », et deux lignes sur ce que
> vos tests ne couvrent pas.

### Corrigé (B)

Les tests ci-dessous ont été exécutés avec Vitest 5 : sur le code fourni, **10 échouent sur 20** ;
après correction, les 20 passent.

```ts
// src/tous.test.ts (un fichier par module est aussi accepté)
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { creerStore } from './store.ts';
import { panier, ajouter, nombreArticles, total } from './panier.ts';
import { calculerDt, chevauche, mettreAJour, LARGEUR } from './jeu.ts';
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
    const retirer = s.subscribe(ecouteur);
    s.setState(() => ({ n: 1 }));
    retirer();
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
    expect(lignesAvant[0].quantite).toBe(1);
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
});

describe('jeu', () => {
  const base = { ecran: 'jeu' as const, joueur: { x: 100, y: 300, l: 20, h: 20 }, vitesse: 200, score: 0 };
  it.each([
    [0, null, 0],
    [1016, 1000, 0.016],
    [4000, 1000, 0.1],
  ])('calculerDt(%d, %s) = %d', (m, p, attendu) => {
    expect(calculerDt(m, p)).toBeCloseTo(attendu);
  });
  it.each([
    [{ x: 10, y: 0, l: 10, h: 10 }, false],   // bord commun : pas de chevauchement
    [{ x: 4, y: 4, l: 2, h: 2 }, true],       // contenu
    [{ x: 5, y: 20, l: 10, h: 10 }, false],   // en dessous
    [{ x: 5, y: -20, l: 10, h: 10 }, false],  // au-dessus
    [{ x: -5, y: 5, l: 10, h: 10 }, true],    // chevauche à gauche
  ])('chevauche(joueur, %o) = %s', (b, attendu) => {
    expect(chevauche({ x: 0, y: 0, l: 10, h: 10 }, b)).toBe(attendu);
  });
  it('avance de vitesse × dt', () => {
    expect(mettreAJour(base, new Set(['ArrowRight']), 0.5).joueur.x).toBe(200);
  });
  it('ne sort pas de l’aire de jeu', () => {
    expect(mettreAJour(base, new Set(['ArrowLeft']), 1).joueur.x).toBe(0);
    const auBord = { ...base, joueur: { ...base.joueur, x: LARGEUR - 25 } };
    expect(mettreAJour(auBord, new Set(['ArrowRight']), 0.1).joueur.x).toBe(LARGEUR - 20);
  });
  it('en pause, rien ne bouge', () => {
    const e = { ...base, ecran: 'pause' as const };
    expect(mettreAJour(e, new Set(['ArrowRight']), 0.1)).toBe(e);
  });
  it('ne modifie pas l’état reçu', () => {
    const copie = structuredClone(base);
    mettreAJour(base, new Set(['ArrowRight']), 0.1);
    expect(base).toEqual(copie);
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
| `jeu.ts` | `calculerDt` sans borne à 0,1 s | `calculerDt(4000, 1000)` |
| `jeu.ts` | `chevauche` oublie la 4e condition (`a.y + a.h > b.y`) | cas « en dessous » |
| `jeu.ts` | Vitesse appliquée par image, sans `dt` | « avance de vitesse × dt » |
| `jeu.ts` | Pas de bornes `[0, LARGEUR − l]` | « ne sort pas de l'aire de jeu » |
| `jeu.ts` | Aucun contrôle de l'écran | « en pause, rien ne bouge » |

Le désabonnement fonctionne (le test passe d'emblée), `calculerDt` donne bien 0 à la première
image, `mettreAJour` ne modifie pas l'état reçu : un étudiant qui écrit ces tests et les voit
passer a raison de le noter, ce n'est pas un échec.

Code corrigé :

```ts
// src/store.ts (setState et subscribe)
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
// src/panier.ts (ajouter)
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
```

```ts
// src/jeu.ts
export function calculerDt(maintenant: number, precedent: number | null): number {
  if (precedent === null) return 0;
  return Math.min((maintenant - precedent) / 1000, 0.1);
}

export function chevauche(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.l && a.x + a.l > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function mettreAJour(etat: EtatJeu, touches: Set<string>, dt: number): EtatJeu {
  if (etat.ecran !== 'jeu') return etat;
  let x = etat.joueur.x;
  if (touches.has('ArrowLeft')) x -= etat.vitesse * dt;
  if (touches.has('ArrowRight')) x += etat.vitesse * dt;
  x = Math.max(0, Math.min(LARGEUR - etat.joueur.l, x));
  return { ...etat, joueur: { ...etat.joueur, x } };
}
```

```ts
// src/lots.ts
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

(Dans une fonction `async`, le `throw` devient une promesse rejetée : d'où
`rejects.toThrow` dans le test. Accepter `scheduler.yield()` avec un repli sur `setTimeout`.)

### Barème B (/10)

| Critère | Points | Attendu |
|---|---|---|
| Tests du store et du panier | 2 | Références comparées (`not.toBe`), ancien état intact, abonnement, cas vide |
| Tests du jeu | 2,5 | Tableau de cas AABB avec bord commun et les quatre côtés, `dt` (première image, borne), déplacement, bornes, écran, non-mutation |
| Échecs relevés **avant** correction | 1,5 | `preuves.md` liste les échecs sur le code fourni, avec la cause |
| Corrections | 2 | Les sept défauts corrigés sans modifier les tests |
| B3 lots | 1,5 | Implémentation et trois tests, dont « rend la main » vérifié par l'ordre des tâches |
| Limites | 0,5 | Deux limites justes (pas de test du rendu React, du canvas, des vraies touches, du temps réel…) |

## Partie C : oral au poste (15 min, /4)

- « Montrez un test qui aurait pu passer sur le code défectueux alors qu'il est censé détecter le
  défaut. Qu'est-ce qui le rend fiable ? » (Un test de `chevauche` sans le cas « en dessous ».)
- « Dans React, que voyait-on à l'écran avec le store fourni ? Pourquoi le compteur se mettait-il
  à jour et pas la liste ? » (Lien avec A1.)
- « Comment sauriez-vous que l'export bloque l'interface ? Quel outil, quelle mesure ? »
  (Onglet Performance, tâches longues, INP.)
- « Votre jeu se joue-t-il au clavier seul ? Que faites-vous si `prefers-reduced-motion` est
  activé ? Et quand l'onglet est caché ? » (4.4.1 « Un jeu accessible », « Mettre en pause ».)
- « Vous ajoutez un thème sombre à la borne : quelle couche de tokens change ? » (4.1.4 : les
  tokens sémantiques pointent vers d'autres primitifs ; les composants ne changent pas.)

**Modifications (5 min, test d'abord)** :

- Ajouter `retirer(id)` au panier (décrémente, supprime la ligne à 0) : écrire le test, le voir
  échouer, puis coder.
- Ajouter le déplacement vertical au jeu, borné à la hauteur.
- Faire que `traiterParLots` accepte une fonction `surProgression(fait, total)` appelée après
  chaque lot.

## Règles de plafonnement

1. **Tests modifiés pour passer** (attendus changés pour correspondre au code défectueux) : critère
   « Corrections » à 0.
2. **Aucun échec relevé avant correction** (tests écrits après) : critère « Échecs relevés » à 0 et
   B plafonnée à 6/10.
3. **`npm test` qui ne s'exécute pas** (erreur de syntaxe, import faux) au rendu : B plafonnée à
   4/10.
4. **Code non expliqué** à l'oral : note finale plafonnée à 10/20.

## Variantes

- **Store** : remplacer le défaut d'immutabilité par un désabonnement qui ne retire rien
  (`ecouteurs.delete(() => ecouteur)`) ; le panier par une file d'attente de commandes
  (`ajouterCommande`, `servir`).
- **Jeu** : remplacer `chevauche` par une collision cercle-rectangle, ou `mettreAJour` par une
  machine à états des écrans (`accueil` → `jeu` → `pause` → `fin`) avec des transitions interdites
  à tester (4.4.1, « Une machine à états »).
- **Entrées** : remplacer le module jeu par la normalisation des Pointer Events (`pointerId`
  multiple, `pointercancel`) ou par la conversion des coordonnées normalisées du lancer de rayon
  (4.4.3), avec la même règle « tests d'abord ».
- **A1** : changer le sélecteur qui « voit » le changement (un `total` en nombre se met à jour, un
  objet `{ lignes, total }` jamais, ou en boucle avec Zustand 5 : 4.1.1, dernière précision).
  Rejouez la question avec React avant de distribuer.
