// Contrôle des numéros de chapitre cités en texte (« voir 4.3.5 », « [5.6.1 Choisir un modèle](…) »).
//
// La numérotation du livre suit les dossiers et les fichiers : « 4.3.5 » = partie 04-…, dossier 03-…,
// page 05-… (préfixes numériques, sans renumérotation quand une page part : un numéro manquant reste
// un trou). Les numéros valables sont donc ceux des pages de src/content/docs (« X.Y.Z » pour une
// page, « X.Y » pour une section, « 0.N » pour une page du prologue). Ce script relève dans les pages
// (et dans src/code/reactiver.ts) :
//   inexistant   « X.Y.Z » qui ne correspond à aucune page ; si l'ancienne page a été déplacée
//                (src/data/chemins-deplaces.ts), le numéro actuel est proposé ;
//   lien         « [X.Y.Z …](/chemin/) » ou paire chapitre/lien de reactiver.ts dont le numéro ne
//                correspond pas à la page visée ;
//   historique   ancien numéro d'une page déplacée, dans une phrase qui en parle comme tel (« ce
//                chapitre était 5.3.7 ») : listé, mais ne fait pas échouer le contrôle.
// Les blocs de code, le code en ligne, les codes de ressources (R1.10), d'AC, de SAÉ et de PAÉ
// (SAÉ 2.03, PAÉ 6.11) et les numéros de version sont ignorés. Les numéros à deux niveaux
// (« X.Y ») ne sont contrôlés qu'après « section », « groupe », « sections » ou « § ».
//
// Usage :
//   npm run check:numeros                     rapport (code de sortie 1 s'il y a des numéros suspects)
//   npm run check:numeros -- --tsv fichier    écrit aussi la liste (fichier, ligne, numéro, motif, proposition)
//   npm run check:numeros -- chemin…          limite le rapport à des chemins
// Dans la CI (étape rapide, sans build). Une mention historique d'un ancien numéro n'échoue pas ;
// pour un faux positif (numéro de version, de norme…), ajoutez sur la même ligne le commentaire MDX
// {/* check-numeros: ignorer */} : la ligne est ignorée.

import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = path.join(racine, 'src/content/docs');
const { CHEMINS_DEPLACES } = await import(pathToFileURL(path.join(racine, 'src/data/chemins-deplaces.ts')).href);

const args = process.argv.slice(2);
const iTsv = args.indexOf('--tsv');
const sortieTsv = iTsv >= 0 ? args[iTsv + 1] : null;
const filtres = args.filter((a, i) => !a.startsWith('--') && (iTsv < 0 || i !== iTsv + 1)).map((a) => path.resolve(a));

async function* fichiers(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* fichiers(p);
    else if (/\.mdx?$/.test(e.name)) yield p;
  }
}

const num = (s) => String(Number(s));
/** Numéro d'un chemin de page (« /04-…/03-…/05-…/ » → « 4.3.5 », « /00-prologue/06-…/ » → « 0.6 »). */
function numeroDe(chemin) {
  const segs = chemin.replace(/^\/|\/$/g, '').split('/');
  const m = segs.map((s) => /^(\d\d)-/.exec(s)?.[1]);
  if (!m[0] || m.some((x) => x === undefined)) return null;
  if (segs.length === 2 && m[0] === '00') return `0.${num(m[1])}`;
  if (segs.length === 3) return m.map(num).join('.');
  return null;
}

// Numéros valables
const pages = new Map(); // numéro → chemin
const sections = new Set();
for await (const f of fichiers(DOCS)) {
  const rel = path.relative(DOCS, f).replace(/\\/g, '/');
  const chemin = `/${rel.replace(/\.mdx?$/, '')}/`;
  const n = numeroDe(chemin);
  if (n) pages.set(n, chemin);
  const segs = rel.split('/');
  if (segs.length === 3 && /^0[1-6]-/.test(segs[0]) && /^\d\d-/.test(segs[1]))
    sections.add(`${num(segs[0].slice(0, 2))}.${num(segs[1].slice(0, 2))}`);
}

/** Ancien numéro → numéro actuel, d'après les pages déplacées (chaînes suivies). */
const deplaces = new Map();
for (const ancien of Object.keys(CHEMINS_DEPLACES)) {
  let cible = CHEMINS_DEPLACES[ancien];
  for (let i = 0; i < 10 && CHEMINS_DEPLACES[cible]; i++) cible = CHEMINS_DEPLACES[cible];
  const a = numeroDe(ancien);
  const b = numeroDe(cible);
  if (a && b && a !== b) deplaces.set(a, b);
}

// « 4.3.5 » non précédé d'un caractère de mot, d'un point, d'une barre, de « v » ou de « @ »
const RE_NUM3 = /(?<![\w.\/@-])([0-6])\.(\d{1,2})\.(\d{1,2})(?![\d.]\d|[\w])/g;
const RE_NUM_PROLOGUE = /(?<![\w.\/@-])0\.(\d)(?![\d.]\d|[\w%])/g;
const RE_NUM2 = /\b(?:[Ss]ections?|[Gg]roupes?|§)\s+((?:[1-6]\.\d(?:\s*(?:,|et|à|ou)\s*)?)+)/g;
const RE_EXCLU_AVANT = /(?:R|AC|SAÉ|SAE|PAÉ|PAE|STAGE|version|v|Node|HTTP\/|ES|Astro|Starlight|WCAG|RGAA|OAuth|TLS|ECMAScript|Python|PHP|Laravel|Symfony|Vue|React|Next|Nuxt|Three\.js|Unicode|Tailwind|ratio|de)\s*$/i;

const resultats = [];
function signaler(rel, ligne, numero, motif, proposition = '', extrait = '') {
  resultats.push({ rel, ligne, numero, motif, proposition, extrait: extrait.trim().slice(0, 160) });
}
// Numéros qui ne peuvent pas être des chapitres, ou qui sont manifestement autre chose : critères
// WCAG (« 2.4.7 ») dans une page qui parle des WCAG, numéros de version (« 2.0.0 », « Vitest 4.1.12 »).
const RE_WCAG = /^[1-4]\.[1-5]\.\d+$/;
const RE_VERSION = /version|semver|\bnpm\b|\^\d|~\d|@\d|MAJOR|MINOR|PATCH|rejoué|journal|changelog|release|\b\d+\.\d+\.0\b/i;
// Mention historique d'un ancien numéro (« ce chapitre était 5.3.7 », « ancien 4.2.2 », « au PN 2022 »).
const RE_HISTORIQUE = /ancien|était|trous?\b|saute|étaient|PN 2022|ouvraient|est passé|sont devenues|redirigent/i;
let parleWcag = false;
function verifier(rel, i, numero, contexte) {
  if (pages.has(numero)) return;
  const [x, y, z] = numero.split('.').map(Number);
  if (z !== undefined && (y === 0 || y > 9)) return;
  const prop = deplaces.get(numero);
  if (prop && RE_HISTORIQUE.test(contexte)) {
    signaler(rel, i, numero, 'historique', prop, contexte);
    return;
  }
  if (!prop && parleWcag && RE_WCAG.test(numero)) return;
  if (!prop && (RE_VERSION.test(contexte) || (z === 0 && x > 0))) return;
  signaler(rel, i, numero, prop ? 'déplacé' : 'inexistant', prop ?? '', contexte);
}
function analyserLigne(rel, i, ligne) {
  if (ligne.includes('check-numeros: ignorer')) return;
  const texte = ligne.replace(/`[^`]*`/g, (m) => ' '.repeat(m.length));
  for (const m of texte.matchAll(RE_NUM3)) {
    if (RE_EXCLU_AVANT.test(texte.slice(Math.max(0, m.index - 14), m.index))) continue;
    verifier(rel, i, m[0], ligne);
  }
  for (const m of texte.matchAll(RE_NUM_PROLOGUE)) {
    const avant = texte.slice(Math.max(0, m.index - 14), m.index);
    if (!/(?:prologue|chapitre|page|voir|\()\s*$/i.test(avant) && !/\[$/.test(avant)) continue;
    verifier(rel, i, m[0], ligne);
  }
  for (const m of texte.matchAll(RE_NUM2)) {
    for (const s of m[1].match(/[1-6]\.\d/g)) if (!sections.has(s)) signaler(rel, i, s, 'section inexistante', '', ligne);
  }
  // « [4.3.5 Titre](/04-…/03-…/05-…/) » : le numéro correspond-il à la page visée ?
  for (const m of texte.matchAll(/\[\s*\*{0,2}([0-6]\.\d{1,2}(?:\.\d{1,2})?)\b[^\]]*\]\((\/0\d-[^)#\s]*)/g)) {
    let cible = m[2].endsWith('/') ? m[2] : `${m[2]}/`;
    cible = CHEMINS_DEPLACES[cible] ?? cible;
    const attendu = numeroDe(cible) ?? (/^\/0[1-6]-[^/]+\/\d\d-[^/]+\/$/.test(cible) ? cible.replace(/^\/0(\d)-[^/]+\/(\d\d)-.*$/, (_, a, b) => `${a}.${num(b)}`) : null);
    if (attendu && attendu !== m[1]) signaler(rel, i, m[1], 'lien vers une autre page', attendu, ligne);
  }
}

for await (const f of fichiers(DOCS)) {
  if (filtres.length && !filtres.some((x) => f === x || f.startsWith(x + path.sep))) continue;
  const rel = path.relative(racine, f);
  let dansCode = false;
  const contenu = await readFile(f, 'utf8');
  parleWcag = /WCAG|crit[èe]re/.test(contenu);
  contenu.split('\n').forEach((ligne, i) => {
    if (/^\s*(```|~~~)/.test(ligne)) {
      dansCode = !dansCode;
      return;
    }
    if (!dansCode) analyserLigne(rel, i + 1, ligne);
  });
}

// src/code/reactiver.ts : chaque « chapitre » doit avoir le numéro de son « lien »
{
  const f = path.join(racine, 'src/code/reactiver.ts');
  if (!filtres.length || filtres.some((x) => f === x || f.startsWith(x + path.sep))) {
    const { reactiver } = await import(pathToFileURL(f).href);
    const lignes = (await readFile(f, 'utf8')).split('\n');
    const rel = path.relative(racine, f);
    for (const [groupe, rappels] of Object.entries(reactiver)) {
      for (const r of rappels) {
        const n = r.chapitre.trim().split(/\s/)[0];
        const ligne = lignes.findIndex((l) => l.includes(r.chapitre)) + 1;
        const attendu = numeroDe(r.lien);
        if (!attendu || !pages.has(attendu) || pages.get(attendu) !== r.lien)
          signaler(rel, ligne, n, `groupe ${groupe} : lien vers une page inexistante`, r.lien, r.chapitre);
        else if (attendu !== n) signaler(rel, ligne, n, `groupe ${groupe} : lien vers une autre page`, attendu, r.chapitre);
      }
    }
  }
}

resultats.sort((a, b) => a.rel.localeCompare(b.rel) || a.ligne - b.ligne);
for (const r of resultats)
  console.log(`${r.rel}:${r.ligne}  ${r.numero}  ${r.motif}${r.proposition ? ` → ${r.proposition}` : ''}`);
const suspects = resultats.filter((r) => r.motif !== 'historique');
console.log(
  `\n${suspects.length} numéro(s) suspect(s), ${resultats.length - suspects.length} mention(s) historique(s) ` +
    `d'un ancien numéro (à vérifier une fois) ; ${pages.size} pages numérotées, ${sections.size} sections.`,
);
if (sortieTsv) {
  const tsv = ['fichier\tligne\tnumero\tmotif\tproposition\textrait']
    .concat(resultats.map((r) => [r.rel, r.ligne, r.numero, r.motif, r.proposition, r.extrait.replace(/\t/g, ' ')].join('\t')))
    .join('\n');
  await writeFile(sortieTsv, `${tsv}\n`);
  console.log(`Liste écrite dans ${sortieTsv}`);
}
process.exit(suspects.length ? 1 : 0);
