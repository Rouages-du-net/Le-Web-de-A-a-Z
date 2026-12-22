// Code des exemples interactifs de la page `07-au-dela-du-programme/02-entrer-dans-le-metier/02-entretien-technique.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quiz : que répondre quand on ne sait pas ? */
export const quizNeSaisPas = `Question : « Quelle différence entre les en-têtes Cache-Control
no-cache et no-store ? » Vous n'en êtes pas sûr·e.

A. « Les deux désactivent le cache, c'est la même chose. »

B. « Je ne sais pas. »

C. « Je sais que les deux règlent le cache, mais je confonds leurs effets.
   L'un autorise peut-être à garder une copie à condition de la revérifier.
   Je regarderais la page Cache-Control de MDN, puis je vérifierais dans
   l'onglet Réseau ce que fait le navigateur au deuxième chargement. »

D. « Je n'ai pas eu ce cours, on a surtout fait du React. »`;

/** Quiz : une question d'entretien à reconnaître. */
export const quizQuestions = `Entretien pour un stage de développement web, quatre questions :

A. « Le site part en production certains mardis à 7 h. Êtes-vous
   disponible à cette heure-là pendant le stage ? »

B. « Vous avez des enfants ? Parce que nos mises en production
   sont à 7 h. »

C. « Votre CV indique trois ans d'espagnol. Notre client est à Madrid :
   pouvez-vous suivre une réunion en espagnol ? »

D. « Sur ce projet d'équipe, quelle partie avez-vous écrite ? »`;

const htmlSeances = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Programme par jour</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Programme par jour : vos vérifications</h1>
  <p id="bilan" role="status"></p>
  <ul id="verifications"></ul>
  <script src="script.ts"></script>
</body>
</html>`;

const cssSeances = `body {
  font-family: system-ui, sans-serif;
  max-width: 40rem;
  margin: 1rem auto;
  padding: 0 1rem;
  background: #ffffff;
  color: #1c1c22;
}
h1 { font-size: 1.2rem; }
ul { list-style: none; padding: 0; }
li {
  border-left: 4px solid #55555f;
  padding: 0.4rem 0.75rem;
  margin-bottom: 0.4rem;
  background: #f4f4f7;
}
li.ok { border-color: #15803d; }
li.ko { border-color: #b91c1c; }`;

const verificationsSeances = `
// ─── Vérifications (à lire, sans les modifier) ───
const exemple: Seance[] = [
  { film: 'Les Ombres', jour: '2027-03-13', heure: '14:00' },
  { film: 'Marée basse', jour: '2027-03-12', heure: '20:30' },
  { film: 'La Traversée', jour: '2027-03-13', heure: '9:30' },
];

function verifier(nom: string, condition: () => boolean): boolean {
  let ok = false;
  try { ok = condition(); } catch { ok = false; }
  const li = document.createElement('li');
  li.className = ok ? 'ok' : 'ko';
  li.textContent = (ok ? 'Réussi : ' : 'À faire : ') + nom;
  document.querySelector('#verifications')!.append(li);
  return ok;
}

const avant = JSON.stringify(exemple);
const resultats = [
  verifier('une liste vide donne un programme vide', () => programmeParJour([]).size === 0),
  verifier('chaque jour contient ses séances', () => {
    const p = programmeParJour(exemple);
    return p.get('2027-03-12')?.length === 1 && p.get('2027-03-13')?.length === 2;
  }),
  verifier('les jours sont dans l\\'ordre', () =>
    [...programmeParJour(exemple).keys()].join() === '2027-03-12,2027-03-13'),
  verifier('9:30 passe avant 14:00', () =>
    programmeParJour(exemple).get('2027-03-13')?.[0]?.heure === '9:30'),
  verifier('la liste reçue n\\'est pas modifiée', () => {
    const p = programmeParJour(exemple);
    return p.size > 0 && JSON.stringify(exemple) === avant;
  }),
];
document.querySelector('#bilan')!.textContent =
  resultats.filter(Boolean).length + ' vérification(s) réussie(s) sur ' + resultats.length;`;

/** Playground : l'exercice de code en direct, à faire à voix haute. */
export const playgroundCodeEnDirect: Record<string, string> = {
  '/script.ts': `interface Seance {
  film: string;
  jour: string;   // « 2027-03-12 »
  heure: string;  // « 20:30 », parfois « 9:30 »
}

// Le programme du festival, rangé par jour.
function programmeParJour(seances: Seance[]): Map<string, Seance[]> {
  const programme = new Map<string, Seance[]>();
  // À vous : 12 minutes, à voix haute.
  return programme;
}
${verificationsSeances}`,
  '/index.html': htmlSeances,
  '/styles.css': cssSeances,
};
