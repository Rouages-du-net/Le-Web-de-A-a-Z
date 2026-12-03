// Code des exemples interactifs de la page `03-front-moderne/09-projets-du-semestre/01-sae-3-dweb-di-01.mdx`.

export const quizDroits = `
type Role = "realisation" | "comite" | "coordination";
type Statut = "brouillon" | "depose" | "en_evaluation" | "selectionne" | "refuse";
type Utilisateur = { id: number; role: Role };
type Film = { id: number; deposant: number; statut: Statut };

function peutModifier(u: Utilisateur, f: Film): boolean {
  if (u.role === "coordination") return true;
  if (u.role === "realisation") return f.deposant === u.id && f.statut === "brouillon";
  return false;
}

const lea: Utilisateur = { id: 12, role: "realisation" };
const films: Film[] = [
  { id: 1, deposant: 12, statut: "brouillon" },
  { id: 2, deposant: 12, statut: "depose" },
  { id: 3, deposant: 7, statut: "brouillon" },
];
console.log(films.filter((f) => peutModifier(lea, f)).map((f) => f.id));
`;
