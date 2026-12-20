# Banque de diffs d'évaluation : relire le code produit par une IA

Contenu réservé aux enseignants, non publié (voir le [README du dossier](../README.md)). Ne le
recopiez ni dans une page du livre ni dans une `<TeacherNote>`.

Le métier demande de plus en plus de **vérifier** du code qu'on n'a pas écrit, et en particulier
celui d'un agent de code. Cette banque évalue cette compétence **sans accès à une IA** : l'étudiant
reçoit un diff, la demande faite à l'agent et le résumé de l'agent, et il doit dire ce qui ne va
pas, le prouver, proposer la correction et décider comme un relecteur.

## Ce qui est sur le site, ce qui est ici

Le livre contient huit revues de diff **d'entraînement**, corrigées à l'écran (composant
`AICodeReview`, format `diff`) :

| Semestre | Chapitre | Revue | Écarts |
|---|---|---|---|
| S2 | 2.5.2 Travail collaboratif | Fermer le menu avec Échap | aucun écart grave (une remarque facultative) |
| S2 | 2.5.3 Accessibilité WCAG | Les filtres de la page des ateliers | 3 |
| S3 | 3.8.4 De la maquette au composant | Un nouveau thème « Éclairage » | aucun |
| S3 | 3.8.5 Piloter un agent de code | La note en étoiles (React) | 4 (en plus de l'exercice « droit de noter », 5 écarts) |
| S4 | 4.2.3 ORM et bases relationnelles | Renommer « ville » en « commune » | 2 |
| S4 | 4.3.6 Sécurité web fondamentale | Chercher et supprimer des avis | 3 |
| S5 | 5.3.8 L'IA dans la chaîne de livraison | Le résumé de PR, ouvert aux forks | 3 |
| S5 | 5.6.4 Confidentialité et coûts d'un modèle d'IA | La route de l'assistant | 5 |

Les diffs de ce dossier sont **différents** : autres projets, autres écarts, autres fichiers. Un
étudiant qui a fait les entraînements connaît la méthode, pas les réponses.

| Fichier | Semestre | Sujet | Écarts | Usage conseillé |
|---|---|---|---|---|
| [01-s2-formulaire-contact.md](01-s2-formulaire-contact.md) | S2 | Validation d'un formulaire (HTML, CSS, TS) | 3 | contrôle |
| [02-s2-galerie-propre.md](02-s2-galerie-propre.md) | S2 | Galerie en grille responsive | **aucun écart grave** | oral, ou en paire avec 01 |
| [03-s3-agenda-vue.md](03-s3-agenda-vue.md) | S3 | Composant Vue, tri, test | 4 | contrôle |
| [04-s4-profil-api.md](04-s4-profil-api.md) | S4 | API Express et Prisma : profil | 3 | contrôle, oral |
| [05-s4-deploiement-base.md](05-s4-deploiement-base.md) | S4 | Script de déploiement, schéma, secret | 3 | contrôle |
| [06-s5-dockerfile.md](06-s5-dockerfile.md) | S5 | Dockerfile « optimisé » | 4 | contrôle, oral |
| [07-s5-commande-ia-ci.md](07-s5-commande-ia-ci.md) | S5 | Workflow déclenché par un commentaire, boucle de correction par IA | 4 | contrôle |
| [08-s5-audit-ci-propre.md](08-s5-audit-ci-propre.md) | S5 | Audit des dépendances dans la CI | **aucun écart grave** | oral, ou en paire avec 06 ou 07 |

Chaque fichier contient : le contexte, la demande, le résumé de l'agent, le diff, les questions,
le corrigé (écarts, conséquence, preuve possible, correction, chapitre où la notion est apprise),
les fausses alertes prévisibles, le barème et des variantes.

## Trois usages

### Contrôle écrit (20 à 30 min par diff)

1. Imprimez le diff **avec des numéros de ligne** (par exemple `nl -ba diff.txt`, ou la colonne de
   numéros de votre traitement de texte) : les étudiants citent « ligne 23 », pas « la ligne du
   `fetch` ».
2. Distribuez la demande et le résumé de l'agent **avec** le diff : une partie des écarts n'existe
   que par rapport à la demande (ajout non demandé, exigence oubliée).
3. Consigne type, reprise dans chaque fichier :
   - pour chaque problème : la ou les lignes, ce qui ne va pas, la **conséquence concrète** (qui
     peut faire quoi, ce qui casse, ce que ça coûte), la correction demandée ;
   - une décision de relecteur (approuver, demander des changements, rejeter et relancer) et sa
     justification en trois phrases au plus ;
   - pour un écart au choix : comment le **prouver** (test, requête, manipulation au clavier,
     inspecteur, commande).
4. Annoncez qu'**un diff peut ne contenir aucun écart grave**. Mettez au moins une fois dans
   l'année un diff propre (02 ou 08) dans un contrôle : c'est la seule façon de mesurer le biais
   « il y a forcément un piège ».

### Oral au poste (10 min par étudiant)

- 3 min de lecture seule d'un diff (de préférence un diff court : 02, 04, 06 ou 08), puis
  l'étudiant commente à voix haute, ligne par ligne, comme en revue de pull request.
- Relances utiles : « Comment le prouveriez-vous ? », « Qu'écririez-vous en commentaire à
  l'auteur ? », « Approuveriez-vous en l'état ? Pourquoi ? », « Qu'est-ce qui n'est pas dans le
  diff et qui devrait y être ? ».
- Pour un diff propre, l'attendu est une approbation **argumentée par des vérifications**,
  pas un « je n'ai rien vu ».

### TP noté ou SAÉ

Recréez les fichiers du diff dans un dépôt de départ (l'état « avant »), appliquez le diff sur une
branche, et demandez : relecture écrite dans la pull request, **preuve exécutée** d'au moins un
écart (test qui échoue, requête qui contourne, capture de l'inspecteur), puis correctif. C'est
l'usage le plus proche du métier ; il demande une heure à une heure trente.

## Barème commun

Chaque fichier donne un barème sur 10, déclinaison de cette grille. Ramenez-le à votre échelle.

| Critère | Points | Ce qui est attendu |
|---|---|---|
| Écarts trouvés et localisés | 4 à 5 | lignes justes ; un écart grave pèse plus qu'un écart mineur (voir chaque fichier) |
| Conséquence expliquée | 2 | concrète : « un client connecté supprime l'avis d'un autre », pas « c'est une faille » |
| Correction proposée | 1,5 | réaliste, au bon endroit ; un commentaire actionnable |
| Décision argumentée | 1,5 | cohérente avec la gravité ; pour un diff propre, approbation justifiée par des vérifications |
| Signalements sans écart | jusqu'à −1 | −0,25 par signalement sans argument ; un signalement **argumenté** n'est pas pénalisé, même s'il ne figure pas au corrigé |

Règles de correction :

- **Une fausse alerte argumentée n'est pas une faute** : si l'étudiant défend un point non prévu
  avec une conséquence plausible, comptez-le comme une remarque juste. Les fichiers listent les
  fausses alertes prévisibles, avec ce qui les rend fausses.
- **Un écart trouvé sans conséquence ni correction** vaut la moitié des points de l'écart.
- **Plafond pour un diff propre** : un étudiant qui « rejette » un diff sans écart grave sans
  argument recevable n'a pas les points de décision, même s'il a fait de bonnes remarques
  mineures.
- **Pas de point pour la gravité seule** (« grave », « mineur ») : elle doit se voir dans la
  conséquence et dans la décision.

Les AC visés suivent le semestre : `AC14.02` au S2 (bénéfices et limites des IA en termes
de génération de code), `AC24.05` aux S3 et S4 (exploiter une IA pour accélérer,
optimiser **et contrôler** ses développements), `AC34.04` et `AC34.05` au S5
(piloter des outils IA pour le déploiement en continu ; intégrer des fonctionnalités enrichies par
l'IA).

## Comment varier

Le dépôt est public : ne donnez jamais un diff tel qu'il est écrit ici. Pour en faire une
variante en dix minutes :

1. **Changez le contexte** : noms de projet, de fichiers, de champs et de routes (les avis
   deviennent des commentaires, la boutique une médiathèque…).
2. **Déplacez les écarts** : la même faute dans un autre fichier ou une autre route ; un écart
   « supprimé » (ligne `-`) devient un écart « ajouté », et inversement.
3. **Échangez un écart** contre un écart de la même famille, pris dans un autre fichier de la
   banque ou dans le chapitre : `innerHTML` ↔ `v-html`, `$queryRawUnsafe` ↔ gabarit SQL concaténé,
   `write-all` ↔ `contents: write` sans raison, `outline: none` ↔ contraste insuffisant.
4. **Retirez tous les écarts graves** d'un diff pour en faire un diff propre : gardez les lignes qui
   « ont l'air suspectes » (elles deviennent les fausses alertes du corrigé).
5. **Changez le résumé de l'agent** : un résumé qui annonce un ajout (« j'ai aussi… ») ou un test
   ignoré (« 1 ignoré ») est un indice ; un résumé neutre rend l'exercice plus difficile.
6. **Ajustez la longueur** : 25 à 40 lignes de diff pour 20 min, 50 à 70 pour 30 min.

Vérifiez chaque variante comme un vrai diff : le code « avant » doit être plausible, et chaque
écart doit correspondre à une erreur typique d'agent (ajout non demandé, test affaibli, garde ou
validation supprimée pour « simplifier », erreur contournée au lieu d'être signalée, droits élargis
pour « faire marcher », borne de coût oubliée).

## Pourquoi ce format

- Il marche **sans IA** : aucune licence, aucun compte, aucune donnée envoyée, et la même épreuve
  pour tous.
- Il évalue ce que l'IA ne fait pas à la place de l'étudiant : juger, prouver, décider. Un étudiant
  qui fait générer son code et ne sait pas relire un diff échoue ici, qu'il ait ou non utilisé une
  IA pendant le semestre.
- Il est **progressif** : les écarts du S2 se voient au clavier et dans l'inspecteur, ceux du S5
  demandent de raisonner sur des droits, des déclencheurs et des coûts.
