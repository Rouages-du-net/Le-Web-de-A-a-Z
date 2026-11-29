// Code des exemples interactifs de la page `01-fondations/01-comment-fonctionne-le-web/01-navigateur-et-requetes.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quel code de statut HTTP allez-vous recevoir ? */
export const quiz1 = `Vous tapez https://www.iut-exemple.fr/page-qui-n-existe-pas
dans votre navigateur.

Le nom de domaine existe, le serveur fonctionne,
mais aucune page ne correspond à ce chemin.`;

/** Combien de requêtes pour afficher cette page ? */
export const quiz2 = `<!-- portfolio.html, cache du navigateur vide -->
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Portfolio de Léa</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Léa Martin</h1>
  <img src="portrait.jpg" alt="Portrait de Léa">
  <img src="projet.jpg" alt="Affiche du projet tutoré">
  <script src="script.js"></script>
</body>
</html>`;
