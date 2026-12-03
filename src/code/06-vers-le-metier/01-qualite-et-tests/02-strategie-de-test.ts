// Code des exemples interactifs de la page `06-vers-le-metier/01-qualite-et-tests/02-strategie-de-test.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quiz : une couverture de 100 % qui laisse passer des défauts. */
export const quizCouverture = `// penalite.ts : pénalité de retard d'une médiathèque, en centimes
export function penalite(joursDeRetard: number, abonneJeune: boolean): number {
  if (joursDeRetard <= 0) return 0;
  const parJour = abonneJeune ? 10 : 20;
  return Math.min(joursDeRetard * parJour, 500); // plafond de 5 €
}

// penalite.test.ts : 100 % des lignes et des branches couvertes
test('calcule une pénalité', () => {
  expect(penalite(0, false)).toBe(0);
  expect(penalite(3, true)).toBeGreaterThan(0);
  expect(penalite(3, false)).toBeDefined();
});`;

/** Playground : chasse aux mutants sur la pénalité de retard. */
export const playgroundMutants: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Chasse aux mutants</h1>
  <p>
    Chaque « mutant » est une copie de la fonction avec un petit défaut volontaire.
    Un bon jeu de tests échoue sur chaque mutant : on dit qu'il le « tue ».
    Modifiez les tests dans <code>script.ts</code> jusqu'à tuer tous les mutants.
  </p>
  <h2>Résultats</h2>
  <ul id="resultats"></ul>
  <p id="bilan" role="status"></p>
  <script type="module" src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body { font-family: system-ui, sans-serif; max-width: 34rem; margin: 1.5rem auto; padding: 0 1rem; color: #0f172a; background: #f8fafc; }
h1 { font-size: 1.4rem; }
h2 { font-size: 1.1rem; }
.tue { color: #166534; }
.survivant { color: #9f1239; font-weight: 600; }
#bilan { font-weight: 600; }`,
  '/script.ts': `// Pénalité de retard d'une médiathèque, en centimes :
// 20 c par jour (10 c pour un abonné jeune), plafonnée à 5 €.
type Penalite = (joursDeRetard: number, abonneJeune: boolean) => number;

const originale: Penalite = (jours, jeune) => {
  if (jours <= 0) return 0;
  const parJour = jeune ? 10 : 20;
  return Math.min(jours * parJour, 500);
};

const mutants: Record<string, Penalite> = {
  'plafond oublié': (jours, jeune) => (jours <= 0 ? 0 : jours * (jeune ? 10 : 20)),
  'tarif adulte faux (2 c)': (jours, jeune) => (jours <= 0 ? 0 : Math.min(jours * (jeune ? 10 : 2), 500)),
  'tarifs inversés': (jours, jeune) => (jours <= 0 ? 0 : Math.min(jours * (jeune ? 20 : 10), 500)),
  'plafond à 50 €': (jours, jeune) => (jours <= 0 ? 0 : Math.min(jours * (jeune ? 10 : 20), 5000)),
  'retard négatif facturé': (jours, jeune) => Math.min(Math.abs(jours) * (jeune ? 10 : 20), 500),
};

// ---------- Vos tests : chacun renvoie true s'il passe ----------
// Ces tests exécutent toutes les lignes de la fonction originale
// (100 % de couverture), et pourtant…
const tests: Record<string, (f: Penalite) => boolean> = {
  'pas de retard, pas de pénalité': (f) => f(0, false) === 0,
  'un abonné jeune paie quelque chose': (f) => f(3, true) > 0,
  'un adulte obtient un nombre': (f) => typeof f(3, false) === 'number',
};

// ---------- Le banc d'essai ----------
function echecs(f: Penalite): string[] {
  return Object.entries(tests).filter(([, t]) => !t(f)).map(([nom]) => nom);
}

const liste = document.querySelector('#resultats')!;
const surOriginale = echecs(originale);
if (surOriginale.length > 0) {
  // Un test qui échoue sur le bon code est un test faux
  console.warn('Ces tests échouent sur la fonction ORIGINALE :', surOriginale.join(', '));
}

let survivants = 0;
for (const [nom, mutant] of Object.entries(mutants)) {
  const tueurs = echecs(mutant);
  const ligne = document.createElement('li');
  if (tueurs.length > 0) {
    ligne.className = 'tue';
    ligne.textContent = 'Mutant « ' + nom + ' » tué par : ' + tueurs.join(', ');
  } else {
    survivants += 1;
    ligne.className = 'survivant';
    ligne.textContent = 'Mutant « ' + nom + ' » SURVIVANT : aucun test ne voit la différence';
  }
  liste.append(ligne);
}
document.querySelector('#bilan')!.textContent = survivants === 0
  ? 'Tous les mutants sont tués.'
  : survivants + ' mutant(s) survivant(s) sur ' + Object.keys(mutants).length + '.';
console.log('Mutants survivants :', survivants);`,
};
