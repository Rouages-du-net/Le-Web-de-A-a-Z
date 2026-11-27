// Code des exemples interactifs de la page `04-specialisation/02-back-profondeur/03-orm-bdd.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Combien de requêtes SQL chaque version génère-t-elle ? */
export const quiz1 = `// Vous affichez une liste de 100 articles avec leur auteur
// Version A :
const posts = await prisma.post.findMany();
for (const post of posts) {
  const author = await prisma.user.findUnique({ where: { id: post.authorId } });
}

// Version B :
const posts = await prisma.post.findMany({
  include: { author: true }
});`;
