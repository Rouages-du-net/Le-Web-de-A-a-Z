// Code des exemples interactifs de la page `03-front-moderne/03-serveur-et-donnees/04-bases-de-donnees.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Que fait cette requête SQL ? */
export const quiz1 = `SELECT name, email FROM users
WHERE created_at > '2026-01-01'
ORDER BY name ASC
LIMIT 10;`;
