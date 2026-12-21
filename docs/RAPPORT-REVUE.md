# Rapport de revue qualité — Le Web de A à Z

> **Document historique (25 juillet 2026).** Le livre a été profondément revu depuis : les codes sont ceux
> du PN 2022, les chemins, numéros et comptes (pages, composants) ceux du dépôt à cette date. Le texte n'est
> pas mis à jour ; correspondance des codes dans `src/data/correspondance-pn.ts` (annexe « Du PN 2022 au PN 2027 »), pages déplacées depuis dans `src/data/chemins-deplaces.ts`. Suite : feuille de route du README.

*Revue complète effectuée le 25 juillet 2026 (véracité, cohérence, compréhensibilité, intégrité technique).*

## Méthodologie

14 vérifications systématiques sur les 77 pages MDX, les 15 composants, la configuration Astro, et les documents stratégiques : imports de composants, numérotation des principes craft, cohérence des AC (PPN), références de chapitres, syntaxe des playgrounds, statistiques annoncées, véracité technique, liens internes, URLs de la ProgressionMap, fichiers de configuration, props des composants, assets référencés.

## Problèmes trouvés et corrigés

### Bloquants pour le build (corrigés ✅)

1. **Import manquant** — `04-variables-css.mdx` utilisait `<PredictionQuiz>` sans l'importer. *Corrigé.*
2. **Backtick parasite** — `3.1.1 decomposer.mdx` avait un `\`` orphelin en fin de playground qui aurait cassé le parsing MDX. *Corrigé.*
3. **`src/content.config.ts` absent** — requis par Starlight (Astro 5) pour la collection docs. *Créé.*
4. **Incompatibilité Tailwind 4** — `@astrojs/tailwind` (déprécié pour Tailwind 4) était utilisé comme intégration ; remplacé par `@tailwindcss/vite` en plugin Vite dans `astro.config.mjs` et `package.json`. *Corrigé.*
5. **`source="readable"` invalide** — le composant `CraftPrinciple` attend `readable-code`. 2 pages corrigées.
6. **Type de prop `number`** — déclaré `number` dans `CraftPrinciple.astro` mais tout le contenu passe `"P01"` (string). Type assoupli en `string`.

### Incohérences de contenu (corrigées ✅)

7. **Numérotation des AC décalée** *(remplacé en novembre 2026 : le mapping a été réécrit sur le PN 2022, voir [l'annexe](../src/content/docs/annexes/mapping-ac-chapitres.mdx) ; la correspondance ci-dessous reposait sur des intitulés inexacts)* — Les index des Parties 2, 3 et 4 utilisaient AC24/AC34 avec un décalage de niveau. Harmonisé avec le mapping annexe (référence) : S1-S2 = niveau 1 (AC14.xx), S3-S4 = niveau 2 (AC24.xx + AC25.02), S5 = niveau 3 (AC34.xx + AC35.xx).
8. **P12 manquant** — « La complexité vient de l'accumulation » (Philosophy of Software Design) prévu au plan mais jamais placé. Ajouté dans 2.2.3 (tableaux/objets), son emplacement prévu.
9. **Mentions « évaluation orale (TD4) » obsolètes** — Le TD4 est devenu un examen sur machine (diagnostic écrit + correction + amélioration). Reformulé dans `grid.mdx` et `event-state-render.mdx` en « question de diagnostic ».
10. **Statistiques périmées** — La home annonçait 56 quiz (réel : 57 après ajout du quiz Set) et « 3 cheatsheets » (réel : 7 annexes). Mis à jour.

### Réutilisations intentionnelles (conservées, documentées)

- **P03** (DRY) apparaît en 1.4.2 (fonctions) et 2.1.4 (variables CSS) — réutilisation pédagogique volontaire.
- **P17** (tests racontent une histoire) en 3.3.2 (API REST) et 4.1.3 (tests) — idem.
- **P19** (programmation délibérée) en 4.1.1 (state management) et 4.2.4 (sécurité) — idem.
- Total : 33 placements pour 30 principes uniques.

## Vérifications de véracité (validées ✓)

| Affirmation | Verdict |
|---|---|
| Syntaxe Svelte 5 (`$state`, `onclick={}`) | ✓ Correcte (runes Svelte 5) |
| Core Web Vitals : INP < 200ms bon, > 500ms mauvais | ✓ (INP a remplacé FID en 2024) |
| Codes HTTP (200/201/204/404/500) et sémantique REST | ✓ |
| JWT en cookie HttpOnly, jamais localStorage | ✓ Bonne pratique consensuelle |
| bcrypt cost 10-12 | ✓ Plage recommandée |
| Spécificité CSS (1000/100/10/1) | ✓ Modèle pédagogique standard |
| Cowan 4±1 (charge cognitive), Sweller 1988 | ✓ |
| axe-core détecte ~30-40 % des problèmes | ✓ Fourchette prudente cohérente avec les études Deque |
| OWASP Top 10:2025 (#1 Broken Access Control ; SSRF fusionnée dans A01 ; nouvelles A03 Software Supply Chain Failures et A10 Mishandling of Exceptional Conditions) | ✓ Vérifié sur owasp.org/Top10/2025 |
| jQuery 2006, moment.js déprécié par ses auteurs, `structuredClone` | ✓ |
| Problème N+1 des ORM (101 requêtes pour 100 posts) | ✓ |

## Points d'attention restants (non corrigés, à valider par l'auteur)

1. **`npm run build` jamais exécuté** — La structure est saine et les erreurs évidentes corrigées, mais seul un build réel révélera les problèmes résiduels (versions de dépendances, syntaxe MDX subtile). **Premier chantier après le clonage.**
2. **Ressources PPN « R2.13 », « R3.12 », etc.** — Les codes de ressources cités dans la carte du parcours et les index sont plausibles mais à vérifier contre le PPN officiel de votre IUT (les intitulés varient légèrement selon les versions du programme).
3. **Intitulés exacts des AC** — La numérotation est maintenant cohérente en interne, mais les libellés exacts méritent une vérification contre le référentiel officiel avant usage administratif (HCERES/jury).
4. **`VOTRE-COMPTE`** dans `astro.config.mjs` (editLink + lien GitHub) à remplacer par votre compte réel.
5. ~~**Sandpack et React 19**~~ — sans objet depuis novembre 2026 : Sandpack a été remplacé par un éditeur CodeMirror et un aperçu en iframe.
6. **Pages conceptuelles sans playground** (Docker, CI/CD, microservices, RGPD, veille...) — choix assumé (les quiz suffisent), mais des playgrounds pourraient être ajoutés si un format pertinent émerge.

## Mise à jour état de l'art (août 2026)

Revue complémentaire contre l'écosystème actuel (recherches web août 2026) :

- **Chat vs agent** — Ajout d'une section dédiée en 0.4 (Apprendre avec l'IA) : distinction entre le mode chat (conversation, l'utilisateur garde la main sur ses fichiers — privilégié pour apprendre) et le mode agent (Claude Code, Cursor, Copilot agent — modification directe des fichiers, tests, itération autonome — dominant en entreprise, risqué pour l'apprentissage). Le tableau des 5 niveaux gagne une colonne « Mode » : les agents n'arrivent qu'au niveau Professionnel (S4).
- **Glossaire** — Entrée LLM actualisée (chat vs agent), nouvelle entrée « Agent IA ».
- **React Router v7** (a absorbé Remix) remplace « v6+ » en 3.2.3.
- **Next.js 16** remplace « Next.js 15 » en 5.4.2.
- **Validés sans changement** : syntaxe Svelte 5 (runes), tableau écosystème RSC/Actions (3.3.3, volontairement sans versions), Zustand/Pinia (4.1.1), `node:22-alpine` (LTS maintenue jusqu'en 2027), position « ne pas enseigner Redux ».
- **Ligne éditoriale confirmée** : le livre cite peu de noms de modèles et de versions précises — les concepts (chat vs agent, supervision de diff) vieillissent mieux que les noms de produits.

## État final

- 77 pages MDX · ~12 250 lignes · 41 playgrounds · 57 quiz · 15 activités LLM · 33 principes craft placés (30 uniques)
- 0 import manquant · 0 lien interne cassé · 0 URL ProgressionMap cassée · numérotation AC cohérente
- Prêt pour l'initialisation du dépôt GitHub (`README.md` + `.gitignore` inclus)
