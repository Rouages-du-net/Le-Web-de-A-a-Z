# Le Web de A à Z

**Parcours interactif du développement web — BUT MMI, parcours DWeb-DI**

Un livre-site couvrant les 6 semestres du développement web en BUT Métiers du Multimédia et de l'Internet : du premier `<h1>` au déploiement en production. Aligné avec le programme national (PN 2022) du parcours DWeb-DI, à double lecture étudiant/enseignant, avec une intégration progressive et raisonnée des LLM.

## Chiffres clés

- **169 pages** de contenu (~72 000 lignes MDX)
- 🎮 **177 playgrounds** interactifs (HTML/CSS/JS, TypeScript, React, Vue, Svelte) (code modifiable et exécuté dans le navigateur, sans service tiers)
- 🧩 **280 quiz prédictifs**
- 🤖 **105 activités LLM** (cinq niveaux de supervision ; gestes : prédire, prouver, spécifier, expliquer)
- 📖 **30 principes craft** (P01–P30) issus de 8 livres de référence
- 👨‍🏫 **Notes enseignant** sur chaque chapitre (timing, erreurs fréquentes, barèmes)
- 🧮 **Algorithmique renforcée** (S1 : conditions, boucles, algorithmes pas à pas ; S2 : recherche, tri, récursivité ; S3 : structures de données, complexité) et un bloc **patterns de conception** (S3)
- 🔷 **JavaScript au S1, TypeScript dès le S2** : à partir du S2, tout le code (DOM, fetch, React en TSX, back-end) est en TypeScript
- 📎 **9 annexes** : glossaire (197 termes), cheatsheets CSS/JS/Git, boîte à outils du développeur, mapping AC ↔ chapitres, legacy vs moderne, bibliothèque du développeur, spirales du livre

## Stack technique

| Outil | Rôle |
|---|---|
| [Astro 7](https://astro.build) + [Starlight](https://starlight.astro.build) | Générateur de site (SSG) et thème documentation |
| React 19 | Composants interactifs (playgrounds, quiz) |
| [CodeMirror 6](https://codemirror.net/) | Éditeur des playgrounds (aperçu dans une iframe isolée, `src/components/interactive/playground/`) |
| [sucrase](https://github.com/alangpierce/sucrase) + [esm.sh](https://esm.sh) | Playgrounds React : TSX/JSX compilé dans le navigateur, React chargé depuis esm.sh |
| `@vue/compiler-sfc` et `svelte/compiler` (esm.sh) | Playgrounds Vue et Svelte : composants compilés dans l'aperçu, compilateur téléchargé à la demande |
| Tailwind 4 (via `@tailwindcss/vite`) | Utilitaires CSS |

## Démarrage

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # build de production dans dist/
npm run preview    # prévisualiser le build
npm run check      # types et diagnostics Astro
npm run pdf          # aide-mémoire en PDF dans dist/telechargements/ (après le build)
npm run zip          # projets de départ et corrigés en .zip dans dist/telechargements/projets/ (après le build)
npm run check:projets  # installe et teste chaque projet de projets/, vérifie qu'il suit les pages
npm run check:links  # liens internes du build (après npm run build)
npm run check:playgrounds  # exécute les playgrounds dans Chromium (après le build)
npm run check:a11y   # audit axe WCAG 2.2 A/AA, thèmes clair et sombre (après le build)
npx @lhci/cli@0.16.1 autorun  # budgets Lighthouse (après le build ; CHROME_PATH si Chrome est ailleurs)
```

Le workflow `.github/workflows/tests.yml` lance ces vérifications sur chaque pull request.

## Projets de départ et corrigés

Les projets qu'une page fait construire sur plusieurs séances vivent dans `projets/`, avec un état
de départ et, sauf exception, un corrigé. Ils sont téléchargeables depuis les pages en `.zip`
(`/telechargements/projets/<nom>-depart.zip` et `<nom>-corrige.zip`) et testés en CI.

| Projet | Pages | Départ | Corrigé |
|---|---|---|---|
| `asso-mmi` | 2.1.1 CSS Grid à 2.1.4 Variables CSS | HTML fourni, `style.css` vide | CSS complet (étape 2, thème sombre), `rapport.md` |
| `carnet-projets-api` | 2.6.1 Un premier serveur, 2.6.2 Modéliser et stocker | section « Installer et lancer » | Express 5 + better-sqlite3, MVC, exercice `POST /api/projets`, tests |
| `visite-xr` | 5.1.6 TP réalité virtuelle | séance 1 : Vite, TypeScript, Three.js, HTTPS local | aucun (projet d'équipe) |
| `tableau-collaboratif` | Atelier 12 (R5.05) : application collaborative | serveur `ws` fourni, protocole, `src/main.ts` à écrire | client complet (état optimiste, reconnexion, conflits), tests unitaires et d'intégration |
| `compte-citoyen-oidc` | Atelier 22 (R5.06) : OAuth 2 et OpenID Connect | fournisseur d'identité local complet, application et API à compléter, 3 tests | flux code + PKCE, session côté serveur, API protégée par JWT, 9 tests de bout en bout |

```
projets/<nom>/
├── projet.json   # titre, dossier, pages, commandes (installation, tests, lancement), extraits
├── depart/       # ce que l'étudiant télécharge pour commencer
├── corrige/      # l'état final décrit par les pages (facultatif)
└── verifier.mjs  # facultatif : vérification dans Chromium (projets sans npm)
```

- **Fidélité au livre** : chaque entrée `extraits` de `projet.json` relie un fichier à un bloc de code
  d'une page (`langage` + texte `contient`). `check:projets` échoue si le fichier ne correspond plus au
  bloc (`mode: "egal"`), ou si les lignes du bloc n'y apparaissent plus dans l'ordre (`mode: "lignes"`,
  pour un fichier qui ajoute la suite d'un exercice ; `ignorer` liste les lignes volontairement
  modifiées, avec une `raison`). **Modifier un bloc de code d'une page implique de modifier le projet.**
- **Tests** : `npm run check:projets [-- nom]` copie chaque état comme il sera archivé (sans
  `node_modules`, `dist`, base SQLite locale), lance `npm ci` puis les commandes `tests` de
  `projet.json`, et le script `navigateur` s'il existe (`PW_CHROMIUM` pour un Chromium déjà installé).
  Le corrigé du carnet lance le serveur sur le port 3000 : arrêtez un éventuel `npm run dev`.
- **Dépendances** : versions exactes (`npm install --save-exact`), publiées depuis au moins deux
  semaines, et `package-lock.json` commité (registre public npmjs.org).
- **Archives** : `scripts/zip-projets.mjs` écrit le format ZIP avec le zlib de Node (aucune
  dépendance, aucun outil système) ; le contenu est placé dans un dossier `<dossier>/` (départ) ou
  `<dossier>-corrige/`, avec une date fixe : une archive ne change que si ses fichiers changent, et
  l'envoi FTP ne la renvoie pas à chaque déploiement.
- **Dans une page** : `<ProjetTelechargeable projet="carnet-projets-api" />`
  (`src/components/layout/ProjetTelechargeable.astro`, `corrige={false}` pour le départ seul) affiche les
  liens et les commandes de `projet.json`. `check:links` vérifie les liens après `npm run zip`.

## Déploiement (cPanel o2switch)

Le site est 100 % statique : `npm run build` produit `dist/` (`.htaccess` inclus), servi à la racine du
sous-domaine `web-a-z.rouages.net`. Le workflow `.github/workflows/deploy.yml` (« Déployer sur cPanel »)
le publie **automatiquement par FTPS à chaque push sur `main`** (ou à la main depuis l'onglet Actions) :
vérification des types → compilation → PDF et projets en .zip → vérification des liens → envoi. Si une étape échoue, rien n'est envoyé
et le site en ligne reste dans son état précédent. Seuls les fichiers modifiés sont renvoyés
(état conservé sur le serveur dans `.ftp-deploy-sync-state.json`).

| Réglage GitHub (Settings → Secrets and variables → Actions) | Type | Rôle |
|---|---|---|
| `FTP_SERVER`, `FTP_USERNAME`, `FTP_PASSWORD` | secret | compte FTP cPanel limité au dossier du sous-domaine |
| `FTP_SERVER_DIR` | secret (facultatif) | dossier distant (défaut : racine du compte FTP) |
| `PUBLIC_UMAMI_SRC` | variable | adresse du script de l'instance Umami |
| `PUBLIC_UMAMI_WEBSITE_ID` | variable | identifiant du site dans Umami |

L'URL publique est `https://web-a-z.rouages.net` par défaut (`SITE_URL` pour la changer au build).

### Statistiques Umami

Le script Umami n'est ajouté que si `PUBLIC_UMAMI_SRC` **et** `PUBLIC_UMAMI_WEBSITE_ID` sont définis au build,
et il ne compte que le domaine du site (pas `localhost`). En local :

```bash
PUBLIC_UMAMI_SRC=https://stats.exemple.fr/script.js PUBLIC_UMAMI_WEBSITE_ID=xxxx npm run build
```

Événements envoyés : `playground-reset`, `playground-console`, `playground-fullscreen`,
`playground-codesandbox`, `quiz-answer` (propriétés `result` = correct/incorrect et `question`),
`page-read` et `teacher-mode-toggle`.

## Mode enseignant et progression

- **Notes enseignant** (`<TeacherNote>`) : masquées par défaut. Le bouton « 👨‍🏫 Notes enseignant » de l'en-tête
  les affiche (choix mémorisé dans le navigateur). Un lien avec `?enseignant=1` les active directement,
  `?enseignant=0` les désactive. Ce n'est **pas** une protection : le contenu reste dans le HTML et le dépôt est public.
- **Contenu d'examen** (sujets, réponses attendues, barèmes d'épreuve) : jamais dans une `<TeacherNote>`, qui est
  publiée. Il va dans `docs/enseignant/` (dans le dépôt, non publié sur le site) ; la note y renvoie.
- **Progression** (`/progression/`) : case « J'ai terminé ce chapitre » en bas de chaque chapitre, coches dans la
  barre latérale, réponses aux quiz retenues (bouton « Réessayer »). Tout est stocké en `localStorage`
  (`src/lib/progress.ts`), rien n'est envoyé à un serveur. Une réponse est identifiée par la page et le rang du
  quiz dans la page (numéroté au build par `src/lib/quiz-index.mjs`), pas par le texte de la question :
  on peut reformuler une question sans effacer les réponses. Insérer un quiz avant un autre décale les rangs ;
  pour figer un quiz, donnez-lui un `id` explicite (unique dans la page, non numérique, ex.
  `<PredictionQuiz id="union-statut" …>`), prioritaire sur le rang. Les réponses de l'ancien format (empreinte
  de la question, clé `web-a-z:progress:v1`) sont migrées automatiquement vers la clé `v2` à l'ouverture de la page.
- **Révision espacée** (section « À revoir » de `/progression/`) : le livre est en spirale (annexe
  « Les spirales du livre », `annexes/spirales.mdx`), et la page propose chaque semaine 5 à 10 quiz déjà
  tentés : ratés d'abord (les plus anciens en tête), puis réussis arrivés à échéance, complétés au besoin
  par des réussis non revus depuis 7 jours ; au moins deux viennent d'un semestre antérieur au plus récent
  des quiz tentés, et deux au plus par page. Boîtes de Leitner simplifiées : boîte 0 = à revoir tout de
  suite, puis 7, 14, 30, 60 et 120 jours (`REVIEW_INTERVALS_DAYS`). Juste à échéance : boîte suivante ;
  juste avant l'échéance (« Réessayer » immédiat) : boîte inchangée ; faux : boîte 0. La sélection est
  figée pour la semaine ISO (champ `review`) et refaite le lundi suivant, ou à la demande quand tout est fait.
  - **Rejouer** : chaque quiz rendu porte une ancre stable dérivée de son identifiant (`#quiz-<rang>` ou
    `#quiz-<id>`) ; le lien « À revoir » ouvre la page sur cette ancre, et le quiz s'affiche sans l'ancienne
    réponse. « Réessayer » n'efface plus la réponse : la suivante est enregistrée comme une nouvelle tentative.
  - **Catalogue** : `ProgressDashboard.astro` construit au build la liste identifiant → page, ancre, titre de
    la page, texte de la question et semestre (`extractQuizzes` de `src/lib/quiz-index.mjs`, même découpage
    que la numérotation ; seule une prop `question="…"` littérale est lue).
  - **Stockage** : toujours la clé `v2`, avec des champs facultatifs ajoutés. Chaque réponse garde `correct`,
    `choice` et `at` (désormais : dernière tentative), plus `history` (20 dernières tentatives
    `{ at, correct, choice }`) et `box`. Une réponse enregistrée avant cet ajout est complétée à la lecture
    (`history` = cette réponse, `box` = 1 si juste, 0 sinon) puis réécrite ; une version plus ancienne du
    site relit sans erreur les champs qu'elle connaît.

Ces fonctions passent par des surcharges de composants Starlight dans `src/components/overrides/`.

## Playgrounds

- **HTML/CSS/JS** (`template="static"`) : `index.html` est assemblé avec `styles.css` et `script.js`
  puis affiché dans une iframe `sandbox` (origine opaque : le code ne peut pas accéder au livre ni à la
  progression). Aucun service externe. `localStorage` y est simulé en mémoire.
- **TypeScript** : `<script src="script.ts">` est accepté dans un playground HTML. Les types sont retirés
  avant exécution, **sans vérification de types** (comme Vite/esbuild). Convention du livre : `script.js` au S1,
  `script.ts` à partir du groupe TypeScript du S2 (2.2) ; le CSS avancé (2.1), qui le précède, reste en `script.js`.
- **React** (`template="react"`) : un fichier `App.js`, `App.jsx` ou `App.tsx` avec `export default`. Le JSX est compilé par sucrase
  dans la page ; seul React est téléchargé depuis esm.sh (version fixée dans `playground/preview.ts`).
  Le livre n'utilise que `App.tsx` (React uniquement en TSX).
- **Vue** (`template="vue"`) : `App.vue` (composant monopage, `<script setup lang="ts">` accepté), avec
  d'autres `.vue`, `.ts`/`.js` et `styles.css` importables par chemin relatif (`./Header.vue`, `./theme`).
  **Svelte** (`template="svelte"`) : `App.svelte` (Svelte 5, runes), avec d'autres `.svelte`, des modules
  `.svelte.ts` (runes hors composant), `.ts`/`.js` et `styles.css`.
  La compilation a lieu **dans l'iframe** (`playground/sfc-runtime.js`, jamais dans la page du livre) avec
  le compilateur officiel (`@vue/compiler-sfc`, `svelte/compiler`) ; les versions sont figées dans
  `playground/preview.ts` (importmap vers esm.sh). Le compilateur n'est téléchargé que pour ces playgrounds :
  le premier aperçu prend une à deux secondes de plus, puis le cache du navigateur prend le relais.
  - TypeScript : types retirés sans vérification (sucrase pour Vue et les `.ts`, Svelte 5 pour
    `<script lang="ts">`, qui n'accepte que les annotations : pas d'`enum` ni de `namespace` dans un `.svelte`).
  - `<style scoped>` (Vue) et le CSS de composant (Svelte) fonctionnent ; pas de préprocesseur (`lang="scss"`)
    ni de `<style module>`.
  - Erreurs de compilation dans la console du playground et dans l'aperçu (fichier, ligne, extrait) ;
    avertissements du compilateur (accessibilité en Svelte, par exemple) en jaune. Les numéros de ligne
    d'une erreur **d'exécution** désignent le code compilé (`App.vue.js`), pas le fichier source.
  - Le runtime est en mode développement (avertissements de Vue et de Svelte dans la console).
- La console capture `console.*` et les erreurs (avec fichier et ligne).
- « Ouvrir dans CodeSandbox » envoie une copie à codesandbox.io uniquement si l'étudiant clique.
  Pour Vue et Svelte, la copie est une page statique (modèle `static`) : vos fichiers tels quels, plus
  `index.html` et `loader.js` (le même compilateur que l'aperçu) ; modifier un fichier puis recharger
  l'aperçu suffit, sans installation.

## Écrire un exemple interactif

Le code des playgrounds, quiz, BugHunt et AICodeReview vit dans `src/code/`, avec un module par page
(même chemin que la page MDX). **Ne pas écrire de code multiligne directement dans un attribut MDX** :
MDX retire jusqu'à 2 espaces d'indentation par ligne dans les expressions JSX, ce qui casse l'indentation affichée.

```ts
// src/code/02-integration-maitrisee/01-css-avance/01-grid.ts
export const playground1: Record<string, string> = {
  '/index.html': `<div class="grille">
  <p>indentation conservée</p>
</div>`,
  '/styles.css': `.grille { display: grid; }`,
};
```

```mdx
import * as code from '@/code/02-integration-maitrisee/01-css-avance/01-grid';

<CodePlayground client:load title="Grid" template="static" files={code.playground1} />
```

Pour Vue ou Svelte, même principe, avec `template="vue"` (fichier d'entrée `/App.vue`) ou
`template="svelte"` (`/App.svelte`). Les autres fichiers deviennent des onglets :

```ts
export const playgroundVue: Record<string, string> = {
  '/App.vue': `<script setup lang="ts">
import { ref } from 'vue';
const compteur = ref<number>(0);
</script>

<template>
  <button type="button" @click="compteur++">Compteur : {{ compteur }}</button>
</template>`,
};
```

```mdx
<CodePlayground client:load title="Compteur Vue" template="vue" files={code.playgroundVue} />
```

Pensez à échapper `` ` `` et `${` dans ces chaînes (fréquent en Svelte : `` {`texte ${x}`} ``).
Garder un lien vers le REPL officiel (Vue SFC Playground, playground Svelte) reste utile pour montrer
le code compilé ou partager un exemple.

## Structure

```
src/
├── content/docs/
│   ├── 00-prologue/              # Philosophie, carte du parcours, contrat IA
│   ├── 01-fondations/            # S1 — Web, Git, HTML (tableaux, médias), CSS, JS premiers pas (21 pages)
│   │   └── 04-javascript-premiers-pas/  # variables, conditions, boucles, fonctions, algorithmes, DOM, événements
│   ├── 02-integration-maitrisee/ # S2 — en TypeScript, serveur et données (22 pages)
│   │   ├── 01-css-avance/
│   │   ├── 02-typescript/
│   │   ├── 03-js-evenementiel/   # code en TypeScript
│   │   ├── 04-algorithmique/
│   │   ├── 05-outils-workflow/   # Git, collaboratif, accessibilité
│   │   └── 06-cote-serveur/      # R2.13 : serveur Express, MVC, SQLite
│   ├── 03-front-moderne/         # S3 — React en TSX, données, hébergement (24 pages)
│   │   ├── 01-penser-en-composants/
│   │   ├── 02-du-vanilla-aux-frameworks/
│   │   ├── 03-serveur-et-donnees/
│   │   ├── 04-structures-et-complexite/
│   │   ├── 05-patterns-de-conception/
│   │   ├── 06-visualiser-des-donnees/
│   │   └── 07-heberger-un-service/
│   ├── 04-specialisation/        # S4 — Tests, sécurité, serveur et déploiement, dispositifs interactifs, stage (16 pages)
│   ├── 05-autonomie-professionnelle/ # S5 — SSR, PWA, WebXR et TP de réalité virtuelle, hébergement et cybersécurité, DevOps, projet (20 pages)
│   └── annexes/                  # Glossaire, cheatsheets, boîte à outils, mapping AC (8 pages)
├── code/                         # Code des exemples interactifs (un module .ts par page)
├── components/
│   ├── pedagogy/                 # TeacherNote, KeyConcept, CraftPrinciple... (Astro)
│   ├── interactive/              # CodePlayground, PredictionQuiz, BugHunt... (React)
│   └── layout/
└── assets/
docs/
├── integration-craft-principles.md   # Plan des 30 principes P01-P30
├── plan-revision-ia.md           # Révision du positionnement IA (inventaire des activités)
├── bibliotheque-developpeur.md       # Avis critiques sur les 8 livres sources
└── RAPPORT-REVUE.md                  # Rapport de la revue qualité complète
```

## Principes éditoriaux

1. **Un concept à la fois** — charge cognitive maîtrisée, théorie et pratique alternées
2. **Le pourquoi avant le comment** — le modèle `event → state → render` appris en vanilla (TypeScript) avant les frameworks
3. **Tronc + branches** — concepts framework-agnostic, exemples React/Vue/Svelte côte à côte
4. **LLM structurés, pas interdits** — 5 niveaux d'usage alignés sur la montée en compétence
5. **Les règles sont un début** — P30 clôt le livre sur le jugement, pas l'obéissance

> **Principe fondateur** : ne commitez jamais du code que vous ne comprenez pas — qu'il soit écrit par vous, par un collègue, ou par une IA.

## Feuille de route

### Fait

- [x] Contenu de l'examen sur machine du S2 retiré des pages, déplacé dans `docs/enseignant/r2-12-examen.md` (non publié)
- [x] Compilation, vérifications et déploiement automatique sur o2switch (https://web-a-z.rouages.net)
- [x] Tests automatiques des playgrounds (exécution et mise en page) et audit d'accessibilité en CI
- [x] R2.13 complet au S2 : groupe 2.6 « Côté serveur : modèles et données » (serveur Express, validation, MVC,
  modélisation, SQL, better-sqlite3)
- [x] S1 : tableaux de données (1.2.4) et images, audio, vidéo (1.2.5), demandés par R1.11
- [x] AC34.03 : WebXR et moteurs (5.1.5) et TP de réalité virtuelle de 20 h (5.1.6, R5.DWeb-DI.07)
- [x] Playgrounds Vue et Svelte (compilés dans l'aperçu)
- [x] Quiz : identifiant stable (rang dans la page ou prop `id`), réponses existantes migrées
- [x] Lighthouse CI sur 5 pages représentatives (`lighthouserc.json`) : performance ≥ 0,8, accessibilité ≥ 0,95,
  bonnes pratiques et SEO ≥ 0,9 (mesuré le 03/12/2026 : 0,95 à 1 partout)
- [x] Mapping AC aligné sur le PN 2022 ; TypeScript et algorithmique rattachés à R2.13
- [x] Codes et intitulés des SAÉ, ressources et AC vérifiés sur le texte officiel (annexe 19, PN 2022)
- [x] Relecture par agents de tout le livre (S1 à S5, prologue, annexes)
- [x] OWASP Top 10:2025 (S4, S5, glossaire), avec A03 chaîne d'approvisionnement et A10 conditions exceptionnelles
- [x] Couverture du PN complétée : SAÉ 3.DWeb-DI.03 (3.6), R3.14 (3.7), R4.DWeb-DI.08 (4.3), SAÉ 4.DWeb-DI.02 (4.4),
  stage et AC25.01 (4.5), R5.DWeb-DI.08 (CI/CD et conteneurs au S5, surveillance), AC35.04 (5.4.4)
- [x] Index des principes craft (`docs/integration-craft-principles.md` et pages de semestre) reconstruit d'après les encadrés réels
- [x] Git dès le S1, outils (DevTools, Lighthouse, scanners d'accessibilité) dans les chapitres, annexe « Boîte à outils »
- [x] Aide-mémoire téléchargeables en PDF (générés au déploiement dans `/telechargements/`)
- [x] Export CodeSandbox fonctionnel pour les playgrounds TypeScript et React
- [x] Page 404 personnalisée, Astro 7 et Starlight 0.43, Node 26

### À faire par un humain (réglages, décisions)

- [ ] **Protéger la branche `main`** (Settings → Branches ou Rules) : pull request obligatoire et
  vérification `tests` requise. Aujourd'hui, un push direct sur `main` est déployé sans passer par les
  tests des playgrounds ni l'audit d'accessibilité (le déploiement ne lance que types, build, liens).
- [ ] **Relecture humaine** des chapitres réécrits fin novembre 2026 (S1 à S5, environ 60 chapitres) :
  la relecture par agents est faite partout ; reste le regard d'un enseignant.
- [ ] **Relire en priorité les chapitres ajoutés le 30/11/2026** pour couvrir le PN : 3.6 Visualiser des
  données, 3.7 Héberger un service, 4.3.1 Configurer un serveur web, 4.3.2 Déployer une application
  (refondu), 4.4 Dispositifs interactifs, 4.5 Vers le stage, 5.1.5 (recentré sur WebXR et moteurs),
  5.3.4-5.3.5 (CI/CD et conteneurs, déplacés du S4 et complétés), 5.3.6 Surveiller en production,
  5.4.4 Présenter et défendre son projet.
- [ ] **Vérifier à l'écran** : extension « Immersive Web Emulator », volet « Capteurs » des DevTools,
  accès SSH sur l'hébergement de TP (à activer ou adresse IP à autoriser dans cPanel selon l'offre).
- [ ] **Vérifier à l'écran les libellés d'interface** cités de mémoire : noms français des volets de
  Chrome et de Firefox (Accessibilité, Stockage, Portées), menus « Break on… », case « Ancestors » du
  volet Event Listeners, chemins des réglages GitHub (Pages, protection de branche).
- [ ] Valider les choix de versions dans les exemples : Express 5 (quiz d'architecture S4),
  Storybook (version 10 publiée, le chapitre reste prudent), option `limit` d'express-rate-limit, Prisma (initialisation du client non montrée).

### Contenu à compléter

- [ ] **Positionnement IA** : migrer les activités IA restantes vers les quatre gestes (prédire, prouver,
  spécifier, expliquer) selon `docs/plan-revision-ia.md` (prologue, activités modèles et 12 priorités hautes
  faits, ainsi que les passages datés, les niveaux et les 21 priorités moyennes ; reste à décliner la
  pondération dans les barèmes des notes enseignant et des exercices).
- [ ] AC35.03 (nom, identité, forme juridique d'une entreprise) : hors du champ du livre (R5.03, R6.01).
- [x] **Audit de complétude** (`docs/audit-completude.md`) traité les 3 et 4/12/2026 : poste, R1.13, R2.15,
  R2.11 (CMS), R2.14, POO, sessions et back office, positionnement et frameworks CSS, stockage et promesses,
  SEO, Template Method, NestJS, Web Workers et cartes, publier un composant, cryptographie, Partie 6,
  sujets de SAÉ, évaluations internes, projets téléchargeables, plans de séances par ressource, dédoublonnage.
- [x] **Volumes du PN au S5** couverts par 11 ateliers guidés (groupe 5.5) pour R5.DWeb-DI.05, .06 et .07.
- [x] XML dans les services web (4.2.6) et audio et vidéo sur mesure au S3 (3.2.6).
- [ ] Mettre 4.2.5 (NestJS) à jour de Nest 12 (modules ES, Vitest) ; R3.12 dépasse de 3 h avec 3.2.6 (voir le plan).
- [x] **Spirale** : encadrés « Réactiver » en tête de groupe (90 questions qui remontent jusqu'à quatre semestres),
  révision espacée dans « Ma progression », annexe « Les spirales du livre », synthèses cumulatives des Parties 2 à 5.

### Technique


## Contexte

Le livre est né de cours donnés en BUT MMI à l'IUT de Vichy (IUT Clermont Auvergne), notamment de ceux de R2.12
au S2. Ces supports ont servi de point de départ mais ne sont **pas nécessaires** : le livre est **autoporteur**.
Chaque exercice, projet ou TP part d'un playground, d'un bloc de code complet ou d'une commande de création de
projet donnés dans la page, et les notes enseignant proposent des plans de séances construits uniquement avec les
chapitres, exercices et playgrounds du livre (par exemple le plan de R2.12 dans l'introduction de la Partie 2).
Un étudiant peut l'utiliser en autonomie, et un enseignant de n'importe quel IUT peut s'en servir tel quel.

## Contribuer

Signalements et propositions bienvenus : voir [CONTRIBUTING.md](CONTRIBUTING.md)
(issue « Signaler une erreur », vérifications à lancer avant une pull request).

## Licences

- **Contenus** (textes des pages, exercices, quiz, notes enseignant, glossaire, `docs/`, logo) :
  [CC BY-SA 4.0](LICENSE-CONTENU.md) — réutilisables en cours, avec attribution et partage dans les mêmes conditions.
- **Code** (composants, scripts, configuration) **et exemples de code** (blocs de code, `src/code/`) : [MIT](LICENSE).
- Exceptions (citations, dépendances npm) : voir [LICENSE-CONTENU.md](LICENSE-CONTENU.md).
