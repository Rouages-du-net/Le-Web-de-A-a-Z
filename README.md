# Le Web de A à Z

**Parcours interactif du développement web — BUT MMI, parcours DWeb-DI**

Un livre-site couvrant les 5 semestres du développement web en BUT Métiers du Multimédia et de l'Internet : du premier `<h1>` au déploiement en production. Aligné avec le PPN national, à double lecture étudiant/enseignant, avec une intégration progressive et raisonnée des LLM.

## Chiffres clés

- **77 pages** de contenu (~12 200 lignes MDX)
- 🎮 **41 playgrounds** interactifs (Sandpack — code modifiable dans le navigateur)
- 🧩 **57 quiz prédictifs**
- 🤖 **15 activités LLM** (progression Découverte → Expert)
- 📖 **30 principes craft** (P01–P30) issus de 8 livres de référence
- 👨‍🏫 **Notes enseignant** sur chaque chapitre (timing, erreurs fréquentes, barèmes)
- 📎 **7 annexes** : glossaire (50 termes), cheatsheets CSS/JS/Git, mapping AC ↔ chapitres, legacy vs moderne, bibliothèque du développeur

## Stack technique

| Outil | Rôle |
|---|---|
| [Astro 5](https://astro.build) + [Starlight](https://starlight.astro.build) | Générateur de site (SSG) et thème documentation |
| React 19 | Composants interactifs (playgrounds, quiz) |
| [Sandpack](https://sandpack.codesandbox.io/) | Éditeurs de code exécutables dans le navigateur |
| Tailwind 4 (via `@tailwindcss/vite`) | Utilitaires CSS |

## Démarrage

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # build de production dans dist/
npm run preview    # prévisualiser le build
```

## Déploiement (o2switch)

Le site est 100 % statique : `npm run build` produit `dist/`, à déposer à la racine du sous-domaine (`.htaccess` inclus).
Le workflow `.github/workflows/deploy-o2switch.yml` le fait automatiquement par FTP à chaque push sur `main`.

| Réglage GitHub (Settings → Secrets and variables → Actions) | Type | Rôle |
|---|---|---|
| `FTP_SERVER`, `FTP_USERNAME`, `FTP_PASSWORD` | secret | compte FTP cPanel limité au dossier du sous-domaine |
| `SITE_URL` | variable | URL publique (défaut : `https://web-a-z.rouages.net`) |
| `FTP_SERVER_DIR` | variable | dossier distant (défaut : racine du compte FTP) |
| `UMAMI_SCRIPT_URL` | variable | ex. `https://stats.exemple.fr/script.js` |
| `UMAMI_WEBSITE_ID` | variable | identifiant du site dans Umami |

### Statistiques Umami

Le script Umami n'est ajouté que si `UMAMI_SCRIPT_URL` **et** `UMAMI_WEBSITE_ID` sont définis au build,
et il ne compte que le domaine de `SITE_URL` (pas `localhost`). En local :

```bash
UMAMI_SCRIPT_URL=https://stats.exemple.fr/script.js UMAMI_WEBSITE_ID=xxxx npm run build
```

Événements envoyés : `playground-reset`, `playground-console`, `playground-fullscreen`,
`playground-codesandbox` et `quiz-answer` (propriétés `result` = correct/incorrect et `question`).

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

## Structure

```
src/
├── content/docs/
│   ├── 00-prologue/              # Philosophie, carte du parcours, contrat IA
│   ├── 01-fondations/            # S1 — HTML, CSS, JS premiers pas (15 pages)
│   ├── 02-integration-maitrisee/ # S2 — Grid, JS événementiel, Git, a11y (12 pages)
│   ├── 03-front-moderne/         # S3 — Composants, frameworks, REST, RSC (12 pages)
│   ├── 04-specialisation/        # S4 — Tests, sécurité, CI/CD, déploiement (12 pages)
│   ├── 05-autonomie-professionnelle/ # S5 — SSR, PWA, OWASP, projet (14 pages)
│   └── annexes/                  # Glossaire, cheatsheets, mapping AC (7 pages)
├── code/                         # Code des exemples interactifs (un module .ts par page)
├── components/
│   ├── pedagogy/                 # TeacherNote, KeyConcept, CraftPrinciple... (Astro)
│   ├── interactive/              # CodePlayground, PredictionQuiz, BugHunt... (React)
│   └── layout/
└── assets/
docs/
├── integration-craft-principles.md   # Plan des 30 principes P01-P30
├── bibliotheque-developpeur.md       # Avis critiques sur les 8 livres sources
└── RAPPORT-REVUE.md                  # Rapport de la revue qualité complète
```

## Principes éditoriaux

1. **Un concept à la fois** — charge cognitive maîtrisée, théorie et pratique alternées
2. **Le pourquoi avant le comment** — le modèle `event → state → render` appris en vanilla avant les frameworks
3. **Tronc + branches** — concepts framework-agnostic, exemples React/Vue/Svelte côte à côte
4. **LLM structurés, pas interdits** — 5 niveaux d'usage alignés sur la montée en compétence
5. **Les règles sont un début** — P30 clôt le livre sur le jugement, pas l'obéissance

> **Principe fondateur** : ne commitez jamais du code que vous ne comprenez pas — qu'il soit écrit par vous, par un collègue, ou par une IA.

## Feuille de route

- [x] `npm run build` — valider la compilation de bout en bout
- [x] Déploiement sur o2switch (https://web-a-z.rouages.net)
- [x] Remplacer `VOTRE-COMPTE` dans `astro.config.mjs` (editLink, social)
- [ ] Cheatsheets téléchargeables en PDF dans `public/downloads/`
- [ ] Playgrounds Vue/Svelte (liens vers les REPL officiels)
- [ ] Choisir une licence (contenu pédagogique : CC BY-NC-SA suggéré ; code : MIT)

## Contexte

Développé pour l'IUT Clermont Auvergne (site de Vichy). La Partie 2 intègre le matériel réel du cours R2.12 (CM, TD1-TD4, TP1-TP5, mémos JavaScript).
