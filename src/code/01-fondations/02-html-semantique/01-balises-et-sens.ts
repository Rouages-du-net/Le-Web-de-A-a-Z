// Code des exemples interactifs de la page `01-fondations/02-html-semantique/01-balises-et-sens.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Remplacez les div par des balises sémantiques */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Sémantique HTML</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <!-- ❌ Tout en div — aucun sens sémantique -->
  <!-- Remplacez chaque div par la bonne balise ! -->
  <div class="header">
    <div class="titre">Mon Blog</div>
    <div class="nav">
      <a href="#articles">Articles</a>
      <a href="#contact">Contact</a>
    </div>
  </div>

  <div class="main">
    <div class="article">
      <div class="titre-article">Premier article</div>
      <div class="texte">Ceci est le contenu de mon premier article.</div>
    </div>

    <div class="article">
      <div class="titre-article">Deuxième article</div>
      <div class="texte">Un autre article intéressant.</div>
    </div>
  </div>

  <div class="footer">
    <div class="texte">© 2026 Mon Blog</div>
  </div>
</body>
</html>`,
    '/styles.css': `body {
  font-family: system-ui, sans-serif;
  margin: 0;
  background: #f8fafc;
  color: #1f2937;
  line-height: 1.6;
}
/* Le CSS cible les éléments, pas les classes */
/* Quand vous aurez remplacé les div,
   le CSS s'appliquera automatiquement */
header {
  background: #1e293b;
  color: white;
  padding: 1rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
nav a {
  color: #93c5fd;
  text-decoration: none;
  margin-left: 1rem;
}
main {
  max-width: 50rem;
  margin: 2rem auto;
  padding: 0 1.5rem;
}
article {
  background: white;
  padding: 1.5rem;
  margin-bottom: 1rem;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}
footer {
  text-align: center;
  padding: 2rem;
  color: #6b7280;
}`
};

/** Lequel de ces deux <header> est un repère « bannière » ? */
export const quiz1 = `<body>
  <header>
    <h1>Festival MMI</h1>
    <nav>
      <a href="/programme/">Programme</a>
      <a href="/billetterie/">Billetterie</a>
    </nav>
  </header>
  <main>
    <article>
      <header>
        <h2>Concert d'ouverture</h2>
        <p>Vendredi, 20 h, grande scène</p>
      </header>
      <p>Trois groupes locaux ouvrent le festival.</p>
    </article>
  </main>
  <footer>© 2026 Festival MMI</footer>
</body>`;
