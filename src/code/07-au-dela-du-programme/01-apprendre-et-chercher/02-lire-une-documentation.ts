// Code des exemples interactifs de la page `07-au-dela-du-programme/01-apprendre-et-chercher/02-lire-une-documentation.mdx`.
// Les extraits (bibliothèque « @exemple/frise », réponse de forum) sont fictifs, écrits pour le livre.

/** Quiz : choisir le bon document pour une question. */
export const quizDocument = `Le projet utilise la bibliothèque « @exemple/frise », version 3.2.
Depuis ce matin, l'export en image donne un fichier vide,
seulement sous Firefox. Le code n'a pas changé depuis deux mois.

A. Le tutoriel « Votre première frise en 10 minutes »
B. La page de référence de la méthode exportImage()
C. Les issues du dépôt, ouvertes et fermées
D. La spécification HTML de l'élément <canvas>`;

/** Quiz : lire la valeur de retour d'une signature (extrait de lib.es2024.object.d.ts, TypeScript 5.9). */
export const quizSignature = `// Dans les types fournis par TypeScript :
groupBy<K extends PropertyKey, T>(
  items: Iterable<T>,
  keySelector: (item: T, index: number) => K,
): Partial<Record<K, T[]>>;

// Dans le projet :
type Projet = { titre: string; type: 'site' | 'video' };
const projets: Projet[] = [{ titre: 'Festival', type: 'site' }];

const parType = Object.groupBy(projets, (p) => p.type);
console.log(parType.video.length);`;

/** Quiz : décider à partir d'un statut Baseline. */
export const quizBaseline = `Fiche d'une fonctionnalité CSS (fictive) :
  Baseline : Newly available, depuis novembre 2026

Projet : le site d'une médiathèque. D'après les statistiques,
une partie des visites vient des postes publics de la commune,
dont les navigateurs sont mis à jour une fois par an.
La fonctionnalité servirait à replier le menu principal.`;

/** Quiz : dater une réponse de forum (réponse fictive, API réelle). */
export const quizPerimee = `Question : « Comment afficher un composant React dans la page ? »

Réponse acceptée, 412 votes, mars 2019 :

  import ReactDOM from 'react-dom';
  ReactDOM.render(<App />, document.getElementById('root'));

Commentaire, 0 vote, janvier 2025 :
  « Ne marche plus chez moi, la méthode n'existe pas. »

Dans votre package.json :
  "react": "^19.0.0",
  "react-dom": "^19.0.0"`;

/** Quiz : lire l'anglais des documentations (phrases écrites pour le livre). */
export const quizAnglais = `"The upload eventually fails unless the server
sends a heartbeat at least every 30 seconds."`;

/** Playground : utiliser Intl.RelativeTimeFormat à partir de sa seule fiche. */
export const playgroundTempsRelatif: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Le fil de la médiathèque</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Le fil de la médiathèque</h1>
  <table>
    <thead>
      <tr>
        <th scope="col">Écart (jours)</th>
        <th scope="col">Attendu</th>
        <th scope="col">Obtenu</th>
      </tr>
    </thead>
    <tbody id="lignes"></tbody>
  </table>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  margin: 1rem;
  color: #1f2933;
  background: #ffffff;
}

h1 { font-size: 1.2rem; }

table { border-collapse: collapse; width: 100%; }

th, td {
  border: 1px solid #8a94a6;
  padding: 0.4rem 0.6rem;
  text-align: left;
}

th { background: #eef2f7; }`,
  '/script.ts': `// Consigne : seule la fonction dateRelative() est à modifier.
// Tout ce qu'il faut savoir est dans la fiche au-dessus du playground.

function dateRelative(jours: number): string {
  const format = new Intl.RelativeTimeFormat('fr');
  return format.format(jours, 'day');
}

const cas: { jours: number; attendu: string }[] = [
  { jours: -3, attendu: 'il y a 3 jours' },
  { jours: -1, attendu: 'hier' },
  { jours: 0, attendu: 'aujourd’hui' },
  { jours: 14, attendu: 'dans 2 semaines' },
  { jours: 10, attendu: 'dans 10 jours' },
];

const lignes = document.querySelector<HTMLTableSectionElement>('#lignes')!;

// On compare à l'œil, sans test d'égalité : relisez la note de la fiche.
for (const { jours, attendu } of cas) {
  const ligne = lignes.insertRow();
  for (const texte of [String(jours), attendu, dateRelative(jours)]) {
    ligne.insertCell().textContent = texte;
  }
}`,
};
