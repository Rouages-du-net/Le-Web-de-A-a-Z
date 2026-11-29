// Code des exemples interactifs de la page `01-fondations/03-css-les-bases/03-flexbox.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Flexbox — justify, align, direction, wrap */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h2>Barre de navigation (justify-content: space-between)</h2>
  <nav class="barre-nav">
    <span class="logo">Mon site</span>
    <div class="liens-nav">
      <a href="#">Accueil</a>
      <a href="#">Blog</a>
      <a href="#">Contact</a>
    </div>
  </nav>

  <h2>Cartes (flex-wrap: wrap)</h2>
  <div class="cartes">
    <div class="carte">Carte 1</div>
    <div class="carte">Carte 2</div>
    <div class="carte">Carte 3</div>
    <div class="carte">Carte 4</div>
    <div class="carte">Carte 5</div>
  </div>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  padding: 1.5rem;
  background: #f8fafc;
}

/* Barre de navigation : space-between pousse aux extrémités */
.barre-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background: #1e293b;
  color: white;
  border-radius: 8px;
  margin-bottom: 2rem;
}
.logo { font-weight: bold; font-size: 1.2rem; }
.liens-nav { display: flex; gap: 1rem; }
.liens-nav a { color: #93c5fd; text-decoration: none; }

/* Cartes : wrap passe à la ligne si pas assez de place */
.cartes {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}
.carte {
  flex: 1 1 200px; /* grandir, rétrécir, base 200px */
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  text-align: center;
  font-weight: 600;
}`
};

/** Où se trouve l'enfant ? */
export const quiz1 = `.container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
}

/* Un seul enfant dans le container */`;


/** Répartition de l'espace libre avec flex-grow */
export const quiz2 = `.conteneur {
  display: flex;
  width: 600px;
}
.a, .b, .c { flex-basis: 100px; } /* aucun padding, aucune bordure */
.a { flex-grow: 1; }
.b { flex-grow: 1; }
.c { flex-grow: 2; }

<div class="conteneur">
  <div class="a">A</div>
  <div class="b">B</div>
  <div class="c">C</div>
</div>`;

/** Partager l'espace : flex-grow, flex-shrink, flex-basis */
export const playground2: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <p>Modifiez les valeurs de flex dans styles.css, ou
  redimensionnez l'aperçu : la largeur réelle de chaque boîte
  s'affiche sous la rangée.</p>
  <div class="rangee">
    <div class="boite a" data-nom="A">A</div>
    <div class="boite b" data-nom="B">B</div>
    <div class="boite c" data-nom="C">C, avec un contenu plus long</div>
  </div>
  <p id="mesures" class="mesures"></p>
  <script src="script.js"></script>
</body>
</html>`,
  '/styles.css': `*, *::before, *::after { box-sizing: border-box; }

body {
  font-family: system-ui, sans-serif;
  padding: 1.5rem;
  color: #1f2937;
}

.rangee {
  display: flex;
  gap: 1rem;
  padding: 1rem;
  background: #e2e8f0;
}

.boite {
  padding: 1rem;
  background: #1e3a8a;
  color: #ffffff;
  border-radius: 6px;
}

.mesures { font-family: monospace; font-size: 1rem; }

/* flex: 1 signifie flex: 1 1 0% :
   grandir 1, rétrécir 1, base 0. Les trois boîtes sont égales. */
.a { flex: 1; }
.b { flex: 1; }
.c { flex: 1; }

/* Essayez :
   - .c { flex: 2; }      C reçoit 2 parts de l'espace libre, A et B une
   - .a { flex: none; }   A garde la largeur de son contenu
   - remplacez flex: 1 par flex: auto partout :
     la base devient la taille du contenu, C reste plus large */`,
  '/script.js': `// Mesure la largeur réelle de chaque boîte (en pixels)
// et l'affiche sous la rangée, sans modifier les boîtes.
// Les fonctions et les événements sont vus plus tard dans le livre.
const boites = document.querySelectorAll('.boite');
const mesures = document.querySelector('#mesures');

function afficherLargeurs() {
  const lignes = [];
  boites.forEach((boite) => {
    const largeur = Math.round(boite.getBoundingClientRect().width);
    lignes.push(boite.dataset.nom + ' : ' + largeur + 'px');
  });
  mesures.textContent = lignes.join('  |  ');
}

afficherLargeurs();
window.addEventListener('resize', afficherLargeurs);`
};
