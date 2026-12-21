# R2.12 Développement web (S2) : épreuve, sujet, corrigé, barème

Contenu réservé aux enseignants, non publié (voir [README](README.md)).

Conforme au PN 2027 (lot 6 : relecture des sujets du S1 et du S2, décembre 2026) : codes, intitulés et
renvois aux chapitres vérifiés ; partie A recompilée et réexécutée, projet de la partie B
réinstallé et corrigé rejoué (mêmes résultats). Le kata de 2.4.4, sorti du plan, n'est plus
cité ; une question d'oral porte sur le versionnement, que le PN 2027 ajoute à la ressource.
**Placement** : le plan de R2.12 (index de la partie 2) ne réserve pas de créneau pour cette
épreuve de 2 h 20 ; elle se place selon l'organisation locale (voir « Durée totale »).

| | |
|---|---|
| **Ressource** | R2.12 Développement Web, PN 2027 (20 h dont 15 de TP) ; AC14.03 « Générer des vues à partir de données structurées », avec les « compléments algorithmiques » et le MVC de la fiche ; la partie SQL touche aussi AC14.05 « Modéliser les données d'un site web », porté par R2.13 Système d'information. Le versionnement (2.5.1, 2.5.2) est évalué à l'oral ; la documentation générée par IA (séance SV5) relève d'AC14.02, évalué en SAÉ 2.01, pas ici. Au PN 2022 : R2.13 |
| **Chapitres évalués** | 2.2.1 à 2.2.4 TypeScript · 2.4.1 à 2.4.3 Algorithmique (le kata de 2.4.4 est hors plan) · 2.6.1 Un premier serveur · 2.6.2 Modéliser et stocker · à l'oral, 2.5.1 Git au quotidien et mise en ligne |
| **Format** | Prédiction sur papier (35 min) ; programmation sur machine dans un projet fourni (1 h 45) ; oral au poste (10 min par étudiant, pendant la partie B) |
| **Durée totale** | 2 h 20 de composition, oral compris dans la partie B. Le plan de 20 h n'a pas de créneau pour l'épreuve : elle se place sur un créneau d'examen de l'établissement, hors des heures de la ressource, ou sur ces heures en retirant une séance du plan ; le choix revient à l'équipe |
| **Note** | /20 : A papier /6, B machine /10, C oral /4 |

## Conditions

- **Documents autorisés** : le livre, MDN, la documentation de TypeScript, d'Express et de
  better-sqlite3. **IA non autorisée**, y compris l'autocomplétion par IA de l'éditeur
  (désactivez-la sur les postes).
- **Pourquoi** : le S2 du livre est au niveau 2 (« Prédire avant d'exécuter ») de l'usage de l'IA.
  L'épreuve mesure justement la prédiction (erreurs de type, ordre d'un tri, trace d'une
  récursion, résultat d'une jointure) et la capacité à écrire seul une validation, un algorithme
  et une requête préparée. Les activités IA des chapitres 2.6.1 (« Faire écrire la validation, la
  prouver vous-même ») et 2.6.2 s'entraînent à vérifier du code généré ; l'examen vérifie que
  l'étudiant a les moyens de cette vérification.
- **Postes** : Node.js LTS, le projet de départ **avec `node_modules` déjà installé** (copiez le
  dossier après un `npm install` fait par l'enseignant : pas de réseau nécessaire pendant
  l'épreuve). Vérifiez avant l'épreuve que `npm run check`, `npm run db:init` et `npm run dev`
  fonctionnent sur un poste.
- **Oral** : pendant la partie B, au poste. En 1 h 45, un examinateur fait passer dix étudiants ;
  au-delà, prévoyez un second examinateur.
- **Rendu** : le dossier `src/` et `schema.sql`, sans `node_modules` ni `materiautheque.db`.

## Partie A : prédire (papier, 35 min, /6)

**A1 (1,5 pt).** `tsc` est lancé en mode `strict` sur ce fichier. Quelles lignes sont refusées ?
Pour chacune, dites pourquoi en une phrase et proposez une correction.

```ts
interface Materiel {
  id: number;
  nom: string;
  caution?: number;
}

const micro: Materiel = { id: 1, nom: 'Zoom H5' };              // ligne 7
const total = micro.caution + 10;                               // ligne 8
const ids: number[] = [1, 2, '3'];                              // ligne 9
let etat: 'libre' | 'emprunte' = 'libre';                       // ligne 10
etat = 'perdu';                                                 // ligne 11
const trouve = [micro].find((m) => m.id === 2);                 // ligne 12
console.log(trouve.nom);                                        // ligne 13
function caution(m: Materiel): number {                         // ligne 14
  return m.caution ?? 0;                                        // ligne 15
}
const brut: unknown = JSON.parse('{"id": 3}');                  // ligne 17
console.log(brut.id);                                           // ligne 18
```

**A2 (0,5 pt).** Ce code compile-t-il ? Si non, quelle ligne est signalée, et que faut-il
ajouter ?

```ts
type Evenement =
  | { type: 'emprunt'; materielId: number; emprunteur: string }
  | { type: 'retour'; materielId: number }
  | { type: 'perte'; materielId: number; montant: number };

function decrire(e: Evenement): string {
  switch (e.type) {
    case 'emprunt':
      return `${e.emprunteur} emprunte ${e.materielId}`;
    case 'retour':
      return `retour de ${e.materielId}`;
    default: {
      const jamais: never = e;
      return jamais;
    }
  }
}
```

**A3 (1,5 pt).** Qu'affiche ce programme, dans l'ordre ?

```ts
function compter(n: number): number {
  console.log('entrée', n);
  if (n === 0) return 0;
  const r = 1 + compter(n - 1);
  console.log('sortie', n, r);
  return r;
}
compter(3);

const prix = [30, 4, 200, 15];
const tries = prix.sort();
console.log(prix, tries === prix);
console.log([30, 4, 200, 15].toSorted((a, b) => a - b));
```

**A4 (1,5 pt).** Avec ces tables (extrait de la base de l'épreuve) :

```
materiels                                   emprunts
id | nom               | categorie          id | materiel_id | emprunteur   | debut      | fin
 1 | Zoom H5           | son                 1 | 1           | Inès Martin  | 2027-03-01 | 2027-03-04
 3 | Canon EOS R50     | image               2 | 3           | Hugo Bernard | 2027-03-02 | NULL
 4 | Trépied Manfrotto | image               3 | 5           | Inès Martin  | 2027-03-03 | NULL
 5 | Éclairage LED 1x1 | lumière             4 | 1           | Léo Petit    | 2027-03-05 | NULL
 6 | Casque Sony MDR   | son                 5 | 6           | Hugo Bernard | 2027-02-20 | 2027-02-22
 7 | écran de contrôle | image
```

1. Donnez le résultat de :
   ```sql
   SELECT m.nom, e.emprunteur
   FROM materiels m JOIN emprunts e ON e.materiel_id = m.id
   WHERE m.categorie = 'son'
   ORDER BY e.debut;
   ```
2. Donnez le résultat de `SELECT nom FROM materiels WHERE categorie = 'image' ORDER BY nom;`.
   Est-ce l'ordre qu'attend un utilisateur francophone ? Où corrigeriez-vous ?

**A5 (1 pt).** Dans un serveur Express, on déclare dans cet ordre :

```ts
app.get('/api/materiels/:id', materiels.detail);        // cherche Number(req.params.id) en base
app.get('/api/materiels/disponibles', materiels.disponibles);
```

Que répond `GET /api/materiels/disponibles` (statut et corps, sachant que `detail` répond
`404 { erreur: 'Matériel introuvable' }` quand il ne trouve rien) ? Pourquoi ? Quel est le type
de `req.params.id` ?

### Réponses attendues (A)

Sorties obtenues en compilant avec `tsc` 5.9 (`strict`) et en exécutant le code (Node 22,
better-sqlite3, Express 5). Revérifiées en décembre 2026 (TypeScript 5.9.3, better-sqlite3 13.2,
Express 5.3) : `tsc` signale exactement les lignes 8, 9, 11, 13, 18 de A1 et la ligne du `never`
de A2.

| | Réponse | Chapitre |
|---|---|---|
| A1 | Refusées : **8** (`micro.caution` peut être `undefined` : `(micro.caution ?? 0) + 10`) ; **9** (`'3'` n'est pas un `number`) ; **11** (`'perdu'` n'est pas dans l'union) ; **13** (`find` renvoie `Materiel \| undefined` : garde `if (trouve)` ou `?.`) ; **18** (`unknown` interdit l'accès sans vérification : fonction de garde). Acceptées : 7 (`caution` optionnelle), 12, 15 (`??` traite `undefined`), 17 | 2.2.1 « `any` : à proscrire. `unknown` : à préférer » ; 2.2.2 « Propriétés optionnelles », « Le narrowing » ; 2.2.4 « Valider avec une fonction de garde » |
| A2 | Non : la ligne `const jamais: never = e;` est signalée (le cas `'perte'` n'est pas traité, `e` y vaut encore la variante `perte`). Ajouter `case 'perte': return …` | 2.2.2 « L'exhaustivité avec `never` » |
| A3 | `entrée 3`, `entrée 2`, `entrée 1`, `entrée 0`, `sortie 1 1`, `sortie 2 2`, `sortie 3 3` ; puis `[15, 200, 30, 4] true` (tri **textuel**, sur place, même tableau) ; puis `[4, 15, 30, 200]` | 2.4.3 « La pile d'appels » ; 2.4.2 « sort et le comparateur », « toSorted » |
| A4.1 | `Casque Sony MDR, Hugo Bernard` ; `Zoom H5, Inès Martin` ; `Zoom H5, Léo Petit` (le Zoom apparaît deux fois : une ligne par emprunt) | 2.6.2 « Croiser : JOIN » |
| A4.2 | `Canon EOS R50`, `Trépied Manfrotto`, `écran de contrôle` : SQLite compare les octets, la minuscule accentuée passe après les majuscules. Non. Trier côté TypeScript avec `localeCompare(…, 'fr')`, ou normaliser la casse à la saisie ; accepter `COLLATE NOCASE` avec la remarque qu'il ne gère pas les accents | 2.4.2 « Trier du texte : localeCompare » |
| A5 | `404 {"erreur":"Matériel introuvable"}` : Express essaie les routes dans l'ordre ; `/:id` capture `disponibles`, `Number('disponibles')` vaut `NaN`, rien n'est trouvé. `req.params.id` est une `string`. Correction : déclarer la route fixe en premier | 2.6.1 « Une première route » et le quiz sur l'ordre des routes |

Barème : A1 0,3 par ligne refusée bien identifiée et expliquée, −0,3 par ligne acceptée déclarée
refusée (minimum 0) ; A2 0,5 ; A3 0,5 pour la récursion, 0,5 pour `sort`, 0,5 pour `toSorted` ;
A4 0,75 chacune ; A5 0,5 statut et cause, 0,5 type et correction.

## Partie B : programmer (machine, 1 h 45, /10)

### Matériel distribué : le projet `materiautheque-api/`

La matériauthèque du département prête du matériel audiovisuel. Une partie de l'API existe.

`package.json`
```json
{
  "name": "materiautheque-api",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "check": "tsc",
    "db:init": "tsx src/init-db.ts",
    "test": "tsx src/tests.ts"
  },
  "dependencies": { "better-sqlite3": "^13.0.0", "express": "^5.0.0" },
  "devDependencies": { "@types/better-sqlite3": "^7.6.0", "@types/express": "^5.0.0", "@types/node": "^22.0.0", "tsx": "^4.0.0", "typescript": "^5.7.0" }
}
```

`tsconfig.json` (celui du chapitre 2.6.1, avec `ES2023` pour `toSorted`)
```json
{
  "compilerOptions": {
    "target": "ES2023",
    "lib": ["ES2023"],
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "noEmit": true,
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "skipLibCheck": true
  },
  "include": ["src"]
}
```

`schema.sql`
```sql
DROP TABLE IF EXISTS emprunts;
DROP TABLE IF EXISTS materiels;

CREATE TABLE materiels (
  id        INTEGER PRIMARY KEY,
  nom       TEXT    NOT NULL,
  categorie TEXT    NOT NULL,
  caution   INTEGER NOT NULL CHECK (caution >= 0)
);

CREATE TABLE emprunts (
  id          INTEGER PRIMARY KEY,
  materiel_id INTEGER NOT NULL REFERENCES materiels(id),
  emprunteur  TEXT    NOT NULL,
  debut       TEXT    NOT NULL,
  fin         TEXT              -- NULL tant que le matériel n'est pas rendu
);

INSERT INTO materiels (id, nom, categorie, caution) VALUES
  (1, 'Zoom H5',            'son',    150),
  (2, 'Rode NT-USB',        'son',    80),
  (3, 'Canon EOS R50',      'image',  400),
  (4, 'Trépied Manfrotto',  'image',  60),
  (5, 'Éclairage LED 1x1',  'lumière', 120),
  (6, 'Casque Sony MDR',    'son',    40),
  (7, 'écran de contrôle',  'image',  200);

INSERT INTO emprunts (materiel_id, emprunteur, debut, fin) VALUES
  (1, 'Inès Martin',  '2027-03-01', '2027-03-04'),
  (3, 'Hugo Bernard', '2027-03-02', NULL),
  (5, 'Inès Martin',  '2027-03-03', NULL),
  (1, 'Léo Petit',    '2027-03-05', NULL),
  (6, 'Hugo Bernard', '2027-02-20', '2027-02-22');
```

`src/db.ts`
```ts
import Database from 'better-sqlite3';

export const db = new Database('materiautheque.db');
db.pragma('foreign_keys = ON');
```

`src/init-db.ts`
```ts
import { readFileSync } from 'node:fs';
import { db } from './db.ts';

db.exec(readFileSync('schema.sql', 'utf8'));
console.log('Base initialisée :', db.prepare('SELECT COUNT(*) AS n FROM materiels').get());
```

`src/types.ts`
```ts
export interface Materiel {
  id: number;
  nom: string;
  categorie: string;
  caution: number;
}

export interface Emprunt {
  id: number;
  materiel_id: number;
  emprunteur: string;
  debut: string;
  fin: string | null;
}

/** Une catégorie peut contenir des matériels et des sous-catégories. */
export interface Rayon {
  nom: string;
  materiels: string[];
  sousRayons: Rayon[];
}
```

`src/validation.ts` (départ)
```ts
export type Resultat<T> =
  | { ok: true; valeur: T }
  | { ok: false; erreurs: string[] };

export interface NouvelEmprunt {
  materielId: number;
  emprunteur: string;
}

// B2. Valide le corps de POST /api/emprunts.
// materielId : entier strictement positif ; emprunteur : chaîne de 3 à 60 caractères après trim.
export function validerEmprunt(corps: unknown): Resultat<NouvelEmprunt> {
  // à écrire
}
```

`src/algos.ts` (départ)
```ts
import type { Materiel, Rayon } from './types.ts';

// B1.a Nombre de matériels par catégorie.
export function compterParCategorie(materiels: Materiel[]): Record<string, number> {
  // à écrire
}

// B1.b Trié par catégorie, puis par nom, en ordre alphabétique français, sans modifier l'entrée.
export function trierMateriels(materiels: Materiel[]): Materiel[] {
  // à écrire
}

// B1.c Nombre total de matériels d'un rayon, sous-rayons compris (récursif).
export function compterDansRayon(rayon: Rayon): number {
  // à écrire
}
```

`src/models/materiels.ts` (départ)
```ts
import { db } from '../db.ts';
import type { Emprunt, Materiel } from '../types.ts';

export function listerMateriels(): Materiel[] {
  return db.prepare('SELECT id, nom, categorie, caution FROM materiels ORDER BY id').all() as Materiel[];
}

export function trouverMateriel(id: number): Materiel | undefined {
  return db.prepare('SELECT id, nom, categorie, caution FROM materiels WHERE id = ?').get(id) as
    | Materiel
    | undefined;
}

// B3.a Matériels sans emprunt en cours (fin IS NULL), triés par nom.
export function listerDisponibles(): Materiel[] {
  // à écrire
}

// B3.b Vrai si le matériel a un emprunt en cours.
export function estEmprunte(materielId: number): boolean {
  // à écrire
}

export function ajouterEmprunt(materielId: number, emprunteur: string, debut: string): Emprunt {
  const info = db
    .prepare('INSERT INTO emprunts (materiel_id, emprunteur, debut, fin) VALUES (?, ?, ?, NULL)')
    .run(materielId, emprunteur, debut);
  return { id: Number(info.lastInsertRowid), materiel_id: materielId, emprunteur, debut, fin: null };
}
```

`src/controllers/materiels.ts` (départ)
```ts
import type { Request, Response } from 'express';
import * as modele from '../models/materiels.ts';
import { validerEmprunt } from '../validation.ts';

export function liste(req: Request, res: Response): void {
  res.json(modele.listerMateriels());
}

export function disponibles(req: Request, res: Response): void {
  res.json(modele.listerDisponibles());
}

export function detail(req: Request, res: Response): void {
  const materiel = modele.trouverMateriel(Number(req.params.id));
  if (!materiel) {
    res.status(404).json({ erreur: 'Matériel introuvable' });
    return;
  }
  res.json(materiel);
}

// B4. POST /api/emprunts
export function emprunter(req: Request, res: Response): void {
  // à écrire
}
```

`src/server.ts`
```ts
import express from 'express';
import * as materiels from './controllers/materiels.ts';

export const app = express();
app.use(express.json());

app.get('/api/materiels', materiels.liste);
app.get('/api/materiels/disponibles', materiels.disponibles);
app.get('/api/materiels/:id', materiels.detail);
app.post('/api/emprunts', materiels.emprunter);

if (process.env.NODE_ENV !== 'test') {
  app.listen(3000, () => console.log('Serveur sur http://localhost:3000'));
}
```

`src/tests.ts` (départ)
```ts
import { compterParCategorie, trierMateriels, compterDansRayon } from './algos.ts';
import { validerEmprunt } from './validation.ts';

// B5. Écrivez ici vos tests avec console.assert (voir l'énoncé).
```

### Énoncé

> Lancez `npm run db:init`, puis `npm run dev`. Les routes `GET /api/materiels` et
> `GET /api/materiels/:id` fonctionnent. Complétez le projet **sans modifier les signatures** ni
> `schema.sql`. `npm run check` doit passer sans erreur à la fin : une fonction qui ne compile pas
> ne rapporte rien.
>
> - **B1 (algorithmique).** Écrivez les trois fonctions de `algos.ts`. `trierMateriels` ne modifie
>   pas le tableau reçu ; « Éclairage » se range entre « Casque » et « Zoom ». `compterDansRayon`
>   est récursive.
> - **B2 (validation).** Écrivez `validerEmprunt`. Elle renvoie **toutes** les erreurs, pas
>   seulement la première.
> - **B3 (SQL).** Écrivez `listerDisponibles` et `estEmprunte` avec des requêtes préparées. Avant
>   de coder `listerDisponibles`, écrivez en commentaire la liste des `id` que vous attendez avec
>   les données de `schema.sql`.
> - **B4 (route).** Écrivez `emprunter` : `400` avec les erreurs si le corps est invalide ; `404` si
>   le matériel n'existe pas ; `409` s'il est déjà emprunté ; sinon `201` avec l'emprunt créé
>   (date de début : la date du jour, au format `AAAA-MM-JJ`).
> - **B5 (preuves).** Dans `tests.ts`, au moins **huit** `console.assert` : deux par fonction de
>   B1 (dont un cas limite chaque fois), et deux pour B2 qui couvrent des pièges différents. Puis,
>   dans un fichier `preuves.md`, le tableau de vos essais de B4 : requête envoyée (corps), statut
>   et corps **attendus** (écrits avant l'essai), statut et corps **obtenus**. Cinq lignes au
>   moins, une par code de réponse.
>
> Pour envoyer un `POST`, utilisez la console du navigateur sur `http://localhost:3000` :
> `await (await fetch('/api/emprunts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ materielId: 2, emprunteur: 'Camille Roux' }) })).json()`.

### Corrigé (B)

Vérifié avec TypeScript 5.9 (`npm run check` sans erreur), `tsx`, Express 5 et better-sqlite3 :
toutes les assertions passent, et les essais HTTP donnent les résultats du tableau plus bas.
Rejoué en décembre 2026 avec le `package.json` ci-dessus (TypeScript 5.9.3, better-sqlite3 13.2,
Express 5.3, Node 22) : mêmes résultats, requêtes fausses comprises. Les plages `^5.7.0` et
`^13.0.0` gardent TypeScript 5 et better-sqlite3 13 : ne les élargissez pas sans rejouer le
corrigé.

```ts
// src/algos.ts
import type { Materiel, Rayon } from './types.ts';

export function compterParCategorie(materiels: Materiel[]): Record<string, number> {
  const compte: Record<string, number> = {};
  for (const m of materiels) {
    compte[m.categorie] = (compte[m.categorie] ?? 0) + 1;
  }
  return compte;
}

export function trierMateriels(materiels: Materiel[]): Materiel[] {
  return materiels.toSorted(
    (a, b) => a.categorie.localeCompare(b.categorie, 'fr') || a.nom.localeCompare(b.nom, 'fr'),
  );
}

export function compterDansRayon(rayon: Rayon): number {
  let total = rayon.materiels.length;
  for (const sous of rayon.sousRayons) {
    total += compterDansRayon(sous);
  }
  return total;
}
```

```ts
// src/validation.ts (fonction)
export function validerEmprunt(corps: unknown): Resultat<NouvelEmprunt> {
  if (typeof corps !== 'object' || corps === null) {
    return { ok: false, erreurs: ['corps JSON attendu'] };
  }
  const erreurs: string[] = [];
  const materielId = 'materielId' in corps ? corps.materielId : undefined;
  const emprunteur =
    'emprunteur' in corps && typeof corps.emprunteur === 'string' ? corps.emprunteur.trim() : '';
  if (typeof materielId !== 'number' || !Number.isInteger(materielId) || materielId <= 0) {
    erreurs.push('materielId : entier positif attendu');
  }
  if (emprunteur.length < 3 || emprunteur.length > 60) {
    erreurs.push('emprunteur : de 3 à 60 caractères');
  }
  if (erreurs.length > 0 || typeof materielId !== 'number') return { ok: false, erreurs };
  return { ok: true, valeur: { materielId, emprunteur } };
}
```

```ts
// src/models/materiels.ts (fonctions B3)
// Attendu avec schema.sql : 6, 2, 4, 7 (Casque, Rode, Trépied, écran : tri SQL par octets)
export function listerDisponibles(): Materiel[] {
  return db
    .prepare(
      `SELECT m.id, m.nom, m.categorie, m.caution
       FROM materiels m
       LEFT JOIN emprunts e ON e.materiel_id = m.id AND e.fin IS NULL
       WHERE e.id IS NULL
       ORDER BY m.nom`,
    )
    .all() as Materiel[];
}

export function estEmprunte(materielId: number): boolean {
  const ligne = db
    .prepare('SELECT 1 FROM emprunts WHERE materiel_id = ? AND fin IS NULL')
    .get(materielId);
  return ligne !== undefined;
}
```

```ts
// src/controllers/materiels.ts (fonction B4)
export function emprunter(req: Request, res: Response): void {
  const resultat = validerEmprunt(req.body);
  if (!resultat.ok) {
    res.status(400).json({ erreurs: resultat.erreurs });
    return;
  }
  const { materielId, emprunteur } = resultat.valeur;
  if (!modele.trouverMateriel(materielId)) {
    res.status(404).json({ erreur: 'Matériel introuvable' });
    return;
  }
  if (modele.estEmprunte(materielId)) {
    res.status(409).json({ erreur: 'Matériel déjà emprunté' });
    return;
  }
  const debut = new Date().toISOString().slice(0, 10);
  res.status(201).json(modele.ajouterEmprunt(materielId, emprunteur, debut));
}
```

```ts
// src/tests.ts (exemple de corrigé, plus de huit assertions)
import { compterParCategorie, trierMateriels, compterDansRayon } from './algos.ts';
import { validerEmprunt } from './validation.ts';
import type { Materiel, Rayon } from './types.ts';

const m = (id: number, nom: string, categorie: string): Materiel => ({ id, nom, categorie, caution: 0 });
const lot = [m(1, 'Zoom H5', 'son'), m(2, 'écran', 'image'), m(3, 'Canon', 'image'), m(4, 'Éclairage', 'lumière')];

console.assert(JSON.stringify(compterParCategorie(lot)) === '{"son":1,"image":2,"lumière":1}', 'comptage');
console.assert(JSON.stringify(compterParCategorie([])) === '{}', 'comptage vide');
console.assert(trierMateriels(lot).map((x) => x.nom).join(',') === 'Canon,écran,Éclairage,Zoom H5', 'tri');
console.assert(lot[0]?.nom === 'Zoom H5', "l'entrée n'est pas modifiée");
const arbre: Rayon = { nom: 'tout', materiels: ['a'], sousRayons: [
  { nom: 'son', materiels: ['b', 'c'], sousRayons: [{ nom: 'micros', materiels: ['d'], sousRayons: [] }] },
  { nom: 'vide', materiels: [], sousRayons: [] },
] };
console.assert(compterDansRayon(arbre) === 4, 'récursion sur trois niveaux');
console.assert(compterDansRayon({ nom: 'x', materiels: [], sousRayons: [] }) === 0, 'rayon vide');
console.assert(validerEmprunt({ materielId: '2', emprunteur: 'Inès Martin' }).ok === false, 'id en chaîne');
console.assert(validerEmprunt({ materielId: 2.5, emprunteur: 'Inès Martin' }).ok === false, 'id décimal');
console.assert(validerEmprunt({ materielId: 2, emprunteur: '  Al ' }).ok === false, 'nom trop court après trim');
console.assert(validerEmprunt(null).ok === false, 'corps null');
const r = validerEmprunt({ materielId: 2, emprunteur: '  Inès  ' });
console.assert(r.ok && r.valeur.emprunteur === 'Inès', 'trim appliqué');
```

Essais de B4 (base réinitialisée, dans cet ordre), résultats obtenus :

| Requête | Statut | Corps |
|---|---|---|
| `GET /api/materiels/disponibles` | 200 | `id` 6, 2, 4, 7 |
| `POST { materielId: 2, emprunteur: 'Camille Roux' }` | 201 | l'emprunt, `fin: null` |
| Le même, une seconde fois | 409 | `Matériel déjà emprunté` |
| `POST { materielId: 1, … }` (emprunt en cours depuis le 5 mars) | 409 | idem |
| `POST { materielId: 99, … }` | 404 | `Matériel introuvable` |
| `POST { materielId: '4', emprunteur: 'Al' }` | 400 | les **deux** erreurs |
| `GET /api/materiels/disponibles` | 200 | `id` 6, 4, 7 |

**Requêtes fausses fréquentes, et ce qu'elles renvoient** (exécutées sur la base de départ ;
attendu : 6, 2, 4, 7) :

| Requête de l'étudiant | Résultat | Défaut |
|---|---|---|
| `LEFT JOIN emprunts e ON e.materiel_id = m.id WHERE e.fin IS NULL` | 3, 2, 4, 1, 5, 7 | Garde les emprunts **en cours** et perd le casque (6), rendu |
| `LEFT JOIN emprunts e ON e.materiel_id = m.id WHERE e.id IS NULL` | 2, 4, 7 | « Jamais emprunté » au lieu de « disponible » : perd le casque |
| `JOIN emprunts … WHERE e.fin IS NOT NULL` | 6, 1 | « A déjà été rendu une fois » ; le Zoom (1) est pourtant sorti |
| `WHERE m.id NOT IN (SELECT materiel_id FROM emprunts WHERE fin IS NULL)` | 6, 2, 4, 7 | **Juste** : à accepter au même titre que le `LEFT JOIN` |

Le commentaire « attendu : 6, 2, 4, 7 » écrit avant de coder est ce qui permet à l'étudiant de
voir lui-même ces défauts : c'est le point de barème « prédiction » de B3.

### Barème B (/10)

| Critère | Points | Attendu |
|---|---|---|
| B1 comptage | 0,75 | Accumulateur dans un objet, `?? 0` (ou `in`), vide → `{}` |
| B1 tri | 1 | `toSorted` (ou copie puis `sort`), comparateur à deux critères, `localeCompare(…, 'fr')` |
| B1 récursion | 1 | Cas de base implicite (liste vide de sous-rayons), appel récursif, somme |
| B2 validation | 1,5 | `unknown` réduit sans `as` ; `Number.isInteger` ; `trim` avant la longueur ; toutes les erreurs |
| B3 SQL | 2 | Requêtes préparées (`?`) ; `listerDisponibles` juste (ci-dessus) ; prédiction écrite avant ; `estEmprunte` booléen |
| B4 route | 2 | Ordre des contrôles 400 → 404 → 409 → 201 ; `return` après chaque réponse ; date au bon format |
| B5 preuves | 1,75 | Huit assertions pertinentes dont les cas limites ; tableau de `preuves.md` avec l'attendu écrit avant l'obtenu |

## Partie C : oral au poste (10 min, /4)

Deux questions (1 pt chacune) et une modification en direct (2 pts), sans IA.

- « Pourquoi `validerEmprunt` reçoit-elle un `unknown` et pas un `NouvelEmprunt` ? Qu'est-ce que
  TypeScript vérifie, et qu'est-ce qu'il ne vérifie pas, quand une requête arrive ? » (2.2.4 « Les
  données reçues : le piège de `as` » ; 2.6.1 « Pourquoi la validation du formulaire ne suffit
  pas ».)
- « Montrez-moi ce qui se passe si on écrit `WHERE materiel_id = ${id}` dans `estEmprunte`. Est-ce
  exploitable ici, sachant que `id` a été validé comme entier ? Pourquoi garder le `?` quand
  même ? »
- « Dessinez la pile d'appels de `compterDansRayon` sur votre arbre de test. »
- « Votre `listerDisponibles` : expliquez pourquoi la condition `e.fin IS NULL` est dans le `ON` et
  pas dans le `WHERE`. » (Ou, s'il a écrit `NOT IN`, l'inverse.)
- « Vous avez commité B1 et B2, puis B3 a tout cassé et n'est pas commité. Comment revenir à
  l'état du dernier commit pour ce seul fichier ? Et si le commit fautif était déjà poussé ? »
  (`git restore` ; `git revert` plutôt que réécrire l'historique partagé. 2.5.1 « Annuler sans
  paniquer ».)
- « Quelle est la complexité de `compterParCategorie` si la liste double ? Et d'un tri ? » (Ordre
  de grandeur seulement : le S3 formalise.)

**Modifications en direct (5 min, prédire d'abord)** :

- Ajouter `GET /api/materiels?categorie=son` : filtre facultatif, `400` si la catégorie est vide.
- Ajouter `POST /api/emprunts/:id/retour`, qui renseigne `fin` (`404` si l'emprunt n'existe pas,
  `409` s'il est déjà rendu).
- Refuser un emprunteur qui a déjà deux emprunts en cours (`409`) : quelle requête ?
- Faire que `trierMateriels` range les cautions les plus élevées en premier à l'intérieur d'une
  catégorie.

## Règles de plafonnement

1. **`npm run check` en erreur** au rendu : chaque fonction qui ne compile pas vaut 0 ; si le
   serveur ne démarre pas, B4 vaut 0.
2. **SQL construit par concaténation d'une valeur extérieure** (gabarit `${…}` ou `+`) : B3 et B4
   plafonnés à la moitié, même si les résultats sont justes. La règle du chapitre 2.6.2 est « sans
   exception ».
3. **`as` pour contourner la validation** (`corps as NouvelEmprunt`) : B2 vaut au plus 0,5.
4. **Code non expliqué** à l'oral (0 aux deux questions) : note finale plafonnée à 10/20.

## Variantes

Même architecture (une entité, une relation 1-n avec un état « en cours », une validation, trois
algorithmes, une route `POST` à quatre statuts), autres domaines :

| Variante | Tables | `listerDisponibles` devient | Récursion |
|---|---|---|---|
| Réservation de salles de répétition | `salles`, `reservations(salle_id, jour, groupe)` | Salles libres un jour donné (paramètre `?`) | Bâtiments > étages > salles |
| Bibliothèque de jeux de société | `jeux`, `prets(jeu_id, adherent, retour_le)` | Jeux non prêtés | Collections > sous-collections |
| Parc de vélos de l'association | `velos`, `locations(velo_id, client, rendu)` (booléen) | Vélos disponibles (`rendu = 0` au lieu de `IS NULL`) | Stations > bornes |

Pour la partie A : changez les lignes de A1 (un `readonly` modifié, un paramètre optionnel avant
un obligatoire), la variante oubliée de A2, la fonction de A3 (`somme(n)` au lieu de
`compter(n)`, un tableau de prix différent dont le tri textuel diffère du tri numérique), et
l'ordre des routes de A5 (`/api/salles/:id` contre `/api/salles/libres`). Recompilez et exécutez
chaque variante.
