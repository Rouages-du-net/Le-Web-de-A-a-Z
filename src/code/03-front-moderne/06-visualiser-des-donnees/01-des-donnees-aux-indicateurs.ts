// Code des exemples interactifs de la page `03-front-moderne/06-visualiser-des-donnees/01-des-donnees-aux-indicateurs.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quiz : ce que deviennent une cellule vide et des nombres « à la française ». */
export const quizNombres = `const vide = Number('');            // cellule vide du CSV
const milliers = parseFloat('1 234,5');
const virgule = Number('12,5');

console.log(vide, milliers, virgule);`;

/** Playground : charger un CSV, le nettoyer, calculer des indicateurs. */
export const playgroundIndicateurs: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Prêts des médiathèques</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Prêts des médiathèques, janvier à juin 2024</h1>
  <p class="note">Extrait fictif, au format d'un CSV de portail open data.</p>

  <h2>Nettoyage</h2>
  <p id="bilan"></p>
  <ul id="anomalies"></ul>

  <h2>Indicateurs par médiathèque</h2>
  <div class="defile" tabindex="0" role="region" aria-label="Tableau des indicateurs, défilable">
    <table>
      <caption>Prêts mensuels, sur les mois renseignés</caption>
      <thead>
        <tr>
          <th scope="col">Médiathèque</th>
          <th scope="col">Mois renseignés</th>
          <th scope="col">Total</th>
          <th scope="col">Moyenne</th>
          <th scope="col">Médiane</th>
          <th scope="col">Janvier → juin</th>
        </tr>
      </thead>
      <tbody id="par-mediatheque"></tbody>
    </table>
  </div>

  <h2>Total par mois</h2>
  <div class="defile" tabindex="0" role="region" aria-label="Tableau des totaux, défilable">
    <table>
      <caption>Toutes médiathèques confondues</caption>
      <thead>
        <tr>
          <th scope="col">Mois</th>
          <th scope="col">Total</th>
          <th scope="col">Complet ?</th>
        </tr>
      </thead>
      <tbody id="par-mois"></tbody>
    </table>
  </div>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 40rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  background: #f8fafc;
  color: #0f172a;
}
h1 { font-size: 1.35rem; margin: 0 0 0.25rem; }
h2 { font-size: 1.1rem; margin: 1.5rem 0 0.5rem; }
.note { color: #475569; margin: 0; }
.defile { overflow-x: auto; }
.defile:focus-visible { outline: 3px solid #b45309; outline-offset: 2px; }
table { border-collapse: collapse; width: 100%; }
caption { text-align: left; color: #475569; padding-bottom: 0.25rem; }
th, td { border-bottom: 1px solid #cbd5e1; padding: 0.35rem 0.5rem; text-align: right; }
th:first-child, td:first-child { text-align: left; }
td { font-variant-numeric: tabular-nums; }
.alerte { color: #9a3412; font-weight: 600; }`,
  '/script.ts': `// 1. Les données brutes : un extrait embarqué pour ne pas dépendre du réseau.
// Dans un projet : const texte = await (await fetch('prets.csv')).text();
const CSV = \`date;mediatheque;prets
31/01/2024;Centre;4 812
31/01/2024;Jaurès;1 905
31/01/2024;Les Prés;1 230
29/02/2024;Centre;4 655
29/02/2024;Jaurès;2 010
29/02/2024;Les Prés;
2024-03-31;Centre;5 120
31/03/2024;Jaurès;2 145
31/03/2024;Les Prés;1 310
30/04/2024;Centre;4 390
30/04/2024;Jaurès;n.d.
30/04/2024;Les Prés;1 275
31/05/2024;Centre;4 980
31/05/2024; Jaurès ;2 230
31/05/2024;Les Prés;1 340
30/06/2024;Centre;3 870
30/06/2024;Jaurès;1 760
30/06/2024;Les Prés;980\`;

// 2. Les types : la ligne brute (que des chaînes) et la ligne propre
type LigneBrute = Record<string, string>;

interface Releve {
  date: string;          // ISO : AAAA-MM-JJ
  mois: string;          // AAAA-MM, clé de regroupement
  mediatheque: string;
  prets: number | null;  // null = manquant, jamais 0
}

interface Anomalie {
  ligne: number;
  message: string;
}

// 3. Un parseur de CSV simple : séparateur ;, pas de guillemets
function parserCsv(texte: string, separateur = ';'): LigneBrute[] {
  const lignes = texte.replace(/^\\uFEFF/, '').trim().split(/\\r?\\n/);
  const entetes = lignes[0].split(separateur).map((e) => e.trim());
  return lignes.slice(1).map((ligne) => {
    const cellules = ligne.split(separateur);
    const objet: LigneBrute = {};
    entetes.forEach((entete, i) => {
      objet[entete] = (cellules[i] ?? '').trim();
    });
    return objet;
  });
}

// 4. Nettoyage : nombres « 1 234,5 » et dates JJ/MM/AAAA ou AAAA-MM-JJ
function lireNombreFr(texte: string): number | null {
  const compact = texte.replace(/\\s/g, '').replace(',', '.');
  if (compact === '') return null;          // Number('') vaudrait 0 !
  const n = Number(compact);
  return Number.isFinite(n) ? n : null;
}

function lireDate(texte: string): string | null {
  const fr = /^(\\d{2})\\/(\\d{2})\\/(\\d{4})$/.exec(texte);
  const iso = fr ? fr[3] + '-' + fr[2] + '-' + fr[1] : texte;
  return /^\\d{4}-\\d{2}-\\d{2}$/.test(iso) ? iso : null;
}

function nettoyer(brutes: LigneBrute[]): { releves: Releve[]; anomalies: Anomalie[] } {
  const releves: Releve[] = [];
  const anomalies: Anomalie[] = [];
  brutes.forEach((brute, i) => {
    const numero = i + 2; // ligne 1 = en-têtes
    const date = lireDate(brute.date);
    if (!date) {
      anomalies.push({ ligne: numero, message: 'date illisible « ' + brute.date + ' », ligne écartée' });
      return;
    }
    const prets = lireNombreFr(brute.prets);
    if (prets === null) {
      const valeur = brute.prets === '' ? 'cellule vide' : '« ' + brute.prets + ' »';
      anomalies.push({ ligne: numero, message: brute.mediatheque + ', ' + date.slice(0, 7) + ' : ' + valeur + ', compté comme manquant' });
    }
    releves.push({ date, mois: date.slice(0, 7), mediatheque: brute.mediatheque, prets });
  });
  return { releves, anomalies };
}

// 5. Indicateurs
const somme = (valeurs: number[]): number => valeurs.reduce((acc, v) => acc + v, 0);

const moyenne = (valeurs: number[]): number | null =>
  valeurs.length === 0 ? null : somme(valeurs) / valeurs.length;

function mediane(valeurs: number[]): number | null {
  if (valeurs.length === 0) return null;
  const tries = [...valeurs].sort((a, b) => a - b); // copie : on ne modifie pas l'original
  const milieu = Math.floor(tries.length / 2);
  return tries.length % 2 === 1 ? tries[milieu] : (tries[milieu - 1] + tries[milieu]) / 2;
}

function variationPct(avant: number | null, apres: number | null): number | null {
  if (avant === null || apres === null || avant === 0) return null;
  return ((apres - avant) / avant) * 100;
}

function grouperPar<T, K>(elements: T[], cle: (e: T) => K): Map<K, T[]> {
  return elements.reduce((groupes, e) => {
    const k = cle(e);
    const groupe = groupes.get(k);
    if (groupe) groupe.push(e);
    else groupes.set(k, [e]);
    return groupes;
  }, new Map<K, T[]>());
}

const presentes = (releves: Releve[]): number[] =>
  releves.map((r) => r.prets).filter((p): p is number => p !== null);

// 6. Affichage
const entier = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });
const pourcent = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1, signDisplay: 'exceptZero' });
const afficher = (n: number | null, format = entier, unite = ''): string =>
  n === null ? '—' : format.format(n) + unite;

const brutes = parserCsv(CSV);
const { releves, anomalies } = nettoyer(brutes);

document.querySelector('#bilan')!.textContent =
  brutes.length + ' lignes lues, ' + releves.length + ' gardées, ' +
  presentes(releves).length + ' valeurs de prêts exploitables.';
document.querySelector('#anomalies')!.innerHTML = anomalies
  .map((a) => '<li>Ligne ' + a.ligne + ' : ' + a.message + '</li>')
  .join('');

const lignesMediatheque = [...grouperPar(releves, (r) => r.mediatheque)].map(([nom, liste]) => {
  const valeurs = presentes(liste);
  const premier = liste.find((r) => r.mois === '2024-01')?.prets ?? null;
  const dernier = liste.find((r) => r.mois === '2024-06')?.prets ?? null;
  return '<tr><th scope="row">' + nom + '</th>' +
    '<td>' + valeurs.length + ' / ' + liste.length + '</td>' +
    '<td>' + afficher(somme(valeurs)) + '</td>' +
    '<td>' + afficher(moyenne(valeurs)) + '</td>' +
    '<td>' + afficher(mediane(valeurs)) + '</td>' +
    '<td>' + afficher(variationPct(premier, dernier), pourcent, ' %') + '</td></tr>';
});
document.querySelector('#par-mediatheque')!.innerHTML = lignesMediatheque.join('');

const nbMediatheques = new Set(releves.map((r) => r.mediatheque)).size;
const lignesMois = [...grouperPar(releves, (r) => r.mois)]
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([mois, liste]) => {
    const valeurs = presentes(liste);
    const complet = valeurs.length === nbMediatheques;
    return '<tr><th scope="row">' + mois + '</th>' +
      '<td>' + afficher(somme(valeurs)) + '</td>' +
      '<td' + (complet ? '>oui' : ' class="alerte">non : ' + valeurs.length + ' sur ' + nbMediatheques) + '</td></tr>';
  });
document.querySelector('#par-mois')!.innerHTML = lignesMois.join('');`,
};
