// Code des exemples interactifs de la page `04-specialisation/03-deploiement/02-deploiement.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quel est le problème ? */
export const quiz1 = `# Votre .env contient :
DATABASE_URL=postgresql://boutique:motdepasse@localhost:5432/boutique
JWT_SECRET=abc123

# Vous faites git add . && git commit -m "Config" && git push`;

/** Qui peut lire la clé ? */
export const quiz2 = `# .env du front (projet Vite), variables configurées aussi chez l'hébergeur
VITE_API_URL=https://api.mon-projet.fr
VITE_PAIEMENT_CLE_SECRETE=cle-privee-du-compte

// src/paiement.ts
const cle = import.meta.env.VITE_PAIEMENT_CLE_SECRETE;
await fetch('https://paiement.exemple/charges', {
  method: 'POST',
  headers: { Authorization: \`Bearer \${cle}\` },
});`;
