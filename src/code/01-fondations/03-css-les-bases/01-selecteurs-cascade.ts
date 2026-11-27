// Code des exemples interactifs de la page `01-fondations/03-css-les-bases/01-selecteurs-cascade.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** La cascade en action — qui gagne ? */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1 class="titre" id="main-title">Titre principal</h1>
  <p class="intro special">Paragraphe avec deux classes.</p>
  <p class="intro">Paragraphe avec une seule classe.</p>
  <div class="carte">
    <h2>Carte</h2>
    <p>Texte dans une carte.</p>
  </div>
</body>
</html>`,
    '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 40rem;
  margin: 0 auto;
  padding: 1.5rem;
}

/* Spécificité 0-0-1 (élément) */
h1 { color: blue; }

/* Spécificité 0-1-0 (classe) — GAGNE sur h1 */
.titre { color: green; }

/* Spécificité 1-0-0 (id) — GAGNE sur .titre */
#main-title { color: red; }

/* Essayez : commentez la règle #main-title ci-dessus.
   Le titre devient vert (classe .titre gagne).
   Commentez aussi .titre → il devient bleu (h1 gagne). */

/* Sélecteur descendant */
.carte p { color: #6b7280; }

/* Deux classes = plus spécifique qu'une seule */
.intro { font-size: 1rem; color: #374151; }
.intro.special { font-size: 1.2rem; color: #7c3aed; }`
};

/** De quelle couleur sera ce titre ? */
export const quiz1 = `h1 { color: blue; }        /* spécificité: 0-0-1 */
.titre { color: green; }    /* spécificité: 0-1-0 */
#main-title { color: red; } /* spécificité: 1-0-0 */

<h1 class="titre" id="main-title">Quelle couleur ?</h1>`;
