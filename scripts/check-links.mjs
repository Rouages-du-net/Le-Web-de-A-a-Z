// Vérifie que chaque lien interne (href="/...") du site compilé pointe vers un fichier existant.
// Usage : npm run build && npm run check:links
// Build sous un sous-chemin (édition PN 2022) : SITE_BASE=/2022-2026 DIST=dist-2022-2026 npm run check:links
// (voir scripts/lib-serveur.mjs). Chaque lien interne doit alors commencer par ce sous-chemin :
// un lien « /… » sans préfixe sortirait de l'édition et est signalé. Seuls les liens marqués
// data-hors-edition (bandeau d'édition, src/components/overrides/Banner.astro) mènent
// volontairement à l'autre édition, qui n'est pas dans ce build : ils ne sont pas vérifiés.
import fs from 'node:fs';
import path from 'node:path';
import { DIST as dist, PREFIXE, cheminDansDist } from './lib-serveur.mjs';

const htmlFiles = fs.globSync('**/*.html', { cwd: dist });
const broken = new Map();
const horsEdition = new Map();

const exists = (p) =>
  fs.existsSync(p) && fs.statSync(p).isFile() ||
  fs.existsSync(path.join(p, 'index.html')) ||
  fs.existsSync(`${p}.html`);

const noter = (table, href, file) => {
  if (!table.has(href)) table.set(href, new Set());
  table.get(href).add(file);
};

for (const file of htmlFiles) {
  // Le code affiché (<pre>, <code>) n'est pas un lien : seul « < » y est échappé.
  const html = fs
    .readFileSync(path.join(dist, file), 'utf8')
    .replace(/<(pre|code)\b[\s\S]*?<\/\1>/g, '')
    // liens volontaires vers l'autre édition (bandeau)
    .replace(/<a\b[^>]*\bdata-hors-edition\b[^>]*>/g, '');
  for (const [, href] of html.matchAll(/href="(\/[^"#?]*)/g)) {
    if (href.startsWith('//')) continue; // adresse externe sans protocole
    const chemin = cheminDansDist(href);
    if (chemin === null) {
      noter(horsEdition, href, file);
      continue;
    }
    const target = path.join(dist, decodeURIComponent(chemin));
    if (!exists(target)) noter(broken, href, file);
  }
}

for (const [href, files] of horsEdition) {
  console.error(`✗ ${href}  hors de ${PREFIXE}/ (${files.size} page(s), ex. ${[...files][0]})`);
}
for (const [href, files] of broken) {
  console.error(`✗ ${href}  (${files.size} page(s), ex. ${[...files][0]})`);
}
if (broken.size || horsEdition.size) {
  if (horsEdition.size) console.error(`\n${horsEdition.size} lien(s) sans le sous-chemin ${PREFIXE}/ (préfixe oublié : withBase() ?).`);
  if (broken.size) console.error(`\n${broken.size} lien(s) interne(s) cassé(s).`);
  process.exit(1);
}
console.log(`✓ ${htmlFiles.length} pages${PREFIXE ? ` (sous ${PREFIXE}/)` : ''}, aucun lien interne cassé.`);
