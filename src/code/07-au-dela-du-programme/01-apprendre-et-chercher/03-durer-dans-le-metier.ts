// Code des exemples interactifs de la page `07-au-dela-du-programme/01-apprendre-et-chercher/03-durer-dans-le-metier.mdx`.
// Situations et chiffres fictifs, écrits pour le livre.

/** Quiz : quelle note laisser avant de s'interrompre. */
export const quizReprise = `Vendredi, 17 h 50. Vous corrigez le filtre des réservations,
le bug est à moitié compris, et vous devez partir.

A. git commit -m "wip"
B. Laisser les onglets et les fichiers ouverts
C. Une ligne en haut du fichier :
   // REPRISE : le filtre oublie les réservations du dernier
   // jour. Cause probable : « < fin » au lieu de « <= fin ».
   // Prochain geste : écrire le test du 31, puis lancer npm test.
D. Une tâche « finir le filtre » dans le tableau de l'équipe`;

/** Quiz : répondre à une demande en plus. */
export const quizDireNon = `Mercredi. Vous livrez la page d'inscription vendredi.
Votre tuteur de stage : « Tu pourrais aussi ajouter
l'export Excel pour vendredi ? Ça doit être rapide. »

A. « Oui, pas de souci. »
B. « Non, je n'ai pas le temps. »
C. « L'export me prendrait un à deux jours. Pour vendredi, je peux
   livrer l'inscription, ou l'export sans l'inscription, mais pas
   les deux. Qu'est-ce qui est le plus utile ? »
D. « Je vais essayer. »`;

/** Playground : une fourchette tirée de ses propres estimations passées. */
export const playgroundEstimation: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Mes estimations</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Mes estimations</h1>
  <p>
    <label for="estimation">Mon estimation, en heures</label>
    <input id="estimation" type="number" min="0.5" step="0.5" value="6">
  </p>
  <p id="resultat" role="status"></p>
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

input {
  font: inherit;
  width: 6rem;
  padding: 0.3rem;
  border: 1px solid #5b6675;
  border-radius: 4px;
}

#resultat {
  border-left: 4px solid #2456a6;
  padding: 0.5rem 0.75rem;
  background: #eef2f7;
}`,
  '/script.ts': `interface Tache {
  nom: string;
  prevu: number; // heures estimées avant de commencer
  reel: number;  // heures passées, relecture et corrections comprises
}

// Données fictives : remplacez-les par les vôtres.
const historique: Tache[] = [
  { nom: 'Formulaire de contact', prevu: 3, reel: 5 },
  { nom: 'Page équipe', prevu: 2, reel: 2 },
  { nom: 'Filtre des ateliers', prevu: 4, reel: 9 },
  { nom: 'Menu mobile', prevu: 3, reel: 4 },
  { nom: 'Connexion', prevu: 6, reel: 15 },
];

// 1. Pour chaque tâche, combien de fois l'estimation a-t-elle été dépassée ?
//    (5 h passées pour 3 h prévues : 5 / 3, environ 1,7)
const facteurs = historique
  .map((tache) => tache.reel / tache.prevu)
  .sort((a, b) => a - b);

// 2. À vous : le facteur du milieu, une fois la liste triée.
//    Pour l'instant, la fonction renvoie 1 : « je ne me trompe jamais ».
function mediane(valeursTriees: number[]): number {
  return 1;
}

const champ = document.querySelector<HTMLInputElement>('#estimation')!;
const resultat = document.querySelector<HTMLParagraphElement>('#resultat')!;

const enHeures = (heures: number) =>
  heures.toLocaleString('fr-FR', { maximumFractionDigits: 1 }) + ' h';

function afficher(): void {
  const estimation = champ.valueAsNumber;
  if (Number.isNaN(estimation)) {
    resultat.textContent = 'Indiquez un nombre d\\'heures.';
    return;
  }
  const milieu = estimation * mediane(facteurs);
  const pire = estimation * facteurs[facteurs.length - 1];
  resultat.textContent =
    \`D'après mes tâches passées, plutôt \${enHeures(milieu)}, \` +
    \`et jusqu'à \${enHeures(pire)}.\`;
}

champ.addEventListener('input', afficher);
afficher();`,
};
