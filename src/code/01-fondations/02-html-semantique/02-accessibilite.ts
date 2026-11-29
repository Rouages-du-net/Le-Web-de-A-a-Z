// Code des exemples interactifs de la page `01-fondations/02-html-semantique/02-accessibilite.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Lequel de ces 3 éléments pose un problème d'accessibilité ? */
export const quiz1 = `<img src="logo.png">
<img src="decorative-line.png" alt="">
<img src="team-photo.jpg" alt="L'équipe MMI au complet">`;

/** Quels éléments reçoivent le focus avec la touche Tab ? */
export const quiz2 = `<a href="/programme/">Voir le programme</a>
<div class="bouton" onclick="reserver()">Réserver</div>
<button type="button">Ajouter au calendrier</button>
<span class="lien">Nous contacter</span>`;

/** Le test du clavier : faux bouton contre vrai bouton */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Test du clavier</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Soirée jeux de société</h1>
  <p>Cliquez dans cette zone, puis utilisez uniquement Tab, Entrée et Espace.</p>

  <!-- Faux bouton : un div qui réagit au clic -->
  <div class="bouton" id="faux-bouton">Réserver (div)</div>

  <!-- Vrai bouton : focusable et activable au clavier sans rien ajouter -->
  <button type="button" id="vrai-bouton" class="bouton">Réserver (button)</button>

  <p id="resultat">Aucune réservation pour l'instant.</p>
  <script src="script.js"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  padding: 2rem;
  background: #f8fafc;
  color: #1f2937;
}
.bouton {
  display: inline-block;
  margin: 0 1rem 1rem 0;
  padding: 0.7rem 1.5rem;
  background: #1d4ed8;
  color: white;
  border: none;
  border-radius: 6px;
  font: inherit;
  cursor: pointer;
}
/* Le contour de focus montre où l'on se trouve au clavier : ne le supprimez jamais */
.bouton:focus-visible {
  outline: 3px solid #f59e0b;
  outline-offset: 2px;
}`,
  '/script.js': `const resultat = document.querySelector('#resultat');
let compteur = 0;

function reserver(source) {
  compteur = compteur + 1;
  resultat.textContent = 'Réservation n° ' + compteur + ' (via ' + source + ')';
}

// addEventListener sera vu au chapitre « Premiers événements » :
// ici, il lance reserver() quand on clique sur l'élément.
document.querySelector('#faux-bouton').addEventListener('click', () => reserver('div'));
document.querySelector('#vrai-bouton').addEventListener('click', () => reserver('button'));`,
};

/** Chasse aux bugs : les 5 réflexes sur une page d'événement */
export const bugHunt1 = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Soirée jeux</title>
</head>
<body>
  <h1>Soirée jeux de société</h1>
  <img src="affiche-soiree.jpg">
  <h3>Infos pratiques</h3>
  <p>Le 14 mars à 19 h, salle B12.</p>
  <p>Le programme complet ? <a href="/programme/">Cliquez ici</a>.</p>
  <div class="bouton" onclick="reserver()">Réserver ma place</div>
</body>
</html>`;

/** Score Lighthouse de 100 avec un alt inutile : la page est-elle accessible ? */
export const quiz3 = `<!-- L'affiche annonce : soirée jeux, 14 mars, 19 h, salle B12 -->
<img src="affiche-soiree.jpg" alt="image">`;
