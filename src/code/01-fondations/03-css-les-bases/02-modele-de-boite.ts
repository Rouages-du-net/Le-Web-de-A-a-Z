// Code des exemples interactifs de la page `01-fondations/03-css-les-bases/02-modele-de-boite.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Box model — visualiser les couches */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <div class="boite">
    <p>Je suis le contenu. Modifiez le padding, la border et la margin pour voir l'effet.</p>
  </div>
  <div class="boite">
    <p>Je suis une deuxième boîte. Observez l'espace entre nous (margin).</p>
  </div>
</body>
</html>`,
    '/styles.css': `body {
  font-family: system-ui, sans-serif;
  padding: 2rem;
  background: #f8fafc;
}

.boite {
  /* Contenu */
  background: #dbeafe;

  /* Padding = espace intérieur */
  padding: 1.5rem;

  /* Border = cadre */
  border: 3px solid #3b82f6;

  /* Margin = espace extérieur */
  margin-bottom: 1rem;

  /* IMPORTANT : border-box */
  box-sizing: border-box;

  /* Essayez de modifier :
     - padding: 0 vs 3rem
     - border: 10px solid red
     - margin-bottom: 0 vs 3rem
  */
}

.boite p { margin: 0; }`
};

/** Quelle est la largeur totale de cette boîte ? */
export const quiz1 = `.boite {
  width: 200px;
  padding: 20px;
  border: 5px solid black;
  /* PAS de box-sizing: border-box */
}`;
