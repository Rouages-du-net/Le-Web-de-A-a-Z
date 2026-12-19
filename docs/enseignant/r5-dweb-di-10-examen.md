# R5.DWeb-DI.10 Déploiement continu (S5 ; R5.DWeb-DI.08 au PN 2022) : épreuve, sujet, corrigé, barème

Contenu réservé aux enseignants, non publié (voir [README](README.md)).

> **Passage au PN 2027 (lot 4) :** ce fichier s'appelait `r5-dweb-di-08-examen.md` : au PN 2027,
> R5.DWeb-DI.08 désigne l'exploitation de modèles d'IA, et l'hébergement devient R5.DWeb-DI.10
> Déploiement continu (20 h dont 10 de TP, AC34.04, AC34.05, AC34.06). La sécurité a quitté la
> ressource : DICP, cryptographie et authentification sont au S4 (R4.DWeb-DI.06), OWASP, HTTPS/CORS/CSP
> et RGPD sont des compléments du S5 (5.7.6 à 5.7.8). **À refaire en partie :** les questions de la
> partie A sur CORS, CSP, OWASP et RGPD, et les points de l'audit (partie B) sur les en-têtes de
> sécurité et la purge RGPD, sortent de la ressource ; les remplacer par les tests de bout en bout dans
> la CI (5.3.10), l'IA dans la chaîne de livraison (5.3.8) ou les médias lourds (5.3.9). Le Dockerfile,
> le journal et la CI restent. **Durée à ramener à 2 h** (séance DC10 du plan).

| | |
|---|---|
| **Ressource** | R5.DWeb-DI.10 Déploiement continu (PN 2027 : AC34.04, AC34.06, et AC31.06 en appui ; au PN 2022 : R5.DWeb-DI.08 Hébergement et cybersécurité, avec l'AC d'hébergement de l'époque et la qualité, alors dans la compétence Entreprendre) |
| **Chapitres évalués** | 5.7.6 OWASP · 5.7.7 HTTPS, CORS, CSP · 5.7.8 RGPD · 5.3.4 Intégration et déploiement continus · 5.3.5 Conteneurs · 5.3.6 Surveiller en production |
| **Format** | Prédiction et classement sur papier (35 min) ; audit de mise en production d'une API fournie, avec corrections prouvées (1 h 50) ; oral au poste (15 min) |
| **Durée totale** | 2 h 25 de composition, plus 15 min d'oral |
| **Note** | /20 : A papier /6, B machine /10, C oral /4 |

## Conditions

- **Documents autorisés** : le livre, MDN, la documentation de Helmet, du paquet `cors`, de
  Docker et de GitHub Actions, la page OWASP Top 10:2025, le site de la CNIL. **IA non autorisée.**
- **Pourquoi** : le chapitre 5.7.6 compare « votre revue, celle d'un modèle, et les preuves » :
  un modèle trouve beaucoup, mais c'est la preuve qui tranche, et c'est à l'auditeur d'en répondre.
  L'épreuve mesure la capacité de l'étudiant à établir lui-même la preuve : une requête qui montre
  la faille, un test qui montre la correction, une image inspectée. Un établissement qui préfère
  autoriser l'IA pendant la partie B peut le faire **à condition** de doubler le poids de l'oral
  (point à trancher localement, voir le README).
- **Postes** : Node.js LTS, Docker (moteur démarré), projet fourni avec `node_modules` et
  `package-lock.json`, images `node:26-alpine` déjà téléchargées (l'épreuve ne doit pas dépendre
  du réseau). Sans Docker sur les postes, la question B4 se traite sur papier (lecture du
  Dockerfile), notée sur le même barème.
- **Rendu** : le dossier du projet (sans `node_modules`), `audit.md`.

## Partie A : prédire et classer (papier, 35 min, /6)

**A1 (1,5 pt).** Une page de `https://pirate.example` exécute, pour un visiteur connecté à
l'API `https://api.festival.example` (cookie de session `SameSite=None; Secure`) :

```js
await fetch('https://api.festival.example/api/compte', { credentials: 'include' });
```

Pour chacune des réponses de l'API, la page pirate peut-elle **lire** la réponse ? Le serveur
a-t-il **reçu** la requête, cookie compris ?

1. `Access-Control-Allow-Origin: *`
2. `Access-Control-Allow-Origin: https://pirate.example` et `Access-Control-Allow-Credentials: true`
   (le serveur renvoie l'origine reçue, quelle qu'elle soit)
3. Aucun en-tête CORS, mais la requête est un `POST` de formulaire
   (`Content-Type: application/x-www-form-urlencoded`)

**A2 (1 pt).** La page contient trois scripts. Lesquels s'exécutent, pour chaque politique ?

```html
<script>window.inline1 = true</script>
<script nonce="r4nd0m">window.inline2 = true</script>
<img src="x" onerror="window.attr = true">
```

(a) `script-src 'self'` ; (b) `script-src 'self' 'unsafe-inline'` ;
(c) `script-src 'self' 'nonce-r4nd0m' 'unsafe-inline'`

**A3 (1 pt).** Classez chaque situation dans une catégorie de l'OWASP Top 10:2025 (code et nom),
en une phrase de justification :

1. Une dépendance npm de troisième niveau publie une version qui envoie les variables
   d'environnement vers un serveur inconnu.
2. Une erreur du service de paiement fait renvoyer `{ autorise: true }` par défaut.
3. L'API renvoie l'adresse e-mail de n'importe quel bénévole à qui connaît son identifiant.
4. Cinq mille échecs de connexion en une heure n'ont déclenché aucune alerte.

**A4 (1,5 pt).** Lisez ce Dockerfile. Relevez **cinq** défauts, chacun avec sa conséquence.

```dockerfile
FROM node:latest
WORKDIR /app
COPY . .
RUN npm install
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

(Le dossier contient `node_modules/`, `src/`, `.env` et aucun `.dockerignore`.)

**A5 (1 pt).** Pour chaque traitement de l'application des bénévoles, donnez une base légale et une
durée de conservation raisonnable : le fichier des bénévoles inscrits ; la lettre d'information ;
les journaux d'accès du serveur.

### Réponses attendues (A)

A1 et A2 ont été vérifiés dans Chromium (deux origines locales, cookie posé par l'API).

| | Réponse | Chapitre |
|---|---|---|
| A1 | 1. **Non** lisible : avec `credentials: 'include'`, le joker `*` est refusé. 2. **Lisible** : c'est la configuration vulnérable (`origin: true` du paquet `cors` avec `credentials: true`). 3. Non lisible, **mais la requête est arrivée, cookie compris** : une requête simple n'a pas de prévol ; CORS protège la **lecture**, pas l'**envoi** (c'est le rôle de `SameSite` et des jetons anti-CSRF). Dans le test : les trois requêtes ont été reçues, les deux dernières avec le cookie | 5.7.7 « CORS », « Requêtes simples et prévol », « Les en-têtes et les cookies » |
| A2 | (a) **aucun** des trois (tout script inline est interdit, nonce compris, puisque la politique n'en déclare pas) ; (b) **les trois** ; (c) **seul le script à nonce** : la présence d'un nonce fait ignorer `'unsafe-inline'`, et l'attribut `onerror` reste bloqué | 5.7.7 « CSP », « Les nonces » |
| A3 | 1. A03 Software Supply Chain Failures ; 2. A10 Mishandling of Exceptional Conditions (échec ouvert) ; 3. A01 Broken Access Control ; 4. A09 Security Logging and Alerting Failures | 5.7.6 « L'OWASP Top 10:2025 » |
| A4 | `node:latest` (version majeure qui change sans prévenir, image lourde) ; `COPY . .` sans `.dockerignore` (copie `.env` **dans l'image**, et le `node_modules` de la machine) ; `npm install` au lieu de `npm ci` (lockfile non respecté) ; une seule étape (devDependencies, sources et outils dans l'image finale) ; exécution en `root` ; `CMD ["npm", "start"]` (le signal d'arrêt n'atteint pas directement Node) ; pas de `HEALTHCHECK`. Mesuré sur cette épreuve : image de **2,15 Go** contre **297 Mo** corrigée, `whoami` → `root`, `cat /app/.env` affiche le secret | 5.3.5 « Un Dockerfile multi-stage », « Le fichier .dockerignore » |
| A5 | Bénévoles : exécution d'un contrat ou intérêt légitime de l'association (organiser le bénévolat), conservation le temps de l'activité puis une durée limitée (par exemple deux ans après la dernière participation). Lettre : **consentement**, retirable à tout moment, conservation jusqu'au retrait ou après une période d'inactivité. Journaux : intérêt légitime (sécurité), durée courte et définie (de l'ordre de quelques mois ; la CNIL publie des recommandations), adresses tronquées ou pseudonymisées si possible. Accepter toute réponse cohérente qui nomme la base et fixe une durée | 5.7.8 « Les bases légales », « La durée de conservation » ; 2.7.2 (journaux) |

Barème : A1 0,5 par cas (lecture et envoi) ; A2 0,33 par politique ; A3 0,25 par situation ; A4
0,3 par défaut avec sa conséquence ; A5 0,33 par traitement.

## Partie B : audit de mise en production (machine, 1 h 50, /10)

### Matériel distribué : le projet `benevoles-festival/`

Une API d'inscription des bénévoles d'un festival, prête à « partir en production ». Le projet
contient aussi un `.env` (une valeur de secret) et un `package-lock.json`.

`package.json`
```json
{
  "name": "benevoles-festival",
  "private": true,
  "type": "module",
  "scripts": { "build": "tsc", "start": "node dist/server.js", "test": "vitest run" },
  "dependencies": { "better-sqlite3": "^13.0.0", "cors": "^2.8.5", "express": "^5.0.0", "helmet": "^8.0.0" },
  "devDependencies": { "@types/better-sqlite3": "^7.6.0", "@types/cors": "^2.8.0", "@types/express": "^5.0.0", "@types/node": "^22.0.0", "typescript": "^5.7.0", "vitest": "^5.0.0" }
}
```

`tsconfig.json`
```json
{
  "compilerOptions": {
    "target": "ES2023", "lib": ["ES2023"], "module": "NodeNext", "moduleResolution": "NodeNext",
    "strict": true, "outDir": "dist", "rootDir": "src", "skipLibCheck": true,
    "rewriteRelativeImportExtensions": true
  },
  "include": ["src"],
  "exclude": ["src/**/*.test.ts"]
}
```

`src/db.ts`
```ts
import Database from 'better-sqlite3';

export function ouvrirBase(fichier = process.env.BASE ?? 'benevoles.db') {
  const db = new Database(fichier);
  db.exec(`CREATE TABLE IF NOT EXISTS benevoles (
    id INTEGER PRIMARY KEY, nom TEXT NOT NULL, email TEXT NOT NULL UNIQUE, telephone TEXT,
    derniere_activite TEXT NOT NULL DEFAULT (date('now')))`);
  return db;
}
export type Base = ReturnType<typeof ouvrirBase>;
```

`src/app.ts`
```ts
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import type { Base } from './db.ts';

export function creerApp(db: Base) {
  const app = express();
  app.use(helmet({ contentSecurityPolicy: { directives: { scriptSrc: ["'self'", "'unsafe-inline'"] } } }));
  app.use(cors({ origin: true, credentials: true }));
  app.use(express.json());

  app.use((req, res, next) => {
    console.log(JSON.stringify({ quand: new Date().toISOString(), ip: req.ip, methode: req.method, url: req.url, corps: req.body }));
    next();
  });

  app.post('/api/benevoles', (req, res) => {
    const { nom, email, telephone } = req.body ?? {};
    if (typeof nom !== 'string' || typeof email !== 'string' || !email.includes('@')) {
      res.status(400).json({ erreur: 'nom et email requis' });
      return;
    }
    const r = db.prepare('INSERT INTO benevoles (nom, email, telephone) VALUES (?, ?, ?)').run(nom, email, telephone ?? null);
    res.status(201).json({ id: Number(r.lastInsertRowid) });
  });

  return app;
}
```

`src/server.ts`
```ts
import { ouvrirBase } from './db.ts';
import { creerApp } from './app.ts';

creerApp(ouvrirBase()).listen(Number(process.env.PORT ?? 3000), () => console.log('API prête'));
```

`Dockerfile`
```dockerfile
FROM node:latest
WORKDIR /app
COPY . .
RUN npm install
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

`.github/workflows/ci.yml`
```yaml
name: CI
on: push
jobs:
  tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@main
      - uses: actions/setup-node@main
        with:
          node-version: 26
      - run: npm install
      - run: npm test
  deployer:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@main
      - run: echo "Clé utilisée ${{ secrets.DEPLOY_KEY }}" && ./scripts/deploy.sh
```

### Énoncé

> L'API sera servie à `https://api.festival.example` ; seuls `https://festival.example` et
> `https://admin.festival.example` l'appellent depuis un navigateur, avec cookies. Elle tourne
> derrière un proxy inverse, dans un conteneur. Faites l'audit, puis corrigez.
>
> - **B1 (audit, avant correction).** Dans `audit.md`, un tableau : défaut, catégorie OWASP ou
>   principe RGPD, gravité argumentée, **preuve** (commande ou test et sa sortie, obtenue sur le
>   projet tel quel). Au moins six défauts, répartis entre le code, l'image et la chaîne CI/CD.
> - **B2 (en-têtes et CORS).** Corrigez ; prouvez par des tests Vitest : l'origine autorisée reçoit
>   `Access-Control-Allow-Origin` et les cookies, une autre origine rien ; `script-src` sans
>   `'unsafe-inline'` ; HSTS.
> - **B3 (données personnelles).** Un journal structuré qui ne contient ni le corps des requêtes ni
>   leur chaîne de requête, avec l'adresse IP tronquée ; une purge des bénévoles inactifs depuis
>   plus de deux ans (date de référence en paramètre, pour être testable) ; une sonde
>   `GET /api/sante` qui répond 503 si la base ne répond plus. Tests à l'appui.
> - **B4 (image).** Réécrivez le Dockerfile et ajoutez un `.dockerignore`. Prouvez : l'image se
>   construit, le conteneur répond sur `/api/sante`, ne tourne pas en `root`, ne contient ni `.env`
>   ni `src/`, son état de santé est `healthy` ; donnez la taille avant et après.
> - **B5 (chaîne CI/CD).** Réécrivez le workflow : déclenchement, permissions minimales, `npm ci`,
>   tests, audit des dépendances, construction et contrôle de l'image, déploiement **seulement**
>   sur `main` et **seulement** si tout est passé, secret jamais affiché. (Si `actionlint` est
>   installé : il doit passer ; dites aussi ce qu'il ne vérifie pas.)

### Corrigé (B)

Tout ce qui suit a été exécuté : `tsc` sans erreur ; **9 tests** Vitest au vert ; image construite
avec Docker 29 à partir de `node:26-alpine`, conteneur `healthy`, `whoami` → `node`, `/app/.env`
absent, **297 Mo** contre **2,15 Go** pour l'image de départ (qui tourne en `root` et contient le
`.env`) ; `actionlint` passe sur le workflow corrigé… **et aussi sur celui de départ**, qui est du
YAML valide : un linter ne voit ni le secret affiché ni le déploiement sans tests.

Preuves de l'audit sur le projet de départ (B1, sorties obtenues) :

```
$ curl -s -i -X POST http://localhost:3000/api/benevoles -H 'Origin: https://pirate.example' \
    -H 'Content-Type: application/json' -d '{"nom":"Léa","email":"lea@exemple.test","telephone":"0600000000"}'
Access-Control-Allow-Origin: https://pirate.example
Access-Control-Allow-Credentials: true
Content-Security-Policy: … script-src 'self' 'unsafe-inline' …

(journal du serveur)
{"quand":"…","ip":"127.0.0.1","methode":"POST","url":"/api/benevoles","corps":{"nom":"Léa","email":"lea@exemple.test","telephone":"0600000000"}}

$ docker run --rm benevoles:depart sh -c 'whoami; cat /app/.env'
root
SESSION_SECRET=une-valeur-de-production-qui-ne-devrait-pas-etre-ici
```

Défauts attendus dans l'audit (au moins six) : CORS qui reflète toute origine avec cookies (A01 /
A02) ; `'unsafe-inline'` dans `script-src` (A05, la CSP ne protège plus des XSS) ; journal avec
données personnelles complètes et IP entière (RGPD : minimisation ; A09 mal compris : on journalise
les événements, pas les données) ; pas de durée de conservation ni de purge (RGPD) ; pas de sonde de
santé (5.3.6) ; `trust proxy` absent (derrière le proxy, `req.ip` serait celle du proxy) ; image :
`latest`, `.env` copié, root, une étape, `npm install` ; CI : déclenchée sur toutes les branches,
déploiement sans `needs` (il part même si les tests échouent), secret affiché dans le journal,
actions non épinglées (`@main` : le code exécuté change sans que le dépôt change, A03 et A08),
`npm install`, permissions par défaut.

`src/securite.ts`
```ts
import cors from 'cors';
import helmet from 'helmet';

// Les seules origines autorisées à lire les réponses de l'API avec les cookies.
export const ORIGINES = ['https://festival.example', 'https://admin.festival.example'];

export const entetes = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],            // pas de 'unsafe-inline' : une XSS injectée ne s'exécute pas
      objectSrc: ["'none'"],
      frameAncestors: ["'none'"],
    },
  },
  strictTransportSecurity: { maxAge: 31_536_000, includeSubDomains: true },
});

export const corsApi = cors({
  origin: (origine, rappel) => {
    // Pas d'en-tête Origin : requête du même site ou d'un outil (curl), pas de CORS à appliquer.
    if (!origine || ORIGINES.includes(origine)) rappel(null, true);
    else rappel(null, false);           // pas d'Access-Control-Allow-Origin : le navigateur bloque la lecture
  },
  credentials: true,
});
```

`src/journal.ts`
```ts
import type { NextFunction, Request, Response } from 'express';

// Une adresse IP est une donnée personnelle : on garde le réseau, pas la machine.
export function tronquerIp(ip: string | undefined): string | null {
  if (!ip) return null;
  const v4 = ip.replace(/^::ffff:/, '');
  if (/^\d+\.\d+\.\d+\.\d+$/.test(v4)) return v4.split('.').slice(0, 3).join('.') + '.0';
  return ip.split(':').slice(0, 3).join(':') + '::';   // IPv6 : les 48 premiers bits
}

// Journal structuré : une ligne JSON par requête, sans corps ni paramètres de requête.
export function journaliser(ecrire: (ligne: string) => void = console.log) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const debut = performance.now();
    res.on('finish', () => {
      ecrire(JSON.stringify({
        quand: new Date().toISOString(),
        niveau: res.statusCode >= 500 ? 'erreur' : 'info',
        ip: tronquerIp(req.ip),
        methode: req.method,
        chemin: req.path,               // sans ?email=… : la chaîne de requête peut contenir des données
        statut: res.statusCode,
        duree_ms: Math.round(performance.now() - debut),
      }));
    });
    next();
  };
}
```

`src/purge.ts`
```ts
import type { Base } from './db.ts';

// Durée de conservation inscrite au registre : deux ans après la dernière activité.
export function purgerInactifs(db: Base, aujourdhui: string, ans = 2): number {
  return db
    .prepare("DELETE FROM benevoles WHERE derniere_activite < date(?, ?)")
    .run(aujourdhui, `-${ans} years`).changes;
}
```

`src/app.ts`
```ts
import express from 'express';
import type { Base } from './db.ts';
import { corsApi, entetes } from './securite.ts';
import { journaliser } from './journal.ts';

export function creerApp(db: Base, ecrireJournal?: (ligne: string) => void) {
  const app = express();
  app.set('trust proxy', 1);           // derrière le proxy inverse : req.ip est l'adresse du client
  app.use(entetes);
  app.use(journaliser(ecrireJournal));
  app.use('/api', corsApi);
  app.use(express.json());

  app.get('/api/sante', (req, res) => {
    try {
      db.prepare('SELECT 1').get();
      res.json({ statut: 'ok' });
    } catch {
      res.status(503).json({ statut: 'base indisponible' });
    }
  });

  app.post('/api/benevoles', (req, res) => {
    const { nom, email, telephone } = req.body ?? {};
    if (typeof nom !== 'string' || typeof email !== 'string' || !email.includes('@')) {
      res.status(400).json({ erreur: 'nom et email requis' });
      return;
    }
    const r = db.prepare('INSERT INTO benevoles (nom, email, telephone) VALUES (?, ?, ?)').run(nom, email, telephone ?? null);
    res.status(201).json({ id: Number(r.lastInsertRowid) });
  });

  return app;
}
```

`src/server.ts`
```ts
import { ouvrirBase } from './db.ts';
import { creerApp } from './app.ts';
import { purgerInactifs } from './purge.ts';

const db = ouvrirBase();
const serveur = creerApp(db).listen(Number(process.env.PORT ?? 3000), () => console.log('API prête'));

// Purge quotidienne (en production : une tâche planifiée, voir 5.2.3)
const purger = () => console.log(JSON.stringify({ niveau: 'info', purge: purgerInactifs(db, new Date().toISOString().slice(0, 10)) }));
purger();
setInterval(purger, 24 * 60 * 60 * 1000).unref();

// Arrêt propre quand Docker envoie SIGTERM
process.on('SIGTERM', () => serveur.close(() => { db.close(); process.exit(0); }));
```

`src/securite.test.ts`
```ts
import { describe, it, expect } from 'vitest';
import type { AddressInfo } from 'node:net';
import { ouvrirBase } from './db.ts';
import { creerApp } from './app.ts';
import { tronquerIp } from './journal.ts';
import { purgerInactifs } from './purge.ts';

function monter() {
  const db = ouvrirBase(':memory:');
  const lignes: string[] = [];
  const s = creerApp(db, (l) => lignes.push(l)).listen(0);
  return { db, lignes, base: `http://127.0.0.1:${(s.address() as AddressInfo).port}`, fermer: () => s.close() };
}

describe('CORS', () => {
  it('autorise une origine de la liste, avec cookies', async () => {
    const t = monter();
    const r = await fetch(t.base + '/api/benevoles', { method: 'OPTIONS', headers: {
      Origin: 'https://festival.example', 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'content-type' } });
    expect(r.headers.get('access-control-allow-origin')).toBe('https://festival.example');
    expect(r.headers.get('access-control-allow-credentials')).toBe('true');
    t.fermer();
  });
  it("n'autorise pas une autre origine", async () => {
    const t = monter();
    const r = await fetch(t.base + '/api/sante', { headers: { Origin: 'https://pirate.example' } });
    expect(r.headers.get('access-control-allow-origin')).toBeNull();
    t.fermer();
  });
});

describe('en-têtes', () => {
  it('CSP sans unsafe-inline, HSTS, nosniff', async () => {
    const t = monter();
    const r = await fetch(t.base + '/api/sante');
    const csp = r.headers.get('content-security-policy') ?? '';
    const scriptSrc = csp.split(';').find((d) => d.startsWith('script-src'));
    expect(scriptSrc).toBe("script-src 'self'");
    expect(r.headers.get('strict-transport-security')).toBe('max-age=31536000; includeSubDomains');
    expect(r.headers.get('x-content-type-options')).toBe('nosniff');
    t.fermer();
  });
});

describe('journal', () => {
  it('ne contient ni le corps ni la chaîne de requête, et tronque l’adresse', async () => {
    const t = monter();
    await fetch(t.base + '/api/benevoles?source=lea@exemple.test', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nom: 'Léa', email: 'lea@exemple.test', telephone: '0600000000' }) });
    const ligne = t.lignes.at(-1)!;
    expect(ligne).not.toContain('lea@exemple.test');
    expect(ligne).not.toContain('0600000000');
    expect(JSON.parse(ligne)).toMatchObject({ chemin: '/api/benevoles', statut: 201, ip: '127.0.0.0' });
    t.fermer();
  });
  it.each([['203.0.113.57', '203.0.113.0'], ['::ffff:198.51.100.7', '198.51.100.0'], ['2001:db8:4f2a:12::7', '2001:db8:4f2a::']])(
    'tronquerIp(%s) = %s', (ip, attendu) => expect(tronquerIp(ip)).toBe(attendu));
});

describe('purge et santé', () => {
  it('supprime les inactifs depuis plus de deux ans, pas les autres', () => {
    const db = ouvrirBase(':memory:');
    const ajouter = db.prepare('INSERT INTO benevoles (nom, email, derniere_activite) VALUES (?, ?, ?)');
    ajouter.run('A', 'a@x.test', '2024-12-02'); // plus de deux ans avant le 2026-12-03
    ajouter.run('B', 'b@x.test', '2024-12-03'); // exactement deux ans : gardé
    ajouter.run('C', 'c@x.test', '2026-06-01');
    expect(purgerInactifs(db, '2026-12-03')).toBe(1);
    expect(db.prepare('SELECT nom FROM benevoles ORDER BY nom').all()).toEqual([{ nom: 'B' }, { nom: 'C' }]);
  });
  it('sonde : 200 puis 503 quand la base est fermée', async () => {
    const t = monter();
    expect((await fetch(t.base + '/api/sante')).status).toBe(200);
    t.db.close();
    expect((await fetch(t.base + '/api/sante')).status).toBe(503);
    t.fermer();
  });
});
```

`Dockerfile`
```dockerfile
# --- Étape 1 : dépendances de production (better-sqlite3 est compilé si aucun binaire n'existe) ---
FROM node:26-alpine AS deps
WORKDIR /app
RUN apk add --no-cache python3 make g++
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# --- Étape 2 : construire le TypeScript ---
FROM deps AS build
RUN npm ci
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

# --- Étape 3 : image finale, sans outils de build ni code source ---
FROM node:26-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package.json ./
COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
# La base vit dans un volume, hors de l'image, accessible au seul utilisateur node
RUN mkdir /donnees && chown node /donnees
ENV BASE=/donnees/benevoles.db
VOLUME /donnees
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
  CMD node -e "fetch('http://127.0.0.1:3000/api/sante').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"
CMD ["node", "dist/server.js"]
```

`.dockerignore`
```
node_modules
dist
.env
.env.*
*.db
.git
.github
coverage
Dockerfile
```

(Dans notre labo, l'accès au réseau passe par un proxy qui réécrit TLS : l'image a été construite
avec ce même Dockerfile, en ajoutant aux trois `RUN` de téléchargement un montage de secret de
build portant le certificat du proxy (`RUN --mount=type=secret,id=ca …`). Ce montage n'entre pas
dans l'image. Sans proxy, le Dockerfile ci-dessus se construit tel quel.)

`.github/workflows/ci.yml`
```yaml
name: CI
on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

permissions:
  contents: read                     # le minimum : lire le dépôt

jobs:
  verifier:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 26
          cache: npm
      - run: npm ci
      - run: npm run build
      - run: npm test
      - run: npm audit --omit=dev --audit-level=high

  image:
    needs: verifier
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v7
      - run: docker build -t benevoles:${{ github.sha }} .
      - name: L'image ne contient ni .env ni sources, et ne tourne pas en root
        run: |
          docker run --rm benevoles:${{ github.sha }} sh -c 'test ! -e /app/.env && test ! -d /app/src && test "$(whoami)" = node'

  deployer:
    needs: [verifier, image]
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
    runs-on: ubuntu-24.04
    environment: production          # règles de protection et secrets de l'environnement
    steps:
      - uses: actions/checkout@v7
      - name: Déployer
        env:
          DEPLOY_KEY: ${{ secrets.DEPLOY_KEY }}   # passé par l'environnement, jamais affiché
        run: ./scripts/deploy.sh
```

Remarques de correction : épingler les actions tierces par empreinte (SHA de commit) est la
pratique la plus sûre (5.3.4, A08) ; les actions officielles par version majeure sont acceptées ;
`environment: production` permet d'exiger une approbation et de cantonner le secret à ce
déploiement. Le `npm audit` peut échouer pour une alerte sans correctif : l'étudiant doit dire ce
qu'il ferait (exception documentée et datée, pas suppression de l'étape).

### Barème B (/10)

| Critère | Points | Attendu |
|---|---|---|
| B1 audit | 2,5 | Six défauts au moins, sur les trois domaines, chacun prouvé sur le projet de départ, gravité argumentée |
| B2 en-têtes et CORS | 2 | Liste d'origines, `credentials`, pas de joker ; CSP sans `unsafe-inline` ; HSTS ; tests qui échoueraient sur le départ |
| B3 données et sonde | 2 | Journal sans données personnelles, IP tronquée, purge paramétrée et testée aux limites, sonde 200/503 |
| B4 image | 2 | Multi-étapes, version fixée, `npm ci`, `.dockerignore`, `USER node`, `CMD` direct, `HEALTHCHECK` ; preuves exécutées |
| B5 CI/CD | 1,5 | Branches, permissions, `needs`, condition sur `main`, secret par variable d'environnement, contrôle de l'image ; limites du linter dites |

## Partie C : oral au poste (15 min, /4)

- « Votre CORS refuse `https://pirate.example`. Montrez-moi que cela ne l'empêche pas d'**envoyer**
  un `POST`. Qu'est-ce qui l'empêche, alors ? » (A1.3 ; `SameSite`, jeton anti-CSRF.)
- « Pourquoi tronquer l'IP plutôt que la supprimer ? Qu'est-ce que vous perdez pour la sécurité ? »
- « Votre purge tourne dans le processus de l'API. Que se passe-t-il avec trois instances ? Où la
  mettriez-vous ? » (Tâche planifiée unique, 5.2.3.)
- « Le secret de session a été affiché dans un journal de CI public. Que faites-vous, dans quel
  ordre ? » (Le changer d'abord, puis invalider les sessions, puis nettoyer, puis comprendre.)
- « Votre sonde répond 200 : cela prouve-t-il que l'application fonctionne ? » (Vivacité contre
  disponibilité réelle ; sonde externe, 5.3.6.)

**Modification en direct (5 min, sans assistant)** : ajouter `https://benevoles.festival.example`
aux origines et le prouver par un test ; ou passer la CSP en mode rapport (`Report-Only`) avec un
point de collecte ; ou faire échouer la CI si l'image dépasse 400 Mo.

## Règles de plafonnement

1. **Correction sans preuve exécutée** : la moitié des points du critère au plus.
2. **Secret réel** (mot de passe, jeton) écrit dans un fichier rendu : B plafonnée à 5/10.
3. **CI qui peut déployer sans tests** dans la version rendue : B5 à 0.
4. **Image qui tourne en `root`** dans la version rendue : B4 plafonné à 1/2.
5. **Code non expliqué** à l'oral : note finale plafonnée à 10/20.

## Variantes

- **Domaine** : API de réservation de salles d'une médiathèque, API d'un club sportif (licences,
  certificats médicaux : données de santé, catégorie particulière du RGPD, à discuter à l'oral).
- **Défauts** : `helmet()` absent au lieu de mal configuré ; cookie de session sans `secure` ni
  `sameSite` ; `docker compose` qui publie la base sur `0.0.0.0` ; workflow déclenché par
  `pull_request_target` qui exécute le code d'une contribution externe avec les secrets ;
  `ARG TOKEN` dans le Dockerfile (visible dans `docker history`).
- **A1 et A2** : changez les en-têtes (prévol `PUT` avec `Content-Type: application/json`, `null`
  comme origine) et les politiques (`'strict-dynamic'`, `'unsafe-hashes'`). Rejouez chaque cas dans
  un navigateur avant de distribuer.
