// Code des exemples interactifs de la page `05-autonomie-professionnelle/04-projet-integrateur/02-documentation.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Que manque-t-il à ce README ? */
export const quiz1 = `# Résa-Salles

Réservation des salles de travail du département MMI.

## Installation

git clone https://github.com/equipe/resa-salles.git
cd resa-salles
npm install
npm run dev

# Au premier lancement, la page affiche :
# « Erreur : DATABASE_URL is not defined »`;

/** Quel commentaire mérite sa place ? */
export const quiz2 = `// A
// Incrémente le compteur
compteur++;

// B
// Les créneaux sont stockés en UTC : le serveur de l'hébergeur
// n'est pas à l'heure de Paris. Conversion uniquement à l'affichage.
const debut = new Date(creneau.debutUtc);

// C
// Fonction qui réserve
function reserver(salleId: number, creneauId: number) { /* … */ }`;
