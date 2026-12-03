# Rapport — étape 1 : un seul outil, un choix justifié

**Outil choisi : Grid.** La page a deux dimensions : sur grand écran, `contenu` et `encart`
partagent une ligne, tandis qu'`entete` et `pied` occupent toute la largeur. C'est une grille
de lignes **et** de colonnes, que `grid-template-areas` décrit en une fois et qu'une media query
réorganise sans toucher au HTML ; en Flexbox, il faudrait un conteneur de plus pour la ligne
du milieu, donc modifier le HTML.

## Étape 2 — vérifications

- 375px, 768px : une colonne, zones dans l'ordre du document ; cartes empilées puis sur deux colonnes.
- 1440px : `contenu` et `encart` (18rem) côte à côte ; cartes sur deux ou trois colonnes.
- Zoom à 200 % : la page repasse en une colonne (60rem s'évalue en pixels CSS), rien n'est coupé.
- Inspecteur Grid des DevTools : les noms des zones s'affichent sur `body` et la grille des cartes.
- Thème sombre : émulé dans le panneau Rendering, puis forcé avec `data-theme="sombre"` sur `<html>`.
- `prefers-reduced-motion: reduce` émulé : le bouton se déplace sans transition.
