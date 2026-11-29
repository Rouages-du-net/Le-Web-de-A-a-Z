// Code des exemples interactifs de la page `01-fondations/01-comment-fonctionne-le-web/03-devtools.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Code source ou DOM : combien de <li> ? */
export const quiz1 = `<!-- Fichier liste.html envoyé par le serveur -->
<ul id="courses">
  <li>Pain</li>
</ul>

<script>
  const article = document.createElement('li');
  article.textContent = 'Lait';
  document.querySelector('#courses').append(article);
</script>`;

/** Que répond la console ? */
export const quiz2 = `<!-- La page ouverte -->
<nav>
  <a href="/">Accueil</a>
  <a href="/projets/">Projets</a>
</nav>
<h1>Mes projets</h1>
<p>Voir aussi <a href="/contact/">la page contact</a>.</p>

// Dans la console :
document.querySelectorAll('a').length
document.querySelector('a').textContent`;
