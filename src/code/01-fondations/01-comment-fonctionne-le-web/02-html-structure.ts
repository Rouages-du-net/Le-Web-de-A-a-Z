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
