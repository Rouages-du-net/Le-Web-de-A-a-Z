// Code des exemples interactifs de la page `01-fondations/02-html-semantique/04-tableaux.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Un tableau écrit sans tbody : que montre l'onglet Elements ? */
export const quiz1 = `<table>
  <caption>Tarifs de l'adhésion</caption>
  <tr>
    <th scope="col">Formule</th>
    <th scope="col">Prix</th>
  </tr>
  <tr>
    <td>Étudiant</td>
    <td>10 €</td>
  </tr>
</table>`;

/** Zébrage avec :nth-child quand le tableau a un thead */
export const quiz2 = `<!-- CSS : tr:nth-child(even) { background: #e0f2fe; } -->
<table>
  <caption>Billets vendus</caption>
  <thead>
    <tr><th scope="col">Soirée</th><th scope="col">Billets</th></tr>
  </thead>
  <tbody>
    <tr><th scope="row">Jeudi</th><td>42</td></tr>
    <tr><th scope="row">Vendredi</th><td>87</td></tr>
    <tr><th scope="row">Samedi</th><td>120</td></tr>
    <tr><th scope="row">Dimanche</th><td>35</td></tr>
  </tbody>
</table>`;

/** Mettre en forme le budget de la soirée jeux */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Budget de la soirée jeux</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Soirée jeux : le bilan</h1>
  <p>Le bureau de l'association présente le budget de la soirée.</p>

  <div class="defilement" role="region" aria-labelledby="titre-budget" tabindex="0">
    <table>
      <caption id="titre-budget">Budget de la soirée jeux (en euros)</caption>
      <thead>
        <tr>
          <th scope="col">Poste</th>
          <th scope="col">Prévu</th>
          <th scope="col">Réel</th>
          <th scope="col">Écart</th>
        </tr>
      </thead>
      <tbody>
        <tr><th scope="row">Location de la salle</th><td>150,00</td><td>150,00</td><td>0,00</td></tr>
        <tr><th scope="row">Pizzas</th><td>220,00</td><td>247,50</td><td>27,50</td></tr>
        <tr><th scope="row">Boissons</th><td>80,00</td><td>61,20</td><td>-18,80</td></tr>
        <tr><th scope="row">Lots du tournoi</th><td>60,00</td><td>58,90</td><td>-1,10</td></tr>
        <tr><th scope="row">Affiches</th><td>25,00</td><td>12,00</td><td>-13,00</td></tr>
        <tr><th scope="row">Nouveaux jeux</th><td>120,00</td><td>119,80</td><td>-0,20</td></tr>
        <tr><th scope="row">Assurance</th><td>40,00</td><td>40,00</td><td>0,00</td></tr>
        <tr><th scope="row">Imprévus</th><td>30,00</td><td>8,40</td><td>-21,60</td></tr>
      </tbody>
      <tfoot>
        <tr><th scope="row">Total</th><td>725,00</td><td>697,80</td><td>-27,20</td></tr>
      </tfoot>
    </table>
  </div>

  <p>Les écarts négatifs sont des économies.</p>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 40rem;
  margin: 2rem auto;
  padding: 0 1rem;
  background: #ffffff;
  color: #1f2937;
}

/* À vous : mettez le tableau en forme, étape par étape.
   1. table : border-collapse: collapse; et une largeur de 100 %.
   2. th, td : du padding et une bordure basse fine.
   3. Les nombres (td) alignés à droite, en chiffres tabulaires.
   4. Les en-têtes de ligne (th dans tbody et tfoot) alignés à gauche.
   5. Un zébrage des lignes du tbody avec :nth-child(even).
   6. Le tfoot en gras, avec une bordure haute plus épaisse.
   7. Le conteneur .defilement : overflow: auto; max-height: 15rem;
      un contour visible quand il reçoit le focus.
   8. L'en-tête collant : thead th en position: sticky; top: 0;
      avec un fond opaque. */
`,
};
