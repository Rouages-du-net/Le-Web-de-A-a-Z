// Code des exemples interactifs de la page `01-fondations/09-projets-du-semestre/01-sae-1-05.mdx`.

export const quizPages = `
const documents = [
  { id: "pas-de-loup", rubrique: "jeunesse" },
  { id: "la-tournee", rubrique: "bd" },
  { id: "qui-a-mange-la-lune", rubrique: "jeunesse" },
  { id: "lisiere", rubrique: "jeux" },
];

const rubriques = [];
for (const doc of documents) {
  if (!rubriques.includes(doc.rubrique)) {
    rubriques.push(doc.rubrique);
  }
}

// une page par document, une page par rubrique, plus l'accueil
console.log(documents.length + rubriques.length + 1);
`;
