// Code des exemples interactifs de la page `04-specialisation/03-deploiement/01-ci-cd.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Que se passe-t-il ? */
export const quiz1 = `# Situation :
# Alice push sur main directement (pas de PR)
# Ses tests passent en local
# Mais elle a oublié de commiter un fichier (utils.js)
# Le build échoue sur GitHub Actions`;
