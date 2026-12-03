// Code des exemples interactifs de la page `03-front-moderne/09-projets-du-semestre/02-sae-3-dweb-di-03.mdx`.

export const quizMoyenne = `
type Ligne = { commune: string; habitants: number; tonnesOmr: number };

const janvier: Ligne[] = [
  { commune: "Commune A", habitants: 1000, tonnesOmr: 10 },
  { commune: "Commune B", habitants: 9000, tonnesOmr: 45 },
];

const kgParHabitant = (l: Ligne) => (l.tonnesOmr * 1000) / l.habitants;

const moyenneDesCommunes =
  janvier.reduce((s, l) => s + kgParHabitant(l), 0) / janvier.length;
const territoire =
  (janvier.reduce((s, l) => s + l.tonnesOmr, 0) * 1000) /
  janvier.reduce((s, l) => s + l.habitants, 0);

console.log(moyenneDesCommunes, territoire);
`;
