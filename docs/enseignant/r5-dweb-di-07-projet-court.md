# R5.DWeb-DI.07 Architecture full stack (S5 ; R5.DWeb-DI.05 au PN 2022) : projet court, sujet, corrigé, barème

Contenu réservé aux enseignants, non publié (voir [README](README.md)).

> **Variante, non refaite au lot 6 (PN 2027) :** ce fichier s'appelait `r5-dweb-di-05-examen.md`. Le développement
> front avancé (R5.DWeb-DI.05, 50 h) est fondu avec le back avancé dans R5.DWeb-DI.07 Architecture de
> développement full stack (60 h dont 30 de TP, AC34.01, AC34.02, AC34.04, AC34.06). L'épreuve de la
> ressource, refaite au lot 6, est `r5-dweb-di-07-examen.md` (séance FS14 du plan, 2 h 30) ; ce projet court
> reste une **variante** d'évaluation, à condition de le recentrer : la PWA, l'accessibilité avancée et
> l'optimisation du bundle (5.7.1 à 5.7.3) sont des compléments hors ressource, et le plan de
> R5.DWeb-DI.07 n'a pas les 2 × 4 h du projet. Garder le rendu (5.1.1) et le WebSocket (5.2.1) ; remplacer
> le reste par l'architecture (5.2.4) ou l'authentification forte (5.2.6). Les numéros de chapitre
> ci-dessous ont été mis à jour (lot 4).

| | |
|---|---|
| **Ressource** | R5.DWeb-DI.07 Architecture de développement full stack (PN 2027 : AC34.01 « Développer à l’aide d’un framework de développement côté client », AC34.06 « Optimiser l'expérience utilisateur d'une application » ; au PN 2022 : R5.DWeb-DI.05, AC34.01 et AC34.04, ce dernier disparu) |
| **Chapitres évalués** | 5.1.1 Rendu moderne (SSR, SSG, ISR) · 5.7.1 PWA · 5.7.2 Accessibilité avancée · 5.7.3 Optimisation du bundle · 5.2.1 WebSockets |
| **Format** | Projet court en binôme (deux séances de 4 h et travail personnel, **IA autorisée**), puis épreuve individuelle : prédiction sur papier (15 min), modification en direct sans assistant (30 min), oral (15 min) |
| **Note** | /20, pondération du prologue : oral 6, modification en direct 4, preuves écrites 4, journal de décisions 3, résultat livré 3 |

## Conditions

- **Projet : IA autorisée**, comme au S5 du livre (niveau 5, « Décider et répondre du résultat »).
  Le résultat livré ne compte que pour 3 points sur 20 : c'est ce que les modèles réussissent le
  mieux (note enseignant du prologue, [Apprendre avec l'IA](../../src/content/docs/00-prologue/04-apprendre-avec-ia.mdx)).
- **Épreuve individuelle : IA non autorisée**, chaque étudiant sur **son** projet, sur un poste de
  l'établissement (ou son portable, réseau coupé sauf `localhost`). Elle mesure ce que l'étudiant
  sait faire seul du code qu'il a livré : le prédire, le modifier, en répondre.
- **Pourquoi ce format** : un service worker, un composant ARIA et une reconnexion WebSocket sont
  exactement le genre de code qu'un assistant écrit correctement… sauf dans les cas que l'on ne
  teste pas (mise à jour du service worker, focus au clavier, messages manqués pendant une
  coupure). L'épreuve individuelle porte sur ces cas.
- **Binômes** : chaque membre passe seul l'épreuve individuelle ; la note de projet (résultat,
  preuves, journal) est commune, la note individuelle (A, modification, oral) ne l'est pas.

## Le projet court : programme hors ligne d'un festival

### Énoncé distribué

> Le festival publie son programme sur trois jours. Sur place, le réseau mobile sature : les
> spectateurs doivent pouvoir consulter le programme **hors ligne**, et recevoir en direct les
> **changements de lieu** annoncés par l'organisation.
>
> Le serveur est fourni (`serveur.mjs`) : il sert `public/`, l'API `GET /api/programme`,
> l'historique `GET /api/annonces?depuis=<id>` et les annonces en direct sur
> `ws://…/annonces`. Taper `5 Salle Blanche` dans son terminal annonce que l'événement 5 change de
> lieu. Vous écrivez le front en TypeScript (avec ou sans framework), compilé dans `public/`.
>
> **Critères d'acceptation** (chacun doit être prouvé dans `preuves.md`) :
>
> 1. Après une première visite, la page, le programme et la navigation fonctionnent **sans
>    réseau** ; le programme affiché hors ligne dit **de quand** il date.
> 2. Une nouvelle version du site est bien prise par les visiteurs déjà venus (expliquez comment).
> 3. Le programme est présenté en **onglets** par jour, conformes au motif « Tabs » de l'APG :
>    une seule tabulation pour entrer dans la liste, flèches, `Début` et `Fin`.
> 4. Une annonce reçue met à jour le programme et est **annoncée** aux lecteurs d'écran.
> 5. Après une coupure du serveur, le client se reconnecte sans assommer le serveur, et
>    **rattrape** les annonces manquées pendant la coupure.
> 6. Lighthouse (PWA retirée des catégories récentes : utilisez l'onglet Application des DevTools
>    pour le manifeste et le service worker), axe et un audit manuel au clavier et au lecteur
>    d'écran ; poids du JavaScript livré mesuré, avec un budget que vous fixez.
>
> **Livrables** : le dépôt (README : lancer, tester) ; `preuves.md` ; `decisions.md` : au moins
> trois décisions (stratégie de cache par type de ressource ; stratégie de rendu que vous
> choisiriez si le programme était servi par un méta-framework, SSG, ISR, SSR ou CSR, et pourquoi ;
> budget de bundle), chacune avec les options écartées ; `journal.md` : prédictions faites avant de
> tester, vérifications, erreurs repérées (y compris celles d'un assistant), limites reconnues.

### Matériel fourni

`programme.json`
```json
[
  { "id": 1, "jour": "vendredi", "debut": "18:00", "titre": "Ouverture : fanfare des Lucioles", "lieu": "Place du Marché" },
  { "id": 2, "jour": "vendredi", "debut": "21:00", "titre": "Concert : Les Ondes Courtes", "lieu": "Grande scène" },
  { "id": 3, "jour": "samedi", "debut": "10:30", "titre": "Atelier : sérigraphie d'affiches", "lieu": "Salle Blanche" },
  { "id": 4, "jour": "samedi", "debut": "15:00", "titre": "Conférence : le son des villes", "lieu": "Auditorium" },
  { "id": 5, "jour": "samedi", "debut": "22:00", "titre": "Concert : Nadia K.", "lieu": "Grande scène" },
  { "id": 6, "jour": "dimanche", "debut": "11:00", "titre": "Atelier : percussions pour enfants", "lieu": "Salle Blanche" },
  { "id": 7, "jour": "dimanche", "debut": "17:00", "titre": "Clôture : bal populaire", "lieu": "Place du Marché" }
]
```

`serveur.mjs` (dépendance : `npm install ws`)
```js
// serveur.mjs (fourni) : sert public/, l'API du programme et les annonces en temps réel.
// Usage : node serveur.mjs   puis http://localhost:8090
// Taper une ligne « 5 Salle Blanche » dans le terminal annonce que l'événement 5 change de lieu.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createInterface } from 'node:readline';
import { extname, join, normalize } from 'node:path';
import { WebSocketServer } from 'ws';

const PORT = Number(process.env.PORT ?? 8090);
const PUBLIC = new URL('./public/', import.meta.url).pathname;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
const programme = JSON.parse(await readFile(new URL('./programme.json', import.meta.url), 'utf8'));
const annonces = []; // { id, evenement, lieu, heure }
let dernierId = 0;

const serveur = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/api/programme') {
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-cache' });
    return res.end(JSON.stringify(programme));
  }
  if (url.pathname === '/api/annonces') {
    const depuis = Number(url.searchParams.get('depuis') ?? 0);
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    return res.end(JSON.stringify(annonces.filter((a) => a.id > depuis)));
  }
  const chemin = normalize(join(PUBLIC, url.pathname === '/' ? 'index.html' : url.pathname));
  if (!chemin.startsWith(PUBLIC)) { res.writeHead(403); return res.end(); }
  try {
    const contenu = await readFile(chemin);
    res.writeHead(200, { 'Content-Type': TYPES[extname(chemin)] ?? 'application/octet-stream' });
    res.end(contenu);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Introuvable');
  }
});

const wss = new WebSocketServer({ server: serveur, path: '/annonces' });
export function annoncer(evenement, lieu) {
  // Identifiant croissant, même après un redémarrage du serveur (fondé sur l'horloge).
  dernierId = Math.max(Date.now(), dernierId + 1);
  const annonce = { id: dernierId, evenement, lieu, heure: new Date().toISOString() };
  annonces.push(annonce);
  const e = programme.find((p) => p.id === evenement);
  if (e) e.lieu = lieu;
  for (const client of wss.clients) client.send(JSON.stringify(annonce));
  return annonce;
}
createInterface({ input: process.stdin }).on('line', (ligne) => {
  const [id, ...lieu] = ligne.trim().split(' ');
  if (Number(id) > 0 && lieu.length > 0) console.log('annoncé', annoncer(Number(id), lieu.join(' ')));
});
serveur.listen(PORT, () => console.log(`http://localhost:${PORT}`));
```

`public/index.html`
```html
<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Programme du festival</title>
  <link rel="manifest" href="/manifest.webmanifest">
  <link rel="stylesheet" href="/styles.css">
  <script type="module" src="/app.js"></script>
</head>
<body>
  <main>
    <h1>Programme du festival</h1>
    <p id="etat-donnees" role="status"></p>
    <div id="programme"></div>
    <h2>Annonces</h2>
    <ul id="annonces" aria-live="polite"></ul>
  </main>
</body>
</html>
```

`public/offline.html`
```html
<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Hors ligne</title></head>
<body><h1>Vous êtes hors ligne</h1><p>Le programme s'affichera dès le retour du réseau.</p></body></html>
```

`public/manifest.webmanifest`
```json
{ "name": "Programme du festival", "short_name": "Festival", "start_url": "/", "display": "standalone",
  "background_color": "#ffffff", "theme_color": "#1e3a8a", "icons": [] }
```

### Réalisation de référence (pour l'enseignant)

Écrite en TypeScript, compilée avec `tsc`, puis éprouvée dans Chromium (Playwright) contre
`serveur.mjs` : la page est contrôlée par le service worker dès la première visite (grâce à
`clients.claim()`) ; les onglets s'activent aux flèches, `Début`, `Fin`, et Tab passe de l'onglet
actif au panneau ; une annonce tapée dans le terminal met à jour la ligne de l'événement et la
liste `aria-live` ; après l'arrêt et le redémarrage du serveur, une annonce faite **pendant** la
reconnexion est rattrapée par `GET /api/annonces?depuis=…` ; hors ligne, la page se recharge avec
les trois onglets et le message « Hors ligne : programme enregistré le … ».

`src/onglets.ts`
```ts
// Onglets accessibles (motif « Tabs » de l'APG, activation automatique, roving tabindex).
export interface Onglet { id: string; libelle: string; contenu: HTMLElement }

export function creerOnglets(conteneur: HTMLElement, onglets: Onglet[], nom: string): void {
  const liste = document.createElement('div');
  liste.setAttribute('role', 'tablist');
  liste.setAttribute('aria-label', nom);
  const boutons: HTMLButtonElement[] = [];
  const panneaux: HTMLElement[] = [];

  onglets.forEach((o, i) => {
    const bouton = document.createElement('button');
    bouton.type = 'button';
    bouton.id = `onglet-${o.id}`;
    bouton.textContent = o.libelle;
    bouton.setAttribute('role', 'tab');
    bouton.setAttribute('aria-controls', `panneau-${o.id}`);
    const panneau = document.createElement('div');
    panneau.id = `panneau-${o.id}`;
    panneau.setAttribute('role', 'tabpanel');
    panneau.setAttribute('aria-labelledby', bouton.id);
    panneau.tabIndex = 0;
    panneau.append(o.contenu);
    bouton.addEventListener('click', () => activer(i));
    boutons.push(bouton);
    panneaux.push(panneau);
    liste.append(bouton);
  });

  function activer(index: number, focus = false): void {
    boutons.forEach((b, i) => {
      const actif = i === index;
      b.setAttribute('aria-selected', String(actif));
      b.tabIndex = actif ? 0 : -1;
      panneaux[i]!.hidden = !actif;
    });
    if (focus) boutons[index]!.focus();
  }

  liste.addEventListener('keydown', (e: KeyboardEvent) => {
    const courant = boutons.findIndex((b) => b === document.activeElement);
    if (courant < 0) return;
    const dernier = boutons.length - 1;
    const cible =
      e.key === 'ArrowRight' ? (courant === dernier ? 0 : courant + 1)
      : e.key === 'ArrowLeft' ? (courant === 0 ? dernier : courant - 1)
      : e.key === 'Home' ? 0
      : e.key === 'End' ? dernier
      : null;
    if (cible === null) return;
    e.preventDefault();
    activer(cible, true);
  });

  conteneur.replaceChildren(liste, ...panneaux);
  activer(0);
}
```

`src/annonces.ts`
```ts
// Annonces en temps réel : reconnexion avec backoff et gigue, puis resynchronisation.
export interface Annonce { id: number; evenement: number; lieu: string; heure: string }

export function ecouterAnnonces(
  urlWs: string,
  urlResync: string,
  surAnnonce: (a: Annonce) => void,
  options = { base: 500, max: 30_000 },
): { fermer: () => void } {
  let dernierId = 0;
  let tentative = 0;
  let socket: WebSocket | null = null;
  let volontaire = false;

  const recevoir = (a: Annonce) => {
    if (a.id <= dernierId) return; // déjà reçue (resynchronisation et socket peuvent se croiser)
    dernierId = a.id;
    surAnnonce(a);
  };

  async function resynchroniser(): Promise<void> {
    const reponse = await fetch(`${urlResync}?depuis=${dernierId}`, { cache: 'no-store' });
    if (reponse.ok) for (const a of (await reponse.json()) as Annonce[]) recevoir(a);
  }

  function connecter(): void {
    socket = new WebSocket(urlWs);
    socket.onopen = () => {
      tentative = 0;
      void resynchroniser().catch(() => {}); // rattraper ce qui a été manqué pendant la coupure
    };
    socket.onmessage = (e) => recevoir(JSON.parse(String(e.data)) as Annonce);
    socket.onclose = () => {
      if (volontaire) return;
      const plafond = Math.min(options.max, options.base * 2 ** tentative);
      tentative++;
      setTimeout(connecter, Math.random() * plafond); // « full jitter »
    };
  }

  connecter();
  return { fermer: () => { volontaire = true; socket?.close(1000); } };
}
```

`src/app.ts`
```ts
import { creerOnglets } from './onglets.js';
import { ecouterAnnonces, type Annonce } from './annonces.js';

interface Evenement { id: number; jour: string; debut: string; titre: string; lieu: string }
const JOURS = ['vendredi', 'samedi', 'dimanche'];

const etat = document.querySelector<HTMLParagraphElement>('#etat-donnees')!;
const zone = document.querySelector<HTMLDivElement>('#programme')!;
const listeAnnonces = document.querySelector<HTMLUListElement>('#annonces')!;
let programme: Evenement[] = [];

function rendre(): void {
  creerOnglets(zone, JOURS.map((jour) => {
    const ul = document.createElement('ul');
    for (const e of programme.filter((p) => p.jour === jour)) {
      const li = document.createElement('li');
      li.id = `evenement-${e.id}`;
      li.textContent = `${e.debut} — ${e.titre} — ${e.lieu}`;
      ul.append(li);
    }
    return { id: jour, libelle: jour[0]!.toUpperCase() + jour.slice(1), contenu: ul };
  }), 'Jours du festival');
}

async function charger(): Promise<void> {
  const reponse = await fetch('/api/programme');
  programme = (await reponse.json()) as Evenement[];
  const date = reponse.headers.get('X-Depuis-Le-Cache');
  etat.textContent = date ? `Hors ligne : programme enregistré le ${new Date(date).toLocaleString('fr-FR')}.` : '';
  rendre();
}

function surAnnonce(a: Annonce): void {
  const e = programme.find((p) => p.id === a.evenement);
  if (!e) return;
  e.lieu = a.lieu;
  const li = document.createElement('li');
  li.textContent = `${e.titre} : nouveau lieu, ${a.lieu}.`;
  listeAnnonces.append(li);
  const ligne = document.querySelector(`#evenement-${e.id}`);
  if (ligne) ligne.textContent = `${e.debut} — ${e.titre} — ${e.lieu}`;
}

if ('serviceWorker' in navigator) void navigator.serviceWorker.register('/sw.js');
await charger();
ecouterAnnonces(`ws://${location.host}/annonces`, '/api/annonces', surAnnonce);
```

`src/sw.ts` (compilé à part avec `lib: ["ES2022", "WebWorker"]` ; la ligne `export {}` est retirée du
fichier servi, ou le service worker est enregistré avec `{ type: 'module' }`)
```ts
/// <reference lib="webworker" />
declare let self: ServiceWorkerGlobalScope;
export {};

const VERSION = 'v1';
const STATIQUE = `statique-${VERSION}`;
const DONNEES = 'donnees';
const PRECACHE = ['/', '/index.html', '/offline.html', '/styles.css', '/app.js', '/onglets.js', '/annonces.js', '/manifest.webmanifest'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(STATIQUE).then((c) => c.addAll(PRECACHE)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((noms) => Promise.all(noms.filter((n) => n !== STATIQUE && n !== DONNEES).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

// Données consultables hors ligne : réseau d'abord, dernière réponse en secours, marquée comme telle.
async function reseauDabord(requete: Request): Promise<Response> {
  const cache = await caches.open(DONNEES);
  try {
    const reponse = await fetch(requete);
    if (reponse.ok) {
      const copie = new Response(await reponse.clone().blob(), { headers: reponse.headers });
      copie.headers.set('X-Depuis-Le-Cache', new Date().toISOString());
      await cache.put(requete, copie);
    }
    return reponse;
  } catch {
    return (await cache.match(requete)) ?? Response.json({ erreur: 'hors ligne' }, { status: 503 });
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (url.pathname === '/api/annonces') return;                 // temps réel : réseau seulement
  if (url.pathname === '/api/programme') { event.respondWith(reseauDabord(request)); return; }
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(async () =>
      (await caches.match('/index.html')) ?? (await caches.match('/offline.html')) ?? Response.error()));
    return;
  }
  event.respondWith(caches.match(request).then((c) => c ?? fetch(request)));
});
```

**Deux défauts rencontrés en éprouvant cette réalisation**, à garder pour l'oral :

- Dans une première version du serveur, l'identifiant d'annonce était un compteur en mémoire :
  après un redémarrage, il repartait à 1, et le client, qui avait déjà vu l'annonce 1, **ignorait**
  la nouvelle. La resynchronisation suppose des identifiants qui survivent au redémarrage
  (`serveur.mjs` utilise désormais l'horloge).
- Hors ligne, le programme affiché est celui de la **dernière réponse mise en cache** : une annonce
  reçue ensuite par WebSocket n'y est pas, sauf si l'application la stocke (IndexedDB, 5.7.1).

Ce qu'une réalisation correcte doit contenir (grille du résultat livré) : stratégies différentes
par type de ressource (réseau seulement pour `/api/annonces`, réseau d'abord avec secours daté pour
`/api/programme`, cache d'abord pour les fichiers statiques versionnés), nettoyage des anciens
caches à l'`activate` ; *roving tabindex* ; `aria-live` ; backoff plafonné **avec gigue**, remis à
zéro à la connexion, pas de reconnexion après fermeture volontaire ; resynchronisation par
identifiant et dédoublonnage.

## Épreuve individuelle

### A. Prédire (papier, 15 min, /2 inclus dans « oral »)

**A1.** Un visiteur est venu hier. Ce matin, vous avez déployé un nouveau `app.js` (même nom de
fichier) ; `sw.js` n'a pas changé. Quel `app.js` reçoit-il aujourd'hui ? Que faut-il changer ?

**A2.** Quel est le nom accessible de chaque élément ?

```html
<button aria-label="Fermer la fenêtre">×</button>
<h2 id="t">Programme du samedi</h2><button aria-labelledby="t">Voir</button>
<input placeholder="Rechercher un artiste">
<div role="tab" aria-label="Samedi" aria-selected="true">Sam.</div>
```

**A3.** Pour chaque page, quelle stratégie de rendu (SSG, ISR, SSR, CSR), et pourquoi : la page
d'un artiste (modifiée deux fois par an) ; le programme (modifié chaque jour du festival) ; « mon
planning » (propre à chaque personne connectée).

**A4.** La carte du site (une bibliothèque de 180 Ko) est chargée par `import()` au clic sur
« Voir la carte ». Qu'est-ce qui change pour le premier affichage, et que paie-t-on au clic ?

**Réponses attendues.** A1 : l'**ancien** : le navigateur ne détecte une nouvelle version que si
`sw.js` change d'un octet ; le service worker en place sert `app.js` depuis son cache. Changer la
version du cache dans `sw.js` (ou des noms de fichiers avec empreinte générés au build), et prévoir
la mise à jour (`skipWaiting` après accord, ou fermeture des onglets) ; 5.7.1 « Le cycle de vie ».
A2 (vérifié dans l'arbre d'accessibilité de Chromium) : « Fermer la fenêtre » ; « Programme du
samedi » (`aria-labelledby` l'emporte sur le contenu) ; « Rechercher un artiste » (le `placeholder`
sert de nom en dernier recours : insuffisant, il disparaît à la saisie ; un `label` est attendu) ;
« Samedi » ; 5.7.2 « Le nom accessible ». A3 : SSG ; ISR (ou SSG reconstruit à chaque modification,
ou SSR avec cache) ; CSR ou SSR authentifié, jamais mis en cache partagé ; 5.1.1 « Quand utiliser
quoi ? ». A4 : le premier chargement allège le JavaScript initial (moins à télécharger, analyser,
exécuter) ; au clic, une requête réseau de plus et un délai, à masquer par un état de chargement ou
un préchargement au survol ; 5.7.3 « Les compromis du découpage ». Barème : 0,5 par question.

### B. Modification en direct (30 min, sans assistant, /4)

L'enseignant choisit **une** modification dans la liste, différente pour les deux membres d'un
binôme. L'étudiant **prédit** d'abord à voix haute ce qu'il va changer et comment il le prouvera,
puis code, puis prouve.

| Modification demandée | Éléments attendus |
|---|---|
| Passer les onglets en **activation manuelle** (les flèches déplacent le focus, Entrée ou Espace active) | Séparer focus et sélection ; `aria-selected` ne suit plus le focus ; test au clavier |
| Ajouter un bouton « Mettre à jour » qui apparaît quand un nouveau service worker **attend** | Écoute de `updatefound` et de l'état `installed` avec un `controller` existant ; message au service worker, `skipWaiting()`, rechargement au `controllerchange` |
| Garder les annonces **hors ligne** : au rechargement sans réseau, les changements de lieu reçus avant la coupure s'appliquent | Stockage local (IndexedDB, ou `localStorage` justifié pour un petit volume), application au chargement, dédoublonnage par identifiant |
| Arrêter de se reconnecter après 6 échecs et afficher « Connexion impossible », avec un bouton « Réessayer » ; réessayer aussi à l'événement `online` | Compteur, message accessible (`role="status"`), remise à zéro |
| Ajouter un filtre « Concerts seulement » qui garde l'onglet sélectionné et le focus | État dérivé, focus conservé, annonce du nombre de résultats |
| Mettre la page d'un artiste derrière un `import()` et mesurer le gain | Mesure avant et après (onglet Réseau ou analyse du bundle), compromis expliqué |

Barème : prédiction juste et plan de preuve (1) ; modification fonctionnelle (2) ; preuve
montrée (1). Une modification non terminée mais juste dans son principe, avec une prédiction
exacte de ce qui reste à faire, vaut 2.

### C. Oral (15 min, /6 en comptant A)

Sur le projet, sans assistant : quatre questions parmi celles-ci, puis une contrainte qui change.

- « Montrez-moi le service worker en action dans l'onglet Application. Que se passe-t-il si vous
  supprimez `clients.claim()` ? »
- « Pourquoi `/api/annonces` n'est-il pas mis en cache ? Et `/api/programme`, pourquoi pas en
  cache d'abord ? »
- « Votre reconnexion : pourquoi de la gigue ? Que se passe-t-il pour le serveur si mille
  téléphones perdent le réseau en même temps ? »
- « Un message peut-il être affiché deux fois ? Montrez-moi la ligne qui l'empêche. »
- « Faites-moi entendre une annonce au lecteur d'écran. Pourquoi `polite` et pas `assertive` ? »
- « Dans votre journal, une erreur qu'un assistant a faite et que vous avez repérée : comment ? »
- **Contrainte qui change** : « Le festival passe à 40 000 spectateurs connectés en même temps. »
  (Un serveur WebSocket n'y suffit plus : plusieurs instances, diffusion par un intermédiaire de
  messages, SSE comme alternative, 5.2.1 « Sécurité et passage à l'échelle ».) Ou : « Les annonces
  doivent aussi arriver application fermée. » (Notifications push : permission, service, limites
  de plateforme ; 5.7.1 « Fonctionnalités natives ».)

Barème C : 2 pour A, 1 par question (4), avec la contrainte qui change comptée comme une question.

## Barème complet (/20)

| Composante | Points | Collectif ou individuel | Attendu |
|---|---|---|---|
| Oral (A et C) | 6 | Individuel | Prédictions justes, réponses dans ses mots, raisonnement sur la contrainte qui change |
| Modification en direct (B) | 4 | Individuel | Voir le tableau |
| Preuves écrites (`preuves.md`) | 4 | Binôme | Un test ou une mesure par critère d'acceptation, avec ce qu'il couvre et ce qu'il ne couvre pas ; audit manuel décrit |
| Journal de décisions | 3 | Binôme | Prédictions avant essai, vérifications, erreurs repérées, `decisions.md` avec options écartées |
| Résultat livré | 3 | Binôme | Les six critères d'acceptation, code lisible |

## Règles de plafonnement

1. **Projet non navigable au clavier** (onglets ou contrôles inaccessibles) : note plafonnée à 10/20,
   comme au barème du projet intégrateur (5.4.1).
2. **Code non expliqué** : si l'étudiant ne sait expliquer ni son service worker ni sa reconnexion,
   la part « résultat livré » vaut 0 **pour lui** et sa note est plafonnée à 10/20.
3. **Preuves sans exécution** (captures absentes, résultats recopiés d'un assistant) : preuves à 0.
4. **Console avec erreurs rouges** au chargement : malus de 1 point.

## Variantes

- **Domaine** : horaires d'une ligne de bus avec perturbations en direct ; carte d'un restaurant
  universitaire avec ruptures de plats ; programme d'une journée portes ouvertes avec changements de
  salles. Gardez : données consultables hors ligne, mises à jour en direct, un composant ARIA.
- **Composant ARIA** : remplacez les onglets par une liste déroulante filtrante (motif « Combobox »)
  ou un accordéon (motif « Accordion »), selon 5.7.2.
- **Temps réel** : remplacez WebSocket par SSE (`EventSource`, `Last-Event-ID` : la resynchronisation
  est alors fournie par le protocole), et demandez à l'oral de comparer.
- **A1 à A4** : changez les noms (`styles.css`, une image), les éléments de A2 (`aria-describedby`,
  `title`, un `label` qui enveloppe), les pages de A3. Vérifiez chaque nom accessible dans l'arbre
  d'accessibilité avant de distribuer.
