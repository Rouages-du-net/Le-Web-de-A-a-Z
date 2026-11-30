// Code des exemples interactifs de la page `03-front-moderne/05-patterns-de-conception/01-pourquoi-des-patterns.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Ouvert/fermé — frais de livraison pilotés par une table */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <main>
    <h1>Livraison</h1>
    <label>Poids du colis (kg)
      <input id="poids" type="number" min="0.1" step="0.1" value="2">
    </label>
    <fieldset id="modes">
      <legend>Mode de livraison</legend>
    </fieldset>
    <p id="resultat" aria-live="polite"></p>
  </main>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  background: #f8fafc;
  color: #1e293b;
  margin: 0;
  padding: 1.5rem;
}

main {
  max-width: 26rem;
  margin: 0 auto;
  background: white;
  padding: 1.25rem;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
}

label { display: block; margin-bottom: 1rem; }
input[type="number"] { display: block; margin-top: 0.25rem; padding: 0.4rem; width: 6rem; }

fieldset {
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  display: grid;
  gap: 0.4rem;
}

#resultat {
  font-size: 1.25rem;
  font-weight: 700;
  color: #0f766e;
}`,
  '/script.ts': `// Chaque mode de livraison est une entrée de la table.
// La fonction afficherFrais() ne connaît AUCUN mode en particulier :
// elle est fermée à la modification, mais la table est ouverte à l'extension.

type ModeLivraison = 'standard' | 'express' | 'retrait';

interface Tarif {
  libelle: string;
  calculer: (poidsKg: number) => number;
}

const tarifs: Record<ModeLivraison, Tarif> = {
  standard: { libelle: 'Standard (3-5 jours)', calculer: (kg) => 4.9 + 0.5 * kg },
  express: { libelle: 'Express (24 h)', calculer: (kg) => 9.9 + 1.2 * kg },
  retrait: { libelle: 'Retrait en magasin', calculer: () => 0 },
  // 👉 Ajoutez ici un mode « relais » (2,90 € quel que soit le poids),
  //    plus 'relais' dans le type ModeLivraison : afficherFrais() ne change pas.
};

const champPoids = document.querySelector<HTMLInputElement>('#poids')!;
const zoneModes = document.querySelector<HTMLFieldSetElement>('#modes')!;
const resultat = document.querySelector<HTMLParagraphElement>('#resultat')!;

// Les boutons radio sont générés à partir de la table
for (const [mode, tarif] of Object.entries(tarifs)) {
  const label = document.createElement('label');
  const radio = document.createElement('input');
  radio.type = 'radio';
  radio.name = 'mode';
  radio.value = mode;
  radio.checked = mode === 'standard';
  label.append(radio, ' ' + tarif.libelle);
  zoneModes.append(label);
}

function afficherFrais(): void {
  const choisi = document.querySelector<HTMLInputElement>('input[name="mode"]:checked');
  if (!choisi) return;
  const tarif = tarifs[choisi.value as ModeLivraison];
  const poids = Number(champPoids.value) || 0;
  const frais = tarif.calculer(poids);
  resultat.textContent = frais === 0 ? 'Gratuit' : frais.toFixed(2).replace('.', ',') + ' €';
  console.log(\`\${tarif.libelle} — \${poids} kg → \${frais.toFixed(2)} €\`);
}

zoneModes.addEventListener('change', afficherFrais);
champPoids.addEventListener('input', afficherFrais);
afficherFrais();
`,
};

/** Quiz — sort() et son comparateur */
export const quiz1 = `interface Produit { nom: string; prix: number; }

const produits: Produit[] = [
  { nom: 'Casque', prix: 79 },
  { nom: 'Clavier', prix: 49 },
  { nom: 'Écran', prix: 199 },
];

const parPrixDecroissant = (a: Produit, b: Produit): number => b.prix - a.prix;

console.log([...produits].sort(parPrixDecroissant).map((p) => p.nom).join(', '));`;

/** Quiz — une closure remplace une classe */
export const quiz2 = `function creerCompteurVues(): () => number {
  let vues = 0;           // privée : inaccessible de l'extérieur
  return () => ++vues;
}

const vuesAccueil = creerCompteurVues();
const vuesContact = creerCompteurVues();

vuesAccueil();
vuesAccueil();
console.log(vuesAccueil(), vuesContact());`;

/** Quiz — reconnaître un pattern */
export const quiz3 = `const bouton = document.querySelector<HTMLButtonElement>('#ajouter-panier')!;

bouton.addEventListener('click', () => afficherToast('Ajouté au panier'));
bouton.addEventListener('click', () => incrementerBadgePanier());
bouton.addEventListener('click', () => envoyerStatistique('ajout_panier'));`;
