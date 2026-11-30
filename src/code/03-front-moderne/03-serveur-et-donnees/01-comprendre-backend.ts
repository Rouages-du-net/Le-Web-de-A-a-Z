// Code des exemples interactifs de la page `03-front-moderne/03-serveur-et-donnees/01-comprendre-backend.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quel code de statut le serveur devrait-il renvoyer ? */
export const quiz1 = `// Vous envoyez cette requête :
// POST /api/produits
// Body: { "nom": "Casque audio", "prix": 79.9 }

// Le serveur enregistre le produit avec succès.`;

/** Que se passe-t-il ? (validation côté client contournée) */
export const quiz2 = `// Le formulaire de commande de la boutique :
// <input name="quantite" type="number" min="1" max="10" required>

// Quelqu'un envoie la requête lui-même, sans passer par la page :
await fetch('http://localhost:3000/api/commandes', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ produitId: 3, quantite: -50 }),
});

// Côté serveur (express.json() activé), la route enregistre req.body sans rien vérifier.`;
