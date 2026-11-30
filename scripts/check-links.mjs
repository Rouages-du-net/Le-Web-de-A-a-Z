// Vérifie que chaque lien interne (href="/...") du site compilé pointe vers un fichier existant.
// Usage : npm run build && npm run check:links
import fs from 'node:fs';
import path from 'node:path';

const dist = path.resolve(process.env.DIST ?? 'dist');
const htmlFiles = fs.globSync('**/*.html', { cwd: dist });
const broken = new Map();

const exists = (p) =>
  fs.existsSync(p) && fs.statSync(p).isFile() ||
  fs.existsSync(path.join(p, 'index.html')) ||
  fs.existsSync(`${p}.html`);

for (const file of htmlFiles) {
  // Le code affiché (<pre>, <code>) n'est pas un lien : seul « < » y est échappé.
  const html = fs
    .readFileSync(path.join(dist, file), 'utf8')
    .replace(/<(pre|code)\b[\s\S]*?<\/\1>/g, '');
  for (const [, href] of html.matchAll(/href="(\/[^"#?]*)/g)) {
    const target = path.join(dist, decodeURIComponent(href));
    if (!exists(target)) {
      if (!broken.has(href)) broken.set(href, new Set());
      broken.get(href).add(file);
    }
  }
}

if (broken.size) {
  for (const [href, files] of broken) {
    console.error(`✗ ${href}  (${files.size} page(s), ex. ${[...files][0]})`);
  }
  console.error(`\n${broken.size} lien(s) interne(s) cassé(s).`);
  process.exit(1);
}
console.log(`✓ ${htmlFiles.length} pages, aucun lien interne cassé.`);
