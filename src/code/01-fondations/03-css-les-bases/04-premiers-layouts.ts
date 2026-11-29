// Code des exemples interactifs de la page `01-fondations/03-css-les-bases/04-premiers-layouts.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Layout de page — header + main + footer */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <header>
    <h1>Mon site</h1>
    <nav>
      <a href="#articles">Articles</a>
      <a href="#apropos">À propos</a>
      <a href="#contact">Contact</a>
    </nav>
  </header>

  <main>
    <section id="articles">
      <h2>Articles récents</h2>
      <div class="grille">
        <article>
          <h3>Premier article</h3>
          <p>Introduction au développement web moderne.</p>
        </article>
        <article>
          <h3>Deuxième article</h3>
          <p>Comprendre le modèle de boîte CSS.</p>
        </article>
        <article>
          <h3>Troisième article</h3>
          <p>Flexbox, votre nouvel allié pour les layouts.</p>
        </article>
      </div>
    </section>
  </main>

  <footer>
    <p>© 2026 Mon site, fait avec du HTML sémantique</p>
  </footer>
</body>
</html>`,
  '/styles.css': `*, *::before, *::after {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: system-ui, sans-serif;
  background: #f8fafc;
  color: #1f2937;
  line-height: 1.6;
  /* Flexbox pour coller le footer en bas */
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

header {
  background: #1e293b;
  color: white;
  padding: 1rem 2rem;
  display: flex;
  flex-wrap: wrap; /* la nav passe sous le titre si la place manque */
  gap: 1rem;
  justify-content: space-between;
  align-items: center;
}

header h1 { margin: 0; font-size: 1.3rem; }

nav { display: flex; gap: 1rem; }
nav a { color: #93c5fd; text-decoration: none; }
nav a:hover { text-decoration: underline; }
nav a:focus-visible {
  outline: 3px solid #fbbf24;
  outline-offset: 3px;
}

main {
  flex: 1; /* prend tout l'espace disponible */
  max-width: 60rem;
  width: 100%;
  margin: 0 auto;
  padding: 2rem 1.5rem;
}

.grille {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}

article {
  flex: 1 1 250px;
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}

article h3 { margin-top: 0; color: #1e40af; }

footer {
  background: #1e293b;
  color: #94a3b8;
  text-align: center;
  padding: 1.5rem;
}
footer p { margin: 0; }`
};


/** Combien d'articles par ligne ? */
export const quiz1 = `* { box-sizing: border-box; }

.grille {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  width: 552px;
}
article {
  flex: 1 1 250px;
}

<div class="grille">
  <article>Premier</article>
  <article>Deuxième</article>
  <article>Troisième</article>
</div>`;

/** Exercice : la page d'un festival (point de départ) */
export const exercice1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <header class="entete">
    <p class="nom-festival">Festival des Courts</p>
    <nav>
      <ul class="menu">
        <li><a href="#programme">Programme</a></li>
        <li><a href="#infos">Infos pratiques</a></li>
        <li><a href="#billetterie">Billetterie</a></li>
      </ul>
    </nav>
  </header>

  <main class="contenu">
    <h1>Trois jours de courts métrages</h1>
    <p>Projections, rencontres et ateliers ouverts à tous.</p>

    <section id="programme">
      <h2>Programme</h2>
      <div class="cartes">
        <article class="carte">
          <h3>Vendredi</h3>
          <p>Soirée d'ouverture et compétition étudiante.</p>
        </article>
        <article class="carte">
          <h3>Samedi</h3>
          <p>Films d'animation et atelier de montage.</p>
        </article>
        <article class="carte">
          <h3>Dimanche</h3>
          <p>Documentaires et remise des prix.</p>
        </article>
      </div>
    </section>
  </main>

  <footer class="pied">
    <p>Festival des Courts, entrée libre.</p>
  </footer>
</body>
</html>`,
  '/styles.css': `/* À vous de jouer : suivez les étapes de l'exercice. */
`
};
