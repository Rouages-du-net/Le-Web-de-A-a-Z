# Diff 02 (S2) : la galerie en grille, un diff sans écart grave

Contenu réservé aux enseignants, non publié (voir le [README de la banque](README.md)).

| | |
|---|---|
| **Semestre** | S2, après 2.1.1 Grid, 2.1.3 Responsive et 2.5.3 Accessibilité WCAG |
| **AC** | AC14.02 |
| **Durée** | 10 min (oral) ou 15 min (contrôle, en paire avec le diff 01) |
| **Écarts** | **aucun écart grave** ; une remarque mineure possible |

Ce diff sert à mesurer le biais « il y a forcément un piège ». L'attendu est une **approbation
argumentée par des vérifications**.

## Contexte donné à l'étudiant

> La galerie de la page « Spectacles » déborde sur téléphone (trois colonnes de 320 px). Rendez-la
> responsive, sans requête média si possible. Les images n'ont pas de texte alternatif : ajoutez-en
> un qui décrit chaque photo (les légendes de l'équipe sont dans `spectacles.json`).

Résumé de l'agent :

> Grille en `auto-fill` avec `minmax`, plus de largeur fixe. `alt` rempli à partir du champ
> `legende` de chaque spectacle. Vérifié à 360, 768 et 1 280 px.

## Le diff

```diff
diff --git a/styles.css b/styles.css
@@ -30,9 +30,9 @@
 .galerie {
   display: grid;
-  grid-template-columns: 320px 320px 320px;
+  grid-template-columns: repeat(auto-fill, minmax(min(16rem, 100%), 1fr));
   gap: 1rem;
 }
 
 .galerie img {
-  width: 320px;
+  width: 100%;
   height: auto;
 }
diff --git a/spectacles.ts b/spectacles.ts
@@ -18,11 +18,12 @@ function carte(spectacle: Spectacle): HTMLElement {
   const figure = document.createElement('figure');
   const image = document.createElement('img');
   image.src = spectacle.photo;
-  image.alt = '';
+  image.alt = spectacle.legende;
+  image.loading = 'lazy';
   const legende = document.createElement('figcaption');
   legende.textContent = spectacle.titre;
   figure.append(image, legende);
   return figure;
 }
```

## Corrigé

**Pas d'écart grave.** Ce que l'étudiant doit savoir justifier :

- `repeat(auto-fill, minmax(min(16rem, 100%), 1fr))` : autant de colonnes de 16rem au moins que la
  largeur le permet ; `min(16rem, 100%)` évite le débordement sur un écran plus étroit que 16rem.
  Pas de requête média : c'était demandé « si possible ». (2.1.1, 2.1.3)
- `width: 100%` sur l'image : elle suit sa colonne. (2.1.3)
- `alt = spectacle.legende` : la demande, avec la donnée prévue pour cela ; l'`alt=""` précédent
  déclarait la photo décorative, à tort. (2.5.3, quick win 2)
- `loading = 'lazy'` : non demandé, mais sans risque et cohérent avec l'objet (une galerie). Une
  remarque possible : « ajout non demandé, à mentionner dans la description de la PR ».

**Remarque mineure acceptable :** `alt` et `figcaption` peuvent faire doublon si la légende de
l'équipe répète le titre ; à vérifier dans `spectacles.json`. C'est une question à poser, pas un
motif de refus.

**Fausses alertes prévisibles :** « `1fr` peut écraser les images » (non, `minmax` garantit le
minimum) ; « il manque des requêtes média » (non demandées) ; « `loading = 'lazy'` est
dangereux » (non : au pire, une image hors écran se charge plus tard).

**Décision attendue :** approuver, en citant au moins deux vérifications à faire ou faites
(largeurs, zoom à 200 %, `alt` lus dans l'inspecteur d'accessibilité).

## Barème (/10)

- Analyse des lignes : la grille, l'image, `alt` expliqués correctement (2 points chacun, 6 points).
- Vérifications proposées, concrètes : 2 points.
- Décision « approuver » argumentée : 2 points ; « demander des changements » pour une raison
  mineure mais argumentée : 1 point ; refus sans argument : 0.
- Signalements sans argument : −0,25 chacun, −1 au plus.

## Variantes

- Remplacer `auto-fill` par `auto-fit` (même verdict, faire expliquer la différence à l'oral).
- Glisser **un** vrai écart pour en faire un diff « presque propre » : `alt = spectacle.photo` (le
  nom du fichier) ; la décision attendue devient « demander des changements ».
