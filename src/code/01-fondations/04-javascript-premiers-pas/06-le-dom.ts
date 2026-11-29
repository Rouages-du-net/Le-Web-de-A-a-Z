// Code des exemples interactifs de la page `01-fondations/04-javascript-premiers-pas/06-le-dom.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Modifier le DOM — texte, classes, styles */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"><link rel="stylesheet" href="styles.css"></head>
<body>
  <h1 id="titre">Titre original</h1>
  <p id="description">Description originale</p>
  <p id="boite" class="boite">Je suis une boîte</p>
  <script src="script.js"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  padding: 2rem;
  background: #f8fafc;
}
.boite {
  padding: 1.5rem;
  border: 2px solid #cbd5e1;
  border-radius: 8px;
  margin-top: 1rem;
  transition: all 0.3s;
}
/* Cette classe sera ajoutée par JS */
.boite.en-avant {
  background: #dbeafe;
  border-color: #3b82f6;
  transform: scale(1.02);
}`,
  '/script.js': `// Modifier le texte
const titre = document.querySelector('#titre');
titre.textContent = 'Titre modifié par JavaScript !';

// textContent affiche les chevrons tels quels : aucune balise n'est créée.
// C'est voulu : une donnée saisie par un utilisateur ne doit jamais
// devenir du HTML dans la page (faille XSS).
const description = document.querySelector('#description');
const pseudo = '<strong>Lou</strong>';
description.textContent = \`Profil de \${pseudo}\`;

// Modifier les classes : le CSS décide de l'apparence
const boite = document.querySelector('#boite');
boite.classList.add('en-avant');

// Essayez :
// boite.classList.remove('en-avant');
// boite.classList.toggle('en-avant');
// console.log(boite.classList.contains('en-avant'));`
};

/** Une liste de courses construite depuis un tableau */
export const playground2: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"><link rel="stylesheet" href="styles.css"></head>
<body>
  <h1>Liste de courses</h1>
  <p id="resume"></p>
  <ul id="liste"></ul>
  <script src="script.js"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  padding: 2rem;
  background: #f8fafc;
}
ul { padding: 0; list-style: none; max-width: 320px; }
li {
  padding: 0.5rem 0.75rem;
  margin-bottom: 0.4rem;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
}
li.achete {
  color: #64748b;
  text-decoration: line-through;
}`,
  '/script.js': `// Les données : la source de vérité
const articles = [
  { nom: 'Pain', achete: true },
  { nom: 'Pommes', achete: false },
  { nom: 'Lait', achete: false },
];

// L'affichage : reconstruit à partir des données
function afficherListe(liste) {
  const ul = document.querySelector('#liste');
  ul.textContent = ''; // vider avant de reconstruire

  let nbRestants = 0;
  for (const article of liste) {
    const li = document.createElement('li');
    li.textContent = article.nom;
    if (article.achete) {
      li.classList.add('achete');
    } else {
      nbRestants++;
    }
    ul.append(li);
  }

  document.querySelector('#resume').textContent =
    \`\${nbRestants} article(s) à acheter sur \${liste.length}\`;
}

afficherListe(articles);

// À essayer : ajoutez un article au tableau avec push,
// puis rappelez afficherListe(articles).`
};

/** Que vont afficher les deux console.log ? (en supposant 0 <p> au départ) */
export const quiz1 = `const p = document.createElement('p');
p.textContent = 'Hello';
console.log(document.querySelectorAll('p').length);
document.body.append(p);
console.log(document.querySelectorAll('p').length);`;


/** textContent n'interprète pas le HTML */
export const quiz2 = `// HTML : <p id="accueil"></p>
const accueil = document.querySelector('#accueil');
const pseudo = '<strong>Lou</strong>';

accueil.textContent = \`Bienvenue \${pseudo}\`;`;

/** Qui modifie cette liste ? Un point d'arrêt sur le DOM */
export const playground3: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"><link rel="stylesheet" href="styles.css"></head>
<body>
  <h1>Liste de courses</h1>
  <button type="button" id="ajouter">Ajouter un article</button>
  <ul id="liste"></ul>
  <script src="script.js"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  padding: 2rem;
  background: #f8fafc;
  color: #1f2937;
}
button { font: inherit; padding: 0.5rem 1rem; }
ul { padding-left: 1.2rem; }`,
  '/script.js': `const articles = ['Pain', 'Pommes'];
const nouveautes = ['Lait', 'Riz', 'Café', 'Thé'];

function afficherListe(liste) {
  const ul = document.querySelector('#liste');
  ul.textContent = '';
  for (const nom of liste) {
    const li = document.createElement('li');
    li.textContent = nom;
    ul.append(li);
  }
}

function ajouterArticle() {
  if (nouveautes.length === 0) return;
  articles.push(nouveautes.shift());
  afficherListe(articles);
}

afficherListe(articles);

// addEventListener sera vu au chapitre suivant :
// ici, il lance ajouterArticle() à chaque clic sur le bouton.
document.querySelector('#ajouter').addEventListener('click', ajouterArticle);`,
};
