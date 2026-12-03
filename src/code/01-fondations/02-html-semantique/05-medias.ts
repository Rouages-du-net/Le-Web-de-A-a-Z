// Code des exemples interactifs de la page `01-fondations/02-html-semantique/05-medias.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** width: 100 % en CSS avec les attributs width et height */
export const quiz1 = `<!-- CSS : img { width: 100%; } -->
<div class="colonne">   <!-- cette colonne mesure 200 px de large -->
  <img src="affiche.webp" width="400" height="300"
       alt="Affiche : concert de rentrée le 18 septembre à 20 h">
</div>`;

/** Une vidéo en lecture automatique, avec le son et sans contrôles */
export const quiz2 = `<video src="teaser.mp4" autoplay width="640" height="360">
</video>`;

// Une affiche dessinée en SVG et écrite directement dans l'attribut src (data URI),
// pour que le playground ne dépende d'aucun fichier externe.
const affiche =
  "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='640' height='360'>" +
  "<rect width='640' height='360' fill='%231e3a8a'/>" +
  "<circle cx='540' cy='80' r='48' fill='%23fbbf24'/>" +
  "<text x='40' y='190' font-family='sans-serif' font-size='56' fill='white'>Concert de rentrée</text>" +
  "<text x='40' y='260' font-family='sans-serif' font-size='32' fill='white'>18 septembre, 20 h, amphi A</text>" +
  '</svg>';

/** Réserver la place des images : width et height */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Concert de rentrée</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Concert de rentrée</h1>
  <p>
    Cliquez sur le bouton, puis observez les paragraphes sous les deux images
    pendant leur « chargement ».
  </p>
  <button type="button" id="lent">Simuler un réseau lent</button>

  <div class="colonnes">
    <section class="demo">
      <h2>Avec width et height</h2>
      <img src="${affiche}"
           width="640" height="360"
           alt="Affiche : concert de rentrée le 18 septembre à 20 h, amphi A">
      <p>Ce paragraphe ne bouge pas : sa place était réservée.</p>
    </section>

    <section class="demo">
      <h2>Sans width ni height</h2>
      <img src="${affiche}"
           alt="Affiche : concert de rentrée le 18 septembre à 20 h, amphi A">
      <p>Ce paragraphe remonte, puis redescend quand l'image arrive.</p>
    </section>
  </div>

  <figure>
    <img src="${affiche}"
         width="640" height="360"
         alt="Affiche : concert de rentrée le 18 septembre à 20 h, amphi A">
    <figcaption>
      L'affiche officielle, à imprimer pour votre promo.
      Illustration : Asso MMI, licence CC BY 4.0.
    </figcaption>
  </figure>

  <script src="script.js"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 48rem;
  margin: 2rem auto;
  padding: 0 1rem;
  background: #ffffff;
  color: #1f2937;
}

/* La règle de base pour toutes les images */
img {
  display: block;
  max-width: 100%; /* jamais plus large que son conteneur */
  height: auto;    /* la hauteur suit la largeur, proportions conservées */
}

.colonnes {
  display: flex;
  flex-wrap: wrap;
  gap: 1.5rem;
}
.demo {
  flex: 1 1 14rem;
  border: 1px solid #cbd5e1;
  padding: 0 1rem;
}
.demo p {
  background: #fef3c7;
  padding: 0.5rem;
}

figure {
  margin: 2rem 0;
}
figcaption {
  margin-top: 0.5rem;
  font-size: 0.9rem;
  color: #374151;
}

button {
  padding: 0.6rem 1.2rem;
  margin-bottom: 1.5rem;
  background: #1d4ed8;
  color: #ffffff;
  border: none;
  border-radius: 6px;
  font: inherit;
  cursor: pointer;
}
button:disabled {
  background: #6b7280;
}
button:focus-visible {
  outline: 3px solid #f59e0b;
  outline-offset: 2px;
}`,
  '/script.js': `// Simule un réseau lent : retire chaque image, puis la remet 2 secondes plus tard.
// Vous n'avez pas besoin de lire ce script pour faire l'exercice :
// les événements viendront au chapitre « Premiers événements ».
const bouton = document.querySelector('#lent');
const images = document.querySelectorAll('.demo img');

bouton.addEventListener('click', () => {
  bouton.disabled = true;
  for (const image of images) {
    const source = image.src;
    const texte = image.alt;
    image.removeAttribute('src');
    image.alt = ''; // pendant le « chargement », le navigateur n'affiche rien
    setTimeout(() => {
      image.alt = texte;
      image.src = source;
      bouton.disabled = false;
    }, 2000);
  }
});`,
};
