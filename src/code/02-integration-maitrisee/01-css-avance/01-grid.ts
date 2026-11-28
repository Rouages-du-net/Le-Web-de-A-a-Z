// Code des exemples interactifs de la page `02-integration-maitrisee/01-css-avance/01-grid.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Grid — colonnes et gap */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Grille de cartes</h1>
  <div class="grille">
    <article class="carte">
      <h2>Liberté</h2>
      <p>Pas de valise à surveiller, pas de supplément bagage.</p>
    </article>
    <article class="carte">
      <h2>Économie</h2>
      <p>Moins de bagages = moins de frais de transport.</p>
    </article>
    <article class="carte">
      <h2>Simplicité</h2>
      <p>On se concentre sur l'essentiel du voyage.</p>
    </article>
    <article class="carte">
      <h2>Écologie</h2>
      <p>Moins de poids = moins de carburant.</p>
    </article>
  </div>
</body>
</html>`,
    '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 60rem;
  margin: 0 auto;
  padding: 1.5rem;
  background: #f8fafc;
  color: #1f2937;
  line-height: 1.6;
}

h1 { color: #1e40af; }

/* Essayez de modifier :
   - Le nombre de colonnes (repeat)
   - L'unité (fr, px, minmax)
   - Le gap
*/
.grille {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;
}

.carte {
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}

.carte h2 {
  margin-top: 0;
  color: #3b82f6;
}`
};

/** Grid zones nommées — layout de page */
export const playground2: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <div class="layout">
    <header>Header</header>
    <nav>Sidebar</nav>
    <main>Contenu principal — essayez de modifier grid-template-areas !</main>
    <footer>Footer</footer>
  </div>
</body>
</html>`,
    '/styles.css': `body {
  margin: 0;
  font-family: system-ui, sans-serif;
}

.layout {
  min-height: 100vh;
  display: grid;
  grid-template-areas:
    "header header"
    "sidebar content"
    "footer footer";
  grid-template-columns: 200px 1fr;
  grid-template-rows: auto 1fr auto;
  gap: 1px;
}

/* Essayez de changer les zones :
   "header header header"
   "sidebar content aside"
   "footer footer footer"
   et ajoutez grid-template-columns: 180px 1fr 180px; */

header  { grid-area: header;  background: #1e293b; color: white; }
nav     { grid-area: sidebar; background: #f1f5f9; }
main    { grid-area: content; background: white; }
footer  { grid-area: footer;  background: #1e293b; color: white; }

header, nav, main, footer {
  padding: 1.5rem;
}

/* Mobile : tout empilé */
@media (max-width: 640px) {
  .layout {
    grid-template-areas:
      "header"
      "content"
      "sidebar"
      "footer";
    grid-template-columns: 1fr;
  }
}`
};

/** Combien de lignes (rows) va créer Grid automatiquement ? */
export const quiz1 = `.container {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
}
/* Il y a 5 éléments enfants dans .container */`;
