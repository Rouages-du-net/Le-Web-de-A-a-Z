# R6.DWeb-DI.03 Développement Web et dispositif interactif (S6) : grille d'évaluation de production

Contenu réservé aux enseignants, non publié (voir [README](README.md)).

Conforme au PN 2027 (lot 6). La ressource (20 h, sans heures de TP) n'a pas d'épreuve sur table. Le
plan de la Partie 6 (note enseignant de l'index) le dit : « le mini-projet de RA (R2-R3) et la suite
de tests du projet de l'étudiant (Q2-Q3) se prêtent à une évaluation sur production, avec une grille
construite à partir des critères des exercices et des listes de contrôle des activités IA ». Voici
cette grille ; elle ne contient aucun sujet nouveau.

| | |
|---|---|
| **Ressource** | R6.DWeb-DI.03 Développement Web et dispositif interactif, PN 2027 (20 h, 0 h de TP) ; AC34.01 « Développer à l’aide d’un framework de développement côté client » ; AC34.02 « Développer à l’aide d’un framework de développement côté serveur » ; AC34.03 « Développer des dispositifs interactifs sophistiqués » ; AC34.04 « Piloter et combiner des outils IA pour le développement et le déploiement en continu » ; AC34.05 « Intégrer des fonctionnalités enrichies par l'IA » ; AC34.06 « Optimiser l'expérience utilisateur d'une application » |
| **Chapitres** | 6.1.2 Stratégie de test (et reprise de 5.3.10) · 6.2.1 Réalité augmentée · 6.3.1 Microservices et livraison (partie C, optionnelle) |
| **Production évaluée** | A : la suite de tests du projet de l'étudiant (séances Q2-Q3) ; B : le mini-projet de RA (séances R2-R3) ; C, si le département le souhaite : le service extrait en L2 |
| **Moment** | A rendue après Q3, B présentée en R3 (5 minutes avec démonstration, prévues au plan), oral individuel au poste de 10 min |
| **IA** | Autorisée pour produire (activités IA des chapitres), **pas** pendant l'oral |
| **Note** | /20 : A /9, B /7, oral /4 (avec C : A /7, B /6, C /3, oral /4) |

Correspondance avec les AC : A porte AC34.01 et AC34.06 (tests du front, accessibilité, rendu) et
AC34.04 (tests spécifiés, générés, puis mis à l'épreuve) ; B porte AC34.03 et AC34.06 (support et
repli) ; C porte AC34.02 et AC34.04. **AC34.05** n'a pas de chapitre au S6 (l'index de la Partie 6
renvoie à 5.6 et au stage) : il n'est pas noté ici.

## A. La suite de tests du projet (/9)

| Critère | Points | Ce qui est attendu | Source |
|---|---|---|---|
| Plan de test | 2,5 | `docs/plan-de-test.md` sur le modèle du chapitre : risques classés (pas des outils), tableau « risque, test, niveau, quand », règles, hors périmètre assumé ; niveau du risque le plus grave justifié | 6.1.2 « Un plan de test pour un projet réel », exercice « Le plan de test d'une application de covoiturage » |
| Trois lignes mises en œuvre | 2,5 | Un test de contrat qui décrit ce que le consommateur lit ; axe sur trois états d'une page, lancé après le chargement des données ; un test visuel ciblé, dont les références sont produites dans la CI | 6.1.2 « Les tests de contrat », « Les tests d'accessibilité automatisés », « Les tests visuels » (séance Q2) |
| Tests générés mis à l'épreuve | 2 | Cas du risque le plus grave écrits **avant** la génération ; comparaison avec les cas de l'agent ; score de mutation avant et après ; décision écrite dans le plan | 6.1.2, activité « Du plan de test aux tests, et retour » |
| Bout en bout dans la CI | 2 | Parcours critiques manquants ajoutés ; test instable corrigé ou mis en quarantaine avec un ticket ; plusieurs navigateurs ou `--shard` dans la CI | 5.3.10 (reprise, séance Q3) |

## B. Le mini-projet de RA (/7)

Le plan le resserre sur un seul objet posé et une seule action dans le DOM overlay (note enseignant
de 6.2.1).

| Critère | Points | Ce qui est attendu | Source |
|---|---|---|---|
| Poser sur la bonne surface | 2 | Hit-test vérifié quand il ne renvoie rien ; orientation testée avec Vitest (sol ou table, mur, plafond) ; objet ancré | 6.2.1, exercice « Ne poser que sur une surface horizontale », « Les ancres » |
| Support et repli | 2 | Fonctionnalités optionnelles en `optionalFeatures` ; la page dit ce qui manque ; repli sans RA, utilisable à la souris, au doigt et au clavier ; support vérifié aux sources (MDN, Immersive Web) et non promis de mémoire | 6.2.1 « Le support des navigateurs, et le repli » |
| Code généré prouvé | 1,5 | La liste de contrôle de l'activité, une preuve par ligne (lien, capture, sortie de console) et la décision : livrable, à corriger ou à remplacer par un repli | 6.2.1, activité « Une démonstration de RA générée, prouvée fonctionnalité par fonctionnalité » |
| Démonstration en conditions réelles | 1,5 | Présentation de 5 minutes en R3 ; essai sur appareil ou émulateur ; bouton du DOM overlay qui ne pose pas d'objet (`beforexrselect`) et reste lisible ; sécurité de la personne prise en compte | 6.2.1 « Tester et livrer », « Du HTML par-dessus la caméra : le DOM overlay » |

## C. Le service extrait (optionnel, /3)

| Critère | Points | Ce qui est attendu | Source |
|---|---|---|---|
| Contrat d'abord | 1,5 | Contrat écrit avant le service, tests du contrat des deux côtés ; un changement de champ sans rupture (exercice « Renommer un champ sans rien casser ») | 6.3.1, activité « Le contrat d'abord, le code ensuite » |
| Livrer et observer | 1,5 | Pipeline séparé ; identifiant de requête propagé ; journaux des deux services reliés | 6.3.1 « Livrer en continu un système à plusieurs services », « Observer un système réparti » |

## Oral individuel (/4)

Au poste, dix minutes, sans assistant : l'enseignant choisit un test de la partie A, l'étudiant le
fait échouer en cassant le code qu'il protège, puis le rétablit (2 pts) ; puis une question sur B
(2 pts), par exemple « Que fait votre page sur un iPhone ? Sur un ordinateur ? » ou « Pourquoi cette
fonctionnalité est-elle requise et pas optionnelle ? ».

## Règles de plafonnement

Elles reprennent les erreurs fréquentes des notes enseignant de 6.1.2 et 6.2.1.

1. **Plan de test qui liste des outils au lieu de risques** : critère « Plan de test » plafonné à
   1/2,5.
2. **Seuil de couverture présenté comme preuve** de qualité, sans mutation ni cas écrits à la main :
   critère « Tests générés mis à l'épreuve » plafonné à 0,5/2.
3. **Aucun repli** (la page n'affiche rien sans RA) : critère « Support et repli » à 0.
4. **Test que l'étudiant ne sait pas faire échouer** à l'oral : note finale plafonnée à 10/20.
