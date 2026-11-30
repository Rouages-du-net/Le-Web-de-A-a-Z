// Code des exemples interactifs de la page `01-fondations/04-javascript-premiers-pas/03-boucles.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Afficher un panier avec une boucle */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"><link rel="stylesheet" href="styles.css"></head>
<body>
  <h1>Mon panier</h1>
  <ul id="panier"></ul>
  <p id="resume"></p>
  <script src="script.js"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  padding: 2rem;
  background: #f8fafc;
}
ul { list-style: none; padding: 0; max-width: 360px; }
li {
  display: flex;
  justify-content: space-between;
  padding: 0.5rem 0.75rem;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  margin-bottom: 0.4rem;
}
.promo { border-color: #16a34a; background: #f0fdf4; }
#resume { font-weight: 600; }`,
  '/script.js': `const panier = [
  { nom: 'Carnet A5', prix: 4.5, enPromo: false },
  { nom: 'Stylo plume', prix: 12, enPromo: true },
  { nom: 'Trousse', prix: 8, enPromo: false },
  { nom: 'Surligneurs x4', prix: 6, enPromo: true },
];

const liste = document.querySelector('#panier');
const resume = document.querySelector('#resume');

// Accumulateurs : initialisés AVANT la boucle
let total = 0;
let nbPromos = 0;

for (const article of panier) {
  // 1. Construire un <li> pour chaque article
  const li = document.createElement('li');
  li.textContent = \`\${article.nom} — \${article.prix.toFixed(2)} €\`;
  if (article.enPromo) {
    li.classList.add('promo');
    li.textContent += ' (promo)'; // pas seulement une couleur
    nbPromos++;
  }
  liste.append(li);

  // 2. Mettre à jour le total
  total += article.prix;
}

resume.textContent = \`Total : \${total.toFixed(2)} € (\${nbPromos} article(s) en promo)\`;

// À essayer :
// - ajoutez un article au tableau : la liste suit toute seule ;
// - n'affichez que les articles à moins de 10 € (avec continue).`,
};

/** Une salle de cinéma : boucles imbriquées */
export const playground2: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"><link rel="stylesheet" href="styles.css"></head>
<body>
  <p class="ecran">Écran</p>
  <div id="salle"></div>
  <p>Vert : place libre. Gris et barré : place occupée.</p>
  <p id="info"></p>
  <script src="script.js"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  padding: 2rem;
  background: #0f172a;
  color: #f8fafc;
}
.ecran { text-align: center; max-width: 320px; border-bottom: 4px solid #94a3b8; }
.rangee { display: flex; gap: 0.3rem; margin-bottom: 0.3rem; }
.siege {
  width: 2.2rem;
  height: 2.2rem;
  display: grid;
  place-items: center;
  border-radius: 6px 6px 2px 2px;
  font-size: 0.7rem;
  background: #15803d;
}
/* Barré en plus du gris : l'information ne passe pas que par la couleur */
.occupe { background: #475569; color: #cbd5e1; text-decoration: line-through; }`,
  '/script.js': `// Un tableau de tableaux : une ligne par rangée, true = siège occupé
const salle = [
  [false, false, true, true, false, false],
  [false, true, true, true, true, false],
  [true, true, false, false, true, true],
  [false, false, false, false, false, false],
];
const lettres = ['A', 'B', 'C', 'D'];

const conteneur = document.querySelector('#salle');
let nbLibres = 0;

for (let r = 0; r < salle.length; r++) {          // boucle externe : les rangées
  const rangee = document.createElement('div');
  rangee.className = 'rangee';

  for (let p = 0; p < salle[r].length; p++) {     // boucle interne : les places
    const siege = document.createElement('span');
    siege.className = 'siege';
    siege.textContent = lettres[r] + (p + 1);      // A1, A2…

    if (salle[r][p]) {
      siege.classList.add('occupe');
    } else {
      nbLibres++;
    }
    rangee.append(siege);
  }

  conteneur.append(rangee);
}

document.querySelector('#info').textContent = \`\${nbLibres} places libres\`;

// À essayer : arrêtez de compter dès qu'une rangée entière est libre
// et affichez « Rangée D entièrement libre ! » (indice : break).`,
};

/** Accumulateur et continue */
export const quiz1 = `const prix = [12, 0, 30, 5];
let total = 0;
let nbGratuits = 0;

for (const p of prix) {
  if (p === 0) {
    nbGratuits++;
    continue;
  }
  total += p;
}

console.log(total, nbGratuits);`;

/** Boucles imbriquées */
export const quiz2 = `let nbSieges = 0;

for (let rangee = 0; rangee < 3; rangee++) {
  for (let place = 1; place <= 4; place++) {
    nbSieges++;
  }
}

console.log(nbSieges);`;

/** Off-by-one */
export const quiz3 = `const fruits = ['pomme', 'kiwi', 'poire'];

for (let i = 0; i <= fruits.length; i++) {
  console.log(i, fruits[i]);
}`;
