# Audit : mesure-t-on l'apprentissage de l'IA ?

Contenu réservé aux enseignants, non publié (voir [README](README.md)).

Audit du 20 décembre 2026, sur la branche du PN 2027. Il répond à une question : **dans les lieux
d'évaluation du livre, l'usage de l'IA est-il seulement demandé, ou noté ?** Puis il dit ce qui a
été ajouté aux grilles et aux épreuves pour combler les manques, sans changer le positionnement du
prologue ([0.4 Apprendre avec l'IA](../../src/content/docs/00-prologue/04-apprendre-avec-ia.mdx) :
la transparence avant tout, aucune interdiction, cinq niveaux de supervision, un journal de
décisions).

## Méthode

**Les cinq éléments cherchés**, dans chaque lieu :

| Code | Élément | Ce qui le prouve |
|---|---|---|
| **J** | Journal de décisions | Entrées en cinq points (prévu, demandé, vérifié, faux, refaire seul), prologue 0.4 |
| **A** | `AGENTS.md` | Charte du dépôt, pertinente et tenue à jour (3.8.5) |
| **R** | Relecture d'un code généré | Un *diff*, un correctif ou des tests produits par un outil, jugés et prouvés |
| **O** | Oral d'explication | Expliquer, et si possible modifier en direct, une partie produite par un outil |
| **D** | Déclaration d'usage | Quels outils, pour quoi, ou « aucun usage » |

**Demandé** : le sujet, un livrable ou une activité le réclame. **Noté** : un critère d'une grille
ou d'un barème le mesure, avec des points ou un poids. Pour les grilles des SAÉ (critères notés
de 0 à 3, note du volet = moyenne de ses critères), la **part indicative** d'un élément vaut
« critères IA du volet / nombre de critères du volet × poids du volet ».

**Les AC visés** (intitulés de `src/data/pn-2027.ts`) :

| AC | Intitulé (PN 2027) | Niveau |
|---|---|---|
| AC14.02 | Comprendre les bénéfices et limites des IA en termes de génération de code | 1 (S1-S2) |
| AC14.06 | Construire un site web en utilisant des outils métiers (IA, CMS, low code, no code...) | 1 (S1-S2) |
| AC24.05 | Exploiter une IA pour accélérer, optimiser et contrôler ses développements | 2 (S3-S4) |
| AC34.04 | Piloter et combiner des outils IA pour le développement et le déploiement en continu | 3 (S5-S6) |
| AC34.05 | Intégrer des fonctionnalités enrichies par l'IA | 3 (S5-S6) |

**Les 29 lieux d'évaluation inventoriés** : 9 grilles dans le livre (sept pages de SAÉ, le barème
du projet intégrateur du S5 en 5.4.1, la grille du TP de réalité virtuelle en 5.8.2), 18 fichiers
de `docs/enseignant/` (15 sujets d'examen, le projet court de R5.DWeb-DI.07, les grilles de
R5.DWeb-DI.08 et R6.DWeb-DI.03), le PAÉ (0.6) et le stage final (6.3.2).

## Lieux d'évaluation, avant correction

### Les SAÉ et les grilles du livre

| Lieu | Demandé | Noté (avant) | AC visé | Manque |
|---|---|---|---|---|
| SAÉ 1.05 (1.9.1) | J (livrable 4, « cheminement suivi » du PN) ; activité « critères relus par un chat » | J : un critère « usages de l'IA » sur 4 du volet Journal (15 %), soit **3,75 %** | AC14.02 | D implicite ; rien ne relie l'oral à une partie générée |
| SAÉ 2.01 (2.9.1) | J ; A (court `AGENTS.md` de l'activité) ; R (table de cas contre tests produits) | J : 1 critère sur 6 du Journal, **2,5 %** | AC14.02 | A et R demandés, non notés ; D implicite |
| SAÉ 2.03 (2.9.2) | J ; R (page générée, mesurée) | R : critère « contenu généré relu, corrigé, signalé », **sans points** (volet sans pondération) | AC12.03 (pas AC14.06) | L'IA comme outil métier, au sens d'AC14.06, n'est pas un critère ; D absente |
| SAÉ 3.01 (3.9.1) | J ; A (livrable 4) ; R (*diff* relu en PR, activité) | J : 1 critère sur 5 du volet Journal et suivi, **3 %** | AC24.05 | **A et R demandés, non notés** |
| SAÉ 3.03 (3.9.2) | J ; A (règles de calcul) ; R (jeu d'essai calculé à la main) | J : pistes explorées avec l'IA et usages, 2 critères sur 5, **6 %** | (AC24.05 hors fiche de la SAÉ) | A non notée ; le jeu d'essai « avant » n'est pas exigé dans la preuve |
| SAÉ 4.DWeb-DI.01 (4.9.1) | J ; A (en anglais) ; R (tranche confiée à un agent, relecture croisée des *diffs* en séance 5) | J : 1 critère sur 6, **2,5 %** ; le volet Preuves cite AC24.05 sans critère IA | AC24.05 | **A, R, O non notés** alors que c'est le niveau 4 (« superviser un agent ») |
| SAÉ 4.DWeb-DI.02 (4.9.2) | J ; A (invariants et part de création non déléguée) ; R (fonctionnalité vérifiée sur la borne) | J : 1 critère sur 4, **3,75 %** ; A en partie (la modification en direct « respecte les invariants de la charte ») | AC24.05 | O et R non notés |
| SAÉ 5.DWeb-DI.01, projet intégrateur (5.4.1, barème /30) | J ; A (charte) ; R (« *diffs* refusés ») ; D (« IA explicitée », exigée par le PN) | A : dans « Documentation (README, `AGENTS.md`, décisions) » /2 ; J : /3 sans mention de l'IA | AC34.04 (AC34.05 en trace PAÉ) | **D, R, O non notés** ; la combinaison d'outils (cœur d'AC34.04) n'est notée nulle part |
| TP réalité virtuelle (5.8.2, R5.DWeb-DI.09, /100) | J ; A ; R (« erreurs repérées dans le code généré ») | J : dans le Journal /15 ; A : la modification en direct respecte les invariants d'`AGENTS.md` | (AC34.03, AC34.06) | O non noté ; pas d'AC IA visé |

### Les épreuves de `docs/enseignant/`

Toutes se passent **sans IA pendant l'épreuve** (raison donnée dans chaque fichier ; le livre,
MDN et les documentations restent autorisés), sauf le projet court et les deux grilles de
production, où l'IA sert à produire mais pas à l'oral.

| Lieu | Demandé | Noté (avant) | AC visé | Manque |
|---|---|---|---|---|
| R1.10, R1.11, R1.12 (S1) | — | — | AC14.02 explicitement hors épreuve (évalué en SAÉ 1.05) | Aucun : choix assumé, l'AC est noté en SAÉ |
| R2.11, R2.12, R2.14 (S2) | — | — | (AC14.02 en SAÉ 2.01) | Aucun, même raison |
| R3.11 | — | **R** : oral, correction « proposée par une IA » à juger, 1 pt /20 | AC24.05 | Un seul correctif, le même pour tous |
| R3.14 | — | — | — | Les activités « zone générée » et « configuration générée » (3.7.1, 3.7.2) n'ont pas d'écho ; l'oral de conseil ne s'y prête pas : laissé tel quel |
| R3.DWeb-DI.12 | — | Indirect : valeurs attendues écrites avant (B2, B5), rattachées à AC24.05 | AC24.05 | **Aucun code généré à juger** alors que l'AC est annoncé |
| R3.DWeb-DI.13 | — | — | — | Aucune relecture, alors que 3.3.7 finit par « Spécifier pour une IA » |
| R4.DWeb-DI.06 | — | — | — | Aucune relecture, alors que 4.3.3 a l'activité « Un Dockerfile généré, accepté sur preuves » |
| R4.DWeb-DI.07 | — | **R** : A7 (paquet suggéré par un assistant, 0,75 pt) ; oral, *diff* de `package.json` proposé par un agent (0,5 pt) | AC24.05 | Pas de version où l'étudiant supervise vraiment un outil |
| R4.DWeb-DI.08 | — | — | — | Aucune relecture |
| R5.DWeb-DI.07 | `decisions.md` | **R** : A7, tests générés et score de mutation, 1 pt ; question d'oral « si un agent l'avait écrit » | AC34.04 | Pas de version où l'étudiant combine des outils |
| R5.DWeb-DI.07, projet court (variante) | J, IA autorisée pour le projet | **J** : journal /3 ; question d'oral « une erreur qu'un assistant a faite » | (AC34.01, AC34.04, AC34.06) | — |
| R5.DWeb-DI.10 | — | A3 (1 pt) : un job qui confie une PR à un modèle (IA **dans la chaîne**, pas usage personnel) | AC34.04, AC34.05 en appui | L'option « IA autorisée, oral doublé » est annoncée **sans barème** |
| R5.DWeb-DI.08 (grille) | Livrables produits avec l'IA | AC34.05 noté sur 20 (banc, route relais, sorties, données et coûts, oral) | AC34.05 | Rien à ajouter : la grille évalue l'intégration d'un modèle, pas l'usage personnel, et c'est son objet |
| R6.DWeb-DI.03 (grille) | Tests générés, démonstration de RA générée | **R** : « Tests générés mis à l'épreuve » 2 pts, « Code généré prouvé » 1,5 pt | AC34.04 | — |

### PAÉ et stage

| Lieu | Demandé | Noté | AC visé | Manque |
|---|---|---|---|---|
| PAÉ (0.6) | **D** et **J** : rubrique « Usage de l'IA » de la fiche de trace ; « L'analyse, c'est vous qui l'écrivez » | Par le jury du département, sur les cinq critères du PN ; le livre ne note pas | AC14.02 (S1-S2), AC24.05 (S3-S4), AC34.04 (S5-S6) | Hors du champ du livre : à reprendre dans la grille locale du PAÉ |
| Stage final (6.3.2) | **D** : « Votre usage de l'IA » dans le rapport ; trace type pour AC34.04 (« un *diff* refusé et pourquoi ») et AC34.05 | Par le département | AC34.04, AC34.05 | Hors du champ du livre : à reprendre dans la grille locale de soutenance |

## Synthèse avant correction

- **14 lieux sur 29** notaient au moins un des cinq éléments : 13 avec des points ou un poids
  (huit grilles du livre par le journal, R3.11, R4.DWeb-DI.07, R5.DWeb-DI.07, son projet court,
  R6.DWeb-DI.03) et un par un critère sans points (SAÉ 2.03).
- Élément par élément : le **journal** était noté partout dans les SAÉ, mais comme un critère parmi
  quatre à six d'un volet de 15 %, soit **2,5 à 6 % de la note** ; l'**`AGENTS.md`** n'était noté
  qu'au S5 (dans un critère /2 partagé avec le README) et indirectement par les invariants (4.9.2,
  5.8.2) ; la **relecture d'un code généré** n'était notée que dans quatre épreuves (de 0,5 à 3,5
  points sur 20) et **dans aucune grille de SAÉ**, alors que les activités IA des SAÉ du S3 au S5 la
  demandent toutes ; l'**oral sur une partie générée** n'était noté **nulle part** ; la
  **déclaration d'usage** n'était jamais un critère explicite.
- **Écart avec les AC.** AC14.02 était bien noté (SAÉ 1.05 et 2.01). AC14.06 ne prenait pas l'IA
  comme outil métier (SAÉ 2.03). **AC24.05** était annoncé par trois grilles et trois épreuves mais
  noté surtout par le journal : la supervision d'un agent (charte, *diff* relu), cœur du niveau 4,
  ne comptait pas. **AC34.04** (« piloter et combiner ») n'avait aucun critère sur la combinaison
  d'outils. **AC34.05** est bien couvert par la grille de R5.DWeb-DI.08.
- **Ce qui n'est pas un manque.** Les épreuves du S1 et du S2 n'évaluent pas l'IA : AC14.02 est
  explicitement confié aux SAÉ. Le PAÉ et le stage sont évalués par chaque département.

## Corrections apportées

Principe : aucun volet ni total modifié, aucune interdiction ajoutée ; des critères observables
ajoutés ou précisés **dans les volets existants**, de façon progressive. Dans les grilles en
pourcentage, ajouter un critère à un volet en dilue un peu les autres (la note du volet est une
moyenne), sans changer le poids du volet. Chaque grille de SAÉ a reçu un paragraphe « L'IA dans la
note » qui dit, en quatre à six lignes, ce qui est noté à ce semestre et qu'un rendu sans IA n'est
pas pénalisé.

| Semestre (niveau du prologue) | Ce qui est noté désormais |
|---|---|
| S1-S2 (1-2) | **D** et **J** explicites ; l'oral porte sur la partie générée si le journal en déclare une |
| S3 (3) | + **A** pertinent et tenu à jour ; + **R** tracé (fichiers comparés au plan, tests intacts, ajouts retirés, décision) |
| S4 (4) | + **O** : expliquer une partie générée désignée dans une PR, et la modifier en direct sans assistant |
| S5 (5) | + **combinaison d'outils justifiée** et ce qui n'a pas été délégué, 2 points identifiés |

### Grilles des SAÉ (fichiers du livre)

| Lieu | Ajout | Part indicative de l'IA, avant → après | Total |
|---|---|---|---|
| SAÉ 1.05 | Journal : déclaration d'usage (ou « aucun usage ») + cheminement en cinq points ; oral sur la partie générée déclarée | 3,75 % → 6 % | 100 % inchangé |
| SAÉ 2.01 | Journal : déclaration + entrée en cinq points, dont la table de cas confrontée aux tests produits ; A annoncée pour le S3 | 2,5 % → 4,3 % | 100 % inchangé |
| SAÉ 2.03 | Critère : usage déclaré, et la page générée comparée comme une option, mesures à l'appui (AC14.06) | 1 → 2 critères sans points | sans points |
| SAÉ 3.01 | Journal et suivi : `AGENTS.md` pertinent, mis à jour après un écart ; Preuves : relecture tracée d'un *diff* (AC24.05 ajouté au volet) ; sans agent, le *diff* d'un coéquipier ou fourni par l'enseignant | 3 % → 7,9 % | 100 % inchangé |
| SAÉ 3.03 | Journal : `AGENTS.md` aux règles de calcul de la note d'analyse, écarts consignés ; Preuves : jeu d'essai calculé **avant** génération | 6 % → 10,8 % | 100 % inchangé |
| SAÉ 4.DWeb-DI.01 | Oral : expliquer une partie générée désignée dans une PR (AC24.05 ajouté) ; Modification en direct : peut porter sur elle ; Preuves : *diff* de la tranche relu, un écart refusé ; Journal : `AGENTS.md` tenu à jour, usages déclarés | 2,5 % → 11,4 % (hors modification en direct) | 100 % inchangé |
| SAÉ 4.DWeb-DI.02 | Oral : expliquer la fonctionnalité confiée à l'agent (AC24.05 ajouté) ; Modification en direct : peut porter sur elle ; Journal : `AGENTS.md` (invariants, part de création non déléguée) | 3,75 % → 11 % (hors modification en direct) | 100 % inchangé |
| SAÉ 5.DWeb-DI.01 (5.4.1) | Oral /9 **dont /2** : expliquer une partie générée et justifier la combinaison d'outils (AC34.04) ; Modification /6 : une variante sur une partie générée ; Journal /3 : déclaration, *diffs* refusés ; Documentation /2 : charte à jour | ≈ 2,2 % → au moins 6,7 % (les 2 points identifiés), plus des parts du journal et de la modification | **6 + 9 + 6 + 4 + 2 + 3 = 30**, ramené à /20, inchangé |

Le rééquilibrage du S5 ne crée pas de points : les 2 points sur l'IA sont pris **dans** les 9 de
l'oral, parce que le PN demande que l'IA soit « explicitée et argumentée » et que l'oral est le seul
lieu où l'étudiant peut le faire sans aide. Une équipe qui n'a rien délégué justifie ce choix sur
les mêmes 2 points (niveau 5 : « la décision de s'en passer »).

### Épreuves (`docs/enseignant/`)

| Épreuve | Ajout | Total |
|---|---|---|
| R3.11 | Correctif à juger varié d'un étudiant à l'autre, renvoi à la [banque de diffs](banque-diffs/) | /20 inchangé |
| R3.DWeb-DI.12 | Question d'oral de relecture (un agent compte un mois manquant comme 0 et réécrit l'attendu du test) ; **variante « IA autorisée + oral »** | /20 ; variante A 6 + B 6 + oral 8 = 20 |
| R3.DWeb-DI.13 | Question d'oral de relecture (faille B3 « corrigée » dans le front par un agent) | /20 inchangé |
| R4.DWeb-DI.06 | Question d'oral de relecture (Dockerfile proposé par un assistant, 4.3.3) | /20 inchangé |
| R4.DWeb-DI.07 | **Variante « IA autorisée + oral »**, historique Git exigé pour lire l'ordre tests puis correction | variante 6 + 6 + 8 = 20 |
| R4.DWeb-DI.08 | Question d'oral de relecture (règle métier déplacée dans la route par un agent) | /20 inchangé |
| R5.DWeb-DI.07 | **Variante « IA autorisée + oral »**, avec « outils combinés et refus » (AC34.04) | variante 6 + 6 + 8 = 20 |
| R5.DWeb-DI.10 | L'option annoncée reçoit son barème : **variante « IA autorisée + oral »**, oral doublé | variante 6 + 6 + 8 = 20 |

Les questions de relecture s'ajoutent à la liste où l'examinateur choisit : elles ne changent ni le
nombre de questions posées ni le barème. Chaque variante garde l'oral sans assistant, la règle
« code non expliqué » sur le bloc désigné et les plafonds de l'épreuve ; elle double la durée de
l'oral (20 minutes), à organiser avec un second examinateur ou une séance à part.

## Synthèse après correction

- **19 lieux sur 29** notent au moins un des cinq éléments dans leur version de base (les 14
  d'avant, plus R3.DWeb-DI.12, R3.DWeb-DI.13, R4.DWeb-DI.06 et R4.DWeb-DI.08 par une question de
  relecture au choix, et R5.DWeb-DI.10 par sa variante désormais notée). Quatre épreuves ont une
  variante où l'usage de l'IA est noté en situation.
- **Chaque SAÉ** note la déclaration d'usage et le journal ; **à partir du S3**, l'`AGENTS.md` et
  un *diff* relu ; **à partir du S4**, l'oral sur une partie générée ; **au S5**, la combinaison
  d'outils, sur 2 points identifiés.
- **Correspondance avec les AC** : AC14.02 (SAÉ 1.05, 2.01), AC14.06 (SAÉ 2.03, IA comprise comme
  outil métier), AC24.05 (SAÉ 3.01, 4.DWeb-DI.01, 4.DWeb-DI.02 ; R3.11, R3.DWeb-DI.12,
  R4.DWeb-DI.07), AC34.04 (SAÉ 5.DWeb-DI.01, R5.DWeb-DI.07, R5.DWeb-DI.10, R6.DWeb-DI.03), AC34.05
  (R5.DWeb-DI.08, R5.DWeb-DI.10 en appui).

## Ce qui reste ouvert

- **TP de réalité virtuelle (5.8.2)** : sa grille est dans un chapitre, hors du champ de cette
  correction. Proposition à l'auteur : dans le volet « Modification en direct », « peut porter sur
  une partie produite par un agent ». Total /100 inchangé.
- **PAÉ et stage** : notés par chaque département. Le [guide IA de l'équipe](../../src/content/docs/enseignant/02-guide-ia-equipe.mdx)
  propose de reprendre dans la grille locale la rubrique « Usage de l'IA » de la fiche de trace et,
  pour la soutenance, une question sur un *diff* refusé.
- **R3.14** : laissée sans question de relecture, parce que son oral est un oral de conseil.
- **R5.DWeb-DI.07, projet court** : recentré sur la ressource en décembre 2026 (AC34.01, AC34.04, AC34.06 ; 8 h en FS11, épreuve individuelle en FS14)
  (voir son en-tête).
- **Rejouer** chaque nouvelle question d'oral sur la variante distribuée, comme le demande le
  README ; les réponses attendues renvoient aux chapitres et aux plafonds existants.
