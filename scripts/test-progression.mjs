// Tests de la sauvegarde de progression (npm run test:progression) : fichier `web-a-z-progression`,
// en particulier le champ `revuesDiff` (résultats des revues de diff, src/lib/resultats-revues.ts).
// Node seul, sans navigateur : localStorage et window sont simulés ; les modules TypeScript du site
// sont chargés tels quels (types effacés par Node), l'alias « @/ » est résolu vers src/.
//
//   npm run test:progression
//
// Couvre : aller-retour export → import ; fichier ancien sans le champ ; fusion (le plus récent
// gagne) et remplacement ; champ malformé ; pages déplacées ; préfixe de l'édition PN 2022 (le
// script se relance avec EDITION=archive-2022-2026) ; regroupement du tableau de classe ;
// partie facultative (hors des totaux, révision espacée) ; test de positionnement (lecture des quiz
// dans les pages, table contrôlée comme au build, bilan, stockage séparé, hors sauvegarde).
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, globSync, readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const EDITION = process.env.EDITION ?? 'courante';

// ── Résolution « @/x » → src/x.ts, et imports sans extension → .ts ──
registerHooks({
  resolve(specifier, context, next) {
    let spec = specifier;
    if (spec.startsWith('@/')) spec = pathToFileURL(path.join(racine, 'src', spec.slice(2))).href;
    if ((spec.startsWith('file:') || spec.startsWith('.')) && !/\.[cm]?[jt]s$/.test(spec)) {
      const url = new URL(spec, context.parentURL);
      if (existsSync(fileURLToPath(url) + '.ts')) spec = url.href + '.ts';
    }
    return next(spec, context);
  },
});

// ── Navigateur simulé ──
class Stockage {
  #m = new Map();
  getItem(k) {
    return this.#m.has(k) ? this.#m.get(k) : null;
  }
  setItem(k, v) {
    this.#m.set(k, String(v));
  }
  removeItem(k) {
    this.#m.delete(k);
  }
  clear() {
    this.#m.clear();
  }
}
globalThis.localStorage = new Stockage();
globalThis.window = new EventTarget();
globalThis.__WEB_A_Z_EDITION__ = EDITION;

const P = await import(pathToFileURL(path.join(racine, 'src/lib/progress.ts')).href);
const R = await import(pathToFileURL(path.join(racine, 'src/lib/resultats-revues.ts')).href);
const C = await import(pathToFileURL(path.join(racine, 'src/lib/class-stats.ts')).href);
const O = await import(pathToFileURL(path.join(racine, 'src/lib/positionnement.ts')).href);
const { construireTests } = await import(pathToFileURL(path.join(racine, 'src/components/progress/positionnement-construction.ts')).href);
const { TESTS } = await import(pathToFileURL(path.join(racine, 'src/components/progress/positionnement-table.ts')).href);
const { lireQuiz, modulesCode } = await import(pathToFileURL(path.join(racine, 'src/lib/quiz-contenu.mjs')).href);
const { countQuizzes, extractQuizzes } = await import(pathToFileURL(path.join(racine, 'src/lib/quiz-index.mjs')).href);
const { CHEMINS_DEPLACES } = await import(pathToFileURL(path.join(racine, 'src/data/chemins-deplaces.ts')).href);

const PREFIXE = EDITION === 'courante' ? '' : `${EDITION.replace(/^archive-/, '')}:`;
const CLE_REVUES = `web-a-z:${PREFIXE}revues-diff:v1`;
const CLE_PROGRES = `web-a-z:${PREFIXE}progress:v2`;

let echecs = 0;
let total = 0;
async function test(nom, f) {
  total++;
  localStorage.clear();
  try {
    await f();
    console.log(`✓ ${nom}`);
  } catch (e) {
    echecs++;
    console.log(`✗ ${nom}\n  ${String(e?.stack ?? e).split('\n').slice(0, 6).join('\n  ')}`);
  }
}

const PAGE = '/03-front-moderne/08-integration-avancee/05-piloter-un-agent-de-code/';
const AUTRE = '/02-integration-maitrisee/05-outils-workflow/02-collaboratif/';
const revue = (at, extra = {}) => ({
  at,
  trouves: 2,
  total: 3,
  fausses: 1,
  decision: 'modifier',
  decisionJuste: true,
  tentatives: 1,
  manques: [1],
  ...extra,
});
const lireCle = () => JSON.parse(localStorage.getItem(CLE_REVUES) ?? 'null');
const fichier = (champs) =>
  JSON.stringify({
    format: 'web-a-z-progression',
    version: 2,
    exportedAt: '2026-12-01T10:00:00.000Z',
    site: 'exemple.test',
    progress: { version: 2, pages: { [PAGE]: '2026-11-01T10:00:00.000Z' }, quizzes: {}, legacyQuizzes: {} },
    ...champs,
  });

console.log(`Édition : ${EDITION} (clé ${CLE_REVUES})\n`);

await test('la clé de stockage suit le préfixe de l’édition', () => {
  assert.equal(R.CLE_REVUES, CLE_REVUES);
});

await test('aller-retour : export puis import (remplacement) dans un navigateur vide', () => {
  const revues = { [`${PAGE}#diff-note-etoiles`]: revue('2026-12-10T09:00:00.000Z', { tentatives: 3 }) };
  localStorage.setItem(CLE_REVUES, JSON.stringify(revues));
  localStorage.setItem(CLE_PROGRES, JSON.stringify({ version: 2, pages: { [PAGE]: '2026-12-01T00:00:00.000Z' }, quizzes: {} }));
  const texte = P.exportProgress(new Date('2026-12-20T12:00:00Z'), 'Étudiant test');
  const json = JSON.parse(texte);
  assert.deepEqual(json.revuesDiff, revues);
  assert.equal(json.format, 'web-a-z-progression');
  localStorage.clear();
  const bilan = P.importProgress(texte, 'remplacer');
  assert.equal(bilan.revuesDiff, 1);
  assert.deepEqual(lireCle(), revues);
  assert.ok(JSON.parse(localStorage.getItem(CLE_PROGRES)).pages[PAGE]);
  // le champ ne va pas dans la clé de la progression
  assert.equal(JSON.parse(localStorage.getItem(CLE_PROGRES)).revuesDiff, undefined);
});

await test('aller-retour : export puis import (fusion) dans un navigateur vide', () => {
  const revues = { [`${PAGE}#diff-note-etoiles`]: revue('2026-12-10T09:00:00.000Z') };
  localStorage.setItem(CLE_REVUES, JSON.stringify(revues));
  localStorage.setItem(CLE_PROGRES, JSON.stringify({ version: 2, pages: { [PAGE]: '2026-12-01T00:00:00.000Z' }, quizzes: {} }));
  const texte = P.exportProgress();
  localStorage.clear();
  P.importProgress(texte);
  assert.deepEqual(lireCle(), revues);
});

await test('sans revue faite, le fichier n’a pas de champ revuesDiff', () => {
  localStorage.setItem(CLE_PROGRES, JSON.stringify({ version: 2, pages: { [PAGE]: '2026-12-01T00:00:00.000Z' }, quizzes: {} }));
  assert.equal('revuesDiff' in JSON.parse(P.exportProgress()), false);
});

await test('fichier ancien sans le champ : lu sans erreur, fusion garde les revues du navigateur', () => {
  const ancien = fichier({});
  const parsed = P.parseBackup(ancien);
  assert.deepEqual(parsed.revuesDiff, {});
  const deja = { [`${PAGE}#diff-note-etoiles`]: revue('2026-12-10T09:00:00.000Z') };
  localStorage.setItem(CLE_REVUES, JSON.stringify(deja));
  const bilan = P.importProgress(ancien);
  assert.equal(bilan.revuesDiff, 0);
  assert.equal(bilan.pages, 1);
  assert.deepEqual(lireCle(), deja);
});

await test('fichier ancien sans le champ : le remplacement efface les revues du navigateur', () => {
  localStorage.setItem(CLE_REVUES, JSON.stringify({ [`${PAGE}#diff-note-etoiles`]: revue('2026-12-10T09:00:00.000Z') }));
  P.importProgress(fichier({}), 'remplacer');
  assert.equal(localStorage.getItem(CLE_REVUES), null);
});

await test('contenu brut du stockage (sans format) : accepté, sans revues', () => {
  const brut = JSON.stringify({ version: 2, pages: { [PAGE]: '2026-11-01T10:00:00.000Z' }, quizzes: {}, revuesDiff: { x: 1 } });
  assert.deepEqual(P.parseBackup(brut).revuesDiff, {});
});

await test('fusion : par revue, le résultat le plus récent est gardé, tentatives = le plus grand compte', () => {
  const a = `${PAGE}#diff-note-etoiles`;
  const b = `${AUTRE}#diff-menu-echap`;
  const c = `${AUTRE}#autre-revue`;
  localStorage.setItem(
    CLE_REVUES,
    JSON.stringify({
      [a]: revue('2026-12-15T09:00:00.000Z', { trouves: 3, manques: [], tentatives: 4 }), // plus récent ici
      [b]: revue('2026-12-01T09:00:00.000Z', { tentatives: 1 }), // plus ancien ici
    }),
  );
  P.importProgress(
    fichier({
      revuesDiff: {
        [a]: revue('2026-12-10T09:00:00.000Z', { tentatives: 2 }),
        [b]: revue('2026-12-05T09:00:00.000Z', { decision: 'rejeter', decisionJuste: false, tentatives: 2 }),
        [c]: revue('2026-12-06T09:00:00.000Z'),
      },
    }),
  );
  const r = lireCle();
  assert.equal(r[a].at, '2026-12-15T09:00:00.000Z');
  assert.equal(r[a].trouves, 3);
  assert.equal(r[a].tentatives, 4);
  assert.equal(r[b].at, '2026-12-05T09:00:00.000Z');
  assert.equal(r[b].decision, 'rejeter');
  assert.equal(r[b].tentatives, 2);
  assert.ok(r[c]);
});

await test('remplacement : les revues du fichier remplacent celles du navigateur', () => {
  localStorage.setItem(CLE_REVUES, JSON.stringify({ [`${PAGE}#diff-note-etoiles`]: revue('2026-12-15T09:00:00.000Z') }));
  P.importProgress(fichier({ revuesDiff: { [`${AUTRE}#diff-menu-echap`]: revue('2026-12-01T09:00:00.000Z') } }), 'remplacer');
  assert.deepEqual(Object.keys(lireCle()), [`${AUTRE}#diff-menu-echap`]);
});

await test('champ malformé (chaîne, tableau, null) : ignoré, le reste du fichier est restauré', () => {
  for (const v of ['oups', [revue('2026-12-01T09:00:00.000Z')], null, 42]) {
    localStorage.clear();
    const parsed = P.parseBackup(fichier({ revuesDiff: v }));
    assert.deepEqual(parsed.revuesDiff, {});
    assert.ok(parsed.progress.pages[PAGE]);
    P.importProgress(fichier({ revuesDiff: v }));
    assert.equal(localStorage.getItem(CLE_REVUES), null);
  }
});

await test('entrées malformées : retirées une à une, champs inconnus retirés, types vérifiés', () => {
  const ok = `${PAGE}#bonne`;
  const { revuesDiff } = P.parseBackup(
    fichier({
      revuesDiff: {
        [ok]: { ...revue('2026-12-01T09:00:00.000Z'), inconnu: 'x' },
        [`${PAGE}#decision-inconnue`]: revue('2026-12-01T09:00:00.000Z', { decision: 'fusionner' }),
        [`${PAGE}#trop-trouves`]: revue('2026-12-01T09:00:00.000Z', { trouves: 4 }),
        [`${PAGE}#negatif`]: revue('2026-12-01T09:00:00.000Z', { fausses: -1 }),
        [`${PAGE}#decimal`]: revue('2026-12-01T09:00:00.000Z', { total: 2.5 }),
        [`${PAGE}#texte`]: revue('2026-12-01T09:00:00.000Z', { trouves: '2' }),
        [`${PAGE}#date`]: revue('pas une date'),
        [`${PAGE}#juste`]: revue('2026-12-01T09:00:00.000Z', { decisionJuste: 'oui' }),
        'pas-un-chemin#x': revue('2026-12-01T09:00:00.000Z'),
        [`${PAGE}#id avec espace`]: revue('2026-12-01T09:00:00.000Z'),
        [`/${'a'.repeat(400)}/#long`]: revue('2026-12-01T09:00:00.000Z'),
        [`${PAGE}#sans-objet`]: 'texte',
      },
    }),
  );
  assert.deepEqual(Object.keys(revuesDiff), [ok]);
  assert.equal('inconnu' in revuesDiff[ok], false);
});

await test('champs facultatifs : tentatives par défaut à 1, manques incohérents retirés', () => {
  const { revuesDiff } = P.parseBackup(
    fichier({
      revuesDiff: {
        [`${PAGE}#a`]: revue('2026-12-01T09:00:00.000Z', { tentatives: undefined }),
        [`${PAGE}#b`]: revue('2026-12-01T09:00:00.000Z', { manques: [0, 1] }), // 2 manqués pour 3 − 2 = 1
        [`${PAGE}#c`]: revue('2026-12-01T09:00:00.000Z', { manques: 'x' }),
        [`${PAGE}#d`]: revue('2026-12-01T09:00:00.000Z', { manques: [2, 2] }), // doublon réduit
      },
    }),
  );
  assert.equal(revuesDiff[`${PAGE}#a`].tentatives, 1);
  assert.equal('manques' in revuesDiff[`${PAGE}#b`], false);
  assert.equal('manques' in revuesDiff[`${PAGE}#c`], false);
  assert.deepEqual(revuesDiff[`${PAGE}#d`].manques, [2]);
});

await test('nombre d’entrées plafonné à REVUES_MAX', () => {
  const beaucoup = Object.fromEntries(Array.from({ length: R.REVUES_MAX + 50 }, (_, i) => [`${PAGE}#r${i}`, revue('2026-12-01T09:00:00.000Z')]));
  assert.equal(Object.keys(P.parseBackup(fichier({ revuesDiff: beaucoup })).revuesDiff).length, R.REVUES_MAX);
});

await test('fichier avec seulement des revues : accepté ; avec seulement des revues invalides : refusé', () => {
  const seul = (revuesDiff) =>
    JSON.stringify({ format: 'web-a-z-progression', version: 2, progress: { version: 2, pages: {}, quizzes: {} }, revuesDiff });
  assert.equal(Object.keys(P.parseBackup(seul({ [`${PAGE}#a`]: revue('2026-12-01T09:00:00.000Z') })).revuesDiff).length, 1);
  assert.throws(() => P.parseBackup(seul({ [`${PAGE}#a`]: { at: 'x' } })), /aucune progression/);
});

const [ancien, nouveau] = Object.entries(CHEMINS_DEPLACES).find(([, v]) => v.includes('06-securite-web')) ?? Object.entries(CHEMINS_DEPLACES)[0];

await test('pages déplacées : une revue enregistrée sous un ancien chemin passe sous le nouveau (fichier)', () => {
  const { revuesDiff } = P.parseBackup(fichier({ revuesDiff: { [`${ancien}#diff-avis-recherche`]: revue('2026-12-01T09:00:00.000Z') } }));
  assert.deepEqual(Object.keys(revuesDiff), [`${nouveau}#diff-avis-recherche`]);
});

await test('pages déplacées : stockage migré à la lecture, doublon fusionné (le plus récent)', () => {
  localStorage.setItem(
    CLE_REVUES,
    JSON.stringify({
      [`${ancien}#diff-avis-recherche`]: revue('2026-12-09T09:00:00.000Z', { trouves: 1, manques: [0, 2] }),
      [`${nouveau}#diff-avis-recherche`]: revue('2026-12-01T09:00:00.000Z', { tentatives: 5 }),
    }),
  );
  const lus = R.lireResultats();
  assert.deepEqual(Object.keys(lus), [`${nouveau}#diff-avis-recherche`]);
  assert.equal(lus[`${nouveau}#diff-avis-recherche`].trouves, 1);
  assert.equal(lus[`${nouveau}#diff-avis-recherche`].tentatives, 5);
  assert.deepEqual(Object.keys(lireCle()), [`${nouveau}#diff-avis-recherche`]); // réécrit
});

await test('enregistrerResultat : compteur de tentatives, événement émis', () => {
  let evenements = 0;
  const f = () => evenements++;
  window.addEventListener(R.REVUES_EVENT, f);
  const cle = R.cleRevue(PAGE.slice(0, -1), 'diff-note-etoiles');
  assert.equal(cle, `${PAGE}#diff-note-etoiles`);
  const { tentatives: _t, ...r } = revue('2026-12-01T09:00:00.000Z');
  R.enregistrerResultat(cle, r);
  R.enregistrerResultat(cle, { ...r, at: '2026-12-02T09:00:00.000Z' });
  window.removeEventListener(R.REVUES_EVENT, f);
  assert.equal(lireCle()[cle].tentatives, 2);
  assert.equal(lireCle()[cle].at, '2026-12-02T09:00:00.000Z');
  assert.equal(evenements, 2);
});

await test('« Réinitialiser ma progression » efface aussi les revues', () => {
  localStorage.setItem(CLE_REVUES, JSON.stringify({ [`${PAGE}#a`]: revue('2026-12-01T09:00:00.000Z') }));
  P.resetProgress();
  assert.equal(localStorage.getItem(CLE_REVUES), null);
});

await test('tableau de classe : deux fichiers du même étudiant fusionnés, statistiques par revue', () => {
  const a = `${PAGE}#diff-note-etoiles`;
  const lire = (revuesDiff, student) => {
    const b = P.parseBackup(fichier({ revuesDiff, student }));
    return { source: `${student}.json`, path: `${student}.json`, student: b.student, progress: b.progress, revuesDiff: b.revuesDiff };
  };
  const groupes = C.groupByStudent([
    lire({ [a]: revue('2026-12-01T09:00:00.000Z', { trouves: 1, manques: [0, 2] }) }, 'Alice'),
    lire({ [a]: revue('2026-12-03T09:00:00.000Z', { trouves: 3, manques: [] }) }, 'Alice'),
    lire({ [a]: revue('2026-12-02T09:00:00.000Z', { manques: [2], decisionJuste: false }) }, 'Bob'),
    lire({}, 'Chloé'),
  ]);
  assert.equal(groupes.length, 3);
  const alice = groupes.find((g) => g.label === 'Alice');
  assert.equal(alice.revuesDiff[a].trouves, 3);
  const cles = new Set([a]);
  assert.deepEqual(C.studentReviews(alice.revuesDiff, cles), { faites: 1, trouves: 3, total: 3, fausses: 1, decisionsJustes: 1 });
  assert.equal(C.studentReviews(groupes.find((g) => g.label === 'Chloé').revuesDiff, cles).faites, 0);
  const st = C.reviewClassStats(a, groupes);
  assert.equal(st.faitePar, 2);
  assert.equal(st.trouves, 5);
  assert.equal(st.total, 6);
  assert.equal(st.decisionsJustes, 1);
  assert.equal(st.detailPar, 2);
  assert.deepEqual([...st.manques], [[2, 1]]);
});

// ── Partie facultative (« 7. Au-delà du programme ») ──

const partiesFictives = [
  { label: '1', pages: [{ path: '/01-a/x/', title: 'x', quizzes: 2 }, { path: '/01-a/y/', title: 'y', quizzes: 0 }] },
  { label: '7', optional: true, pages: [{ path: '/07-b/z/', title: 'z', quizzes: 1 }] },
];
const rep = (correct, at = '2026-11-01T10:00:00.000Z') => ({ correct, choice: 0, at });

await test('partie facultative : hors des totaux, lue ou non, juste ou fausse', () => {
  const { core, optional } = C.splitPages(partiesFictives);
  assert.deepEqual(core.map((p) => p.path), ['/01-a/x/', '/01-a/y/']);
  const sans = { pages: { '/01-a/x/': '2026-11-01T10:00:00.000Z' }, quizzes: { '/01-a/x/#0': rep(true) }, legacyQuizzes: {} };
  const avec = {
    pages: { ...sans.pages, '/07-b/z/': '2026-11-01T10:00:00.000Z' },
    quizzes: { ...sans.quizzes, '/07-b/z/#0': rep(false) },
    legacyQuizzes: {},
  };
  const { last: _a, ...a } = C.studentStats(sans, core);
  const { last: _b, ...b } = C.studentStats(avec, core);
  assert.deepEqual(a, b);
  assert.deepEqual(a, { read: 1, attempted: 1, correct: 1, toReview: 0 });
  assert.equal(C.studentStats(avec, optional).read, 1);
  assert.equal(C.studentStats(avec, optional).toReview, 1);
  // aucune partie facultative : rien ne change
  assert.deepEqual(C.splitPages(partiesFictives.slice(0, 1)).optional, []);
});

await test('partie facultative : libellé, et révision espacée calée sur le vrai semestre', () => {
  assert.deepEqual([0, 3, 7].map(P.semesterLabel), ['Prologue', 'S3', 'Facultatif']);
  const now = new Date('2026-12-20T10:00:00Z');
  const cat = [
    ...Array.from({ length: 12 }, (_, i) => ({ id: `/02-a/p${i}/#0`, path: `/02-a/p${i}/`, semester: 2 })),
    { id: '/01-a/x/#0', path: '/01-a/x/', semester: 1 },
    { id: '/01-a/y/#0', path: '/01-a/y/', semester: 1 },
    { id: '/07-b/z/#0', path: '/07-b/z/', semester: 7 },
  ];
  // les quiz du S2, ratés les premiers, passeraient avant ; les deux du S1 doivent garder leur place
  const quizzes = Object.fromEntries(
    cat.map((c) => [c.id, c.semester === 2 ? rep(false, '2026-10-01T10:00:00.000Z') : { ...rep(true, '2026-11-20T10:00:00.000Z'), box: 1 }]),
  );
  const choix = P.selectReview(quizzes, cat, now);
  assert.ok(choix.includes('/01-a/x/#0') && choix.includes('/01-a/y/#0'), choix.join(' '));
  // seulement des quiz facultatifs : proposés à la révision, sans erreur
  assert.deepEqual(P.selectReview({ '/07-b/z/#0': rep(false) }, cat, now), ['/07-b/z/#0']);
});

// ── Test de positionnement ──

const DOCS = path.join(racine, 'src/content/docs');
const cheminDe = (f) => `/${path.relative(DOCS, f).split(path.sep).join('/').replace(/\.mdx$/, '').replace(/(^|\/)index$/, '')}/`.replace('//', '/');
const fichiers = new Map(globSync(`${DOCS}/0*/**/*.mdx`).map((f) => [cheminDe(f), f]));
const quizDe = async (source) => {
  const modules = {};
  for (const [nom, f] of Object.entries(modulesCode(source))) modules[nom] = await import(pathToFileURL(path.join(racine, 'src', `${f}.ts`)).href);
  return lireQuiz(source, modules).map((q) => ({ ...q, ancre: P.quizAnchor({ id: q.id, index: q.index }) }));
};
const lirePage = async (chemin) => {
  const f = fichiers.get(chemin);
  if (!f) return undefined;
  const source = readFileSync(f, 'utf8');
  return { titre: /^title: *["']?(.*?)["']?$/m.exec(source)[1], source, quiz: () => quizDe(source) };
};
let tests = [];

if (EDITION === 'courante') {
  await test('lecture des quiz dans les pages : tous ceux des parties, mêmes rangs, mêmes questions', async () => {
    let n = 0;
    for (const [chemin, f] of fichiers) {
      if (chemin.startsWith('/07-')) continue; // la partie facultative ne sert pas au test
      const source = readFileSync(f, 'utf8');
      const quiz = await quizDe(source).catch((e) => assert.fail(`${chemin} ${e.message}`));
      assert.equal(quiz.length, countQuizzes(source), chemin);
      extractQuizzes(source).forEach((q, i) => {
        assert.equal(quiz[i].question, q.question, `${chemin}#${i}`);
        assert.equal(quiz[i].id, q.id);
      });
      n += quiz.length;
    }
    assert.ok(n > 300, `${n} quiz lus`);
  });
}

await test('table du test : contrôlée comme au build, un test par semestre de S2 à S6', async () => {
  tests = await construireTests(TESTS, lirePage);
  assert.deepEqual(tests.map((t) => t.entree), [2, 3, 4, 5, 6]);
  for (const t of tests) {
    assert.ok(t.questions.length >= 10 && t.questions.length <= 15);
    for (const q of t.questions) {
      assert.ok(q.utilise.titre && q.rattrapage.titre && /^\d\.\d+\.\d+$/.test(q.rattrapage.numero), q.id);
      // question posée seule : elle ne doit pas renvoyer à la page de son chapitre
      assert.doesNotMatch(`${q.code}\n${q.question}`, /ci-dessus|plus (haut|bas)|playground|ce chapitre|du chapitre/, q.id);
    }
  }
});

await test('table du test : les erreurs font échouer la construction, toutes listées', async () => {
  const table = structuredClone(TESTS.slice(0, 1));
  const [a, b, c, d] = table[0].lignes;
  a.quiz = `${a.quiz}9`;
  b.reponse = 'autre chose';
  c.utilise.page = '/02-integration-maitrisee/page-disparue/';
  d.quiz = '/03-front-moderne/01-penser-en-composants/01-decomposer/#1';
  await assert.rejects(construireTests(table, lirePage), (e) => {
    for (const m of [/quiz inconnu/, /autre chose/, /page inconnue/, /semestre antérieur/]) assert.match(e.message, m);
    return true;
  });
  table[0].lignes.length = 3;
  await assert.rejects(construireTests(table, lirePage), /3 questions/);
});

const toutJuste = (t) => Object.fromEntries(t.questions.map((q) => [q.id, q.options.findIndex((o) => o.correct)]));

await test('bilan : acquis, faux et « je ne sais pas » ; parcours groupé et dans l’ordre du livre', () => {
  const t = tests[3]; // S5 : deux notions dans le chapitre 4.3.2
  assert.deepEqual(O.faireBilan(t, toutJuste(t)).parcours, []);
  const [q1, ...autres] = t.questions;
  const nsp = Object.fromEntries(t.questions.map((q) => [q.id, O.NSP]));
  const tout = O.faireBilan(t, nsp);
  assert.equal(tout.acquis.length, 0);
  assert.equal(tout.parcours.length, new Set(t.questions.map((q) => q.rattrapage.page)).size);
  assert.equal(tout.parcours.find((e) => e.chapitre.numero === '4.3.2').questions.length, 2);
  const nums = tout.parcours.map((e) => e.chapitre.numero.split('.').map(Number));
  assert.deepEqual(nums, [...nums].sort((x, y) => x[0] - y[0] || x[1] - y[1] || x[2] - y[2]));
  const fausse = q1.options.findIndex((o) => !o.correct);
  assert.equal(O.statut(q1, fausse), 'faux');
  assert.equal(O.statut(q1, O.NSP), 'nsp');
  const un = O.faireBilan(t, { ...toutJuste(t), [q1.id]: fausse });
  assert.deepEqual(un.parcours.map((e) => e.questions.map((q) => q.id)), [[q1.id]]);
  assert.equal(un.acquis.length, autres.length);
});

await test('réponse manquante ou hors des options : la question reste à faire', () => {
  const t = tests[0];
  const r = toutJuste(t);
  assert.equal(O.premiereSansReponse(t, r), -1);
  assert.equal(O.premiereSansReponse(t, { ...r, [t.questions[4].id]: 12 }), 4);
  delete r[t.questions[2].id];
  assert.equal(O.premiereSansReponse(t, r), 2);
});

await test('parcours en texte : adresses complètes, notions, ni note ni pourcentage', () => {
  const t = tests[1];
  const r = { ...toutJuste(t), [t.questions[0].id]: O.NSP };
  const texte = O.parcoursEnTexte(t, r, (c) => `https://exemple.test${c}`, new Date('2027-01-11T10:00:00'));
  assert.match(texte, /1\. 2\.1\.1 CSS Grid/);
  assert.match(texte, /https:\/\/exemple\.test\/02-integration-maitrisee\/01-css-avance\/01-grid\//);
  assert.match(texte, /11\/01\/2027/);
  assert.doesNotMatch(texte, /%|\d+ ?\/ ?1[0-5]\b(?!\/)/);
});

await test('durées : lues dans le plan de séances, séances partagées ignorées', () => {
  assert.deepEqual(['1 h 30', '2 h', '4 × 3 h', '1 h + 2 h', '45 min', 'un jour'].map(O.minutesDe), [90, 120, 720, 180, 45, null]);
  assert.deepEqual([90, 120, 65, 45].map(O.dureeFr), ['1 h 30', '2 h', '1 h 05', '45 min']);
  const m = O.seancesParChapitre('| SV1 | TD | 1 h 30 | Un \\| serveur | 2.6.1 |\n| SV2 | TP | 2 h | … | 2.6.1 |\n| I5 | TP | 1 h | … | 2.1.2 + 2.1.5 |');
  assert.deepEqual([...m], [['2.6.1', { minutes: 210, codes: ['SV1', 'SV2'] }]]);
  assert.deepEqual(tests[0].questions.find((q) => q.rattrapage.numero === '1.3.3').rattrapage.seances.codes, ['IN10']);
});

const CLE_POSI = `web-a-z:${PREFIXE}positionnement:v1`;

await test('stockage du test : clé à part, contenu malformé écarté, un semestre n’en efface pas un autre', () => {
  assert.equal(O.CLE_POSITIONNEMENT, CLE_POSI);
  O.ecrireEtat(3, { reponses: { a: 1 } });
  O.ecrireEtat(4, { reponses: { b: O.NSP }, bilanLe: '2027-01-11T10:00:00.000Z' });
  assert.deepEqual(O.lireEtats(), { 3: { reponses: { a: 1 } }, 4: { reponses: { b: 'nsp' }, bilanLe: '2027-01-11T10:00:00.000Z' } });
  O.ecrireEtat(4, null);
  assert.deepEqual(Object.keys(O.lireEtats()), ['3']);
  O.ecrireEtat(3, null);
  assert.equal(localStorage.getItem(CLE_POSI), null);
  assert.deepEqual(O.nettoyerEtats({ 3: { reponses: { a: 1, b: 'x', c: -1, d: 1.5 }, bilanLe: 'hier' }, 9: { reponses: {} }, 4: null, 5: { reponses: [] } }), { 3: { reponses: { a: 1 } } });
  for (const v of ['oups', '[]', 'null', '{"3":5}']) {
    localStorage.setItem(CLE_POSI, v);
    assert.deepEqual(O.lireEtats(), {});
  }
});

await test('le test ne touche ni à la progression, ni au fichier de sauvegarde, dans les deux sens', () => {
  localStorage.setItem(CLE_PROGRES, JSON.stringify({ version: 2, pages: { [PAGE]: '2026-12-01T00:00:00.000Z' }, quizzes: {} }));
  const progresAvant = localStorage.getItem(CLE_PROGRES);
  const exportAvant = P.exportProgress(new Date('2026-12-20T12:00:00Z'), '');
  O.ecrireEtat(3, { reponses: toutJuste(tests[1]), bilanLe: '2027-01-11T10:00:00.000Z' });
  const etat = localStorage.getItem(CLE_POSI);
  assert.equal(localStorage.getItem(CLE_PROGRES), progresAvant);
  assert.equal(P.exportProgress(new Date('2026-12-20T12:00:00Z'), ''), exportAvant);
  P.importProgress(fichier({}));
  P.importProgress(fichier({}), 'remplacer');
  assert.equal(localStorage.getItem(CLE_POSI), etat);
});

await test('« Réinitialiser ma progression » efface aussi le test de positionnement', () => {
  O.ecrireEtat(3, { reponses: { a: 1 } });
  P.resetProgress();
  assert.equal(localStorage.getItem(CLE_POSI), null);
});

console.log(`\n${total - echecs} / ${total} tests réussis (${EDITION}).`);

// Seconde passe : préfixe de stockage de l'édition PN 2022.
if (EDITION === 'courante' && !echecs) {
  const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], {
    env: { ...process.env, EDITION: 'archive-2022-2026' },
    stdio: 'inherit',
  });
  if (r.status !== 0) echecs++;
}
process.exit(echecs ? 1 : 0);
