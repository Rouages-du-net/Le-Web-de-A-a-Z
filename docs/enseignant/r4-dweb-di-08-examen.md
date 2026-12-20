# R4.DWeb-DI.08 Développement back (S4) : épreuve, sujet, corrigé, barème

Contenu réservé aux enseignants, non publié (voir [README](README.md)).

Conforme au PN 2027 (lot 6). Sujet ramené à 2 h. L'audit de sécurité, les preuves d'exploitation
et les questions de hachage, de JWT et de CSRF de l'ancien sujet relèvent désormais de 4.3.5 et
4.3.6 : elles sont passées dans le sujet de R4.DWeb-DI.06. Restent la lecture des couches, le N+1,
la transaction et le découpage en couches ; s'ajoutent le framework serveur (4.2.5), XML et les
services web (4.2.6) et le choix d'une approche au-delà de REST (4.2.7).

| | |
|---|---|
| **Ressource** | R4.DWeb-DI.08 Développement back, PN 2027 (15 h dont 10 de TP) ; AC24.02 « Modéliser les traitements et parcours utilisateurs au sein d’une application web » ; AC24.03 « Mettre en place un back office ». Au PN 2022 : R4.DWeb-DI.07 |
| **Chapitres évalués** | 4.2.1 Architecture serveur · 4.2.3 ORM et base de données · 4.2.5 Framework serveur · 4.2.6 XML et services web · 4.2.7 Au-delà de REST |
| **Format** | Lecture et prédiction sur papier (30 min) ; sur machine, découpage en couches d'une API fournie, transaction, N+1 et adaptateur XML, avec tests (1 h 30) ; oral au poste (10 min par étudiant, pendant la partie B) |
| **Durée totale** | 2 h de composition (séance B7 du plan), oral compris dans la partie B |
| **Note** | /20 : A papier /6, B machine /10, C oral /4 |

Correspondance avec les AC : le découpage en couches, la règle d'accès « un élève ne voit que ses
prêts » et la transaction d'emprunt modélisent un traitement (AC24.02) ; l'API de gestion des prêts
réservée aux professeurs et l'import du catalogue d'un partenaire sont le côté back office
(AC24.03).

## Conditions

- **Documents autorisés** : le livre, MDN, la documentation d'Express, de better-sqlite3, de
  fast-xml-parser et de Vitest. **IA non autorisée.**
- **Pourquoi** : 4.2.5 se termine par « Faire générer un module, le juger soi-même », 4.2.6 par
  « Prouver que le code reçu résiste ». L'épreuve évalue ce jugement sans l'outil : savoir où va
  chaque ligne, pourquoi une transaction, ce qu'un analyseur XML fait d'un élément unique ou d'un
  `<!DOCTYPE>`. Un étudiant qui ne sait pas l'écrire ne sait pas non plus juger ce qu'un assistant
  lui propose.
- **Postes** : Node.js LTS ; projet fourni avec `node_modules` (express, better-sqlite3,
  fast-xml-parser, tsx, typescript, vitest). La base `musique.db` est recréée à chaque démarrage
  du serveur ; les tests utilisent une base en mémoire (Vitest fixe `NODE_ENV=test`).
- **Rendu** : le dossier `src/` et `reponses.md`.
- **Oral** : l'enseignant appelle les étudiants un par un pendant la partie B (dix minutes, au
  poste). Avec plus de neuf étudiants par surveillant, prévoyez un second examinateur, ou l'oral au
  début de la séance suivante.

## Partie A : lire et prédire (papier, 30 min, /6)

Chaque réponse est justifiée en une ou deux phrases : une réponse juste sans justification vaut la
moitié des points.

**A1 (1,5 pt).** Ce gestionnaire fait tout. Pour chaque ligne numérotée, dites dans quelle couche
elle doit aller (route, service, dépôt de données), et quelle erreur métier le service doit lever
à la place de chaque `res.status(…)` des lignes 4 et 6.

```ts
app.post('/api/prets', async (req, res) => {
  const { instrumentId } = req.body;                                                         // 1
  if (!Number.isInteger(instrumentId)) return res.status(400).json({ erreur: 'instrumentId' }); // 2
  const instrument = db.prepare('SELECT * FROM instruments WHERE id = ?').get(instrumentId);  // 3
  if (!instrument) return res.status(404).json({ erreur: 'Instrument introuvable' });        // 4
  const enCours = db.prepare('SELECT COUNT(*) AS n FROM prets WHERE compte_id = ?')
    .get(req.compte.id).n;                                                                   // 5
  if (enCours >= 2) return res.status(409).json({ erreur: 'Deux prêts au maximum' });        // 6
  db.prepare('INSERT INTO prets (instrument_id, compte_id, jusquau) VALUES (?, ?, ?)')
    .run(instrumentId, req.compte.id, finDeTrimestre());                                     // 7
  res.status(201).json({ ok: true });                                                        // 8
});
```

**A2 (1 pt).** Combien de requêtes SQL pour afficher 50 prêts ? Réécrivez en une requête.

```ts
const prets = db.prepare('SELECT id, instrument_id FROM prets').all();
for (const p of prets) {
  p.instrument = db.prepare('SELECT nom FROM instruments WHERE id = ?').get(p.instrument_id);
}
```

**A3 (0,5 pt).** Emprunter, c'est insérer un prêt **et** décrémenter le stock de l'instrument. La
deuxième requête échoue (le serveur s'arrête, ou une contrainte `CHECK (stock >= 0)` la refuse).
Dans quel état est la base ? Comment l'éviter ?

**A4 (1 pt).** Une API NestJS reçoit les demandes de prêt. Le pipe global est
`new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })`.

```ts
export class CreerPretDto {
  @IsInt()
  @IsPositive()
  instrumentId!: number;

  @IsDateString()
  jusquau!: string;
}

@Controller('prets')
export class PretsController {
  constructor(private readonly prets: PretsService) {}

  @Post()
  creer(@Body() corps: CreerPretDto) {
    return this.prets.creer(corps);
  }
}
```

Donnez le code de statut de chacune de ces trois requêtes `POST /prets`, et dites ce que le service
reçoit quand il est appelé :

1. `{"instrumentId": 1, "jusquau": "2027-06-30"}`
2. `{"instrumentId": 1, "jusquau": "2027-06-30", "compteId": 2}`
3. `{"instrumentId": "1", "jusquau": "2027-06-30"}`

Que se passe-t-il pour la requête 2 si l'on retire `forbidNonWhitelisted` ? Qui fournit
`PretsService` au contrôleur ?

**A5 (1 pt).** Le luthier partenaire de l'école envoie son catalogue de location en XML.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<catalogue xmlns="urn:exemple:luthier:location" date="2027-01-15">
  <instrument ref="VC-12"><nom>Violoncelle 1/2 & archet</nom></instrument>
</catalogue>
```

a) Ce document est-il bien formé ? b) Corrigé, il ne contient qu'un seul `instrument`. Un
analyseur `fast-xml-parser` réglé avec `ignoreAttributes: false` et `attributeNamePrefix: ''`,
sans autre option, en fait un objet `racine`. Que vaut `racine.catalogue.instrument.length` ?
Quelle option corrige le problème ? c) Un document reçu commence par
`<!DOCTYPE catalogue [ <!ENTITY x SYSTEM "file:///etc/hostname"> ]>`. Que doit faire votre code,
et pourquoi ?

**A6 (1 pt).** Pour chaque besoin, proposez REST, GraphQL, tRPC ou Server Actions, en une phrase :
a) l'école ouvre la liste de ses instruments au réseau des conservatoires de la région, dont les
logiciels sont écrits dans des langages variés ; b) le back office des prêts : front React et back
Node, en TypeScript, dans le même dépôt, maintenus par la même équipe ; c) l'application web,
l'application mobile et la borne d'accueil de l'école affichent des sous-ensembles très différents
des mêmes données.

### Réponses attendues (A)

| | Réponse | Justification | Chapitre |
|---|---|---|---|
| A1 | 1-2 : route (lire et valider la **forme** de la requête) ; 3, 5, 7 : dépôt (SQL) ; 4, 6 : service, qui lève `Introuvable('Instrument')` et une erreur de conflit (« Deux prêts au maximum ») ; 8 : route. Le gestionnaire d'erreurs traduit ces erreurs en 404 et 409 | Le service ne connaît pas HTTP : il reste testable sans serveur et réutilisable. Accepter la validation de forme dans le service si elle est justifiée (« Où placer la validation ? ») | 4.2.1 « L'architecture en couches », « Les erreurs : du service jusqu'au client », « Où placer la validation ? » |
| A2 | **51** requêtes (1 + 50 : le problème N+1). `SELECT p.id, i.nom FROM prets p JOIN instruments i ON i.id = p.instrument_id` | Une requête par élément de liste : le temps croît avec la liste, et chaque aller-retour vers la base coûte | 4.2.3 « Le problème N+1 » |
| A3 | Prêt enregistré, stock non décrémenté : base incohérente. Une **transaction** (`db.transaction(() => { … })()` avec better-sqlite3, `$transaction` avec Prisma) | Tout ou rien : si une requête échoue, les précédentes sont annulées | 4.2.3 « Les transactions : tout ou rien » |
| A4 | 1 : **201**, le service reçoit une instance de `CreerPretDto` (`transform: true`) ; 2 : **400** « property compteId should not exist » ; 3 : **400** « instrumentId must be a positive number », « instrumentId must be an integer number ». Sans `forbidNonWhitelisted` : 201, `compteId` est **retiré** par `whitelist` avant d'atteindre le service. Le **conteneur d'injection** de Nest fournit `PretsService` (déclaré dans `providers` du module) | La validation s'exécute avant la méthode du contrôleur. `transform` ne convertit pas `"1"` en nombre sans conversion implicite. Refuser un champ inattendu protège de l'affectation de masse (`compteId`, `role`) | 4.2.5 « Valider les entrées : DTO et ValidationPipe », « Modules, contrôleurs, services » |
| A5 | a) **Non** : `&` brut dans le texte (il faut `&amp;`). b) **`undefined`** : un élément unique devient un objet, pas un tableau ; `isArray: (nom) => nom === 'instrument'`. c) **Refuser** le document (pas de `DOCTYPE` dans un échange de données) | Un analyseur refuse un document mal formé. Sans `isArray`, le code marche avec deux offres et casse le jour où il n'y en a qu'une. Une entité externe fait lire un fichier du serveur (XXE) | 4.2.6 « Bien formé, valide », « Consommer du XML » (quiz `isArray`), « Sécurité : les entités externes (XXE) » |
| A6 | a) **REST** ; b) **tRPC** (REST accepté) ; c) **GraphQL** | a) contrat universel, utilisable depuis n'importe quel langage ; b) types partagés entre front et back, un renommage casse la compilation ; c) chaque client choisit la forme de la réponse (trop ou trop peu de données) | 4.2.7 « Quand utiliser quoi ? » et exercice « choisir une approche » |

Exécuté : A4 avec NestJS 12.7, class-validator 0.15 et le pipe indiqué (réponses ci-dessus
recopiées des réponses réelles) ; A5 a) avec `xmllint` (« xmlParseEntityRef: no name ») ; A5 b)
avec fast-xml-parser 5.12 (`length` vaut `undefined` avec une offre, 2 avec deux).

Barème : A1 1,5 (0,15 par ligne, plus 0,3 pour les erreurs métier) ; A2 0,5 + 0,5 ; A3 0,5 ; A4
0,25 par requête, 0,25 pour `whitelist` et l'injection ; A5 0,25 + 0,5 + 0,25 ; A6 0,25 par
réponse justifiée, 0,25 pour l'ensemble cohérent.

## Partie B : couches, transaction, adaptateur XML (machine, 1 h 30, /10)

### Matériel distribué : le projet `pret-instruments/`

L'API de prêt d'instruments d'une école de musique. Deux rôles : `eleve` et `professeur`. Un élève
ne voit que **ses** prêts ; un professeur les voit tous et lui seul consulte la liste complète.
L'authentification est simulée par un en-tête (la vraie est évaluée en R4.DWeb-DI.06) : le sujet
le dit, et l'oral ne porte pas dessus.

`package.json`
```json
{
  "name": "pret-instruments",
  "private": true,
  "type": "module",
  "scripts": { "dev": "tsx watch src/server.ts", "check": "tsc", "test": "vitest" },
  "dependencies": { "better-sqlite3": "^13.0.0", "express": "^5.0.0", "fast-xml-parser": "^5.12.0" },
  "devDependencies": { "@types/better-sqlite3": "^9.6.0", "@types/express": "^5.0.0", "@types/node": "^22.0.0", "tsx": "^4.0.0", "typescript": "^5.7.0", "vitest": "^5.0.0" }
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

`src/db.ts`
```ts
import Database from 'better-sqlite3';

// La base est recréée à chaque démarrage (et à chaque lancement des tests).
export const db = new Database(process.env.NODE_ENV === 'test' ? ':memory:' : 'musique.db');
db.pragma('foreign_keys = ON');
db.exec(`
  DROP TABLE IF EXISTS prets; DROP TABLE IF EXISTS instruments; DROP TABLE IF EXISTS comptes;
  CREATE TABLE comptes (id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL,
                        role TEXT NOT NULL CHECK (role IN ('eleve', 'professeur')));
  CREATE TABLE instruments (id INTEGER PRIMARY KEY, nom TEXT NOT NULL,
                            stock INTEGER NOT NULL CHECK (stock >= 0));
  CREATE TABLE prets (id INTEGER PRIMARY KEY, instrument_id INTEGER NOT NULL REFERENCES instruments(id),
                      compte_id INTEGER NOT NULL REFERENCES comptes(id), jusquau TEXT NOT NULL);
`);
const compte = db.prepare('INSERT INTO comptes (id, email, role) VALUES (?, ?, ?)');
compte.run(1, 'ana@ecole-musique.test', 'eleve');
compte.run(2, 'ben@ecole-musique.test', 'eleve');
compte.run(3, 'prof@ecole-musique.test', 'professeur');
const instrument = db.prepare('INSERT INTO instruments (id, nom, stock) VALUES (?, ?, ?)');
instrument.run(1, 'Violon 3/4', 2);
instrument.run(2, 'Violoncelle 1/2', 0);
instrument.run(3, 'Trompette', 1);
const pret = db.prepare('INSERT INTO prets (id, instrument_id, compte_id, jusquau) VALUES (?, ?, ?, ?)');
pret.run(1, 2, 1, '2027-06-30');
pret.run(2, 3, 2, '2027-06-30');
```

`src/server.ts`
```ts
import express, { type NextFunction, type Request, type Response } from 'express';
import { db } from './db.ts';

declare global {
  namespace Express {
    interface Request { compte?: { id: number; role: 'eleve' | 'professeur' } }
  }
}

export const app = express();
app.use(express.json());

// Simulation de l'authentification pour l'épreuve (la vraie est traitée en R4.DWeb-DI.06) :
// l'en-tête X-Compte-Test donne l'identifiant du compte. À ne jamais faire en production.
app.use((req, _res, next) => {
  const id = Number(req.get('X-Compte-Test'));
  const compte = db.prepare('SELECT id, role FROM comptes WHERE id = ?').get(id) as Request['compte'];
  if (compte) req.compte = compte;
  next();
});
function exigerConnexion(req: Request, res: Response, next: NextFunction): void {
  if (!req.compte) { res.status(401).json({ erreur: 'Connexion requise' }); return; }
  next();
}

// Détail d'un prêt : un élève ne voit que les siens, un professeur les voit tous.
app.get('/api/prets/:id', exigerConnexion, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) { res.status(400).json({ erreur: 'Identifiant invalide' }); return; }
  const pret = db.prepare(
    `SELECT p.id, p.jusquau, i.nom AS instrument, c.email AS emprunteur, p.compte_id
     FROM prets p JOIN instruments i ON i.id = p.instrument_id JOIN comptes c ON c.id = p.compte_id
     WHERE p.id = ?`).get(id) as { id: number; jusquau: string; instrument: string; emprunteur: string; compte_id: number } | undefined;
  if (!pret || (req.compte!.role === 'eleve' && pret.compte_id !== req.compte!.id)) {
    res.status(404).json({ erreur: 'Prêt introuvable' }); return;
  }
  const { compte_id, ...visible } = pret;
  res.json(visible);
});

// Tous les prêts, avec le nom de l'instrument (professeurs seulement).
app.get('/api/prets', exigerConnexion, (req, res) => {
  if (req.compte!.role !== 'professeur') { res.status(403).json({ erreur: 'Réservé aux professeurs' }); return; }
  const prets = db.prepare('SELECT id, instrument_id, jusquau FROM prets').all() as
    { id: number; instrument_id: number; jusquau: string; instrument?: string }[];
  for (const p of prets) {
    const i = db.prepare('SELECT nom FROM instruments WHERE id = ?').get(p.instrument_id) as { nom: string };
    p.instrument = i.nom;
  }
  res.json(prets.map(({ id, instrument, jusquau }) => ({ id, instrument, jusquau })));
});

// Emprunter : enregistrer le prêt, puis retirer l'instrument du stock.
app.post('/api/prets', exigerConnexion, (req, res) => {
  const instrumentId = Number(req.body?.instrumentId);
  if (!Number.isInteger(instrumentId) || instrumentId <= 0) { res.status(400).json({ erreur: 'instrumentId' }); return; }
  const r = db.prepare('INSERT INTO prets (instrument_id, compte_id, jusquau) VALUES (?, ?, ?)')
    .run(instrumentId, req.compte!.id, '2027-06-30');
  db.prepare('UPDATE instruments SET stock = stock - 1 WHERE id = ?').run(instrumentId);
  res.status(201).json({ id: Number(r.lastInsertRowid) });
});

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ erreur: 'Erreur interne' });
});

if (process.env.NODE_ENV !== 'test') app.listen(3000, () => console.log('http://localhost:3000'));
```

`donnees/luthier.xml`
```xml
<?xml version="1.0" encoding="UTF-8"?>
<catalogue xmlns="urn:exemple:luthier:location" date="2027-01-15">
  <instrument ref="VL-34">
    <nom>Violon d'étude 3/4</nom>
    <prixMensuel>18.50</prixMensuel>
  </instrument>
  <instrument ref="VC-12">
    <nom>Violoncelle 1/2 &amp; archet</nom>
    <prixMensuel>32</prixMensuel>
  </instrument>
  <instrument ref="TR-01">
    <nom>Trompette en si bémol</nom>
    <prixMensuel>sur devis</prixMensuel>
  </instrument>
</catalogue>
```

### Énoncé distribué

> Lancez le serveur (`npm run dev`) et essayez-le avec `curl`, l'en-tête `X-Compte-Test` donnant le
> compte (1 : Ana, élève ; 2 : Ben, élève ; 3 : professeur).
>
> - **B1 (constat).** Ana emprunte le violoncelle (instrument 2, stock 0) :
>   `curl -i -H 'X-Compte-Test: 1' -H 'Content-Type: application/json' -d '{"instrumentId":2}' localhost:3000/api/prets`.
>   Notez la réponse, puis listez les prêts avec le compte 3. Expliquez dans `reponses.md` ce que
>   vous observez, et pourquoi.
> - **B2 (couches).** Découpez les trois routes de `/api/prets` en `routes/`, `services/`,
>   `repositories/`, avec des erreurs métier (`src/erreurs.ts`) traduites en codes HTTP par le
>   gestionnaire d'erreurs. Le dépôt ne contient que du SQL ; le service ne connaît ni `req` ni
>   `res` ; la route ne contient pas de SQL. Les réponses HTTP de l'API ne changent pas, sauf
>   l'emprunt d'un instrument sans stock, qui doit répondre **409** sans rien enregistrer.
> - **B3 (base).** Supprimez le N+1 de la liste des prêts. Rendez l'emprunt atomique.
> - **B4 (tests du service, sans HTTP).** Au moins six cas Vitest : lecture de son prêt, prêt d'un
>   autre élève, lecture par un professeur, prêt inexistant, liste refusée à un élève, emprunt sans
>   stock (rien n'est enregistré), emprunt réussi (stock décrémenté).
> - **B5 (adaptateur XML).** Écrivez `src/services/catalogue-luthier.ts`, qui exporte
>   `lireCatalogue(xml: string): { date: string; offres: { ref: string; nom: string; prixMensuel: number | null }[] }`.
>   Un prix illisible (« sur devis ») donne `null`. Le fichier `donnees/luthier.xml` doit donner
>   trois offres. Écrivez quatre tests : le fichier fourni ; un catalogue d'**une seule** offre ;
>   un document avec `<!DOCTYPE>`, refusé ; un document mal formé, refusé.
>
> `npm run check` doit passer sans erreur.

### Corrigé (B)

Exécuté sur Node 22, Express 5.3, better-sqlite3 13.2, fast-xml-parser 5.12, Vitest 5.1 : le
projet fourni passe `tsc` (TypeScript 5.9 et 7.1) ; le corrigé passe `tsc` et ses onze tests.

**B1.** Sur le projet fourni, la requête répond `500 {"erreur":"Erreur interne"}` (le journal du
serveur montre `SQLITE_CONSTRAINT_CHECK`), et la liste du professeur contient **trois** prêts : le
prêt 3 (violoncelle, Ana) a été enregistré alors que le stock est resté à 0. L'insertion a réussi,
la décrémentation a été refusée par la contrainte `CHECK (stock >= 0)`, et rien n'annule la
première requête. Deux défauts : aucune règle métier ne vérifie le stock avant d'emprunter, et les
deux écritures ne sont pas dans une transaction.

**B2 à B4.** Fichiers du corrigé :

`src/erreurs.ts`
```ts
// Erreurs métier : le service dit ce qui ne va pas, le gestionnaire d'erreurs choisit le code HTTP.
export class ErreurMetier extends Error {
  constructor(message: string, readonly statut: number) {
    super(message);
  }
}
export class Introuvable extends ErreurMetier {
  constructor(quoi: string) {
    super(`${quoi} introuvable`, 404);
  }
}
export class Conflit extends ErreurMetier {
  constructor(message: string) {
    super(message, 409);
  }
}
export class Interdit extends ErreurMetier {
  constructor(message: string) {
    super(message, 403);
  }
}
```

`src/repositories/prets.ts`
```ts
import { db } from '../db.ts';

export interface PretDetail { id: number; jusquau: string; instrument: string; emprunteur: string; compte_id: number }
export interface PretListe { id: number; instrument: string; jusquau: string }

// Couche d'accès aux données : du SQL, aucune règle métier.
export function trouverPret(id: number): PretDetail | undefined {
  return db.prepare(
    `SELECT p.id, p.jusquau, i.nom AS instrument, c.email AS emprunteur, p.compte_id
     FROM prets p JOIN instruments i ON i.id = p.instrument_id JOIN comptes c ON c.id = p.compte_id
     WHERE p.id = ?`).get(id) as PretDetail | undefined;
}

// Une seule requête au lieu de 1 + N.
export function listerPrets(): PretListe[] {
  return db.prepare(
    `SELECT p.id, i.nom AS instrument, p.jusquau
     FROM prets p JOIN instruments i ON i.id = p.instrument_id ORDER BY p.id`).all() as PretListe[];
}

export function stockInstrument(id: number): number | undefined {
  const ligne = db.prepare('SELECT stock FROM instruments WHERE id = ?').get(id) as { stock: number } | undefined;
  return ligne?.stock;
}

export function insererPret(instrumentId: number, compteId: number, jusquau: string): number {
  const r = db.prepare('INSERT INTO prets (instrument_id, compte_id, jusquau) VALUES (?, ?, ?)')
    .run(instrumentId, compteId, jusquau);
  return Number(r.lastInsertRowid);
}

export function retirerDuStock(instrumentId: number): void {
  db.prepare('UPDATE instruments SET stock = stock - 1 WHERE id = ?').run(instrumentId);
}

// Tout ou rien : si une requête échoue, les précédentes sont annulées.
export function enTransaction<T>(travail: () => T): T {
  return db.transaction(travail)();
}
```

`src/services/prets.ts`
```ts
import { Conflit, Interdit, Introuvable } from '../erreurs.ts';
import * as depot from '../repositories/prets.ts';

export interface CompteConnecte { id: number; role: 'eleve' | 'professeur' }

// Couche métier : les règles vivent ici, testables sans HTTP.
export function lirePret(id: number, compte: CompteConnecte) {
  const pret = depot.trouverPret(id);
  // Même réponse si le prêt n'existe pas ou n'est pas le sien : on ne révèle pas son existence.
  if (!pret || (compte.role === 'eleve' && pret.compte_id !== compte.id)) throw new Introuvable('Prêt');
  const { compte_id, ...visible } = pret;
  return visible;
}

export function listerPrets(compte: CompteConnecte) {
  if (compte.role !== 'professeur') throw new Interdit('Réservé aux professeurs');
  return depot.listerPrets();
}

export function emprunter(instrumentId: number, compte: CompteConnecte): { id: number } {
  return depot.enTransaction(() => {
    const stock = depot.stockInstrument(instrumentId);
    if (stock === undefined) throw new Introuvable('Instrument');
    if (stock === 0) throw new Conflit('Instrument indisponible');
    const id = depot.insererPret(instrumentId, compte.id, '2027-06-30');
    depot.retirerDuStock(instrumentId);
    return { id };
  });
}
```

`src/routes/prets.ts`
```ts
import { Router } from 'express';
import { emprunter, lirePret, listerPrets } from '../services/prets.ts';

// Couche HTTP : lire et valider la forme de la requête, appeler le service, répondre.
export const routesPrets = Router();

function identifiant(valeur: unknown): number | undefined {
  const n = Number(valeur);
  return Number.isInteger(n) && n > 0 ? n : undefined;
}

routesPrets.get('/:id', (req, res) => {
  const id = identifiant(req.params.id);
  if (id === undefined) { res.status(400).json({ erreur: 'Identifiant invalide' }); return; }
  res.json(lirePret(id, req.compte!));
});

routesPrets.get('/', (req, res) => {
  res.json(listerPrets(req.compte!));
});

routesPrets.post('/', (req, res) => {
  const instrumentId = identifiant(req.body?.instrumentId);
  if (instrumentId === undefined) { res.status(400).json({ erreur: 'instrumentId' }); return; }
  res.status(201).json(emprunter(instrumentId, req.compte!));
});
```

`src/server.ts` : les trois routes sont remplacées par
`app.use('/api/prets', exigerConnexion, routesPrets);`, et le gestionnaire d'erreurs devient :

```ts
// Les erreurs métier deviennent des codes HTTP ; le reste, une erreur 500 sans détail.
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof ErreurMetier) { res.status(err.statut).json({ erreur: err.message }); return; }
  console.error(err);
  res.status(500).json({ erreur: 'Erreur interne' });
});
```

(Avec Express 5, une erreur levée dans un gestionnaire synchrone ou asynchrone parvient au
gestionnaire d'erreurs ; avec Express 4, un gestionnaire `async` doit appeler `next(err)`.)

Réponses du corrigé, relevées avec `curl` :

| Requête | Statut | Corps |
|---|---|---|
| `GET /api/prets/1`, compte 1 | 200 | `{"id":1,"jusquau":"2027-06-30","instrument":"Violoncelle 1/2","emprunteur":"ana@ecole-musique.test"}` |
| `GET /api/prets/2`, compte 1 | 404 | `{"erreur":"Prêt introuvable"}` |
| `GET /api/prets/abc`, compte 1 | 400 | `{"erreur":"Identifiant invalide"}` |
| `GET /api/prets`, compte 1 | 403 | `{"erreur":"Réservé aux professeurs"}` |
| `GET /api/prets/1`, sans en-tête | 401 | `{"erreur":"Connexion requise"}` |
| `POST /api/prets` `{"instrumentId":2}`, compte 1 | 409 | `{"erreur":"Instrument indisponible"}` (base inchangée) |
| `POST /api/prets` `{"instrumentId":9}`, compte 1 | 404 | `{"erreur":"Instrument introuvable"}` |
| `POST /api/prets` `{"instrumentId":1}`, compte 1 | 201 | `{"id":3}` (stock du violon : 2 → 1) |

La transaction est utile **même avec** la vérification du stock : deux demandes simultanées, ou une
contrainte ajoutée plus tard, peuvent faire échouer la seconde écriture. Vérifié en appelant
`enTransaction` avec `insererPret(2, …)` puis `retirerDuStock(2)` sans la vérification : erreur
`SQLITE_CONSTRAINT_CHECK`, nombre de prêts inchangé (2 avant, 2 après).

`src/services/prets.test.ts`
```ts
import { describe, it, expect } from 'vitest';
import { emprunter, lirePret, listerPrets } from './prets.ts';
import { Conflit, Interdit, Introuvable } from '../erreurs.ts';
import { db } from '../db.ts';

const ana = { id: 1, role: 'eleve' } as const;
const prof = { id: 3, role: 'professeur' } as const;
const nombreDePrets = () => (db.prepare('SELECT COUNT(*) AS n FROM prets').get() as { n: number }).n;

describe('lirePret', () => {
  it("rend son prêt à l'élève, sans l'identifiant interne du compte", () => {
    expect(lirePret(1, ana)).toEqual({
      id: 1, jusquau: '2027-06-30', instrument: 'Violoncelle 1/2', emprunteur: 'ana@ecole-musique.test',
    });
  });
  it("refuse le prêt d'un autre élève comme s'il n'existait pas", () => {
    expect(() => lirePret(2, ana)).toThrow(Introuvable);
  });
  it('laisse un professeur lire tous les prêts', () => {
    expect(lirePret(2, prof).emprunteur).toBe('ben@ecole-musique.test');
  });
  it('prêt inexistant', () => {
    expect(() => lirePret(99, prof)).toThrow(Introuvable);
  });
});

describe('listerPrets', () => {
  it('réservé aux professeurs', () => {
    expect(() => listerPrets(ana)).toThrow(Interdit);
    expect(listerPrets(prof).map((p) => p.instrument)).toEqual(['Violoncelle 1/2', 'Trompette']);
  });
});

describe('emprunter', () => {
  it('instrument sans stock : conflit, et aucun prêt enregistré', () => {
    const avant = nombreDePrets();
    expect(() => emprunter(2, ana)).toThrow(Conflit);
    expect(nombreDePrets()).toBe(avant);
  });
  it('instrument disponible : prêt créé et stock décrémenté', () => {
    const { id } = emprunter(1, ana);
    expect(lirePret(id, ana).instrument).toBe('Violon 3/4');
    expect((db.prepare('SELECT stock FROM instruments WHERE id = 1').get() as { stock: number }).stock).toBe(1);
  });
});
```

**B5.** `src/services/catalogue-luthier.ts`
```ts
// Adaptateur : du XML du luthier partenaire vers le type dont l'application a besoin.
import { XMLParser } from 'fast-xml-parser';

export interface OffreLocation { ref: string; nom: string; prixMensuel: number | null }
export interface CatalogueLuthier { date: string; offres: OffreLocation[] }

const analyseur = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '',                    // « ref » plutôt que « @_ref »
  removeNSPrefix: true,
  parseTagValue: false,                        // on convertit nous-mêmes : « 32 » reste une chaîne
  isArray: (nom) => nom === 'instrument',      // un tableau, même avec une seule offre
});

interface InstrumentBrut { ref?: string; nom?: string; prixMensuel?: string }

export function lireCatalogue(xml: string): CatalogueLuthier {
  if (/<!DOCTYPE/i.test(xml)) throw new Error('DOCTYPE refusé dans un document reçu');
  const racine = analyseur.parse(xml, true) as { catalogue?: { date?: string; instrument?: InstrumentBrut[] } };
  const catalogue = racine.catalogue;
  if (!catalogue?.date) throw new Error('Format inattendu : pas de catalogue daté');

  const offres: OffreLocation[] = [];
  for (const { ref, nom, prixMensuel } of catalogue.instrument ?? []) {
    if (!ref || !nom) continue;                // une offre sans référence ni nom est inutilisable
    const prix = Number(prixMensuel);
    offres.push({ ref, nom, prixMensuel: prixMensuel !== undefined && Number.isFinite(prix) && prix > 0 ? prix : null });
  }
  return { date: catalogue.date, offres };
}
```

`src/services/catalogue-luthier.test.ts`
```ts
import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { lireCatalogue } from './catalogue-luthier.ts';

const enTete = '<?xml version="1.0" encoding="UTF-8"?>';

describe('lireCatalogue', () => {
  it('lit le fichier du luthier : entités décodées, prix convertis, « sur devis » à null', () => {
    const c = lireCatalogue(readFileSync('donnees/luthier.xml', 'utf8'));
    expect(c.date).toBe('2027-01-15');
    expect(c.offres).toEqual([
      { ref: 'VL-34', nom: "Violon d'étude 3/4", prixMensuel: 18.5 },
      { ref: 'VC-12', nom: 'Violoncelle 1/2 & archet', prixMensuel: 32 },
      { ref: 'TR-01', nom: 'Trompette en si bémol', prixMensuel: null },
    ]);
  });
  it('une seule offre donne quand même un tableau', () => {
    const xml = `${enTete}<catalogue xmlns="urn:exemple:luthier:location" date="2027-02-01">
      <instrument ref="AL-01"><nom>Alto</nom><prixMensuel>20</prixMensuel></instrument></catalogue>`;
    expect(lireCatalogue(xml).offres).toEqual([{ ref: 'AL-01', nom: 'Alto', prixMensuel: 20 }]);
  });
  it('refuse un document avec DOCTYPE (entités externes)', () => {
    const xml = `${enTete}<!DOCTYPE catalogue [<!ENTITY xxe SYSTEM "file:///etc/hostname">]>
      <catalogue date="2027-02-01"><instrument ref="X"><nom>&xxe;</nom></instrument></catalogue>`;
    expect(() => lireCatalogue(xml)).toThrow('DOCTYPE refusé');
  });
  it('refuse un document mal formé', () => {
    const xml = `${enTete}<catalogue date="2027-02-01"><instrument ref="X"><nom>Alto</instrument></catalogue>`;
    expect(() => lireCatalogue(xml)).toThrow();
  });
});
```

Points à vérifier dans les copies, tous constatés à l'exécution :

- **`parse(xml, true)`** : sans le second argument, le document mal formé du quatrième test est
  analysé sans erreur (`{"catalogue":{"instrument":{"nom":"Alto"}}}`) et le test échoue.
- **`isArray`** : sans lui, une seule offre donne un objet ; la boucle `for … of` lève alors
  « object is not iterable » (ou, avec `.map`, « is not a function »).
- **`parseTagValue`** : par défaut, fast-xml-parser convertit les textes qui ressemblent à des
  nombres (`<ref>007</ref>` devient `7`). Ici les références sont des attributs, non convertis par
  défaut, et `Number()` est appliqué au prix : une copie qui garde la conversion par défaut et
  teste `typeof prix === 'number'` est juste. Une copie qui renvoie le texte « sur devis » comme
  prix est fausse.
- **Le refus du `DOCTYPE`** est testé avant l'analyse, comme `lireTauxBce` dans le chapitre.
- **`&amp;`** est décodé par l'analyseur : le nom attendu est « Violoncelle 1/2 & archet ».

### Barème B (/10)

| Critère | Points | Attendu |
|---|---|---|
| B1 constat | 1 | Statut 500 et prêt enregistré malgré l'échec ; cause : deux écritures sans transaction, aucune règle sur le stock |
| B2 couches | 3 | Dépôt sans règle, service sans HTTP, route sans SQL ; erreurs métier traduites par le gestionnaire ; réponses inchangées, 409 sur l'emprunt sans stock |
| B3 base | 1,5 | Liste en une requête avec jointure (0,75) ; emprunt dans une transaction (0,75) |
| B4 tests | 2 | Six cas au moins, sans HTTP ; l'emprunt sans stock vérifie que **rien** n'est enregistré |
| B5 adaptateur | 2,5 | `isArray`, `parse(xml, true)`, refus du `DOCTYPE`, conversion du prix avec `null` ; quatre tests qui passent |

`npm run check` en erreur : -0,5 sur B (une fois).

## Partie C : oral au poste (10 min, /4)

Trois questions (0,5 pt chacune), puis une modification en direct (2,5 pts).

- « Montrez-moi où vit la règle "un élève ne voit que ses prêts". Si demain une application mobile
  appelle la même logique sans Express, que réutilise-t-elle ? »
- « Pourquoi 404 et pas 403 pour le prêt de Ben ? » (Ne pas révéler l'existence de la ressource.)
- « Le luthier passe de XML à JSON. Que changez-vous, et que ne changez-vous pas ? » (Seul
  l'adaptateur change ; le type `CatalogueLuthier` et le reste de l'application restent les mêmes.)
- **Relecture d'un code généré** : « Un agent ajoute la règle "deux prêts au maximum" en
  comptant les prêts dans la route, avant d'appeler le service, et ses tests passent par HTTP.
  Que lui répondez-vous dans la revue ? » (La règle quitte le service : l'application mobile de la
  première question la contournerait ; les tests ne sont plus ceux que demande l'épreuve (plafond 2).
  Geste attendu : demander la règle dans le service, avec son test sans HTTP. 4.2.1 ; d'autres *diffs* avec corrigés : [banque de diffs](banque-diffs/).)
- Variante : « Si ce projet passait à NestJS, que deviendraient `exigerConnexion`, votre
  validation de `instrumentId` et votre gestionnaire d'erreurs ? » (Un *guard*, un DTO avec le
  `ValidationPipe` ou `ParseIntPipe`, un filtre d'exceptions ou les exceptions HTTP intégrées.)

**Modifications (5 min)** : ajouter la règle « deux prêts au maximum par élève » dans le service,
avec son test ; ou ajouter `rendre(pretId)` qui supprime le prêt et remet l'instrument en stock,
dans une transaction ; ou faire lire par `lireCatalogue` un attribut `devise` facultatif (`EUR`
par défaut).

## Règles de plafonnement

1. **SQL dans la route ou `req`/`res` dans le service** après B2 : B2 plafonné à 1,5/3.
2. **Tests qui passent par HTTP** (supertest ou `fetch`) au lieu d'appeler le service : B4
   plafonné à 1/2. La consigne demande des tests sans HTTP.
3. **Correction qui change les réponses nominales** (Ana ne lit plus son prêt, la liste du
   professeur est vide) : critère concerné à 0.
4. **Code non expliqué** à l'oral : note finale plafonnée à 10/20.

## Variantes

- **Domaine** : réservation de vélos (« ses réservations », stock de vélos par station), matériel
  audiovisuel du département (« ses emprunts », rôle `technicien`), places d'ateliers d'une
  ressourcerie.
- **A5 et B5** : le fichier quotidien des taux de change de la BCE (4.2.6, avec trois niveaux de
  `Cube` et les attributs `currency` et `rate`), ou un flux RSS à **produire** avec `XMLBuilder`
  (titre contenant `&`, `pubDate` au format de `toUTCString()`, type `application/rss+xml`).
- **A2** : un N+1 caché dans un `map` asynchrone, ou dans une relation chargée paresseusement par
  un ORM.
- **A6** : remplacez un besoin par un formulaire d'inscription dans un projet Next.js (Server
  Actions).
