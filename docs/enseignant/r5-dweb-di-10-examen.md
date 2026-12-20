# R5.DWeb-DI.10 Déploiement continu (S5) : épreuve, sujet, corrigé, barème

Contenu réservé aux enseignants, non publié (voir [README](README.md)).

Conforme au PN 2027 (lot 6). Sujet refait en 2 h. Les questions de sécurité de l'ancien sujet
(CORS, CSP, OWASP, RGPD, purge des données) relèvent des compléments du S5 (5.7.6 à 5.7.8) et de
R4.DWeb-DI.06 : elles sont retirées. Restent le Dockerfile, le journal, la sonde et la chaîne CI ;
s'ajoutent les tests de bout en bout dans la CI (5.3.10), l'IA dans la chaîne de livraison (5.3.8)
et les médias lourds (5.3.9).

| | |
|---|---|
| **Ressource** | R5.DWeb-DI.10 Déploiement continu, PN 2027 (20 h dont 10 de TP) ; AC34.04 « Piloter et combiner des outils IA pour le développement et le déploiement en continu » ; AC34.05 « Intégrer des fonctionnalités enrichies par l'IA » ; AC34.06 « Optimiser l'expérience utilisateur d'une application ». Au PN 2022 : R5.DWeb-DI.08 Hébergement et cybersécurité |
| **Chapitres évalués** | 5.3.4 Intégration et déploiement continus · 5.3.5 Conteneurs, cloud et mise à l'échelle · 5.3.6 Surveiller en production · 5.3.8 L'IA dans la chaîne de livraison · 5.3.9 Médias lourds et services en ligne · 5.3.10 Tests de bout en bout |
| **Format** | Lecture et prédiction sur papier (30 min) ; mise en production d'une petite application fournie : image, journal et sonde, tests de bout en bout, chaîne CI/CD (1 h 20) ; oral au poste (10 min par étudiant, pendant la partie B) |
| **Durée totale** | 1 h 50 de composition (séance DC10 du plan : 2 h, dix minutes de marge pour l'installation), oral compris dans la partie B |
| **Note** | /20 : A papier /6, B machine /10, C oral /4 |

Correspondance avec les AC : la chaîne qui enchaîne tests, tests de bout en bout, image et
déploiement, et le job qui confie une PR à un modèle (A3), relèvent de AC34.04 ; ce même job est
une fonctionnalité enrichie par l'IA intégrée à la chaîne, avec ses droits et ses garde-fous
(AC34.05, en appui : la ressource qui le vise en propre est R5.DWeb-DI.08) ; le parcours
d'inscription vérifié dans un vrai navigateur, la sonde et la lecture des médias qui démarre sans
tout télécharger relèvent de AC34.06.

## Conditions

- **Documents autorisés** : le livre, la documentation de Docker, de GitHub Actions et de
  Playwright. **IA non autorisée.**
- **Pourquoi** : 5.3.8 se termine par « Mettre votre assistant de revue à l'épreuve », 5.3.10 par
  « Faire écrire des tests, et les mettre à l'épreuve ». L'épreuve vérifie que l'étudiant sait
  écrire seul ce qu'il demandera ensuite à un outil, et surtout le prouver : une image inspectée,
  un test qui peut échouer, un workflow qui ne déploie pas sans tests. Un établissement qui préfère
  autoriser l'IA pendant la partie B peut le faire **à condition** de doubler le poids de l'oral
  (point à trancher localement) : barème dans [Variante « IA autorisée + oral »](#variante--ia-autorisée--oral--option-locale).
- **Postes** : Node.js LTS, Docker (moteur démarré, image `node:26-alpine` **déjà téléchargée**),
  projet fourni avec `node_modules` et `package-lock.json`, navigateur de Playwright installé
  avant l'épreuve (`npx playwright install chromium`) : l'épreuve ne dépend pas du réseau. Sans
  Docker sur les postes, B1 se traite sur papier (Dockerfile écrit, preuves décrites), noté sur le
  même barème.
- **Rendu** : le dossier du projet (sans `node_modules`), `preuves.md`.
- **Oral** : l'enseignant appelle les étudiants un par un pendant la partie B (dix minutes, au
  poste). Avec plus de huit étudiants par surveillant, prévoyez un second examinateur, ou l'oral
  au début de la séance suivante.

## Partie A : lire et prédire (papier, 30 min, /6)

Chaque réponse est justifiée en une ou deux phrases : une réponse juste sans justification vaut la
moitié des points.

**A1 (1,5 pt).** Lisez ce Dockerfile. Relevez **cinq** défauts, chacun avec sa conséquence.

```dockerfile
FROM node:latest
WORKDIR /app
COPY . .
RUN npm install
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

(Le dossier contient `node_modules/`, `src/`, `.env` et aucun `.dockerignore`. L'application
n'écoute pas `SIGTERM`.)

**A2 (1 pt).** La page d'inscription a deux boutons : « S'inscrire » et « S'inscrire à la lettre
d'information ». Deux versions d'un test Playwright :

```ts
test('version 1', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Votre nom').fill('Léa');
  await page.getByLabel('Adresse électronique').fill(`lea.${Date.now()}@exemple.test`);
  await page.getByRole('button', { name: "S'inscrire" }).click();
});

test('version 2', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Votre nom').fill('Léa');
  await page.getByLabel('Adresse électronique').fill(`lea.${Date.now()}@exemple.test`);
  await page.getByRole('button', { name: "S'inscrire", exact: true }).click();
  expect(await page.getByRole('status').textContent()).toContain('Merci');
});
```

Que se passe-t-il pour chacune ? Corrigez la version 2. Pourquoi ne pas ajouter
`await page.waitForTimeout(1000)` ?

**A3 (1 pt).** Pour que les contributions venues de *forks* reçoivent aussi un résumé par un
modèle, un étudiant écrit ce workflow.

```yaml
name: Revue assistée
on:
  pull_request_target:
    types: [opened, synchronize]

permissions:
  contents: write
  pull-requests: write

jobs:
  revue:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v7
        with:
          ref: ${{ github.event.pull_request.head.sha }}
      - run: echo "Revue de la PR ${{ github.event.pull_request.title }}"
      - run: npm ci
      - run: npm run revue-ia
        env:
          LLM_API_KEY: ${{ secrets.LLM_API_KEY }}
```

1. Une personne inconnue ouvre une PR depuis un fork. Que peut-elle obtenir ?
2. Quel risque porte la ligne `echo` ? `actionlint` le signale-t-il ? Signale-t-il le premier ?
3. Donnez trois changements qui rendent ce job sûr.

**A4 (1 pt).** Les captations du festival sont servies par l'API :

```ts
app.get('/videos/:nom', async (req, res) => {
  const contenu = await readFile(`videos/${req.params.nom}`);
  res.type('video/mp4').send(contenu);
});
```

1. Le visiteur clique au milieu de la barre de lecture. Que répond le serveur à la requête
   `Range: bytes=2500000-` ? Que remplacez-vous ?
2. Une captation d'une heure à 3,2 Mbit/s est vue en entier par 1 500 personnes. Quel volume sort
   du serveur ? Où servir ces fichiers ?

**A5 (0,75 pt).** Lundi, la bande-annonce est déposée sur le stockage objet à l'adresse
`/medias/bande-annonce.mp4`, servie par un CDN avec `Cache-Control: public, max-age=2592000`.
Mercredi, une version corrigée remplace le fichier, à la même adresse. Quelle version voit jeudi un
visiteur dont le nœud du CDN a servi le fichier mardi ? Quelle règle en tirer ?

**A6 (0,75 pt).** Une sonde externe appelle `GET /api/sante` toutes les minutes. La route répond
toujours `200 {"statut":"ok"}`, sans rien vérifier. Que ne détecte-t-elle pas ? Que doit-elle
vérifier, et que doit voir passer le journal ?

### Réponses attendues (A)

Exécutés : A1 en construisant l'image avec Docker 29.9 ; A2 avec Playwright 1.65 et Chrome, chaque
test répété cinq fois ; A3 avec `actionlint` 1.7.12 ; A4 avec Express 5.3 et `curl`.

| | Réponse | Justification | Chapitre |
|---|---|---|---|
| A1 | `node:latest` (version qui change sans prévenir, image lourde) ; `COPY . .` sans `.dockerignore` (le `.env` **dans l'image**, le `node_modules` du poste) ; `npm install` au lieu de `npm ci` (lockfile non respecté) ; une seule étape (devDependencies, sources et outils dans l'image finale) ; exécution en `root` ; `CMD ["npm", "start"]` (un processus npm entre Docker et Node) et pas d'écoute de `SIGTERM` ; pas de `HEALTHCHECK` | Mesuré : image de **2,03 Go** contre **258 Mo** corrigée (taille affichée par `docker image ls`) ; `whoami` → `root` ; `cat /app/.env` affiche le secret ; `docker stop` → code de sortie **1** (0 avec le corrigé) | 5.3.5 « Une image de production multi-étapes », « Durcir un conteneur » |
| A2 | Version 1 : **échec**, `strict mode violation … resolved to 2 elements` (le nom est cherché en partie : les deux boutons correspondent). Version 2 : **instable** : `textContent()` lit le paragraphe tout de suite, avant la réponse de l'API (sur cinq répétitions : quatre réussites, un échec « Received string: "" »). Correction : `await expect(page.getByRole('status')).toHaveText(/Merci/)` | Une assertion web réessaie jusqu'à son délai ; `click` n'attend pas la réponse de l'API. Une pause fixe ralentit toute la suite et reste instable sur une CI chargée | 5.3.10 « Viser les éléments comme un utilisateur », « Des assertions qui attendent » |
| A3 | 1. **L'exécution de son propre code avec la clé du modèle** et un jeton qui peut écrire dans le dépôt : `pull_request_target` donne les secrets, puis le job récupère et exécute le code de la PR (`npm ci` lance ses scripts d'installation, `npm run revue-ia` un script qu'elle a pu réécrire). 2. **Injection de script** : l'expression est remplacée avant que le shell lise la ligne, un titre comme `"; curl … #` devient une commande ; `actionlint` le signale (« potentially untrusted »), **pas** le premier défaut. 3. `pull_request` (pas de secrets pour les forks, job réservé aux branches du dépôt), `permissions: {}` puis `contents: read`, le titre passé par `env`, ne jamais exécuter le code de la PR avec un secret, résumé dans `$GITHUB_STEP_SUMMARY` ; pour les forks, deux workflows séparés (`workflow_run`) | Trois questions : qui écrit ce que le modèle lit, que peut faire ce job, qui décide après lui | 5.3.8 « Un résumé de diff dans la CI, avec des droits minimaux », « Le déclencheur qui ouvre la porte » |
| A4 | 1. **200**, le fichier entier (5 000 000 octets dans le test), sans `Accept-Ranges` : la lecture repart du début ou ne bouge pas. `res.sendFile(nom, { root: … })` répond **206** avec `Content-Range: bytes 2500000-4999999/5000000` ; mieux, laisser Nginx ou un stockage objet servir les fichiers. 2. 3,2 Mbit/s × 3 600 s ÷ 8 ≈ **1,44 Go** ; × 1 500 ≈ **2,2 To** sortants. Stockage objet et CDN, à côté de l'application | Une route qui envoie le fichier d'un bloc ignore `Range` et charge tout en mémoire ; la bande passante sortante se paie, et occupe l'API | 5.3.9 « Lire sans tout télécharger », « Stockage objet et CDN », « Ce que coûte un octet qui sort » |
| A5 | **L'ancienne**, jusqu'à l'expiration de la copie du nœud (30 jours) ou une purge. Ne jamais réutiliser une adresse : `bande-annonce.v2.mp4`, ou une empreinte dans le nom | Le CDN sert sa copie sans redemander au stockage | 5.3.9 « Stockage objet et CDN » (quiz) |
| A6 | Une base inaccessible, un disque plein : le processus répond, l'application ne fonctionne pas. La sonde vérifie ce dont le service a besoin (`SELECT 1`) et répond **503** sinon ; le journal structuré enregistre la requête avec son statut et un niveau `erreur` | Une sonde qui ne teste rien prouve seulement que le processus tourne | 5.3.6 « La sonde de disponibilité », « Des journaux structurés » |

Barème : A1 0,3 par défaut avec sa conséquence ; A2 0,25 par version, 0,25 correction, 0,25
pause ; A3 0,25, 0,25, 0,5 ; A4 0,5 + 0,5 ; A5 0,5 + 0,25 ; A6 0,25 + 0,25 + 0,25.

## Partie B : mettre en production (machine, 1 h 20, /10)

### Matériel distribué : le projet `benevoles-festival/`

L'inscription des bénévoles d'un festival : une page (dossier `public/`) et une API Express avec
une base SQLite (module `node:sqlite` de Node, sans dépendance native). Le projet contient aussi un
`.env` (une valeur de secret) et un `package-lock.json`.

`package.json`
```json
{
  "name": "benevoles-festival",
  "private": true,
  "type": "module",
  "scripts": {
    "build": "tsc",
    "start": "node dist/server.js",
    "test": "vitest run src",
    "e2e": "playwright test"
  },
  "dependencies": { "express": "^5.0.0" },
  "devDependencies": {
    "@playwright/test": "^1.65.0",
    "@types/express": "^5.0.0",
    "@types/node": "^22.0.0",
    "typescript": "^5.7.0",
    "vitest": "^5.0.0"
  }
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
import { DatabaseSync } from 'node:sqlite';

export function ouvrirBase(fichier = process.env.BASE ?? 'benevoles.db') {
  const db = new DatabaseSync(fichier);
  db.exec(`CREATE TABLE IF NOT EXISTS benevoles (
    id INTEGER PRIMARY KEY, nom TEXT NOT NULL, email TEXT NOT NULL UNIQUE)`);
  return db;
}
export type Base = ReturnType<typeof ouvrirBase>;
```

`src/app.ts`
```ts
import express from 'express';
import type { Base } from './db.ts';

export function creerApp(db: Base) {
  const app = express();
  app.use(express.static('public'));
  app.use(express.json());

  app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} ${req.method} ${req.url} ${JSON.stringify(req.body)}`);
    next();
  });

  app.post('/api/benevoles', (req, res) => {
    const { nom, email } = req.body ?? {};
    if (typeof nom !== 'string' || nom.trim() === '' || typeof email !== 'string' || !email.includes('@')) {
      res.status(400).json({ erreur: 'Indiquez votre nom et une adresse électronique valide.' });
      return;
    }
    const r = db.prepare('INSERT INTO benevoles (nom, email) VALUES (?, ?)').run(nom.trim(), email);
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

`public/index.html`
```html
<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Devenir bénévole</title>
</head>
<body>
  <main>
    <h1>Devenir bénévole</h1>
    <form id="inscription" novalidate>
      <label for="nom">Votre nom</label>
      <input id="nom" name="nom" autocomplete="name">
      <label for="email">Adresse électronique</label>
      <input id="email" name="email" type="email" autocomplete="email">
      <button type="submit">S'inscrire</button>
    </form>
    <p role="status" id="confirmation"></p>
    <p role="alert" id="erreur"></p>
  </main>
  <script type="module" src="/inscription.js"></script>
</body>
</html>
```

`public/inscription.js`
```js
const formulaire = document.getElementById('inscription');
const confirmation = document.getElementById('confirmation');
const erreur = document.getElementById('erreur');

formulaire.addEventListener('submit', async (evenement) => {
  evenement.preventDefault();
  confirmation.textContent = '';
  erreur.textContent = '';
  const donnees = Object.fromEntries(new FormData(formulaire));
  const reponse = await fetch('/api/benevoles', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(donnees),
  });
  const corps = await reponse.json();
  if (reponse.ok) confirmation.textContent = `Merci ${donnees.nom}, inscription n° ${corps.id}.`;
  else erreur.textContent = corps.erreur;
});
```

`Dockerfile` : celui de A1. `.github/workflows/ci.yml` :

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

> L'application sera servie dans un conteneur, derrière un proxy inverse. Dans `preuves.md`, chaque
> affirmation est suivie de la commande ou du test qui la prouve, et de sa sortie.
>
> - **B1 (image).** Réécrivez le Dockerfile et ajoutez un `.dockerignore`. Prouvez : l'image se
>   construit ; le conteneur répond sur `/api/sante` et son état est `healthy` ; il ne tourne pas
>   en `root` ; il ne contient ni `.env` ni `src/` ; `docker stop` l'arrête proprement (code 0).
>   Donnez la taille avant et après.
> - **B2 (observer).** Remplacez le journal par un journal structuré : une ligne JSON par requête
>   (date, niveau, méthode, chemin, statut, durée), **sans** corps ni chaîne de requête. Ajoutez
>   `GET /api/sante`, qui répond 503 si la base ne répond plus. Trois tests Vitest au moins.
> - **B3 (bout en bout).** Avec Playwright : une configuration qui lance l'application avec une base
>   neuve, et deux tests (inscription réussie ; adresse invalide refusée), qui visent les éléments
>   par leur rôle ou leur étiquette et n'utilisent aucune pause fixe. Prouvez qu'un de vos tests
>   **peut échouer** (modifiez le message de confirmation, montrez l'échec, annulez).
> - **B4 (chaîne CI/CD).** Réécrivez le workflow : déclenchement sur `main` et les PR vers `main`,
>   permissions minimales, `npm ci`, tests, tests de bout en bout avec leur rapport conservé même en
>   cas d'échec, construction et contrôle de l'image, déploiement **seulement** sur `main` et
>   **seulement** si tout est passé, secret jamais affiché. Si `actionlint` est installé, il doit
>   passer ; dites ce qu'il ne vérifie pas.

### Corrigé (B)

Tout ce qui suit a été exécuté : `tsc` sans erreur ; **3 tests** Vitest au vert ; **2 tests**
Playwright au vert (Chrome), puis rouges quand le message de confirmation change ; image construite
avec Docker 29.9 à partir de `node:26-alpine`, conteneur `healthy`, `whoami` → `node`, ni `.env` ni
`src/` dans `/app`, `docker stop` → code 0 en 0,2 s, **258 Mo** contre **2,03 Go** pour l'image de
départ (qui tourne en `root`, contient le `.env` et s'arrête avec le code 1) ; `actionlint` passe sur
le workflow corrigé… **et aussi sur celui de départ**, qui est du YAML valide : un linter ne voit
ni le secret affiché ni le déploiement sans tests.

Sorties obtenues sur le départ :

```text
$ docker run --rm benevoles:depart sh -c 'whoami; cat /app/.env'
root
SESSION_SECRET=une-valeur-de-production-qui-ne-devrait-pas-etre-ici

(journal du serveur, après une inscription)
2026-12-19T23:56:35.394Z POST /api/benevoles {"nom":"Léa","email":"lea@exemple.test"}
```

**B1.** `Dockerfile`
```dockerfile
# --- Étape 1 : dépendances de production seulement ---
FROM node:26-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# --- Étape 2 : construire le TypeScript (avec les dépendances de développement) ---
FROM node:26-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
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
COPY public ./public
# La base vit dans un volume, hors de l'image, accessible au seul utilisateur node
RUN mkdir /donnees && chown node /donnees
ENV BASE=/donnees/benevoles.db
VOLUME /donnees
USER node
EXPOSE 3000
HEALTHCHECK --interval=10s --timeout=3s --start-period=5s \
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
e2e
playwright-report
test-results
coverage
Dockerfile
```

(Dans notre labo, l'accès au réseau passe par un proxy qui réécrit TLS : l'image a été construite
avec ce même Dockerfile, en ajoutant aux deux `RUN npm ci` un montage de secret de build portant le
certificat du proxy. Ce montage n'entre pas dans l'image. Sans proxy, le Dockerfile ci-dessus se
construit tel quel.)

Preuves attendues :

```text
$ docker build -t benevoles:corrige .
$ docker run -d --name benevoles -p 3200:3000 benevoles:corrige
$ docker inspect --format '{{.State.Health.Status}}' benevoles
healthy
$ docker exec benevoles sh -c 'whoami; ls -a /app'
node
.
..
dist
node_modules
package.json
public
$ docker stop benevoles && docker inspect --format '{{.State.ExitCode}}' benevoles
0
```

**B2.** `src/journal.ts`
```ts
import type { NextFunction, Request, Response } from 'express';

// Journal structuré : une ligne JSON par requête, sans corps ni chaîne de requête
// (ils peuvent contenir des données personnelles ou des secrets).
export function journaliser(ecrire: (ligne: string) => void = console.log) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const debut = performance.now();
    res.on('finish', () => {
      ecrire(JSON.stringify({
        quand: new Date().toISOString(),
        niveau: res.statusCode >= 500 ? 'erreur' : 'info',
        methode: req.method,
        chemin: req.path,
        statut: res.statusCode,
        duree_ms: Math.round(performance.now() - debut),
      }));
    });
    next();
  };
}
```

`src/app.ts`
```ts
import express from 'express';
import type { Base } from './db.ts';
import { journaliser } from './journal.ts';

export function creerApp(db: Base, ecrireJournal?: (ligne: string) => void) {
  const app = express();
  app.use(journaliser(ecrireJournal));
  app.use(express.static('public'));
  app.use(express.json());

  // Sonde de santé : vérifie aussi la base, pas seulement que le processus répond.
  app.get('/api/sante', (_req, res) => {
    try {
      db.prepare('SELECT 1').get();
      res.json({ statut: 'ok' });
    } catch {
      res.status(503).json({ statut: 'base indisponible' });
    }
  });

  app.post('/api/benevoles', (req, res) => {
    const { nom, email } = req.body ?? {};
    if (typeof nom !== 'string' || nom.trim() === '' || typeof email !== 'string' || !email.includes('@')) {
      res.status(400).json({ erreur: 'Indiquez votre nom et une adresse électronique valide.' });
      return;
    }
    const r = db.prepare('INSERT INTO benevoles (nom, email) VALUES (?, ?)').run(nom.trim(), email);
    res.status(201).json({ id: Number(r.lastInsertRowid) });
  });

  return app;
}
```

`src/server.ts`
```ts
import { ouvrirBase } from './db.ts';
import { creerApp } from './app.ts';

const db = ouvrirBase();
const serveur = creerApp(db).listen(Number(process.env.PORT ?? 3000), () => console.log('API prête'));

// Arrêt propre quand Docker envoie SIGTERM : on finit les requêtes en cours, puis on ferme la base.
process.on('SIGTERM', () => serveur.close(() => { db.close(); process.exit(0); }));
```

Lignes obtenues dans `docker logs` :

```text
{"quand":"2026-12-19T23:56:32.407Z","niveau":"info","methode":"GET","chemin":"/api/sante","statut":200,"duree_ms":7}
{"quand":"2026-12-19T23:56:35.414Z","niveau":"info","methode":"POST","chemin":"/api/benevoles","statut":201,"duree_ms":9}
```

`src/observabilite.test.ts`
```ts
import { describe, it, expect } from 'vitest';
import type { AddressInfo } from 'node:net';
import { ouvrirBase } from './db.ts';
import { creerApp } from './app.ts';

function monter() {
  const db = ouvrirBase(':memory:');
  const lignes: string[] = [];
  const serveur = creerApp(db, (l) => lignes.push(l)).listen(0);
  const base = `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`;
  return { db, lignes, base, fermer: () => serveur.close() };
}

describe('journal', () => {
  it('une ligne JSON par requête, sans corps ni chaîne de requête', async () => {
    const t = monter();
    await fetch(t.base + '/api/benevoles?source=lea@exemple.test', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nom: 'Léa', email: 'lea@exemple.test' }),
    });
    const ligne = t.lignes.at(-1)!;
    expect(ligne).not.toContain('lea@exemple.test');
    expect(ligne).not.toContain('Léa');
    expect(JSON.parse(ligne)).toMatchObject({ niveau: 'info', methode: 'POST', chemin: '/api/benevoles', statut: 201 });
    t.fermer();
  });
  it('une erreur 400 est journalisée avec son statut', async () => {
    const t = monter();
    await fetch(t.base + '/api/benevoles', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nom: '' }),
    });
    expect(JSON.parse(t.lignes.at(-1)!)).toMatchObject({ statut: 400 });
    t.fermer();
  });
});

describe('sonde', () => {
  it('200 quand la base répond, 503 quand elle est fermée', async () => {
    const t = monter();
    expect((await fetch(t.base + '/api/sante')).status).toBe(200);
    t.db.close();
    const r = await fetch(t.base + '/api/sante');
    expect(r.status).toBe(503);
    expect(JSON.parse(t.lignes.at(-1)!)).toMatchObject({ niveau: 'erreur', statut: 503 });
    t.fermer();
  });
});
```

**B3.** `playwright.config.ts`
```ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: 'http://localhost:3000', trace: 'on-first-retry' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run build && npm start',
    url: 'http://localhost:3000/api/sante',
    env: { BASE: ':memory:' },          // une base neuve à chaque lancement
    reuseExistingServer: !process.env.CI,
  },
});
```

`e2e/inscription.spec.ts`
```ts
import { test, expect } from '@playwright/test';

test("s'inscrire comme bénévole", async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Devenir bénévole' })).toBeVisible();
  // Une adresse différente à chaque exécution : le test ne dépend pas des précédents.
  const email = `lea.${Date.now()}@exemple.test`;
  await page.getByLabel('Votre nom').fill('Léa');
  await page.getByLabel('Adresse électronique').fill(email);
  await page.getByRole('button', { name: "S'inscrire" }).click();
  await expect(page.getByRole('status')).toHaveText(/Merci Léa, inscription n° \d+\./);
  await expect(page.getByRole('alert')).toBeEmpty();
});

test('une adresse invalide affiche une erreur', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Votre nom').fill('Léa');
  await page.getByLabel('Adresse électronique').fill('lea-sans-arobase');
  await page.getByRole('button', { name: "S'inscrire" }).click();
  await expect(page.getByRole('alert')).toHaveText('Indiquez votre nom et une adresse électronique valide.');
  await expect(page.getByRole('status')).toBeEmpty();
});
```

Le script `test` du projet (`vitest run src`) ne ramasse pas les fichiers de `e2e/` : sans ce
filtre, Vitest essaierait d'exécuter les tests Playwright. Une copie qui le découvre et le dit est
valorisée.

**B4.** `.github/workflows/ci.yml`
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

  e2e:
    runs-on: ubuntu-24.04
    timeout-minutes: 20              # un test bloqué ne monopolise pas le runner
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 26
          cache: npm
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - run: npx playwright test --project=chromium
      - uses: actions/upload-artifact@v7
        if: ${{ !cancelled() }}      # même, et surtout, quand les tests échouent
        with:
          name: rapport-playwright
          path: playwright-report/
          retention-days: 14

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
    needs: [verifier, e2e, image]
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
pratique la plus sûre (5.3.4, « Tests et sécurité dans la chaîne ») ; les actions officielles par version majeure sont acceptées ;
`environment: production` permet d'exiger une approbation et de cantonner le secret à ce
déploiement. Le job `e2e` peut aussi réutiliser l'image construite (`docker run` puis
`baseURL`) : accepté s'il est justifié.

### Barème B (/10)

| Critère | Points | Attendu |
|---|---|---|
| B1 image | 3 | Multi-étapes, version fixée, `npm ci`, `.dockerignore`, `USER node`, `CMD` direct et `SIGTERM` écouté, `HEALTHCHECK` ; preuves exécutées et tailles |
| B2 observer | 2,5 | Une ligne JSON par requête, sans corps ni chaîne de requête, niveau selon le statut ; sonde qui interroge la base, 200 puis 503 ; trois tests |
| B3 bout en bout | 2,5 | `webServer` avec base neuve ; localisateurs par rôle ou étiquette ; assertions web, aucune pause ; tests indépendants ; échec provoqué et montré |
| B4 CI/CD | 2 | Déclencheurs, permissions, `npm ci`, `needs` jusqu'au déploiement, condition sur `main`, rapport Playwright gardé `if: !cancelled()`, secret par variable d'environnement, contrôle de l'image ; limites du linter dites |

## Partie C : oral au poste (10 min, /4)

Trois questions au choix parmi les quatre (0,5 pt chacune), puis une modification en direct (2,5 pts).

- « Votre test de bout en bout passe. Montrez-moi qu'il peut échouer. Que prouve-t-il, que ne
  prouve-t-il pas ? » (Un parcours dans un navigateur, pas les autres navigateurs, pas la charge.)
- « Votre sonde répond 200 : cela prouve-t-il que les bénévoles peuvent s'inscrire ? » (Vivacité
  contre disponibilité réelle ; sonde externe, 5.3.6 « La sonde de disponibilité ».)
- « Vous voulez qu'un modèle résume chaque PR. Qui écrit ce qu'il lit, que peut faire le job, qui
  décide après lui ? » (5.3.8, « Trois questions pour chaque job qui appelle un modèle ».)
- « La captation du concert doit être réservée aux festivaliers qui ont un billet. Comment, sans
  que l'API serve la vidéo ? » (Compartiment privé, URL signée de courte durée, 5.3.9 « Des médias privés ».)

**Modification en direct (5 min, sans assistant)** : ajouter un test de bout en bout « un nom vide
est refusé » et le voir échouer avant de le faire passer ; ou faire échouer la CI si l'image dépasse
300 Mo ; ou ajouter au journal un identifiant de requête renvoyé dans un en-tête `X-Request-Id`.

## Règles de plafonnement

1. **Preuve absente** (affirmation sans commande ni sortie) : la moitié des points du critère au
   plus.
2. **Secret réel** (mot de passe, jeton) écrit dans un fichier rendu : B plafonnée à 5/10.
3. **CI qui peut déployer sans tests** dans la version rendue : B4 à 0.
4. **Image qui tourne en `root`** dans la version rendue : B1 plafonné à 1,5/3.
5. **Pause fixe** (`waitForTimeout`) dans un test de bout en bout : B3 plafonné à 1,5/2,5.
6. **Code non expliqué** à l'oral : note finale plafonnée à 10/20.

## Variantes

- **Domaine** : réservation de salles d'une médiathèque, inscription aux ateliers d'une
  ressourcerie ; gardez une page, une API, une base, un secret dans `.env`.
- **A3** : un agent qui ouvre des PR avec la fusion automatique active et aucune approbation exigée
  (5.3.8, « Agents qui ouvrent des pull requests »), ou le triage d'un journal d'échec envoyé à un
  modèle (5.3.8, « Le triage des échecs, sans fuite »).
- **A4 et A5** : un MP4 dont le bloc `moov` est à la fin (`ffmpeg -movflags +faststart`), ou un
  calcul de bande passante avec une moitié de spectateurs qui s'arrête au premier quart d'heure
  (750 × 1,44 Go + 750 × 0,36 Go ≈ 1,35 To).
- **B3** : isoler les tests du réseau (`page.route`) pour simuler une API en panne et vérifier le
  message d'erreur. Rejouez chaque variante avec Playwright avant de distribuer.

### Variante « IA autorisée + oral » (option locale)

L'option annoncée dans les conditions. La partie B se fait avec les outils IA de l'établissement ;
`preuves.md` commence par une section « IA » de dix lignes au plus (outils combinés, demande, ce qui
a été gardé, refusé, vérifié). Partie A inchangée (/6) ; **B ramenée à /6** (chaque critère
multiplié par 0,6) ; **oral doublé : /8 et 20 minutes**, sans assistant :

| Oral | Points | Attendu |
|---|---|---|
| Expliquer un bloc désigné | 3 | Une étape du workflow (B4) ou du Dockerfile (B1) : ce qu'elle fait, ce qui se passe si on la retire, la preuve qui le montre |
| Modifier en direct | 3 | Une des modifications de la partie C, l'échec vu avant la réussite |
| Outils combinés et refus | 2 | Quel outil a produit quoi et lequel l'a vérifié (linter du workflow, tests de bout en bout, inspection de l'image) ; les trois questions de 5.3.8 appliquées à l'outil utilisé pendant l'épreuve |

Les plafonds 2 à 4 (secret écrit, CI qui déploie sans tests, image en `root`) restent valables :
ce sont les défauts typiques d'une configuration générée. Prévoir un second examinateur ou une
séance d'oral à part. *Diffs* d'agent à relire : [banque de diffs](banque-diffs/).
