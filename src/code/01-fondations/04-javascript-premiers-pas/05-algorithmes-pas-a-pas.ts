// Code des exemples interactifs de la page `01-fondations/04-javascript-premiers-pas/05-algorithmes-pas-a-pas.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Compteur de mots et de voyelles */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"><link rel="stylesheet" href="styles.css"></head>
<body>
  <label for="texte">Votre message</label>
  <textarea id="texte" rows="5">  Le web  de A à Z </textarea>
  <p id="stats"></p>
  <script src="script.js"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  padding: 2rem;
  background: #f8fafc;
}
label { display: block; font-weight: 600; margin-bottom: 0.4rem; }
textarea { width: 100%; max-width: 420px; font: inherit; padding: 0.5rem; }
#stats { color: #334155; }`,
  '/script.js': `const VOYELLES = 'aeiouyàâäéèêëîïôöùûüÿ';

function compterVoyelles(texte) {
  let nbVoyelles = 0;
  for (const caractere of texte.toLowerCase()) {
    if (VOYELLES.includes(caractere)) {
      nbVoyelles++;
    }
  }
  return nbVoyelles;
}

function compterMots(texte) {
  let nbMots = 0;
  let dansUnMot = false;            // sommes-nous au milieu d'un mot ?

  for (const caractere of texte) {
    const estSeparateur = caractere === ' ' || caractere === '\\n';
    if (estSeparateur) {
      dansUnMot = false;
    } else if (!dansUnMot) {        // début d'un nouveau mot
      nbMots++;
      dansUnMot = true;
    }
  }
  return nbMots;
}

const zone = document.querySelector('#texte');
const stats = document.querySelector('#stats');

function mettreAJour() {
  const texte = zone.value;
  // console.log ciblé : décommentez pour suivre les valeurs
  // console.log({ texte, mots: compterMots(texte) });
  stats.textContent = \`\${compterMots(texte)} mot(s), \${compterVoyelles(texte)} voyelle(s)\`;
}

zone.addEventListener('input', mettreAJour);
mettreAJour();

// Cas limites à tester : texte vide, que des espaces,
// un seul mot, plusieurs espaces entre deux mots, un retour à la ligne.
// Que se passe-t-il avec une tabulation ? Et avec « l'arbre » ?`,
};

/** FizzBuzz version web */
export const playground2: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"><link rel="stylesheet" href="styles.css"></head>
<body>
  <ol id="grille"></ol>
  <script src="script.js"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  padding: 2rem;
  background: #f8fafc;
}
ol {
  list-style: none;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(5.5rem, 1fr));
  gap: 0.4rem;
}
li {
  padding: 0.6rem;
  text-align: center;
  border-radius: 6px;
  background: white;
  border: 1px solid #e2e8f0;
}
.fizz { background: #dbeafe; }
.buzz { background: #fce7f3; }
.fizzbuzz { background: #fde68a; font-weight: 700; }`,
  '/script.js': `// Renvoie le texte à afficher pour un nombre
function fizzBuzz(n) {
  // Le cas le plus particulier EN PREMIER
  if (n % 3 === 0 && n % 5 === 0) return 'FizzBuzz';
  if (n % 3 === 0) return 'Fizz';
  if (n % 5 === 0) return 'Buzz';
  return String(n);
}

const grille = document.querySelector('#grille');

for (let n = 1; n <= 30; n++) {
  const texte = fizzBuzz(n);
  const case_ = document.createElement('li');
  case_.textContent = texte;

  // Une classe CSS selon le résultat
  if (texte === 'FizzBuzz') {
    case_.className = 'fizzbuzz';
  } else if (texte === 'Fizz') {
    case_.className = 'fizz';
  } else if (texte === 'Buzz') {
    case_.className = 'buzz';
  }
  grille.append(case_);
}

// À essayer :
// 1. Inversez l'ordre des if dans fizzBuzz : que devient la case 15 ?
// 2. Ajoutez une règle « Bang » pour les multiples de 7.
// 3. Placez le mot-clé debugger; au début de la boucle et suivez
//    les tours dans les DevTools de votre navigateur.`,
};

/** Tracer une recherche de maximum */
export const quiz1 = `const notes = [12, 8, 15, 15];
let max = notes[0];
let nbChangements = 0;

for (const note of notes) {
  if (note > max) {
    max = note;
    nbChangements++;
  }
}

console.log(max, nbChangements);`;

/** L'ordre des conditions dans FizzBuzz */
export const quiz2 = `function fizzBuzz(n) {
  if (n % 3 === 0) return 'Fizz';
  if (n % 5 === 0) return 'Buzz';
  if (n % 3 === 0 && n % 5 === 0) return 'FizzBuzz';
  return String(n);
}

console.log(fizzBuzz(15), fizzBuzz(10));`;

/** Cas limite du compteur de mots */
export const quiz3 = `// compterMots est la fonction du playground ci-dessus
console.log(compterMots('  Le   web  '));
console.log(compterMots(''));`;

/** Chasse aux bugs : résumé de panier */
export const bugHunt1 = `function resumerPanier(panier) {
  let total;
  let nbPromos = 0;
  for (let i = 0; i <= panier.length; i++) {
    const article = panier[i];
    total = total + article.prix * article.quantite;
    if (article.enPromo = true) {
      nbPromos++;
    }
  }
  return { total, nbPromos };
}`;

/** Point d'arrêt et pas à pas sur prixMaximum */
export const playground3: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"><link rel="stylesheet" href="styles.css"></head>
<body>
  <p>Prix : 19, 42, 7, 42</p>
  <button type="button" id="calculer">Calculer le maximum</button>
  <p id="resultat"></p>
  <script src="script.js"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  padding: 2rem;
  background: #f8fafc;
  color: #1f2937;
}
button { font: inherit; padding: 0.5rem 1rem; }`,
  '/script.js': `const prix = [19, 42, 7, 42];

function prixMaximum(prix) {
  if (prix.length === 0) return null;

  let max = prix[0];
  for (const p of prix) {
    if (p > max) {
      max = p;
    }
  }
  return max;
}

function afficherMaximum() {
  // debugger;   <- retirez les deux barres pour arrêter l'exécution ici
  const resultat = prixMaximum(prix);
  document.querySelector('#resultat').textContent = 'Prix maximum : ' + resultat + ' €';
}

// addEventListener sera vu au chapitre « Premiers événements » :
// ici, il lance afficherMaximum() à chaque clic sur le bouton.
document.querySelector('#calculer').addEventListener('click', afficherMaximum);`,
};
