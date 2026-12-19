# Examen sur machine (S2, R2.11 Intégration ; R2.12 au PN 2022) — questions, réponses attendues, barèmes

Contenu réservé aux enseignants : il vit dans le dépôt et n'est **pas publié** sur le site
(Astro ne publie que `src/`). Les notes enseignant des pages, elles, sont dans le HTML de
chaque page et s'affichent avec `?enseignant=1` : n'y remettez pas de contenu d'examen.

## Grid (2.1.1)

Page : `src/content/docs/02-integration-maitrisee/01-css-avance/01-grid.mdx`

**Question de diagnostic (TD4) :** « Pourquoi Grid plutôt que Flexbox
pour ce layout ? » Réponse attendue : 2 dimensions, zones nommées,
structure de page vs alignement de composants.

## Animations (2.1.2)

Page : `src/content/docs/02-integration-maitrisee/01-css-avance/02-animations.mdx`

**Lien évaluation (TD4) :** « Pourquoi transform plutôt que
margin pour animer un déplacement ? » → Pipeline de rendu,
Layout vs Composite.

## event → state → render (2.3.1)

Page : `src/content/docs/02-integration-maitrisee/03-js-evenementiel/01-event-state-render.mdx`

**Question de compréhension type (diagnostic TD4) :**
« Pourquoi séparer l'état du rendu ? »
Réponse attendue : prévisibilité, maintenabilité, préparation frameworks.

## Variables CSS (2.1.4)

Les variables CSS sont valorisées dans la grille d'évaluation TD4 (critère CSS /6).

## Accessibilité WCAG (2.5.3)

Page : `src/content/docs/02-integration-maitrisee/05-outils-workflow/03-accessibilite.mdx`

**TD4 (examen sur machine) — Accessibilité (/3) :**
- Navigation clavier (Tab sur filtres et boutons) : /0.5
- Modale se ferme avec Escape : /0.5
- `aria-expanded` ou `aria-hidden` corrects : /0.5
- Focus visible : /0.5
- Focus revient après fermeture modale : /0.5
- `aria-live` sur la grille (bonus) : /0.5

**Règle du plafond :** « Un site non navigable au clavier ne
peut pas dépasser 10/20. » Concrètement : si les filtres ne
sont pas atteignables par Tab (ce sont des `<span>`) ET que
la modale ne se ferme pas avec Escape ET que le focus est
invisible → plafond à 10.

