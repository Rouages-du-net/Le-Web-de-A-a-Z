# R5.DWeb-DI.07 Architecture full stack (S5 ; R5.DWeb-DI.05 au PN 2022) : projet court, sujet, corrigé, barème

Contenu réservé aux enseignants, non publié (voir [README](README.md)).

> **Variante recentrée sur la ressource (décembre 2026).** Ce fichier s'appelait
> `r5-dweb-di-05-examen.md` (R5.DWeb-DI.05 Développement front avancé, PN 2022). L'épreuve de la
> ressource est [`r5-dweb-di-07-examen.md`](r5-dweb-di-07-examen.md) (séance FS14, 2 h 30) ; elle
> n'évalue pas AC34.01, que ce projet court évalue. La version précédente évaluait surtout des
> **compléments hors ressource** : la PWA et le service worker (5.7.1), les onglets du motif APG et le
> nom accessible (5.7.2), le découpage du bundle (5.7.3). Ils ne sont plus notés (voir « Extensions
> facultatives » à la fin) ; l'ancienne réalisation de référence reste dans l'historique Git de ce
> fichier. Le projet porte désormais sur les séances FS1, FS2, FS4, FS7 et FS8 du plan : un client
> écrit **avec un framework** (React, Vue ou Svelte), découpé en modules, qui reçoit des annonces en
> temps réel, se reconnecte et rattrape ce qu'il a manqué, avec des tests générés **prouvés**.
>
> **Où le placer dans les 60 h :** le plan n'a pas de créneau de 2 × 4 h. Le projet court prend les
> 8 h de **FS11** (séance « au choix », à la place de l'atelier 11 ou du prolongement des ateliers 21
> et 22) ; l'épreuve individuelle a lieu en **FS14**, à la place de l'épreuve sur table (oral : voir
> « Conditions »). Si l'équipe garde les deux épreuves, AC34.01 est aussi évaluable dans la SAÉ.

| | |
|---|---|
| **Ressource** | R5.DWeb-DI.07 Architecture de développement full stack, PN 2027 (60 h dont 30 de TP). AC évalués ici : AC34.01 « Développer à l’aide d’un framework de développement côté client » ; AC34.04 « Piloter et combiner des outils IA pour le développement et le déploiement en continu » ; AC34.06 « Optimiser l'expérience utilisateur d'une application ». Au PN 2022 : R5.DWeb-DI.05, AC34.01 et AC34.04 (ce dernier avait alors un autre libellé) |
| **Thématiques de la fiche** | Exploitation de frameworks front ; développement collaboratif temps réel (websocket) ; architecture en composants et modules ; tests unitaires et documentation générés par l'IA |
| **Chapitres évalués** | 5.1.1 Rendu moderne (FS1, une décision et A3) · 5.2.4 MVC et patrons au niveau 3 (FS2 : découpage en modules, ADR) · 5.2.5 Tests et documentation générés par l'IA (FS4) · 5.2.1 WebSockets (FS7) · Atelier 12 Application collaborative (FS8 : état partagé, reconnexion et rattrapage, région `role="status"`, focus) |
| **Format** | Projet court en binôme (deux séances de 4 h et travail personnel, **IA autorisée**), puis épreuve individuelle : prédiction sur papier (15 min), modification en direct sans assistant (30 min), oral (15 min) |
| **Note** | /20, pondération du prologue : oral 6, modification en direct 4, preuves écrites 4, journal de décisions 3, résultat livré 3 |

Correspondance avec les AC : le client écrit avec un framework, son état et ses effets (critères 1 à
3, A2, modifications B) relèvent de AC34.01 ; les tests générés vus en échec et le journal des
erreurs d'assistant repérées (critère 5, A4, journal) relèvent de AC34.04 ; les états de la liaison
annoncés, le rattrapage sans doublon et l'annonce restituée sans voler le focus (critères 3 et 4,
oral) relèvent de AC34.06.

## Conditions

- **Projet : IA autorisée**, comme au S5 du livre (niveau 5, « Décider et répondre du résultat »).
  Le résultat livré ne compte que pour 3 points sur 20 : c'est ce que les modèles réussissent le
  mieux (note enseignant du prologue, [Apprendre avec l'IA](../../src/content/docs/00-prologue/04-apprendre-avec-ia.mdx)).
- **Épreuve individuelle : IA non autorisée**, chaque étudiant sur **son** projet, sur un poste de
  l'établissement (ou son portable, réseau coupé sauf `localhost`). Elle mesure ce que l'étudiant
  sait faire seul du code qu'il a livré : le prédire, le modifier, en répondre.
- **Pourquoi ce format** : un client WebSocket avec reconnexion et un composant React qui reçoit des
  données en direct sont exactement le genre de code qu'un assistant écrit correctement… sauf dans
  les cas que l'on ne teste pas (une annonce reçue pendant le rattrapage, un état modifié sur place,
  un test qui ne peut pas échouer). L'épreuve individuelle porte sur ces cas ; la réalisation de
  référence ci-dessous en contenait un, trouvé en l'éprouvant.
- **Binômes** : chaque membre passe seul l'épreuve individuelle ; la note de projet (résultat,
  preuves, journal) est commune, la note individuelle (A, modification, oral) ne l'est pas.
- **Oral en FS14** : A sur papier pour tous (15 min), puis B sur machine (30 min) ; l'enseignant
  appelle les étudiants un par un pour C. Avec plus de huit étudiants par examinateur, prévoyez un
  second examinateur ou la fin des oraux à la séance suivante, comme pour l'épreuve sur table.

## Le projet court : programme en direct d'un festival

### Énoncé distribué

> Le festival publie son programme sur trois jours. L'organisation annonce en direct les
> **changements de lieu** ; sur place, le réseau mobile va et vient. Les spectateurs doivent voir
> chaque changement à la seconde, et n'en manquer aucun après une coupure.
>
> Le serveur est fourni (`serveur.mjs`) : il sert `public/`, l'API `GET /api/programme`,
> l'historique `GET /api/annonces?depuis=<id>` et les annonces en direct sur
> `ws://…/annonces`. Taper `5 Salle Blanche` dans son terminal annonce que l'événement 5 change de
> lieu. Vous écrivez le client en TypeScript **avec un framework côté client** (React, Vue ou
> Svelte), compilé dans `public/` (Vite).
>
> **Critères d'acceptation** (chacun doit être prouvé dans `preuves.md`) :
>
> 1. Le programme est présenté par jour, avec ses états : chargement, erreur de chargement, prêt.
>    L'état des annonces est affiché en clair (connecté, reconnexion en cours).
> 2. Le code est découpé en trois modules au moins, dont les dépendances vont dans un seul sens :
>    le **transport** (WebSocket et HTTP, sans framework ni DOM), l'**état** (fonctions pures : appliquer
>    une annonce au programme) et la **vue** (composants). Un composant n'ouvre jamais le socket
>    lui-même. Le découpage est justifié dans un ADR.
> 3. Une annonce reçue met à jour l'événement concerné et est **annoncée** aux lecteurs d'écran,
>    sans déplacer le focus ; un rattrapage de plusieurs annonces est annoncé en un seul message.
> 4. Après une coupure (serveur arrêté, ou réseau coupé dans les DevTools), le client se reconnecte
>    sans assommer le serveur, **rattrape** les annonces manquées, et n'en applique aucune deux fois
>    ni dans le désordre.
> 5. Le module d'état et le transport sont testés (Vitest). Les tests peuvent être générés ; chacun
>    est rattaché à une règle écrite **avant** la génération, et vous montrez au moins deux tests
>    **vus en échec** pour la bonne raison (mutation du code, ou défaut volontaire).
> 6. Audit manuel au clavier et au lecteur d'écran, et axe ; aucune erreur dans la console au
>    chargement.
>
> **Livrables** : le dépôt (README : lancer, tester) ; `preuves.md` ; `decisions.md` : au moins
> trois décisions, chacune avec les options écartées : le **découpage en modules** (sous forme d'ADR :
> ce que le framework impose, alternatives écartées, signal qui obligerait à changer) ; la **politique
> de reconnexion et de rattrapage** (délais, ordre, dédoublonnage ; WebSocket plutôt que SSE ou
> polling) ; la **stratégie de rendu** que vous choisiriez si le programme était servi par un
> méta-framework (SSG, ISR, SSR ou CSR), et pourquoi ; `journal.md` : règles écrites avant de faire
> générer les tests, prédictions faites avant de tester, vérifications, erreurs repérées (y compris
> celles d'un assistant), limites reconnues.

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

`index.html` (point d'entrée de Vite ; le client compilé va dans `public/`)
```html
<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Programme du festival</title>
  <link rel="icon" href="data:,">
  <script type="module" src="/src/main.tsx"></script>
</head>
<body>
  <div id="racine"></div>
</body>
</html>
```

`vite.config.ts`
```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Le serveur fourni sert public/ : on y compile, sans dossier public/ de Vite.
export default defineConfig({ plugins: [react()], publicDir: false, build: { outDir: 'public', emptyOutDir: true } });
```

### Réalisation de référence (pour l'enseignant)

Écrite en React 18 et TypeScript, compilée avec Vite 5, testée avec Vitest 2 (9 tests), puis
éprouvée dans Chromium (Playwright) contre `serveur.mjs` : une annonce faite **avant** la visite
est appliquée au chargement sans être annoncée ; une annonce tapée dans le terminal met à jour la
ligne de l'événement, le journal et la région `role="status"` ; serveur arrêté, la page affiche
« Annonces interrompues : reconnexion en cours » ; une annonce faite juste après le redémarrage,
avant que le client ne revienne, est rattrapée par `GET /api/annonces?depuis=…` (aucune trame
WebSocket ne l'a portée). La console n'a d'erreurs que pendant la coupure (connexion refusée).
Dépendances : `react`, `react-dom`, `ws` ; en développement : `vite`, `@vitejs/plugin-react`,
`typescript`, `vitest`, `@types/react`, `@types/react-dom`.

Découpage : `etat.ts` (pur) ← `connexion.ts` (transport, n'importe que des types) ; `App.tsx` (vue)
importe les deux et ne fait que relier les annonces livrées au réducteur.

`src/etat.ts`
```ts
// État de l'application : fonctions pures, sans réseau ni DOM (testables sans navigateur).
export interface Evenement { id: number; jour: string; debut: string; titre: string; lieu: string }
export interface Annonce { id: number; evenement: number; lieu: string; heure: string }
export type Liaison = 'connexion' | 'connecte' | 'reconnexion';

export interface Etat {
  chargement: 'en-cours' | 'pret' | 'erreur';
  programme: Evenement[];
  vues: number[];      // identifiants des annonces déjà appliquées
  journal: string[];   // annonces affichées à l'écran, les plus récentes en dernier
  message: string;     // texte de la région role="status"
  liaison: Liaison;
}

export type Action =
  | { type: 'programme-charge'; programme: Evenement[]; historique: Annonce[] }
  | { type: 'programme-erreur' }
  | { type: 'annonces'; annonces: Annonce[] }
  | { type: 'liaison'; liaison: Liaison };

export const etatInitial: Etat = {
  chargement: 'en-cours', programme: [], vues: [], journal: [], message: '', liaison: 'connexion',
};

// Applique des annonces au programme sans le modifier sur place ; ignore celles déjà vues
// (rattrapage et socket peuvent livrer la même) et celles d'un événement inconnu.
function appliquer(etat: Etat, annonces: Annonce[]): { etat: Etat; lignes: string[] } {
  let { programme, vues } = etat;
  const lignes: string[] = [];
  for (const a of annonces) {
    if (vues.includes(a.id)) continue;
    const e = programme.find((p) => p.id === a.evenement);
    if (!e) continue;
    vues = [...vues, a.id];
    programme = programme.map((p) => (p.id === e.id ? { ...p, lieu: a.lieu } : p));
    lignes.push(`${e.titre} : nouveau lieu, ${a.lieu}.`);
  }
  return { etat: { ...etat, programme, vues }, lignes };
}

export function reduire(etat: Etat, action: Action): Etat {
  switch (action.type) {
    case 'programme-charge': {
      // L'historique remet le programme en cohérence, sans rien annoncer : ce n'est pas nouveau.
      const { etat: suivant } = appliquer({ ...etat, programme: action.programme }, action.historique);
      return { ...suivant, chargement: 'pret' };
    }
    case 'programme-erreur':
      return { ...etat, chargement: 'erreur' };
    case 'annonces': {
      const { etat: suivant, lignes } = appliquer(etat, action.annonces);
      if (lignes.length === 0) return etat;
      const message = lignes.length === 1 ? lignes[0]! : `${lignes.length} changements de lieu reçus.`;
      return { ...suivant, journal: [...etat.journal, ...lignes], message };
    }
    case 'liaison':
      return etat.liaison === action.liaison ? etat : { ...etat, liaison: action.liaison };
  }
}
```

`src/connexion.ts`
```ts
// Transport des annonces : WebSocket, reconnexion avec backoff et gigue, puis rattrapage par HTTP.
// Ne connaît ni React ni le DOM : il livre des annonces, dans l'ordre et une seule fois,
// et l'état de la liaison.
import type { Annonce, Liaison } from './etat.js';

export interface Options { base: number; max: number }

export function ecouterAnnonces(
  urlWs: string,
  urlRattrapage: string,
  depuis: number,
  surAnnonces: (annonces: Annonce[]) => void,
  surLiaison: (l: Liaison) => void,
  options: Options = { base: 500, max: 30_000 },
): { fermer: () => void } {
  let dernierId = depuis;
  let tentative = 0;
  let socket: WebSocket | null = null;
  let minuteur: ReturnType<typeof setTimeout> | undefined;
  let volontaire = false;
  let tampon: Annonce[] | null = null; // non nul pendant un rattrapage

  const livrer = (annonces: Annonce[]) => {
    const nouvelles = annonces.filter((a) => a.id > dernierId).sort((a, b) => a.id - b.id)
      .filter((a, i, t) => i === 0 || a.id !== t[i - 1]!.id);
    if (nouvelles.length === 0) return;
    dernierId = nouvelles[nouvelles.length - 1]!.id;
    surAnnonces(nouvelles);
  };

  // Pendant le rattrapage, les annonces du socket attendent : livrées avant lui, elles feraient
  // passer dernierId au-dessus des annonces manquées, qui seraient ensuite écartées.
  async function rattraper(): Promise<void> {
    tampon = [];
    let manquees: Annonce[] = [];
    try {
      const reponse = await fetch(`${urlRattrapage}?depuis=${dernierId}`, { cache: 'no-store' });
      if (reponse.ok) manquees = (await reponse.json()) as Annonce[];
    } finally {
      const enAttente = tampon;
      tampon = null;
      livrer([...manquees, ...enAttente]);
    }
  }

  function connecter(): void {
    socket = new WebSocket(urlWs);
    socket.onopen = () => {
      tentative = 0;
      surLiaison('connecte');
      // Après l'ouverture : ce qui arrive désormais passe par le socket, le reste par le rattrapage.
      void rattraper().catch(() => {});
    };
    socket.onmessage = (e) => {
      const annonce = JSON.parse(String(e.data)) as Annonce;
      if (tampon) tampon.push(annonce);
      else livrer([annonce]);
    };
    socket.onclose = () => {
      if (volontaire) return;
      surLiaison('reconnexion');
      const plafond = Math.min(options.max, options.base * 2 ** tentative);
      tentative++;
      minuteur = setTimeout(connecter, Math.random() * plafond); // « full jitter »
    };
  }

  connecter();
  return {
    fermer: () => {
      volontaire = true;
      clearTimeout(minuteur);
      socket?.close(1000);
    },
  };
}
```

`src/App.tsx`
```tsx
import { useEffect, useReducer } from 'react';
import { etatInitial, reduire, type Annonce, type Evenement } from './etat.js';
import { ecouterAnnonces } from './connexion.js';

const JOURS = ['vendredi', 'samedi', 'dimanche'];
const LIAISON = {
  connexion: 'Connexion aux annonces…',
  connecte: 'Annonces en direct.',
  reconnexion: 'Annonces interrompues : reconnexion en cours. Les changements manqués seront rattrapés.',
};

export function App() {
  const [etat, envoyer] = useReducer(reduire, etatInitial);

  useEffect(() => {
    let annule = false;
    let liaison: { fermer: () => void } | null = null;
    Promise.all([
      fetch('/api/programme').then((r) => r.json() as Promise<Evenement[]>),
      fetch('/api/annonces?depuis=0').then((r) => r.json() as Promise<Annonce[]>),
    ]).then(([programme, historique]) => {
      if (annule) return;
      envoyer({ type: 'programme-charge', programme, historique });
      const depuis = Math.max(0, ...historique.map((a) => a.id));
      liaison = ecouterAnnonces(`ws://${location.host}/annonces`, '/api/annonces', depuis,
        (annonces) => envoyer({ type: 'annonces', annonces }),
        (l) => envoyer({ type: 'liaison', liaison: l }));
    }, () => { if (!annule) envoyer({ type: 'programme-erreur' }); });
    return () => { annule = true; liaison?.fermer(); };
  }, []);

  return (
    <main>
      <h1>Programme du festival</h1>
      {etat.chargement === 'en-cours' && <p>Chargement du programme…</p>}
      {etat.chargement === 'erreur' && <p role="alert">Le programme n'a pas pu être chargé. Rechargez la page.</p>}
      {etat.chargement === 'pret' && <p>{LIAISON[etat.liaison]}</p>}
      {JOURS.map((jour) => (
        <section key={jour} aria-labelledby={`titre-${jour}`}>
          <h2 id={`titre-${jour}`}>{jour[0]!.toUpperCase() + jour.slice(1)}</h2>
          <ul>
            {etat.programme.filter((e) => e.jour === jour).map((e) => (
              <li key={e.id} id={`evenement-${e.id}`}>{e.debut} — {e.titre} — {e.lieu}</li>
            ))}
          </ul>
        </section>
      ))}
      <h2>Annonces</h2>
      <ul>{etat.journal.map((ligne, i) => <li key={i}>{ligne}</li>)}</ul>
      <p role="status">{etat.message}</p>
    </main>
  );
}
```

`src/main.tsx`
```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.js';

createRoot(document.getElementById('racine')!).render(<StrictMode><App /></StrictMode>);
```

`tests/etat.test.ts`
```ts
import { describe, expect, it } from 'vitest';
import { etatInitial, reduire, type Annonce, type Evenement } from '../src/etat.js';

const programme: Evenement[] = [
  { id: 4, jour: 'samedi', debut: '15:00', titre: 'Conférence : le son des villes', lieu: 'Auditorium' },
  { id: 5, jour: 'samedi', debut: '22:00', titre: 'Concert : Nadia K.', lieu: 'Grande scène' },
];
const annonce = (id: number, evenement: number, lieu: string): Annonce => ({ id, evenement, lieu, heure: '' });
const charge = reduire(etatInitial, { type: 'programme-charge', programme, historique: [] });

describe('reduire', () => {
  it('applique une annonce et l’annonce une fois', () => {
    const e = reduire(charge, { type: 'annonces', annonces: [annonce(10, 5, 'Salle Blanche')] });
    expect(e.programme.find((p) => p.id === 5)!.lieu).toBe('Salle Blanche');
    expect(e.message).toBe('Concert : Nadia K. : nouveau lieu, Salle Blanche.');
    expect(e.journal).toEqual(['Concert : Nadia K. : nouveau lieu, Salle Blanche.']);
  });

  it('ignore une annonce déjà appliquée (socket et rattrapage se croisent)', () => {
    const une = reduire(charge, { type: 'annonces', annonces: [annonce(10, 5, 'Salle Blanche')] });
    const deux = reduire(une, { type: 'annonces', annonces: [annonce(10, 5, 'Salle Blanche')] });
    expect(deux).toBe(une);
    expect(deux.journal).toHaveLength(1);
  });

  it('ne modifie pas le programme reçu sur place', () => {
    reduire(charge, { type: 'annonces', annonces: [annonce(10, 5, 'Salle Blanche')] });
    expect(programme[1]!.lieu).toBe('Grande scène');
    expect(charge.programme[1]!.lieu).toBe('Grande scène');
  });

  it('regroupe un rattrapage en un seul message', () => {
    const e = reduire(charge, { type: 'annonces', annonces: [annonce(10, 5, 'Salle Blanche'), annonce(11, 4, 'Grande scène')] });
    expect(e.message).toBe('2 changements de lieu reçus.');
    expect(e.journal).toHaveLength(2);
  });

  it('ignore un événement inconnu', () => {
    expect(reduire(charge, { type: 'annonces', annonces: [annonce(12, 99, 'Ailleurs')] })).toBe(charge);
  });

  it('applique l’historique au chargement sans rien annoncer', () => {
    const e = reduire(etatInitial, { type: 'programme-charge', programme, historique: [annonce(3, 4, 'Place du Marché')] });
    expect(e.programme.find((p) => p.id === 4)!.lieu).toBe('Place du Marché');
    expect(e.message).toBe('');
    expect(e.journal).toEqual([]);
    expect(e.chargement).toBe('pret');
  });
});
```

`tests/connexion.test.ts`
```ts
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ecouterAnnonces } from '../src/connexion.js';
import type { Annonce } from '../src/etat.js';

// Faux WebSocket : le test décide quand il s'ouvre, reçoit un message ou se ferme.
class FauxSocket {
  static ouverts: FauxSocket[] = [];
  onopen: (() => void) | null = null;
  onmessage: ((e: { data: string }) => void) | null = null;
  onclose: (() => void) | null = null;
  constructor(public url: string) { FauxSocket.ouverts.push(this); }
  close() { this.onclose?.(); }
}
const annonce = (id: number): Annonce => ({ id, evenement: 5, lieu: `Lieu ${id}`, heure: '' });

let rattrapage: Annonce[] = [];
let urls: string[] = [];
beforeEach(() => {
  vi.useFakeTimers();
  FauxSocket.ouverts = [];
  rattrapage = [];
  urls = [];
  vi.stubGlobal('WebSocket', FauxSocket);
  vi.stubGlobal('fetch', async (url: string) => {
    urls.push(url);
    return { ok: true, json: async () => rattrapage };
  });
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe('ecouterAnnonces', () => {
  it('rattrape à l’ouverture, dans l’ordre et sans doublon, même si le socket livre avant le rattrapage', async () => {
    const recues: number[] = [];
    ecouterAnnonces('ws://x', '/api/annonces', 7, (a) => recues.push(...a.map((x) => x.id)), () => {});
    const s = FauxSocket.ouverts[0]!;
    rattrapage = [annonce(8), annonce(9)];
    s.onopen!();
    s.onmessage!({ data: JSON.stringify(annonce(9)) }); // arrive aussi par le socket
    await vi.runAllTimersAsync();
    expect(urls).toEqual(['/api/annonces?depuis=7']);
    expect(recues).toEqual([8, 9]);
  });

  it('se reconnecte après une coupure, dans le plafond du backoff, puis rattrape', async () => {
    const liaisons: string[] = [];
    vi.spyOn(Math, 'random').mockReturnValue(0.999);
    ecouterAnnonces('ws://x', '/api/annonces', 0, () => {}, (l) => liaisons.push(l), { base: 500, max: 30_000 });
    FauxSocket.ouverts[0]!.onopen!();
    FauxSocket.ouverts[0]!.onclose!();
    expect(liaisons).toEqual(['connecte', 'reconnexion']);
    await vi.advanceTimersByTimeAsync(498);
    expect(FauxSocket.ouverts).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(2);
    expect(FauxSocket.ouverts).toHaveLength(2);
    FauxSocket.ouverts[1]!.onclose!();                 // deuxième échec : plafond 1 000 ms
    await vi.advanceTimersByTimeAsync(998);
    expect(FauxSocket.ouverts).toHaveLength(2);
    await vi.advanceTimersByTimeAsync(2);
    expect(FauxSocket.ouverts).toHaveLength(3);
  });

  it('ne se reconnecte pas après une fermeture volontaire', async () => {
    const { fermer } = ecouterAnnonces('ws://x', '/api/annonces', 0, () => {}, () => {});
    fermer();
    await vi.advanceTimersByTimeAsync(60_000);
    expect(FauxSocket.ouverts).toHaveLength(1);
  });
});
```

Les deux tests marqués « socket et rattrapage se croisent » et « même si le socket livre avant le
rattrapage » ont été vus en échec : le premier en retirant la ligne `if (vues.includes(a.id))
continue;`, le second en livrant les messages du socket sans les mettre en attente.

**Deux défauts rencontrés en éprouvant cette réalisation**, à garder pour l'oral :

- La première version du transport (celle de l'ancien sujet) écartait toute annonce d'identifiant
  inférieur ou égal au dernier reçu, et lançait le rattrapage à l'ouverture sans retenir les
  messages du socket. Si une annonce arrive par le socket **avant** la réponse du rattrapage, le
  dernier identifiant la dépasse, et les annonces manquées pendant la coupure, plus anciennes, sont
  écartées en silence. Le test du transport le montre ; la correction met les messages du socket en
  attente pendant le rattrapage, puis livre l'ensemble trié et sans doublon (question A1).
- Dans une première version du serveur, l'identifiant d'annonce était un compteur en mémoire :
  après un redémarrage, il repartait à 1, et le client, qui avait déjà vu l'annonce 1, **ignorait**
  la nouvelle. Le rattrapage suppose des identifiants qui survivent au redémarrage
  (`serveur.mjs` utilise désormais l'horloge).

Limites reconnues, à attendre dans le journal : le serveur fourni oublie les annonces quand il
redémarre (le rattrapage ne couvre que les coupures du client) ; deux annonces identiques à la suite
ne sont pas relues par tous les lecteurs d'écran, la région ne changeant pas de texte ; hors ligne,
rien n'est conservé (c'est l'extension facultative PWA).

Ce qu'une réalisation correcte doit contenir (grille du résultat livré) : état modifié sans
mutation sur place (sinon le framework ne rend pas, question A2) ; transport sans dépendance au
framework ; région `role="status"` présente dès le premier rendu ; backoff plafonné **avec gigue**,
remis à zéro à la connexion, pas de reconnexion après fermeture volontaire ; rattrapage par
identifiant, dans l'ordre et sans doublon ; effet nettoyé au démontage (fermeture volontaire du
socket).

## Épreuve individuelle

### A. Prédire (papier, 15 min, /2 inclus dans « oral »)

**A1.** Le transport ci-dessous a vu l'annonce 100. Le téléphone passe dans un tunnel ; pendant la
coupure, l'annonce 150 est faite. Au retour du réseau, le socket s'ouvre et le rattrapage part ;
**avant** sa réponse, l'annonce 160 arrive par le socket. Qu'affiche l'application, et que faut-il
changer ?

```ts
const recevoir = (a: Annonce) => { if (a.id <= dernierId) return; dernierId = a.id; surAnnonce(a); };
socket.onopen = () => { void fetch(`/api/annonces?depuis=${dernierId}`)
  .then((r) => r.json()).then((liste: Annonce[]) => liste.forEach(recevoir)); };
socket.onmessage = (e) => recevoir(JSON.parse(e.data));
```

**A2.** Ce composant React reçoit l'annonce « 5 : Salle Blanche », puis « 2 : Auditorium ».
Qu'affiche l'écran après chacune ? Puis l'état de la liaison passe à « reconnexion » : et alors ?

```tsx
const [programme, setProgramme] = useState(initial);
function surAnnonce(a: Annonce) {
  const e = programme.find((p) => p.id === a.evenement);
  if (e) e.lieu = a.lieu;
  setProgramme(programme);
}
```

**A3.** Pour chaque page, quelle stratégie de rendu (SSG, ISR, SSR, CSR), et pourquoi : la page
d'un artiste (modifiée deux fois par an) ; le programme (modifié chaque jour du festival) ; « mon
planning » (propre à chaque personne connectée).

**A4.** Un assistant a généré ce test pour `reduire` ; il passe. Donnez une erreur dans `reduire`
qu'il ne détecterait pas, et réécrivez ses assertions.

```ts
it('applique une annonce', () => {
  const e = reduire(charge, { type: 'annonces', annonces: [annonce(10, 5, 'Salle Blanche')] });
  expect(e.programme).toBeDefined();
  expect(e.journal.length).toBeGreaterThan(0);
});
```

**Réponses attendues.** A1 : 160 est appliquée, `dernierId` passe à 160, puis le rattrapage
renvoie 150 et 160 : **les deux sont écartées**, 150 est perdue sans message. Mettre en attente les
messages du socket pendant le rattrapage et livrer l'ensemble trié par identifiant, sans doublon (ou
dédoublonner par ensemble d'identifiants **et** appliquer dans l'ordre) ; 5.2.1 « Les connexions
tombent », atelier 12 séance 3 (rattrapage). A2 (vérifié dans Chromium avec React 18) : rien ne
change après la première ni après la seconde annonce : `setProgramme` reçoit le même tableau, React
compare les références et ne rend pas ; au changement de liaison, le composant est rendu et les
**deux** changements apparaissent d'un coup. Corriger en produisant un nouveau tableau
(`programme.map(...)` avec un nouvel objet pour l'événement) ou par un réducteur pur. A3 : SSG ;
ISR (ou SSG reconstruit à chaque modification, ou SSR avec cache) ; CSR ou SSR authentifié, jamais
mis en cache partagé ; 5.1.1 « Quand utiliser quoi ? ». A4 : assertions faibles ; il passe si
`reduire` oublie de changer le lieu (`{ ...p }` au lieu de `{ ...p, lieu: a.lieu }`), ou change le
lieu d'un autre événement ; attendre `'Salle Blanche'` pour l'événement 5 et le lieu inchangé des
autres, valeurs tirées de l'énoncé et non du code ; 5.2.5 « Un test qui n'a jamais échoué ne prouve
rien ». Barème : 0,5 par question.

### B. Modification en direct (30 min, sans assistant, /4)

L'enseignant choisit **une** modification dans la liste, différente pour les deux membres d'un
binôme. L'étudiant **prédit** d'abord à voix haute ce qu'il va changer et comment il le prouvera,
puis code, puis prouve.

| Modification demandée | Éléments attendus |
|---|---|
| Arrêter de se reconnecter après 6 échecs et afficher « Connexion impossible », avec un bouton « Réessayer » ; réessayer aussi à l'événement `online` | Compteur dans le transport, nouvel état de liaison, message lisible et restitué, remise à zéro (5.2.1, exercice « Ajouter de l'aléa et une limite ») |
| Ajouter un filtre « Concerts seulement » qui garde le focus sur la case et annonce le nombre d'événements affichés | État dérivé (pas de copie filtrée du programme dans l'état), focus conservé, message dans la région existante |
| Afficher sous un événement modifié l'ancien lieu et le nouveau, l'ancien étant restitué comme « ancien lieu : … » et pas seulement barré | Le réducteur garde l'ancien lieu, sans mutation ; texte restitué au lecteur d'écran, pas seulement un style ; test du réducteur |
| Mettre en évidence pendant 30 s la ligne modifiée par une annonce, sans compter sur la couleur seule | Horloge injectable ou minuteur nettoyé au démontage ; mention textuelle ; focus jamais déplacé |
| L'enseignant introduit une erreur dans `etat.ts` (une ligne) : écrire, sans assistant, le test qui la détecte | Valeur attendue tirée de l'énoncé, test vu en échec sur le code modifié, puis vert sur le code d'origine (5.2.5) |
| Faire porter le dédoublonnage par le module d'état seulement, et prouver que l'ordre reste juste | Ensemble d'identifiants vus dans l'état, tri à la livraison, test « rattrapage et socket se croisent » conservé ; ADR mis à jour (5.2.4) |

Barème : prédiction juste et plan de preuve (1) ; modification fonctionnelle (2) ; preuve
montrée (1). Une modification non terminée mais juste dans son principe, avec une prédiction
exacte de ce qui reste à faire, vaut 2.

### C. Oral (15 min, /6 en comptant A)

Sur le projet, sans assistant : quatre questions parmi celles-ci, puis une contrainte qui change.

- « Montrez-moi les messages du WebSocket dans l'onglet Réseau. Arrêtez le serveur : que montre la
  page, et qu'entend un lecteur d'écran ? »
- « Pourquoi le composant n'ouvre-t-il pas le socket lui-même ? Montrez la frontière entre vos
  modules, et ce qui vous assure qu'elle est respectée. »
- « Votre reconnexion : pourquoi de la gigue ? Que se passe-t-il pour le serveur si mille
  téléphones perdent le réseau en même temps ? »
- « Une annonce peut-elle être affichée deux fois ? Être perdue ? Montrez-moi les lignes qui
  l'empêchent. »
- « Montrez un test que vous avez vu échouer. Pourquoi échouait-il ? Que ne couvre-t-il pas ? »
- « Pourquoi `role="status"` (poli) et pas `role="alert"` ? Pourquoi la région existe-t-elle dès le
  premier rendu ? »
- « Dans votre journal, une erreur qu'un assistant a faite et que vous avez repérée : comment ? »
- **Contrainte qui change** : « Le festival passe à 40 000 spectateurs connectés en même temps. »
  (Un serveur WebSocket n'y suffit plus : plusieurs instances, diffusion par un intermédiaire de
  messages, SSE comme alternative, 5.2.1 « Sécurité et passage à l'échelle ».) Ou : « Les
  organisateurs publieront les annonces depuis une page web. » (Qui a le droit d'annoncer :
  authentification au *handshake* par cookie de session avec vérification de `Origin`, ou jeton dans
  le premier message ; validation de chaque message ; second facteur pour les comptes
  d'organisateurs ; 5.2.1 et 5.2.6.) Ou : « Le programme doit être bien référencé et s'afficher
  avant le JavaScript. » (Rendu au build ou ISR, puis hydratation, et les annonces branchées après ;
  5.1.1.)

Barème C : 2 pour A, 1 par question (4), avec la contrainte qui change comptée comme une question.

## Barème complet (/20)

| Composante | Points | Collectif ou individuel | Attendu |
|---|---|---|---|
| Oral (A et C) | 6 | Individuel | Prédictions justes, réponses dans ses mots, raisonnement sur la contrainte qui change |
| Modification en direct (B) | 4 | Individuel | Voir le tableau |
| Preuves écrites (`preuves.md`) | 4 | Binôme | Un test ou une mesure par critère d'acceptation, avec ce qu'il couvre et ce qu'il ne couvre pas ; deux tests vus en échec ; audit manuel décrit |
| Journal de décisions | 3 | Binôme | Règles écrites avant génération, prédictions avant essai, vérifications, erreurs repérées, `decisions.md` avec options écartées |
| Résultat livré | 3 | Binôme | Les six critères d'acceptation, code lisible |

## Règles de plafonnement

1. **Application non utilisable au clavier**, ou annonces non restituées au lecteur d'écran : note
   plafonnée à 10/20, comme au barème du projet intégrateur (5.4.1).
2. **Code non expliqué** : si l'étudiant ne sait expliquer ni son module d'état ni sa reconnexion,
   la part « résultat livré » vaut 0 **pour lui** et sa note est plafonnée à 10/20.
3. **Preuves sans exécution** (captures absentes, résultats recopiés d'un assistant, tests jamais
   vus en échec) : preuves à 0.
4. **Console avec erreurs rouges** au chargement : malus de 1 point.

## Variantes

- **Domaine** : horaires d'une ligne de bus avec perturbations en direct ; carte d'un restaurant
  universitaire avec ruptures de plats ; programme d'une journée portes ouvertes avec changements de
  salles. Gardez : un état partagé reçu en direct, un rattrapage après coupure, une annonce restituée.
- **Framework** : Vue (`ref` et `computed`, la question A2 devient « pourquoi Vue rend-il, lui,
  après une mutation sur place, et que devient le réducteur ? ») ou Svelte ; vérifiez la réponse
  attendue de A2 dans le framework choisi avant de distribuer.
- **Temps réel** : remplacez WebSocket par SSE (`EventSource`, `Last-Event-ID` : le rattrapage est
  alors fourni par le protocole), et demandez à l'oral de comparer.
- **A1 à A4** : changez les identifiants de A1, le composant de A2 (un `useEffect` sans tableau de
  dépendances qui ouvre un socket à chaque rendu), les pages de A3, les assertions de A4. Rejouez
  chaque réponse avant de distribuer.

## Extensions facultatives (compléments, hors barème)

Ces sujets sont des **compléments** (5.7), hors de la fiche de R5.DWeb-DI.07 : ils ne comptent pas
dans les 20 points. Un binôme en avance peut les traiter, et la SAÉ 5.DWeb-DI.01 peut les reprendre
avec sa propre grille.

- **Consultation hors ligne** (5.7.1 PWA, atelier 13) : service worker, réseau d'abord avec secours
  daté pour `/api/programme`, réseau seulement pour `/api/annonces`, mise à jour d'une version déjà
  installée.
- **Onglets par jour** (5.7.2, motif « Tabs » de l'APG) : une tabulation pour entrer, flèches,
  `Début` et `Fin`, *roving tabindex*.
- **Budget de JavaScript** (5.7.3) : mesure du bundle, `import()` d'une partie lourde, compromis au
  clic.
