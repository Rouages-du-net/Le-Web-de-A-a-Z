// Code des exemples interactifs de la page `01-fondations/01-comment-fonctionne-le-web/04-git-premiers-pas.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Un fichier modifié, mais pas ajouté : que contient le commit ? */
export const quiz1 = `# Vous venez de changer la couleur des titres dans style.css.
$ git status
On branch main
Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
        modified:   style.css

no changes added to commit (use "git add" and/or "git commit -a")

# Sans rien taper d'autre, vous lancez :
$ git commit -m "Change la couleur des titres"`;

/** Chemin absolu ou relatif : que voit le visiteur sur GitHub Pages ? */
export const quiz2 = `<!-- index.html, à la racine du dépôt « portfolio » de Léa -->
<!-- Publié sur https://lea.github.io/portfolio/ -->
<head>
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <h1>Léa, étudiante MMI</h1>
  <img src="images/photo.jpg" alt="Portrait de Léa">
</body>

<!-- Le dépôt contient : index.html, style.css, images/photo.jpg -->`;
