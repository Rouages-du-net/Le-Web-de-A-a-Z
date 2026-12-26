# Fiche 4 : séance test « le petit modèle »

**But** : savoir si la séance IA2 de R1.18 tient en 1 h 30, si les consignes suffisent, et si les étudiants
retiennent l'essentiel. On teste **la séance**, pas les étudiants : rien n'est noté.

**Page** : [1.7.2 Apprendre à partir de données](https://web-a-z.rouages.net/01-fondations/07-comprendre-l-ia/02-apprendre-des-donnees/), jusqu'au tableau « Ce qu'un vrai modèle de langage fait autrement ».

## Avant (20 min)

- [ ] Ouvrir la page sur un poste de la salle ; manipuler le modèle ; essayer « Plein écran ».
- [ ] Lire la note enseignant : ajouter `?enseignant=1` à l'adresse.
- [ ] Prévoir un écran pour deux, un livre ou un journal par rangée, et l'impression du questionnaire (deux par étudiant).
- [ ] Trouver, si possible, une deuxième personne qui observe et chronomètre.
- [ ] Dire aux étudiants que c'est un essai, sans note et sans nom sur les feuilles.

## Questionnaire anonyme, au début **et** à la fin (3 min)

Le même deux fois : c'est l'écart qui nous intéresse. Un symbole choisi par l'étudiant relie ses deux feuilles.

1. Un assistant donne une réponse bien écrite et fausse. Pourquoi est-ce possible ?
2. On entraîne un programme uniquement avec des phrases vraies. Peut-il écrire une phrase fausse ? Oui / Non / Je ne sais pas. Pourquoi ?
3. « Un assistant d'IA, c'est juste un tableau qui compte les mots. » D'accord / Pas d'accord / Je ne sais pas. Pourquoi ?

<details>
<summary>Lecture des réponses</summary>

1. Attendu : il produit une suite vraisemblable, rien n'y représente le vrai. « Il ment » ou « il a un bogue » : pas acquis.
2. Attendu : oui, en mélangeant des morceaux de phrases vraies (« Nantes est sur la Garonne »).
3. Attendu : pas d'accord. C'est le risque principal de la séance : si **davantage** d'étudiants sont d'accord
   à la fin qu'au début, le tableau de comparaison n'a pas eu assez de place.

</details>

## Pendant : grille d'observation

Le questionnaire prend six minutes en tout : retirez-les de l'étape 5 pour cet essai.

| Étape | Prévu | Réel | Où bloquent-ils ? Que demandent-ils ? |
|---|---|---|---|
| 1. L'expérience de Shannon avec un livre | 15 min | | |
| 2. Observations 1 à 4, prévision écrite avant chaque clic | 30 min | | |
| 3. Mise en commun, quiz `comptage-stage` | 10 min | | |
| 4. Contexte de 1 à 4 mots, quiz `contexte-quatre-mots` | 15 min | | |
| 5. Tableau « Ce qu'un vrai modèle fait autrement » | 20 min (14 pour l'essai) | | |

À compter pendant l'étape 2 :

- binômes qui écrivent vraiment leur prévision avant de cliquer : ___ sur ___ ;
- binômes qui trouvent seuls le réglage « au hasard » : ___ sur ___ ;
- appels à l'aide sur **l'outil** : ___ ; sur **le sens** : ___ ;
- binômes qui ont fini en avance : ___ ; qui n'ont pas fini : ___.

## Après (10 min, à chaud)

1. Quelle consigne avez-vous dû reformuler ? Avec quels mots ?
2. Quelle étape supprimeriez-vous s'il ne restait qu'une heure ?
3. À quel moment avez-vous vu la surprise ou l'ennui ?
4. Referiez-vous la séance telle quelle ? Sinon, qu'est-ce qui change en premier ?

## Que décider ensuite

Ces seuils sont des repères de bon sens, pas des mesures validées.

| Constat | Décision |
|---|---|
| Une étape dépasse de plus de 10 min | La raccourcir, ou la donner en travail personnel |
| Plus d'un tiers bloque sur l'outil | Revoir les libellés du playground et la consigne |
| Question 2 : moins de deux tiers de « oui » justifiés à la fin | Allonger la mise en commun de l'étape 3 |
| Question 3 : plus de « d'accord » à la fin qu'au début | Donner plus de place au tableau de l'étape 5 |

Transmettez les **totaux**, jamais les feuilles des étudiants.
