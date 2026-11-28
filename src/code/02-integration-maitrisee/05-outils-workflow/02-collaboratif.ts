// Code des exemples interactifs de la page `02-integration-maitrisee/05-outils-workflow/02-collaboratif.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Sur quel(s) fichier(s) y aura-t-il un conflit ? */
export const quiz1 = `# Alice travaille sur main :
# Elle modifie src/style.css ligne 5 : color: blue;

# Bob crée une branche feat/theme :
# Il modifie src/style.css ligne 5 : color: green;
# Il modifie src/main.ts ligne 12 : let count = 10;

# Alice merge main. Bob fait une PR.`;
