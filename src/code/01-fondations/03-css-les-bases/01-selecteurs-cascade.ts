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
  <h1 class="titre" id="titre-principal">Titre principal</h1>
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

/* Spécificité (0, 0, 1) : un élément */
h1 { color: blue; }

/* Spécificité (0, 1, 0) : une classe, GAGNE sur h1 */
.titre { color: green; }

/* Spécificité (1, 0, 0) : un id, GAGNE sur .titre */
#titre-principal { color: red; }

/* Essayez : commentez la règle #titre-principal ci-dessus.
   Le titre devient vert (classe .titre gagne).
   Commentez aussi .titre → il devient bleu (h1 gagne). */

/* Sélecteur descendant : (0, 1, 1) */
.carte p { color: #6b7280; }

/* Deux classes (0, 2, 0) battent une seule classe (0, 1, 0) */
.intro { font-size: 1rem; color: #374151; }
.intro.special { font-size: 1.2rem; color: #7c3aed; }`
};

/** De quelle couleur sera ce titre ? */
export const quiz1 = `h1 { color: blue; }              /* spécificité (0, 0, 1) */
.titre { color: green; }         /* spécificité (0, 1, 0) */
#titre-principal { color: red; } /* spécificité (1, 0, 0) */

<h1 class="titre" id="titre-principal">Quelle couleur ?</h1>`;


/** Une classe contre quatre éléments */
export const quiz2 = `.menu a { color: green; }
nav ul li a { color: blue; }
a { color: black; }

<nav class="menu">
  <ul>
    <li><a href="/">Accueil</a></li>
  </ul>
</nav>`;

/** Héritage et états : :hover et :focus-visible */
export const playground2: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <article class="carte">
    <h2>Atelier affiche</h2>
    <p>Le texte hérite de la couleur et de la police de la carte.</p>
    <p>Un <a href="#programme">lien vers le programme</a> garde sa propre couleur.</p>
    <button class="bouton">S'inscrire</button>
  </article>
  <p class="consigne">Survolez le bouton, puis appuyez sur Tab pour le
  sélectionner au clavier.</p>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  padding: 2rem;
  background: #f8fafc;
  color: #1f2937;
}

/* color et font-family sont HÉRITÉES par les descendants */
.carte {
  color: #1e3a8a;
  font-family: Georgia, serif;
  /* border et background ne sont PAS hérités */
  border: 2px solid #1e3a8a;
  background: #ffffff;
  padding: 1.5rem;
  max-width: 30rem;
}

/* Le navigateur donne sa propre couleur aux liens :
   ils n'héritent pas de .carte. Essayez color: inherit; */
.carte a { text-decoration-thickness: 2px; }

.bouton {
  font: inherit; /* sinon le navigateur impose sa propre police aux boutons */
  background: #1e3a8a;
  color: #ffffff;
  border: none;
  padding: 0.6rem 1.2rem;
  cursor: pointer;
}

/* État : survol à la souris */
.bouton:hover { background: #1d4ed8; }

/* État : focus au clavier. Ne supprimez jamais l'outline sans le remplacer. */
.bouton:focus-visible {
  outline: 3px solid #b45309;
  outline-offset: 3px;
}

.consigne { font-size: 0.9rem; color: #4b5563; }`
};
