# Passage au PN LP-BUT MMI 2027 : synthèse et plan

> **Document historique (19 décembre 2026 ; état des lots tenu jusqu'au lot 6).** Les analyses citent
> à dessein les codes du PN 2022 à côté de ceux du PN 2027 : c'est leur objet. Les chemins, numéros de
> chapitre et de ligne du livre sont ceux du tag `pn-2022-2026`, avant le lot 0. Le texte n'est pas mis à
> jour ; correspondance des codes dans `src/data/correspondance-pn.ts` (annexe « Du PN 2022 au PN 2027 »), pages déplacées depuis dans `src/data/chemins-deplaces.ts`. Ce qui reste à faire est dans le README racine (« Ce qui reste »).

> **État.** Les recommandations D1 à D6 ci-dessous ont été retenues. Le lot 0 « Fondations » est fait :
> les données du PN 2027 et la correspondance 2022 → 2027 sont dans `src/data/pn-2027.ts`,
> `src/data/correspondance-pn.ts` et `src/data/couverture-pn-2027.ts` ; elles produisent les annexes
> « Mapping AC ↔ Chapitres » et « Du PN 2022 au PN 2027 ». Le suivi des lots est dans le README
> (« Passage au PN 2027 »). Le lot 1 « S1-S2 » est fait (actions de `02-s1-s2.md` § 5) : la page
> `01-sae-2-03.mdx` y devient `01-sae-2-01.mdx`. Le lot 2 « S3 » est fait (actions S3 de
> `03-dwebdi-s3-s6.md` § 5) : section 3.8 « Intégration avancée » (R3.11), chapitre 3.3.7 « Modéliser une
> interface », configuration du serveur web passée de 4.3.1 à 3.7.3 (R3.14), SAÉ 3.01 et 3.03 ; les
> déplacements sont dans `src/data/chemins-deplaces.ts`. Le SEO reste au S4 (4.1.5) : au PN 2027, il
> relève de R3.06 (Communiquer), pas d'une ressource de développement. Le lot 3 « S4 » est fait (actions S4
> de `03-dwebdi-s3-s6.md` § 5) : section 4.3 « Déployer et sécuriser » (R4.DWeb-DI.06 : déploiement, conteneurs,
> DICP et cryptographie, authentification, sécurité web), « Outiller un projet front » (4.1.6), « Codage créatif »
> (4.4.4), SAÉ 4.DWeb-DI.01 et 4.DWeb-DI.02. Les numéros diffèrent du plan de `03-dwebdi-s3-s6.md` : pour ne
> réutiliser aucun ancien numéro, « Au-delà de REST » est 4.2.7 (et non 4.2.0), l'authentification 4.3.5 et la
> sécurité web 4.3.6. Le lot 4 « S5 » est fait (actions S5 de `03-dwebdi-s3-s6.md` § 5) : section 5.6
> « Intégrer l'IA » (R5.DWeb-DI.08), architecture full stack (R5.DWeb-DI.07 : 5.1.1 et 5.2, dont « MVC et
> patrons » 5.2.4, « Tests et documentation générés par l'IA » 5.2.5, authentification forte 5.2.6), dispositifs
> en 5.8 (R5.DWeb-DI.09), déploiement continu (R5.DWeb-DI.10 : 5.3.4 à 5.3.6, « L'IA dans la chaîne de
> livraison » 5.3.8, « Médias lourds et SaaS » 5.3.9, tests de bout en bout venus du S6 en 5.3.10, décision D5),
> compléments en 5.7 et « La boucle UX du projet » (5.4.0). Les numéros diffèrent du plan : aucun ancien numéro
> n'est réutilisé, d'où les trous de 5.1 et 5.3 ; les ateliers gardent les leurs. Le lot 5 « S6 et PAÉ »
> est fait : R6.DWeb-DI.03 planifiée sur 20 h (0 TP ; préparation du stage et atelier PAÉ hors ressource),
> page de prologue 0.6 « Le PAÉ : des traces aux preuves », section PAÉ 6.11/6.14 du stage final, AC35
> remplacés par AC31.04 à 06, mentions de « portfolio » corrigées. Le lot 6 « Finitions » est fait :
> spirales et glossaire complétés des chapitres nouveaux (3.3.7, 3.8, 4.1.6, 4.3.3-4, 4.4.4, 5.2.4-6,
> 5.3.8-10, 5.4.0, 5.6, 5.7, 5.8, 0.6), « Réactiver » des groupes 3.8, 5.6 et 5.8, boîte à outils et
> aide-mémoire PDF recalés, chiffres du README et de l'accueil comptés par `npm run chiffres`, codes du
> PN 2022 des annexes balisés (`<AC pn="2022">`) et `check:ac --strict` dans la CI, numéros de chapitre
> cités contrôlés par `npm run check:numeros` (CI aussi), relecture croisée des chapitres, sujets d'épreuve
> refaits pour S3 à S5 et grilles de production pour R5.DWeb-DI.08 et R6.DWeb-DI.03 (voir le README pour ce qui reste). Les analyses ci-dessous datent d'avant le lot 0 : les chemins et numéros
> de ligne du livre qu'elles citent sont ceux du tag `pn-2022-2026`.

Analyse du 19/12/2026 du programme national « LP-BUT Métiers du multimédia et de l'Internet », 2027
(annexe 19, 316 p., PDF fourni par l'équipe), comparé au PN 2022 et au livre dans son état du tag
`pn-2022-2026`. Trois analyses détaillées, sourcées page par page :

| Fichier | Contenu |
|---|---|
| [01-competences-et-cadre.md](01-competences-et-cadre.md) | Cadre (LP-BUT, PAÉ, heures), référentiel de compétences, AC de Développer et Concevoir, thèmes transversaux |
| [02-s1-s2.md](02-s1-s2.md) | Ressources et SAÉ du tronc commun S1-S2, contenus non couverts, plans de séances |
| [03-dwebdi-s3-s6.md](03-dwebdi-s3-s6.md) | Parcours DWeb-DI S3-S6, ressource par ressource, arborescence cible du livre, 20 actions |

Les rapprochements entre 2022 et 2027 sont une lecture : le PN 2027 ne contient pas de table de
correspondance officielle. Les croix des tableaux croisés du PDF sont illisibles en texte ; les AC
et les heures viennent des fiches, dont les sommes concordent avec les totaux.

## Ce qui change, en sept points

1. **Quatre compétences au lieu de cinq.** « Entreprendre » disparaît ; ses AC de projet, pilotage
   et qualité passent dans **Concevoir**, qui devient C1 (AC31.04 à AC31.06). Pour DWeb-DI, le
   niveau 3 porte sur Concevoir et Développer. Développer reste C4, mais **beaucoup d'AC changent
   de sens à numéro égal** (AC14.01, AC14.02, AC24.02 à .05, AC34.04, AC34.05). Le livre cite
   344 codes d'AC dans 78 fichiers.
2. **Les codes des ressources glissent, avec des collisions.** Exemples : R1.13 Hébergement devient
   R1.12, et R1.13 désigne désormais Culture scientifique ; en S4, R4.DWeb-DI.06/07/08 passent de
   front/back/déploiement à déploiement/front/back ; R5.DWeb-DI.08 passe de « Hébergement et
   cybersécurité » à « IA ». **Un rechercher-remplacer casserait le livre** : la correspondance se
   fait à la main, avec une table.
3. **L'IA devient structurante** : 315 occurrences contre 0 en 2022. Elle apparaît dès le S1, avec
   R1.18 « Intelligence artificielle » et un AC14.02 sur l'IA en génération de code. Au S5, une
   ressource entièrement nouvelle, **R5.DWeb-DI.08 « Exploitation de modèles IA »** (20 h), porte
   sur le choix de modèles, le local ou le distant, l'enrichissement contextuel, les agents, la
   confidentialité et les coûts (AC34.05). Le livre sait faire travailler avec une IA ; il
   n'enseigne pas à **intégrer** un modèle dans une application.
4. **Le tronc commun S1-S2 bouge peu** : mêmes heures (60 h et 80 h), avec 5 h de TP de plus en
   Intégration S1. S'ajoutent le no-code et le low-code (AC14.06), l'intégration d'une maquette, la
   documentation générée par IA et les panneaux d'hébergement. La SAÉ 2.03 du livre devient la
   SAÉ 2.01, dont le PN donne en exemple… le catalogue que le livre fait construire.
5. **Le S3 est redécoupé à volume égal (300 h).**
   - R3.12 est scindée en R3.11 « Intégration avancée » (15 h : responsive, frameworks CSS, RGAA et
     WCAG, écoconception, IA, maquette contre rendu) et R3.DWeb-DI.12 « Front et événementiel » (20 h).
   - Le back perd le MVC, les sessions et le téléversement, et gagne « automates, états, transitions,
     UML ».
   - R3.14 reçoit la configuration serveur (hôtes virtuels, réécriture, certificats), jusqu'ici au S4.
6. **Le S4 garde du développement (40 h au lieu de 45 h).** La sécurité de base (DICP,
   cryptographie, authentification) et une introduction aux conteneurs descendent du S5 au S4 ;
   apparaissent le codage créatif, PostCSS et yarn.
7. **Le S5 passe de 190 h à 130 h de développement.**
   - Front et back avancés fusionnent dans R5.DWeb-DI.07 « Architecture full stack » (60 h).
   - Les dispositifs interactifs passent de 50 h à 30 h, et le S6 de 38 h à 20 h.
   - La sécurité avancée (OWASP, CSP), le RGPD, les PWA et les Web Workers n'ont plus de ressource.
   - La SAÉ 5 bascule vers l'UX : recherche utilisateur, parcours, tests.

Ce qui ne change pas : 2000 h au total, 600 h de projet, 700 h de TP, les stages (S4, puis 12 à 16
semaines en S6), le texte sur l'alternance. Le « portfolio » devient la **démarche PAÉ** : un PAÉ par
compétence et par semestre, avec cinq critères (résultat, démarche, justification, retour critique,
capacité d'adaptation), distinct du portefeuille du PPP.

## Décisions à prendre avant d'écrire

| # | Question | Recommandation |
|---|---|---|
| D1 | **Calendrier et nom de l'archive.** Le PN ne dit pas dans les pages lues à partir de quand il s'applique. S'il s'applique en 1re année à la rentrée 2027, puis progressivement, des promotions suivront le PN 2022 jusqu'en 2029 : « 2022-2026 » serait inexact dans le bandeau. | Garder l'URL `/2022-2026/` (déjà publiée) mais écrire « Édition PN 2022 » dans le bandeau, sans années. Cela demande de déplacer le tag ; voir aussi la coquille ci-dessous. |
| D2 | **Citations d'AC.** Les mêmes codes n'ont pas le même sens d'une édition à l'autre. | Un fichier de données unique des AC 2027 et un composant `<AC code="AC34.05" />` qui affiche le code et son intitulé : les erreurs deviennent visibles et vérifiables au build. |
| D3 | **Ampleur de la restructuration.** Soit on garde l'arborescence et on corrige les étiquettes, soit on suit l'arborescence cible de l'analyse 03 (section 4). | Suivre l'arborescence cible, avec des redirections pour chaque page déplacée. Prix à payer : la progression des étudiants sur les pages déplacées ne suit pas automatiquement (à traiter par une table de correspondance dans `progress.ts`). |
| D4 | **Matière sans ressource 2027** (OWASP, CSP, RGPD, PWA, Web Workers, publication de composant, ateliers 13 et 23). | La garder, dans une section « Compléments » du S5, utile aux SAÉ et au stage. Rien n'est supprimé. |
| D5 | **Tests.** Tests unitaires (4.1.3) au S4 comme outil de SAÉ, ou au S5 ? Playwright au S5 (R5.10, déploiement continu) ou au S6 ? | Tests unitaires au S4, Playwright au S5 dans la chaîne de déploiement : R6 n'a que 20 h. |
| D6 | **Réductions** de R5.09 (50 h → 30 h) et R6.03 (38 h → 20 h). | Rien à supprimer : le TP de réalité virtuelle est réduit et les ateliers deviennent « au choix » dans les plans de séances. |

**Coquille dans l'archive** : `annexes/mapping-ac-chapitres.mdx`, l. 21, écrit « PN LP-BUT MMI 2022 »,
alors que le PN 2022 dit « B.U.T. ». À corriger en même temps que D1 si le tag est déplacé.

## Plan proposé, par lots (une PR par lot)

| Lot | Contenu | Effort |
|---|---|---|
| 0. Fondations | Table de correspondance 2022 → 2027 (ressources, AC, SAÉ) ; données des AC 2027 et composant `<AC>` ; annexe de mapping refaite ; carte du parcours (C5 → C1) ; lien vers le PN 2027 ; bandeau (D1) ; table de correspondance de la progression si D3 | M-L |
| 1. S1-S2 | Codes et plans de séances ; chapitre « CMS, no-code, low-code » ; atelier « Intégrer une maquette » ; IA en génération de code et en documentation (AC14.02) ; panneaux d'hébergement ; SAÉ 2.01 et 2.03 ; interfaces avec R1.17 et R1.18 | L |
| 2. S3 | Section R3.11 « Intégration avancée » (RGAA, écoconception, de la maquette au code) ; chapitre « Modéliser une interface : automates, états, UML » ; configuration serveur remontée en R3.14 ; SAÉ 3.01 et 3.03 renommées | L |
| 3. S4 | Section « Déployer et sécuriser » (DICP, cryptographie, conteneurs : introduction) ; chapitre « Codage créatif » ; « Outillage front » (npm, yarn, PostCSS) ; ORM en R4.DWeb-DI.08 ; SAÉ et stage du S4 | L |
| 4. S5 | **Nouvelle section « Intégrer l'IA » (4 chapitres, R5.DWeb-DI.08)** ; fusion « Architecture full stack » ; « Tests et documentation générés par l'IA » ; IA dans la chaîne de déploiement (AC34.04) ; « Boucle UX » du projet intégrateur ; Compléments ; ateliers renumérotés | L+ |
| 5. S6 et PAÉ | R6.DWeb-DI.03 à 20 h ; stage final et veille passés à la démarche PAÉ (AC35 → AC31) ; épreuves enseignant renommées | M |
| 6. Finitions | Spirales, glossaire, Réactiver, PDF aide-mémoire, chiffres du README ; relecture croisée 2027 de bout en bout | M |

Chaque lot passe les contrôles habituels (check, MDX, build, liens, playgrounds, accessibilité) et ne
touche jamais l'archive : elle est construite depuis le tag.

Le lot 0 conditionne tous les autres. Le lot 4 est le plus gros et le plus neuf ; on peut l'écrire en
parallèle des lots 1 à 3, une fois le lot 0 fusionné.
