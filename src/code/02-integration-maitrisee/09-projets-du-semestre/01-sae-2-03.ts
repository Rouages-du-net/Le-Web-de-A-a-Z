// Code des exemples interactifs de la page `02-integration-maitrisee/09-projets-du-semestre/01-sae-2-03.mdx`.

export const quizChevauchement = `
type Reservation = { outil: string; retrait: string; retour: string };

const existantes: Reservation[] = [
  { outil: "OUT-001", retrait: "2026-06-06", retour: "2026-06-10" },
  { outil: "OUT-001", retrait: "2026-06-17", retour: "2026-06-20" },
];

function chevauche(a: Reservation, b: Reservation): boolean {
  return a.outil === b.outil && a.retrait <= b.retour && b.retrait <= a.retour;
}

const demande: Reservation = { outil: "OUT-001", retrait: "2026-06-10", retour: "2026-06-13" };
console.log(existantes.filter((r) => chevauche(r, demande)).length);
`;
