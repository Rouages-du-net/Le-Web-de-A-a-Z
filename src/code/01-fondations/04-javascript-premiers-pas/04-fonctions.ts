// Code des exemples interactifs de la page `01-fondations/04-javascript-premiers-pas/04-fonctions.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Fonctions — paramètres et retour */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Calculateur TTC</h1>
  <label>Prix HT : <input type="number" id="prix" value="100"></label>
  <label>TVA :
    <select id="tva">
      <option value="0.20">20 %</option>
      <option value="0.10">10 %</option>
      <option value="0.055">5,5 %</option>
    </select>
  </label>
  <p>Prix TTC : <strong id="resultat">—</strong></p>
  <script src="script.js"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 30rem;
  margin: 2rem auto;
  padding: 1.5rem;
  background: #f8fafc;
}
label {
  display: block;
  margin-bottom: 0.75rem;
}
input, select {
  padding: 0.4rem;
  border: 1px solid #cbd5e1;
  border-radius: 4px;
}
#resultat { font-size: 1.5rem; color: #16a34a; }`,
  '/script.js': `// FONCTION : une responsabilité, un nom clair
function calculerTTC(prixHT, taux = 0.20) {
  return prixHT * (1 + taux);
}

// Formater un prix (fonction utilitaire)
function formaterPrix(montant) {
  return montant.toFixed(2) + ' €';
}

// Mettre à jour l'affichage
function mettreAJour() {
  const prix = Number(document.querySelector('#prix').value);
  const tva = Number(document.querySelector('#tva').value);
  const ttc = calculerTTC(prix, tva);
  document.querySelector('#resultat').textContent = formaterPrix(ttc);
}

// Écouter les changements (addEventListener : chapitre « Premiers événements »).
// mettreAJour est passée SANS parenthèses : le navigateur l'appellera plus tard.
document.querySelector('#prix').addEventListener('input', mettreAJour);
document.querySelector('#tva').addEventListener('change', mettreAJour);

// Calcul initial
mettreAJour();

// À essayer : écrivez une fonction calculerRemise(prix, pourcentage)
// et appliquez 10 % de remise avant la TVA.`
};

/** Que vont afficher ces deux appels ? */
export const quiz1 = `function calculerTTC(prixHT, taux = 0.20) {
  return prixHT * (1 + taux);
}

console.log(calculerTTC(100));
console.log(calculerTTC(100, 0.055));`;


/** Portée : le paramètre masque la variable extérieure */
export const quiz2 = `let total = 10;

function ajouterLivraison(total) {
  total = total + 5;
  return total;
}

const resultat = ajouterLivraison(total);
console.log(resultat, total);`;
