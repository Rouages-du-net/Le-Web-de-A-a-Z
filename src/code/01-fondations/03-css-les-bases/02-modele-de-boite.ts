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
  /* Fond : sous le contenu, le padding et la bordure */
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


/** Fusion des marges verticales */
export const quiz2 = `.premier { margin-bottom: 30px; }
.second  { margin-top: 20px; }

<p class="premier">Premier paragraphe</p>
<p class="second">Second paragraphe</p>`;

/** block, inline, inline-block */
export const playground2: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <p class="bloc">Un paragraphe est un élément <strong>block</strong>.</p>
  <p class="bloc">Il prend toute la largeur et passe à la ligne.</p>

  <p>
    Dans ce texte, <span class="en-ligne">ce span est inline</span> :
    il suit le texte, et sa width est ignorée. Ses marges verticales
    ne repoussent pas les lignes voisines.
  </p>

  <p>
    <a class="etiquette" href="#html">HTML</a>
    <a class="etiquette" href="#css">CSS</a>
    <a class="etiquette" href="#js">JavaScript</a>
  </p>

  <section class="marges">
    <h2>Les marges fusionnent</h2>
    <p>Ce titre et ce paragraphe ont chacun une marge verticale.
    Inspectez-les : l'espace entre eux vaut la plus grande des deux.</p>
  </section>
</body>
</html>`,
  '/styles.css': `*, *::before, *::after { box-sizing: border-box; }

body {
  font-family: system-ui, sans-serif;
  padding: 2rem;
  line-height: 1.5;
  color: #1f2937;
}

.bloc {
  background: #dbeafe;
  border: 2px solid #1d4ed8;
  padding: 0.5rem;
}

.en-ligne {
  background: #fde68a;
  width: 300px;      /* ignoré : l'élément est inline */
  margin: 2rem 0;    /* les marges verticales ne poussent rien */
  padding: 0.25rem;
}

/* Les liens sont inline par défaut.
   inline-block : ils restent sur la ligne, mais acceptent
   width, height et des marges verticales. Essayez display: block; */
.etiquette {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  margin: 0.5rem 0.25rem;
  border: 1px solid #1d4ed8;
  border-radius: 999px;
  color: #1d4ed8;
  text-decoration: none;
}

.marges h2 { margin-bottom: 2rem; }
.marges p { margin-top: 1rem; }
/* Espace réel entre h2 et p : 2rem, pas 3rem.
   Essayez : .marges { display: flex; flex-direction: column; }
   les marges ne fusionnent plus. */`
};
