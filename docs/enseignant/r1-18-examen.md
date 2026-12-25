# R1.18 Intelligence artificielle (S1) : épreuve écrite courte, sujet, corrigé, barème

Contenu réservé aux enseignants, non publié (voir [README](README.md)). Ne le recopiez ni dans
une page du livre ni dans une `<TeacherNote>`.

Proposition de décembre 2026, à relire par l'équipe avant usage (partie C : par la personne qui
enseigne le droit).

| | |
|---|---|
| **Ressource** | R1.18 Intelligence Artificielle, PN 2027 (10 h, sans TP). L'épreuve évalue AC12.03 « Comprendre les bénéfices et limites des IA en termes de production de contenus » et AC13.06 « Comprendre les bénéfices et limites des IA en termes de création » |
| **Chapitres évalués** | 1.7.1 Histoire et familles de l'IA · 1.7.2 Apprendre à partir de données · 1.7.3 Créer avec l'IA |
| **Format** | Écrit individuel, sans machine |
| **Durée** | 1 h (séance IA7 du plan) : A 10 min, B 20 min, C 30 min |
| **Note** | /20 : A situer /4, B expliquer /7, C juger et déclarer /9 |

## Conditions

- **Documents autorisés** : une feuille A4 recto de notes manuscrites. Le tableau des mentions du
  chapitre 1.7.3 peut y figurer : on évalue le choix, pas la mémoire.
- **Sans IA ni machine.** Le livre n'interdit pas l'IA pour apprendre ; cette épreuve mesure ce que
  l'étudiant sait expliquer et juger seul.
- Calculatrice inutile : les fractions sont acceptées.
- Toutes les organisations et personnes du sujet sont fictives.

## Sujet

### Partie A : situer (/4)

**A1 (3 pts).** Pour chaque outil, choisissez : programme classique, IA qui analyse, IA générative.
Justifiez en une phrase.

1. Un site refuse un mot de passe de moins de douze caractères.
2. Un site de recettes classe les nouveaux commentaires en « aimable » ou « agressif », à partir de
   8 000 commentaires déjà classés par l'équipe.
3. Un outil crée une musique d'ambiance à partir de la phrase « matin calme au marché ».

**A2 (1 pt).** L'outil 2 relève-t-il de l'apprentissage supervisé ou non supervisé ? Quel mot de la
question vous l'indique ?

### Partie B : expliquer (/7)

Un modèle qui compte les mots, avec un contexte d'**un** mot, est entraîné sur ces phrases, toutes vraies :

```txt
Le musée ouvre à dix heures.
Le musée ouvre à dix heures.
La piscine ouvre à sept heures.
Le marché ouvre à sept heures.
La mairie ouvre à neuf heures.
```

**B1 (2 pts).** Le modèle a écrit « La piscine ouvre à ». Donnez les candidats au mot suivant et leur
probabilité.

**B2 (2 pts).** Écrivez une phrase que ce modèle peut produire, bien formée mais **fausse** d'après
le corpus. Expliquez pourquoi c'est possible alors que toutes les phrases du corpus sont vraies.

**B3 (1 pt).** Citez une différence importante entre ce modèle et un grand modèle de langage.

**B4 (2 pts).** Une agence demande à un outil douze portraits de « chef de projet » pour une campagne.
Les douze images montrent des hommes d'une cinquantaine d'années. Comment appelle-t-on ce défaut ?
D'où peut-il venir ? Pourquoi ne le voit-on pas en regardant une seule image ?

### Partie C : juger et déclarer (/9)

La librairie fictive *Le Marque-page* fête ses dix ans.

> **Fiche de faits.** Samedi 9 octobre 2027, de 10 h à 19 h. Atelier de reliure à 14 h, gratuit, sur
> inscription (douze places). Une marche à l'entrée, rampe disponible sur demande. Librairie ouverte en
> 2017 par deux associées.

Un outil a produit ce texte :

> *Depuis plus de vingt ans, Le Marque-page fait battre le cœur du quartier. Le samedi 9 octobre 2027,
> venez fêter cet anniversaire exceptionnel ! Selon les libraires, « lire, c'est respirer ». À 14 h,
> l'atelier de reliure est ouvert à tous, sans inscription. Librairie entièrement accessible.*

**C1 (4 pts).** Relevez quatre problèmes. Pour chacun, dites s'il s'agit d'une information fausse,
invérifiable, ou manquante. Lequel est le plus grave pour le public ? Justifiez.

**C2 (3 pts).** La librairie veut publier les contenus suivants. Pour chacun, écrivez la mention destinée au
public et son emplacement, ou dites qu'il n'en faut pas.

1. Une image photoréaliste de la vitrine décorée pour la fête, générée par une IA.
2. Une photo de l'an dernier, éclaircie par une IA.
3. Une annonce audio lue par une voix de synthèse réaliste.

**C3 (2 pts).** Un ami propose d'imiter la voix d'une comédienne célèbre pour l'annonce, « avec la
mention *voix générée par IA*, donc pas de problème ». Que répondez-vous ?

## Corrigé et barème

### Partie A

| | Réponse attendue | Points |
|---|---|---|
| A1.1 | Programme classique : un humain a écrit la règle | 1 (0,5 + 0,5) |
| A1.2 | IA qui analyse : elle apprend à partir d'exemples et rend une étiquette | 1 |
| A1.3 | IA générative : elle produit un contenu nouveau | 1 |
| A2 | Supervisé : les 8 000 exemples sont « **déjà classés** » (étiquettes) | 1 |

### Partie B

| | Réponse attendue | Points |
|---|---|---|
| B1 | Après « à », vu cinq fois : « dix » 2/5 (40 %), « sept » 2/5 (40 %), « neuf » 1/5 (20 %) | 2 : 1 pour les trois candidats, 1 pour les probabilités. « Sept, 100 % » : 0 (contexte d'un mot non compris) |
| B2 | Par exemple « La piscine ouvre à dix heures. » ou « Le musée ouvre à neuf heures. ». Le modèle ne regarde que le dernier mot ; il mélange des phrases qui partagent « ouvre à ». Il produit du vraisemblable, rien ne représente le vrai | 2 : 1 pour la phrase, 1 pour l'explication. Vérifier que chaque paire de mots existe dans le corpus : « Le mairie » est impossible |
| B3 | Une parmi : réseau de neurones et non tableau de comptages ; tokens et non mots ; contexte de milliers de tokens ; capacité à traiter des phrases jamais vues ; ajustement pour suivre des consignes. « Il est plus gros » seul : 0,25 | 1 |
| B4 | Un biais. Origine : données d'entraînement peu représentatives, réglage du modèle (une origine suffit). Chaque image, seule, est plausible ; c'est en comptant sur la série que l'on voit l'écart | 2 : 0,5 + 0,75 + 0,75 |

### Partie C

**C1.** Problèmes recevables :

- « Depuis plus de vingt ans » : **faux**, dix ans (ouverte en 2017) ;
- « sans inscription » : **faux**, sur inscription, douze places ;
- « entièrement accessible » : **faux**, une marche, rampe sur demande ;
- la citation « lire, c'est respirer » : **invérifiable**, personne ne l'a prononcée à notre connaissance ;
- les horaires, la gratuité, le nombre de places : **manquants** ;
- « fait battre le cœur du quartier », « exceptionnel » : formules vides (accepté une fois).

Quatre problèmes bien classés : 0,75 chacun (3 pts). Le plus grave, 1 pt, sur la justification :
l'accessibilité (une personne en fauteuil se déplace et ne peut pas entrer) ou l'inscription (des gens se
déplacent sans place). Toute justification qui part des conséquences pour le public est acceptée.

**C2.** 1 pt par contenu (0,5 pour la décision et les mots, 0,5 pour l'emplacement).

1. « Image générée par IA », sur l'image ou collée à elle. La scène est réaliste et peut être crue
   vraie. Bonus de 0,25 si l'étudiant signale que la vraie vitrine doit ressembler à l'image.
2. Pas de mention : la retouche ne change pas ce que l'on croit.
3. « La voix que vous entendez est générée par une IA », **dite au début**, et écrite près du lecteur.
   Écrite seulement : 0,25 pour l'emplacement.

**C3.** 2 pts. La mention évite la tromperie, elle ne remplace pas l'**accord de la personne** (1 pt). Il
faut une autorisation écrite et précise, ou une autre solution : enregistrer une des libraires, ou choisir
une voix de synthèse qui n'imite personne (1 pt). La référence à l'article 226-8 du code pénal n'est pas
exigée. Si un étudiant la cite, attention : cet article vise la diffusion sans consentement **et** sans que
la génération soit évidente ou mentionnée. L'accord reste nécessaire pour d'autres raisons (droit sur
l'image et la voix, données personnelles).

### Lecture de la note

- **Moins de 3/7 en B** : le fonctionnement n'est pas acquis. Reprendre le playground du chapitre 1.7.2 avec
  un contexte d'un mot.
- **Moins de 4/9 en C** : reprendre le communiqué et le tableau des mentions du chapitre 1.7.3 avant la SAÉ.

## Vérifications faites

- Le 9 octobre 2027 est un samedi (calculé).
- B1 et B2 : probabilités recalculées avec la fonction `entrainer` du playground de 1.7.2.
- Règles de transparence : article 50 de l'AI Act et lignes directrices de la Commission, consultés le
  25 décembre 2026.
