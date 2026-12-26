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

Les codes et les noms de fichiers suivent le PN 2027. Les S1 et S2 ont été renommés au lot 1
(`r1-11-examen.md` est devenu `r1-10-examen.md`, et ainsi de suite ; correspondance dans
`src/data/correspondance-pn.ts`), le S3 au lot 2, le S4 au lot 3 (rotation des codes R4.DWeb-DI.06 à
08 : le front de 2022, `r4-dweb-di-06`, est devenu `r4-dweb-di-07` ; le back, `r4-dweb-di-07`, est
devenu `r4-dweb-di-08` ; le déploiement, `r4-dweb-di-08`, est devenu `r4-dweb-di-06`), le S5 au lot 4
(l'ancien `r5-dweb-di-06` est devenu `r5-dweb-di-07`, l'ancien `r5-dweb-di-08`, `r5-dweb-di-10`).

Au **lot 6**, les sujets des S1 à S5 ont été refaits ou ajustés (S1-S2 en décembre 2026 ; R2.11 refait, avec sa page de départ) : chaque fichier concerné porte la
ligne « Conforme au PN 2027 (lot 6) », cite les AC avec leur libellé exact, ne pose que des questions
rattachées à un chapitre du livre, et tient dans la séance prévue par le plan de la partie (l'oral au
poste se passe pendant la partie sur machine). R3.11 Intégration avancée a reçu son sujet. Les
ressources évaluées sur production (R5.DWeb-DI.08, R6.DWeb-DI.03) ont une grille courte ;
R5.DWeb-DI.09 garde la grille de son TP, dans le livre. R4.DWeb-DI.05 Dispositifs interactifs
« créatifs » a reçu sa grille ensuite (décembre 2026).

Colonne « État » : **lot 6** = refait ou ajusté et vérifié au lot 6 ; **inchangé** = sujet antérieur
au lot 6, non revu.

| Sem. | Ressource | Fichier | Format | Durée de composition | IA pendant l'épreuve | État |
|---|---|---|---|---|---|---|
| S1 | R1.10 Intégration | [r1-10-examen.md](r1-10-examen.md) | Papier (prédiction CSS) + intégration sur machine + oral au poste | 1 h 40, oral pendant B (IN15 : 2 h) | Non | Lot 6 (revu) |
| S1 | R1.11 Développement Web | [r1-11-examen.md](r1-11-examen.md) | Papier (trace, prédiction JS) + programmation DOM sur machine + oral | 1 h 50, oral pendant B (DW11 : 2 h) | Non | Lot 6 (revu) |
| S1 | R1.12 Hébergement | [r1-12-examen.md](r1-12-examen.md) | Papier (droits, URL, DNS, journaux) + réparation d'un serveur Apache ou Caddy + oral | 1 h 30, oral pendant B (HB8) | Non | Lot 6 (revu) |
| S1 | R1.17 Transition écologique et numérique responsable | [r1-17-examen.md](r1-17-examen.md) | Papier (climat et limites planétaires, bilan d'une campagne à calculer, choix de médias et allégation à réécrire) | 1 h (ER8) | Non | Nouveau (déc. 2026) |
| S1 | R1.18 Intelligence artificielle | [r1-18-examen.md](r1-18-examen.md) | Papier (familles d'IA, modèle qui compte les mots, communiqué à critiquer, mentions) | 1 h (IA7) | Non | Nouveau (déc. 2026) ; C2 et C3 à relire par l'enseignant de droit |
| S2 | R2.11 Intégration | [r2-11-examen.md](r2-11-examen.md) | Papier (Grid, animations, empilement, variables, responsive) + audit et correction d'une page fournie, d'après une maquette en zones + oral | 1 h 30, oral pendant B (I10) | Non | Lot 6 (refait) |
| S2 | R2.12 Développement Web | [r2-12-examen.md](r2-12-examen.md) | Papier (TypeScript, tri, récursion, SQL) + API Express/SQLite à compléter + oral | 2 h 20, oral pendant B (hors plan, faute d'heures) | Non | Lot 6 (revu) |
| S2 | R2.14 Hébergement | [r2-14-examen.md](r2-14-examen.md) | Papier (sous-réseaux, cache, clés, statistiques) + labo hôtes virtuels, droits, journaux + oral (panneau d'hébergement) | 1 h 55, oral pendant B (hors plan, faute d'heures) | Non | Lot 6 (revu) |
| S3 | R3.11 Intégration avancée | [r3-11-examen.md](r3-11-examen.md) | Papier (Sass, Tailwind, contrastes) + audit et correction d'une page fournie + oral (correction « proposée par une IA » à juger) | 1 h 50, oral pendant B (AV9 : 2 h) | Non | Lot 6 (nouveau) |
| S3 | R3.DWeb-DI.12 Développement front et événementiel | [r3-dweb-di-12-examen.md](r3-dweb-di-12-examen.md) | Papier (état, médias, Command, Strategy) + tableau de bord React accessible + oral | 2 h 20, oral pendant B (F10 : 2 h 30) | Non (variante « IA autorisée + oral ») | Lot 6 |
| S3 | R3.DWeb-DI.13 Développement back | [r3-dweb-di-13-examen.md](r3-dweb-di-13-examen.md) | Papier (classes, middlewares, SQL, table des transitions, patrons) + audit des droits d'une API, pagination, statistiques + oral | 2 h 20, oral pendant B (B10 : 2 h 30) | Non | Lot 6 |
| S3 | R3.14 Déploiement de services | [r3-14-examen.md](r3-14-examen.md) | Étude de cas (hébergement, dimensionnement, WordPress) + zone DNS, diagnostic, `.htaccess` et droits + oral de conseil | 1 h 45 + 15 min d'oral (D11 : 2 h) | Non | Lot 6 |
| S4 | R4.DWeb-DI.05 Dispositifs interactifs « créatifs » | [r4-dweb-di-05-grille.md](r4-dweb-di-05-grille.md) | Évaluation sur production : série générative, prototype jouable à deux entrées, dossier « trois pistes », oral avec modification en direct | Livrables + 8 min d'oral par binôme (C6) | Oui pour produire, non à l'oral | Nouveau (déc. 2026) |
| S4 | R4.DWeb-DI.06 Déploiement de services | [r4-dweb-di-06-examen.md](r4-dweb-di-06-examen.md) | Papier + labo : conteneuriser une API, déploiement par versions et retour arrière, table de mots de passe volée + oral | 1 h 30, oral pendant B (D6) | Non | Lot 6 |
| S4 | R4.DWeb-DI.07 Développement front | [r4-dweb-di-07-examen.md](r4-dweb-di-07-examen.md) | Papier (store, Web Vitals, semver, dépendances, paquet suggéré par une IA) + « tests d'abord » sur un code défectueux et son `package.json` + oral | 2 h, oral pendant B (F6) | Non (variante « IA autorisée + oral ») | Lot 6 |
| S4 | R4.DWeb-DI.08 Développement back | [r4-dweb-di-08-examen.md](r4-dweb-di-08-examen.md) | Papier (couches, N+1, transaction, DTO NestJS, XML, styles d'API) + découpage en couches d'une API, transaction, adaptateur XML, tests + oral | 2 h, oral pendant B (B7) | Non | Lot 6 |
| S5 | R5.DWeb-DI.07 Architecture full stack | [r5-dweb-di-07-examen.md](r5-dweb-di-07-examen.md) (R5.DWeb-DI.06 au PN 2022) | Papier (architecture, disponibilité, idempotence, MVC dans NestJS, tests générés et mutation) + refonte en tâches asynchrones idempotentes + oral avec contrainte qui change | 2 h 20, oral pendant B (FS14 : 2 h 30) | Non (variante « IA autorisée + oral ») | Lot 6 |
| S5 | R5.DWeb-DI.07 Architecture full stack (variante) | [r5-dweb-di-07-projet-court.md](r5-dweb-di-07-projet-court.md) (R5.DWeb-DI.05 au PN 2022) | **Projet court en binôme** (client React, Vue ou Svelte en modules, WebSocket avec reconnexion et rattrapage, tests générés vus en échec ; AC34.01, AC34.04, AC34.06) puis épreuve individuelle. PWA, onglets ARIA et bundle passés en extensions facultatives hors barème | 2 × 4 h de projet (FS11) ; 1 h individuelle (FS14) | Oui pour le projet, non pour l'épreuve individuelle | Recentrée (déc. 2026) |
| S5 | R5.DWeb-DI.08 Exploitation de modèles IA | [r5-dweb-di-08-grille.md](r5-dweb-di-08-grille.md) | Évaluation sur production : banc et fiche de décision, route relais testée, fiche « données, AI Act, coûts », oral de défense | Livrables + 10 min d'oral | Oui pour produire, non à l'oral | Lot 6 (grille) |
| S5 | R5.DWeb-DI.09 Dispositifs interactifs | Dans le livre : 5.8.2 « TP : une expérience en réalité virtuelle » (sujet, critères d'acceptation, « Grille d'évaluation (sur 100, pondération du prologue) ») | Projet en équipe (17 h au plan, 20 h dans sa version complète), rendu évalué en DI8 | 17 h | Selon la grille du TP | Pas de fichier : la grille du chapitre suffit |
| S5 | R5.DWeb-DI.10 Déploiement continu | [r5-dweb-di-10-examen.md](r5-dweb-di-10-examen.md) (R5.DWeb-DI.08 au PN 2022) | Papier (Dockerfile, Playwright, IA dans la CI, médias, CDN, sonde) + mise en production : image, journal et sonde, tests de bout en bout, CI/CD + oral | 1 h 50, oral pendant B (DC10 : 2 h) | Non (variante « IA autorisée + oral » : oral doublé) | Lot 6 |
| S6 | R6.DWeb-DI.03 Développement Web et dispositif interactif | [r6-dweb-di-03-grille.md](r6-dweb-di-03-grille.md) | Évaluation sur production : suite de tests du projet (Q2-Q3), mini-projet de RA (R2-R3), service extrait en option (L2), oral au poste | Séances du plan + 10 min d'oral | Oui pour produire, non à l'oral | Lot 6 (grille) |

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
  preuves 20 %, journal 15 %). Les évaluations sur production (grilles de R4.DWeb-DI.05, R5.DWeb-DI.08 et
  R6.DWeb-DI.03, TP de R5.DWeb-DI.09) autorisent aussi l'IA pour produire, jamais pendant l'oral.
  Quatre épreuves du S3 au S5 (R3.DWeb-DI.12, R4.DWeb-DI.07, R5.DWeb-DI.07, R5.DWeb-DI.10) ont une
  **variante « IA autorisée + oral »**, au choix de l'équipe : partie B faite avec les outils de
  l'établissement et ramenée à /6, oral porté à /8 et à 20 minutes (expliquer un bloc désigné,
  le modifier en direct sans assistant, dire ce qui a été refusé à l'outil et comment on l'a vu).
- **Des preuves exigées** : une correction sans preuve exécutée (test, requête, sortie de commande)
  ne rapporte que la moitié des points.
- **Des règles de plafonnement** communes : un code que l'étudiant ne sait pas expliquer plafonne la
  note à 10/20 ; une page non utilisable au clavier plafonne la partie concernée.
- **Chaque corrigé a été exécuté** : code compilé (`tsc` strict), tests passés (Vitest, jsdom,
  Chromium, Playwright), serveurs (Apache 2.4, Nginx 1.24, Caddy 2) et images Docker éprouvés dans un labo, zones
  DNS validées par `named-checkzone`. Les fichiers disent ce qui a été vérifié et avec quelles
  versions. Plusieurs défauts trouvés en préparant les corrigés sont gardés comme questions d'oral.

## Évaluer l'usage de l'IA

- [audit-evaluation-ia.md](audit-evaluation-ia.md) : où le livre note l'usage de l'IA (journal,
  `AGENTS.md`, relecture d'un code généré, oral d'explication, déclaration d'usage), où il le
  demande seulement, et ce qui a été ajouté aux grilles des SAÉ et aux épreuves.
- [banque-diffs/](banque-diffs/) : des *diffs* d'agent à relire, avec leurs corrigés, pour les
  questions de relecture des oraux et la démonstration en classe.
- Sur le site, la page de l'espace enseignant « Guide IA de l'équipe pédagogique »
  (`src/content/docs/enseignant/02-guide-ia-equipe.mdx`) : positionnement, progression, oral
  d'explication, démonstration en direct, parcours de formation, décisions de rentrée.

## Conseils d'usage

1. **Rejouez le corrigé avant chaque session**, sur les postes de l'épreuve : versions de Node, des
   paquets et des serveurs changent. Les `package.json` des sujets donnent des plages de versions ;
   installez les dépendances **avant** l'épreuve et copiez `node_modules` sur les postes, pour ne
   pas dépendre du réseau.
2. **Choisissez une variante** et recalculez ses réponses (chaque fichier dit comment : DevTools,
   calculateur du livre, `named-checkzone`, navigateur). Ne distribuez jamais une variante que vous
   n'avez pas exécutée.
3. **Organisez l'oral** : 10 minutes par étudiant, au poste, pendant la partie sur machine (15 pour
   R3.14). Au-delà de huit ou neuf étudiants par surveillant, prévoyez un second examinateur, ou
   l'oral au début de la séance suivante. Changez les questions d'un étudiant à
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
