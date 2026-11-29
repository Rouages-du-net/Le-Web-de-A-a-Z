// Code des exemples interactifs de la page `01-fondations/01-comment-fonctionne-le-web/02-html-structure.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Page HTML minimale */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Ma première page</title>
</head>
<body>
  <h1>Bonjour le web !</h1>
  <p>Ceci est ma première page HTML.</p>
  <p>Modifiez ce texte et observez le résultat →</p>
</body>
</html>`
};

/** Quel problème ce code contient-il ? */
export const quiz1 = `<h1>Titre principal</h1>
<h3>Sous-titre</h3>
<p>Du contenu.</p>`;

/** Qu'affiche le navigateur ? (espaces et retours à la ligne) */
export const quiz2 = `<p>Bonjour        le
web
          !</p>`;

/** Ma fiche de présentation */
export const playground2: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Fiche de présentation</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Camille Durand</h1>
  <p>Étudiante en <strong>BUT MMI</strong>, première année.</p>

  <h2>Ce que j'aime</h2>
  <ul>
    <li>La photographie</li>
    <li>Les jeux de société</li>
    <!-- Ajoutez un troisième élément de liste ici -->
  </ul>

  <h2>Me retrouver</h2>
  <p>
    Mon site préféré :
    <a href="https://developer.mozilla.org/fr/">la documentation MDN</a>
  </p>
</body>
</html>`,
  '/styles.css': `/* Le CSS viendra au chapitre « CSS, les bases ».
   Pour l'instant, une seule règle pour une lecture confortable. */
body {
  font-family: system-ui, sans-serif;
  max-width: 40rem;
  margin: 2rem auto;
  padding: 0 1rem;
  line-height: 1.5;
}`,
};
