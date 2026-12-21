// Tests de la sauvegarde de progression (npm run test:progression) : fichier `web-a-z-progression`,
// en particulier le champ `revuesDiff` (résultats des revues de diff, src/lib/resultats-revues.ts).
// Node seul, sans navigateur : localStorage et window sont simulés ; les modules TypeScript du site
// sont chargés tels quels (types effacés par Node), l'alias « @/ » est résolu vers src/.
//
//   npm run test:progression
//
// Couvre : aller-retour export → import ; fichier ancien sans le champ ; fusion (le plus récent
// gagne) et remplacement ; champ malformé ; pages déplacées ; préfixe de l'édition PN 2022 (le
// script se relance avec EDITION=archive-2022-2026) ; regroupement du tableau de classe.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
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
const { CHEMINS_DEPLACES } = await import(pathToFileURL(path.join(racine, 'src/data/chemins-deplaces.ts')).href);

const PREFIXE = EDITION === 'courante' ? '' : `${EDITION.replace(/^archive-/, '')}:`;
const CLE_REVUES = `web-a-z:${PREFIXE}revues-diff:v1`;
const CLE_PROGRES = `web-a-z:${PREFIXE}progress:v2`;

let echecs = 0;
let total = 0;
function test(nom, f) {
  total++;
  localStorage.clear();
  try {
    f();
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

test('la clé de stockage suit le préfixe de l’édition', () => {
  assert.equal(R.CLE_REVUES, CLE_REVUES);
});

test('aller-retour : export puis import (remplacement) dans un navigateur vide', () => {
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

test('aller-retour : export puis import (fusion) dans un navigateur vide', () => {
  const revues = { [`${PAGE}#diff-note-etoiles`]: revue('2026-12-10T09:00:00.000Z') };
  localStorage.setItem(CLE_REVUES, JSON.stringify(revues));
  localStorage.setItem(CLE_PROGRES, JSON.stringify({ version: 2, pages: { [PAGE]: '2026-12-01T00:00:00.000Z' }, quizzes: {} }));
  const texte = P.exportProgress();
  localStorage.clear();
  P.importProgress(texte);
  assert.deepEqual(lireCle(), revues);
});

test('sans revue faite, le fichier n’a pas de champ revuesDiff', () => {
  localStorage.setItem(CLE_PROGRES, JSON.stringify({ version: 2, pages: { [PAGE]: '2026-12-01T00:00:00.000Z' }, quizzes: {} }));
  assert.equal('revuesDiff' in JSON.parse(P.exportProgress()), false);
});

test('fichier ancien sans le champ : lu sans erreur, fusion garde les revues du navigateur', () => {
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

test('fichier ancien sans le champ : le remplacement efface les revues du navigateur', () => {
  localStorage.setItem(CLE_REVUES, JSON.stringify({ [`${PAGE}#diff-note-etoiles`]: revue('2026-12-10T09:00:00.000Z') }));
  P.importProgress(fichier({}), 'remplacer');
  assert.equal(localStorage.getItem(CLE_REVUES), null);
});

test('contenu brut du stockage (sans format) : accepté, sans revues', () => {
  const brut = JSON.stringify({ version: 2, pages: { [PAGE]: '2026-11-01T10:00:00.000Z' }, quizzes: {}, revuesDiff: { x: 1 } });
  assert.deepEqual(P.parseBackup(brut).revuesDiff, {});
});

test('fusion : par revue, le résultat le plus récent est gardé, tentatives = le plus grand compte', () => {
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

test('remplacement : les revues du fichier remplacent celles du navigateur', () => {
  localStorage.setItem(CLE_REVUES, JSON.stringify({ [`${PAGE}#diff-note-etoiles`]: revue('2026-12-15T09:00:00.000Z') }));
  P.importProgress(fichier({ revuesDiff: { [`${AUTRE}#diff-menu-echap`]: revue('2026-12-01T09:00:00.000Z') } }), 'remplacer');
  assert.deepEqual(Object.keys(lireCle()), [`${AUTRE}#diff-menu-echap`]);
});

test('champ malformé (chaîne, tableau, null) : ignoré, le reste du fichier est restauré', () => {
  for (const v of ['oups', [revue('2026-12-01T09:00:00.000Z')], null, 42]) {
    localStorage.clear();
    const parsed = P.parseBackup(fichier({ revuesDiff: v }));
    assert.deepEqual(parsed.revuesDiff, {});
    assert.ok(parsed.progress.pages[PAGE]);
    P.importProgress(fichier({ revuesDiff: v }));
    assert.equal(localStorage.getItem(CLE_REVUES), null);
  }
});

test('entrées malformées : retirées une à une, champs inconnus retirés, types vérifiés', () => {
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

test('champs facultatifs : tentatives par défaut à 1, manques incohérents retirés', () => {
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

test('nombre d’entrées plafonné à REVUES_MAX', () => {
  const beaucoup = Object.fromEntries(Array.from({ length: R.REVUES_MAX + 50 }, (_, i) => [`${PAGE}#r${i}`, revue('2026-12-01T09:00:00.000Z')]));
  assert.equal(Object.keys(P.parseBackup(fichier({ revuesDiff: beaucoup })).revuesDiff).length, R.REVUES_MAX);
});

test('fichier avec seulement des revues : accepté ; avec seulement des revues invalides : refusé', () => {
  const seul = (revuesDiff) =>
    JSON.stringify({ format: 'web-a-z-progression', version: 2, progress: { version: 2, pages: {}, quizzes: {} }, revuesDiff });
  assert.equal(Object.keys(P.parseBackup(seul({ [`${PAGE}#a`]: revue('2026-12-01T09:00:00.000Z') })).revuesDiff).length, 1);
  assert.throws(() => P.parseBackup(seul({ [`${PAGE}#a`]: { at: 'x' } })), /aucune progression/);
});

const [ancien, nouveau] = Object.entries(CHEMINS_DEPLACES).find(([, v]) => v.includes('06-securite-web')) ?? Object.entries(CHEMINS_DEPLACES)[0];

test('pages déplacées : une revue enregistrée sous un ancien chemin passe sous le nouveau (fichier)', () => {
  const { revuesDiff } = P.parseBackup(fichier({ revuesDiff: { [`${ancien}#diff-avis-recherche`]: revue('2026-12-01T09:00:00.000Z') } }));
  assert.deepEqual(Object.keys(revuesDiff), [`${nouveau}#diff-avis-recherche`]);
});

test('pages déplacées : stockage migré à la lecture, doublon fusionné (le plus récent)', () => {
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

test('enregistrerResultat : compteur de tentatives, événement émis', () => {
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

test('« Réinitialiser ma progression » efface aussi les revues', () => {
  localStorage.setItem(CLE_REVUES, JSON.stringify({ [`${PAGE}#a`]: revue('2026-12-01T09:00:00.000Z') }));
  P.resetProgress();
  assert.equal(localStorage.getItem(CLE_REVUES), null);
});

test('tableau de classe : deux fichiers du même étudiant fusionnés, statistiques par revue', () => {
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
