// Code des exemples interactifs de la page `03-front-moderne/03-serveur-et-donnees/03-au-dela-rest.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quel est le principal avantage des Server Actions sur REST ? */
export const quiz1 = `// Avec REST :
// 1. Créer la route POST /api/membres dans Express
// 2. Écrire la fonction de la route, avec validation
// 3. Côté client : fetch('/api/membres', { method: 'POST', body: ... })
// 4. Gérer chargement, succès et erreur

// Avec Server Actions :
// 1. Écrire une fonction 'use server' (avec validation)
// 2. L'appeler dans le formulaire`;

/** Que contient la réponse ? (GraphQL : la forme est choisie par le client) */
export const quiz2 = `# Le type Produit a 9 champs : id, nom, prix, stock,
# description, categorie, images, avis, creeLe.
query {
  produit(id: 3) {
    nom
    avis {
      note
    }
  }
}`;
