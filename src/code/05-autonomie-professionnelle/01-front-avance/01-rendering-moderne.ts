// Code des exemples interactifs de la page `05-autonomie-professionnelle/01-front-avance/01-rendering-moderne.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quelle stratégie de rendu est la plus adaptée ? */
export const quiz1 = `// Un site de documentation technique (comme ce livre)
// - Contenu mis à jour quelques fois par semaine
// - Doit être rapide à charger
// - 200+ pages à indexer par Google
// - Pas de contenu personnalisé par utilisateur`;

/** ISR : qui voit quelle version ? */
export const quiz2 = `// app/produits/[id]/page.tsx (Next.js, App Router)
export const revalidate = 60; // secondes

// 10:00:00  build : la page du produit 42 est générée (prix : 19 €)
// 10:00:20  le prix passe à 24 € dans la base de données
// 10:00:40  visiteuse A ouvre /produits/42
// 10:01:10  visiteur B ouvre /produits/42
// 10:01:15  visiteuse C ouvre /produits/42
//           (la régénération déclenchée juste avant a eu le temps de finir)

// Quel prix voit le visiteur B ?`;
