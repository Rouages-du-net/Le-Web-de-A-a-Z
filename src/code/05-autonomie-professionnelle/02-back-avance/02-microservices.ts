// Code des exemples interactifs de la page `05-autonomie-professionnelle/02-back-avance/02-microservices.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quelle architecture choisir ? */
export const quiz1 = `// Projet de fin d'études :
// - 2 développeurs
// - App de gestion de tâches
// - ~500 utilisateurs attendus
// - Stack : Next.js + PostgreSQL
// - 3 mois de dev`;

/** Combien de temps prend chaque version ? */
export const quiz2 = `// Chaque appel simule un service distant
const appel = (nom: string, ms: number) =>
  new Promise<string>((resolve) => setTimeout(() => resolve(nom), ms));

// Version A
await appel('profil', 40);
await appel('commandes', 60);
await appel('recommandations', 50);

// Version B
await Promise.all([
  appel('profil', 40),
  appel('commandes', 60),
  appel('recommandations', 50),
]);`;
