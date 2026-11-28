// Code des exemples interactifs de la page `02-integration-maitrisee/05-outils-workflow/03-accessibilite.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Bouton : version inaccessible vs accessible */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h2>❌ Version inaccessible</h2>
  <div class="fake-button" onclick="alert('Cliqué!')">
    Envoyer
  </div>
  <p class="note">
    • Pas accessible au clavier (Tab ne fonctionne pas)<br>
    • Non annoncé comme bouton aux lecteurs d'écran<br>
    • Pas de focus visible<br>
    • onclick inline = mauvaise pratique
  </p>

  <h2>✅ Version accessible</h2>
  <button type="submit" id="bon-bouton">
    Envoyer
  </button>
  <p class="note">
    • Navigation clavier native (Tab + Enter/Space)<br>
    • Annoncé comme "bouton" par le lecteur d'écran<br>
    • Focus visible par défaut<br>
    • Code propre et séparé
  </p>

  <script>
    document.getElementById('bon-bouton')
      .addEventListener('click', () => alert('Cliqué !'));
  </script>
</body>
</html>`,
    '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 40rem;
  margin: 2rem auto;
  padding: 0 1.5rem;
}

.fake-button {
  display: inline-block;
  padding: 0.6rem 1.2rem;
  background: #dc2626;
  color: white;
  border-radius: 6px;
  cursor: pointer;
}

button {
  padding: 0.6rem 1.2rem;
  background: #16a34a;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 1rem;
}

button:focus-visible {
  outline: 3px solid #3b82f6;
  outline-offset: 2px;
}

.note {
  font-size: 0.85rem;
  color: #6b7280;
  margin-top: 0.5rem;
}`
};

/** Quel problème d'accessibilité ce code contient-il ? */
export const quiz1 = `<nav>
  <a href="/accueil">Accueil</a>
  <a href="/projets">Projets</a>
  <a href="/blog">
    <img src="blog-icon.png">
  </a>
  <a href="/contact">Contact</a>
</nav>`;
