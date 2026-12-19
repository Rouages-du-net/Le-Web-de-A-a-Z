// Code des exemples interactifs de la page `05-autonomie-professionnelle/04-projet-integrateur/00-boucle-ux.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quiz `consigne-de-tache` : quelle consigne donner pendant un test utilisateur ? */
export const quizConsigne = `Application « Panier Local » : commande de paniers de légumes
auprès de producteurs, retrait à un point relais.
Tâche à tester : passer une commande pour un retrait donné.

A. « Cliquez sur Mon panier, puis sur Valider la commande. »
B. « Essayez notre nouvelle fonction de commande, on l'a beaucoup travaillée ! »
C. « Vous recevez trois amis samedi soir. Commandez de quoi préparer une salade
    pour quatre personnes, à retirer vendredi après le travail. »
D. « Trouvez-vous la page d'accueil claire ? »`;

/** Quiz `avant-apres-cinq` : que peut-on écrire honnêtement dans le rapport ? */
export const quizAvantApres = `Tâche : commander un panier pour un retrait vendredi.
Cinq participants à chaque itération (personnes différentes, même profil).

                     Itération 1      Itération 2
Tâche réussie        3 sur 5          4 sur 5
Temps médian         4 min 10         2 min 50
Problème observé     choix du créneau de retrait (3 personnes sur 5 bloquées
                     ou hésitantes en itération 1, 1 sur 5 en itération 2)

Changement entre les deux : les créneaux sont regroupés par jour,
le jour choisi au départ est présélectionné.`;

/** Playground : mesurer une tâche avant et après une itération (réussite, temps médian, SUS). */
export const playgroundMesure: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Avant, après : une tâche, deux itérations</h1>
  <p>Modifiez les résultats dans <code>script.ts</code> : chaque participant a réussi ou non la
    tâche, en un certain temps, et a rempli le questionnaire SUS (10 réponses de 1 à 5).</p>
  <table>
    <caption>Résultats par itération</caption>
    <thead>
      <tr>
        <th scope="col">Itération</th>
        <th scope="col">Tâche réussie</th>
        <th scope="col">Temps médian (réussites)</th>
        <th scope="col">SUS moyen</th>
      </tr>
    </thead>
    <tbody id="resultats"></tbody>
  </table>
  <p id="lecture" role="status"></p>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 46rem;
  margin: 1rem auto;
  padding: 0 1rem;
  color: #0f172a;
  background: #ffffff;
}
h1 { font-size: 1.2rem; }
table { border-collapse: collapse; width: 100%; font-size: 0.9rem; }
caption { text-align: left; font-weight: 600; margin-bottom: 0.3rem; }
th, td { border: 1px solid #cbd5e1; padding: 0.35rem 0.5rem; text-align: left; }
#lecture { margin-top: 1rem; }`,
  '/script.ts': `interface Seance {
  reussi: boolean;
  secondes: number;
  sus: number[]; // 10 réponses de 1 (pas du tout d'accord) à 5 (tout à fait d'accord)
}

// ===== Vos données : une ligne par participant =====
const iterations: Record<string, Seance[]> = {
  'Itération 1': [
    { reussi: true, secondes: 250, sus: [3, 2, 4, 2, 3, 3, 4, 2, 3, 2] },
    { reussi: false, secondes: 420, sus: [2, 4, 2, 3, 2, 4, 3, 4, 2, 3] },
    { reussi: true, secondes: 230, sus: [4, 2, 4, 1, 4, 2, 4, 2, 4, 2] },
    { reussi: false, secondes: 390, sus: [2, 3, 2, 2, 3, 3, 3, 4, 2, 2] },
    { reussi: true, secondes: 310, sus: [3, 2, 3, 2, 4, 2, 4, 3, 3, 2] },
  ],
  'Itération 2': [
    { reussi: true, secondes: 160, sus: [4, 2, 4, 1, 4, 2, 5, 1, 4, 2] },
    { reussi: true, secondes: 180, sus: [4, 1, 5, 2, 4, 2, 4, 2, 4, 1] },
    { reussi: false, secondes: 400, sus: [3, 3, 3, 2, 3, 3, 3, 3, 3, 3] },
    { reussi: true, secondes: 150, sus: [5, 1, 4, 1, 4, 1, 5, 2, 4, 1] },
    { reussi: true, secondes: 210, sus: [4, 2, 4, 2, 4, 2, 4, 2, 4, 2] },
  ],
};

// ===== Calculs =====
/** Score SUS (Brooke, 1996) : de 0 à 100, ce n'est pas un pourcentage. */
function scoreSus(reponses: number[]): number {
  if (reponses.length !== 10 || reponses.some((r) => r < 1 || r > 5)) {
    throw new RangeError('Le SUS demande 10 réponses de 1 à 5');
  }
  // Items impairs (1, 3, 5…) : réponse - 1 ; items pairs : 5 - réponse ; total × 2,5
  const total = reponses.reduce((somme, r, i) => somme + (i % 2 === 0 ? r - 1 : 5 - r), 0);
  return total * 2.5;
}

function mediane(valeurs: number[]): number | null {
  if (valeurs.length === 0) return null;
  const triees = [...valeurs].sort((a, b) => a - b);
  const milieu = Math.floor(triees.length / 2);
  return triees.length % 2 === 1 ? triees[milieu] : (triees[milieu - 1] + triees[milieu]) / 2;
}

const enMinutes = (s: number | null): string =>
  s === null ? '—' : Math.floor(s / 60) + ' min ' + String(Math.round(s % 60)).padStart(2, '0');

// ===== Affichage =====
const corps = document.querySelector('#resultats')!;
for (const [nom, seances] of Object.entries(iterations)) {
  const reussites = seances.filter((s) => s.reussi);
  const scores = seances.map((s) => scoreSus(s.sus));
  const moyenne = scores.reduce((a, b) => a + b, 0) / scores.length;
  const cellules = [
    nom,
    reussites.length + ' sur ' + seances.length,
    enMinutes(mediane(reussites.map((s) => s.secondes))),
    moyenne.toFixed(1),
  ];
  const ligne = document.createElement('tr');
  cellules.forEach((texte, i) => {
    const cellule = document.createElement(i === 0 ? 'th' : 'td');
    if (i === 0) cellule.setAttribute('scope', 'row');
    cellule.textContent = texte;
    ligne.append(cellule);
  });
  corps.append(ligne);
  console.log(nom + ', scores SUS par participant :', scores.join(' · '));
}

document.querySelector('#lecture')!.textContent =
  'Avec cinq personnes par itération, écrivez des effectifs (« 4 sur 5 ») et ce que vous avez ' +
  'observé, pas des pourcentages ni des gains en %. Le SUS se compare d\\'une itération à ' +
  'l\\'autre, avec le même questionnaire et le même profil de participants.';`,
};
