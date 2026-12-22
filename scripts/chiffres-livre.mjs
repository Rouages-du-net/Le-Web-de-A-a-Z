// Chiffres du livre, comptés sur le contenu (pour le README et la page d'accueil).
//
//   npm run chiffres            tableau par partie et totaux
//   npm run chiffres -- --json  même chose en JSON
//
// Règles de comptage :
// - page : fichier .mdx de src/content/docs, espace enseignant à part ;
// - chapitre (d'une partie) : page de la partie hors index.mdx et hors projets du semestre
//   (dossier 09-projets-du-semestre, compté à part en « SAÉ ») ; les ateliers du S5 et les
//   synthèses de partie sont des chapitres ;
// - playground, quiz, activité IA : balise <CodePlayground, <PredictionQuiz, <LLMActivity en début
//   de ligne, hors bloc de code (même règle que la numérotation des quiz, src/lib/quiz-index.mjs) ;
// - terme du glossaire : ligne qui commence par **…** dans annexes/glossaire.mdx.

import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = path.join(racine, 'src/content/docs');
const json = process.argv.includes('--json');

async function* fichiers(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* fichiers(p);
    else if (/\.mdx?$/.test(e.name)) yield p;
  }
}

const FENCE = /^ {0,3}(`{3,}|~{3,})/;
/** Balises comptées en début de ligne, hors bloc de code délimité. */
function compter(source, balise) {
  const re = new RegExp(`^[ \\t]*<${balise}(?=[\\s/>]|$)`);
  let fence = null;
  let n = 0;
  for (const line of source.split('\n')) {
    const f = FENCE.exec(line);
    if (fence) {
      if (f && f[1][0] === fence[0] && f[1].length >= fence.length && !line.slice(f[0].length).trim()) fence = null;
    } else if (f) fence = f[1];
    else if (re.test(line)) n++;
  }
  return n;
}

const PARTIES = {
  '00-prologue': 'Prologue',
  '01-fondations': '1. Les fondations (S1)',
  '02-integration-maitrisee': "2. L'intégration maîtrisée (S2)",
  '03-front-moderne': '3. Vers le front moderne (S3)',
  '04-specialisation': '4. Spécialisation (S4)',
  '05-autonomie-professionnelle': '5. Autonomie professionnelle (S5)',
  '06-vers-le-metier': '6. Vers le métier (S6)',
  '07-au-dela-du-programme': '7. Au-delà du programme',
  annexes: 'Annexes',
  enseignant: 'Espace enseignant',
  '': 'Accueil, progression',
};

const zero = () => ({ pages: 0, chapitres: 0, sae: 0, ateliers: 0, lignes: 0, playgrounds: 0, quiz: 0, activitesIA: 0 });
const parPartie = Object.fromEntries(Object.keys(PARTIES).map((k) => [k, zero()]));
let termesGlossaire = 0;

for await (const f of fichiers(DOCS)) {
  const rel = path.relative(DOCS, f).replace(/\\/g, '/');
  const segs = rel.split('/');
  const partie = segs.length > 1 && segs[0] in PARTIES ? segs[0] : '';
  const t = parPartie[partie];
  const src = await readFile(f, 'utf8');
  t.pages++;
  t.lignes += src.split('\n').length;
  t.playgrounds += compter(src, 'CodePlayground');
  t.quiz += compter(src, 'PredictionQuiz');
  t.activitesIA += compter(src, 'LLMActivity');
  if (/^0[1-7]-/.test(partie) && segs.length === 3) {
    if (segs[1] === '09-projets-du-semestre') t.sae++;
    else t.chapitres++;
    if (segs[1] === '05-ateliers') t.ateliers++;
  }
  if (rel === 'annexes/glossaire.mdx') termesGlossaire = src.split('\n').filter((l) => /^\*\*[^*]+\*\*/.test(l)).length;
}

const livre = zero();
const toutes = zero();
for (const [k, t] of Object.entries(parPartie)) {
  for (const c of Object.keys(t)) {
    toutes[c] += t[c];
    if (k !== 'enseignant') livre[c] += t[c];
  }
}
const resultat = { parPartie, livre, avecEnseignant: toutes, termesGlossaire, annexes: parPartie.annexes.pages };

if (json) {
  console.log(JSON.stringify(resultat, null, 2));
} else {
  const cols = ['pages', 'chapitres', 'sae', 'ateliers', 'playgrounds', 'quiz', 'activitesIA', 'lignes'];
  const ligne = (nom, t) => `${nom.padEnd(36)}${cols.map((c) => String(t[c]).padStart(12)).join('')}`;
  console.log(ligne('', Object.fromEntries(cols.map((c) => [c, c]))));
  for (const [k, nom] of Object.entries(PARTIES)) console.log(ligne(nom, parPartie[k]));
  console.log(ligne('Livre (sans l’espace enseignant)', livre));
  console.log(ligne('Total', toutes));
  console.log(`\nAnnexes : ${resultat.annexes} ; termes du glossaire : ${termesGlossaire}`);
}
