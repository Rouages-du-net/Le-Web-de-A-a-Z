// Code des exemples interactifs de la page `03-front-moderne/04-structures-et-complexite/02-complexite.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

const styleMesure = `body {
  font-family: system-ui, sans-serif;
  max-width: 44rem;
  margin: 0 auto;
  padding: 1rem;
  color: #1f2937;
}
h1 { font-size: 1.3rem; margin: 0 0 0.5rem; }
button { font: inherit; padding: 0.4rem 0.8rem; cursor: pointer; }
button:disabled { opacity: 0.5; cursor: wait; }
table { border-collapse: collapse; width: 100%; margin-top: 1rem; font-variant-numeric: tabular-nums; }
th, td { border: 1px solid #cbd5e1; padding: 0.35rem 0.6rem; text-align: right; }
th { background: #f1f5f9; }
td:first-child, th:first-child { text-align: left; }
.lent { color: #b91c1c; font-weight: 600; }
.rapide { color: #15803d; font-weight: 600; }
.note { font-size: 0.85rem; color: #475569; }`;

/** Mesurer : includes dans une boucle contre Set */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Commandes de clients premium</h1>
  <p class="note">Pour chaque commande, on vérifie si son client est premium.
  À chaque ligne, le nombre de clients et de commandes double.</p>
  <button id="lancer" type="button">Lancer la mesure</button>
  <table>
    <thead>
      <tr><th>n</th><th>tableau.includes</th><th>Set.has</th><th>rapport</th></tr>
    </thead>
    <tbody id="resultats"></tbody>
  </table>
  <p class="note">Les temps varient d'une exécution à l'autre : relancez plusieurs fois
  et regardez surtout comment ils évoluent quand n double.</p>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': styleMesure,
  '/script.ts': `interface Commande {
  id: number;
  clientId: string;
}

// Tailles raisonnables : au-delà, la version lente gèlerait l'aperçu.
const TAILLES = [1000, 2000, 4000, 8000];

function genererDonnees(n: number): { premium: string[]; commandes: Commande[] } {
  const premium: string[] = [];
  for (let i = 0; i < n; i++) premium.push('client-' + i * 2); // ids pairs seulement
  const commandes: Commande[] = [];
  for (let i = 0; i < n; i++) commandes.push({ id: i, clientId: 'client-' + i });
  return { premium, commandes };
}

// O(n²) : includes parcourt tout le tableau, pour chaque commande.
function compterAvecIncludes(commandes: Commande[], premium: string[]): number {
  let total = 0;
  for (const commande of commandes) {
    if (premium.includes(commande.clientId)) total++;
  }
  return total;
}

// O(n) : on construit le Set une fois, puis chaque has est (quasi) immédiat.
function compterAvecSet(commandes: Commande[], premium: string[]): number {
  const premiumSet = new Set(premium);
  let total = 0;
  for (const commande of commandes) {
    if (premiumSet.has(commande.clientId)) total++;
  }
  return total;
}

function mesurer(fonction: () => number): { duree: number; resultat: number } {
  const debut = performance.now();
  const resultat = fonction();
  return { duree: performance.now() - debut, resultat };
}

const bouton = document.querySelector<HTMLButtonElement>('#lancer')!;
const corps = document.querySelector<HTMLTableSectionElement>('#resultats')!;

function ajouterLigne(n: number, lent: number, rapide: number): void {
  const tr = document.createElement('tr');
  const rapport = rapide > 0 ? Math.round(lent / rapide) + ' ×' : '—';
  tr.innerHTML = \`<td>\${n}</td>
    <td class="lent">\${lent.toFixed(2)} ms</td>
    <td class="rapide">\${rapide.toFixed(2)} ms</td>
    <td>\${rapport}</td>\`;
  corps.append(tr);
}

bouton.addEventListener('click', () => {
  bouton.disabled = true;
  corps.innerHTML = '';
  let i = 0;
  // Une taille à la fois, avec une pause : l'aperçu a le temps de se mettre à jour.
  function etape(): void {
    if (i >= TAILLES.length) { bouton.disabled = false; return; }
    const n = TAILLES[i];
    const { premium, commandes } = genererDonnees(n);
    const a = mesurer(() => compterAvecIncludes(commandes, premium));
    const b = mesurer(() => compterAvecSet(commandes, premium));
    console.log(\`n = \${n} : \${a.resultat} commandes premium (les deux versions : \${b.resultat})\`);
    ajouterLigne(n, a.duree, b.duree);
    i++;
    setTimeout(etape, 50);
  }
  etape();
});`,
};

/** Exercice : trouver les emails en double */
export const playground2: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Inscriptions en double</h1>
  <button id="lancer" type="button">Mesurer</button>
  <table>
    <thead><tr><th>n</th><th>doublons</th><th>durée</th></tr></thead>
    <tbody id="resultats"></tbody>
  </table>
  <p class="note">Réécrivez <code>trouverDoublons</code> pour que la durée
  ne soit plus multipliée par 4 quand n double.</p>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': styleMesure,
  '/script.ts': `const TAILLES = [500, 1000, 2000, 4000];

// Une liste d'inscriptions où environ un email sur dix revient deux fois.
function genererEmails(n: number): string[] {
  const emails: string[] = [];
  for (let i = 0; i < n; i++) {
    const numero = i % 10 === 0 ? i - 1 : i;
    emails.push('etudiant' + numero + '@exemple.fr');
  }
  return emails;
}

// À RÉÉCRIRE : renvoie chaque email présent plusieurs fois (une seule fois chacun).
function trouverDoublons(emails: string[]): string[] {
  return emails.filter((email, index) =>
    emails.indexOf(email) !== index &&
    emails.slice(0, index).filter((e) => e === email).length === 1
  );
}

const bouton = document.querySelector<HTMLButtonElement>('#lancer')!;
const corps = document.querySelector<HTMLTableSectionElement>('#resultats')!;

bouton.addEventListener('click', () => {
  corps.innerHTML = '';
  for (const n of TAILLES) {
    const emails = genererEmails(n);
    const debut = performance.now();
    const doublons = trouverDoublons(emails);
    const duree = performance.now() - debut;
    const tr = document.createElement('tr');
    tr.innerHTML = \`<td>\${n}</td><td>\${doublons.length}</td><td>\${duree.toFixed(2)} ms</td>\`;
    corps.append(tr);
  }
});`,
};

/** Quiz : comparer chaque paire */
export const quiz1 = `const produits = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
let comparaisons = 0;

for (let i = 0; i < produits.length; i++) {
  for (let j = i + 1; j < produits.length; j++) {
    comparaisons++; // comparer produits[i] et produits[j]
  }
}

console.log(comparaisons);`;

/** Quiz : la boucle cachée dans find */
export const quiz2 = `const categories = [
  { id: 'a', nom: 'Audio' },
  { id: 'b', nom: 'Bureau' },
  { id: 'c', nom: 'Câbles' },
];
const produits = [
  { nom: 'Câble USB', categorieId: 'c' },
  { nom: 'Casque', categorieId: 'a' },
  { nom: 'Câble HDMI', categorieId: 'c' },
  { nom: 'Lampe', categorieId: 'b' },
];

let appels = 0;
const avecCategorie = produits.map((p) => ({
  ...p,
  categorie: categories.find((c) => {
    appels++;
    return c.id === p.categorieId;
  }),
}));

console.log(avecCategorie.length, appels);`;

/** Quiz : diviser par deux */
export const quiz3 = `let taille = 1_000_000;
let etapes = 0;

// Comme une recherche dichotomique : on garde la moitié à chaque étape.
while (taille > 1) {
  taille = Math.floor(taille / 2);
  etapes++;
}

console.log(etapes);`;
