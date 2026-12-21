# Analyse A : compétences et cadre, PN LP-BUT MMI 2027 comparé au PN BUT MMI 2022

> **Document historique (19 décembre 2026).** Analyse faite avant le lot 0 : les codes du PN 2022 y sont
> cités à dessein, à côté de ceux du PN 2027, et les chemins, numéros de chapitre, de ligne et comptes
> du livre sont ceux du tag `pn-2022-2026`. Le texte n'est pas mis à jour ; correspondance des codes dans `src/data/correspondance-pn.ts` (annexe « Du PN 2022 au PN 2027 »), pages déplacées depuis dans `src/data/chemins-deplaces.ts`.

Tranche analysée : pages 8 à 40 du PN 2027 (objectifs, référentiel de compétences, cadre général, tableau de structure).
Sources : texte extrait du PDF du PN 2027, p. 8 à 40, vérifié sur le PDF (p. 31 et 40 relues en image) ; texte extrait du PDF du PN 2022 (p. 30-43 pour le parcours DWeb-DI et le cadre).
Livre : `src/content/docs/` (chemins ci-dessous relatifs à ce dossier sauf mention).
Notation des pages : « PN27 p. 35 » ou « PN22 p. 37 » (numéros imprimés en pied de page).

---

## 0. Les trois constats qui comptent le plus

1. **La compétence « Entreprendre » (C5) disparaît.** Le référentiel 2027 a **4 compétences** au lieu de 5 : Concevoir, Communiquer, Créer, Développer (PN27 p. 29). Pour DWeb-DI, les deux compétences du niveau 3 sont désormais **Concevoir** et **Développer** (PN27 p. 31 : seules ces deux colonnes ont un « Niveau 3 »). Les AC de gestion de projet, de pilotage, de qualité et d'entrepreneuriat d'Entreprendre 2022 passent dans Concevoir. Ce constat confirme ce que demandait la consigne : en 2022, la deuxième compétence de spécialité du parcours DWeb-DI était bien Entreprendre (PN22 p. 33 : niveaux 3 « Développer un écosystème numérique complexe » et « Entreprendre dans le numérique »). En 2027, c'est Concevoir.
2. **La numérotation reste la même alors que le sens change.** Développer reste C4, donc les codes AC14.xx, AC24.xx et AC34.xx existent dans les deux PN avec **des intitulés différents** : 2022 AC14.01 = environnement de développement, 2027 AC14.01 = pages fluides à partir de maquettes. Les deux AC24.03/AC24.04 sont permutés, AC24.05 (SEO) devient l'IA, AC34.04 et AC34.05 deviennent l'IA. Concevoir passe de C2 à **C1** (AC21.xx 2022 = Comprendre ; AC21.xx 2027 = Concevoir). Le livre cite **344 codes AC dans 78 fichiers**. Chaque citation est donc ambiguë dès qu'on change d'édition.
3. **L'IA entre dans les AC de Développer à chaque niveau** (AC14.02, AC24.05, AC34.04, AC34.05) et dans deux composantes essentielles (CE4.04, CE4.05). Le livre est déjà très fourni sur l'usage de l'IA *pour apprendre et coder* (105 `<LLMActivity>`). En revanche, **aucun chapitre n'intègre un modèle d'IA dans une application** (AC34.05) : on ne trouve aucune occurrence d'API de LLM, de RAG ou d'interface conversationnelle. Seul MediaPipe apparaît, dans un atelier.

---

## 1. Ce qui change dans le cadre

### 1.1 Nom du diplôme : « BUT » devient « LP-BUT »

- Le PN 2027 nomme partout la formation « LP-BUT » : « La Licence Professionnelle -Bachelor Universitaire de Technologie MMI propose trois parcours » (PN27 p. 9). Les années s'appellent « LP-BUT 1&2 » et « LP-BUT 3 » (PN27 p. 40), et l'on trouve aussi « première année de LP-BUT » (PN27 p. 38).
- **Le statut juridique ne change pas, seule l'étiquette change.** Le PN 2022 disait déjà qu'il « complète l'annexe 1 de l'arrêté relatif aux programmes nationaux de la licence professionnelle – bachelor universitaire de technologie » (PN22 p. 9), et le PN 2027 reprend la même phrase (PN27 p. 9).
- Autres changements d'intitulé : le parcours « Stratégie de communication numérique et design d'expérience » devient « Communication numérique et production de contenus » (PN27 p. 9-10), et le ministère devient « de la Recherche et de l'Espace » (pied de page). Le parcours DWeb-DI garde son nom.
- **Impact sur le livre (S)** : les mentions « BUT » sont à mettre à jour dans l'édition principale :
  - `index.mdx` l. 3, 9, 67 ; `astro.config.mjs` l. 141 (description du site) ;
  - `00-prologue/03-carte-du-parcours.mdx` l. 82-84 ; `00-prologue/02-philosophie-pedagogique.mdx` l. 127 ;
  - `02-integration-maitrisee/index.mdx` l. 75 ; `enseignant/index.mdx` l. 29 ;
  - `06-vers-le-metier/index.mdx` l. 12 ; `06-vers-le-metier/03-livrer-en-pro/02-reussir-le-stage-final.mdx` l. 19 ;
  - `05-autonomie-professionnelle/04-projet-integrateur/03-veille.mdx` l. 256 ; `04-specialisation/02-back-profondeur/04-securite.mdx` l. 192 ; `annexes/boite-a-outils.mdx` l. 221.

  Je suggère d'écrire « LP-BUT » à la première occurrence, puis d'accepter « BUT » dans le texte courant, puisque c'est l'usage étudiant.
- **Coquille à signaler** : `annexes/mapping-ac-chapitres.mdx` l. 21 écrit « PN LP-BUT MMI 2022 ». Le PN 2022 dit « B.U.T. ». Il faut corriger dans l'édition figée (elle a été taguée, donc la correction relève de l'archive) ; dans l'édition principale, le fichier sera de toute façon réécrit.
- **Ambiguïté à vérifier (hors PN)** : les pages 8-40 ne disent pas à partir de quelle rentrée le PN s'applique, ni s'il s'applique progressivement (LP-BUT 1 d'abord, puis 2 et 3). Si la mise en œuvre commence à la rentrée 2027 et avance année par année, des étudiants de 2e et 3e année resteront sous le PN 2022 jusqu'en 2029. Or le bandeau de l'archive dit « années 2022-2026 » (`src/components/overrides/Banner.astro` l. 15). Il faut vérifier l'arrêté avant de figer ce libellé.

### 1.2 Le PAÉ remplace l'ancienne « démarche portfolio »

| Point | PN 2022 (p. 40-41) | PN 2027 (p. 37-38) |
|---|---|---|
| Nom | « démarche portfolio » | « Portfolio d'Apprentissage et d'Évaluation (PAÉ) » |
| Granularité | un portfolio | « L'étudiant construira donc un PAÉ pour chaque compétence » (p. 37). Des fiches distinctes en découlent : PAÉ x.11 Concevoir, x.12 Communiquer, x.13 Créer, x.14 Développer. Pour DWeb-DI en S5-S6, seuls PAÉ 5.11/5.14 et 6.11/6.14 existent (sommaire p. 6-7) |
| Lien avec le portefeuille ou passeport | le portfolio « nommé parfois portefeuille de compétences ou passeport professionnel » (p. 40) | inversé : le PAÉ « doit se différencier du portefeuille de compétences ou passeport professionnel », qui relève du PPP (p. 37). Le PPP valorise le PAÉ dans un « Portfolio de présentation » (p. 38) |
| Calendrier | non détaillé | S1 : apprendre la démarche réflexive, et l'équipe évalue « l'acquisition de cette démarche ». À partir du S2 : « la montée en compétence lors des semestres impairs ; le niveau de compétence lors des semestres pairs » (p. 38) |
| Critères | non listés | « résultat, démarche, justification, retour critique, capacité d'adaptation » (p. 38) |
| Traces | traces et preuves | « qui, quand, quoi et où » pour contextualiser une trace ; « pourquoi et comment » pour faire la preuve de la montée en compétences (p. 38) |
| Lien avec les SAÉ | la SAÉ s'appuie sur la démarche portfolio | « Le travail mené en SAÉ permet de constituer le PAÉ. L'évaluation de ce PAÉ dépasse la seule vérification d'un livrable » (p. 37) |
| Acteurs | équipe pédagogique | enseignants de PPP, enseignants de la « SAÉ Démarche Portfolio », encadrants des SAÉ (p. 38) |

**Impact sur le livre :**
- `06-vers-le-metier/03-livrer-en-pro/02-reussir-le-stage-final.mdx` l. 135-150, section « La démarche portfolio : des traces aux preuves ». La logique collecter → sélectionner → argumenter est déjà la bonne. Il faut la renommer PAÉ, la répartir par compétence (Concevoir **et** Développer), y ajouter les cinq critères et la grille « qui/quand/quoi/où » puis « pourquoi/comment ». Les lignes 69-70, 172-175 et 298 citent des AC35.xx : à remplacer par AC31.05, AC31.06 et AC31.04 (voir § 2). **M**
- `06-vers-le-metier/index.mdx` l. 57 « la démarche portfolio du S6 » → PAÉ 6.11 et 6.14. **S**
- `05-autonomie-professionnelle/04-projet-integrateur/03-veille.mdx` l. 256 : « La veille documentée nourrit directement le portfolio de compétences demandé pour le diplôme ». La formule est **contraire au PN 2027**, qui distingue explicitement le PAÉ du « portefeuille de compétences ». À reformuler, par exemple « fournit des traces pour le PAÉ Développer ». **S**
- `04-specialisation/05-vers-le-stage/02-arriver-sur-un-projet.mdx` l. 240 : le « portfolio où chaque entrée est une trace des AC » est en réalité le PAÉ. Il faut préciser. **S**
- `01-fondations/index.mdx` l. 117 (séance DW2, « votre portfolio S1 en ligne ») : il s'agit d'un **portfolio de présentation**, rattaché au PPP et à la SAÉ 2.03 « Construire sa présence en ligne » (sommaire PN27 p. 2). Le libellé peut rester, mais il faut dire en note que ce n'est pas le PAÉ. **S**
- Le livre n'a **aucune page transversale** sur la démarche PAÉ, alors que le PN la fait commencer en S1 et en fait une SAÉ à part entière. Je propose une page du prologue, « Le PAÉ : des traces aux preuves », reprise à chaque partie par une rubrique « Traces pour le PAÉ » dans les pages de projet (`0*/09-projets-du-semestre/*`). **M**

### 1.3 Heures totales et répartition (PN27 p. 40, vérifié sur le PDF ; PN22 p. 43)

| Ligne | S1 | S2 | S3 | S4 | S5 | S6 | Total | Écart avec 2022 |
|---|---|---|---|---|---|---|---|---|
| Heures d'enseignement (ressources + SAÉ) | 450 | 450 | 430 | 200 | 400 | 70 | 2000 | inchangé |
| % d'adaptation locale | 32 | 32 | 31 | **45** | 38 | 25 | 33 | 2022 : 34/34/31/40/35/25 |
| Heures définies localement | 140 | 140 | 130 | 90 | 150 | 17 | 667 | 2022 : 150/150/130/80/140/17 |
| dont SAÉ locales | 110 | 110 | 80 | 50 | 60 | 7 | | 2022 : 120/120/80/40/50/7 |
| dont à définir entre ressources et SAÉ | 30 | 30 | 50 | 40 | 90 | 10 | | inchangé |
| Ressources définies nationalement | **310** | **310** | 300 | **110** | **250** | 53 | 1333 | 2022 : 300/300/300/120/260/53 |
| TP nationaux / TP locaux | 160/10 | 160/10 | 130/20 | 40/20 | 90/50 | 0/10 | 700 | inchangé |
| Projet tutoré | 100 | 100 | 120 | 80 | 150 | 50 | 600 | inchangé |
| Semaines de stage | 0 | 0 à 4 | 0 | 8 à 12 | 0 | 12 à 16 | 22 à 26 | inchangé |

Lecture : 10 h de ressources nationales passent de S4 et S5 vers S1 et S2, et l'adaptation locale fait le mouvement inverse. Le plafond devient « max 40 % du volume d'enseignement **annuel** » : le mot « annuel » est nouveau et explique les 45 % du S4 (sur l'année 2 : 220/630 = 35 %). Le PN ne mentionne **aucun ECTS**, ni en 2022 ni en 2027 (0 occurrence) : l'information relève de l'arrêté, pas de cette tranche.

**Impact sur le livre :** les plans de séances des index de partie sont calés sur les heures et les numéros de ressources 2022. Exemples : `01-fondations/index.mdx` l. 62-67 et 88 (« R1.11 Intégration — 25 h au PN, dont 15 h de TP »), puis les sections « Ressources du PN » de `02-…/index.mdx` à `06-…/index.mdx`. Or **la numérotation des ressources a glissé** : au S1 2027, R1.10 = Intégration, R1.11 = Développement Web, R1.12 = Hébergement (sommaire PN27 p. 2), alors qu'en 2022 c'était R1.11, R1.12 et R1.13. En S6, R6.DWeb-DI.02 devient R6.DWeb-DI.03 (sommaire p. 7). Le volume horaire de chaque fiche ressource est hors de ma tranche, mais toutes les tables de séances sont à recaler. **L** (à combiner avec les analyses des autres tranches).

### 1.4 Alternance

Le texte est identique à 2022 : réduction du volume global « de 20% en première année, de 20% en deuxième année, et de 20% en troisième année » (PN27 p. 37 ; PN22 p. 40). **Aucun impact.** Le livre en parle peu (`00-prologue/03-carte-du-parcours.mdx` TeacherNote : « spécificités locales (SAÉ spécifiques, projets, alternance) »), ce qui reste suffisant.

### 1.5 Place des SAÉ

Ajouts de 2027 par rapport au texte de 2022 (PN27 p. 37) :
- les SAÉ permettent « de développer l'aptitude des étudiants à agir en situation professionnelle » et « l'acquisition et l'évaluation en situation d'une ou plusieurs compétences » (en 2022 : « l'évaluation en situation de la compétence ») ;
- la SAÉ est « une tâche authentique et représentative (emblématique) décrite dans le référentiel » ;
- « Chaque SAÉ engage l'étudiant dans une démarche active de production et de réflexion. Le travail mené en SAÉ permet de constituer le PAÉ ».

Le reste ne change pas : les 2000 h + 600 h mobilisables, les formes variées.

**Impact sur le livre :**
- Les grilles des pages de projet évaluent déjà la réflexion en plus du livrable : « Oral de justification (30 %) », « Résultat livré (15 %) » dans `03-front-moderne/09-projets-du-semestre/01-sae-3-dweb-di-01.mdx` l. 391-395 et `04-specialisation/09-projets-du-semestre/01-sae-4-dweb-di-01.mdx` l. 427-431. C'est **cohérent avec le PN 2027**. Il reste à relier explicitement chaque critère aux cinq critères du PAÉ. **S** par page
- Les intitulés et numéros de SAÉ changent : en S2, la SAÉ 2.03 devient « Construire sa présence en ligne » ; en S3, « SAÉ 3.01 » et « SAÉ 3.03 » n'ont plus de suffixe DWeb-DI (sommaire p. 5). Les fichiers `01-sae-2-03.mdx`, `01-sae-3-dweb-di-01.mdx` et `02-sae-3-dweb-di-03.mdx` ainsi que la liste « Liens avec les SAÉ » de `00-prologue/03-carte-du-parcours.mdx` sont donc concernés. Le détail relève de la tranche des fiches SAÉ.

### 1.6 Objectifs et description du parcours DWeb-DI (PN27 p. 10)

Métiers visés : « développeur web, intégrateur front-end, développeur full stack, concepteur d'applications interactives, développeur multimédia ou chef de projet technique ». Les évolutions intégrées sont citées ainsi : « intelligence artificielle, automatisation du développement, interfaces conversationnelles, réalité virtuelle et augmentée, applications immersives ou objets connectés ».

Ce que le livre en dit déjà :
- RV et RA : couvertes (5.1.5, 5.1.6, 6.2.1) ;
- objets connectés : partiellement (atelier `05-autonomie-professionnelle/05-ateliers/33-atelier-capteurs-et-materiels.mdx`, Web Serial et Web MIDI) ;
- automatisation du développement : CI/CD en 5.3.4 ;
- **interfaces conversationnelles : 0 occurrence** ;
- IA intégrée aux applications : voir AC34.05.

La sécurité n'apparaît plus que dans cette description (« applications performantes, accessibles et sécurisées », p. 10) : voir CE4.05 au § 2.4.

---

## 2. Référentiel de compétences, parcours DWeb-DI

### 2.1 Architecture

| | PN 2022 (p. 31-33) | PN 2027 (p. 29-31) |
|---|---|---|
| Compétences | C1 Comprendre · C2 Concevoir · C3 Exprimer · C4 Développer · C5 Entreprendre | C1 Concevoir · C2 Communiquer · C3 Créer · C4 Développer |
| Niveau 3 DWeb-DI | Développer « Développer un écosystème numérique complexe » ; Entreprendre « Entreprendre dans le numérique » | Concevoir « Construire, optimiser et déployer des expériences utilisateur » ; Développer « Développer une application riche dans un écosystème adapté » |
| Niveaux de Développer | N1 « Développer un site web simple et le met en ligne » ; N2 « Développer une application Web interactive » | N1 « … et le mettre en ligne » ; N2 identique ; **N3 renommé** |
| AC par niveau | 6/6/5 (Développer) | **6/6/6** : toutes les compétences ont désormais 6 AC par niveau |
| Développer N1-N2 commun aux 3 parcours | oui | oui : AC identiques p. 19, 27 et 35 |
| Concevoir N3 | — | commun aux 3 parcours (p. 16, 24, 32) |

Point ambigu : p. 9, « Les deux premières années reposent sur un socle commun ». Pourtant le sommaire (p. 5-7) prévoit des ressources R3.DWeb-DI.12 et R3.DWeb-DI.13 au S3 et des SAÉ 4.DWeb-DI au S4. Le texte de 2022 disait plus franchement « spécialisation dès la deuxième année » (PN22 p. 9). Les AC N1-N2 sont bien identiques pour les trois parcours ; c'est la *formation* qui diverge dès le S3.

### 2.2 Composantes essentielles de Développer (PN27 p. 35 ; PN22 p. 37)

| CE | 2022 | 2027 | Statut |
|---|---|---|---|
| CE4.01 | standards du Web et normes d'accessibilité | identique | identique |
| CE4.02 | concepts théoriques de l'informatique et des sciences de l'information | identique | identique |
| CE4.03 | code fonctionnel, sobre et réutilisable | identique | identique |
| CE4.04 | « outils favorisant un développement itératif et collaboratif » | « outils, **notamment les IA**, permettant un développement **efficace et productif** » | reformulé ; il absorbe l'ancien AC14.01 (environnement de développement) et perd « itératif et collaboratif » |
| CE4.05 | « en veillant à la **sécurité** des systèmes et des données » | « en étant capable d'**expliquer son code et de justifier les éléments générés avec une IA** » | **remplacé** : la sécurité sort des CE de Développer |

Le livre est très aligné sur la nouvelle CE4.05 : `00-prologue/04-apprendre-avec-ia.mdx`, sections « Quatre gestes à la place de "trouver l'erreur" », « Cinq niveaux de supervision » et « Le journal de décisions ». Pour la sécurité (5.3, 4.2.4), la justification devra s'appuyer sur les fiches ressources (34 occurrences de « sécuri » dans le PN 2027 complet) et non plus sur une CE.

Composantes de Concevoir 2027 (p. 32), qui couvrent ce qui relevait de Comprendre, Concevoir et Entreprendre en 2022 : CE1.01 écouter et observer les utilisateurs · CE1.02 collaboration entre parties prenantes (= ex-CE5.02) · CE1.03 enjeux humains, écologiques et éthiques (= ex-CE1.01) · CE1.04 contraintes juridiques et légales (proche de l'ex-CE5.03) · CE1.05 « accès aux services numériques pour tous » (**nouveau**, accessibilité) · CE1.06 « opportunités et limites de l'IA » (**nouveau**). Disparaissent : la veille technologique et les modèles de l'innovation (ex-CE5.01), ainsi que la sobriété numérique (ex-CE5.04), qui ne subsiste qu'en CE3.06 (Créer).

### 2.3 Situations professionnelles de Développer

- 2022 (p. 37) : classées par **type de structure**, « Petite structure », « Grande organisation », « Maintenance logicielle : support, maintenance corrective et évolutive, gestion de la dette technique ».
- 2027 (p. 35) : classées par **type de produit**, « Conception, intégration et déploiement de sites vitrines statiques », « Développement d'applications ou de services web interactifs », « Conception et développement de dispositifs interactifs ».

Conséquence : la maintenance et la dette technique ne sont plus une situation nommée. Les pages 5.4.2 Documentation et maintenabilité et 6.3.1 restent pertinentes au titre de CE4.03, sans ancrage direct. Concevoir 2027 (p. 32) : audit ergonomique, startup ou R&D, optimisation UX de services web, interactifs ou immersifs.

### 2.4 Développer : AC 2027 face à AC 2022 (PN27 p. 35 ; PN22 p. 37)

Méthode : intitulés comparés mot à mot ; couverture établie à partir de `annexes/mapping-ac-chapitres.mdx` et vérifiée par grep dans les pages.

#### Niveau 1 (S1-S2) : « Développer un site web simple et le mettre en ligne »

| AC 2027 | Intitulé 2027 | Origine 2022 | Statut | Chapitres du livre | Verdict |
|---|---|---|---|---|---|
| AC14.01 | Produire des pages web fluides à partir de maquettes graphiques et de recommandations ergonomiques | AC14.02 « … incluant un balisage sémantique efficace et des interactions simples » | **reformulé** : l'accent passe du balisage à la maquette et aux recommandations ergonomiques ; « interactions simples » disparaît du N1 | 1.2.x HTML sémantique · 1.3.x CSS · 1.3.4 Premiers layouts · 2.1 CSS avancé · 3.1.1 Décomposer (`03-front-moderne/01-penser-en-composants/01-decomposer.mdx` l. 87 : « Devant une maquette… ») | **partiel** : intégration très couverte, mais l'intégration *d'une maquette graphique* n'est enseignée qu'au S3. Au S1, la maquette n'apparaît que dans une TeacherNote (`01-fondations/index.mdx` l. 110), et rien ne relie le code aux recommandations ergonomiques |
| AC14.02 | Comprendre les bénéfices et limites des IA en termes de génération de code | — | **nouveau** | `00-prologue/04-apprendre-avec-ia.mdx` (« Où les modèles se trompent encore », « Chat et agent ») · 11 `<LLMActivity>` en Partie 1, 20 en Partie 2 | **couvert** sur le fond, mais jamais rattaché à un AC |
| AC14.03 | Générer des vues à partir de données structurées | AC14.03 « Générer des pages Web … » | reformulé (« pages » devient « vues ») | 1.4.x · 2.2.4 · 2.3.3 · 2.3.4 · 2.6.1 · 2.6.2 | **couvert** |
| AC14.04 | Déployer un site web en utilisant une solution d'hébergement standard | AC14.04 « Mettre en ligne une application Web … » | reformulé | 1.1.4 · 1.5.3 · 2.5.1 · 2.7.1-2.7.3 | **couvert** |
| AC14.05 | Modéliser les données d'un site web | AC14.05 « … d'une application Web » | reformulé | 2.2.2 · 2.6.2 · 2.6.3 | **couvert** |
| AC14.06 | Construire un site web en utilisant des outils métiers (IA, CMS, low code, no code...) | AC14.06 « Déployer et personnaliser … un CMS ou un framework MVC » | **reformulé et élargi** : le framework MVC disparaît ; l'IA, le low code et le no code apparaissent | 2.8.1 WordPress en local · 2.8.2 Personnaliser un thème | **partiel** : CMS couvert ; low code et no code absents (0 occurrence) ; aucune construction de site *par* l'IA |
| *(retiré)* | — | AC14.01 « Exploiter de manière autonome un environnement de développement efficace et productif » | **retiré** comme AC, transformé en CE4.04 | 0.5 · 1.1.3 · 1.1.4 · 1.5.1 · 2.2.1 · 2.5.1 | contenu toujours utile (CE4.04) ; à relabelliser |

#### Niveau 2 (S3-S4) : « Développer une application web interactive »

| AC 2027 | Intitulé 2027 | Origine 2022 | Statut | Chapitres du livre | Verdict |
|---|---|---|---|---|---|
| AC24.01 | Produire et optimiser des pages et applications web responsives | AC24.01 + volet « temps de chargement » d'AC24.05 | **fusionné** | 2.1.3 · 3.2.5 · 3.6.2 · 4.1.2 Performance · 4.1.4 · 3.7.1 | **couvert** |
| AC24.02 | Modéliser les traitements **et parcours utilisateurs** au sein d'une application web | AC24.04 « Modéliser les traitements d'une application Web » | **reformulé et élargi** (parcours utilisateurs) | 3.1.4 · 3.4.x · 3.5.x · 4.2.1 · 3.3.6 ; parcours : uniquement dans `03-front-moderne/09-projets-du-semestre/01-sae-3-dweb-di-01.mdx` (« Les trois parcours », l. 62) et la SAÉ 4.01 | **partiel** : la modélisation d'un parcours utilisateur (diagramme d'états ou de séquence, *user flow* lié au routage) n'est enseignée dans aucun chapitre |
| AC24.03 | Mettre en place un back office | AC24.02 « Mettre en place ou développer un back office » | reformulé (« ou développer » supprimé ; portée ambiguë : configuration plutôt que développement ?) | 3.3.5 · 3.3.6 Un back office · 4.2.1-4.2.3 · 4.2.6 | **couvert** |
| AC24.04 | Intégrer, produire ou développer des interactions riches ou des dispositifs interactifs | AC24.03, même intitulé | **identique**, numéro changé | 3.1.3 · 3.2.4 · 3.2.6 · 3.5.4 · 3.6 · 4.1.1 · 4.4.1-4.4.3 | **couvert** |
| AC24.05 | Exploiter une IA pour accélérer, optimiser et contrôler ses développements | — | **nouveau** | carte du parcours, niveaux 🟢3 « Prouver par les tests » et 🔵4 « Spécifier et superviser un agent » (`00-prologue/03-carte-du-parcours.mdx` l. 70-80) · 24 `<LLMActivity>` en P3, 15 en P4 | **couvert** sur le versant contrôle ; versant « accélérer et optimiser » moins explicite ; aucun rattachement à l'AC |
| AC24.06 | Configurer une solution d'hébergement adaptée aux besoins | AC24.06 | **identique** | 3.7.1 · 3.7.2 · 4.3.1 · 4.3.2 | **couvert** |
| *(scindé)* | — | AC24.05 « Optimiser … référencement et temps de chargement » | **scindé** : le temps de chargement passe dans AC24.01 ; le référencement sort de Développer vers **Communiquer AC22.03** « Optimiser le référencement et le positionnement d'un site web » (PN27 p. 33) | 4.1.5 SEO pour développeurs · 5.1.1 | à rattacher à AC22.03 (C2) |

#### Niveau 3 (S5-S6) : « Développer une application riche dans un écosystème adapté » (en 2022 : « Développer un écosystème numérique complexe »)

| AC 2027 | Intitulé 2027 | Origine 2022 | Statut | Chapitres du livre | Verdict |
|---|---|---|---|---|---|
| AC34.01 | Développer à l'aide d'un framework de développement côté client | AC34.01 | **identique** | 5.1.1 · 5.1.2 · 5.1.4 · 5.1.7 · 6.1.1 · atelier 11 | **couvert** |
| AC34.02 | Développer à l'aide d'un framework de développement côté serveur | AC34.02 | **identique** | 4.2.5 · 5.2.1-5.2.3 · 6.3.1 · ateliers 21-23 | **couvert** |
| AC34.03 | Développer des dispositifs interactifs sophistiqués | AC34.03 | **identique** | 4.4 · 5.1.5 · 5.1.6 · 6.2.1 · ateliers 12, 13, 31-34 | **couvert** |
| AC34.04 | Piloter et combiner des outils IA pour le développement et le déploiement en continu | partiellement AC34.05 (déploiement) | **nouveau** | 5.3.4 Intégration et déploiement continus (1 `<LLMActivity>`) · 5.3.5 · 6.3.1 (l. 297 : « Confiez le contrat à un agent… ») · carte du parcours, niveau 🟣5 | **partiel** : la CI/CD et l'usage d'agents existent mais séparément ; aucun chapitre ne montre l'IA *dans* la chaîne (agent sur PR, revue assistée en CI, garde-fous, coûts) |
| AC34.05 | Intégrer des fonctionnalités enrichies par l'IA | — | **nouveau** | atelier `05-autonomie-professionnelle/05-ateliers/34-atelier-captation-du-mouvement.mdx` (MediaPipe, modèle de vision embarqué) | **non couvert** pour l'IA générative : 0 occurrence d'API de LLM (openai, anthropic, mistral, ollama), de RAG, d'embeddings ou d'interface conversationnelle. Le sommaire du PN prévoit une ressource dédiée, R5.DWeb-DI.08 « Exploitation de modèles IA » (PN27 p. 6) |
| AC34.06 | Optimiser l'expérience utilisateur d'une application | — | **nouveau** | 4.1.2 Performance · 5.1.2 PWA · 5.1.3 Accessibilité avancée · 5.1.6 (test utilisateur RV) · 6.1.x | **partiel** : performance et accessibilité couvertes, sans démarche UX itérative (mesure d'usage, test, itération) côté application |
| *(retiré)* | — | AC34.04 « Concevoir et développer des composants logiciels, plugins ou extensions » | **retiré** | 3.2.1 · 4.1.4 · 5.1.8 Publier un composant · atelier 11 | contenu orphelin côté AC ; on peut le rattacher à AC34.01 et CE4.03 (« réutilisable ») |
| *(retiré ou dilué)* | — | AC34.05 « Maîtriser l'hébergement et le déploiement d'applications » | **retiré**, réparti entre AC34.04 (« déploiement en continu ») et AC24.06 | 5.3.4-5.3.6 · atelier 24 | reste couvert, à relabelliser |

Bilan pour Développer 2027 : **12 AC couverts**, **5 partiellement couverts** (AC14.01, AC14.06, AC24.02, AC34.04, AC34.06), **1 non couvert** (AC34.05).

### 2.5 Concevoir (C1) : AC 2027 face à 2022 (PN27 p. 32), avec Comprendre, Concevoir et Entreprendre 2022 (PN22 p. 34, 35, 38)

Le livre ne couvre pas tout Concevoir : beaucoup d'AC relèvent du design d'expérience, du droit et de l'économie (R1.03, R3.03, R5.02, R5.03, R6.01, R6.02). Le tableau indique où le livre apporte déjà quelque chose.

| AC 2027 | Intitulé 2027 | Origine 2022 | Statut | Chapitres du livre | Verdict |
|---|---|---|---|---|---|
| AC11.01 | Évaluer l'ergonomie d'un site web à l'aide de référentiels et de critères reconnus | AC11.02 (Comprendre) « Évaluer un site web… guides de bonnes pratiques » | reformulé | 1.2.2 Accessibilité (audit) · 2.5.3 WCAG et RGAA · 1.1.3 DevTools (Lighthouse) | **partiel** : accessibilité oui ; critères ergonomiques (Bastien et Scapin, Nielsen, Opquast) absents (0 occurrence pertinente) |
| AC11.02 | Identifier les utilisateurs, leurs usages et leurs besoins | AC11.05 + AC11.06 (Comprendre) | **fusionné** | personas uniquement dans les SAÉ 3 et 4 | hors périmètre (non couvert en S1-S2) |
| AC11.03 | Concevoir l'architecture de l'information et la navigation d'un site web | proche d'AC12.01 « Concevoir un produit … usage et fonctionnalité » | **nouveau** (rapprochement incertain) | 1.2.1 (repères, `nav`) · 1.3.4 | **partiel**, côté balisage seulement ; « architecture de l'information » : 0 occurrence |
| AC11.04 | Analyser et présenter une organisation et son environnement économique et juridique | AC11.01 (Comprendre) | reformulé (restreint) | — | non couvert (hors périmètre) |
| AC11.05 | Gérer un projet et documenter les travaux des parties prenantes | AC15.01 « Gérer un projet avec une méthode classique » | reformulé | 2.5.2 Collaboratif · pages de projet S1-S2 | **partiel** |
| AC11.06 | Découvrir un secteur professionnel et s'y insérer | AC15.03 et AC15.06 (**rapprochement incertain**) | fusionné ou reformulé | — | hors périmètre (PPP) |
| AC21.01 | Concevoir, réaliser et exploiter des enquêtes utilisateurs | AC21.04 (Comprendre) « parcours client à partir d'enquêtes de terrain » | reformulé | SAÉ 4.DWeb-DI.01 (enquête de terrain, `04-specialisation/09-projets-du-semestre/01-sae-4-dweb-di-01.mdx` l. 427) | **partiel** (SAÉ seulement) |
| AC21.02 | Présenter, justifier et défendre un cahier des charges UX (personas, parcours types, maquettes...) | AC21.05 + AC11.06 + AC22.01 | **fusionné** | SAÉ 3.01 et 4.01 | **partiel** (SAÉ seulement) |
| AC21.03 | Prototyper et tester des parcours utilisateur | AC22.02 (Concevoir) « recommandation ergonomique à partir des tests utilisateurs » | reformulé | SAÉ 3.01 (l. 289 « Maquette interactive et premier test utilisateurs ») · 4.4.2 · 5.1.6 | **partiel** |
| AC21.04 | Gérer un projet et organiser la collaboration entre les parties prenantes | AC25.01 (agile) + AC25.04 | **fusionné** (le mot « agile » disparaît) | 4.5.1 Travailler en agile · 4.5.2 · 2.5.2 · 5.3.4 | **couvert** |
| AC21.05 | Connaître, prendre en compte et respecter les contraintes juridiques et légales | AC25.06 | reformulé | 5.3.3 RGPD · 4.5.2 · RGPD cité dans 29 fichiers | **partiel** (droit du numérique côté données ; droit d'auteur et contrats hors périmètre) |
| AC21.06 | Comprendre un secteur économique et maîtriser les codes des réseaux professionnels | AC25.02 + AC25.03 + AC25.05 | **fusionné** | 4.5.2 (réseau, l. 42 ; codes écrits) | **partiel** |
| AC31.01 | Produire une recommandation ergonomique pour des applications multimédia | AC22.02 (passé du N2 au N3) | reformulé | SAÉ 3.01 l. 270 · SAÉ 4.01 l. 240 | **partiel** |
| AC31.02 | Construire et optimiser de manière itérative une expérience utilisateur | — | **nouveau** | 4.5.1 (itérations) · SAÉ | **partiel** |
| AC31.03 | Traduire les préconisations UX en contraintes fonctionnelles pour les autres parties prenantes | — | **nouveau** | 4.5.1 (récits, critères d'acceptation : 13 fichiers) · 6.3.1 (contrats) | **partiel**, mais c'est le meilleur point d'accroche du livre côté développeur |
| AC31.04 | Concevoir, présenter et défendre un projet entrepreneurial | AC35.03 + AC35.04 | **fusionné** | 5.4.4 Présenter et défendre · 6.3.2 | **partiel** : le volet « défendre » est couvert, le volet « entrepreneurial » relève de R5.03 et R6.01 |
| AC31.05 | Piloter un produit, un service ou une équipe | AC35.01 | **identique** | 5.4.1 · 4.5.1 · 6.3.2 | **couvert** |
| AC31.06 | Maîtriser la qualité d'un projet web ou multimédia | AC35.02 « … en projet Web ou multimédia » | **identique** (à un mot près) | 2.5.3 · 4.1.2 · 4.1.3 · 4.2.4 · 5.3.6 · 5.4.2 · 6.1.1 · 6.1.2 · 6.3.1 · 6.3.2 | **couvert** |

AC 2022 retirés sans successeur clair : AC11.03 (statistiques descriptives), AC11.04 (sémiotique), AC12.03, AC12.04 et AC21.01 (marketing, désormais dans Communiquer AC12.04), **AC15.02 (budgéter un projet)**, AC15.04, AC15.05 (personal branding, passé dans la SAÉ 2.03), AC15.07, AC21.02 et AC21.03 (audit de trafic, traitement statistique). Aucun ne touche au cœur du livre.

### 2.6 Communiquer (C2) et Créer (C3) : seulement les AC que le livre touche (PN27 p. 33-34)

| AC 2027 | Intitulé | Origine 2022 | Chapitres du livre | Remarque |
|---|---|---|---|---|
| AC22.03 | Optimiser le référencement et le positionnement d'un site web | AC22.04 (Concevoir) + volet SEO d'AC24.05 | 4.1.5 SEO pour développeurs · 3.7.1 · 5.1.1 | `04-specialisation/01-front-profondeur/05-seo-pour-developpeurs.mdx` est à rattacher ici |
| AC13.04 | Designer une interface web | AC13.05 (Exprimer) | — | hors périmètre |
| AC13.05 | Optimiser les médias en fonction de leurs usages et supports de diffusion | AC13.06 (Exprimer) | 1.2.5 Images, audio et vidéo · 3.2.5 (srcset, LCP) | appui |
| AC23.03 | Prototyper et décliner une interface web multisupports | **nouveau** | 4.1.4 Design systems | appui partiel |
| AC23.05 | Mettre en forme des données complexes pour informer et communiquer | volet « visualisation de données » d'AC23.06 (Exprimer) | 3.6.1 · 3.6.2 | `03-front-moderne/06-visualiser-des-donnees/*` cite des AC23.xx 2022 : **codes à revoir** |
| AC12.03, AC13.06 | bénéfices et limites des IA (contenus, création) | nouveaux | 0.4 | appui général |

---

## 3. Thèmes transversaux nouveaux ou renforcés

Fréquences dans le texte complet de chaque PN, 2027 face à 2022 : « IA » 315 / 0 ; « intelligence artificielle » 20 / 1 ; « écoconception / éco-conception » 48 / 7 ; « sobriété » 35 / 11 ; « accessibilit » 80 / 33 ; « RGAA » 7 / 0 ; « low code / no code » 15 / 0.

### 3.1 Intelligence artificielle : thème nouveau et structurant

Où le PN 2027 le place, dans ma tranche :
- objectifs : « Elle intègre les transformations liées à l'intelligence artificielle, à l'automatisation des outils de production… de manière raisonnée, critique et responsable » (p. 9) ; description de DWeb-DI (p. 10) ;
- composantes essentielles : CE1.06, CE4.04, CE4.05 ;
- AC de Développer à chaque niveau : AC14.02, AC14.06, AC24.05, AC34.04, AC34.05 ;
- autres compétences : AC12.03, AC13.02, AC13.06, AC22.05, AC23.04, AC23.06.

Hors tranche, le sommaire annonce R1.18 « Intelligence Artificielle » et R5.DWeb-DI.08 « Exploitation de modèles IA ».

Ce que le livre en dit déjà :
- `00-prologue/04-apprendre-avec-ia.mdx`, dont l'esprit correspond exactement à CE4.05 (expliquer et justifier) ;
- la progression en 5 niveaux de supervision (`00-prologue/03-carte-du-parcours.mdx` l. 70-80) ;
- 105 `<LLMActivity>` réparties sur toutes les parties (P0 : 4, P1 : 11, P2 : 20, P3 : 24, P4 : 15, P5 : 26, P6 : 5) ;
- la ligne « Usage des LLM (fil rouge) » de `annexes/mapping-ac-chapitres.mdx`.

**Le manque est l'IA comme composant d'une application** (AC34.05, interfaces conversationnelles p. 10) et l'IA intégrée dans la chaîne CI/CD (AC34.04).

### 3.2 Transition écologique, écoconception, sobriété : thème renforcé

Où le PN 2027 le place :
- objectifs : « responsabilité sociale et environnementale ; écoconception et sobriété numérique » (p. 9) ; DWeb-DI : « prendre en compte les enjeux … d'écoconception » (p. 10) ;
- CE1.03 « enjeux humains, écologiques et éthiques », CE3.06 « sobriété numérique », CE4.03 « code … sobre », CE2.05 « communication éthique, inclusive et durable ».

Hors tranche : la ressource R1.17 « Transition écologique et numérique responsable » (sommaire p. 2).

Ce que le livre en dit : une vraie section, « Éco-conception : la performance par la sobriété » avec le RGESN, dans `04-specialisation/01-front-profondeur/02-performance.mdx` l. 276-365, et une mention dans `05-autonomie-professionnelle/03-cybersecurite/05-docker.mdx` l. 538. **C'est tout : 2 fichiers.** Rien au S1-S2, alors que R1.17 arrive au S1, et rien sur le coût environnemental de l'IA.

### 3.3 Accessibilité : thème renforcé

Où le PN 2027 le place : objectifs « accessibilité et inclusion » (p. 9) ; DWeb-DI « applications performantes, accessibles » (p. 10) ; CE4.01 (inchangée) ; **CE1.05 « en permettant un accès aux services numériques pour tous »** (nouvelle) ; CE3.05 ; AC11.01 (ergonomie selon des référentiels). Hors tranche, la ressource R1.03 s'appelle « Ergonomie et Accessibilité ».

Ce que le livre en dit : c'est un point fort, avec WCAG dans 37 fichiers et RGAA dans 6 :
- 1.2.2 Accessibilité dès le départ ;
- 2.5.3 Accessibilité WCAG ;
- 5.1.3 Accessibilité avancée ;
- les audits avant et après du stage (6.3.2).

Il manque seulement le lien avec l'*ergonomie* (critères reconnus) pour AC11.01 et AC14.01.

### 3.4 Autres thèmes (p. 9)

- « Protection des données et éthique » : bien couvert (RGPD dans 29 fichiers, 5.3.3, atelier 34 sur le consentement caméra).
- « Esprit critique face aux plateformes, aux médias et aux systèmes algorithmiques » : couvert de façon diffuse (0.4).
- « Veille technologique et prospective » : 5.4.3 Veille. Attention, en 2027 la veille n'est plus une composante essentielle (c'était l'ex-CE5.01) ; elle n'apparaît que dans les objectifs.
- Low code et no code (AC14.06) : 0 occurrence dans le livre.

---

## 4. Actions sur le livre, par priorité

Effort : **S** < 1 h · **M** ≈ une demi-journée · **L** > une demi-journée.

### Priorité 1 : cohérence (sans elle, l'édition 2027 cite de faux AC)

| # | Action | Fichiers | Effort |
|---|---|---|---|
| 1 | Réécrire `annexes/mapping-ac-chapitres.mdx` pour le PN 2027 : C4 Développer avec les 18 AC du § 2.4, une section « C1 Concevoir » à la place de « C5 Entreprendre », des lignes C2/C3 (AC22.03, AC23.05) ; lien vers le PN 2027 ; mention « PN 2027 » dans chaque titre de tableau | `annexes/mapping-ac-chapitres.mdx` | M |
| 2 | Revoir les **344 citations d'AC dans 78 fichiers** (encadrés « Visée / Ancrage PN », TeacherNotes, grilles de SAÉ). Recommandation : un fichier de données unique (code → intitulé, par édition) et un composant `<AC code="AC24.02"/>` qui affiche l'intitulé de l'édition courante, pour éviter qu'un code ne change silencieusement de sens. Les collisions dangereuses sont listées plus bas | `grep -rlE "AC[123][0-9]\.[0-9]{2}" src/content/docs` | L |
| 3 | Remplacer C5 Entreprendre par C1 Concevoir et renommer le niveau 3 de Développer dans les présentations du parcours | `00-prologue/03-carte-du-parcours.mdx` l. 82-97 ; sections « Ressources du PN » de `01-…` à `06-…/index.mdx` (notamment `04-specialisation/index.mdx` l. 55-62, `05-autonomie-professionnelle/index.mdx` l. 49-59, `06-vers-le-metier/index.mdx` l. 50-69) | M |
| 4 | Remplacer « démarche portfolio » par la démarche PAÉ (par compétence, critères, qui/quand/quoi/où puis pourquoi/comment) ; corriger la confusion avec le « portefeuille de compétences » | `06-vers-le-metier/03-livrer-en-pro/02-reussir-le-stage-final.mdx` l. 135-175, 298 ; `06-vers-le-metier/index.mdx` l. 57 ; `05-…/04-projet-integrateur/03-veille.mdx` l. 256 ; `04-…/05-vers-le-stage/02-arriver-sur-un-projet.mdx` l. 240 | M |
| 5 | Remplacer « BUT » par « LP-BUT » (première occurrence et métadonnées) | liste du § 1.1 + `astro.config.mjs` l. 141 | S |
| 6 | Recaler la numérotation des ressources et les heures dans les plans de séances (R1.11→R1.10, R1.12→R1.11, R1.13→R1.12, R6.DWeb-DI.02→R6.DWeb-DI.03, etc.), en lien avec les tranches « fiches ressources » | 6 `index.mdx` de partie | L |

Collisions de codes (même code, autre sens), à traiter en premier dans l'action 2 :

| Code | 2022 | 2027 |
|---|---|---|
| AC14.01 | environnement de développement | pages à partir de maquettes |
| AC14.02 | balisage sémantique | IA et génération de code |
| AC24.02 | back office | modéliser traitements et parcours |
| AC24.03 | interactions riches | back office |
| AC24.04 | modéliser les traitements | interactions riches |
| AC24.05 | SEO et chargement | IA pour développer |
| AC34.04 | plugins et extensions | IA en développement et déploiement continus |
| AC34.05 | hébergement et déploiement | fonctionnalités enrichies par l'IA |
| AC21.0x, AC22.0x, AC23.0x | Comprendre, Concevoir, Exprimer | Concevoir, Communiquer, Créer |

### Priorité 2 : contenus manquants pour des AC nouveaux

| # | Action | Où | Effort |
|---|---|---|---|
| 7 | **Nouveau chapitre « Intégrer un modèle d'IA dans une application »** (AC34.05) : appel d'API de LLM côté serveur (clé jamais côté client), streaming, sortie structurée et validation, RAG minimal, injection de prompt, coût, sobriété, RGPD, évaluation ; un atelier d'interface conversationnelle accessible | Partie 5, groupe 5.2 ou nouvel atelier 2x (R5.DWeb-DI.08) | L |
| 8 | Section « L'IA dans la chaîne de livraison » (AC34.04) : agent sur branche ou PR, revue assistée en CI, garde-fous (tests obligatoires, périmètre des droits, secrets), traçabilité | `05-…/03-cybersecurite/04-ci-cd.mdx`, renvoi depuis 6.3.1 | M |
| 9 | Section « Low code, no code et sites générés par IA » (AC14.06) : construire le même petit site avec un outil no code, avec une IA, puis avec WordPress ; comparer la dépendance, l'accessibilité, l'export et le coût | groupe 2.8 Gérer des contenus | M |
| 10 | Rattacher explicitement aux AC14.02 et AC24.05 les activités IA existantes ; ajouter en Partie 1 un exercice court « bénéfices et limites » (même tâche faite à la main puis générée, avec une grille d'erreurs) | `00-prologue/04-apprendre-avec-ia.mdx`, Parties 1 et 3 | S à M |
| 11 | Intégrer une maquette au S1 (AC14.01) : exercice « de la maquette à la page » (maquette Figma fournie + 3 recommandations ergonomiques à respecter) | `01-fondations/03-css-les-bases/04-premiers-layouts.mdx` ou page de la SAÉ 1.05 | M |
| 12 | Modéliser un parcours utilisateur (AC24.02) : diagramme d'états ou de séquence d'un parcours, puis routes et états ; lien avec la SAÉ 3.01 | `03-front-moderne/02-du-vanilla-aux-frameworks/03-routage.mdx` ou groupe 3.5 | M |
| 13 | Optimiser l'UX d'une application (AC34.06) : boucle mesure → hypothèse → changement → re-mesure (Core Web Vitals, accessibilité, analytics respectueux, test à 5 utilisateurs) | Partie 5 (5.1) ou 6.1 | M |

### Priorité 3 : renforcements transversaux et finitions

| # | Action | Où | Effort |
|---|---|---|---|
| 14 | Écoconception dès le S1-S2 (budget de poids de page, RGESN en vocabulaire, coût d'un appel d'IA), dans le prolongement de la section de 4.1.2 | 1.2.5 Médias, 2.7.2, nouveau chapitre IA (action 7) | M |
| 15 | Ergonomie selon des critères reconnus (AC11.01) : une grille Bastien et Scapin ou Opquast à côté de l'audit d'accessibilité | `01-fondations/02-html-semantique/02-accessibilite.mdx` ou `02-…/05-outils-workflow/03-accessibilite.mdx` | S |
| 16 | Rattacher le SEO à AC22.03 (Communiquer) et non plus à Développer | `04-specialisation/01-front-profondeur/05-seo-pour-developpeurs.mdx`, mapping | S |
| 17 | Sécurité : justifier par les fiches ressources (plus par CE4.05) dans les encadrés « Visée » de 4.2.4 et 5.3.x | idem | S |
| 18 | Rattacher les contenus orphelins de l'ex-AC34.04 (5.1.8 Publier un composant, atelier 11) à AC34.01 et CE4.03 | encadrés de fin de page | S |
| 19 | Ajouter dans les pages de projet une rubrique « Traces pour le PAÉ » (qui/quand/quoi/où puis pourquoi/comment) et une page de prologue sur le PAÉ | `0*/09-projets-du-semestre/*`, `00-prologue/` | M |
| 20 | Distinguer le « portfolio de présentation » (PPP, SAÉ 2.03) du PAÉ dans la séance DW2 | `01-fondations/index.mdx` l. 117 | S |
| 21 | (Optionnel) un atelier « objets connectés » ou interfaces conversationnelles, cités p. 10 | Partie 5, ateliers | L |
| 22 | Vérifier dans l'arrêté le calendrier d'application avant de figer « 2022-2026 » dans le bandeau d'archive | `src/components/overrides/Banner.astro` l. 15 | S |

---

## 5. Points ambigus du PN à signaler

1. p. 9 « Les deux premières années reposent sur un socle commun », alors que le sommaire prévoit des ressources DWeb-DI dès le S3 et des SAÉ DWeb-DI au S4.
2. AC24.03 « Mettre en place un back office » : la suppression de « ou développer » laisse ouverte la question d'un back office configuré (CMS, *headless*) ou développé.
3. Les rapprochements AC11.03 ↔ AC12.01 (2022) et AC11.06 ↔ AC15.03/AC15.06 (2022) sont interprétatifs : aucune table de correspondance officielle ne figure dans les pages 8-40.
4. Aucun ECTS ni aucun calendrier de mise en œuvre dans la tranche analysée.
5. Arrondis du tableau p. 40 : 140/450 = 31,1 % affiché « 32 % » ; 17/70 = 24,3 % affiché « 25 % ». C'est sans conséquence, mais il ne faut pas recopier ces pourcentages comme exacts.
