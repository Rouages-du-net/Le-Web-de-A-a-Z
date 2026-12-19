# Évaluations du livre : espace enseignant

Ce dossier contient les épreuves du livre, une par ressource principale du parcours DWeb-DI :
sujets complets, matériel de départ, réponses attendues, barèmes et variantes. Il sert aux
enseignants qui utilisent le livre, à l'IUT où il est écrit comme ailleurs.

## Règle de confidentialité

- **Le contenu d'examen ne va jamais sur le site**, ni dans une `<TeacherNote>` : les notes
  enseignant sont dans le HTML de chaque page (le bouton « Notes enseignant » ou `?enseignant=1`
  les affiche). Une note peut **renvoyer** à un fichier de ce dossier, sans en reprendre le
  contenu (README du dépôt, section « Mode enseignant »).
- **Ce dossier n'est pas publié sur le site** (Astro ne publie que `src/`), **mais le dépôt est
  public**. Un étudiant qui cherche peut lire ces fichiers sur GitHub. Conséquences pratiques :
  - utilisez systématiquement une **variante** (chaque fichier en propose plusieurs) et changez les
    valeurs numériques ; les épreuves sont conçues pour que connaître le sujet ne suffise pas
    (prédiction sur papier, modification en direct, oral) ;
  - pour un sujet tout à fait confidentiel, copiez le fichier dans un espace privé de votre
    établissement et modifiez-le là ; ne proposez pas vos versions locales en pull request.
- Ne mettez dans ce dossier **aucune donnée d'étudiant** (notes, copies, noms).

## Index des évaluations

Les codes et les noms de fichiers des S1 et S2 suivent le PN 2027 (lot 1 du passage au PN 2027 :
`r1-11-examen.md` est devenu `r1-10-examen.md`, et ainsi de suite ; correspondance dans
`src/data/correspondance-pn.ts`). Ceux du S3 suivent le PN 2027 depuis le lot 2 (`r3-12-examen.md`
est devenu `r3-dweb-di-12-examen.md` ; les fichiers de R3.DWeb-DI.13 et R3.14 gardent leur nom, leur
en-tête signale ce qui change). Ceux du S4 suivent le PN 2027 depuis le lot 3 : les codes
R4.DWeb-DI.06 à 08 ont tourné (le front de 2022, `r4-dweb-di-06`, est devenu `r4-dweb-di-07` ; le
back, `r4-dweb-di-07`, est devenu `r4-dweb-di-08` ; le déploiement, `r4-dweb-di-08`, est devenu
`r4-dweb-di-06`), et l'en-tête de chaque fichier dit ce qui est à revoir. Ceux du S5 suivent le PN
2027 depuis le lot 4 (rotation des codes : l'ancien `r5-dweb-di-06` est devenu `r5-dweb-di-07`,
l'ancien `r5-dweb-di-08`, `r5-dweb-di-10`). Le S6 n'a jamais eu de sujet dans ce dossier : au lot 5,
R6.DWeb-DI.02 (38 h) est devenue R6.DWeb-DI.03 (20 h, sans TP), évaluée sur production (voir le
tableau). R3.11 Intégration avancée, nouvelle au PN 2027, et R4.DWeb-DI.05 Dispositifs
interactifs « créatifs » n'ont pas encore de sujet.

| Sem. | Ressource | Fichier | Format | Durée de composition | IA pendant l'épreuve |
|---|---|---|---|---|---|
| S1 | R1.10 Intégration | [r1-10-examen.md](r1-10-examen.md) | Papier (prédiction CSS) + intégration sur machine + oral au poste | 1 h 40 + 10 min d'oral | Non |
| S1 | R1.11 Développement web | [r1-11-examen.md](r1-11-examen.md) | Papier (trace, prédiction JS) + programmation DOM sur machine + oral | 1 h 50 + 10 min | Non |
| S1 | R1.12 Hébergement | [r1-12-examen.md](r1-12-examen.md) | Papier (droits, URL, DNS, journaux) + réparation d'un serveur Apache ou Caddy + oral | 1 h 30 + 10 min | Non |
| S2 | R2.11 Intégration | [r2-11-examen.md](r2-11-examen.md) | Examen sur machine (fragments : questions, barème accessibilité, plafond) | 1 h 30 | Non précisé |
| S2 | R2.12 Développement web | [r2-12-examen.md](r2-12-examen.md) | Papier (TypeScript, tri, récursion, SQL) + API Express/SQLite à compléter + oral | 2 h 20 + 10 min | Non |
| S2 | R2.14 Hébergement | [r2-14-examen.md](r2-14-examen.md) | Papier (sous-réseaux, cache, clés, statistiques) + labo hôtes virtuels, droits, journaux + oral | 1 h 55 + 10 min | Non |
| S3 | R3.DWeb-DI.12 Développement front et événementiel | [r3-dweb-di-12-examen.md](r3-dweb-di-12-examen.md) | Papier (état, complexité, échelles) + tableau de bord React accessible + oral | 2 h 25 + 15 min | Non |
| S3 | R3.DWeb-DI.13 Développement back | [r3-dweb-di-13-examen.md](r3-dweb-di-13-examen.md) | Papier (classes, middlewares, SQL, patterns) + audit des droits d'une API, pagination, statistiques + oral | 2 h 25 + 15 min | Non |
| S3 | R3.14 Déploiement de services | [r3-14-examen.md](r3-14-examen.md) | Étude de cas (hébergement, dimensionnement, WordPress) + zone DNS et diagnostic + oral de conseil | 1 h 45 + 15 min | Non |
| S4 | R4.DWeb-DI.06 Déploiement de services | [r4-dweb-di-06-examen.md](r4-dweb-di-06-examen.md) | Papier (Nginx, Bash, droits) + labo Nginx, déploiement par versions et retour arrière + oral. **À refaire** : évalue encore la configuration serveur passée au S3 (voir l'en-tête) | 2 h 15 + 15 min | Non |
| S4 | R4.DWeb-DI.07 Développement front | [r4-dweb-di-07-examen.md](r4-dweb-di-07-examen.md) | Papier (store, Web Vitals, tests, AABB, 3D) + « tests d'abord » sur un code défectueux + oral. À ajuster : questions de 4.4 vers R4.DWeb-DI.05 | 2 h 15 + 15 min | Non |
| S4 | R4.DWeb-DI.08 Développement back | [r4-dweb-di-08-examen.md](r4-dweb-di-08-examen.md) | Papier (couches, hachage, JWT, N+1) + audit, preuve d'exploitation, correction, découpage en couches + oral. À ajuster : authentification et sécurité vers R4.DWeb-DI.06 | 2 h 20 + 15 min | Non |
| S5 | R5.DWeb-DI.07 Architecture full stack | [r5-dweb-di-07-examen.md](r5-dweb-di-07-examen.md) (R5.DWeb-DI.06 au PN 2022) | Papier (architecture, disponibilité, idempotence) + refonte en tâches asynchrones idempotentes + oral avec contrainte qui change. À compléter : MVC (5.2.4), tests générés (5.2.5) | 2 h 20 + 15 min | Non |
| S5 | R5.DWeb-DI.07 Architecture full stack (variante) | [r5-dweb-di-07-projet-court.md](r5-dweb-di-07-projet-court.md) (R5.DWeb-DI.05 au PN 2022) | **Projet court en binôme** (PWA, onglets ARIA, WebSocket) puis épreuve individuelle : prédiction, modification en direct, oral. À recentrer : PWA, accessibilité avancée et bundle sont des compléments (voir l'en-tête) | 2 × 4 h de projet ; 1 h individuelle | Oui pour le projet, non pour l'épreuve individuelle |
| S5 | R5.DWeb-DI.08 Exploitation de modèles IA | Pas de sujet : évaluation sur production (banc d'évaluation, adaptateurs, audit de la fonctionnalité d'IA du projet), voir les notes de la section 5.6 | — | — | Oui |
| S5 | R5.DWeb-DI.09 Dispositifs interactifs | Dans le livre : 5.8.2 « TP : une expérience en réalité virtuelle » (sujet, critères d'acceptation, grille) | Projet en équipe (17 h au plan, 20 h dans sa version complète) | 17 h | Selon la grille du TP |
| S5 | R5.DWeb-DI.10 Déploiement continu | [r5-dweb-di-10-examen.md](r5-dweb-di-10-examen.md) (R5.DWeb-DI.08 au PN 2022) | Papier (CORS, CSP, OWASP, Dockerfile, RGPD) + audit de mise en production (en-têtes, journal, purge, image, CI) + oral. **À refaire en partie** : la sécurité est sortie de la ressource ; durée à ramener à 2 h (voir l'en-tête) | 2 h 25 + 15 min | Non (option locale : oui, avec un oral doublé) |
| S6 | R6.DWeb-DI.03 Développement Web et dispositif interactif | Pas de sujet : évaluation sur production, le mini-projet de réalité augmentée (séances R2-R3) et la suite de tests du projet de l'étudiant (Q2-Q3), voir le plan de la Partie 6 et les notes de 6.1.2 et 6.2.1 | Production en TD sur machines | 5 h et 5 h au plan | Selon les activités IA des chapitres |

Le projet intégrateur du S5 a son barème dans le livre (5.4.1, note enseignant « Projet
intégrateur — barème type »). Le stage de fin de cursus (STAGE.DWeb-DI) et les PAÉ 6.11 et 6.14 sont
évalués par chaque département ; le chapitre 6.3.2 donne les cinq critères du PN et l'exercice
« De la trace à la preuve ».

## Principes communs

Toutes les épreuves suivent la note enseignant du prologue
([Apprendre avec l'IA](../../src/content/docs/00-prologue/04-apprendre-avec-ia.mdx), « Évaluer
quand l'IA écrit du code juste ») :

- **Elles évaluent ce que l'étudiant sait faire seul** : prédire avant d'exécuter, expliquer,
  modifier en direct, prouver. Le code livré pèse peu, parce que c'est ce que les modèles réussissent
  le mieux.
- **Trois temps** dans presque toutes : une partie **sur papier** (prédiction, trace, lecture), une
  partie **sur machine** avec un matériel de départ complet, un **oral au poste** avec une
  modification en direct. Au S5, le poids de l'oral augmente et une **contrainte qui change** teste
  le raisonnement.
- **IA non autorisée pendant l'épreuve**, pour une raison donnée dans chaque fichier ; le livre, MDN
  et les documentations officielles restent autorisés. L'exception est le projet court de R5.07
  (`r5-dweb-di-07-projet-court.md`, ancien R5.05),
  noté selon la pondération du prologue (résultat 15 %, oral 30 %, modification en direct 20 %,
  preuves 20 %, journal 15 %).
- **Des preuves exigées** : une correction sans preuve exécutée (test, requête, sortie de commande)
  ne rapporte que la moitié des points.
- **Des règles de plafonnement** communes : un code que l'étudiant ne sait pas expliquer plafonne la
  note à 10/20 ; une page non utilisable au clavier plafonne la partie concernée.
- **Chaque corrigé a été exécuté** : code compilé (`tsc` strict), tests passés (Vitest, jsdom,
  Chromium), serveurs (Apache 2.4, Nginx 1.24, Caddy 2) et images Docker éprouvés dans un labo, zones
  DNS validées par `named-checkzone`. Les fichiers disent ce qui a été vérifié et avec quelles
  versions. Plusieurs défauts trouvés en préparant les corrigés sont gardés comme questions d'oral.

## Conseils d'usage

1. **Rejouez le corrigé avant chaque session**, sur les postes de l'épreuve : versions de Node, des
   paquets et des serveurs changent. Les `package.json` des sujets donnent des plages de versions ;
   installez les dépendances **avant** l'épreuve et copiez `node_modules` sur les postes, pour ne
   pas dépendre du réseau.
2. **Choisissez une variante** et recalculez ses réponses (chaque fichier dit comment : DevTools,
   calculateur du livre, `named-checkzone`, navigateur). Ne distribuez jamais une variante que vous
   n'avez pas exécutée.
3. **Organisez l'oral** : 10 à 15 minutes par étudiant, au poste, pendant ou après l'épreuve. Prévoyez
   un second surveillant ou une épreuve en deux salles. Changez les questions d'un étudiant à
   l'autre (chaque fichier en propose plus qu'il n'en faut).
4. **Coupez ou filtrez le réseau** si possible (le site du livre et MDN seulement). Si c'est
   impossible, la partie papier et l'oral portent l'évaluation : appliquez strictement la règle
   « code non expliqué ».
5. **Adaptez le framework** : R3.DWeb-DI.12 et R4.DWeb-DI.07 sont corrigés en React (TSX), la branche la plus
   développée du livre ; les énoncés décrivent des comportements, un IUT Vue ou Svelte garde
   l'énoncé et adapte le corrigé.
6. **Labo serveur** : R1.12, R2.14 et R4.DWeb-DI.06 demandent `sudo` sur une machine Linux ou WSL ; chaque
   fichier donne une adaptation (Caddy sous macOS ou Windows, Apache au lieu de Nginx).

## Contribuer

Une erreur dans un corrigé, un barème qui ne fonctionne pas en vrai, une variante qui manque :
ouvrez une issue ou une pull request (voir `CONTRIBUTING.md`), **sans** y joindre de copie
d'étudiant. Gardez le format commun : tableau d'en-tête, conditions et raison de l'interdiction
de l'IA, sujet complet avec son matériel, réponses attendues avec le chapitre, barème critérié,
règles de plafonnement, variantes.
