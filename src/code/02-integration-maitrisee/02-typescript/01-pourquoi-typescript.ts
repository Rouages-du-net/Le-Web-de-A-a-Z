// Code des exemples interactifs de la page `02-integration-maitrisee/02-typescript/01-pourquoi-typescript.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Un panier typé… et un bug que seul l'éditeur voit */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Mon panier</h1>
  <ul class="panier">
    <li>Clavier mécanique — 49 €
      <label>Quantité <input type="number" class="quantite" value="1" min="0"></label>
    </li>
    <li>Souris sans fil — 29 €
      <label>Quantité <input type="number" class="quantite" value="2" min="0"></label>
    </li>
  </ul>
  <p>Articles : <strong id="nb-articles">?</strong></p>
  <button id="recalculer" type="button">Recalculer</button>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 32rem;
  margin: 0 auto;
  padding: 1.5rem;
  color: #1f2937;
}
.panier { list-style: none; padding: 0; }
.panier li {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.75rem 0;
  border-bottom: 1px solid #e5e7eb;
}
input { width: 4rem; }
button {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 6px;
  background: #2563eb;
  color: white;
  cursor: pointer;
}`,
  '/script.ts': `// Cette fonction attend des nombres : c'est écrit dans sa signature.
function ajouter(total: number, quantite: number): number {
  return total + quantite;
}

const champs = document.querySelectorAll<HTMLInputElement>('.quantite');
const sortie = document.querySelector<HTMLElement>('#nb-articles')!;
const bouton = document.querySelector<HTMLButtonElement>('#recalculer')!;

function recalculer(): void {
  let total = 0;
  champs.forEach((champ) => {
    // BUG : champ.value est une chaîne ("1", "2"…), pas un nombre.
    // Dans VS Code, cette ligne est soulignée en rouge.
    // Ici, le playground retire les types sans les vérifier : le code tourne quand même.
    total = ajouter(total, champ.value);
  });
  sortie.textContent = String(total);
  console.log('total =', total, '— type :', typeof total);
}

bouton.addEventListener('click', recalculer);
recalculer();

// À vous : corrigez avec champ.valueAsNumber (ou Number(champ.value)).
`,
};

/** Quiz : TypeScript accepte-t-il une réaffectation d'un autre type ? */
export const quiz1 = `let prix = 19.9;
prix = "19,90 €";`;

/** Quiz : les types n'existent plus à l'exécution */
export const quiz2 = `const saisie: string = "abc";
const age: number = Number(saisie);
console.log(age);`;

/** Quiz : unknown vs méthode de chaîne */
export const quiz3 = `const donnee: unknown = "bonjour";
console.log(donnee.toUpperCase());`;
