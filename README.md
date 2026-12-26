# Le Web de A à Z

**Parcours interactif du développement web — LP-BUT MMI, parcours DWeb-DI**

Un livre-site couvrant les 6 semestres du développement web en BUT Métiers du Multimédia et de l'Internet : du premier `<h1>` au déploiement en production, à double lecture étudiant/enseignant, avec une intégration progressive et raisonnée des LLM. Parcours DWeb-DI.

L'édition courante suit le **programme national de la LP-BUT MMI de 2027** (PN 2027 : « Licence professionnelle « Bachelor Universitaire de Technologie » Métiers du multimédia et de l'Internet, programme national », annexe 19, *Programmes nationaux 2027*), depuis un passage semestre par semestre achevé en décembre 2026 : voir [Passage au PN 2027](#passage-au-pn-2027). Le livre a été écrit pour le [programme national du BUT MMI de 2022](https://cache.media.education.gouv.fr/file/SP4-MESRI-26-5-2022/15/4/spe617_annexe19_1426154.pdf) (PN 2022, annexe 19, *Bulletin officiel* spécial n° 4 du 26 mai 2022), que suit l'édition figée publiée sous `/2022-2026/` (voir [Éditions](#éditions)).

## Chiffres clés

Comptés sur le contenu par `npm run chiffres` (`scripts/chiffres-livre.mjs`, qui donne aussi le détail par
partie et les règles de comptage), espace enseignant exclu.

- **210 pages** de contenu (~94 000 lignes MDX), dont **174 chapitres** (ateliers et synthèses compris) et
  7 pages de SAÉ
- 🎮 **211 playgrounds** interactifs (HTML/CSS/JS, TypeScript, React, Vue, Svelte) (code modifiable et exécuté dans le navigateur, sans service tiers)
- 🧩 **362 quiz prédictifs**
- 🤖 **138 activités LLM** (composant `LLMActivity`) (cinq niveaux de supervision ; gestes : prédire, prouver, spécifier, expliquer)
- 🧰 **Partie 7, « Au-delà du programme »** (facultative, sans AC ni volume horaire) : déboguer, lire une documentation, durer dans le métier, se présenter, entretien technique, travail en indépendant, open source
- 📴 **Lecture hors ligne**, bouton « Signaler une erreur » et **test de positionnement** à l'entrée de chaque semestre
- 📖 **30 principes craft** (P01–P30) issus de 8 livres de référence
- 👨‍🏫 **Notes enseignant** sur chaque chapitre (timing, erreurs fréquentes, barèmes) et **plans de séances** par ressource du PN
- 🧭 **Parcours en spirale** : encadrés « Réactiver », révision espacée des quiz, synthèses cumulatives
- 📦 **6 projets** de départ et corrigés téléchargeables, **12 ateliers** guidés au S5, sujets de SAÉ avec grilles
- 🧮 **Algorithmique renforcée** (S1 : conditions, boucles, algorithmes pas à pas ; S2 : recherche, tri, récursivité ; S3 : structures de données, complexité) et un bloc **patterns de conception** (S3)
- 🔷 **JavaScript au S1, TypeScript dès le S2** : à partir du S2, tout le code (DOM, fetch, React en TSX, back-end) est en TypeScript
- 📎 **12 annexes** : glossaire (236 termes), glossaire anglais-français, cheatsheets CSS/JS/Git/débogage, boîte à outils du développeur, mapping AC ↔ chapitres, du PN 2022 au PN 2027, legacy vs moderne, bibliothèque du développeur, spirales du livre

## Stack technique

| Outil | Rôle |
|---|---|
| [Astro 7](https://astro.build) + [Starlight](https://starlight.astro.build) | Générateur de site (SSG) et thème documentation |
| React 19 | Composants interactifs (playgrounds, quiz) |
| [CodeMirror 6](https://codemirror.net/) | Éditeur des playgrounds (aperçu dans une iframe isolée, `src/components/interactive/playground/`) |
| [sucrase](https://github.com/alangpierce/sucrase) + [esm.sh](https://esm.sh) | Playgrounds React : TSX/JSX compilé dans le navigateur, React chargé depuis esm.sh |
| `@vue/compiler-sfc` et `svelte/compiler` (esm.sh) | Playgrounds Vue et Svelte : composants compilés dans l'aperçu, compilateur téléchargé à la demande |
| Tailwind 4 (via `@tailwindcss/vite`) | Utilitaires CSS |
| [wllama](https://github.com/ngxson/wllama) 4.1.0 (llama.cpp en WebAssembly) | Composant `ModeleLocal` : un petit modèle de langage (Granite 4.0 350M, 237 Mo) qui tourne dans le navigateur, chargé à la demande |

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
npm run check:ac     # codes d'AC cités en texte brut (-- --strict : en erreur s'il en reste, comme en CI)
npm run check:numeros  # numéros de chapitre cités (« voir 4.3.5 ») comparés aux pages (en erreur s'il y en a un faux)
npm run test:hors-ligne  # lecture hors ligne de bout en bout dans Chromium (après le build)
npm run test:independant # calcul de prix et sources des chiffres du chapitre 7.2.3 (Node seul)
npm run test:progression  # sauvegarde de progression et résultats des revues de diff (Node seul, sans build)
npm run chiffres     # chiffres du livre par partie (pages, chapitres, playgrounds, quiz, activités IA)
npm run modele:telecharger  # poids du modèle de ModeleLocal dans public/modeles/ (237 Mo, sha256 vérifié ; facultatif)
npm run test:modele-local   # test de bout en bout de ModeleLocal avec le vrai modèle (local, après le build)
npx @lhci/cli@0.16.1 autorun  # budgets Lighthouse (après le build ; CHROME_PATH si Chrome est ailleurs)
```

Le workflow `.github/workflows/tests.yml` lance ces vérifications sur chaque pull request. Pour rester sous 5 minutes
environ, les vérifications longues tournent dans des jobs parallèles : le job « tests » (AC, numéros,
`test:progression`, `test:independant`, types, MDX, build, projets, lecture hors ligne, PDF, liens, Lighthouse), le job « pages » (playgrounds, puis axe
en thème clair et en thème sombre, un job chacun) et le job « edition-sous-chemin ». `check:playgrounds` et
`check:a11y` ouvrent plusieurs onglets à la fois : `PW_CONCURRENCE` (par défaut le nombre de cœurs, au plus 4 ;
`PW_CONCURRENCE=1` pour le parcours page par page) ; leur rapport ne dépend pas de cette valeur.
`A11Y_THEMES=light` ou `dark` limite l'audit axe à un thème (par défaut, les deux).

## Projets de départ et corrigés

Les projets qu'une page fait construire sur plusieurs séances vivent dans `projets/`, avec un état
de départ et, sauf exception, un corrigé. Ils sont téléchargeables depuis les pages en `.zip`
(`/telechargements/projets/<nom>-depart.zip` et `<nom>-corrige.zip`) et testés en CI.

| Projet | Pages | Départ | Corrigé |
|---|---|---|---|
| `asso-mmi` | 2.1.1 CSS Grid à 2.1.4 Variables CSS | HTML fourni, `style.css` vide | CSS complet (étape 2, thème sombre), `rapport.md` |
| `carnet-projets-api` | 2.6.1 Un premier serveur, 2.6.2 Modéliser et stocker | section « Installer et lancer » | Express 5 + better-sqlite3, MVC, exercice `POST /api/projets`, tests |
| `visite-xr` | 5.8.2 TP réalité virtuelle | séance 1 : Vite, TypeScript, Three.js, HTTPS local | aucun (projet d'équipe) |
| `tableau-collaboratif` | Atelier 12 (R5.05) : application collaborative | serveur `ws` fourni, protocole, `src/main.ts` à écrire | client complet (état optimiste, reconnexion, conflits), tests unitaires et d'intégration |
| `compte-citoyen-oidc` | Atelier 22 (R5.06) : OAuth 2 et OpenID Connect | fournisseur d'identité local complet, application et API à compléter, 3 tests | flux code + PKCE, session côté serveur, API protégée par JWT, 9 tests de bout en bout |
| `rallye-patrimoine` | Atelier 35 (R5.DWeb-DI.09) : une application mobile | Vite, React, TypeScript, vite-plugin-pwa ; 5 étapes, manifeste, zones de sécurité | balayage, secousse avec hystérésis, hors ligne, installation, mise à jour, réglages ; 16 tests |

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
vérification des types → compilation → PDF et projets en .zip → vérification des liens → édition PN 2022
sous `/2022-2026/` si le tag `pn-2022-2026` existe (voir [Éditions](#éditions)) → envoi. Si une étape échoue, rien n'est envoyé
et le site en ligne reste dans son état précédent. Seuls les fichiers modifiés sont renvoyés
(état conservé sur le serveur dans `.ftp-deploy-sync-state.json`).

| Réglage GitHub (Settings → Secrets and variables → Actions) | Type | Rôle |
|---|---|---|
| `FTP_SERVER`, `FTP_USERNAME`, `FTP_PASSWORD` | secret | compte FTP cPanel limité au dossier du sous-domaine |
| `FTP_SERVER_DIR` | secret (facultatif) | dossier distant (défaut : racine du compte FTP) |
| `PUBLIC_UMAMI_SRC` | variable | adresse du script de l'instance Umami |
| `PUBLIC_UMAMI_WEBSITE_ID` | variable | identifiant du site dans Umami |

L'URL publique est `https://web-a-z.rouages.net` par défaut (`SITE_URL` pour la changer au build).

Le dossier `/modeles/` (poids du petit modèle du composant `ModeleLocal`, 237 Mo) **n'est pas envoyé par ce
workflow** : `deploy.yml` l'exclut de sa synchronisation (motif `modeles/**`), donc ne l'efface jamais non plus
(explication et lignes du code de l'action en commentaire dans le workflow). Il est publié **à la main** par le
workflow « Déployer le modèle local » (`.github/workflows/deployer-modele.yml`, mêmes secrets) : téléchargement
depuis Hugging Face, sha256 vérifié, puis envoi en FTPS fichier par fichier avec `curl` (aucune suppression ; le
`.gguf` est envoyé sous un nom temporaire puis renommé, et sauté s'il est déjà là). À relancer seulement si le
modèle change dans `src/data/modele-local.ts`.

### Statistiques Umami

Le script Umami n'est ajouté que si `PUBLIC_UMAMI_SRC` **et** `PUBLIC_UMAMI_WEBSITE_ID` sont définis au build,
et il ne compte que le domaine du site (pas `localhost`). En local :

```bash
PUBLIC_UMAMI_SRC=https://stats.exemple.fr/script.js PUBLIC_UMAMI_WEBSITE_ID=xxxx npm run build
```

Événements envoyés : `playground-reset`, `playground-console`, `playground-fullscreen`,
`playground-codesandbox`, `quiz-answer` (propriétés `result` = correct/incorrect et `question`),
`page-read` et `teacher-mode-toggle`.

## Éditions

Le programme national change : au PN 2022 succède le PN 2027 (LP-BUT MMI). Le livre existe donc en deux éditions, sur le même domaine :

| Édition | Adresse | Source | Évolue ? |
|---|---|---|---|
| **Courante** | `https://web-a-z.rouages.net/` | branche `main` | oui, vers le PN 2027 (par lots) |
| **PN 2022** | `https://web-a-z.rouages.net/2022-2026/` | tag git `pn-2022-2026` | non, figée |

Un bandeau en tête de chaque page (`src/components/overrides/Banner.astro`) relie les deux : l'édition courante
annonce qu'elle évolue et renvoie vers l'édition PN 2022 ; l'édition PN 2022 précise qu'elle n'évolue plus et
renvoie vers l'édition en cours. L'édition PN 2022 porte `<meta name="robots" content="noindex">` (et l'en-tête
HTTP `X-Robots-Tag: noindex` pour ses PDF et .zip), son nom de site est « Le Web de A à Z (PN 2022) » et elle n'a
pas de lien « Modifier cette page ».

**Construction.** Le même code produit les deux éditions, selon deux variables lues au build
(`src/edition.ts`) :

- `SITE_BASE` : sous-chemin (option `base` d'Astro), `/` par défaut ;
- `EDITION` : `courante` (par défaut) ou `archive-2022-2026`.

Sans variable, le build est celui de l'édition courante, à la racine. Sous un sous-chemin, les liens
internes `/…` reçoivent le préfixe : liens des pages MDX par un plugin du compilateur Markdown
(`src/lib/liens-base.mjs`), liens des composants par `withBase()` (`src/lib/base.ts`), boutons de l'accueil
par `src/route-middleware.ts`, redirections dans `astro.config.mjs`, `.htaccess` (page 404) par
`src/lib/htaccess-edition.mjs`. **Dans un composant, tout lien interne écrit en dur passe par `withBase()`**,
et tout chemin lu dans l'adresse (`location.pathname`) par `sansBase()` avant de servir d'identifiant.

Construire et vérifier l'édition PN 2022 en local (dans un dossier à part, ici `dist-2022-2026/`, ignoré
par git) :

```bash
export SITE_BASE=/2022-2026 EDITION=archive-2022-2026 DIST=dist-2022-2026
npm run build -- --outDir dist-2022-2026
npm run pdf && npm run zip
npm run check:links          # tout lien interne doit commencer par /2022-2026/
npm run check:playgrounds    # le serveur local monte dist-2022-2026 sous /2022-2026/
npm run check:a11y -- 00-prologue/
```

Les scripts de vérification, `pdf` et `zip` lisent `DIST` (dossier du build) et `SITE_BASE`
(`scripts/lib-serveur.mjs`). Le job « edition-sous-chemin » de `.github/workflows/tests.yml` fait ces
vérifications sur chaque pull request, pour que le support du sous-chemin ne se dégrade pas.

**Publication.** `.github/workflows/deploy.yml` construit d'abord l'édition courante dans `dist/`, puis,
si le tag `pn-2022-2026` existe, le récupère dans un `git worktree`, y lance `npm ci`, la compilation avec
les variables ci-dessus, `pdf`, `zip` et `check:links`, et copie le résultat dans `dist/2022-2026/`. Les deux
éditions partent dans **le même envoi FTPS** : la synchronisation (`.ftp-deploy-sync-state.json`) n'efface
donc ni l'une ni l'autre. Sans tag, l'étape est sautée avec une notice et rien n'est publié sous
`/2022-2026/` (le lien du bandeau de l'édition courante mène alors à la page 404). Si le tag existe mais que
sa compilation échoue, le déploiement s'arrête et rien n'est envoyé.

Le tag se crée **une fois, sur le commit de merge** dans `main` qui contient le support des éditions
(et le contenu PN 2022 définitif) :

```bash
git switch main && git pull
git tag -a pn-2022-2026 -m "Édition conforme au PN 2022 (BUT MMI, 2022-2026)"
git push origin pn-2022-2026
```

puis relancer « Déployer sur cPanel » (onglet Actions) ou attendre le prochain push sur `main`. Pour
corriger l'édition figée plus tard (lien mort, coquille), déplacer le tag sur un commit qui part du tag
(`git tag -f -a pn-2022-2026 <commit>` puis `git push -f origin pn-2022-2026`) et relancer le déploiement.

**Progression et sauvegardes.**

- **Identifiants communs** : les pages et les quiz sont identifiés sans le sous-chemin (`/01-fondations/…`,
  `/01-fondations/…#0`). Une sauvegarde exportée d'une édition se restaure dans l'autre, avec les mêmes pages
  et quiz cochés. Une page que le passage au PN 2027 déplace garde sa progression grâce à la table des pages
  déplacées (voir « Pages déplacées » dans [Mode enseignant et progression](#mode-enseignant-et-progression)).
  Le tableau de classe accepte les fichiers des deux éditions.
- **Stockage séparé** : l'édition PN 2022 range sa progression et l'identité sous ses propres clés
  (`web-a-z:2022-2026:progress:v2`, `web-a-z:2022-2026:identite`) ; les clés de l'édition courante
  (`web-a-z:progress:v2`, `web-a-z:identite`) ne changent pas. Les deux éditions, sur le même domaine, ne
  mélangent donc pas leurs progressions ; on passe de l'une à l'autre par « Sauvegarder » puis « Restaurer ».
- **Partagé** : le thème clair ou sombre et le mode enseignant (`web-a-z:teacher`), simples préférences.
- **Fichier de sauvegarde** : champ `edition` ajouté (`courante` ou `archive-2022-2026`), à titre
  d'information ; il n'est pas vérifié à la restauration, et les fichiers plus anciens (sans ce champ)
  restent acceptés.

## Lire hors ligne

Le site a un service worker écrit à la main (`src/hors-ligne/sw.js`), sans bibliothèque. Les 50 dernières pages
ouvertes restent lisibles sans réseau ; la page `/lire-hors-ligne/` télécharge une partie ou tout le livre, à la
demande, en annonçant la taille. Avec du réseau, c'est toujours la version en ligne qui s'affiche (la copie ne sert
qu'après un échec, une erreur du serveur ou 3 secondes d'attente).

| Fichier | Rôle |
|---|---|
| `src/hors-ligne/sw.js` | service worker, publié en `/sw.js` |
| `src/hors-ligne/repli.html` | page affichée hors ligne quand la page demandée n'est pas enregistrée |
| `src/hors-ligne/integration.mjs` | au build : empreinte de chaque page, tailles et liste des parties (`hors-ligne.json`), version |
| `src/hors-ligne/etat.mjs` | bouton d'arrêt d'urgence |
| `src/lib/hors-ligne.ts` | inscription et téléchargement, côté page |

Jamais interceptés : `/modeles/`, les `.wasm`, les PDF et .zip, `/2022-2026/`, les autres sites. L'édition PN 2022
n'a pas de service worker. Les parties proposées viennent de la barre latérale : rien à faire pour une nouvelle
page. Un exemple qui appelle un nouveau service externe est à ajouter dans `besoinDuReseau()`
(`src/components/hors-ligne/AvisHorsLigne.astro`). Le service worker n'est pas actif avec `npm run dev`.

Le site passe par Cloudflare, qui réécrit les adresses électroniques des pages (« Email Address Obfuscation ») et
altère ainsi des exemples de code. Le build insère `<!--email_off-->` dans chaque page pour l'en empêcher.

**Réponses 429 d'o2switch.** Tiger Protect (la « sécurité par défaut », réglable dans cPanel) limite les robots, et
range parmi eux le Chromium des tests, qui s'annonce « HeadlessChrome ». Mesuré le 22/12/2026, ModSecurity désactivé :
450 requêtes, 30 à la fois, depuis une seule adresse et annoncées comme Chrome passent toutes. Pour essayer le site en
ligne avec Playwright, lancer Chromium avec l'argument `--user-agent=…` d'un navigateur ordinaire : l'option
`userAgent` du contexte ne s'applique pas au chargement de `sw.js`, qui reste refusé par moments. Par précaution, le service worker et le
téléchargement attendent et recommencent quand ils reçoivent un 429.

### Arrêt d'urgence

Si le service worker pose problème (page figée, site cassé chez des visiteurs) :

1. Dans `src/hors-ligne/etat.mjs`, remplacer `'actif'` par `'arret'`, puis pousser sur `main`.
2. Le déploiement publie à la place de `/sw.js` un fichier qui efface les copies et se désinscrit. Chaque visiteur
   le reçoit à sa prochaine page ouverte avec du réseau. La progression n'est pas touchée.
3. Vérifier : `curl -sI https://web-a-z.rouages.net/sw.js` doit répondre `cache-control: no-store`, et
   `curl -s https://web-a-z.rouages.net/sw.js` commencer par « Arrêt d'urgence ». Sinon, purger `/sw.js` dans
   Cloudflare.
4. Laisser ce fichier en ligne plusieurs mois. Pour réactiver après correction, remettre `'actif'`.

**Ne jamais supprimer `sw.js` du serveur** : un fichier absent (404) laisse l'ancien service worker en place chez
tous. Sans attendre un déploiement : dans le gestionnaire de fichiers de cPanel, remplacer le contenu de `sw.js`
par celui de `src/hors-ligne/sw-arret.js`, puis faire quand même l'étape 1 (l'envoi FTP ne voit pas les
modifications faites à la main). `npm run test:hors-ligne` vérifie cet arrêt.

## Signaler une erreur

Le pied de page de chaque page de contenu (édition courante) propose « Signaler une erreur dans cette page »
(`src/components/signalement/SignalerErreur.astro`) : une issue GitHub préremplie, ou « Copier le signalement »
pour qui n'a pas de compte, à transmettre à son enseignant·e. Rien n'est envoyé automatiquement, et la page
rappelle que l'issue est publique. Formulaires dans `.github/ISSUE_TEMPLATE/` : ne pas renommer les champs `page`,
`version` et `constat` d'`erreur.yml`, remplis par l'adresse du lien. Étiquettes à créer dans le dépôt : `erreur`,
`suggestion`.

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
- **Sauvegarde et restauration** (section « Changer de poste » de `/progression/`) : les étudiants changent
  souvent de poste, la progression reste pourtant dans le navigateur. « Sauvegarder ma progression » télécharge un
  fichier `web-a-z-progression-AAAA-MM-JJ.json` (format `web-a-z-progression`, contenu du stockage v2) à ranger dans
  l'espace personnel réseau ou sur une clé USB ; « Restaurer depuis un fichier » le relit (`importProgress` dans
  `src/lib/progress.ts`). Par défaut la restauration **fusionne** (pages : date la plus ancienne ; quiz : historiques
  réunis, dernier état = tentative la plus récente) ; une case permet de **remplacer**. Fichiers invalides refusés
  avec un message, progression intacte. Rien ne transite par un serveur.
  - **Identité facultative** : un champ « Nom, numéro ou e-mail étudiant » (même section) est mémorisé à part
    (clé `web-a-z:identite`) et écrit dans le fichier (champ `student`, chaîne nettoyée de 200 caractères au plus),
    pour l'enseignant qui ramasse les fichiers. Format inchangé sinon : la restauration l'ignore, une version plus
    ancienne du site relit le fichier sans erreur. La lecture et la validation sont dans `parseBackup` (fonction
    pure, sans stockage), utilisée par `importProgress` et par le tableau de classe ; la fusion est `mergeProgress`.
  - **Revues de diff** : champ facultatif `revuesDiff` du fichier (objet `chemin#id` → `{ at, trouves, total,
    fausses, decision, decisionJuste, tentatives, manques? }`, validé par `nettoyerResultats` de
    `src/lib/resultats-revues.ts` : 500 entrées au plus, entiers bornés, décision connue). La clé
    `web-a-z:revues-diff:v1` (préfixe d'édition compris) reste la source ; la restauration y écrit : fusion = résultat
    le plus récent par revue (tentatives : le plus grand compte), remplacement = ceux du fichier. Un fichier
    antérieur se restaure sans erreur ; une version plus ancienne du site ignore le champ. Les pages déplacées
    s'appliquent aux clés. « Réinitialiser ma progression » efface aussi ces résultats. `/progression/` en affiche
    le résumé. Tests : `npm run test:progression` (Node seul).
- **Tableau de classe** (`/enseignant/01-tableau-de-classe/`, section « Espace enseignant » de la barre latérale) :
  l'enseignant y dépose les fichiers de sauvegarde de ses étudiants (plusieurs `.json` et/ou l'archive `.zip` d'un
  devoir Moodle, « Télécharger tous les travaux ») ; **tout est calculé dans son navigateur**, rien n'est envoyé ni
  conservé (fermer l'onglet efface tout). Identité d'une ligne : champ `student`, sinon le dossier Moodle
  (`Nom Prénom_123456_assignsubmission_file_` ou `Participant_123456_…`, identifiant en colonne séparée), sinon le
  nom du fichier ; un étudiant présent dans plusieurs fichiers est fusionné comme à la restauration, et signalé.
  Affiche une vue d'ensemble, une table par partie et par chapitre, les 15 quiz les plus ratés (liens vers le quiz
  et vers la page en `?enseignant=1`), une table des revues de diff (faite par, écarts trouvés, trois écarts les
  plus manqués, faux signalements, décisions défendables) et une table par étudiant triable (avec revues faites et
  taux d'écarts trouvés) ; case « Anonymiser l'affichage »
  (Étudiant 1, 2…, numérotation dérivée d'une empreinte de l'identité : stable, sans rapport avec l'ordre
  alphabétique) ; exports CSV (point-virgule, BOM UTF-8) par étudiant, par chapitre et par revue de diff, anonymisés si la case est
  cochée. Fichiers refusés (JSON invalide, plus de `BACKUP_MAX_BYTES`, archive de plus de 100 Mo) listés sans
  bloquer les autres ; fichiers non JSON de l'archive ignorés et listés. Mêmes catalogue et règles de comptage
  que « Ma progression » (`src/components/progress/catalogue.ts`, calculs purs dans `src/lib/class-stats.ts`).
  La décompression utilise `fflate` (version exacte), chargé à la demande seulement quand une archive est déposée.
  Usage **formatif** : un fichier est un instantané que l'étudiant peut modifier. La page rappelle les règles RGPD
  (traitement local, minimisation, pas de conservation au-delà du semestre).
- **Test de positionnement** (`/positionnement/`) : 12 à 15 questions tirées des quiz des semestres précédents, pour
  entrer au S2 à S6, puis un parcours de rattrapage ; ni note ni score. Table unique :
  `src/components/progress/positionnement-table.ts` (aucune question recopiée). Après l'ajout d'un quiz au milieu
  d'un chapitre, le build s'arrête et signale les rangs à corriger. Les réponses ont leur propre clé locale et
  n'entrent pas dans le fichier de sauvegarde, que l'enseignant peut ramasser : le test n'est pas une évaluation.
- **Partie 7, facultative** : affichée à part dans `/progression/` et le tableau de classe, hors totaux et moyennes.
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
- **Pages déplacées** (`src/data/chemins-deplaces.ts`) : une seule table, « ancien chemin » → « nouveau
  chemin », sert à la fois aux **redirections** du site (générées dans `astro.config.mjs` par
  `redirectionsDepuis`) et à la **progression** : au chargement (`loadProgress`) et à la lecture d'une
  sauvegarde (`parseBackup`, donc aussi à la restauration et dans le tableau de classe), les pages lues, les
  réponses aux quiz (`chemin#rang`, `chemin#id`), les réponses v1 en attente et la sélection « À revoir »
  passent sous le nouveau chemin (`src/lib/chemins-deplaces.ts`, fonctions pures). Les clés de stockage ne
  changent pas ; une table vide ne change rien (même objet renvoyé, rien n'est réécrit) ; l'application est
  idempotente ; en cas de doublon, pages : date la plus ancienne, quiz : fusion comme à la restauration. Les
  chaînes (A → B puis B → C) sont suivies et une boucle fait échouer le build. Si un déplacement change le rang
  des quiz dans la page, donnez-leur un `id` ou ajoutez une ligne à `QUIZ_DEPLACES` (identifiant exact). Les
  trois redirections antérieures (`REDIRECTIONS_HISTORIQUES`) ne sont pas appliquées à la progression. **Toute
  page déplacée passe par cette table**, jamais par l'objet `redirects` directement. La table est vide au lot 0.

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

`AICodeReview` accepte `format="diff"` : relecture d'un *diff* unifié ligne à ligne, puis décision (accepter,
demander des changements, rejeter). Les données vont dans `src/code/…` sous forme d'objet `RevueDiff`
(`src/lib/revue-diff.ts`) ; on désigne les lignes fautives avec `rangsDe(diff, 'extrait')`, qui fait échouer
le build si l'extrait est ambigu. Donnez un `id` explicite. Le dernier résultat est gardé dans le navigateur
(clé `web-a-z:revues-diff:v1`, `src/lib/resultats-revues.ts`), avec les écarts manqués ; il entre dans le fichier
de sauvegarde et dans le tableau de classe (voir [Mode enseignant et progression](#mode-enseignant-et-progression)).
L'ancre `#revue-<id>` mène à la revue. Le catalogue du build lit `{...code.X}` dans la balise et `import * as code
from '@/code/…'` dans la page : gardez cette forme pour que titre et écarts apparaissent dans le tableau de classe.

### Un petit modèle de langage dans la page : `ModeleLocal`

`ModeleLocal` (`src/components/interactive/ModeleLocal.tsx`) fait tourner un petit modèle (Granite 4.0 350M,
quantifié Q4_K_M, 237 Mo) **dans le navigateur**, avec [wllama](https://github.com/ngxson/wllama) : rien n'est
envoyé à un serveur. C'est un instrument d'observation des limites d'un modèle (AC14.02, AC34.05), pas un
assistant : il se trompe souvent, et c'est voulu. Utilisé en 0.4, 1.2.5 et 5.6.2.

```mdx
import ModeleLocal from '@/components/interactive/ModeleLocal';
import { ACTIVITES_MODELE_LOCAL as modele } from '@/code/modele-local/activites';

<ModeleLocal client:visible id="labo-prologue" titre="Laboratoire : un petit modèle dans votre navigateur"
  fonctions={modele.prologue.fonctions} prompts={modele.prologue.prompts} />
```

| Prop | Défaut | Rôle |
|---|---|---|
| `id` | (obligatoire) | identifiant stable du bloc (ancres, libellés) ; rien n'est enregistré, ni prompt ni réponse |
| `titre` | « Un petit modèle de langage dans votre navigateur » | titre du bloc |
| `fonctions` | les quatre | onglets, dans l'ordre : `generer` (texte en flux, Arrêter, température, tokens au plus, graine, tokens/s), `tokens` (découpage surligné et nombre de tokens), `suivant` (5 à 10 candidats au token suivant, avec probabilités), `comparer` (N tirages à T = 0 puis N à T haute) |
| `prompts` | aucun | prompts suggérés par onglet (`{ generer: [...], tokens: [...] }`), le premier préremplit le champ |
| `tirages` | 3 | tirages par température dans `comparer` |
| `temperatureHaute` | 1.3 | température haute de `comparer` |
| `candidats` | 10 | candidats affichés dans `suivant` (borné entre 5 et 10) |

Les prompts de chaque emplacement sont dans `src/code/modele-local/activites.ts` ; la configuration du modèle
(fichier, taille, sha256, révision Hugging Face, licence, gabarit de conversation) dans
`src/data/modele-local.ts`, seul endroit à changer pour changer de modèle (avec un **nouveau nom de fichier**, le
cache HTTP étant « immutable », et `public/modeles/LICENSE-granite.txt`).

- **Rien ne se charge avant un clic** sur « Charger le modèle (≈ 240 Mo) » : wllama est importé dynamiquement
  (`moteur.ts`, 109 Ko, et deux `.wasm` de 10 et 17 Mo servis depuis `/_astro/`, jamais depuis un CDN). Une page
  avec le composant ne charge que son îlot (32 Ko, 11 Ko compressé, réponses enregistrées comprises).
- **Sources du modèle, dans l'ordre** : cache du navigateur (OPFS, géré par wllama) ; l'URL `/modeles/<fichier>`
  (toujours à la racine du domaine, quelle que soit l'édition) ; un fichier `.gguf` choisi par l'étudiant
  (« Ou choisir un fichier .gguf », utile sur un lecteur réseau ou une clé USB). Progression en pourcentage et
  bouton Annuler pendant le téléchargement.
- **Vérification** : après un téléchargement, en-tête `GGUF`, taille, puis **sha256 calculé en flux** dans un
  worker (`modele-local/sha256.ts`, tranches de 8 Mo, rien n'est lu en entier en mémoire ; ≈ 3 s). Un fichier
  dont l'empreinte diffère est retiré du cache. Un fichier choisi à la main est vérifié de même s'il a la taille
  attendue ; sinon il est chargé comme « autre modèle », signalé comme tel. Au rechargement depuis le cache, seule
  la taille est revérifiée (le fichier a déjà été vérifié en entrant).
- **Un seul fil d'exécution** (pas de `crossOriginIsolated`) est le mode normal : ≈ 18 tokens/s mesurés (Chromium,
  4 cœurs). Les en-têtes COOP/COEP qui permettraient plusieurs fils (mesuré : 2 fils, ≈ 27 tokens/s ;
  `npm run test:modele-local -- --isole`) ne sont **pas** activés ; une option limitée aux trois pages, commentée,
  est dans `public/.htaccess`, avec ses risques.
- **Mode dégradé** : sans WebAssembly, avec moins de 2 Go de mémoire annoncée, ou si le chargement échoue (404,
  réseau, quota), un message dit pourquoi et le composant affiche des **réponses enregistrées**, produites par le
  vrai modèle et datées (« Réponse enregistrée le … »), dans `src/code/modele-local/reponses-enregistrees.ts`
  (fichier généré : `npm run test:modele-local` le réécrit). Ces réponses sont aussi consultables sans charger le
  modèle. Sur mobile, en mode économie de données ou avec peu de mémoire, un avertissement précède le chargement.
- **Accessibilité** : tout au clavier (onglets avec flèches, Début, Fin), libellés sur chaque champ, pas
  d'annonce mot à mot : une seule annonce à la fin (« Réponse terminée, N tokens »), et tous les 25 % pendant le
  téléchargement.
- **Sans les poids**, le site se construit et se vérifie normalement (la CI ne télécharge jamais le modèle) ; le
  composant passe alors en mode dégradé au clic. Pour l'essayer en local :

```bash
npm run modele:telecharger   # public/modeles/granite-4.0-350m-Q4_K_M.gguf, idempotent, sha256 vérifié
npm run dev                  # ou npm run build && npm run preview
npm run test:modele-local    # après le build : charge, génère, compte, T = 0 reproductible, cache ; captures
npm run modele:telecharger -- --supprimer   # retirer les poids
```

`test:modele-local` (Playwright, Chromium ; `PW_CHROMIUM` pour un Chromium déjà installé, `CAPTURES` pour le
dossier des captures) régénère les réponses enregistrées ; `-- --sans-enregistrer` pour ne pas les réécrire.
En production, les poids sont publiés par le workflow manuel `deployer-modele.yml` (voir [Déploiement](#déploiement-cpanel-o2switch)) ;
`public/modeles/.htaccess` les sert en `application/octet-stream`, sans compression, avec un cache d'un an
« immutable », et `robots.txt` exclut `/modeles/`.

## Structure

```
src/
├── content/docs/
│   ├── 00-prologue/                  # Comment utiliser le livre, philosophie, carte du parcours, IA, installer son poste, le PAÉ
│   ├── 01-fondations/                # S1 — web, Git, HTML (tableaux, médias), CSS, JavaScript, héberger son site
│   ├── 02-integration-maitrisee/     # S2 — CSS avancé, TypeScript, JS événementiel, algorithmique, outils,
│   │                                 #      côté serveur (Express, SQL), hébergement et réseaux, CMS
│   ├── 03-front-moderne/             # S3 — composants et POO, frameworks, intégration avancée, serveur et
│   │                                 #      données, structures, patterns, visualisation, héberger un service
│   ├── 04-specialisation/            # S4 — front et back en profondeur, déploiement,
│   │                                 #      dispositifs interactifs, vers le stage
│   ├── 05-autonomie-professionnelle/ # S5 — architecture full stack, intégrer l'IA, dispositifs interactifs,
│   │                                 #      déploiement continu, projet intégrateur, 12 ateliers, compléments
│   ├── 06-vers-le-metier/            # S6 — stratégie de test, réalité augmentée, livrer, stage final et PAÉ
│   ├── 07-au-dela-du-programme/      # Facultatif, hors programme : déboguer, documentation, CV, entretien, indépendant, open source
│   ├── annexes/                      # Glossaire, aide-mémoire, boîte à outils, mapping AC, spirales…
│   └── enseignant/                   # Espace enseignant : accueil, tableau de classe (progression du groupe)
│   (chaque partie S1-S4 a aussi un groupe « Projets du semestre » : sujets de SAÉ et grilles)
├── code/                             # Code des exemples interactifs (un module .ts par page)
├── components/
│   ├── pedagogy/                     # TeacherNote, KeyConcept, CraftPrinciple, Reactiver… (Astro)
│   ├── interactive/                  # CodePlayground, PredictionQuiz, BugHunt, LLMActivity… (React)
│   ├── progress/                     # « Ma progression », révision espacée, tableau de classe
│   ├── programme/                    # Tableaux des annexes sur le PN (générés depuis src/data/)
│   └── layout/                       # ExerciseBlock, ProjetTelechargeable, LienEditionPn2022
├── data/                             # PN 2027, correspondance 2022 → 2027, couverture, pages déplacées, chiffres du 7.2.3
├── hors-ligne/                       # Service worker, page de repli, arrêt d'urgence
└── lib/                              # Progression (localStorage), numérotation des quiz, pages déplacées
projets/                              # Projets de départ et corrigés, archivés en .zip au déploiement
docs/                                 # Documents internes (non publiés), voir docs/README.md ; analyses du PN 2027 dans docs/pn-2027/
```

## Principes éditoriaux

1. **Un concept à la fois** — charge cognitive maîtrisée, théorie et pratique alternées
2. **Le pourquoi avant le comment** — le modèle `event → state → render` appris en vanilla (TypeScript) avant les frameworks
3. **Tronc + branches** — concepts framework-agnostic, exemples React/Vue/Svelte côte à côte
4. **IA : superviser, pas interdire** — cinq niveaux de supervision et quatre gestes (prédire, prouver, spécifier, expliquer)
5. **Spirale** — chaque cycle rappelle et complète les précédents (encadrés « Réactiver », révision espacée)
6. **Les règles sont un début** — P30 clôt le livre sur le jugement, pas l'obéissance

> **Principe fondateur** : ne commitez jamais du code que vous ne comprenez pas — qu'il soit écrit par vous, par un collègue, ou par une IA.

## Feuille de route

### Passage au PN 2027

Le PN 2027 (LP-BUT MMI, annexe 19, *Programmes nationaux 2027*) remplace le PN 2022. Analyse et plan :
[`docs/pn-2027/`](docs/pn-2027/00-synthese.md). Une pull request par lot ; aucun lot ne touche l'édition
PN 2022 (construite depuis le tag `pn-2022-2026`). Le contenu de chaque lot est aussi dans
`src/data/couverture-pn-2027.ts` (`PLAN_LOTS`), qui l'affiche dans l'annexe « Du PN 2022 au PN 2027 ».

**Version du texte.** Le livre s'appuie sur la version du PN 2027 disponible en décembre 2026, **avant sa
publication officielle** (aucune trouvée au *Bulletin officiel* au 20/12/2026). Ce PDF n'est pas rediffusé : ni
dans `public/`, ni dans le dépôt. La référence est centralisée dans `PN_2027` (`src/data/pn-2027.ts` : champs
`versionUtilisee`, `publication`, `url`) et affichée par `<SourcePn2027 />` (citation) et
`<SourcePn2027 variante="version" />` (avertissement de version, dans la carte du parcours et les deux annexes
de correspondance). **À la parution** : renseigner `publication` et `url` (l'avertissement disparaît de lui-même),
puis comparer le texte publié à cette version : intitulés d'AC (`src/data/pn-2027.ts`, que `check:ac` et le
build vérifient), volumes horaires (plans de séances des index), numéros de page cités.

- [x] **Lot 0 · Fondations** : données du PN 2027 (`src/data/pn-2027.ts` : compétences, 60 AC, ressources et SAÉ
  du périmètre) et correspondance 2022 → 2027 (`src/data/correspondance-pn.ts`), couverture par le livre
  (`src/data/couverture-pn-2027.ts`) ; composant `<AC code="AC34.05" />` (variante `court`) ; annexes
  « Mapping AC ↔ Chapitres » refaite et « Du PN 2022 au PN 2027 », générées depuis ces données ; quatre
  compétences dans la carte du parcours et les introductions de partie ; table des pages déplacées pour la
  progression et les redirections ; `npm run check:ac`.
- [x] **Lot 1 · S1-S2** : codes des parties 0 à 2 au PN 2027 (R1.10 à R1.12, R2.10 à R2.14) et plans de séances
  aux heures et TP du PN ; chapitre « Construire avec des outils métiers : CMS, no-code, low-code » (2.8) ; atelier
  « Intégrer une maquette » (1.3) ; IA dans l'éditeur, fonctionnement d'un LLM, documentation générée puis
  vérifiée (AC14.02) ; panneau d'hébergement (2.7.2) ; migration WordPress (2.8.1) ; poids d'une page mesuré
  (1.2.5, interface R1.17) ; obligation légale d'accessibilité (2.5.3, interface R2.17) ; projet du S2 renommé
  SAÉ 2.01 (`01-sae-2-01`, redirigé) avec conception et test utilisateur, fiche SAÉ 2.03 « Construire sa présence
  en ligne », encarts PAÉ 1.14 et 2.14 (2.11 ajouté au lot 6) ; sujets d'épreuve de `docs/enseignant/` renommés ; AC des parties 0 à 2
  cités par `<AC>` (`check:ac --strict` passe sur ces trois dossiers). Reste : les codes S1-S2 encore cités dans
  `docs/` historiques (`docs/audit-completude.md`) ; les écrans de panneaux (cPanel, Plesk) sont décrits de façon
  générique, à illustrer par l'établissement ; la place des épreuves R2.12 et R2.14, hors plan faute d'heures.
- [x] **Lot 2 · S3** : codes de la partie 3 au PN 2027 (R3.11, R3.DWeb-DI.12, R3.DWeb-DI.13, R3.14) et plans de
  séances aux heures et TP du PN ; section R3.11 « Intégration avancée » (3.8 : Sass et frameworks CSS, déplacé
  de 3.2.5 et redirigé ; RGAA ; écoconception ; de la maquette au code) ; chapitre « Modéliser une interface :
  automates, états et transitions, UML » (3.3.7) ; configuration du serveur web remontée du S4 (ancien 4.3.1,
  redirigé) en R3.14 (3.7.3), avec « Travailler à plusieurs sur un serveur » et la sécurité des cookies et des
  sessions ; MVC, téléversement et sessions signalés comme options au-delà du PN ; SAÉ 3.01 et 3.03 renommées
  (`01-sae-3-01`, `02-sae-3-03`, redirigées) et recodées, encarts PAÉ ; sujets d'épreuve du S3 renommés ou
  annotés ; AC de la partie 3 cités par `<AC>` (`check:ac --strict` passe sur `03-front-moderne`). Reste : un
  sujet d'épreuve pour R3.11 ; les sujets de R3.DWeb-DI.12, R3.DWeb-DI.13 et R3.14 à ajuster (voir leur en-tête) ;
  les 2 h libérées en R4.DWeb-DI.08 (S4), à réaffecter au lot 3 ; « Servir des médias lourds » (3.7.3) à déplacer
  au S5 (R5.DWeb-DI.10, lot 4).
- [x] **Lot 3 · S4** : codes de la partie 4 au PN 2027 (R4.DWeb-DI.05 à R4.DWeb-DI.08, qui ont tourné depuis 2022)
  et plans de séances aux heures et TP du PN ; section 4.3 « Déployer et sécuriser » (R4.DWeb-DI.06) :
  « Introduction aux conteneurs » (4.3.3), « Sécurité : DICP et cryptographie » (4.3.4), authentification et
  sécurité web déplacées du back (4.2.2 → 4.3.5, 4.2.4 → 4.3.6, redirigées), heures libérées par l'ancien 4.3.1
  réaffectées aux conteneurs ; « Outiller un projet front » (4.1.6, R4.DWeb-DI.07) ; « Codage créatif » (4.4.4,
  R4.DWeb-DI.05) ; « Au-delà de REST » passé du S3 au S4 (3.3.3 → 4.2.7, redirigé) car le PN 2027 met les services
  web en R4.DWeb-DI.08 ; patrons en « découverte », Doctrine et composer rapprochés de Prisma et npm ;
  écoconception de 4.1.2 allégée (renvoi à 3.8.3) ; tests (outil de la SAÉ), design systems (complément) et SEO
  (compétence Communiquer) hors des plans ; SAÉ 4.DWeb-DI.01 et 4.DWeb-DI.02 recodées, grilles en `<AC>`, encarts
  PAÉ 4.13 et 4.14 (4.11 ajouté au lot 6) ; sujets d'épreuve du S4 renommés (rotation des codes) et annotés ; « Réactiver » de 4.2 et 4.3
  refaits ; AC de la partie 4 cités par `<AC>` (`check:ac --strict` passe sur `04-specialisation`). Reste : le
  sujet d'épreuve de R4.DWeb-DI.06 à refaire (il évalue encore la configuration Nginx passée au S3), ceux de
  R4.DWeb-DI.07 et R4.DWeb-DI.08 à ajuster (voir leur en-tête) ; les séances de R4.DWeb-DI.05 hors livre (7 h, avec
  l'équipe de création) ; les mentions historiques des anciens chemins dans `docs/` (analyses, plan de révision IA).
- [x] **Lot 4 · S5** : codes de la partie 5 au PN 2027 (R5.DWeb-DI.07 à R5.DWeb-DI.10, avec les collisions de
  codes : R5.DWeb-DI.07 était les dispositifs, R5.DWeb-DI.08 l'hébergement et la cybersécurité) et plans de séances
  aux heures et TP du PN (130 h) ; barre latérale par ressource (un groupe peut réunir plusieurs dossiers) ;
  section 5.6 « Intégrer l'IA » (R5.DWeb-DI.08, AC34.05 : choisir un modèle, distant ou local, contexte et agents,
  confidentialité et coûts) ; « Architecture full stack » (R5.DWeb-DI.07) : « MVC et patrons » (5.2.4), « Tests et
  documentation générés par l'IA » (5.2.5), authentification forte déplacée de la cybersécurité (5.3.7 → 5.2.6) ;
  « Déploiement continu » (R5.DWeb-DI.10) : « L'IA dans la chaîne de livraison » (5.3.8, AC34.04), « Médias lourds
  et services en ligne (SaaS) » (5.3.9, la section de 3.7.3 réduite à un renvoi), tests de bout en bout venus du S6
  (6.1.1 → 5.3.10, décision D5) ; dispositifs interactifs (R5.DWeb-DI.09) en section 5.8 (5.1.5-5.1.6 → 5.8.1-5.8.2),
  TP de réalité virtuelle resserré à 17 h ; compléments 5.7 (5.1.2-5.1.4, 5.1.7-5.1.8, 5.3.1-5.3.3 → 5.7.1 à 5.7.8,
  badge « Complément ») ; tous ces déplacements redirigés, progression et quiz conservés ; SAÉ 5.DWeb-DI.01
  recodée, « La boucle UX du projet » (5.4.0, AC31.01 à AC31.03, AC34.06), encarts PAÉ 5.11 et 5.14 ; ateliers
  recodés par ressource (11, 12, 21, 22 : full stack ; 24 : déploiement continu ; 31 à 34 : un au choix pour les
  dispositifs ; 13 et 23 : compléments), **sans renumérotation** (les numéros 1x, 2x, 3x suivent les ressources du
  PN 2022) ; « Réactiver » 5.3 refait (5.7 pour la sécurité) ; sujets d'épreuve du S5 renommés (rotation des codes)
  et annotés ; AC de la partie 5 cités par `<AC>` (`check:ac --strict` passe sur `05-autonomie-professionnelle`).
  Reste : le sujet de R5.DWeb-DI.10 à ramener à 2 h et à recentrer (il évalue encore OWASP, CSP et cryptographie,
  passés au S4 ou en compléments), celui de R5.DWeb-DI.07 à ajuster (injection et ORM sortis de la ressource), pas
  de sujet pour R5.DWeb-DI.08 et R5.DWeb-DI.09 (évaluation sur production) ; les applications mobiles de
  R5.DWeb-DI.09 sans chapitre ; l'index du S6 seulement retouché (plus de 6.1.1), son plan passe au lot 5 ; les
  mentions historiques des anciens numéros dans `docs/` (analyses du PN, plan de révision IA).
- [x] **Lot 5 · S6 et PAÉ** : code de la partie 6 au PN 2027 (R6.DWeb-DI.02, 38 h → R6.DWeb-DI.03, 20 h sans
  TP) et plan de séances aux heures du PN (tests 7 h, réalité augmentée 7 h, « 3D, jeux vidéo » 1 h par renvoi à
  4.4.3, 5.8.1 et à l'atelier 31, microservices 5 h) ; préparation du stage et atelier PAÉ décrits à part, sur
  les heures de la SAÉ et de la démarche PAÉ (volume local) ; aucun déplacement de page ; badges et notes des
  chapitres recodés (6.3.2 porte le badge STAGE.DWeb-DI) ; stage final passé de la « démarche portfolio » aux
  PAÉ 6.11 (Concevoir) et 6.14 (Développer) : cinq critères du PN, qui/quand/quoi/où puis pourquoi/comment,
  distinction avec le portfolio de présentation (PPP), traces par AC pour les douze AC du stage ; AC
  d'Entreprendre du PN 2022 remplacés un par un (pilotage → AC31.05, qualité → AC31.06, projet d'entreprise et
  défense d'un projet → AC31.04 ; l'ancien AC d'hébergement, AC34.05, → AC34.04 dans l'exercice, devenu
  « piloter des outils IA ») ; quiz conservés (même identifiant, question reformulée sans code) ; page de
  prologue « Le PAÉ : des traces aux preuves » (0.6) et renvois depuis les encarts PAÉ des SAÉ, les
  introductions de partie, la veille, le stage du S4 et la séance DW2 (portfolio de présentation) ; carte du
  parcours (S6 et STAGE.DWeb-DI), carte de progression (Partie 6), spirales (lignes S6), glossaire (PAÉ) ;
  AC de la partie 6 cités par `<AC>` (`check:ac --strict` passe sur `06-vers-le-metier` ; plus aucun AC35 dans
  les pages). Reste : pas de sujet d'épreuve pour R6.DWeb-DI.03 (évaluation sur production) ; AC34.05 sans
  chapitre au S6 (renvoi à 5.6) ; les codes du PN 2022 cités à dessein dans les annexes de correspondance,
  qui empêchent `check:ac --strict` sur tout `src/content/docs` (à baliser au lot 6) ; la rubrique « Traces
  pour le PAÉ » existe dans toutes les SAÉ mais n'a pas de gabarit commun.
- [x] **Lot 6 · Finitions** : codes du PN 2022 cités à dessein dans les annexes de correspondance balisés par
  `<AC code="…" pn="2022" />` (code vérifié dans `src/data/correspondance-pn.ts`, intitulé de 2022 en infobulle
  et pour les lecteurs d'écran), et `check:ac --strict` dans la CI, étape rapide avant le build ; spirales
  complétées des chapitres des lots 2 à 5 (3.3.7, 3.8.1 à 3.8.4, 5.2.4, 5.4.0, 5.7.4, 5.8.2, 0.6), glossaire
  (RGAA, RGESN, écoconception, jeton de design, lockfile, codage créatif, ADR, RAG, flag de fonctionnalité,
  test utilisateur ; renvois vers 3.3.7, 3.8.2, 4.1.6, 5.2.4, 5.6) ; « Réactiver » des groupes 3.8, 5.6 et 5.8 ;
  boîte à outils (et son PDF) recalée sur la structure 2027 (RGAA, écoconception, outillage, tests de bout en
  bout, CI au S5) ; cartes de l'accueil et chiffres de ce README recomptés par `npm run chiffres`
  (`scripts/chiffres-livre.mjs`) ; `npm run check:numeros` (`scripts/check-numeros.mjs`, dans la CI) compare
  les numéros de chapitre cités en texte aux pages ; annexes de correspondance et couverture passées à l'état « fait » ;
  relecture croisée des chapitres (dont les encarts PAÉ de Concevoir dans les SAÉ : 2.11, 3.11, 4.11) ;
  sujets d'épreuve refaits au PN 2027 dans `docs/enseignant/` : R3.11 (nouveau, 1 h 50), R3.DWeb-DI.12,
  R3.DWeb-DI.13, R3.14, R4.DWeb-DI.06 (1 h 30), R4.DWeb-DI.07 (2 h, sans le groupe 4.4), R4.DWeb-DI.08
  (2 h), R5.DWeb-DI.07 (2 h 20) et R5.DWeb-DI.10 (1 h 50, recentré sur le déploiement continu) ; grilles
  d'évaluation sur production pour R5.DWeb-DI.08 et R6.DWeb-DI.03 (celle de R5.DWeb-DI.09 est dans 5.8.2) ;
  séances FS6 à FS8 du S5 réordonnées (5.2.3 avant l'atelier 12, qui la demande) ; « Réactiver » 5.2 posé en
  tête de 5.2.4, premier chapitre du dossier dans la barre latérale.
  Reste : voir « Bilan du passage » ci-dessous.

#### Bilan du passage au PN 2027

Le livre suit le PN 2027 sur les six semestres : chaque ressource C4 du parcours DWeb-DI (et R3.11, R3.14 du tronc
commun) a ses chapitres et un plan de séances aux heures et TP du PN ; les SAÉ sont recodées, avec leurs encarts
PAÉ ; tous les AC sont cités par `<AC>` avec leur intitulé 2027, et la CI refuse un code en texte brut. Les pages
déplacées (27 lignes dans `src/data/chemins-deplaces.ts`) redirigent et gardent la progression et les quiz des
étudiants ; l'édition PN 2022 reste en ligne sous `/2022-2026/`, inchangée. Les numéros de chapitre ont des
trous (aucun ancien numéro n'est réutilisé : 4.3 commence à 4.3.2, 5.1 ne garde que 5.1.1, 5.3 commence à 5.3.4).
L'ordre de lecture suit la progression pédagogique et non les numéros : le groupe « Architecture full stack » se lit
5.1.1, 5.2.4, 5.2.2, 5.2.5, 5.2.3, 5.2.1, 5.2.6 (dépendances justifiées dans l'index du S5). Les compléments 5.7
qu'un atelier demande sont comptés en travail personnel préparatoire, hors des heures encadrées du PN.
Ce qui reste :

- **Sujets d'épreuve** : les sujets du S1 et du S2 (R1.10 à R2.14) ont été revus en décembre 2026
  (R2.11 refait, avec sa page de départ), mais ceux de R2.12 et R2.14 n'ont toujours pas de créneau dans le plan. R4.DWeb-DI.05, R5.DWeb-DI.08, R5.DWeb-DI.09 et R6.DWeb-DI.03 s'évaluent sur production, avec une grille, par choix.
- **Contenus hors livre** : séances de R4.DWeb-DI.05 avec
  l'équipe de création (7 h) ; AC34.05 sans chapitre au S6 (renvoi à 5.6) ; la place des épreuves R2.12 et
  R2.14, hors plan faute d'heures ; écrans de panneaux d'hébergement (cPanel, Plesk) à illustrer par
  l'établissement.
- **Historique** : les analyses datées de `docs/` (`docs/pn-2027/`, `docs/audit-completude.md`, plan de révision
  IA, revue de juillet, bibliothèque du développeur) gardent les codes et chemins de leur date ; un bandeau en tête
  de chacune le signale et renvoie à `src/data/correspondance-pn.ts` et `src/data/chemins-deplaces.ts`.

**Après le passage, la méthode des agents (décembre 2026).** Les SAÉ 2.01, 3.01, 3.03, 4.DWeb-DI.01 et
4.DWeb-DI.02 demandaient un `AGENTS.md` et un agent supervisé sur une branche, sans chapitre qui enseigne
la méthode. « Piloter un agent de code » (3.8.5, R3.11, AC24.05) la donne, sans outil imposé : quoi
confier (tâche bornée, testable, réversible), spécifier et écrire les tests avant, `AGENTS.md` (convention
vérifiée et datée, exemple complet pour la SAÉ 3.01), plan, branche, relecture d'un *diff* en commençant
par les tests, garde-fous, trace et mesure du gain ; son exercice de relecture se fait avec ou sans
agent. Le plan de R3.11 lui donne une séance de TP de 1 h 40 (AV9), prise sur AV2, AV4, AV6 et AV8 (voir
l'index du S3) ; les cinq SAÉ y renvoient. La couverture cite aussi, pour AC14.02, le tableau daté des
familles d'outils IA de 0.5 et, pour AC34.04, MCP dans 5.3.8.

**Évaluer l'IA et outiller l'équipe (décembre 2026).** Un audit des 29 lieux d'évaluation
(`docs/enseignant/audit-evaluation-ia.md`) montrait que l'IA était surtout demandée, peu notée : journal à
2,5-6 % de la note, relecture de code généré absente des grilles de SAÉ, oral sur une partie générée noté
nulle part. Les grilles des SAÉ notent désormais des critères progressifs (déclaration et journal au S1-S2,
`AGENTS.md` et *diff* relu au S3, oral sur une partie générée au S4, combinaison d'outils au S5), sans
changer les totaux ni pénaliser qui n'utilise pas d'IA ; quatre épreuves gagnent une question de relecture
et quatre une variante « IA autorisée + oral ». Huit revues de *diff* d'agent jalonnent le livre du S2 au S5
(`AICodeReview format="diff"`, deux sans défaut grave), et huit autres, d'examen, sont dans
`docs/enseignant/banque-diffs/`. Le [guide IA de l'équipe](src/content/docs/enseignant/02-guide-ia-equipe.mdx)
(espace enseignant) réunit positionnement, progression, oral, démonstration en direct, autoformation et
décisions de rentrée. La [veille offres d'emploi et IA](docs/veille/README.md) (`npm run veille:offres`)
mesure chaque année, sur les offres France Travail, les compétences IA demandées ; le rapport 2026-12 se
limite au référentiel ROME, l'API Offres n'étant pas encore souscrite. L'étude d'un petit modèle de langage
exécuté dans le navigateur est dans `docs/etudes/2026-12-llm-navigateur.md`.

**Les applications mobiles (décembre 2026).** L'atelier 35 « Une application mobile » (R5.DWeb-DI.09, au
choix en DI9, 8 h) fait d'une application React une PWA installable sur Android et iPhone : gestes tactiles,
capteur de mouvement, hors ligne, batterie, VoiceOver et TalkBack, publication hors magasin, coût des magasins
vérifié et daté, fiche d'offre (AC31.04). Capacitor et React Native avec Expo sont des variantes de la note
enseignant. Projet `rallye-patrimoine` (départ et corrigé). Les sujets du S1-S2 ont été revus, le projet court de
R5.DWeb-DI.07 recentré sur sa ressource, et les résultats des revues de *diff* entrent dans la sauvegarde et le
tableau de classe.

**Les deux ressources communes du S1 (décembre 2026).** R1.17 « Transition écologique et numérique responsable »
et R1.18 « Intelligence artificielle » (10 h chacune, sans TP) étaient classées hors périmètre. Elles ont leurs
sections, 1.6 et 1.7, avec un plan de séances et une épreuve chacune (`docs/enseignant/`) : calculateur d'empreinte
aux hypothèses visibles, étude de cas d'une campagne, débat ; modèle minuscule que l'étudiant entraîne et prend en
défaut, critique de contenus générés, mentions à destination du public. Aucun chapitre n'y demande de savoir
programmer : ces ressources sont communes aux trois parcours.

Règles, toujours valables après le passage :

- **Citer les AC par le composant** `<AC code="…" />` (ou `court`) : un code inconnu du PN 2027 fait échouer le
  build. Un code du PN 2022 cité à dessein (correspondance, historique) s'écrit `<AC code="…" pn="2022" />` :
  il est vérifié dans `src/data/correspondance-pn.ts` et affiché avec son intitulé de 2022. `npm run check:ac`
  liste, fichier par fichier, les codes encore cités en texte brut et signale (⚠) ceux qui ne désignent plus le
  même AC en 2027 (« sens changé », « disparu ») ; `-- --strict` sort en erreur s'il en reste (c'est l'étape
  de la CI, sur tout `src/content/docs` et `src/code`), `-- <chemins>` limite le rapport, `-- --lignes` donne
  les numéros de ligne.
- **Ne jamais faire de rechercher-remplacer sur les codes** (ressources ou AC) : ils glissent avec des collisions
  (R1.13, R4.DWeb-DI.06 à .08, AC24.03 et AC24.04…). Partir de `src/data/correspondance-pn.ts`.
- **Déplacer une page** : ajouter la ligne dans `src/data/chemins-deplaces.ts` (voir « Pages déplacées »).
- **Mettre à jour la couverture** (`src/data/couverture-pn-2027.ts`) à la fin du lot : les deux annexes suivent.

### Fait (novembre-décembre 2026, PN 2022)

- **Couverture du PN 2022** : codes et intitulés vérifiés sur le [texte officiel](https://cache.media.education.gouv.fr/file/SP4-MESRI-26-5-2022/15/4/spe617_annexe19_1426154.pdf) ; toutes les ressources C4 du
  parcours DWeb-DI ont leurs chapitres (S1 à S6), avec un plan de séances par ressource dont le total tombe sur
  le volume du PN ; sujets et grilles pour les SAÉ 1.05, 2.03, 3.DWeb-DI.01, 3.DWeb-DI.03, 4.DWeb-DI.01,
  4.DWeb-DI.02 ; TP de réalité virtuelle et 11 ateliers au S5 ; Partie 6 (R6.DWeb-DI.02). Détail :
  annexe Mapping AC ↔ chapitres de l'édition PN 2022 (tag `pn-2022-2026`) et `docs/audit-completude.md`.
- **Livre autoporteur** : aucun renvoi à du matériel externe ; projets de départ et corrigés téléchargeables ;
  installer son poste et labo local (aucun compte d'hébergement requis) ; évaluations par ressource dans
  `docs/enseignant/` (non publiées).
- **Pédagogie** : spirale (encadrés « Réactiver », révision espacée, annexe des spirales, synthèses
  cumulatives) ; positionnement IA pour les modèles récents (`docs/plan-revision-ia.md`) ; 30 principes craft
  indexés d'après les encadrés réels ; relecture par agents de tout le livre ; OWASP Top 10:2025.
- **Technique** : Astro 7, Starlight 0.43, Node 26 ; playgrounds HTML/CSS/TS, React, Vue et Svelte ; quiz à
  identifiant stable ; CI : types, MDX, build, PDF, projets, liens, playgrounds, accessibilité (axe), Lighthouse ;
  déploiement automatique sur o2switch (https://web-a-z.rouages.net).
- **Suivi de classe sans serveur** : sauvegarde de la progression avec identité facultative, tableau de classe
  local (fichiers `.json` ou archive Moodle, indicateurs par chapitre et par étudiant, quiz les plus ratés,
  anonymisation, exports CSV).

### À faire par un humain

Pour les relectures et les essais, un kit prêt à envoyer (une fiche par personne, questions précises, grille
d'observation d'une séance) : [`docs/relecture/`](docs/relecture/README.md).

- [ ] **Protéger la branche `main`** (Settings → Branches ou Rules) : pull request obligatoire et vérification
  `tests` requise. Sans cela, un push direct est déployé sans les tests des playgrounds ni l'audit d'accessibilité.
- [ ] **Relecture par un enseignant**, en priorité des pages ajoutées depuis le 30/11/2026 : 0.5 ; 1.2.4-1.2.5,
  1.5 ; 2.1.5-2.1.6, 2.3.5, 2.6, 2.7, 2.8 ; 3.1.4, 3.2.6, 3.3.5-3.3.7, 3.6, 3.7, 3.8 ; 4.1.5, 4.2.5-4.2.6, 4.3, 4.4,
  4.5 ; 5.2.4-5.2.6, 5.3.4-5.3.10, 5.4.0, 5.4.4, 5.5 (ateliers), 5.6, 5.7.4-5.7.5, 5.8.2 ; 0.6 (PAÉ) ; Partie 6 ; projets du semestre (SAÉ) ; synthèses de partie.
- [ ] **Essayer sur du vrai matériel** les ateliers du S5 vérifiés par simulation : Web Serial, Web MIDI,
  multi-écrans, MediaPipe ; et la réalité virtuelle et augmentée sur casque et téléphone.
- [ ] **Vérifier à l'écran** les libellés d'interface cités de mémoire : volets des DevTools en français,
  « Immersive Web Emulator », chemins des réglages GitHub, accès SSH sur l'hébergement de TP.
- [ ] **Décisions de rentrée, propres à chaque IUT** : npm 11 sur les postes (npm 10 échoue sur le projet
  NestJS) ; pour l'atelier 24, plateforme avec crédits éducation ou machine de l'établissement (les deux
  voies sont déroulées dans la page).
- [ ] **Décider en équipe** la variante « IA autorisée + oral » des épreuves R3.DWeb-DI.12, R4.DWeb-DI.07,
  R5.DWeb-DI.07 et R5.DWeb-DI.10 (oral de 20 min, second examinateur), et rejouer les nouvelles questions de
  relecture sur la variante distribuée.
- [ ] **Veille des offres** : abonner l'application francetravail.io à l'API « Offres d'emploi v2 », puis lancer
  `npm run veille:offres` (voir `docs/veille/README.md`).
- [ ] **Chaque rentrée, revérifier les outils IA** : le tableau d'exemples des familles d'outils (0.5, daté),
  la révision de la spécification MCP citée en 5.3.8 et la liste des outils qui lisent `AGENTS.md` (3.8.5).
- [ ] **Atelier 35 (application mobile)** : régler sur de vrais téléphones les seuils du balayage et de la
  secousse ; prévoir un serveur HTTPS où chaque binôme publie son `dist/` ; revérifier chaque rentrée le coût
  et les règles des magasins et le statut d'Expo Go sur iOS (datés du 21/12/2026).
- [ ] **Tableau de classe** : l'essayer sur une vraie archive Moodle de l'établissement (noms de dossiers selon
  la version et la langue de Moodle, remises multiples, identité masquée) et faire valider la mention RGPD de la
  page par le délégué à la protection des données.
- [ ] **Petit modèle dans le navigateur (`ModeleLocal`)** :
  - lancer **une fois** le workflow « Déployer le modèle local » (onglet Actions), puis ouvrir
    `https://web-a-z.rouages.net/modeles/LICENSE-granite.txt` et charger le modèle depuis la page 0.4 ;
  - demander au support o2switch si une salle entière (30 postes × 237 Mo en quelques minutes) passe sans
    limitation de débit ; sinon, précharger le modèle (fichier sur le lecteur réseau) ;
  - voir avec la DSI : dépôt du `.gguf` sur un lecteur réseau, passage des `.gguf` par le proxy (taille, type
    `application/octet-stream`, filtrage), profils effacés à la déconnexion (le cache du navigateur repart alors
    de zéro à chaque séance) ;
  - essayer sur Firefox, Safari (macOS et iPhone) et un téléphone Android : seul Chromium a été testé.
- [ ] **Partie 7** :
  - faire relire 7.2.3 (travail en indépendant) par un·e juriste ou un·e collègue de gestion, d'abord la clause de
    cession et le devis corrigé, puis les paragraphes de droit de 7.2.1, 7.2.2 et 7.2.4 ;
  - **en janvier et en juillet**, mettre à jour `src/data/independant.ts` (taux, seuils, pénalités), puis les
    montants de 7.2.2 (gratification de stage, Smic, apprentissage) ;
  - **à chaque rentrée**, revérifier les numéros d'aide en tête de 7.1.3 et y ajouter le service de santé étudiante
    de l'établissement ; compléter 7.2.1 avec les années ouvertes à l'alternance.
- [ ] **Sections 1.6 et 1.7** :
  - faire relire par la personne qui enseigne le droit « Ce que le droit impose » et le tableau des mentions
    (1.7.3), les allégations environnementales (1.6.2) et les questions C2 et C3 de `r1-18-examen.md` ;
  - **à chaque rentrée**, réactualiser les chiffres listés en fin de note enseignant de 1.6.1 et les facteurs de
    1.6.2 ; suivre la transposition de la directive 2024/825 et l'arrêt de la CJUE C-250/25 ;
  - ajuster les durées de séance après une première année : elles n'ont pas été essayées en classe.
- [ ] **Lecture hors ligne** : l'essayer sur un iPhone et un téléphone Android (seul Chromium a été testé), et
  vérifier après publication qu'une adresse d'exemple reste lisible dans `annexes/cheatsheet-git` (Cloudflare).
- [ ] **Signalements** : essayer un signalement réel.
- [ ] Ses propres fiches de TD et TP, hors livre, à aligner sur la pondération du prologue (oral, modification
  en direct, preuves, journal de décisions, résultat).

### Hors champ (assumé)

- L'AC du PN 2022 sur le nom, l'identité et la forme juridique d'une entreprise (compétence Entreprendre), devenu en partie AC31.04 en 2027 : relève
  des ressources d'entrepreneuriat et de gestion de projet, pas du livre.
- Applications mobiles natives : présentées en ouverture (5.7.1) ; l'atelier 35 traite l'application mobile
  avec les outils du web, pas en Swift ni en Kotlin.

## Contexte

Le livre est né de cours donnés en BUT MMI à l'IUT de Vichy (IUT Clermont Auvergne), notamment de ceux de R2.12
(Intégration, PN 2022 ; R2.11 au PN 2027) au S2. Ces supports ont servi de point de départ mais ne sont **pas nécessaires** : le livre est **autoporteur**.
Chaque exercice, projet ou TP part d'un playground, d'un bloc de code complet ou d'une commande de création de
projet donnés dans la page, et les notes enseignant proposent des plans de séances construits uniquement avec les
chapitres, exercices et playgrounds du livre (par exemple le plan de R2.11 dans l'introduction de la Partie 2).
Un étudiant peut l'utiliser en autonomie, et un enseignant de n'importe quel IUT peut s'en servir tel quel.

## Contribuer

Signalements et propositions bienvenus : voir [CONTRIBUTING.md](CONTRIBUTING.md)
(issue « Signaler une erreur », vérifications à lancer avant une pull request).

## Licences

- **Contenus** (textes des pages, exercices, quiz, notes enseignant, glossaire, `docs/`, logo) :
  [CC BY-SA 4.0](LICENSE-CONTENU.md) — réutilisables en cours, avec attribution et partage dans les mêmes conditions.
- **Code** (composants, scripts, configuration) **et exemples de code** (blocs de code, `src/code/`) : [MIT](LICENSE).
- Exceptions (citations, dépendances npm, dont wllama sous licence MIT, et les poids du modèle Granite 4.0 350M
  d'IBM sous licence Apache 2.0, servis depuis `/modeles/` avec leur licence) : voir [LICENSE-CONTENU.md](LICENSE-CONTENU.md).
