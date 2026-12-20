// Contrôle des codes d'apprentissages critiques (AC) cités par le livre.
//
// Le PN 2027 garde des codes du PN 2022 avec un autre sens (AC14.01, AC24.02 à AC24.05, AC34.04,
// AC34.05…). Ce script liste, fichier par fichier, les codes cités en texte brut, hors du composant
// <AC code="…" />, et dit pour chacun ce qu'il devient (src/data/correspondance-pn.ts) :
//   inchangé    même code, même AC dans les deux PN
//   sens changé le code existe dans les deux PN, mais ne désigne pas le même AC
//   disparu     code du PN 2022 sans équivalent sous ce numéro en 2027
//   nouveau     code créé en 2027
//   inconnu     code qui n'existe dans aucun des deux PN (coquille ?)
// Il vérifie aussi que chaque <AC code="…" /> existe dans le PN 2027 (le build le vérifie aussi).
//
// Codes du PN 2022 cités à dessein (annexes de correspondance, historique) : <AC code="…" pn="2022" />
// (ou `court`). Le code est vérifié dans les AC 2022 de src/data/correspondance-pn.ts et n'est pas
// compté comme une citation en texte brut.
//
// Usage :
//   npm run check:ac                    rapport, code de sortie 0
//   npm run check:ac -- --strict        code de sortie 1 s'il reste une citation en texte brut
//   npm run check:ac -- src/content/docs/01-fondations   limite le rapport à des chemins
//   npm run check:ac -- --lignes        ajoute les numéros de ligne
// Dans la CI depuis le lot 6 du passage au PN 2027 (étape « AC cités par <AC> », --strict).

import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { acPn2027 } = await import(pathToFileURL(path.join(racine, 'src/data/pn-2027.ts')).href);
const { statutCode, correspondanceAc2022, ac2022 } = await import(
  pathToFileURL(path.join(racine, 'src/data/correspondance-pn.ts')).href
);

const args = process.argv.slice(2);
const strict = args.includes('--strict');
const lignes = args.includes('--lignes');
const filtres = args.filter((a) => !a.startsWith('--')).map((a) => path.resolve(a));

const DOSSIERS = [
  { dir: 'src/content/docs', ext: ['.mdx', '.md'] },
  { dir: 'src/code', ext: ['.ts', '.tsx', '.js', '.mjs'] },
];

async function* fichiers(dir, ext) {
  let entrees;
  try {
    entrees = await readdir(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const e of entrees) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* fichiers(p, ext);
    else if (ext.includes(path.extname(e.name))) yield p;
  }
}

const RE_COMPOSANT = /<AC\b[^>]*?\/>/g;
const RE_CODE_COMPOSANT = /\bcode=["']([^"']+)["']/;
const RE_PN_COMPOSANT = /\bpn=["'](\d{4})["']/;
const RE_AC = /\bAC\d{2}\.\d{2}\b/g;

const LIBELLES = {
  inchange: 'inchangé',
  'sens-change': 'sens changé',
  disparu: 'disparu',
  nouveau: 'nouveau',
  inconnu: 'inconnu',
};

/** Ce que devient un code, en quelques mots, pour le rapport. */
function devenir(code, statut) {
  if (statut === 'inchange' || statut === 'nouveau' || statut === 'inconnu') return '';
  const c = correspondanceAc2022(code);
  const vers = c?.vers?.length ? ` → ${c.vers.join(', ')}` : '';
  const sens2022 = ac2022(code)?.intitule;
  const sens2027 = acPn2027(code)?.intitule;
  const morceaux = [];
  if (sens2022) morceaux.push(`2022 : « ${sens2022} »`);
  if (statut === 'sens-change' && sens2027) morceaux.push(`2027 : « ${sens2027} »`);
  return `${vers}${morceaux.length ? ` (${morceaux.join(' ; ')})` : ''}`;
}

const parFichier = [];
const erreursComposant = [];
let composants = 0;

for (const { dir, ext } of DOSSIERS) {
  for await (const f of fichiers(path.join(racine, dir), ext)) {
    if (filtres.length && !filtres.some((x) => f === x || f.startsWith(x + path.sep))) continue;
    const texte = await readFile(f, 'utf8');
    const rel = path.relative(racine, f);
    // composants <AC … /> : codes vérifiés, puis retirés du texte (en gardant les retours à la ligne)
    const sansComposants = texte.replace(RE_COMPOSANT, (m) => {
      composants++;
      const code = m.match(RE_CODE_COMPOSANT)?.[1];
      const pn = m.match(RE_PN_COMPOSANT)?.[1] ?? '2027';
      const connu = pn === '2022' ? ac2022(code ?? '') : pn === '2027' ? acPn2027(code ?? '') : undefined;
      if (!code || !connu) erreursComposant.push(`${rel} : ${m}`);
      return m.replace(/[^\n]/g, ' ');
    });
    const codes = new Map();
    sansComposants.split('\n').forEach((ligne, i) => {
      for (const m of ligne.matchAll(RE_AC)) {
        const e = codes.get(m[0]) ?? { n: 0, lignes: [] };
        e.n++;
        e.lignes.push(i + 1);
        codes.set(m[0], e);
      }
    });
    if (codes.size) parFichier.push({ rel, codes });
  }
}

parFichier.sort((a, b) => a.rel.localeCompare(b.rel));
const totaux = { inchange: 0, 'sens-change': 0, disparu: 0, nouveau: 0, inconnu: 0 };
let total = 0;
for (const { rel, codes } of parFichier) {
  const n = [...codes.values()].reduce((s, e) => s + e.n, 0);
  total += n;
  console.log(`\n${rel} (${n} citation${n > 1 ? 's' : ''})`);
  for (const [code, e] of [...codes].sort(([a], [b]) => a.localeCompare(b))) {
    const statut = statutCode(code);
    totaux[statut] += e.n;
    const alerte = statut === 'inchange' ? '  ' : '⚠ ';
    const ou = lignes ? ` [l. ${e.lignes.join(', ')}]` : '';
    console.log(`  ${alerte}${code} ×${e.n} ${LIBELLES[statut]}${devenir(code, statut)}${ou}`);
  }
}

console.log('\n── Bilan ──');
console.log(`${total} citation(s) d'AC en texte brut dans ${parFichier.length} fichier(s) ; ${composants} composant(s) <AC>.`);
for (const [s, n] of Object.entries(totaux)) if (n) console.log(`  ${LIBELLES[s]} : ${n}`);
const aRevoir = totaux['sens-change'] + totaux.disparu + totaux.inconnu;
console.log(
  aRevoir
    ? `${aRevoir} citation(s) à revoir en priorité (⚠) : le code ne désigne plus le même AC en 2027.`
    : 'Aucune citation dont le sens a changé.',
);

if (erreursComposant.length) {
  console.error(`\n${erreursComposant.length} composant(s) <AC> avec un code inconnu du PN indiqué (2027 par défaut) :`);
  for (const e of erreursComposant) console.error(`  ${e}`);
  process.exit(1);
}
if (strict && total) {
  console.error(`\n--strict : ${total} citation(s) en texte brut restent à passer au composant <AC>.`);
  process.exit(1);
}
