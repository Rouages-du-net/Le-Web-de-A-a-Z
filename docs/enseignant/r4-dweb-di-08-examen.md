# R4.DWeb-DI.08 Développement back (S4 ; R4.DWeb-DI.07 au PN 2022) : épreuve, sujet, corrigé, barème

Contenu réservé aux enseignants, non publié (voir [README](README.md)).

> **Passage au PN 2027 (lot 3) :** ce fichier s'appelait `r4-dweb-di-07-examen.md` : au PN 2027, le
> développement back est R4.DWeb-DI.08 (15 h dont 10 de TP, AC24.02 et AC24.03), et R4.DWeb-DI.07
> désigne le développement front. Le sujet a été écrit pour le back de 2022, qui comprenait
> l'authentification (ancien 4.2.2) et la sécurité web (ancien 4.2.4). Ces deux chapitres sont
> désormais 4.3.5 et 4.3.6, en R4.DWeb-DI.06 (déploiement de services) : les références « 4.2.2 » et
> « 4.2.4 » ci-dessous les désignent. L'audit et la preuve d'exploitation (partie B) relèvent donc
> de R4.DWeb-DI.06 ; pour R4.DWeb-DI.08, gardez la lecture des couches, le N+1 et le découpage en
> couches, et ajoutez une question sur les services web (4.2.6 XML, 4.2.7 au-delà de REST) et sur
> le framework serveur (4.2.5). Durée à ramener à 2 h (plan de séances).

| | |
|---|---|
| **Ressource** | R4.DWeb-DI.08 Développement back (PN 2027 : AC24.02, AC24.03 ; au PN 2022 : R4.DWeb-DI.07, AC24.02 et AC24.04) |
| **Chapitres évalués** | 4.2.1 Architecture serveur · 4.2.2 Authentification (désormais 4.3.5, R4.DWeb-DI.06) · 4.2.3 ORM et base de données · 4.2.4 Sécurité web (désormais 4.3.6, R4.DWeb-DI.06) · rappels de 3.3.5 Sessions et droits |
| **Format** | Lecture et prédiction sur papier (30 min) ; audit, preuve d'exploitation, correction et découpage en couches d'une API fournie (1 h 50) ; oral au poste (15 min) |
| **Durée totale** | 2 h 20 de composition, plus 15 min d'oral |
| **Note** | /20 : A papier /6, B machine /10, C oral /4 |

## Conditions

- **Documents autorisés** : le livre, MDN, la documentation d'Express, d'express-session, de
  better-sqlite3 et de bcryptjs, la page OWASP Top 10. **IA non autorisée.**
- **Pourquoi** : le chapitre 4.2.4 se termine par « Attaquer le code généré pour prouver qu'il
  tient », 4.2.2 par « Prouver qu'un code d'authentification est sûr ». L'épreuve évalue
  exactement ce geste, sur un code que l'étudiant n'a pas écrit : trouver la faille, **la prouver
  par une requête**, la corriger, prouver la correction. Un assistant peut proposer des correctifs ;
  il ne remplace pas la preuve, et l'épreuve note la preuve.
- **Cadre éthique, à rappeler en tête du sujet** : les attaques se font uniquement contre le
  serveur local de l'épreuve. Les mêmes requêtes contre un service réel sans autorisation sont une
  infraction.
- **Postes** : Node.js LTS ; projet fourni avec `node_modules` (express, express-session,
  better-sqlite3, bcryptjs, tsx, typescript, vitest). La base `musique.db` est recréée à chaque
  démarrage du serveur.
- **Rendu** : `src/`, `attaques.ts`, `rapport.md`.

## Partie A : lire et prédire (papier, 30 min, /6)

**A1 (1,5 pt).** Ce gestionnaire fait tout. Pour chaque ligne numérotée, dites dans quelle couche
elle doit aller (route, service, dépôt de données), et quelle erreur métier le service doit lever
à la place de chaque `res.status(…)`.

```ts
app.post('/api/prets', async (req, res) => {
  const { instrumentId } = req.body;                                                         // 1
  if (!Number.isInteger(instrumentId)) return res.status(400).json({ erreur: 'instrumentId' }); // 2
  const instrument = db.prepare('SELECT * FROM instruments WHERE id = ?').get(instrumentId);  // 3
  if (!instrument) return res.status(404).json({ erreur: 'Instrument introuvable' });        // 4
  const enCours = db.prepare('SELECT COUNT(*) AS n FROM prets WHERE compte_id = ?')
    .get(req.session.compte.id).n;                                                           // 5
  if (enCours >= 2) return res.status(409).json({ erreur: 'Deux prêts au maximum' });        // 6
  db.prepare('INSERT INTO prets (instrument_id, compte_id, jusquau) VALUES (?, ?, ?)')
    .run(instrumentId, req.session.compte.id, finDeTrimestre());                             // 7
  res.status(201).json({ ok: true });                                                        // 8
});
```

**A2 (1 pt).** Deux élèves ont le même mot de passe. Dans une table où les empreintes sont des
SHA-256 sans sel, que voit un attaquant qui a volé la table ? Et avec bcrypt ? Sur le poste de
l'épreuve, un essai de dictionnaire coûte environ 0,004 ms contre une empreinte SHA-256, environ
300 ms contre une empreinte bcrypt de coût 12 : combien de temps pour essayer un dictionnaire d'un
million de mots contre **une** empreinte, dans chaque cas ? bcrypt protège-t-il un mot de passe
qui est dans le dictionnaire ?

**A3 (1 pt).** Une application range un JWT dans `localStorage` et l'envoie dans l'en-tête
`Authorization`. Citez deux conséquences par rapport à une session dans un cookie `HttpOnly` :
une sur le vol par XSS, une sur la déconnexion d'un compte compromis.

**A4 (1 pt).** Combien de requêtes SQL pour afficher 50 prêts ? Réécrivez en une requête.

```ts
const prets = db.prepare('SELECT id, instrument_id FROM prets').all();
for (const p of prets) {
  p.instrument = db.prepare('SELECT nom FROM instruments WHERE id = ?').get(p.instrument_id);
}
```

**A5 (0,75 pt).** Emprunter, c'est insérer un prêt **et** décrémenter le stock de l'instrument.
Le serveur s'arrête entre les deux requêtes. Dans quel état est la base ? Comment l'éviter ?

**A6 (0,75 pt).** Le cookie de session est `SameSite=Lax`. L'école ajoute une route qui annule un
prêt. Une page piégée, sur un autre site, envoie automatiquement un formulaire vers cette route.
L'annulation réussit-elle si la route est en `POST` ? Si elle est en `GET` et que la page piégée
redirige le navigateur vers son adresse ? Quelle règle en tirer ?

### Réponses attendues (A)

| | Réponse | Chapitre |
|---|---|---|
| A1 | 1-2 : route (lire et valider la forme de la requête) ; 3, 5, 7 : dépôt (SQL) ; 4, 6 : service (règles métier), qui lève `Introuvable('Instrument')` et une erreur de conflit (« Deux prêts au maximum ») ; 8 : route. Le gestionnaire d'erreurs traduit les erreurs métier en 404 et 409. Accepter la validation dans le service si elle est justifiée (« Où placer la validation ? ») | 4.2.1 en entier |
| A2 | SHA-256 sans sel : deux empreintes **identiques** (on sait qu'elles partagent un mot de passe ; un seul calcul les attaque toutes les deux). bcrypt : empreintes différentes (sel). Un million d'essais : environ **4 s** contre environ **300 000 s, plus de trois jours**. Non : un mot de passe de dictionnaire tombe quand même, plus lentement ; il faut aussi une politique de mots de passe | 4.2.2 « Stocker un mot de passe : hacher, pas chiffrer » |
| A3 | Un script injecté (XSS) **lit** le jeton dans `localStorage` et l'envoie ailleurs ; un cookie `HttpOnly` n'est pas lisible par le script. Un JWT reste valable jusqu'à son expiration : pour déconnecter un compte compromis, il faut une liste de révocation ou une expiration courte ; une session se détruit côté serveur | 4.2.2 « Se souvenir de l'utilisateur : session ou jeton » |
| A4 | **51** (1 + 50 : le problème N+1). `SELECT p.id, i.nom FROM prets p JOIN instruments i ON i.id = p.instrument_id` | 4.2.3 « Le problème N+1 » |
| A5 | Prêt enregistré, stock non décrémenté : base incohérente. Une **transaction** (`db.transaction(() => { … })` avec better-sqlite3, `$transaction` avec Prisma) : tout ou rien | 4.2.3 « Les transactions » |
| A6 | `POST` : non, `SameSite=Lax` n'envoie pas le cookie sur un `POST` venu d'un autre site. `GET` avec navigation de haut niveau (redirection, lien) : **oui**, `Lax` envoie le cookie dans ce cas. Règle : une action qui modifie n'est jamais en `GET` | 4.2.4 « CSRF » ; 3.3.5 (déconnexion en `POST`) |

Barème : A1 1,5 (0,15 par ligne, plus 0,3 pour les erreurs métier) ; A2 0,25 par élément ; A3
0,5 + 0,5 ; A4 0,5 + 0,5 ; A5 et A6 0,75.

## Partie B : auditer, prouver, corriger (machine, 1 h 50, /10)

### Matériel distribué : le projet `pret-instruments/`

L'API de prêt d'instruments d'une école de musique. Deux rôles : `eleve` et `professeur`. Un élève
ne doit voir que **ses** prêts ; un professeur les voit tous ; les instruments « réservés » ne
figurent jamais dans la recherche publique ; les commentaires sont publics.

`package.json`
```json
{
  "name": "pret-instruments",
  "private": true,
  "type": "module",
  "scripts": { "dev": "tsx watch --env-file=.env src/server.ts", "check": "tsc", "test": "vitest", "attaques": "tsx attaques.ts" },
  "dependencies": { "bcryptjs": "^3.0.0", "better-sqlite3": "^13.0.0", "express": "^5.0.0", "express-session": "^1.18.0" },
  "devDependencies": { "@types/better-sqlite3": "^7.6.0", "@types/express": "^5.0.0", "@types/express-session": "^1.18.0", "@types/node": "^22.0.0", "tsx": "^4.0.0", "typescript": "^5.7.0", "vitest": "^5.0.0" }
}
```

`tsconfig.json` : celui de R2.12, avec `"include": ["src", "attaques.ts"]`. `.env` :
`SESSION_SECRET=` suivi d'une valeur aléatoire (il sert après correction).

Comptes de test : `ana@ecole-musique.test` / `violoncelle` (élève, prêt 1) ;
`ben@ecole-musique.test` / `Tr0mb0ne!2027-ben` (élève, prêt 2) ;
`prof@ecole-musique.test` / `Sol-Fa-Si-2027!prof` (professeur).

`src/db.ts`
```ts
import Database from 'better-sqlite3';
import { createHash } from 'node:crypto';

// La base est recréée à chaque démarrage du serveur.
export const db = new Database('musique.db');
db.pragma('foreign_keys = ON');
db.exec(`
  DROP TABLE IF EXISTS commentaires; DROP TABLE IF EXISTS prets;
  DROP TABLE IF EXISTS instruments; DROP TABLE IF EXISTS comptes;
  CREATE TABLE comptes (id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL, empreinte TEXT NOT NULL,
                        role TEXT NOT NULL CHECK (role IN ('eleve', 'professeur')));
  CREATE TABLE instruments (id INTEGER PRIMARY KEY, nom TEXT NOT NULL, reserve INTEGER NOT NULL DEFAULT 0);
  CREATE TABLE prets (id INTEGER PRIMARY KEY, instrument_id INTEGER NOT NULL REFERENCES instruments(id),
                      compte_id INTEGER NOT NULL REFERENCES comptes(id), jusquau TEXT NOT NULL);
  CREATE TABLE commentaires (id INTEGER PRIMARY KEY, instrument_id INTEGER NOT NULL REFERENCES instruments(id),
                             compte_id INTEGER NOT NULL REFERENCES comptes(id), texte TEXT NOT NULL);
`);
const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');
const compte = db.prepare('INSERT INTO comptes (id, email, empreinte, role) VALUES (?, ?, ?, ?)');
compte.run(1, 'ana@ecole-musique.test', sha256('violoncelle'), 'eleve');
compte.run(2, 'ben@ecole-musique.test', sha256('Tr0mb0ne!2027-ben'), 'eleve');
compte.run(3, 'prof@ecole-musique.test', sha256('Sol-Fa-Si-2027!prof'), 'professeur');
const instrument = db.prepare('INSERT INTO instruments (id, nom, reserve) VALUES (?, ?, ?)');
instrument.run(1, 'Violon 3/4', 0);
instrument.run(2, 'Violoncelle 1/2', 0);
instrument.run(3, 'Trompette Yamaha', 0);
instrument.run(4, 'Violon de concert (prêt réservé aux professeurs)', 1);
db.prepare('INSERT INTO prets (id, instrument_id, compte_id, jusquau) VALUES (?, ?, ?, ?)').run(1, 2, 1, '2027-06-30');
db.prepare('INSERT INTO prets (id, instrument_id, compte_id, jusquau) VALUES (?, ?, ?, ?)').run(2, 3, 2, '2027-06-30');
```

`src/server.ts`
```ts
import express, { type NextFunction, type Request, type Response } from 'express';
import session from 'express-session';
import { createHash } from 'node:crypto';
import { db } from './db.ts';

declare module 'express-session' {
  interface SessionData { compte: { id: number; role: 'eleve' | 'professeur' } }
}

export const app = express();
app.use(express.json());
app.use(session({ name: 'musique.sid', secret: 'secret-de-l-ecole-2027', resave: false, saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax' } }));

function exigerConnexion(req: Request, res: Response, next: NextFunction): void {
  if (!req.session.compte) { res.status(401).json({ erreur: 'Connexion requise' }); return; }
  next();
}

app.post('/api/connexion', (req, res) => {
  const { email, motDePasse } = req.body ?? {};
  const compte = db.prepare('SELECT id, role, empreinte FROM comptes WHERE email = ?').get(String(email)) as
    | { id: number; role: 'eleve' | 'professeur'; empreinte: string } | undefined;
  const empreinte = createHash('sha256').update(String(motDePasse)).digest('hex');
  if (!compte || compte.empreinte !== empreinte) { res.status(401).json({ erreur: 'Identifiants incorrects' }); return; }
  req.session.regenerate(() => {
    req.session.compte = { id: compte.id, role: compte.role };
    res.json({ id: compte.id, role: compte.role });
  });
});

// Instruments disponibles pour les élèves (les instruments réservés n'y figurent pas).
app.get('/api/instruments', (req, res) => {
  const q = String(req.query.q ?? '');
  const lignes = db.prepare(`SELECT id, nom FROM instruments WHERE reserve = 0 AND nom LIKE '%${q}%'`).all();
  res.json(lignes);
});

// Détail d'un prêt.
app.get('/api/prets/:id', exigerConnexion, (req, res) => {
  const pret = db.prepare(
    `SELECT p.id, p.jusquau, i.nom AS instrument, c.email AS emprunteur
     FROM prets p JOIN instruments i ON i.id = p.instrument_id JOIN comptes c ON c.id = p.compte_id
     WHERE p.id = ?`).get(Number(req.params.id));
  if (!pret) { res.status(404).json({ erreur: 'Prêt introuvable' }); return; }
  res.json(pret);
});

// Commenter un instrument.
app.post('/api/instruments/:id/commentaires', exigerConnexion, (req, res) => {
  const texte = String(req.body?.texte ?? '').trim();
  if (texte === '' || texte.length > 500) { res.status(400).json({ erreur: 'texte : 1 à 500 caractères' }); return; }
  db.prepare('INSERT INTO commentaires (instrument_id, compte_id, texte) VALUES (?, ?, ?)')
    .run(Number(req.params.id), req.session.compte!.id, texte);
  res.status(201).json({ ok: true });
});

// Page publique d'un instrument, avec ses commentaires.
app.get('/instruments/:id', (req, res) => {
  const instrument = db.prepare('SELECT id, nom FROM instruments WHERE id = ? AND reserve = 0').get(Number(req.params.id)) as
    | { id: number; nom: string } | undefined;
  if (!instrument) { res.status(404).send('Instrument introuvable'); return; }
  const commentaires = db.prepare('SELECT texte FROM commentaires WHERE instrument_id = ?').all(instrument.id) as { texte: string }[];
  res.send(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>${instrument.nom}</title></head>
<body><h1>${instrument.nom}</h1><ul>${commentaires.map((c) => `<li>${c.texte}</li>`).join('')}</ul></body></html>`);
});

app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  res.status(500).json({ erreur: err.message, pile: err.stack });
});

if (process.env.NODE_ENV !== 'test') app.listen(3000, () => console.log('http://localhost:3000'));
```

`dictionnaire.txt` (vingt mots, un par ligne) : `azerty`, `123456`, `motdepasse`, `soleil`,
`musique`, `piano`, `guitare`, `violon`, `violoncelle`, `trompette`, `batterie`, `solfege`,
`doremi`, `bonjour`, `liberte`, `2027`, `iut2027`, `chocolat`, `football`, `marseille`.

`attaques.ts` (départ)
```ts
// attaques.ts : chaque vérification décrit le comportement SÛR attendu.
// Sur le code vulnérable, elles échouent : c'est la preuve de la faille.
// Usage (serveur lancé) : npx tsx attaques.ts
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';

const BASE = process.env.BASE ?? 'http://localhost:3000';
const resultats: [string, boolean, string][] = [];
function verifier(nom: string, sur: boolean, observe: string): void {
  resultats.push([nom, sur, observe]);
}
function navigateur() {
  let cookie = '';
  return async (chemin: string, options: RequestInit = {}): Promise<Response> => {
    const r = await fetch(BASE + chemin, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...(cookie && { Cookie: cookie }), ...options.headers },
    });
    const recu = r.headers.get('set-cookie');
    if (recu) cookie = recu.split(';')[0]!;
    return r;
  };
}
const post = (corps: unknown): RequestInit => ({ method: 'POST', body: JSON.stringify(corps) });

// À vous : une vérification par faille soupçonnée (au moins cinq), puis :

console.table(resultats.map(([nom, sur, observe]) => ({ vérification: nom, sûr: sur ? 'oui' : 'NON', observé: observe })));
process.exitCode = resultats.every(([, sur]) => sur) ? 0 : 1;
```

### Énoncé

> - **B1 (preuves, avant toute correction).** Lisez le code. Pour chaque faille que vous
>   soupçonnez, écrivez dans `attaques.ts` une vérification qui décrit le comportement **sûr**
>   attendu (elle doit donc échouer sur le code fourni). Lancez le script sur le code fourni et
>   collez le tableau obtenu dans `rapport.md`. Pour les empreintes, considérez que le fichier
>   `musique.db` a été volé : mesurez ce que coûte une attaque par dictionnaire.
> - **B2 (corrections).** Corrigez chaque faille, la plus grave d'abord. Dans `rapport.md`, pour
>   chacune : famille (OWASP), gravité argumentée en une phrase, correction. Relancez
>   `attaques.ts` : tout doit être « oui ». Collez le nouveau tableau.
> - **B3 (couches).** Découpez la route `GET /api/prets/:id` en trois couches (`routes/`,
>   `services/`, `repositories/`) avec une erreur métier traduite en code HTTP par le
>   gestionnaire d'erreurs. Écrivez un test Vitest du service **sans HTTP** (quatre cas).
> - **B4 (une limite).** Une faille au moins n'est pas réglée par vos corrections de code.
>   Laquelle, et que faut-il faire ? (Indice : regardez qui est tombé dans l'attaque par
>   dictionnaire après correction.)

### Corrigé (B)

Exécuté : sur le code fourni, le script affiche **cinq vérifications sur six en échec** (la
lecture de son propre prêt passe) ; après correction, les six passent, `tsc` est sans erreur et le
test du service passe (4 cas).

Tableau obtenu sur le code fourni :

| Vérification | Sûr | Observé |
|---|---|---|
| Injection SQL dans la recherche | NON | ids renvoyés : 1, 2, 3, 4 (le 4 est réservé) |
| Lecture du prêt d'un autre élève | NON | statut 200 |
| Lecture de son propre prêt | oui | statut 200 |
| XSS dans les commentaires | NON | HTML brut dans la page |
| Pile d'appels renvoyée au client | NON | statut 500, message du `JSON.parse` et pile complète |
| Empreintes salées et lentes | NON | empreinte SHA-256 hexadécimale |

Attaque par dictionnaire : 60 essais en 0,2 ms (0,004 ms par essai), mot de passe d'Ana trouvé.
Après correction : 60 essais en 18 s environ (300 ms par essai, coût 12), et le mot de passe d'Ana
**est encore trouvé** : c'est la réponse à B4.

`attaques.ts` complet (corrigé de B1) :

```ts
// attaques.ts : chaque vérification décrit le comportement SÛR attendu.
// Sur le code vulnérable, elles échouent : c'est la preuve de la faille.
// Usage (serveur lancé) : npx tsx attaques.ts
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';

const BASE = process.env.BASE ?? 'http://localhost:3000';
const resultats: [string, boolean, string][] = [];
function verifier(nom: string, sur: boolean, observe: string): void {
  resultats.push([nom, sur, observe]);
}
function navigateur() {
  let cookie = '';
  return async (chemin: string, options: RequestInit = {}): Promise<Response> => {
    const r = await fetch(BASE + chemin, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...(cookie && { Cookie: cookie }), ...options.headers },
    });
    const recu = r.headers.get('set-cookie');
    if (recu) cookie = recu.split(';')[0]!;
    return r;
  };
}
const post = (corps: unknown): RequestInit => ({ method: 'POST', body: JSON.stringify(corps) });

// 1. Injection SQL : la recherche ne doit jamais renvoyer un instrument réservé.
const visiteur = navigateur();
const injection = encodeURIComponent("%' OR 1=1 --");
const trouves = (await (await visiteur(`/api/instruments?q=${injection}`)).json()) as { id: number }[];
verifier('Injection SQL dans la recherche', !trouves.some((i) => i.id === 4), `ids renvoyés : ${trouves.map((i) => i.id)}`);

// 2. Contrôle d'accès : Ana (élève) ne lit pas le prêt de Ben.
const ana = navigateur();
await ana('/api/connexion', post({ email: 'ana@ecole-musique.test', motDePasse: 'violoncelle' }));
const pretBen = await ana('/api/prets/2');
verifier("Lecture du prêt d'un autre élève", pretBen.status === 404, `statut ${pretBen.status}`);
const pretAna = await ana('/api/prets/1');
verifier('Lecture de son propre prêt', pretAna.status === 200, `statut ${pretAna.status}`);

// 3. XSS stockée : un commentaire ne doit pas devenir du HTML actif.
await ana('/api/instruments/1/commentaires', post({ texte: '<img src=x onerror=alert(document.cookie)>' }));
const page = await (await visiteur('/instruments/1')).text();
verifier('XSS dans les commentaires', !page.includes('<img src=x'), page.includes('&lt;img') ? 'échappé' : 'HTML brut dans la page');

// 4. Fuite d'informations : une erreur ne renvoie ni message interne ni pile d'appels.
const casse = await visiteur('/api/connexion', { method: 'POST', body: '{' });
const corps = await casse.text();
verifier("Pile d'appels renvoyée au client", !corps.includes('node_modules') && casse.status === 400, `statut ${casse.status}, ${corps.slice(0, 60)}`);

// 5. Empreintes : on suppose la base volée (fichier musique.db copié).
const fuite = new Database('musique.db', { readonly: true })
  .prepare('SELECT email, empreinte FROM comptes').all() as { email: string; empreinte: string }[];
const lentes = fuite.every((c) => /^\$2[aby]\$(1[2-9]|[2-3]\d)\$/.test(c.empreinte));
verifier('Empreintes salées et lentes (bcrypt, coût ≥ 12)', lentes, fuite[0]!.empreinte.slice(0, 7) + '…');
const mots = readFileSync('dictionnaire.txt', 'utf8').split('\n').filter(Boolean);
const debut = performance.now();
const tombes: string[] = [];
for (const c of fuite) {
  for (const m of mots) {
    const ok = c.empreinte.startsWith('$2')
      ? await bcrypt.compare(m, c.empreinte)
      : createHash('sha256').update(m).digest('hex') === c.empreinte;
    if (ok) tombes.push(`${c.email} (${m})`);
  }
}
const ms = performance.now() - debut;
console.log(`Attaque par dictionnaire : ${mots.length * fuite.length} essais en ${ms.toFixed(1)} ms, ` +
  `soit ${(ms / (mots.length * fuite.length)).toFixed(3)} ms par essai ; tombés : ${tombes.join(', ') || 'aucun'}`);

console.table(resultats.map(([nom, sur, observe]) => ({ vérification: nom, sûr: sur ? 'oui' : 'NON', observé: observe })));
process.exitCode = resultats.every(([, sur]) => sur) ? 0 : 1;
```

Corrections (B2, extraits de `src/server.ts` corrigé) :

```ts
// Secret hors du code
const secret = process.env.SESSION_SECRET;
if (!secret) throw new Error('SESSION_SECRET manquante (fichier .env, hors Git)');

// Échappement pour tout ce qui entre dans le HTML
const echapper = (texte: string): string =>
  texte.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
       .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

// Connexion : bcrypt.compare au lieu d'une comparaison d'empreintes SHA-256
const valide = compte !== undefined && (await bcrypt.compare(String(motDePasse), compte.empreinte));

// Recherche : requête préparée, les % font partie de la valeur
const lignes = db.prepare('SELECT id, nom FROM instruments WHERE reserve = 0 AND nom LIKE ?').all(`%${q}%`);

// Page publique : contenu échappé, et une CSP en défense supplémentaire
res.setHeader('Content-Security-Policy', "default-src 'self'");
res.send(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>${echapper(instrument.nom)}</title></head>
<body><h1>${echapper(instrument.nom)}</h1><ul>${commentaires.map((c) => `<li>${echapper(c.texte)}</li>`).join('')}</ul></body></html>`);

// Gestionnaire d'erreurs : rien d'interne chez le client
app.use((err: Error & { type?: string }, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof ErreurMetier) { res.status(err.statut).json({ erreur: err.message }); return; }
  if (err.type === 'entity.parse.failed') { res.status(400).json({ erreur: 'JSON invalide' }); return; }
  console.error(err); // dans le journal du serveur, pas chez le client
  res.status(500).json({ erreur: 'Erreur interne' });
});
```

Dans `src/db.ts`, les empreintes deviennent `bcrypt.hashSync(mdp, 12)`. Dans une vraie migration,
on ne connaît pas les mots de passe : on recalcule l'empreinte bcrypt à la prochaine connexion
réussie (en vérifiant d'abord l'ancienne), et on force la réinitialisation des comptes qui ne se
reconnectent pas. Le valoriser s'il est écrit.

Couches (B3) :

```ts
// src/erreurs.ts
// Erreurs métier : le service dit ce qui ne va pas, la route choisit le code HTTP.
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
```

```ts
// src/repositories/prets.ts
import { db } from '../db.ts';

export interface PretDetail { id: number; jusquau: string; instrument: string; emprunteur: string; compte_id: number }

// Couche d'accès aux données : du SQL, rien d'autre.
export function trouverPret(id: number): PretDetail | undefined {
  return db
    .prepare(
      `SELECT p.id, p.jusquau, i.nom AS instrument, c.email AS emprunteur, p.compte_id
       FROM prets p JOIN instruments i ON i.id = p.instrument_id JOIN comptes c ON c.id = p.compte_id
       WHERE p.id = ?`,
    )
    .get(id) as PretDetail | undefined;
}
```

```ts
// src/services/prets.ts
import { Introuvable } from '../erreurs.ts';
import * as depot from '../repositories/prets.ts';

export interface CompteConnecte { id: number; role: 'eleve' | 'professeur' }

// Couche métier : la règle « un élève ne voit que ses prêts » vit ici, testable sans HTTP.
export function lirePret(id: number, compte: CompteConnecte) {
  const pret = depot.trouverPret(id);
  // Même réponse si le prêt n'existe pas ou n'est pas le sien : on ne révèle pas son existence.
  if (!pret || (compte.role === 'eleve' && pret.compte_id !== compte.id)) throw new Introuvable('Prêt');
  const { compte_id, ...visible } = pret;
  return visible;
}
```

```ts
// src/routes/prets.ts (branché par app.use('/api/prets', exigerConnexion, routesPrets))
import { Router } from 'express';
import { lirePret } from '../services/prets.ts';

// Couche HTTP : lire la requête, appeler le service, répondre.
export const routesPrets = Router();
routesPrets.get('/:id', (req, res) => {
  res.json(lirePret(Number(req.params.id), req.session.compte!));
});
```

```ts
// src/services/prets.test.ts
import { describe, it, expect } from 'vitest';
import { lirePret } from './prets.ts';
import { Introuvable } from '../erreurs.ts';

describe('lirePret', () => {
  it("rend son prêt à l'élève, sans l'identifiant interne", () => {
    expect(lirePret(1, { id: 1, role: 'eleve' })).toEqual({
      id: 1, jusquau: '2027-06-30', instrument: 'Violoncelle 1/2', emprunteur: 'ana@ecole-musique.test',
    });
  });
  it("refuse le prêt d'un autre élève comme s'il n'existait pas", () => {
    expect(() => lirePret(2, { id: 1, role: 'eleve' })).toThrow(Introuvable);
  });
  it('laisse un professeur lire tous les prêts', () => {
    expect(lirePret(2, { id: 3, role: 'professeur' }).emprunteur).toBe('ben@ecole-musique.test');
  });
  it('prêt inexistant', () => {
    expect(() => lirePret(99, { id: 3, role: 'professeur' })).toThrow(Introuvable);
  });
});
```

(Avec Express 5, une erreur levée dans un gestionnaire synchrone ou asynchrone parvient au
gestionnaire d'erreurs ; avec Express 4, un gestionnaire `async` doit appeler `next(err)`.)

**B4** : le mot de passe d'Ana (`violoncelle`) est dans tout dictionnaire ; bcrypt ralentit
l'attaque, il ne la rend pas impossible. Il faut : forcer la réinitialisation de ce compte (il est
compromis dès que la base a fuité), une politique de mots de passe (longueur, refus des mots de
passe connus) et une limitation des tentatives de connexion (`express-rate-limit`, 4.2.4) contre
la force brute en ligne. Autres réponses acceptées : absence de limitation des tentatives ;
absence de journalisation des connexions échouées.

### Barème B (/10)

| Critère | Points | Attendu |
|---|---|---|
| B1 preuves | 3 | Cinq vérifications pertinentes, chacune **échouant** sur le code fourni ; attaque par dictionnaire mesurée |
| B2 corrections | 3 | Requête préparée ; filtre sur le propriétaire (404, pas 403) ; échappement ; erreurs génériques ; bcrypt ; secret hors du code. Tableau final tout « oui » |
| Rapport | 1 | Famille OWASP, gravité argumentée, ordre de traitement justifié |
| B3 couches | 2 | Dépôt sans règle, service sans HTTP, route sans SQL, erreur métier traduite ; test du service à quatre cas |
| B4 limite | 1 | Mot de passe faible encore trouvé, réponse au-delà du code (réinitialisation, politique, limitation) |

## Partie C : oral au poste (15 min, /4)

- « Votre vérification XSS cherche `<img src=x`. Un attaquant pourrait-il passer à côté de votre
  test sans passer à côté de votre correction ? Que prouve votre test, que ne prouve-t-il pas ? »
- « Pourquoi 404 et pas 403 pour le prêt de Ben ? » (Ne pas révéler l'existence de la ressource.)
- « Montrez-moi où vit la règle "un élève ne voit que ses prêts". Si demain une application mobile
  appelle la même logique sans Express, que réutilise-t-elle ? »
- « La CSP suffit-elle, sans échappement ? Et l'échappement, sans CSP ? »
- « Que se passe-t-il si `SESSION_SECRET` fuite ? Que faites-vous ? »

**Modifications (5 min)** : ajouter `POST /api/prets` avec la règle « deux prêts au maximum » dans
le service et une transaction qui décrémente le stock ; ou faire que la recherche n'accepte pas
plus de 50 caractères (où valider ?) ; ou limiter la connexion à 5 essais par quart d'heure et le
prouver dans `attaques.ts`.

## Règles de plafonnement

1. **Faille « corrigée » sans preuve avant et après** : la correction compte pour moitié.
2. **Correction qui casse le fonctionnement nominal** (Ana ne lit plus son propre prêt, la
   recherche ne trouve plus rien) : correction concernée à 0.
3. **Mot de passe ou secret ajouté en clair dans le code** pendant la correction : B2 plafonné à
   1,5/3.
4. **Attaque dirigée vers autre chose que le serveur local** : épreuve annulée et signalement,
   conformément au règlement de l'établissement.
5. **Code non expliqué** à l'oral : note finale plafonnée à 10/20.

## Variantes

- **Domaine** : réservation de vélos (« ses réservations »), notes d'un conservatoire (« ses
  notes », rôle `jury`), dépôt de dossiers d'une association (« ses dossiers »).
- **Failles** : permutez-en deux ou trois parmi celles de 4.2.4 : injection dans un `ORDER BY`
  construit depuis `?tri=` (à corriger par une liste blanche : un nom de colonne ne se passe pas
  en `?`) ; CSRF sur une route `GET` qui modifie ; jeton JWT sans expiration ; route
  d'administration protégée seulement par un lien caché ; message différent pour « email inconnu »
  et « mauvais mot de passe » (énumération des comptes).
- **A2** : refaites la mesure sur les postes de l'établissement (le script la donne) et changez le
  coût de bcrypt (10, 12, 14) : chaque +1 double le temps.
- **A4** : un N+1 caché dans un `map` asynchrone, ou dans une relation chargée paresseusement par
  un ORM.
