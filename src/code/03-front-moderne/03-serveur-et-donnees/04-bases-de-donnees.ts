// Code des exemples interactifs de la page `03-front-moderne/03-serveur-et-donnees/04-bases-de-donnees.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Que fait cette requête SQL ? */
export const quiz1 = `SELECT nom, prix FROM produits
WHERE cree_le >= '2026-01-01'
ORDER BY nom ASC
LIMIT 10;`;

/** Combien de lignes, et que vaut le compte de « jeux » ? */
export const quiz2 = `-- categories : (1, 'audio'), (2, 'video'), (3, 'jeux')
-- produits   : Casque (audio), Micro (audio), Webcam (video)
--              aucun produit dans 'jeux'

SELECT c.nom, COUNT(p.id) AS nb_produits
FROM categories c
LEFT JOIN produits p ON p.categorie_id = c.id
GROUP BY c.id, c.nom;`;
