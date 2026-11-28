// Code des exemples interactifs de la page `04-specialisation/01-front-profondeur/02-performance.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quelle optimisation aura le plus grand impact ? */
export const quiz1 = `<!-- Page avec :
  - 1 image hero de 3Mo (non optimisée, format PNG)
  - 20 images de galerie chargées au load
  - Une font Google Fonts (400 Ko)
  - Un bundle JS de 500 Ko

  Score Lighthouse Performance : 32/100 -->`;
