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
  <h2>Navbar (justify-content: space-between)</h2>
  <nav class="navbar">
    <span class="logo">MonSite</span>
    <div class="nav-links">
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

/* Navbar — space-between pousse aux extrémités */
.navbar {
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
.nav-links { display: flex; gap: 1rem; }
.nav-links a { color: #93c5fd; text-decoration: none; }

/* Cartes — wrap passe à la ligne si pas assez de place */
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
