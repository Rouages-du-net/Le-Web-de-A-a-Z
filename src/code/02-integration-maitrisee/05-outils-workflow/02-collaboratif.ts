// Code des exemples interactifs de la page `02-integration-maitrisee/05-outils-workflow/02-collaboratif.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Sur quel(s) fichier(s) y aura-t-il un conflit ? */
export const quiz1 = `# Bob crée une branche feat/theme depuis main :
# Il modifie src/style.css ligne 5 : color: green;
# Il modifie src/main.ts ligne 12 : let count = 10;

# Pendant ce temps, Alice commite et pousse sur main :
# Elle modifie src/style.css ligne 5 : color: blue;

# Bob fusionne ensuite main dans sa branche, ou ouvre une PR vers main.`;

/** Voyez-vous la modification de Bob dans src/main.ts ? */
export const quiz2 = `# Ce matin, Bob a poussé sur GitHub un commit qui modifie src/main.ts.
# Vous êtes sur votre branche main locale, sans modification en cours.

git fetch origin

# Vous ouvrez src/main.ts dans VS Code.`;
