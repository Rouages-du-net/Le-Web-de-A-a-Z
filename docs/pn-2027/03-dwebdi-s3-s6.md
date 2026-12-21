# Analyse C — Parcours DWeb-DI, S3 à S6 : PN 2022 → LP-BUT MMI 2027

> **Document historique (19 décembre 2026).** Analyse faite avant le lot 0 : les codes du PN 2022 y sont
> cités à dessein, à côté de ceux du PN 2027, et les chemins, numéros de chapitre, de ligne et comptes
> du livre sont ceux du tag `pn-2022-2026`. La restructuration du § 4 et les actions du § 5 ont été réalisées aux
> lots 2 à 5, avec d'autres numéros (aucun ancien numéro réutilisé : voir l'état des lots dans `00-synthese.md`). Le texte
> n'est pas mis à jour ; correspondance des codes dans `src/data/correspondance-pn.ts` (annexe « Du PN 2022 au PN 2027 »), pages déplacées depuis dans `src/data/chemins-deplaces.ts`.

Sources lues : PN 2027, chapitre 6 « Parcours : Développement web et dispositifs interactifs », p. 245-316
(texte extrait du PDF, p. 245 à 316, tableaux croisés p. 246, 277, 294 et 310 vérifiés dans le PDF : les
croix y sont illisibles à l'image, les AC et volumes ont donc été pris dans les fiches, dont les
sommes concordent avec les totaux des tableaux) ; référentiel 2027 p. 20, 28, 35-36 et volumes p. 41 ;
PN 2022, chapitre 6, p. 221-281 (texte extrait du PDF). Côté livre : `src/content/docs/0{3,4,5,6}-*/**/*.mdx`,
badges `sidebar.badge.text` de chaque chapitre, plans de séances des quatre `index.mdx`,
`annexes/mapping-ac-chapitres.mdx`. Aucun fichier du dépôt n'a été modifié.

---

## 0. Points d'alerte (à lire d'abord)

1. **Le S4 garde quatre ressources de développement.** La table des matières du PN 2027 les liste
   pour DWeb-DI (p. 6 : « 2.3.5 Ressource R4.DWeb-DI.05 : Dispositifs interactifs "créatifs" … 289 »
   jusqu'à « 2.3.8 Ressource R4.DWeb-DI.08 : Développement back … 292 »). Ce sont les parcours
   Création numérique et CNPC qui n'ont pas de ressource de développement au S4 (R4.05 Audiovisuel,
   R4.07 Gestion de contenus et e-commerce, p. 3-4 de la TdM). L'idée qu'il n'y aurait plus de dev en
   S4 vient sans doute d'une lecture de la TdM d'un autre parcours.
2. **Collisions de codes : un rechercher-remplacer casserait le livre.** Le même code désigne
   une autre ressource selon le programme :
   - R3.11 : Audiovisuel et Motion design en 2022, Intégration avancée en 2027 ;
   - R4.DWeb-DI.06 : Développement front en 2022, Déploiement de services en 2027 ;
   - R4.DWeb-DI.07 : Développement back en 2022, Développement front en 2027 ;
   - R4.DWeb-DI.08 : Déploiement en 2022, Développement back en 2027 ;
   - R5.DWeb-DI.07 : Dispositifs interactifs en 2022, Architecture full stack en 2027 ;
   - R5.DWeb-DI.08 : Hébergement et cybersécurité en 2022, Exploitation de modèles IA en 2027.

   Il faut renommer par table de correspondance, fichier par fichier : 65 chapitres portent un badge avec un code de ressource,
   et les codes reviennent aussi dans les notes enseignant et dans `docs/enseignant/r*-examen.md`.
3. **La compétence « Entreprendre » disparaît.** En troisième année, le parcours DWeb-DI ne garde que
   deux compétences :
   - **Concevoir**, avec AC31.01 à AC31.06, niveau 3 « Construire, optimiser et déployer des
     expériences utilisateur » ;
   - **Développer**, avec AC34.01 à AC34.06, niveau 3 « Développer une application riche dans un
     écosystème adapté ».

   L'entrepreneuriat est absorbé par AC31.04 « Concevoir, présenter et défendre un projet
   entrepreneurial » (p. 35-36).
4. **L'IA devient un attendu explicite.** Elle apparaît dans les AC de développement :
   - AC24.05 « Exploiter une IA pour accélérer, optimiser et contrôler ses développements » ;
   - AC34.04 « Piloter et combiner des outils IA pour le développement et le déploiement en continu » ;
   - AC34.05 « Intégrer des fonctionnalités enrichies par l'IA ».

   Une ressource entière lui est consacrée : R5.DWeb-DI.08, 20 h. **Le livre n'a aucun contenu
   sur l'intégration d'un modèle dans une application.** La recherche de `Ollama|LLM local|modèle
   local|RAG|embedding|transformers.js|WebLLM` dans les parties 3 à 6 ne trouve rien. Les 69
   fichiers qui parlent d'IA le font pour apprendre ou coder avec un assistant (activités
   `LLMActivity`), pas pour intégrer un modèle.
5. **Le volume de développement baisse au S5 et au S6, il est presque stable au S3 et au S4.**

   | Semestre | 2022 | 2027 | Écart |
   |---|---|---|---|
   | S3 | 75 h (R3.12, R3.13, R3.14) | 75 h (R3.11 à R3.14) | 0 |
   | S4 | 45 h (+ 15 h de création et design interactif) | 40 h (+ 15 h de dispositifs créatifs) | −5 h |
   | S5 | 190 h | 130 h, plus 60 h d'UX (R5.05 et R5.06) hors développement | −60 h |
   | S6 | 38 h | 20 h, plus 18 h d'UX (R6.02) | −18 h |

   Les parties 5 et 6 contiennent donc beaucoup plus que le nouveau volume : il faut couper ou
   passer en option.

### Correspondance des AC de développement (référentiel 2027 p. 20 et p. 36 ; PN 2022 p. 240-275)

| 2022 | 2027 | Nature |
|---|---|---|
| AC24.01 Produire des pages et applications Web responsives | **AC24.01** Produire **et optimiser** des pages et applications web responsives | élargi (absorbe 2022 AC24.05) |
| AC24.02 Mettre en place ou développer un back office | **AC24.03** Mettre en place un back office | renuméroté |
| AC24.03 Intégrer… interactions riches ou dispositifs interactifs | **AC24.04** (même intitulé) | renuméroté |
| AC24.04 Modéliser les traitements d'une application Web | **AC24.02** Modéliser les traitements **et parcours utilisateurs**… | renuméroté, élargi |
| AC24.05 Optimiser… référencement et temps de chargement | — (optimisation dans AC24.01 ; référencement dans AC22.03, compétence Communiquer) | supprimé |
| — | **AC24.05** Exploiter une IA pour accélérer, optimiser et contrôler ses développements | nouveau |
| AC24.06 Configurer une solution d'hébergement | AC24.06 (identique) | identique |
| AC34.01, AC34.02, AC34.03 | identiques | identique |
| AC34.04 Concevoir et développer des composants logiciels, plugins ou extensions | — | **supprimé** |
| AC34.05 Maîtriser l'hébergement et le déploiement d'applications | — (en partie dans AC34.04 2027 « … déploiement en continu ») | supprimé |
| — | **AC34.04** Piloter et combiner des outils IA pour le dév. et le déploiement en continu | nouveau |
| — | **AC34.05** Intégrer des fonctionnalités enrichies par l'IA | nouveau |
| — | **AC34.06** Optimiser l'expérience utilisateur d'une application | nouveau |
| AC35.01 Piloter / AC35.02 Qualité | AC31.05 / AC31.06 | renuméroté (compétence Concevoir) |
| AC35.03 Projet d'entreprise / AC35.04 Défendre un projet | AC31.04 Concevoir, présenter et défendre un projet entrepreneurial | fusionné |
| AC25.01 Gérer un projet (agile) / AC25.04 Collaborer | AC21.04 Gérer un projet et organiser la collaboration | fusionné |
| AC25.06 Contraintes juridiques | AC21.05 | renuméroté |

---

## 1. Tableaux des ressources 2027, semestre par semestre

Légende de la colonne « Livre » : **oui** = dans le périmètre du livre ; **non** = hors périmètre ;
« contact » = hors périmètre, mais un chapitre du livre y touche.

### S3 (PN 2027 p. 257-274 ; PN 2022 p. 229-246). Total des ressources : 300 h en 2022 comme en 2027.

| Code 2027 | Intitulé 2027 | h (TP) | Équivalent 2022 | Nature | Livre |
|---|---|---|---|---|---|
| R3.01 | Anglais | 15 (10) | R3.01 Anglais, 15 (10) | identique | non |
| R3.02 | Anglais renforcé ou LV2 | 10 (5) | R3.02, 10 (5) | identique | non |
| R3.03 | Design d'expérience | 15 (5) | R3.03, 15 (5) | identique (intitulé, volume) | non |
| R3.04 | Culture numérique | 15 | R3.04, 15 | identique | non |
| R3.05 | Communication numérique et webmarketing | 15 | R3.DWeb-DI.05 Stratégies de communication et marketing, 15 | renommé, renuméroté (devient commun) | non |
| R3.06 | Référencement | 15 (10) | R3.06, 15 (10) | identique | contact (4.1.5 SEO) |
| R3.07 | Communication et production de contenus | 15 (5) | R3.07 Expression, communication et rhétorique, 15 (5) | renommé | non |
| R3.08 | Création et design interactif (UI) | 15 (10) | R3.DWeb-DI.09, 15 (10) | renuméroté | contact (4.1.4 design systems) |
| R3.09 | Culture artistique | 20 (10) | R3.10, 20 (10) | renuméroté | non |
| R3.10 | Audiovisuel et animation | 30 (15) | R3.11 Audiovisuel et Motion design, 20 (10) | renuméroté, renommé, +10 h | non |
| **R3.11** | **Intégration avancée** | **15 (10)** | partie « intégration » de R3.12 Développement Front et intégration, 35 (20) | **scindé** (code nouveau, collision) | **oui** |
| **R3.DWeb-DI.12** | **Développement front et événementiel** | **20 (10)** | partie « front » de R3.12, 35 (20) | **scindé, renommé** | **oui** |
| **R3.DWeb-DI.13** | **Développement Back** | **20 (10)** | R3.DWeb-DI.13 Développement Back, 20 (10) | identique (code, volume), contenu remanié | **oui** |
| **R3.14** | **Déploiement de services** | **20 (10)** | R3.14, 20 (10) | identique (code, volume), contenu élargi (reprend une partie de 2022 R4.DWeb-DI.08) | **oui** |
| R3.15 | Culture scientifique | 20 (10) | R3.15 Représentation et traitement de l'information, 20 (10) | renommé | contact (3.6.1 indicateurs) |
| R3.16 | Gestion de projet | 15 (5) | R3.16, 15 (5) | identique | contact (4.5.1 agile) |
| R3.17 | Réglementation des services numériques | 15 | R3.17 Économie, gestion et droit du numérique, 15 | renommé | contact (5.3.3 RGPD) |
| R3.18 | Projet personnel et professionnel | 10 (5) | R3.18, 10 (5) | identique | non |

Ressources 2022 qui disparaissent du S3 :
- **R3.08 Écriture multimédia et narration** (10 h) : d'après les intitulés, la narration passe au S4 dans
  R4.04 Storytelling et écriture multimédia. La correspondance est faite par intitulé, hors périmètre,
  et n'a pas été vérifiée finement.
- **R3.12 en tant que telle** : elle est scindée en R3.11 et R3.DWeb-DI.12.

Changement de statut des SAÉ : 2022 SAÉ 3.DWeb-DI.01 et 3.DWeb-DI.03 deviennent les SAÉ communes
**3.01** et **3.03**, identiques dans les trois parcours (TdM p. 3, 5 et 6).

### S4 (PN 2027 p. 285-292 ; PN 2022 p. 255-262). Ressources : 120 h en 2022, 110 h en 2027.

| Code 2027 | Intitulé 2027 | h (TP) | Équivalent 2022 | Nature | Livre |
|---|---|---|---|---|---|
| R4.01 | Anglais | 10 | R4.DWeb-DI.01 Anglais, 15 (5) | renuméroté, −5 h | non |
| R4.02 | Droit du travail et contrats professionnels | 15 | R4.02 Économie, gestion et droit du numérique, 15 | renommé | non |
| R4.03 | Design d'expérience | 15 (5) | R4.03, 15 (5) | identique | non |
| R4.04 | Storytelling et écriture multimédia | 15 (5) | R4.04 Expression, communication, 15 (et narration de 2022 R3.08) | renommé, contenu remplacé | non |
| **R4.DWeb-DI.05** | **Dispositifs interactifs « créatifs »** | **15 (5)** | R4.DWeb-DI.05 Création et design interactif, 15 (5) | renommé, élargi (codage créatif, IA, scénarisation) ; compétence Créer | **oui (volet dév.)** |
| **R4.DWeb-DI.06** | **Déploiement de services** | **10 (5)** | R4.DWeb-DI.08 Déploiement de services, 10 (5), et le volet sécurité de R5.DWeb-DI.08 | **renuméroté, recomposé** (la configuration serveur part en R3.14 ; DICP, cryptographie, authentification et Docker arrivent du S5) | **oui** |
| **R4.DWeb-DI.07** | **Développement front** | **15 (10)** | R4.DWeb-DI.06 Développement front, 15 (10) | **renuméroté** | **oui** |
| **R4.DWeb-DI.08** | **Développement back** | **15 (10)** | R4.DWeb-DI.07 Développement back, 20 (10) | **renuméroté, −5 h**, l'ORM arrive (venu de 2022 R5.06) | **oui** |

SAÉ 4.DWeb-DI.01, SAÉ 4.DWeb-DI.02 et STAGE.DWeb-DI : codes conservés (p. 278, 279, 284).

### S5 (PN 2027 p. 299-308 ; PN 2022 p. 267-275). Ressources : 260 h en 2022, 250 h en 2027.

| Code 2027 | Intitulé 2027 | h (TP) | Équivalent 2022 | Nature | Livre |
|---|---|---|---|---|---|
| R5.01 | Anglais | 15 | R5.01 Anglais, 20 | −5 h | non |
| R5.02 | Management et qualité : pilotage et excellence | 15 | R5.02 Management et Assurance qualité, 15 (5) | renommé | non |
| R5.03 | Création et gestion d'entreprise | 15 | R5.03 Entrepreneuriat, 15 (5) | renommé | non |
| R5.04 | Projet personnel et professionnel | 15 | R5.04, 20 | −5 h | non |
| R5.05 | Design d'expérience | 40 (15) | — (absent du S5 DWeb-DI en 2022) | **nouveau dans le parcours** | non (impact SAÉ) |
| R5.06 | Design d'expérience : approche métier | 20 (10) | — | **nouveau** | non |
| **R5.DWeb-DI.07** | **Architecture de développement full stack** | **60 (30)** | R5.DWeb-DI.05 Développement front avancé, 50 (20), et R5.DWeb-DI.06 Développement back avancé, 50 (20) | **fusionné (100 h → 60 h)**, collision de code | **oui** |
| **R5.DWeb-DI.08** | **Exploitation de modèles IA** | **20 (10)** | — | **nouveau** (collision : 2022 R5.08 = Hébergement et cybersécurité) | **oui** |
| **R5.DWeb-DI.09** | **Dispositifs interactifs** | **30 (15)** | R5.DWeb-DI.07 Dispositifs interactifs, 50 (20) | **renuméroté, −20 h** | **oui** |
| **R5.DWeb-DI.10** | **Déploiement continu** | **20 (10)** | R5.DWeb-DI.08 Hébergement et cybersécurité, 40 (20) | **renommé, renuméroté, scindé** : la sécurité part en R4.DWeb-DI.06 (S4), −20 h | **oui** |

### S6 (PN 2027 p. 314-316 ; PN 2022 p. 280-281). Ressources : 53 h en 2022 comme en 2027, 0 h de TP.

| Code 2027 | Intitulé 2027 | h | Équivalent 2022 | Nature | Livre |
|---|---|---|---|---|---|
| R6.01 | Entrepreneuriat et responsabilité sociale | 15 | R6.01 Entrepreneuriat, 15 | renommé | non |
| R6.02 | Innovation et design d'expérience | 18 | — | **nouveau** | non (contact : « IA et agents conversationnels ») |
| **R6.DWeb-DI.03** | **Développement Web et dispositif interactif** | **20** | R6.DWeb-DI.02, 38 | **renuméroté, −18 h** | **oui** |

### Contenus de développement qui changent de semestre ou de ressource

| Contenu | 2022 | 2027 |
|---|---|---|
| Config. serveur web (hôte virtuel, réécriture, redirection, droits, certificats) | S4 R4.DWeb-DI.08 (p. 262) | **S3 R3.14** (p. 270) |
| Versionnement, travail collaboratif | S4 R4.DWeb-DI.08 | **S3 R3.14** |
| Sécurité des cookies et sessions | S3 R3.DWeb-DI.13 (p. 241) | S3 **R3.14** |
| MVC | S3 R3.DWeb-DI.13 et S5 R5.06 | **S5 R5.DWeb-DI.07** seulement (« Maîtrise d'une architecture MVC », p. 305) |
| Téléversement, traitement par lot | S3 R3.DWeb-DI.13 | **supprimé** |
| Préprocesseurs CSS | S3 R3.12 | **S4 R4.DWeb-DI.07** (« pré/post-processeurs CSS », p. 291) |
| Accessibilité WCAG | S3 R3.12 | S3 **R3.11**, avec RGAA en plus |
| Écoconception (explicite) | — (seulement le temps de chargement, AC24.05) | **S3 R3.11, R3.12 ; S4 R4.07** |
| ORM | S5 R5.DWeb-DI.06 | **S4 R4.DWeb-DI.08** (« ORM, Doctrine… », p. 292) |
| DICP / ANSSI, outils cryptographiques, authentification et sessions | S5 R5.DWeb-DI.08 (p. 275) | **S4 R4.DWeb-DI.06** (p. 290) |
| Docker | S5 R5.DWeb-DI.08 | introduction **S4 R4.DWeb-DI.06** ; Docker et Kubernetes en **S5 R5.10** |
| Hébergements spécifiques (flux audio/vidéo), SaaS | S4 R4.DWeb-DI.08 | **S5 R5.DWeb-DI.10** (p. 308) |
| Custom Elements, Shadow DOM, API haut niveau (géolocalisation, web worker, cartographie) | S5 R5.DWeb-DI.05 (p. 272) | **supprimé** des ressources (la cartographie reste une option de la SAÉ 4.DWeb-DI.01, p. 278) |
| Modèles de contenus / templates | S4 R4.DWeb-DI.06 | supprimé |
| Patrons nommés (patron de méthode, adaptateur, observateur) | S4 R4.DWeb-DI.07 | « découverte… de patrons » sans les nommer (R4.08) ; « modélisation à l'aide de patrons » (R5.07) |
| Tests | S5 R5.08 « Tests et sécurité logiciels » | S5 R5.07 « tests unitaires… générés par l'IA » ; R5.10 « automatisation… E2E » ; S6 R6.03 |
| Automates, états, transitions, UML | — | **nouveau S3 R3.DWeb-DI.13** |
| Intégration de modèles IA | — | **nouveau S5 R5.DWeb-DI.08** |

---

## 2. Comparaison fine, ressource par ressource (périmètre du livre)

Les chapitres cités ont été vérifiés par recherche et par lecture des titres et sections MDX.
« 2022 » renvoie au plan de séances actuel des `index.mdx`.

### R3.11 Intégration avancée — 15 h (10 TP), p. 267 — NOUVEAU CODE

- **PN 2027** : objectif « Maîtriser l'intégration d'interfaces responsives, accessibles et
  écoconçues ». Thématiques : intégration responsive ; framework CSS ; « référentiels RGAA, WCAG » ;
  écoconception ; « Intégrer avec une IA générative » ; « Vérification de l'adéquation entre la
  maquette et le site codé ». AC visés : AC24.01 et AC24.05.
- **PN 2022** : le responsive, le framework CSS et « une part importante de la norme WCAG »
  étaient dans R3.12 (p. 240). L'écoconception, le RGAA, l'IA et la vérification maquette / rendu
  sont nouveaux.
- **Livre**, ce qui couvre :
  - `03-front-moderne/02-du-vanilla-aux-frameworks/05-sass-et-frameworks-css.mdx` (Sass, framework
    utilitaire, « responsive d'une application », séance F8, 3 h) ;
  - `02-integration-maitrisee/01-css-avance/03-responsive.mdx` (rappel S2 ; contient `@container`).
- **Livre**, couverture partielle :
  - accessibilité : `05-autonomie-professionnelle/01-front-avance/03-accessibilite-avancee.mdx`
    (S5 ; c'est le seul chapitre des parties 3 à 6 qui cite le RGAA) ;
  - écoconception : la section « Éco-conception : la performance par la sobriété » de
    `04-specialisation/01-front-profondeur/02-performance.mdx` (S4).
- **Non couvert ou partiel** :
  - RGAA au S3 (seulement au S5) ;
  - écoconception au S3 (seulement au S4) ;
  - aucun chapitre « de la maquette au code » : aucune occurrence de Figma, ni de comparaison
    maquette / rendu ;
  - « intégrer avec une IA » seulement par des activités transversales.
- **Hors R3.11** : le chapitre Sass (3.2.5) est aujourd'hui classé en R3.12. Les préprocesseurs
  passent au S4 (R4.07). La partie Sass de 3.2.5 relève donc désormais de R4.DWeb-DI.07, et la
  partie framework CSS et responsive de R3.11.

### R3.DWeb-DI.12 Développement front et événementiel — 20 h (10 TP), p. 268

- **PN 2027**, thématiques :
  - « Programmation orientée objets et compléments algorithmiques » ;
  - « Parcours et actions sur le DOM » ;
  - « Programmation événementielle » ;
  - bibliothèques front pour « vidéos, sons, visualisation de données, cartes animées, graphiques
    SVG » ;
  - « Éco-conception web (… concaténation, minification, réduction du nombre de requêtes HTTP,
    principe de l'AJAX, lazy loading…) » ;
  - « Coder avec une IA générative ».

  AC visés : **AC24.04 et AC24.05**. AC24.01 n'est plus visé : il passe à R3.11.
- **PN 2022** (R3.12, 35 h) : même noyau (POO, DOM, événementiel, bibliothèques, compléments
  algorithmiques), plus le CSS, l'accessibilité et les outils (préprocesseurs, profilage). Les
  frameworks front n'apparaissent dans **aucune** des deux versions : le livre les place au S3 au-delà
  de la lettre du PN, ce qui n'a pas changé.
- **Livre**, ce qui couvre :
  - 3.1.1 à 3.1.3 (composants) ;
  - 3.1.4 `04-objets-et-classes.mdx` (POO ; badge actuel R3.DWeb-DI.13) ;
  - 3.2.6 `06-medias-riches.mdx` (audio et vidéo) ;
  - 3.4.1 à 3.4.3 (compléments algorithmiques) ;
  - 3.5.4 patterns de comportement ;
  - 3.6.1 et 3.6.2 (visualisation SVG ; Leaflet cité en 3.6).
- **Livre**, hors du semestre : écoconception, minification et lazy loading sont en
  `04-specialisation/01-front-profondeur/02-performance.mdx` (S4).
- **Partiellement couvert** :
  - l'écoconception au S3 (cinq leviers cités par le PN ; aujourd'hui au S4) ;
  - les « cartes animées » (cartes en 3.6 ; animation non vérifiée comme sujet) ;
  - l'AJAX est vu au S2 (2.3.4).
- **À rattacher ailleurs** : 3.2.2 à 3.2.4 (framework, routage, état global) restent au-delà de la
  lettre du PN. La rédaction 2027 de R4.07 et R5.07 permet de les justifier (« framework client »,
  « Exploitation de frameworks front »). Il faut le dire dans la note enseignant.

### R3.DWeb-DI.13 Développement Back — 20 h (10 TP), p. 269

- **PN 2027**, thématiques :
  - « Modélisation des données et conception orientée objets » ;
  - « Modélisation d'interfaces interactives : automates, états, transitions, diagrammes UML » ;
  - « notion de contrôleur et de route » ;
  - « Développement de back office » ;
  - « Gestion des profils utilisateurs (rôles et droits) ».

  AC visés : AC24.02 et AC24.03. La ressource sert désormais aussi la SAÉ 3.03.
- **PN 2022** (p. 241) : classes et héritage, **MVC**, CRUD/REST, contrôleur et route, **sessions et
  cookies**, **téléversements**, rôles et traitement par lot.
- Différences :
  - **supprimés** : MVC (part en R5.07), sessions et cookies (partent en R3.14), téléversement et
    traitement par lot ;
  - **ajoutés** : automates, états, transitions, diagrammes UML.
- **Livre**, ce qui couvre :
  - 3.1.4 objets et classes ;
  - 3.3.1 `01-comprendre-backend.mdx` (contrôleur et route) ;
  - 3.3.2 API REST ;
  - 3.3.4 bases de données ;
  - 3.3.5 `05-sessions-et-droits.mdx`, section « Rôles et droits d'accès » ;
  - 3.3.6 `06-back-office.mdx` ;
  - 3.5.1 à 3.5.5 patterns.
- **Livre**, couverture partielle :
  - la section « State : la machine à états » de 3.5.4 ;
  - la machine à états de `04-specialisation/04-dispositifs-interactifs/01-mini-jeu-canvas.mdx` (S4).
- **Non couvert** :
  - **diagrammes UML**, aucune occurrence dans les parties 3 à 6. Seule mention :
    `02-integration-maitrisee/06-cote-serveur/03-de-la-conception-a-la-base.mdx` (« le diagramme de
    classes UML » cité comme autre notation) ;
  - « modélisation d'interfaces interactives » comme démarche : diagramme d'états-transitions d'un
    parcours.
- **Ne correspond plus** :
  - les sections « Téléverser une image » et « Sauvegarder et restaurer par lot » de 3.3.6 → option ;
  - les sections cookies et sessions de 3.3.5 → R3.14 ;
  - la section « MVC et CMS » de 3.3.1 → rappel (MVC formel en S5).

### R3.14 Déploiement de services — 20 h (10 TP), p. 270

- **PN 2027**, thématiques :
  - hébergement : « dimensionnement, nom de domaine, achat et gestion » ;
  - « Déploiement de services web » ;
  - « Travail collaboratif sur un projet de développement, versionnement » ;
  - « Sécurisation des cookies et des sessions » ;
  - « Configurations particulières des serveurs web : hôte virtuel, réécriture d'URL, redirection,
    droit d'accès, gestion de certificats ».

  AC visés : **AC24.03** et AC24.06. AC24.05 n'est plus visé.
- **PN 2022** (p. 242) : installation de services (wiki, webmail, galerie, blog, e-commerce),
  dimensionnement, nom de domaine.
- **Livre**, ce qui couvre :
  - 3.7.1 `01-installer-un-service.mdx` (dimensionnement, WordPress) ;
  - 3.7.2 `02-nom-de-domaine.mdx`.
- **Livre**, hors du semestre :
  - `04-specialisation/03-deploiement/01-serveur-web.mdx` (S4) : hôte virtuel, `.htaccess`, Nginx,
    droits Unix, certificats TLS, et « Servir des médias lourds » ;
  - `04-specialisation/03-deploiement/02-deploiement.mdx` (S4) ;
  - Git collaboratif : 2.5.1 et 2.5.2 (S2) ;
  - sessions : 3.3.5 (S3, badge R3.13).
- **À déplacer** :
  - 4.3.1 en entier vers le S3, sauf « Servir des médias lourds », qui va au S5 R5.10 ;
  - les sections cookies et sessions de 3.3.5 rattachées à R3.14 ;
  - les séances D4 à D8 (12 h sans contenu nouveau, voir l'« Écart » dans
    `03-front-moderne/index.mdx`) peuvent être remplacées par 4.3.1 et une séance Git collaboratif.
    Cela **règle l'écart actuel**.
- **Plus aligné** : la séance D8 « Temps de chargement et référencement (AC24.05) » n'a plus d'AC.

### R4.DWeb-DI.05 Dispositifs interactifs « créatifs » — 15 h (5 TP), p. 289

- **PN 2027**, thématiques :
  - scénarisation multimédia ;
  - conception graphique 2D, 3D ou sonore ;
  - outils IA ;
  - **« Codage créatif »** ;
  - plateformes spécifiques (réalité virtuelle, jeu vidéo, mobile) ;
  - applications multimédia ;
  - matériels d'interaction (« dispositifs immersifs, dispositifs tactiles, captation des
    mouvements »).

  AC visés : AC23.02, AC23.03, AC23.04, AC23.06 (compétence Créer).
- **PN 2022** (p. 259) : les trois derniers items étaient déjà présents ; la scénarisation, la
  conception graphique, l'IA et le codage créatif sont nouveaux.
- **Livre** : la note enseignant ne couvre aujourd'hui que 3 h 30 (4.1.4 et 4.4.2).
  Avec le nouveau libellé, **4.4.1 mini-jeu Canvas, 4.4.2 entrées et capteurs et 4.4.3 premiers pas
  en 3D** relèvent de R4.05 bien plus que de R4.07 Développement front. Les 15 h actuelles de R4.06
  front en 2022 débordaient justement à cause de 4.4.
- **Non couvert** : le codage créatif. Aucune occurrence de `p5.js`, ni de « codage créatif » ou
  « génératif » dans le livre. La génération d'éléments multimédia par IA est également absente.
- **Ne correspond plus** : 4.1.4 design systems (C1). Le design system relève en 2027 de R3.08 (UI,
  S3, hors périmètre).

### R4.DWeb-DI.06 Déploiement de services — 10 h (5 TP), p. 290 — COLLISION (2022 R4.06 = front)

- **PN 2027**, thématiques :
  - « Introduction aux conteneurs et virtualisation des services (Docker) » ;
  - déploiement « pas en continu et pas automatisés » ;
  - « critères DICP… de l'ANSSI » ;
  - « outils cryptographiques et… architectures recommandées » ;
  - « moyens d'authentification et de gestion de session ».

  AC visé : AC24.06.
- **PN 2022** : 2022 R4.DWeb-DI.08 (p. 262) contenait la configuration serveur (passée au S3), les
  flux audio/vidéo et le SaaS (passés au S5), les scripts, les paquets et le versionnement (passés
  en R3.14 et R4.07), et le déploiement manuel (conservé). Les trois items sécurité **sont repris
  mot pour mot de 2022 R5.DWeb-DI.08** (p. 275) et descendent du S5 au S4.
- **Livre**, ce qui couvre :
  - déploiement manuel : `04-specialisation/03-deploiement/02-deploiement.mdx` ;
  - authentification et sessions : `04-specialisation/02-back-profondeur/02-authentification.mdx`
    (badge R4.07) ;
  - sécurité : `04-specialisation/02-back-profondeur/04-securite.mdx` (XSS, injection, CSRF ;
    badge R4.07).
- **Livre**, hors du semestre :
  - Docker : `05-autonomie-professionnelle/03-cybersecurite/05-docker.mdx` (S5) ;
  - DICP et cryptographie : `05-autonomie-professionnelle/03-cybersecurite/07-cryptographie-et-authentification.mdx`
    (S5, sections hachage, HMAC, AES-GCM, signatures et PKI, session sûre).
- **À faire** :
  - **scinder 5.3.7** : bases DICP et cryptographie au S4 ; MFA, TOTP, passkeys et veille au S5
    (R5.07 « 2FA ») ;
  - **scinder 5.3.5** : concept, Dockerfile, `.dockerignore`, construire, configurer au S4 ;
    Compose avancé, mise à l'échelle, Kubernetes et cloud au S5 R5.10.
- **Volume** : 10 h pour quatre blocs (déploiement, Docker, DICP et cryptographie, authentification),
  c'est serré. 4.3.1 part au S3, ce qui libère 2 h.

### R4.DWeb-DI.07 Développement front — 15 h (10 TP), p. 291 — COLLISION (2022 R4.07 = back)

- **PN 2027**, thématiques :
  - « grands principes du développement front avec JavaScript » ;
  - requêtes HTTP asynchrones et synchrones ;
  - « interfaces interactives et s'adaptant aux contenus » ;
  - « Évaluation et contrôle des performances » ;
  - « pré/post-processeurs CSS, composants, stockage local, npm, yarn » ;
  - écoconception.

  AC visés : AC24.01, AC24.04, AC24.05. Mot-clé « framework client ».
- **PN 2022** (R4.06, p. 260) :
  - **retirés** : les modèles de contenus, les promesses, la découverte d'un framework (il ne reste
    que le mot-clé) ;
  - **ajoutés** : les post-processeurs, npm, yarn, les composants et l'écoconception.
- **Livre**, ce qui couvre :
  - 4.1.1 `01-state-management.mdx` ;
  - 4.1.2 `02-performance.mdx` (mesure et écoconception) ;
  - reprise de 2.3.4 et 2.3.5 (séance F1) ;
  - 3.2.5 (partie Sass) ;
  - npm : `02-deploiement.mdx` (`npm ci`), 2.5 (outils, S2).
- **Non couvert** :
  - **post-processeurs** (aucune occurrence de PostCSS, Autoprefixer ou Lightning CSS) ;
  - **yarn ou pnpm** comme sujet : une seule mention, en 4.3.2.
- **Ne correspond plus** :
  - 4.1.3 tests (Vitest), aucune mention dans R4.07 → rattacher à R5.07 (« tests unitaires… ») ou
    garder comme outil de la SAÉ 4.DWeb-DI.01 ;
  - 4.1.4 design systems ;
  - 4.1.5 SEO (AC24.05 de 2022 disparu ; le référencement relève de R3.06 et de la SAÉ 3.01) ;
  - 4.4.1 et 4.4.3, qui partent en R4.05.
- **Candidat à descendre du S5** : 5.1.8 `08-publier-un-composant.mdx` (paquet npm, composants),
  en version courte.

### R4.DWeb-DI.08 Développement back — 15 h (10 TP), p. 292 — COLLISION (2022 R4.08 = déploiement)

- **PN 2027**, thématiques :
  - « services web : objectifs, normes, API REST, formats d'échange (JSON, XML…) » ;
  - « architectures logicielles et… patrons de conception » ;
  - « Mappage entre objets et bases de données (ORM, Doctrine…) » ;
  - développement d'API ;
  - « méthodes de développement back avancées (framework, composants, composer…) ».

  AC visés : AC24.02, AC24.03.
- **PN 2022** (R4.07, 20 h, p. 261) :
  - **retirés** : « réutiliser des composants… code propre » et les trois patrons nommés ;
  - **ajoutés** : l'**ORM** (venu de 2022 R5.06) et composer ;
  - le volume baisse de 5 h.
- **Livre**, ce qui couvre :
  - 4.2.1 `01-architecture.mdx` ;
  - 4.2.3 `03-orm-bdd.mdx` ;
  - 4.2.5 `05-framework-serveur.mdx` (NestJS) ;
  - 4.2.6 `06-xml-et-services-web.mdx` ;
  - 3.3.3 au-delà de REST ;
  - 3.5.3 et 3.5.4 (patrons).
- **Ne correspond plus** : 4.2.2 authentification et 4.2.4 sécurité. Ils passent en **R4.DWeb-DI.06**.
  Les 20 h actuelles moins ces 4 h donnent environ 15 h : **le volume tient**.
- Doctrine et composer (écosystème PHP) sont cités en exemples. Le livre, en TypeScript, les
  remplace par Prisma, Drizzle et npm, ce qui est acceptable puisque le PN écrit « … ».

### R5.DWeb-DI.07 Architecture de développement full stack — 60 h (30 TP), p. 305 — FUSION

- **PN 2027**, thématiques :
  - MVC ;
  - patrons de conception ;
  - « Architecture (composants, modules, micro-services) et développement d'API complexes » ;
  - frameworks front, back et full stack ;
  - « Développement collaboratif temps réel (websocket) » ;
  - routage ;
  - « Tests unitaires et documentation générés par l'IA » ;
  - « JWT, modules d'authentification, fournisseurs externes, 2FA ».

  AC visés : AC34.01, AC34.02, AC34.04, AC34.06.
- **PN 2022** (R5.05 et R5.06, 100 h, p. 272-273) :
  - **retirés** :
    - Custom Elements, Shadow DOM, template et slots ;
    - API de haut niveau (géolocalisation, web worker, cartographie) ;
    - abstraction des données par l'ORM (passée au S4) ;
    - injection et validation ;
    - déploiement sur le cloud (passé en R5.10) ;
  - **ajoutés** : la génération de tests et de documentation par IA, la 2FA, les frameworks full
    stack.
- **Livre**, ce qui couvre :
  - 5.1.1 `01-rendering-moderne.mdx` (SSR, SSG, ISR : frameworks full stack) ;
  - 5.2.1 WebSockets ;
  - 5.2.2 microservices ;
  - 4.2.1 et 4.2.5 (reprise) ;
  - ateliers 21 (API NestJS, 9 h), 22 (OAuth et OIDC, 9 h), 12 (application collaborative, 8 h) ;
  - section MFA, TOTP et passkeys de 5.3.7.
- **Partiellement couvert** : « tests… générés par l'IA ». Il existe des sections « Générer des
  tests avec l'IA » (4.1.3) et « Faire écrire des tests » (6.1.1). La documentation générée n'est pas
  vérifiée dans 5.4.2.
- **Ne correspond plus à aucune ressource 2027** :
  - 5.1.2 PWA ;
  - 5.1.3 accessibilité avancée ;
  - 5.1.4 optimisation du bundle ;
  - 5.1.7 Web Workers et cartographie ;
  - 5.1.8 publier un composant (AC34.04 de 2022 supprimé) ;
  - 5.2.3 tâches asynchrones (défendable sous « micro-services ») ;
  - atelier 11 composants natifs (défendable sous « composants ») ;
  - atelier 13 carte hors ligne ;
  - atelier 23 ORM avancé (l'ORM est au S4).
- **Volume** : le plan actuel des ressources front et back du S5 fait 100 h, contre 60 h au nouveau
  PN. Il faut retirer environ 40 h.

### R5.DWeb-DI.08 Exploitation de modèles IA — 20 h (10 TP), p. 306 — NOUVEAU

- **PN 2027**, thématiques :
  - « Analyse comparative des modèles existants » ;
  - « Utilisation ou enrichissement contextuel de modèles existants » ;
  - « modèles distants ou locaux » ;
  - « confidentialité des données » ;
  - « coûts financiers et environnementaux ».

  L'objectif mentionne aussi des « agents IA ». AC visé : AC34.05.
- **Livre** : **rien**. Seul contact : la section RGPD de 5.3.3 pour la confidentialité.
- **À créer** : une section complète, de 4 chapitres et 20 h. La matière qui fond ailleurs (5.3.1 à
  5.3.3, 5.1.x) ne remplit pas ce trou.

### R5.DWeb-DI.09 Dispositifs interactifs — 30 h (15 TP), p. 307

- **PN 2027** : texte quasi identique à 2022 R5.07 (p. 274). Nouveautés :
  - « agent IA » parmi les matériels ;
  - « et le déploiement » dans l'objectif ;
  - AC visés : AC31.04 (projet entrepreneurial), AC34.03, AC34.06.
- **Livre** :
  - 5.1.5 `05-graphismes-interactifs.mdx` (WebXR, moteurs) ;
  - 5.1.6 `06-tp-realite-virtuelle.mdx` (TP de 20 h) ;
  - ateliers 31 (jeu Phaser, 8 h), 32 (multi-écrans, 6 h), 33 (capteurs, 6 h), 34 (MediaPipe, 5 h).

  Le plan actuel fait 50 h pour 30 h au PN : il faut retirer 20 h.
- **Non couvert** : les applications mobiles (déjà signalé dans la note 2022), l'« agent IA » comme
  dispositif, le lien avec AC31.04.

### R5.DWeb-DI.10 Déploiement continu — 20 h (10 TP), p. 308 — SCISSION

- **PN 2027**, thématiques :
  - hébergements spécifiques (flux audio/vidéo) ;
  - SaaS ;
  - CI/CD ;
  - « Automatisation de l'exécution des tests backend et frontend (E2E) » ;
  - surveillance ;
  - Docker et Kubernetes ;
  - cloud (AWS, GCP, Azure) ;
  - optimisation (cache, mise à l'échelle).

  AC visés : AC34.04, AC34.05, AC34.06.
- **PN 2022** (R5.08, 40 h) : le volet **sécurité** (DICP, cryptographie, authentification) et les
  « Tests et sécurité logiciels » quittent la ressource.
- **Livre**, ce qui couvre :
  - 5.3.4 `04-ci-cd.mdx` ;
  - 5.3.5 `05-docker.mdx` (Kubernetes, cloud, mise à l'échelle) ;
  - 5.3.6 `06-surveiller-en-production.mdx` ;
  - atelier 24 `24-atelier-deploiement-cloud.mdx` ;
  - section « Servir des médias lourds » de 4.3.1 ;
  - SaaS : 4.3.2 et 3.7.1 ;
  - tests de bout en bout : `06-vers-le-metier/01-qualite-et-tests/01-tests-de-bout-en-bout.mdx`
    (S6), dont la section « Dans la CI ».
- **Non couvert** : AC34.04, la partie « IA pour… le déploiement en continu ». Aucune section ne
  traite d'un agent ni d'une IA dans la chaîne de livraison.
- **Ne correspond plus à aucune ressource S5 2027** :
  - 5.3.1 OWASP ;
  - 5.3.2 HTTPS, CORS, CSP ;
  - 5.3.3 RGPD.

  Voir la partie 4 pour leur nouveau rattachement.

### R6.DWeb-DI.03 Développement Web et dispositif interactif — 20 h, p. 316 — RENUMÉROTÉ (38 h → 20 h)

- **PN 2027** : mêmes items qu'en 2022 R6.02 (micro-services, CI/CD, testing, tests E2E,
  réalité augmentée, virtuelle ou mixte), plus **« 3D, jeux vidéo »**. L'item « livrer un produit de
  qualité professionnelle » est retiré. AC visés : AC34.01 à AC34.06. La compétence Entreprendre
  disparaît de la ressource.
- **Livre** :
  - 6.1.1 et 6.1.2 ;
  - 6.2.1 `01-webxr-immersive-ar.mdx` ;
  - 6.3.1 `01-microservices-et-livraison.mdx` ;
  - 6.3.2 `02-reussir-le-stage-final.mdx`.

  Tout est couvert. Il faut **couper 18 h** : plan de 20 h au lieu de 38 h. « 3D, jeux vidéo » se
  couvre par renvoi à 4.4.3, 5.1.5 et à l'atelier 31.
- **Ne correspond plus** :
  - les 28 mentions d'AC (AC35.xx) de 6.3.2 ;
  - la « démarche portfolio » avec R6.01, devenue PAÉ 6.11 et 6.14.

---

## 3. SAÉ, PAÉ et stages : comparaison et impact sur le livre

| 2022 | 2027 | Ce qui change | Impact livre |
|---|---|---|---|
| SAÉ 3.DWeb-DI.01 Développer des parcours utilisateur (p. 223) | **SAÉ 3.01**, commune aux parcours (p. 247-248) | DWeb-DI n'impose plus « langage côté serveur, modèle MVC, données complexes » ; au contraire « Le système de gestion de contenus peut être codé à la main, en exploitant un framework ou un CMS » ; rendus : « le CMS utilisé et les paramétrages » ; ajout « optimisation… référencement et d'impact écologique » ; nouveaux AC (AC21.02 à AC21.06, AC24.02, 24.03, 24.05, 24.06) ; ressources R3.11 et R3.17 ajoutées | `03-front-moderne/09-projets-du-semestre/01-sae-3-dweb-di-01.mdx` : renommer le fichier et le badge ; la ligne « Serveur MVC » (l. 88) devient un choix ; refaire le bloc « PN visé » (l. 397-401 : 13 AC, 8 ressources) ; ajouter l'écoconception aux preuves |
| SAÉ 3.DWeb-DI.03 Visualisations de données (p. 227) | **SAÉ 3.03**, commune (p. 251-252) | Données « éventuellement pré-analysées et interprétées » : l'analyse statistique perd du poids ; ajout « Déclinaison multisupport », IA (AC23.04, AC23.06) ; R3.DWeb-DI.13 mobilisée | `02-sae-3-dweb-di-03.mdx` : renommer ; la note d'analyse statistique (l. 201) peut devenir facultative ; AC à refaire |
| SAÉ 4.DWeb-DI.01 Développer pour le Web (p. 250) | même code (p. 278) | Ajout « Réaliser des tests utilisateurs » ; retrait « documenter le projet en anglais » et « contraintes juridiques » ; AC : AC21.01-03, AC23.01, 23.02, 23.04, AC24.01, 24.02, 24.03, 24.05 (plus AC24.06 ni AC25.xx) | `01-sae-4-dweb-di-01.mdx` : le rapport de tests utilisateurs existe déjà (l. 238) ; la documentation en anglais devient un choix d'équipe ; 23 mentions d'AC à refaire |
| SAÉ 4.DWeb-DI.02 Concevoir un dispositif interactif (p. 252) | même code (p. 279) | « méthodes de création » au lieu de « de programmation » ; « Une partie significative des contenus sera réalisée en anglais » (nouveau) ; ajout IA (AC22.05, AC23.04, AC24.05) et storytelling (AC22.02) ; R4.04 Storytelling mobilisée | `02-sae-4-dweb-di-02.mdx` : déjà bilingue avec pitch en anglais (l. 67, 254) et section « L'IA dans ce projet » (l. 314). **Peu d'impact** : AC à refaire |
| STAGE.DWeb-DI S4 (p. 253) | même code (p. 284) | Durée « minimale de 10 semaines » inchangée ; 8 à 12 semaines au tableau p. 41 ; tous les AC de niveau 2, nouvelle numérotation | `04-specialisation/05-vers-le-stage/02-arriver-sur-un-projet.mdx` (6 mentions d'AC) |
| SAÉ 5.DWeb-DI.01 (p. 265) | même code et même intitulé (p. 295-296) | **Bascule UX** : compétences Concevoir et Développer (plus Entreprendre) ; démarche centrée utilisateur imposée (« recherche utilisateur », « design collaboratif », « user flows, architecture d'information et wireframes », « tests… tri de cartes ») ; « boucle d'amélioration et de déploiement continu » ; IA « autorisé[e] et encouragé[e], à condition d'être explicité[e] » ; retrait « génie logiciel (SOLID, GRASP…) » et « tests unitaires ; automatisation » | Le projet intégrateur (`05-autonomie-professionnelle/04-projet-integrateur/`) ne contient **aucun test utilisateur** (aucune occurrence dans le dossier) : il faut ajouter un chapitre « boucle UX » (recueil du besoin, user flows, test sur prototype, itération) ; 5.4.1 a déjà « Des agents dans votre projet : charte et supervision », à relier à « explicité et argumenté » |
| PORTFOLIO S3 à S6 | **PAÉ** (S3 et S4 : 3.11 à 3.14, 4.11 à 4.14, une par compétence ; S5 et S6 : 5.11, 5.14, 6.11, 6.14) | Formatif aux semestres impairs, évalué sur « 5 critères » aux pairs (p. 311) | 6.3.2 (atelier portfolio S2) : remplacer « démarche portfolio » par PAÉ 6.11 et 6.14, et reprendre les cinq critères |
| STAGE.DWeb-DI S6 (p. 278) | même code (p. 313) | 12 à 16 semaines (p. 41, inchangé) ; AC31.01-06 et AC34.01-06 ; ressources R6.01, R6.02, R6.DWeb-DI.03 | `06-vers-le-metier/03-livrer-en-pro/02-reussir-le-stage-final.mdx` : 28 mentions d'AC à refaire (AC35 → AC31) ; ajouter AC34.04 à AC34.06 (IA, UX) |
| — | **Pas de SAÉ au S6**, comme en 2022 | — | — |

Impact sur les ateliers du S5 (`05-autonomie-professionnelle/05-ateliers/`). Les numéros 1x, 2x et 3x
suivent les anciennes ressources R5.05, R5.06 et R5.07.

| Atelier | Durée | Nouveau rattachement |
|---|---|---|
| 11 Composants natifs | 8 h | R5.07 (architecture par composants), en option |
| 12 Application collaborative | 8 h | R5.07 (websocket, explicite) |
| 13 Carte hors ligne | 6 h | aucun ; option ou SAÉ 4.DWeb-DI.01 (cartographie) |
| 21 API complète | 9 h | R5.07 |
| 22 OAuth et OpenID Connect | 9 h | R5.07 (« fournisseurs externes ») |
| 23 ORM avancé | 6 h | option (l'ORM relève du S4 R4.08) |
| 24 Déploiement cloud | 6 h | R5.10 |
| 31 à 34 | 25 h | R5.09, avec seulement 30 h pour toute la ressource : un ou deux ateliers au choix |

---

## 4. Restructuration probable du livre

### Principe

- On garde les six parties et les numéros 3 à 6.
- Les sections sont recalées sur les ressources 2027.
- Le contenu suit le semestre où le PN le place désormais.
- Ce qui ne correspond plus à aucune ressource passe en **« compléments »**, sans être supprimé :
  ces chapitres sont utiles, servent les SAÉ et restent dans la version figée 2022-2026.

### Arborescence cible

```
03-front-moderne/                         (S3 : R3.11, R3.DWeb-DI.12, R3.DWeb-DI.13, R3.14)
  01-penser-en-composants/                R3.DWeb-DI.12 (01-03) ; 04-objets-et-classes → R3.12 + R3.13
  02-du-vanilla-aux-frameworks/           R3.DWeb-DI.12, « au-delà du PN » assumé
    01..04, 06-medias-riches
  03-integration-avancee/        NOUVEAU  R3.11
    01-sass-et-frameworks-css.mdx         ← 02-du-vanilla-aux-frameworks/05-sass-et-frameworks-css.mdx
    02-accessibilite-rgaa.mdx    NOUVEAU  (ou adaptation de 05-…/01-front-avance/03-accessibilite-avancee.mdx)
    03-ecoconception.mdx         NOUVEAU  (extrait de 04-…/01-front-profondeur/02-performance.mdx § Éco-conception)
    04-de-la-maquette-au-code.mdx NOUVEAU (maquette ↔ rendu, intégration assistée par IA)
    05-seo-pour-developpeurs.mdx          ← 04-specialisation/01-front-profondeur/05-seo-pour-developpeurs.mdx
  04-serveur-et-donnees/                  R3.DWeb-DI.13 (ex-03)
    01-comprendre-backend, 02-api-rest, 04-bases-de-donnees, 05-sessions-et-droits (rôles), 06-back-office
    07-modeliser-une-interface.mdx NOUVEAU (automates, états-transitions, diagrammes UML)
    (03-au-dela-rest → part en Partie 4)
  05-structures-et-complexite/            R3.DWeb-DI.12 (ex-04)
  06-patterns-de-conception/              R3.DWeb-DI.13 (ex-05)
  07-visualiser-des-donnees/              R3.DWeb-DI.12, SAÉ 3.03 (ex-06)
  08-heberger-et-deployer-un-service/     R3.14 (ex-07)
    01-installer-un-service, 02-nom-de-domaine
    03-configurer-un-serveur-web.mdx      ← 04-specialisation/03-deploiement/01-serveur-web.mdx (sans « médias lourds »)
    04-travailler-a-plusieurs.mdx NOUVEAU court (versionnement en équipe : reprise 2.5.2) + § cookies/sessions sécurisés
  09-projets-du-semestre/
    01-sae-3-01.mdx, 02-sae-3-03.mdx      (renommage des fichiers sae-3-dweb-di-0x)

04-specialisation/                        (S4 : R4.DWeb-DI.05 à 08)
  01-front-profondeur/                    R4.DWeb-DI.07
    01-state-management, 02-performance (écoconception allégée, renvoi 3.3.3)
    03-outillage-front.mdx       NOUVEAU  (npm/yarn, PostCSS, Sass en rappel) ; peut intégrer 05-…/08-publier-un-composant.mdx en version courte
    04-tests.mdx                          (ex-03, « outil SAÉ », ou déplacé en S5)
    04-design-systems.mdx                 → compléments (hors ressource dév. 2027)
  02-back-profondeur/                     R4.DWeb-DI.08
    01-architecture, 03-orm-bdd, 05-framework-serveur, 06-xml-et-services-web
    00-au-dela-rest.mdx                   ← 03-front-moderne/03-serveur-et-donnees/03-au-dela-rest.mdx
  03-deployer-et-securiser/               R4.DWeb-DI.06 (ex-03-deploiement)
    01-deployer.mdx                       (ex-02-deploiement)
    02-conteneurs-introduction.mdx        ← 1re moitié de 05-…/03-cybersecurite/05-docker.mdx
    03-dicp-et-cryptographie.mdx          ← 1re moitié de 05-…/03-cybersecurite/07-cryptographie-et-authentification.mdx
    04-authentification-et-sessions.mdx   ← 04-…/02-back-profondeur/02-authentification.mdx
    05-securite-web.mdx                   ← 04-…/02-back-profondeur/04-securite.mdx (+ extraits OWASP/CSP condensés)
  04-dispositifs-interactifs-creatifs/    R4.DWeb-DI.05
    01-mini-jeu-canvas, 02-entrees-et-capteurs, 03-premiers-pas-en-3d
    04-codage-creatif.mdx        NOUVEAU  (génératif, son, assets générés par IA)
  05-vers-le-stage/                       inchangé
  09-projets-du-semestre/                 codes inchangés, AC à refaire

05-autonomie-professionnelle/             (S5 : R5.DWeb-DI.07 à 10)
  01-architecture-full-stack/             R5.DWeb-DI.07 (fusion de 01-front-avance et 02-back-avance)
    01-rendering-moderne, 02-websockets, 03-microservices
    04-mvc-et-patrons-au-niveau-3.mdx  NOUVEAU court (reprise 3.5.5 / 4.2.1)
    05-authentification-forte.mdx         ← 2e moitié de 5.3.7 (MFA, TOTP, passkeys) + renvoi atelier 22
    06-tests-et-doc-generes-par-ia.mdx NOUVEAU
  02-integrer-l-ia/              NOUVEAU  R5.DWeb-DI.08 (20 h)
    01-choisir-un-modele, 02-modele-distant-ou-local, 03-enrichir-le-contexte-et-agents,
    04-confidentialite-et-couts (renvoie à 03-rgpd)
  03-dispositifs-interactifs/             R5.DWeb-DI.09 (ex-01-front-avance/05 et 06)
    01-graphismes-interactifs, 02-tp-realite-virtuelle (réduit)
  04-deploiement-continu/                 R5.DWeb-DI.10 (ex-03-cybersecurite)
    01-ci-cd, 02-conteneurs-cloud-mise-a-l-echelle (2e moitié de 05-docker), 03-surveiller-en-production,
    04-tests-e2e-en-ci.mdx                ← 06-vers-le-metier/01-qualite-et-tests/01-tests-de-bout-en-bout.mdx (option A, voir plus bas)
    05-medias-lourds.mdx                  ← § « Servir des médias lourds » de 04-…/01-serveur-web.mdx
  05-projet-integrateur/                  SAÉ 5.DWeb-DI.01 (ex-04)
    + 00-boucle-ux.mdx           NOUVEAU  (recherche, user flows, tests, itérations : AC31.01-03, AC34.06)
  06-ateliers/                            renuméroter : 1x = R5.07, 2x = R5.09, 3x = R5.10, 9x = compléments
  07-complements/                NOUVEAU  (hors ressource 2027, utiles aux SAÉ)
    pwa, accessibilite-avancee (si non remontée en S3), optimisation-bundle, web-workers-et-cartes,
    publier-un-composant (si non descendu en S4), taches-asynchrones, owasp, https-cors-csp, rgpd,
    atelier 13, atelier 23

06-vers-le-metier/                        (S6 : R6.DWeb-DI.03, 20 h)
  01-qualite-et-tests/02-strategie-de-test  (+ 01-tests-de-bout-en-bout si l'option B est retenue)
  02-realite-augmentee/01-webxr-immersive-ar (+ renvoi 3D et jeux vidéo)
  03-livrer-en-pro/01-microservices-et-livraison, 02-reussir-le-stage-final (PAÉ 6.11 et 6.14, AC31)
```

### Une décision à prendre sur 6.1.1 (Playwright)

R5.10 (« Automatisation… E2E ») et R6.03 (« Maîtrise des tests end-to-end ») le citent tous les
deux.

- **Option A** : le déplacer au S5 et garder au S6 la stratégie de test (6.1.2). Cela allège un S6
  de 20 h.
- **Option B** : le garder au S6 et ne garder au S5 que la section « Tests et sécurité dans la
  chaîne » de 5.3.4.

Je recommande A : R6.03 n'a que 20 h.

### Où rattacher la matière orpheline de 2022 R5.08 (cybersécurité)

| Chapitre | Nouveau rattachement |
|---|---|
| 5.3.1 OWASP | condensé dans `04-…/03-deployer-et-securiser/05-securite-web.mdx` (« architectures recommandées », R4.06) ; le reste en compléments |
| 5.3.2 HTTPS, CORS, CSP | certificats et HTTPS avec 4.3.1 au S3 (R3.14) ; CORS et CSP en compléments |
| 5.3.3 RGPD | renvoi depuis R5.08 (« confidentialité des données ») ; le PN place le RGPD en R3.17 et R5.05, hors développement |

---

## 5. Actions sur le livre, par priorité

Effort : S < 1 h ; M ≈ une demi-journée ; L > une demi-journée.

| # | Priorité | Action | Effort | Type |
|---|---|---|---|---|
| 1 | P0 | Écrire la **table de correspondance 2022 → 2027** (codes, AC) et l'appliquer à la main aux 65 badges `sidebar.badge.text` portant un code R (91 chapitres badgés en tout), aux notes enseignant et à `00-prologue/03-carte-du-parcours.mdx` (l. 94-97) ; pas de remplacement global, à cause des collisions R3.11, R4.06 à 08, R5.07 et R5.08 | M | renommer / renuméroter |
| 2 | P0 | Refaire `annexes/mapping-ac-chapitres.mdx` : AC24 renumérotés, AC34.04 à 06 nouveaux, C5 remplacée par AC31.04 à 06, lien vers le PN 2027 | M | ajuster |
| 3 | P0 | Refaire la section « Ressources du PN » et les plans de séances des quatre `index.mdx` aux nouveaux volumes : S3 15, 20, 20, 20 ; S4 15, 10, 15, 15 ; S5 60, 20, 30, 20 ; S6 20 | L | ajuster |
| 4 | P0 | **Nouvelle section R5.DWeb-DI.08 « Intégrer l'IA »** : 4 chapitres, exercices, playground éventuel, note de 20 h | L | nouveau chapitre |
| 5 | P1 | Renommer les SAÉ du S3 : fichiers `sae-3-dweb-di-0x` → `sae-3-0x` (redirections à prévoir), titres et badges ; la contrainte MVC devient une option ; blocs « PN visé » | M | renommer + ajuster |
| 6 | P1 | Déplacer `04-specialisation/03-deploiement/01-serveur-web.mdx` au S3 (R3.14), sauf la section médias lourds, qui va au S5 R5.10 ; rattacher les sections cookies et sessions de 3.3.5 à R3.14 | M | déplacer |
| 7 | P1 | Scinder `05-…/03-cybersecurite/07-cryptographie-et-authentification.mdx` (DICP et cryptographie au S4 ; MFA et passkeys au S5 R5.07) et `05-docker.mdx` (introduction au S4 ; Kubernetes et cloud au S5) ; déplacer 4.2.2 et 4.2.4 sous R4.DWeb-DI.06 | L | déplacer |
| 8 | P1 | Fusionner `01-front-avance` et `02-back-avance` du S5 en « Architecture full stack » (60 h) ; mettre en compléments 5.1.2, 5.1.4, 5.1.7, 5.1.8, 5.2.3 et les ateliers 13 et 23 ; renuméroter les ateliers | M | déplacer |
| 9 | P1 | Réduire R5.09 (50 h → 30 h : TP de réalité virtuelle et ateliers 31 à 34 au choix) et R6.03 (38 h → 20 h) ; trancher sur Playwright (option A ou B) | M | ajuster |
| 10 | P1 | Chapitre « Boucle UX » du projet intégrateur (SAÉ 5 : recherche utilisateur, user flows, tests, itération, IA explicitée ; AC31.01-03, AC34.06) | M | nouveau chapitre |
| 11 | P1 | `06-…/02-reussir-le-stage-final.mdx` : 28 mentions d'AC à refaire (AC35 → AC31), « portfolio » → PAÉ 6.11 et 6.14 avec les cinq critères (p. 311) | M | ajuster |
| 12 | P2 | Créer la section R3.11 « Intégration avancée » : déplacer 3.2.5 et 4.1.5 ; nouveaux chapitres RGAA (adapter 5.1.3), écoconception (extraire de 4.1.2) et « de la maquette au code » | L | nouveau chapitre + déplacer |
| 13 | P2 | R3.DWeb-DI.13 : nouveau chapitre « Modéliser une interface : automates, états-transitions, UML » (s'appuie sur la section State de 3.5.4) ; téléversement et traitement par lot de 3.3.6 en option | M | nouveau chapitre |
| 14 | P2 | R4.DWeb-DI.05 : rattacher 4.4.1 à 4.4.3 ; chapitre « Codage créatif » ; sortir 4.1.4 design systems de R4.05 | M | nouveau chapitre + déplacer |
| 15 | P2 | R4.DWeb-DI.07 : chapitre « Outillage front » (npm/yarn, PostCSS ; version courte de 5.1.8) ; décider où va 4.1.3 Tests (S4 outil SAÉ ou R5.07) | M | nouveau chapitre |
| 16 | P2 | R5.DWeb-DI.07 : chapitre « Tests et documentation générés par l'IA » ; R5.10 : section « IA dans la chaîne de déploiement » (AC34.04) | M | nouveau chapitre |
| 17 | P2 | Ajuster les pages SAÉ du S4 et du stage S4 : AC, test utilisateurs mis en avant pour 4.01, anglais rendu facultatif pour 4.01 | S | ajuster |
| 18 | P3 | Renommer les épreuves `docs/enseignant/r*-examen.md` (hors site) selon les nouveaux codes ; réviser les volumes | M | renommer |
| 19 | P3 | Mettre en compléments 5.3.1, 5.3.2 et 5.3.3 (ou les condenser en S4 et S3) ; renvoi RGPD depuis R5.08 | S | déplacer |
| 20 | P3 | Notes enseignant : signaler que les frameworks au S3 (3.2.2 à 3.2.4) dépassent la lettre du PN dans les deux versions ; « 3D, jeux vidéo » de R6.03 couverts par renvoi | S | ajuster |

### Points non tranchés par le PN, à faire valider

- Rattachement des tests unitaires (4.1.3) : S4 comme outil de la SAÉ, ou S5 R5.07.
- Placement de Playwright : options A ou B ci-dessus.
- Ampleur de la réduction de R5.09 et R6.03 : choix de l'équipe.

La correspondance des ressources hors périmètre (R3.07, R4.04, R5.05, R5.06, R6.02) est faite par
intitulé et objectif ; leur contenu n'a pas été comparé finement.
