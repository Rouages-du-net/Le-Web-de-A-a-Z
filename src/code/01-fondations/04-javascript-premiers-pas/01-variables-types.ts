// Code des exemples interactifs de la page `01-fondations/04-javascript-premiers-pas/01-variables-types.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Variables et template literals */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"><link rel="stylesheet" href="styles.css"></head>
<body>
  <div id="resultat"></div>
  <script src="script.js"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  padding: 2rem;
  background: #f8fafc;
}
#resultat {
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  white-space: pre-line;
  font-size: 1.1rem;
}`,
  '/script.js': `// Modifiez ces variables !
const prenom = 'Alice';
const age = 21;
const langages = ['HTML', 'CSS', 'JavaScript'];
const estEtudiant = true;

// Template literal — insertion de variables dans du texte
// (langages.join(', ') colle les éléments du tableau, séparés par une virgule)
const presentation = \`Bonjour, je suis \${prenom}.
J'ai \${age} ans.
Je connais : \${langages.join(', ')}.
Étudiante : \${estEtudiant}.
Nombre de langages : \${langages.length}.\`;

// querySelector et textContent seront détaillés au chapitre « Le DOM » :
// ici, ils affichent simplement le texte dans la page.
document.querySelector('#resultat').textContent = presentation;

// À essayer : affichez aussi le premier langage (langages[0])
// et l'âge dans 10 ans (age + 10).`
};

/** Que vont afficher ces deux console.log ? */
export const quiz1 = `const fruits = ['pomme', 'banane', 'cerise'];
console.log(fruits[1]);
console.log(fruits.length);`;


/** Coercition : + colle, * convertit */
export const quiz2 = `const quantite = '3';   // lu dans un <input>
const prixUnitaire = 4;

console.log(quantite + prixUnitaire);
console.log(quantite * prixUnitaire);
console.log(Number(quantite) + prixUnitaire);`;
