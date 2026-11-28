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

/** Après l'erreur, quel est le stock du produit 7 ? */
export const quiz2 = `// Avant : le produit 7 a un stock de 5. Aucun client n'a l'id 999.
async function passerCommande(clientId: number, produitId: number, quantite: number) {
  await prisma.produit.update({
    where: { id: produitId },
    data: { stock: { decrement: quantite } },
  });
  await prisma.commande.create({
    data: {
      clientId, // clé étrangère vers Client
      lignes: { create: [{ produitId, quantite, prixCentimes: 1990 }] },
    },
  });
}

try {
  await passerCommande(999, 7, 2); // create échoue : le client 999 n'existe pas
} catch {
  console.log('Commande refusée');
}

const produit = await prisma.produit.findUnique({ where: { id: 7 } });
console.log(produit?.stock);`;
