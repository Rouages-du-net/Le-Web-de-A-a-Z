// Code des exemples interactifs de la page `05-autonomie-professionnelle/03-cybersecurite/06-surveiller-en-production.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quiz : moyenne et 90e centile de dix durées de requête. */
export const quizCentile = `// Durées (en ms) des 10 dernières requêtes GET /api/reservations
const durees = [80, 90, 95, 100, 105, 110, 120, 130, 2400, 2600];

// Centile par la méthode du rang le plus proche
function centile(valeurs: number[], p: number): number {
  const triees = [...valeurs].sort((a, b) => a - b);
  const rang = Math.ceil((p / 100) * triees.length);
  return triees[rang - 1];
}

const moyenne = durees.reduce((somme, d) => somme + d, 0) / durees.length;
console.log(moyenne, centile(durees, 90));`;

/** Quiz : quelles lignes un logger au niveau « warn » écrit-il ? */
export const quizNiveau = `// LOG_LEVEL=warn en production
logger.debug('Requête SQL', { sql: 'SELECT * FROM reservations' });
logger.info('Réservation créée', { reservationId: 812 });
logger.warn('Créneau déjà pris', { salle: 'B204', statut: 409 });
logger.error('Base injoignable', { code: 'ECONNREFUSED' });`;

/** Playground : un logger structuré, puis l'analyse de journaux fournis. */
export const playgroundJournaux: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Journaux de Résa-Salles</h1>
  <p>
    Vingt requêtes journalisées en JSON, une par ligne. Choisissez le seuil
    d'alerte, puis lancez l'analyse.
  </p>
  <div class="reglages">
    <label for="seuil">Seuil d'alerte du taux d'erreur (%)</label>
    <input id="seuil" type="number" min="0" max="100" step="1" value="5">
    <button type="button" id="analyser">Analyser</button>
  </div>

  <h2>Indicateurs</h2>
  <table>
    <caption>Calculés sur les journaux fournis</caption>
    <thead>
      <tr><th scope="col">Indicateur</th><th scope="col">Valeur</th></tr>
    </thead>
    <tbody id="indicateurs">
      <tr><td colspan="2">Lancez l'analyse.</td></tr>
    </tbody>
  </table>

  <h2>Sortie du logger</h2>
  <pre id="sortie" tabindex="0" aria-label="Lignes écrites par le logger"></pre>
  <p id="annonce" role="status"></p>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 44rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  background: #f8fafc;
  color: #0f172a;
}
h1 { font-size: 1.4rem; margin: 0 0 0.5rem; }
h2 { font-size: 1.1rem; margin: 1.25rem 0 0.5rem; }
.reglages { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem 1rem; }
input { width: 5rem; padding: 0.3rem; font: inherit; }
button {
  padding: 0.4rem 0.9rem;
  font: inherit;
  color: #ffffff;
  background: #1d4ed8;
  border: 0;
  border-radius: 6px;
  cursor: pointer;
}
button:focus-visible, input:focus-visible, pre:focus-visible { outline: 3px solid #f59e0b; outline-offset: 2px; }
table { border-collapse: collapse; width: 100%; background: #ffffff; }
caption { text-align: left; color: #334155; padding-bottom: 0.25rem; }
th, td { border: 1px solid #cbd5e1; padding: 0.35rem 0.6rem; text-align: left; }
td:last-child { font-variant-numeric: tabular-nums; }
pre {
  background: #0f172a;
  color: #e2e8f0;
  padding: 0.75rem;
  border-radius: 6px;
  overflow-x: auto;
  font-size: 0.8rem;
  min-height: 3rem;
}
.alerte { color: #b91c1c; font-weight: 600; }`,
  '/script.ts': `// --- 1. Un logger structuré ---------------------------------------

type Niveau = 'debug' | 'info' | 'warn' | 'error';
type Contexte = Record<string, unknown>;

const ORDRE: Record<Niveau, number> = { debug: 10, info: 20, warn: 30, error: 40 };

// Ce qui ne doit jamais apparaître en clair dans un journal
const SENSIBLES = new Set(['motDePasse', 'password', 'token', 'authorization', 'cookie', 'email']);

function nettoyer(contexte: Contexte): Contexte {
  return Object.fromEntries(
    Object.entries(contexte).map(([cle, valeur]) => [cle, SENSIBLES.has(cle) ? '[masqué]' : valeur]),
  );
}

function creerLogger(niveauMin: Niveau, ecrire: (ligne: string) => void) {
  function journaliser(niveau: Niveau, message: string, contexte: Contexte = {}): void {
    if (ORDRE[niveau] < ORDRE[niveauMin]) return; // en dessous du seuil : rien
    const ligne = { horodatage: new Date().toISOString(), niveau, message, ...nettoyer(contexte) };
    ecrire(JSON.stringify(ligne)); // une ligne JSON par événement
  }
  return {
    debug: (message: string, contexte?: Contexte) => journaliser('debug', message, contexte),
    info: (message: string, contexte?: Contexte) => journaliser('info', message, contexte),
    warn: (message: string, contexte?: Contexte) => journaliser('warn', message, contexte),
    error: (message: string, contexte?: Contexte) => journaliser('error', message, contexte),
  };
}

// --- 2. Des journaux fournis : vingt requêtes ------------------------

const JOURNAUX = \`{"niveau":"info","route":"GET /api/salles","statut":200,"dureeMs":42}
{"niveau":"info","route":"GET /api/reservations","statut":200,"dureeMs":88}
{"niveau":"info","route":"POST /api/reservations","statut":201,"dureeMs":131}
{"niveau":"info","route":"GET /api/salles","statut":200,"dureeMs":39}
{"niveau":"warn","route":"POST /api/reservations","statut":409,"dureeMs":97}
{"niveau":"info","route":"GET /api/reservations","statut":200,"dureeMs":95}
{"niveau":"error","route":"GET /api/reservations","statut":500,"dureeMs":3012}
{"niveau":"info","route":"GET /api/salles","statut":200,"dureeMs":45}
{"niveau":"info","route":"GET /api/reservations","statut":200,"dureeMs":102}
{"niveau":"warn","route":"POST /api/connexion","statut":401,"dureeMs":210}
{"niveau":"info","route":"GET /api/salles","statut":200,"dureeMs":41}
{"niveau":"info","route":"POST /api/reservations","statut":201,"dureeMs":125}
{"niveau":"info","route":"GET /api/reservations","statut":200,"dureeMs":91}
{"niveau":"error","route":"POST /api/reservations","statut":500,"dureeMs":2980}
{"niveau":"info","route":"GET /api/salles","statut":200,"dureeMs":44}
{"niveau":"info","route":"GET /api/reservations","statut":200,"dureeMs":99}
{"niveau":"info","route":"DELETE /api/reservations/812","statut":204,"dureeMs":76}
{"niveau":"info","route":"GET /api/salles","statut":200,"dureeMs":40}
{"niveau":"info","route":"GET /api/reservations","statut":200,"dureeMs":104}
{"niveau":"info","route":"GET /api/reservations","statut":200,"dureeMs":93}\`;

interface Requete {
  niveau: Niveau;
  route: string;
  statut: number;
  dureeMs: number;
}

// --- 3. L'analyse -----------------------------------------------------

function lire(texte: string): Requete[] {
  return texte.split('\\n').filter((ligne) => ligne.trim() !== '').map((ligne) => JSON.parse(ligne) as Requete);
}

/** Centile par la méthode du rang le plus proche. */
function centile(valeurs: number[], p: number): number {
  const triees = [...valeurs].sort((a, b) => a - b);
  const rang = Math.ceil((p / 100) * triees.length);
  return triees[Math.max(rang, 1) - 1];
}

function tauxErreur(requetes: Requete[]): number {
  // Seules les erreurs du serveur (5xx) comptent : un 401 ou un 409 est une réponse normale.
  const erreurs = requetes.filter((r) => r.statut >= 500).length;
  return requetes.length === 0 ? 0 : erreurs / requetes.length;
}

// --- 4. L'interface ---------------------------------------------------

const sortie = document.querySelector<HTMLPreElement>('#sortie')!;
const corps = document.querySelector<HTMLTableSectionElement>('#indicateurs')!;
const annonce = document.querySelector<HTMLParagraphElement>('#annonce')!;
const champSeuil = document.querySelector<HTMLInputElement>('#seuil')!;

const logger = creerLogger('info', (ligne) => {
  sortie.textContent += ligne + '\\n';
  console.log(ligne);
});

function afficher(lignes: [string, string][]): void {
  corps.replaceChildren(
    ...lignes.map(([nom, valeur]) => {
      const tr = document.createElement('tr');
      const td1 = document.createElement('td');
      const td2 = document.createElement('td');
      td1.textContent = nom;
      td2.textContent = valeur;
      tr.append(td1, td2);
      return tr;
    }),
  );
}

document.querySelector('#analyser')!.addEventListener('click', () => {
  sortie.textContent = '';
  const requetes = lire(JOURNAUX);
  const durees = requetes.map((r) => r.dureeMs);
  const moyenne = durees.reduce((s, d) => s + d, 0) / durees.length;
  const taux = tauxErreur(requetes);
  const seuil = Number(champSeuil.value) / 100;

  afficher([
    ['Requêtes', String(requetes.length)],
    ['Taux d\\'erreur (5xx)', (taux * 100).toFixed(1) + ' %'],
    ['Latence moyenne', Math.round(moyenne) + ' ms'],
    ['Latence médiane (p50)', centile(durees, 50) + ' ms'],
    ['Latence p95', centile(durees, 95) + ' ms'],
  ]);

  logger.debug('Détail des durées', { durees }); // sous le seuil « info » : jamais écrit
  logger.info('Analyse terminée', { requetes: requetes.length, tauxErreur: taux });
  logger.warn('Échec de connexion', { email: 'alice@example.org', motDePasse: 'hunter2', ip: '203.0.113.7' });

  if (taux > seuil) {
    logger.error('Alerte : taux d\\'erreur au-dessus du seuil', { taux, seuil });
    annonce.className = 'alerte';
    annonce.textContent = 'Alerte déclenchée : ' + (taux * 100).toFixed(1) + ' % d\\'erreurs serveur.';
  } else {
    annonce.className = '';
    annonce.textContent = 'Pas d\\'alerte : taux d\\'erreur sous le seuil.';
  }
});`,
};
