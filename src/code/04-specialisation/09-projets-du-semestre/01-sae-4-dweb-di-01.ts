// Code des exemples interactifs de la page `04-specialisation/09-projets-du-semestre/01-sae-4-dweb-di-01.mdx`.

export const quizMontant = `
type Ligne = { produit: string; prixUnitaire: number; quantite: number };

const panier: Ligne[] = [{ produit: "Crottin frais", prixUnitaire: 2.2, quantite: 3 }];

const total = panier.reduce((s, l) => s + l.prixUnitaire * l.quantite, 0);
const montantAttendu = 6.6;

console.log(total === montantAttendu ? "Montant correct" : \`Écart : \${total}\`);
`;
