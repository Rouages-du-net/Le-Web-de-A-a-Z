# R4.DWeb-DI.05 Dispositifs interactifs « créatifs » (S4) : grille d'évaluation de production

Contenu réservé aux enseignants, non publié (voir [README](README.md)).

Proposition de décembre 2026, conforme au PN 2027, à valider avec l'équipe de création. La ressource
(15 h dont 5 h de TP) n'a pas d'épreuve sur table : on évalue les prototypes faits en C1, C2 et C5. La
grille reprend les exercices et les activités du livre, sans sujet nouveau.

| | |
|---|---|
| **Ressource** | R4.DWeb-DI.05 Dispositifs interactifs « créatifs », PN 2027 (p. 289), compétence Créer ; AC23.02 « Imaginer, écrire et scénariser en vue d'une communication multimédia ou transmédia » ; AC23.03 « Prototyper et décliner une interface web multisupports » ; AC23.04 « Réaliser ou générer par IA des éléments multimédia (vidéos, animations, sons, 2D, 3D…) » ; AC23.06 « Exploiter une IA pour explorer différentes pistes et enrichir les processus créatifs » |
| **Chapitres** | 4.4.1 Mini-jeu en Canvas · 4.4.2 Entrées et capteurs · 4.4.4 Codage créatif (4.4.3 Premiers pas en 3D en variante) |
| **Production évaluée** | A : une série générative de trois variations ; B : un prototype jouable à deux entrées ; C : le dossier « trois pistes » |
| **Organisation** | En binôme ; oral de 8 minutes par binôme, une question par personne. Quatorze binômes : 1 h 52, soit la dernière séance de C6 |
| **IA** | Autorisée pour produire et déclarée, **pas** pendant l'oral |
| **Note** | /20 : A /5, B /6, C /4, oral /5 (l'oral est individuel) |

**Ne pas noter deux fois.** La SAÉ 4.DWeb-DI.02 note le dispositif final. Ici, on note des prototypes. Le
binôme peut travailler sur le thème de sa SAÉ, mais il rend l'état du prototype à la date de C6, avec
son historique Git.

## A. La série générative (/5) — AC23.04

| Critère | Points | Ce qui est attendu | Source |
|---|---|---|---|
| Déterminée par la graine | 2 | Même graine, même image, prouvé par la comparaison des pixels (`toDataURL`, `console.assert`) ; deux graines différentes donnent deux images différentes | 4.4.4, exercice « Une variation sur une graine » |
| Un système, une intention | 1,5 | La règle modifiée tient en une phrase ; les trois graines montrent l'étendue du système ; l'intention est dite avant de montrer | 4.4.4 « Du scénario au système » |
| Mouvement et confort | 1,5 | Image fixe si `prefers-reduced-motion`, pause réelle, aucun flash. Série sans animation : version fixe donnée d'office, noter la lisibilité et le contraste | 4.4.4 « Mouvement, flashs et accessibilité » |

## B. Le prototype jouable (/6) — AC23.02 et AC23.03

| Critère | Points | Ce qui est attendu | Source |
|---|---|---|---|
| Le scénario est dans la machine à états | 2 | Schéma des écrans et des transitions dessiné, conforme au code : une seule phase à la fois, un début, une fin, un retour au départ | 4.4.1 « Une machine à états pour les écrans du jeu » |
| Deux entrées, une seule logique | 2 | Clavier et pointeur au moins, par une couche d'actions ; utilisable au doigt sur téléphone (`touch-action`, cibles assez grandes) ; repli si un capteur manque ou est refusé | 4.4.2, exercice « Une couche d'actions pour Récolte » |
| Un test, un changement | 1 | Test de couloir avec une personne extérieure au binôme : ce qu'elle a fait, ce qui a été changé ensuite | 4.4.2 « Concevoir pour l'utilisateur au centre » |
| Accessible | 1 | Jouable au clavier seul ; score et fin annoncés dans la page et pas seulement dessinés ; rien d'essentiel porté par le son seul | 4.4.1 « Un jeu accessible » |

**Variante 3D.** Un prototype Three.js (4.4.3, « Déplacer la forme choisie sur le sol ») peut remplacer le
jeu : mêmes critères, le schéma décrivant les états de la scène (rien de choisi, forme choisie, déplacée).

## C. Le dossier « trois pistes » (/4) — AC23.06

| Critère | Points | Ce qui est attendu | Source |
|---|---|---|---|
| Spécification écrite avant | 1,5 | Intention, contraintes techniques et d'accessibilité, datées d'avant la première génération | 4.4.4, activité « Trois pistes générées, une spécification pour les juger » |
| Critique en contexte | 1,5 | Trois pistes, dont une codée soi-même, jugées point par point sur le support réel ; choix motivé | Même activité |
| Provenance | 1 | Pour chaque élément : outil, date, demande, modifications, conditions d'utilisation lues ; mention destinée au public si nécessaire ([1.7.3](../../src/content/docs/01-fondations/07-comprendre-l-ia/03-creer-avec-l-ia.mdx)) | 4.4.4 « Assets générés par IA » |

Un binôme qui ne veut pas utiliser d'IA analyse trois pistes trouvées ou fournies par l'équipe : mêmes points.

## Oral (/5, individuel)

Au poste, sans assistant. Chaque membre du binôme a quatre minutes ; l'enseignant choisit la partie.

| Critère | Points | Exemples |
|---|---|---|
| Modifier en direct | 3 | « Ajoutez un état *pause* au schéma, puis au code. » · « Changez la densité sans changer la composition des graines déjà choisies. » · « Associez l'action *sauter* à une autre touche. » Une modification expliquée mais inachevée : 2 |
| Expliquer un choix | 2 | « Pourquoi cette piste et pas l'autre ? » · « Que voit une personne qui a réduit les animations ? » · « Que se passe-t-il si `Math.random()` entre dans la boucle ? » |

Ces exemples sont publics : préparez les vôtres.

## Règles de plafonnement

1. **Code que l'étudiant ne sait pas expliquer** : sa note finale est plafonnée à 10/20.
2. **Prototype inutilisable au clavier** : partie B plafonnée à 3/6.
3. **`Math.random()` dans le dessin** : « Déterminée par la graine » plafonné à 0,5/2.
4. **Élément généré ou emprunté sans provenance** : « Provenance » à 0.
5. **Flash répété plus de trois fois par seconde** : « Mouvement et confort » à 0 ; ne pas projeter.

## Co-évaluation avec l'équipe de création

Si elle encadre C6, elle peut noter la scénarisation. Répartition possible : A /4, B /5, C /3, **D story-board
/4**, oral /4. Critères de D : le récit tient en trois phrases, chaque écran a un but, l'action de
l'utilisateur fait avancer le récit, le story-board précède le code. Dans ce cas, A, B, C et l'oral se
convertissent par règle de trois ; les plafonds 2 et 3 se convertissent de la même façon.
