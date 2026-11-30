// Exécute chaque playground du site compilé dans Chromium et signale les erreurs
// remontées par sa console (exceptions, promesses rejetées, erreurs de syntaxe,
// console.error, console.assert en échec).
//
// Usage : npm run build && npm run check:playgrounds [-- filtre-de-chemin]
// Les erreurs voulues par la pédagogie (assertion d'exercice qui échoue au départ,
// démonstration d'une erreur…) sont listées dans scripts/playground-erreurs-attendues.json :
//   { "chemin/de/la/page/ | Titre du playground": ["extrait du message attendu", …] }
// Variable PW_CHROMIUM : chemin d'un Chromium déjà installé (facultatif).
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright';

const dist = path.resolve(process.env.DIST ?? 'dist');
const filtre = process.argv[2] ?? '';
const attendues = JSON.parse(fs.readFileSync('scripts/playground-erreurs-attendues.json', 'utf8'));
const SOURCE = 'web-a-z-playground';

const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.webp': 'image/webp' };
const serveur = http.createServer((req, res) => {
  let p = path.join(dist, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html');
  if (!p.startsWith(dist) || !fs.existsSync(p)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': types[path.extname(p)] ?? 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});
await new Promise((ok) => serveur.listen(0, ok));
const base = `http://localhost:${serveur.address().port}`;

const pages = fs.readdirSync(dist, { recursive: true })
  .filter((f) => f.endsWith('index.html'))
  .filter((f) => fs.readFileSync(path.join(dist, f), 'utf8').includes('CodePlayground'))
  .map((f) => f.replace(/index\.html$/, '').split(path.sep).join('/'))
  .filter((f) => f.includes(filtre))
  .sort();

const navigateur = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
let total = 0;
const problemes = [];
const nonVues = new Set(Object.keys(attendues));

for (const page of pages) {
  // 1600 px : les playgrounds débordent de la colonne de texte (au-delà de 72rem)
  const onglet = await navigateur.newPage({ viewport: { width: 1600, height: 900 } });
  await onglet.addInitScript((source) => {
    window.__pgErreurs = [];
    addEventListener('message', (e) => {
      if (e.data?.source !== source || e.data.level !== 'error') return;
      const iframe = [...document.querySelectorAll('iframe')].find((f) => f.contentWindow === e.source);
      const titre = (iframe?.title ?? '?').replace(/^Aperçu : /, '');
      window.__pgErreurs.push({ titre, message: e.data.args.join(' ') });
    });
  }, SOURCE);
  await onglet.goto(`${base}/${page}`, { waitUntil: 'load' });
  const attendus = await onglet.locator('astro-island[component-url*="CodePlayground"]').count();
  total += attendus;
  try {
    await onglet.waitForFunction((n) => document.querySelectorAll('iframe[title^="Aperçu"]').length >= n, attendus, { timeout: 20000 });
  } catch {
    problemes.push(`${page} : ${attendus} playground(s) attendu(s), aperçus non construits à temps`);
  }
  // Mise en page : un playground ne doit jamais dépasser d'un conteneur qui coupe son
  // contenu (overflow ≠ visible), sinon il est rogné (ex. dans un encadré d'exercice).
  const rognes = await onglet.evaluate(() =>
    [...document.querySelectorAll('.playground-wrapper')].flatMap((el) => {
      const r = el.getBoundingClientRect();
      for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
        if (getComputedStyle(a).overflowX === 'visible') continue;
        const c = a.getBoundingClientRect();
        if (r.left < c.left - 1 || r.right > c.right + 1) {
          return [`${el.querySelector('.playground-header span')?.textContent?.trim() ?? '?'} (rogné par .${[...a.classList].join('.')})`];
        }
      }
      return [];
    }),
  );
  for (const r of rognes) problemes.push(`${page} | ${r}`);
  // Les iframes sont en loading="lazy" : les faire défiler une à une.
  for (const iframe of await onglet.locator('iframe[title^="Aperçu"]').all()) {
    await iframe.scrollIntoViewIfNeeded();
    await onglet.waitForTimeout(400);
  }
  await onglet.waitForTimeout(3000); // React depuis esm.sh, minuteurs des démonstrations
  for (const { titre, message } of await onglet.evaluate(() => window.__pgErreurs)) {
    const cle = `${page} | ${titre}`;
    nonVues.delete(cle);
    if ((attendues[cle] ?? []).some((extrait) => message.includes(extrait))) continue;
    problemes.push(`${cle}\n    ${message}`);
  }
  await onglet.close();
}

await navigateur.close();
serveur.close();

for (const cle of nonVues) {
  if (!filtre || cle.includes(filtre)) problemes.push(`${cle}\n    erreur attendue mais absente : retirer l'entrée de playground-erreurs-attendues.json ?`);
}
if (problemes.length) {
  console.error(problemes.map((p) => `✗ ${p}`).join('\n'));
  console.error(`\n${problemes.length} problème(s) sur ${total} playground(s).`);
  process.exit(1);
}
console.log(`✓ ${total} playground(s) sur ${pages.length} page(s), aucune erreur inattendue.`);
