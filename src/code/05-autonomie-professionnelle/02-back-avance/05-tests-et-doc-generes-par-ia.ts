// Code des exemples interactifs de la page `05-autonomie-professionnelle/02-back-avance/05-tests-et-doc-generes-par-ia.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quiz `test-genere-tautologique` : quel test généré voit une remise mal saisie ? */
export const quizTautologie = `// remises.ts
export const REMISES: Record<string, number> = {
  ETE10: 0.01, // erreur de saisie : la règle dit 10 %, soit 0.10
  RENTREE20: 0.2,
};

export function prixFinal(prix: number, code: string): number {
  return prix - prix * (REMISES[code] ?? 0);
}

// remises.test.ts : tests générés par un agent qui a lu remises.ts
import { REMISES, prixFinal } from './remises';

it('A. le prix final est stable', () => {
  expect(prixFinal(100, 'ETE10')).toBe(prixFinal(100, 'ETE10'));
});
it('B. applique la remise du code', () => {
  const attendu = 100 - 100 * REMISES.ETE10;
  expect(prixFinal(100, 'ETE10')).toBe(attendu);
});
it('C. un code valide fait baisser le prix', () => {
  expect(prixFinal(100, 'ETE10')).toBeLessThan(100);
});
it('D. ETE10 retire 10 % (règle commerciale)', () => {
  expect(prixFinal(100, 'ETE10')).toBeCloseTo(90);
});`;

/** Quiz `doc-generee-fausse` : quelle ligne de la documentation générée est fausse ? */
export const quizDocGeneree = `/**
 * Formate une durée en heures et minutes.
 *
 * @param minutes - durée en minutes
 * @returns la durée lisible, par exemple « 1 h 30 »
 * @throws {RangeError} si \`minutes\` est négatif
 * @example
 * formaterDuree(90); // '1 h 30'
 * formaterDuree(45); // '45 min'
 */
export function formaterDuree(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return \`\${m} min\`;
  return m === 0 ? \`\${h} h\` : \`\${h} h \${String(m).padStart(2, '0')}\`;
}`;

/** Playground : une suite « générée » qui passe, des mutants qui survivent, et vos tests à écrire. */
export const playgroundSuiteGeneree: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Tarif d'entrée de la piscine</h1>
  <p><strong>La règle</strong>, écrite avant le code :</p>
  <ul>
    <li>moins de 12 ans : gratuit (0 €) ;</li>
    <li>de 12 à 25 ans inclus, ou étudiant quel que soit l'âge : tarif réduit (3 €) ;</li>
    <li>65 ans et plus : tarif senior (4 €), sauf étudiant (tarif réduit) ;</li>
    <li>sinon : plein tarif (6 €).</li>
  </ul>

  <h2>Les tests, sur le code actuel</h2>
  <table>
    <caption>Chaque test, son résultat sur tarifEntree et le nombre de mutants qu'il tue</caption>
    <thead>
      <tr><th scope="col">Test</th><th scope="col">Suite</th><th scope="col">Sur le code</th><th scope="col">Mutants tués</th></tr>
    </thead>
    <tbody id="tests"></tbody>
  </table>

  <h2>Les mutants</h2>
  <p>Chaque mutant est une copie de <code>tarifEntree</code> avec un seul opérateur changé.</p>
  <ul id="mutants"></ul>
  <p id="bilan" role="status"></p>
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
h1 { font-size: 1.25rem; }
h2 { font-size: 1.05rem; margin-top: 1.4rem; }
table { border-collapse: collapse; width: 100%; font-size: 0.9rem; }
caption { text-align: left; font-size: 0.85rem; color: #334155; margin-bottom: 0.3rem; }
th, td { border: 1px solid #cbd5e1; padding: 0.3rem 0.5rem; text-align: left; vertical-align: top; }
.ok { color: #166534; }
.ko { color: #9f1239; font-weight: 600; }
.zero { color: #92400e; }
.message { display: block; font-family: ui-monospace, monospace; font-size: 0.8rem; }
#mutants code { font-size: 0.85rem; }
#bilan { font-weight: 600; }`,
  '/script.ts': `type Tarif = (age: number, etudiant: boolean) => number;

// ===== Le code à tester (règle : voir l'onglet index.html) =====
function tarifEntree(age: number, etudiant: boolean): number {
  if (age <= 12) return 0;
  if (age <= 25 || etudiant) return 3;
  if (age >= 65) return 4;
  return 6;
}

// ===== La suite « générée » : elle passe, la couverture est de 100 % =====
function suiteGeneree(it: It, tarif: Tarif): void {
  it('renvoie un nombre', () => {
    expect(typeof tarif(30, false)).toBe('number');
  });
  it('le plein tarif est cohérent', () => {
    expect(tarif(30, false)).toBe(tarif(30, false));
  });
  it('reproduit la grille tarifaire', () => {
    for (const age of [5, 18, 40, 70]) {
      const attendu = age <= 12 ? 0 : age <= 25 ? 3 : age >= 65 ? 4 : 6;
      expect(tarif(age, false)).toBe(attendu);
    }
  });
  it('un étudiant paie quelque chose', () => {
    expect(tarif(30, true)).toBeGreaterThan(0);
  });
  it('12 ans : gratuit', () => {
    expect(tarif(12, false)).toBe(0);
  });
}

// ===== Vos tests : valeurs attendues calculées à la main, depuis la règle =====
function vosTests(it: It, tarif: Tarif): void {
  it('exemple : 11 ans, gratuit', () => {
    expect(tarif(11, false)).toBe(0);
  });
  // À vous : 12 ans ? 25 ans ? 26 ans ? 64 et 65 ans ? un étudiant de 70 ans ?
}

// ===== Un mini Vitest : it() et expect() =====
type It = (nom: string, test: () => void) => void;

function expect(recu: unknown) {
  return {
    toBe(attendu: unknown): void {
      if (!Object.is(recu, attendu)) {
        throw new Error('attendu ' + JSON.stringify(attendu) + ', reçu ' + JSON.stringify(recu));
      }
    },
    toBeGreaterThan(seuil: number): void {
      if (!((recu as number) > seuil)) {
        throw new Error('attendu > ' + seuil + ', reçu ' + JSON.stringify(recu));
      }
    },
  };
}

interface Resultat { nom: string; suite: string; ok: boolean; message: string }

function executer(tarif: Tarif): Resultat[] {
  const resultats: Resultat[] = [];
  const pour = (suite: string): It => (nom, test) => {
    try {
      test();
      resultats.push({ nom, suite, ok: true, message: '' });
    } catch (erreur) {
      resultats.push({ nom, suite, ok: false, message: erreur instanceof Error ? erreur.message : String(erreur) });
    }
  };
  suiteGeneree(pour('générée'), tarif);
  vosTests(pour('la vôtre'), tarif);
  return resultats;
}

// ===== Le banc de mutation : il change un opérateur à la fois, comme StrykerJS =====
const REMPLACEMENTS: Record<string, string> = {
  '<': '<=', '<=': '<', '>': '>=', '>=': '>', '||': '&&', '&&': '||',
};
const OPERATEUR = /<=|>=|\\|\\||&&|<|(?<!=)>/g;

function fabriquerMutants(f: Tarif): { ligne: string; fn: Tarif }[] {
  const source = f.toString();
  const debutCorps = source.indexOf('{');
  const mutants: { ligne: string; fn: Tarif }[] = [];
  for (const trouve of source.matchAll(OPERATEUR)) {
    const position = trouve.index ?? 0;
    if (position < debutCorps) continue; // on ne mute que le corps de la fonction
    const vers = REMPLACEMENTS[trouve[0]];
    const mute = source.slice(0, position) + vers + source.slice(position + trouve[0].length);
    const debutLigne = mute.lastIndexOf('\\n', position) + 1;
    const finLigne = mute.indexOf('\\n', position);
    const ligne = mute.slice(debutLigne, finLigne === -1 ? undefined : finLigne).trim();
    mutants.push({ ligne, fn: new Function('return (' + mute + ')')() as Tarif });
  }
  return mutants;
}

// ===== Exécution et affichage =====
const surLeCode = executer(tarifEntree);
// Un test qui échoue déjà sur le code ne compte pas : il « tuerait » n'importe quel mutant.
const valides = new Set(surLeCode.filter((r) => r.ok).map((r) => r.nom));
const mutants = fabriquerMutants(tarifEntree).map((m) => ({
  ...m,
  tueurs: executer(m.fn).filter((r) => !r.ok && valides.has(r.nom)).map((r) => r.nom),
}));

const corps = document.querySelector('#tests')!;
for (const r of surLeCode) {
  const tues = mutants.filter((m) => m.tueurs.includes(r.nom)).length;
  const ligne = document.createElement('tr');
  const nom = document.createElement('td');
  nom.textContent = r.nom;
  const suite = document.createElement('td');
  suite.textContent = r.suite;
  const etat = document.createElement('td');
  etat.className = r.ok ? 'ok' : 'ko';
  etat.textContent = r.ok ? '✓ passe' : '✗ échoue';
  if (!r.ok) {
    const detail = document.createElement('span');
    detail.className = 'message';
    detail.textContent = r.message;
    etat.append(detail);
  }
  const score = document.createElement('td');
  score.className = !r.ok ? 'ko' : tues === 0 ? 'zero' : 'ok';
  score.textContent = !r.ok ? '— (échoue sur le code)' : String(tues);
  ligne.append(nom, suite, etat, score);
  corps.append(ligne);
}

const liste = document.querySelector('#mutants')!;
for (const m of mutants) {
  const item = document.createElement('li');
  const code = document.createElement('code');
  code.textContent = m.ligne;
  item.className = m.tueurs.length > 0 ? 'ok' : 'ko';
  item.append(m.tueurs.length > 0 ? 'Tué : ' : 'SURVIVANT : ', code);
  liste.append(item);
}

const echecs = surLeCode.filter((r) => !r.ok).length;
const survivants = mutants.filter((m) => m.tueurs.length === 0).length;
document.querySelector('#bilan')!.textContent =
  (echecs > 0 ? echecs + ' test(s) échouent sur le code : le code ou le test est faux, tranchez avec la règle. ' : '') +
  survivants + ' mutant(s) survivant(s) sur ' + mutants.length + '.';
console.log('Tests en échec sur le code :', echecs, '· mutants survivants :', survivants, '/', mutants.length);`,
};
