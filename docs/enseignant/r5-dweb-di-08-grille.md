# R5.DWeb-DI.08 Exploitation de modèles IA (S5) : grille d'évaluation de production

Contenu réservé aux enseignants, non publié (voir [README](README.md)).

Conforme au PN 2027 (lot 6). La ressource n'a pas d'épreuve sur table : le plan de la Partie 5
(note enseignant de l'index) prévoit d'« évaluer sur production (banc d'évaluation, adaptateurs,
audit de la fonctionnalité d'IA du projet de la SAÉ) ». Cette grille rassemble les critères des
exercices et les livrables des activités IA de la section 5.6 ; elle ne contient aucun sujet
nouveau.

| | |
|---|---|
| **Ressource** | R5.DWeb-DI.08 Exploitation de modèles IA, PN 2027 (20 h dont 10 de TP) ; AC34.05 « Intégrer des fonctionnalités enrichies par l'IA » (seul AC de la ressource) |
| **Chapitres** | 5.6.1 Choisir un modèle · 5.6.2 Modèle distant ou local · 5.6.3 Enrichir le contexte, outils et agents · 5.6.4 Confidentialité et coûts |
| **Production évaluée** | La fonctionnalité d'IA du projet de la SAÉ, par trois livrables des activités IA : le banc et la fiche de décision (5.6.1), la route relais spécifiée et testée (5.6.2), la fiche données, AI Act et coûts de l'activité « Défendre la fonctionnalité d'IA de votre projet devant le commanditaire » (5.6.4) ; le banc du mini-RAG (5.6.3) en option |
| **Moment** | Livrables rendus après IA9 ; oral individuel de 10 min (fiche de 5.6.4 défendue sans notes ni assistant, comme le demande l'activité) |
| **IA** | Autorisée pour produire (c'est l'objet des activités), **pas** pendant l'oral |
| **Note** | /20 : livrables /12, oral individuel /8 |

## Grille (/20)

| Critère | Points | Ce qui est attendu (preuve à lire dans le livrable) | Source |
|---|---|---|---|
| Banc écrit avant l'essai | 3 | Tâche et format de sortie en une phrase ; au moins vingt cas avec leurs attendus, dont des cas difficiles ; critères classés code, humain ou modèle juge ; poids fixés **avant** l'essai (date du dépôt ou du commit) | 5.6.1 « Construire un jeu d'évaluation », activité « Prédire le gagnant, puis le mesurer » |
| Décision argumentée | 2 | Fiche de décision complétée : pronostic écrit, écarts expliqués cas par cas, critères autres que la qualité (latence, coût, licence, hébergement) ; ce que l'application fait des erreurs restantes | 5.6.1 « Décider, et écrire pourquoi » |
| Route relais | 3 | Spécification avec un critère vérifiable par point (droits d'appel, débit, taille, délai, essais, plafond de jetons, format des erreurs, journal) ; clé côté serveur ; tests avec un modèle factice (réponse, `429` puis succès, aucune réponse, `400`) ; aucun test n'appelle un vrai modèle | 5.6.2, activité « La route relais de votre projet, spécifiée avant d'être générée » |
| Sorties vérifiées | 2 | Sortie structurée validée (pas de `as MonType`), réponse jamais injectée en `innerHTML`, boucle d'agent bornée, action à risque confirmée dans le code et non dans la consigne | 5.6.3 « Une sortie structurée, et vérifiée », « Outils et agents » |
| Données, AI Act, coûts | 2 | Données envoyées et à qui, conditions du fournisseur datées et sourcées, minimisation ; mention prévue au titre de l'article 50 ; coût mensuel calculé (entrée, sortie, historique renvoyé) avec ses leviers ; impact environnemental cité avec source, date et périmètre | 5.6.4, activité « Défendre la fonctionnalité d'IA de votre projet devant le commanditaire » |
| Oral : défendre la fiche | 4 | Cinq minutes sans notes ni assistant, puis trois questions du commanditaire (exemples de l'activité : « Pourquoi ne pas tout faire en local ? », « Que se passe-t-il si un habitant écrit son numéro de sécurité sociale ? », « Combien coûtera le double d'utilisateurs ? ») | 5.6.4, même activité |
| Oral : prouver au poste | 4 | L'enseignant choisit une ligne de la spécification de la route relais ; l'étudiant montre le test qui la prouve, le fait échouer en modifiant le code, puis le rétablit ; ou rejoue un cas du banc et explique l'écart | 5.6.2 et 5.6.1 |

Pour un projet de SAÉ qui utilise un RAG, le banc du mini-RAG (5.6.3, activité « Votre assistant
RAG face à ses propres pièges » : dix questions, trois hors sujet, trois pièges, une seule chose
changée entre deux mesures) peut remplacer le critère « Banc écrit avant l'essai ».

## Règles de plafonnement

Elles reprennent les erreurs fréquentes listées dans les notes enseignant de la section 5.6.

1. **Clé d'API** dans le front, dans le dépôt ou dans un journal : livrables plafonnés à 6/12.
2. **Attendus ou poids écrits après avoir vu les réponses** : critère « Banc » à 0, critère
   « Décision » plafonné à 1/2.
3. **Un test qui appelle un vrai modèle**, ou aucun test de la route : critère « Route relais »
   plafonné à 1/3.
4. **Chiffre d'impact sans source, sans date ou sans périmètre** : critère « Données, AI Act, coûts »
   plafonné à 1/2.
5. **Fiche non défendue sans aide** à l'oral (lecture, réponses que l'étudiant ne sait pas
   justifier) : note finale plafonnée à 10/20, comme pour les épreuves sur table.

## Conduite

- Dans un projet en équipe, les livrables peuvent être communs ; l'oral est **individuel**, et
  chaque étudiant défend une partie qu'il n'a pas forcément écrite.
- Demandez le dépôt, pas une copie : l'historique montre si le banc précède l'essai.
- La ressource R5.DWeb-DI.10 évalue en appui le même AC34.05 (un modèle dans la chaîne de livraison,
  question A3 de [r5-dweb-di-10-examen.md](r5-dweb-di-10-examen.md)) : ne notez pas deux fois la
  même production.
