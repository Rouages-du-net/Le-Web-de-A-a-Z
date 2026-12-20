# R3.DWeb-DI.13 Développement back (S3) : épreuve, sujet, corrigé, barème

Contenu réservé aux enseignants, non publié (voir [README](README.md)).

Conforme au PN 2027 (lot 6). La question sur les attributs du cookie de session (désormais en
R3.14) est remplacée par une question de modélisation (3.3.7 : table des transitions, garde,
fonction de transition pure) ; les questions de patterns se limitent à 3.5.2 (Factory, Singleton,
injection de dépendances), 3.5.3 et 3.5.5 étant sortis du plan. La session reste **fournie** dans
le projet de la partie B, comme en séance B7.

| | |
|---|---|
| **Ressource** | R3.DWeb-DI.13 Développement back, PN 2027 (20 h dont 10 de TP) ; AC24.02 « Modéliser les traitements et parcours utilisateurs au sein d’une application web » ; AC24.03 « Mettre en place un back office ». Au PN 2022 : R3.13 |
| **Chapitres évalués** | 3.1.4 Objets et classes · 3.3.1 Comprendre le back-end · 3.3.2 API REST · 3.3.4 Bases de données · 3.3.5 Sessions et droits (rôles et droits ; la session est fournie) · 3.3.6 Back office (CRUD et profils) · 3.3.7 Modéliser une interface · 3.5.1 et 3.5.2 Pourquoi des patterns, patterns de création |
| **Format** | Prédiction, lecture de code et modélisation sur papier (30 min) ; audit et développement d'une API fournie (1 h 50) ; oral au poste (10 min par étudiant, pendant la partie B) |
| **Durée totale** | 2 h 20 de composition (séance B10 du plan : 2 h 30, dix minutes de marge pour l'installation), oral compris dans la partie B |
| **Note** | /20 : A papier /6, B machine /10, C oral /4 |

Correspondance avec les AC : la table des transitions (A5), la matrice des droits et le parcours
« ses créneaux » modélisent des traitements et des parcours (AC24.02) ; l'API de gestion des
bénévoles, avec ses rôles, sa suppression réservée et ses statistiques, est un back office
(AC24.03).

## Conditions

- **Documents autorisés** : le livre, MDN, les documentations d'Express, d'express-session et de
  better-sqlite3. **IA non autorisée.**
- **Pourquoi** : le chapitre 3.3.5 pose la méthode « Spécifier les droits, puis les prouver », et
  3.3.7 se termine par « Spécifier pour une IA » : l'étudiant doit pouvoir écrire lui-même une
  matrice des droits ou une table des transitions, la transformer en preuves exécutables, trouver
  une faille de contrôle d'accès et la corriger. Ce sont des compétences de vérification ; elles s'évaluent sans l'outil que l'on
  apprend à vérifier.
- **Postes** : Node.js LTS ; projet fourni avec `node_modules` installé (pas de réseau nécessaire).
  La base est en mémoire, recréée à chaque démarrage : un étudiant qui casse ses données relance le
  serveur.
- **Rendu** : `src/`, `verifier-droits.ts` et `reponses.md`.
- **Oral** : l'enseignant appelle les étudiants un par un pendant la partie B (dix minutes, au
  poste). Avec plus de dix étudiants par surveillant, prévoyez un second examinateur, ou l'oral au
  début de la séance suivante.

## Partie A : prédire, lire et modéliser (papier, 30 min, /6)

**A1 (1 pt).** Une requête `GET /api/creneaux` arrive. Que se passe-t-il ? Proposez deux
corrections.

```ts
class CreneauControleur {
  constructor(private modele: CreneauModele) {}
  liste(req: Request, res: Response): void {
    res.json(this.modele.lister());
  }
}
const creneaux = new CreneauControleur(new CreneauModele(db));
app.get('/api/creneaux', creneaux.liste);
```

**A2 (1 pt).** `exigerConnexion` répond `401` en JSON si personne n'est connecté. Une visiteuse
**non connectée** envoie, dans l'ordre, `GET /api/stats/postes`, `GET /api/mes-creneaux`,
`GET /api/inconnu`, `GET /autre`. Quel statut reçoit-elle chaque fois ?

```ts
app.get('/api/stats/postes', statistiques);
app.use('/api', exigerConnexion);
app.get('/api/mes-creneaux', mesCreneaux);
```

**A3 (1,25 pt).** Le poste `bar` a 9 créneaux de 3 places. Huit n'ont aucun inscrit, le créneau 1
en a deux. Que renvoie cette requête pour la ligne `bar` ? Quelles colonnes sont fausses, et
comment les corriger ?

```sql
SELECT c.poste,
       COUNT(*)             AS creneaux,
       COUNT(i.benevole_id) AS inscrits,
       SUM(c.places)        AS places
FROM creneaux c LEFT JOIN inscriptions i ON i.creneau_id = c.id
GROUP BY c.poste;
```

**A4 (1 pt).** Quel code HTTP pour chaque cas ? `200`, `201`, `204`, `400`, `401`, `403`, `404`,
`409`.

1. Une bénévole connectée demande la suppression d'un créneau (réservée à la coordination).
2. La coordination supprime un créneau qui existe.
3. `GET /api/creneaux?page=zero`.
4. Une bénévole s'inscrit à un créneau déjà complet.
5. Une requête sans cookie de session demande `/api/mes-creneaux`.

**A5 (1 pt).** Dans le back office, une demande d'inscription d'un bénévole à un créneau suit
cette table des transitions.

| État de départ | Événement | Garde | Action | État d'arrivée |
|---|---|---|---|---|
| (initial) | | | | `demandee` |
| `demandee` | `ACCEPTER(p)` | p > 0 (il reste p places) | prévenir le bénévole | `acceptee` |
| `demandee` | `ACCEPTER(p)` | p = 0 | | `liste_attente` |
| `demandee` | `REFUSER(m)` | | prévenir le bénévole | `refusee`, avec le motif m |
| `liste_attente` | `PLACE_LIBEREE` | | prévenir le bénévole | `acceptee` |
| `liste_attente` | `ANNULER` | | | `annulee` |
| `acceptee` | `ANNULER` | | libérer la place | `annulee` |

1. Partant de l'état initial, on reçoit : `ACCEPTER(0)`, `REFUSER('doublon')`, `PLACE_LIBEREE`,
   `ACCEPTER(2)`, `ANNULER`. Donnez l'état après chaque événement. Lesquels sont ignorés ?
   Quelles actions ont été exécutées ?
2. Écrivez le type `Etat` (union discriminée, chaque état avec ses données), puis le
   `case 'demandee'` de la fonction `transition(etat, evt)`. Où l'action « prévenir le bénévole »
   doit-elle être exécutée ?

**A6 (0,75 pt).** Nommez le pattern de création de chaque extrait (chapitre 3.5.2) et le problème
qu'il règle.

```ts
// (a)
export function exigerRole(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => { /* … */ };
}
// (b)
export class CreneauModele {
  constructor(private readonly db: Database) {}
  trouver(id: number): Creneau | undefined { /* … SQL … */ }
}
const creneaux = new CreneauControleur(new CreneauModele(db));
// (c) src/db.ts, importé par tous les modèles
export const db = new Database(':memory:');
```

### Réponses attendues (A)

A1, A2 et A3 ont été exécutés (Express 5, better-sqlite3, données de la partie B) ; le corrigé de
A5 a été compilé (`tsc --strict`) et rejoué sur la séquence.

| | Réponse | Chapitre |
|---|---|---|
| A1 | `TypeError: Cannot read properties of undefined (reading 'modele')`, réponse **500** : la méthode est passée sans son objet, `this` vaut `undefined`. Corrections : `creneaux.liste.bind(creneaux)`, une fonction fléchée `(req, res) => creneaux.liste(req, res)`, ou déclarer `liste` comme propriété fléchée dans la classe (ce que fait le projet de la partie B) | 3.1.4 « `this` : l'objet à gauche du point » |
| A2 | **200** (déclarée avant le middleware : les statistiques fuient), **401**, **401** (le middleware répond avant le 404), **404** (hors `/api`) | 3.3.5, quiz sur l'ordre des middlewares |
| A3 | `bar`, **10**, 2, **30**. `COUNT(*)` compte les lignes de la jointure (le créneau 1 apparaît deux fois) : `COUNT(DISTINCT c.id)`. `SUM(c.places)` additionne aussi deux fois le créneau 1 : sous-requête, ou agrégation des créneaux avant la jointure. `inscrits` est juste (`COUNT(colonne)` ignore les `NULL`) | 3.3.4 « Croiser et regrouper » |
| A4 | 1. **403** ; 2. **204** (ou 200 avec un corps) ; 3. **400** ; 4. **409** ; 5. **401** | 3.3.2 « Valider les entrées, choisir le bon code » ; 3.3.5 « Rôles et droits d'accès » |
| A5 | 1. `liste_attente` ; `liste_attente` (**`REFUSER` ignoré** : absent de la table pour cet état) ; `acceptee` ; `acceptee` (**`ACCEPTER` ignoré**) ; `annulee`. Actions exécutées : « prévenir le bénévole » (à `PLACE_LIBEREE`), « libérer la place » (à `ANNULER`). 2. Voir ci-dessous. L'action se fait **hors** de `transition`, qui reste pure : le code appelant compare l'état avant et après, et agit | 3.3.7 « L'automate fini », « Le diagramme d'états-transitions », « Traduire en TypeScript » |
| A6 | (a) **Factory** : une fonction fabrique un middleware configuré (un par liste de rôles) sans répéter son code ; (b) **injection de dépendances** : la base est passée au constructeur au lieu d'être importée, une base de test peut la remplacer ; (c) **Singleton**, sous sa forme naturelle en JavaScript, le **module ES** : évalué une seule fois, il partage la même connexion à tous ceux qui l'importent | 3.5.2 « Factory — une fonction qui choisit quoi fabriquer », « Injection de dépendances — passer plutôt qu'importer », « Singleton — une seule instance partagée » (« La forme naturelle en JS : le module ES ») |

Corrigé de A5, question 2 (toute écriture équivalente est acceptée) :

```ts
type Etat =
  | { nom: 'demandee' }
  | { nom: 'liste_attente' }
  | { nom: 'acceptee' }
  | { nom: 'refusee'; motif: string }
  | { nom: 'annulee' };

type Evenement =
  | { type: 'ACCEPTER'; placesRestantes: number }
  | { type: 'REFUSER'; motif: string }
  | { type: 'PLACE_LIBEREE' }
  | { type: 'ANNULER' };

function transition(etat: Etat, evt: Evenement): Etat {
  switch (etat.nom) {
    case 'demandee':
      if (evt.type === 'ACCEPTER') {
        return evt.placesRestantes > 0 ? { nom: 'acceptee' } : { nom: 'liste_attente' }; // la garde
      }
      if (evt.type === 'REFUSER') return { nom: 'refusee', motif: evt.motif };
      return etat; // ignoré
    // … un case par état ; refusee et annulee renvoient etat (états finaux)
  }
}
```

Erreurs à repérer : un `fetch` ou un envoi de courriel dans `transition` (3.3.7, « Mettre l'appel
réseau dans la fonction de transition ») ; une exception levée pour un événement non prévu (le
modèle l'ignore) ; deux booléens `acceptee` et `enAttente` au lieu d'une union.

Barème : A1 0,5 + 0,5 ; A2 0,25 par requête ; A3 0,25 par colonne bien jugée, plus 0,25 par
correction des deux colonnes fausses ; A4 0,2 par cas ; A5 0,5 (états, ignorés, actions) + 0,5
(type, garde, action hors de la fonction) ; A6 0,25 par extrait.

## Partie B : auditer et développer (machine, 1 h 50, /10)

### Matériel distribué : le projet `benevoles-api/`

L'API de gestion des bénévoles d'un festival. Deux rôles : `benevole` et `coordination`. Elle a
été écrite vite ; elle fonctionne, mais personne n'a vérifié les droits.

`package.json`
```json
{
  "name": "benevoles-api",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "tsx watch --env-file=.env src/server.ts",
    "check": "tsc",
    "droits": "tsx verifier-droits.ts"
  },
  "dependencies": { "bcryptjs": "^3.0.0", "better-sqlite3": "^13.0.0", "express": "^5.0.0", "express-session": "^1.18.0" },
  "devDependencies": { "@types/better-sqlite3": "^7.6.0", "@types/express": "^5.0.0", "@types/express-session": "^1.18.0", "@types/node": "^22.0.0", "tsx": "^4.0.0", "typescript": "^5.7.0" }
}
```

`tsconfig.json` : celui de R2.12 (chapitre 2.6.1, `target` et `lib` en `ES2023`), avec
`"include": ["src", "verifier-droits.ts"]`.

`.env` (labo uniquement ; jamais commité)
```
SESSION_SECRET=labo-examen-a-remplacer-par-une-valeur-aleatoire
```

`src/db.ts`
```ts
import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';

// Base en mémoire : recréée à chaque démarrage, avec les données de l'épreuve.
export const db = new Database(':memory:');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE utilisateurs (
    id        INTEGER PRIMARY KEY,
    email     TEXT NOT NULL UNIQUE,
    empreinte TEXT NOT NULL,
    role      TEXT NOT NULL CHECK (role IN ('benevole', 'coordination'))
  );
  CREATE TABLE creneaux (
    id     INTEGER PRIMARY KEY,
    poste  TEXT NOT NULL,              -- 'bar', 'accueil', 'scene'
    jour   TEXT NOT NULL,              -- '2027-07-09'
    debut  TEXT NOT NULL,              -- '18:00'
    places INTEGER NOT NULL CHECK (places > 0)
  );
  CREATE TABLE inscriptions (
    creneau_id  INTEGER NOT NULL REFERENCES creneaux(id) ON DELETE CASCADE,
    benevole_id INTEGER NOT NULL REFERENCES utilisateurs(id),
    PRIMARY KEY (creneau_id, benevole_id)
  );
`);

const empreinte = (mdp: string) => bcrypt.hashSync(mdp, 10);
db.prepare('INSERT INTO utilisateurs (id, email, empreinte, role) VALUES (?, ?, ?, ?)').run(1, 'nadia@festival.test', empreinte('mdp-coordination-01'), 'coordination');
db.prepare('INSERT INTO utilisateurs (id, email, empreinte, role) VALUES (?, ?, ?, ?)').run(2, 'tom@festival.test', empreinte('mdp-benevole-0002'), 'benevole');
db.prepare('INSERT INTO utilisateurs (id, email, empreinte, role) VALUES (?, ?, ?, ?)').run(3, 'lina@festival.test', empreinte('mdp-benevole-0003'), 'benevole');

const creneau = db.prepare('INSERT INTO creneaux (poste, jour, debut, places) VALUES (?, ?, ?, ?)');
const postes = ['bar', 'accueil', 'scene'];
const jours = ['2027-07-09', '2027-07-10', '2027-07-11'];
const debuts = ['14:00', '18:00', '22:00'];
for (const jour of jours) for (const debut of debuts) for (const poste of postes) {
  if (poste === 'scene' && debut === '14:00') continue; // pas de scène l'après-midi
  creneau.run(poste, jour, debut, poste === 'bar' ? 3 : 2);
}
const inscrire = db.prepare('INSERT INTO inscriptions (creneau_id, benevole_id) VALUES (?, ?)');
for (const [c, b] of [[1, 2], [1, 3], [2, 2], [4, 3], [5, 3], [7, 2]]) inscrire.run(c, b);
```

`src/models/utilisateurs.ts`
```ts
import type { Database } from 'better-sqlite3';

export type Role = 'benevole' | 'coordination';
export interface Utilisateur { id: number; email: string; empreinte: string; role: Role }

export class UtilisateurModele {
  constructor(private readonly db: Database) {}

  trouverParEmail(email: string): Utilisateur | undefined {
    return this.db
      .prepare('SELECT id, email, empreinte, role FROM utilisateurs WHERE email = ?')
      .get(email.trim().toLowerCase()) as Utilisateur | undefined;
  }
}
```

`src/models/creneaux.ts` (départ)
```ts
import type { Database } from 'better-sqlite3';

export interface Creneau { id: number; poste: string; jour: string; debut: string; places: number }
export interface Page<T> { donnees: T[]; page: number; parPage: number; total: number; pages: number }
export interface StatPoste { poste: string; creneaux: number; inscrits: number; places: number }

export class CreneauModele {
  constructor(private readonly db: Database) {}

  trouver(id: number): Creneau | undefined {
    return this.db.prepare('SELECT id, poste, jour, debut, places FROM creneaux WHERE id = ?').get(id) as
      | Creneau
      | undefined;
  }

  // Créneaux auxquels un bénévole est inscrit.
  duBenevole(benevoleId: number): Creneau[] {
    return this.db
      .prepare(
        `SELECT c.id, c.poste, c.jour, c.debut, c.places
         FROM creneaux c JOIN inscriptions i ON i.creneau_id = c.id
         WHERE i.benevole_id = ?
         ORDER BY c.jour, c.debut`,
      )
      .all(benevoleId) as Creneau[];
  }

  supprimer(id: number): boolean {
    return this.db.prepare('DELETE FROM creneaux WHERE id = ?').run(id).changes === 1;
  }

  // B4. Liste paginée, filtrée par poste si `poste` est fourni, triée par jour puis heure.
  lister(poste: string | undefined, page: number, parPage: number): Page<Creneau> {
    throw new Error('à écrire');
  }

  // B5. Par poste : nombre de créneaux, d'inscrits, et total des places.
  statistiques(): StatPoste[] {
    throw new Error('à écrire');
  }
}
```

`src/session.ts` (départ)
```ts
import session from 'express-session';
import type { NextFunction, Request, Response } from 'express';
import type { Role } from './models/utilisateurs.ts';

declare module 'express-session' {
  interface SessionData {
    utilisateur: { id: number; email: string; role: Role };
  }
}

const secret = process.env.SESSION_SECRET;
if (!secret) throw new Error('Variable SESSION_SECRET manquante (fichier .env)');

export const sessions = session({
  name: 'benevoles.sid',
  secret,
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 2 * 60 * 60 * 1000 },
});

export function exigerConnexion(req: Request, res: Response, next: NextFunction): void {
  if (!req.session.utilisateur) {
    res.status(401).json({ erreur: 'Connexion requise' });
    return;
  }
  next();
}

// B2. exigerRole(...roles) : fabrique un middleware (401 sans connexion, 403 sans le rôle).
```

`src/controllers/connexion.ts`
```ts
import bcrypt from 'bcryptjs';
import type { NextFunction, Request, Response } from 'express';
import type { UtilisateurModele } from '../models/utilisateurs.ts';

export class ConnexionControleur {
  constructor(private readonly utilisateurs: UtilisateurModele) {}

  connecter = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { email, motDePasse } = req.body ?? {};
    if (typeof email !== 'string' || typeof motDePasse !== 'string') {
      res.status(400).json({ erreur: 'email et motDePasse requis' });
      return;
    }
    const u = this.utilisateurs.trouverParEmail(email);
    if (!u || !(await bcrypt.compare(motDePasse, u.empreinte))) {
      res.status(401).json({ erreur: 'Email ou mot de passe incorrect' });
      return;
    }
    req.session.regenerate((erreur) => {
      if (erreur) return next(erreur);
      req.session.utilisateur = { id: u.id, email: u.email, role: u.role };
      res.json({ id: u.id, role: u.role });
    });
  };

  deconnecter = (req: Request, res: Response, next: NextFunction): void => {
    req.session.destroy((erreur) => {
      if (erreur) return next(erreur);
      res.clearCookie('benevoles.sid');
      res.status(204).end();
    });
  };
}
```

`src/controllers/creneaux.ts` (départ)
```ts
import type { Request, Response } from 'express';
import type { CreneauModele } from '../models/creneaux.ts';

const POSTES = ['bar', 'accueil', 'scene'];

export class CreneauControleur {
  constructor(private readonly modele: CreneauModele) {}

  // B4. GET /api/creneaux?poste=bar&page=2
  liste = (req: Request, res: Response): void => {
    res.status(501).json({ erreur: 'à écrire' });
  };

  // GET /api/mes-creneaux
  mesCreneaux = (req: Request, res: Response): void => {
    // Un paramètre permet à la coordination de consulter les créneaux d'un bénévole.
    const id = req.query.benevole ? Number(req.query.benevole) : req.session.utilisateur!.id;
    res.json(this.modele.duBenevole(id));
  };

  supprimer = (req: Request, res: Response): void => {
    const supprime = this.modele.supprimer(Number(req.params.id));
    if (!supprime) {
      res.status(404).json({ erreur: 'Créneau introuvable' });
      return;
    }
    res.status(204).end();
  };

  statistiques = (req: Request, res: Response): void => {
    res.json(this.modele.statistiques());
  };
}
```

`src/server.ts` (départ)
```ts
import express from 'express';
import { db } from './db.ts';
import { sessions, exigerConnexion } from './session.ts';
import { UtilisateurModele } from './models/utilisateurs.ts';
import { CreneauModele } from './models/creneaux.ts';
import { ConnexionControleur } from './controllers/connexion.ts';
import { CreneauControleur } from './controllers/creneaux.ts';

const connexion = new ConnexionControleur(new UtilisateurModele(db));
const creneaux = new CreneauControleur(new CreneauModele(db));

export const app = express();
app.use(express.json());
app.use(sessions);

app.post('/api/connexion', connexion.connecter);
app.post('/api/deconnexion', connexion.deconnecter);

app.get('/api/creneaux', creneaux.liste);
app.get('/api/mes-creneaux', exigerConnexion, creneaux.mesCreneaux);
app.delete('/api/creneaux/:id', exigerConnexion, creneaux.supprimer);
app.get('/api/stats/postes', exigerConnexion, creneaux.statistiques);

if (process.env.NODE_ENV !== 'test') {
  app.listen(3000, () => console.log('API sur http://localhost:3000'));
}
```

`verifier-droits.ts` (départ, d'après le chapitre 3.3.5)
```ts
// verifier-droits.ts : prouve la matrice des droits en envoyant de vraies requêtes.
// Usage (serveur lancé) : npm run droits
import assert from 'node:assert/strict';

const BASE = process.env.BASE ?? 'http://localhost:3000';

function navigateur() {
  let cookie = '';
  return async (chemin: string, options: RequestInit = {}): Promise<Response> => {
    const reponse = await fetch(BASE + chemin, {
      ...options,
      redirect: 'manual',
      headers: { 'Content-Type': 'application/json', ...(cookie && { Cookie: cookie }), ...options.headers },
    });
    const recu = reponse.headers.get('set-cookie');
    if (recu) cookie = recu.split(';')[0]!;
    return reponse;
  };
}
const json = (corps: unknown): RequestInit => ({ method: 'POST', body: JSON.stringify(corps) });

// Visiteur
const visiteur = navigateur();
assert.equal((await visiteur('/api/creneaux')).status, 200);
assert.equal((await visiteur('/api/mes-creneaux')).status, 401);

// B1. À compléter : bénévole (tom@festival.test / mdp-benevole-0002),
// coordination (nadia@festival.test / mdp-coordination-01), déconnexion.

console.log('Matrice des droits respectée.');
```

### Énoncé

> Matrice des droits voulue par la coordination du festival :
>
> | Action | Visiteur | Bénévole | Coordination |
> |---|---|---|---|
> | Lister les créneaux (`GET /api/creneaux`) | oui | oui | oui |
> | Voir **ses** créneaux (`GET /api/mes-creneaux`) | non (401) | oui, les siens seulement | oui, les siens |
> | Supprimer un créneau (`DELETE /api/creneaux/:id`) | non (401) | non (403) | oui |
> | Statistiques par poste (`GET /api/stats/postes`) | non (401) | non (403) | oui |
>
> - **B1 (preuve d'abord).** Complétez `verifier-droits.ts` : **une assertion par case** de la
>   matrice (sauf « lister », déjà faite), plus « après déconnexion, plus d'accès ». Lancez-le
>   sur le projet **tel qu'il vous est remis** et copiez dans `reponses.md` la première assertion
>   qui échoue. Ne corrigez rien avant.
> - **B2.** Écrivez `exigerRole` et protégez les routes qui doivent l'être.
> - **B3.** Trouvez la faille de `mes-creneaux`, expliquez-la dans `reponses.md` (qui peut voir
>   quoi, avec quelle requête), corrigez-la. La coordination n'a pas besoin du paramètre.
> - **B4.** `GET /api/creneaux?poste=bar&page=2` : 5 créneaux par page, triés par jour puis heure ;
>   `poste` facultatif, parmi `bar`, `accueil`, `scene` ; `page` facultatif (1 par défaut), entier
>   ≥ 1 ; sinon 400 avec **toutes** les erreurs. Réponse : `{ donnees, page, parPage, total,
>   pages }`. Une page au-delà de la dernière renvoie `donnees: []`. Requêtes préparées
>   uniquement.
> - **B5.** `statistiques()` : pour chaque poste, le nombre de créneaux, d'inscrits et le total des
>   places. Écrivez dans `reponses.md`, **avant** de coder, les valeurs attendues pour `bar`.
> - **B6.** Dans `reponses.md`, citez deux patterns de création ou principes du chapitre 3.5.2
>   (Factory, Builder, Singleton, injection de dépendances) présents dans ce projet, avec le
>   fichier et la raison de leur présence (deux phrases chacun).
>
> À la fin : `npm run check` sans erreur, et `npm run droits` affiche « Matrice des droits
> respectée. ».

### Corrigé (B)

Tout ce qui suit a été exécuté : `tsc` sans erreur ; le script de droits complet **échoue** sur le
projet de départ (Tom reçoit les créneaux de Lina : `actual [1, 4, 5]`, `expected [1, 2, 7]`) et
**passe** sur le projet corrigé ; les réponses de `GET /api/creneaux` et des statistiques sont
celles indiquées.

**B1** (`verifier-droits.ts`, partie à écrire) :

```ts
assert.equal((await visiteur('/api/creneaux/3', { method: 'DELETE' })).status, 401);
assert.equal((await visiteur('/api/stats/postes')).status, 401);

// Bénévole : ses créneaux, et seulement les siens ; ni suppression ni statistiques
const tom = navigateur();
assert.equal((await tom('/api/connexion', json({ email: 'tom@festival.test', motDePasse: 'mdp-benevole-0002' }))).status, 200);
const siens = (await (await tom('/api/mes-creneaux?benevole=3')).json()) as { id: number }[];
assert.deepEqual(siens.map((c) => c.id), [1, 2, 7]);
assert.equal((await tom('/api/creneaux/3', { method: 'DELETE' })).status, 403);
assert.equal((await tom('/api/stats/postes')).status, 403);

// Coordination : tout
const nadia = navigateur();
assert.equal((await nadia('/api/connexion', json({ email: 'nadia@festival.test', motDePasse: 'mdp-coordination-01' }))).status, 200);
assert.equal((await nadia('/api/stats/postes')).status, 200);
assert.equal((await nadia('/api/creneaux/3', { method: 'DELETE' })).status, 204);
assert.equal((await nadia('/api/creneaux/3', { method: 'DELETE' })).status, 404);

// Après déconnexion
assert.equal((await tom('/api/deconnexion', { method: 'POST' })).status, 204);
assert.equal((await tom('/api/mes-creneaux')).status, 401);
```

Le point clé est l'assertion `mes-creneaux?benevole=3` : une preuve qui n'essaie que le cas
nominal (`/api/mes-creneaux` sans paramètre) passe sur le projet de départ et ne trouve rien.
Sur le projet de départ, l'ordre d'échec dépend de l'ordre des assertions : avec celui ci-dessus,
la première qui échoue est celle de la faille B3 ; un étudiant qui teste d'abord la suppression
verra échouer `DELETE` (204 au lieu de 403). Les deux sont justes.

**B2** (`src/session.ts`) :

```ts
export function exigerRole(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const utilisateur = req.session.utilisateur;
    if (!utilisateur) {
      res.status(401).json({ erreur: 'Connexion requise' });
      return;
    }
    if (!roles.includes(utilisateur.role)) {
      res.status(403).json({ erreur: 'Action réservée à : ' + roles.join(', ') });
      return;
    }
    next();
  };
}
```
```ts
// src/server.ts
app.delete('/api/creneaux/:id', exigerRole('coordination'), creneaux.supprimer);
app.get('/api/stats/postes', exigerRole('coordination'), creneaux.statistiques);
```

**B3** : contrôle d'accès défaillant sur une ressource (IDOR) : toute personne connectée lit les
créneaux de n'importe quel bénévole avec `?benevole=<id>`. Le rôle ne suffit pas, il faut le
critère « les siens » (3.3.5, fin de « Rôles et droits d'accès » ; repris en 4.2.4). Correction :

```ts
mesCreneaux = (req: Request, res: Response): void => {
  res.json(this.modele.duBenevole(req.session.utilisateur!.id));
};
```

(Le `!` est justifié par `exigerConnexion` placé avant ; accepter une garde explicite.)

**B4** :

```ts
// src/controllers/creneaux.ts
liste = (req: Request, res: Response): void => {
  const poste = typeof req.query.poste === 'string' ? req.query.poste : undefined;
  const page = req.query.page === undefined ? 1 : Number(req.query.page);
  const erreurs: string[] = [];
  if (poste !== undefined && !POSTES.includes(poste)) erreurs.push(`poste : ${POSTES.join(', ')}`);
  if (!Number.isInteger(page) || page < 1) erreurs.push('page : entier supérieur ou égal à 1');
  if (erreurs.length > 0) {
    res.status(400).json({ erreurs });
    return;
  }
  res.json(this.modele.lister(poste, page, 5));
};
```
```ts
// src/models/creneaux.ts
lister(poste: string | undefined, page: number, parPage: number): Page<Creneau> {
  const filtre = poste === undefined ? '' : 'WHERE poste = ?';
  const valeurs = poste === undefined ? [] : [poste];
  const { n } = this.db.prepare(`SELECT COUNT(*) AS n FROM creneaux ${filtre}`).get(...valeurs) as { n: number };
  const donnees = this.db
    .prepare(`SELECT id, poste, jour, debut, places FROM creneaux ${filtre} ORDER BY jour, debut, id LIMIT ? OFFSET ?`)
    .all(...valeurs, parPage, (page - 1) * parPage) as Creneau[];
  return { donnees, page, parPage, total: n, pages: Math.ceil(n / parPage) };
}
```

Le fragment `WHERE poste = ?` est un texte fixe choisi par le code, la valeur passe par `?` :
c'est une requête préparée. Résultats obtenus : `/api/creneaux` → créneaux 1 à 5, `total` 24,
`pages` 5 ; `?page=5` → 21 à 24 ; `?poste=scene&page=2` → le créneau 24 seul (`total` 6) ;
`?poste=piscine&page=0` → 400 avec les **deux** erreurs ; `?page=abc` → 400 ; `?page=6` → 200,
`donnees: []`. Le tri `ORDER BY jour, debut, id` : sans `id`, l'ordre entre deux créneaux du même
jour et de la même heure n'est pas garanti, et une ligne peut apparaître sur deux pages.

**B5** :

```ts
statistiques(): StatPoste[] {
  return this.db
    .prepare(
      `SELECT c.poste,
              COUNT(DISTINCT c.id)  AS creneaux,
              COUNT(i.benevole_id)  AS inscrits,
              (SELECT SUM(places) FROM creneaux WHERE poste = c.poste) AS places
       FROM creneaux c LEFT JOIN inscriptions i ON i.creneau_id = c.id
       GROUP BY c.poste
       ORDER BY c.poste`,
    )
    .all() as StatPoste[];
}
```

Résultat obtenu : accueil 9 créneaux, 3 inscrits, 18 places ; bar 9, 2, **27** ; scène 6, 1, 12.
Avec `COUNT(*)` et `SUM(c.places)` (A3), `bar` donne 10 créneaux et 30 places : c'est la valeur
attendue écrite **avant** qui permet à l'étudiant de le voir. Accepter toute requête juste (deux
requêtes assemblées en TypeScript, sous-requête dans le `FROM`).

**B6** (exemples acceptés) : injection de dépendances (`new CreneauModele(db)` dans `server.ts` : une
base de test peut être passée à la place) ; Factory (`exigerRole` fabrique un middleware
configuré) ; Singleton sous forme de module ES (`db` dans `src/db.ts`, `sessions` dans
`src/session.ts` : une seule instance partagée par tous les imports). Accepter aussi, s'il est
justifié, un pattern vu ailleurs (Repository pour les modèles, MVC en rappel du S2), sans que
cela soit exigé.

### Barème B (/10)

| Critère | Points | Attendu |
|---|---|---|
| B1 preuves | 2,5 | Une assertion par case, dont l'accès aux créneaux d'un autre bénévole ; échec relevé sur le projet de départ **avant** correction ; script qui passe à la fin |
| B2 rôles | 1,5 | Fabrique de middleware, 401 contre 403 distingués, deux routes protégées |
| B3 faille | 1,5 | Faille décrite (qui, quoi, comment), corrigée par la session et non par un contrôle de rôle sur le paramètre |
| B4 pagination | 2 | Validation complète (toutes les erreurs), `LIMIT`/`OFFSET` préparés, total et nombre de pages justes, tri stable |
| B5 statistiques | 1,5 | Valeurs attendues écrites avant, requête juste (pas de double comptage) |
| B6 patterns | 1 | Deux patterns bien situés et justifiés |

## Partie C : oral au poste (10 min, /4)

Deux questions (1 pt chacune), puis une modification en direct (2 pts).

- « Votre script prouve-t-il que la faille B3 a disparu, ou seulement qu'elle a disparu pour Tom ?
  Que faudrait-il ajouter ? » (Ce que la preuve couvre, ce qu'elle ne couvre pas.)
- « Si l'interface n'affiche jamais le bouton Supprimer aux bénévoles, pourquoi protéger la route ? »
  (3.3.5 « Cacher le bouton ne protège rien ».)
- « Pourquoi `liste` est-elle écrite `liste = (req, res) => …` dans la classe ? Que se passerait-il
  avec une méthode classique ? » (Lien avec A1.)
- « Dessinez les états d'un créneau vus par la coordination (ouvert, complet, annulé…) et la
  transition que déclenche une inscription. Où vérifiez-vous la garde "il reste une place" :
  dans le modèle, dans le contrôleur ? » (3.3.7, et le lien avec la route.)
- « Montrez-moi l'injection de dépendances à l'œuvre : comment testeriez-vous `CreneauModele`
  sans toucher à la base de l'application ? »
- **Relecture d'un code généré** : « Un agent corrige la faille B3 en retirant le paramètre
  `?benevole=` des appels du front. Votre script de preuves passe. Fusionnez-vous ? » (Non : la
  route accepte toujours le paramètre, c'est le plafond 2 de cette épreuve ; et si le script passe,
  il ne rejoue pas l'attaque avec un autre compte. Geste attendu : relancer la requête de l'attaque.
  3.3.5, 3.8.5 « Relire le diff » ; d'autres *diffs* avec corrigés : [banque de diffs](banque-diffs/).)

**Modifications (5 min, prédire d'abord)** :

- `POST /api/creneaux/:id/inscription` pour la personne connectée : 404, 409 si déjà inscrite,
  409 si complet, 201 sinon. Quelle requête pour « complet » ?
- Laisser la coordination consulter les créneaux d'un bénévole, **proprement** :
  `GET /api/benevoles/:id/creneaux` réservé à la coordination.
- Ajouter le filtre `?jour=2027-07-10` à la liste, validé (format `AAAA-MM-JJ`).

## Règles de plafonnement

1. **SQL concaténé avec une valeur extérieure** (`poste`, `page`) : B4 plafonné à 1/2.
2. **B3 « corrigée » en masquant le paramètre côté client**, ou en vérifiant seulement le rôle :
   B3 vaut 0.
3. **Script de preuves écrit après les corrections**, sans échec relevé sur le projet de départ :
   B1 plafonné à 1,5/2,5. Une preuve qui n'a jamais échoué n'a rien prouvé.
4. **`npm run check` en erreur** : les fichiers concernés valent 0 dans leur critère.
5. **Code non expliqué** à l'oral : note finale plafonnée à 10/20.

## Variantes

- **Domaine** : réservations de salles d'une association (`membre`, `bureau` ; « ses
  réservations »), commandes d'un atelier de sérigraphie (`client`, `atelier` ; « ses
  commandes »), copies d'un concours photo (`candidat`, `jury` ; « ses photos »). Gardez une liste
  publique paginée, une ressource « à soi » vulnérable, une suppression et des statistiques
  réservées.
- **Faille** : remplacez le paramètre de requête par un identifiant dans le chemin
  (`/api/benevoles/:id/creneaux` protégé par `exigerConnexion` seulement), ou par une route
  `PATCH` qui modifie un créneau sans contrôle de rôle.
- **A3** : changez le poste et le nombre d'inscrits du créneau doublé ; ajoutez un `AVG(places)`
  (faussé de la même façon). Exécutez la requête sur la base avant de distribuer.
- **A5** : la commande d'un atelier (`panier`, `payee`, `preparee`, `retiree`, `annulee`), ou le
  lecteur audio de l'exercice de 3.3.7. Rejouez la séquence avec la fonction `transition` avant de
  distribuer.
- **A6** : remplacez (c) par un Builder (un objet d'options pour construire une requête de
  recherche, 3.5.2 « En TypeScript, l'objet d'options suffit souvent »).
