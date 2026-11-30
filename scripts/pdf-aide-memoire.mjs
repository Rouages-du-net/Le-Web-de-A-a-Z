// Génère les aide-mémoire en PDF à partir du site compilé (dist/), avec la feuille
// d'impression de Starlight. À lancer après `npm run build` (le déploiement le fait) :
//   npm run pdf
// Sortie : dist/telechargements/<page>.pdf, liés depuis les pages d'aide-mémoire.
// Variable PW_CHROMIUM : chemin d'un Chromium déjà installé (facultatif).
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright';

const PAGES = [
  { url: 'annexes/cheatsheet-css/', fichier: 'aide-memoire-css.pdf' },
  { url: 'annexes/cheatsheet-js/', fichier: 'aide-memoire-javascript.pdf' },
  { url: 'annexes/cheatsheet-git/', fichier: 'aide-memoire-git.pdf' },
  { url: 'annexes/boite-a-outils/', fichier: 'boite-a-outils.pdf' },
];

const dist = path.resolve('dist');
const sortie = path.join(dist, 'telechargements');
fs.mkdirSync(sortie, { recursive: true });

const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png' };
const serveur = http.createServer((req, res) => {
  let p = path.join(dist, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html');
  if (!p.startsWith(dist) || !fs.existsSync(p)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': types[path.extname(p)] ?? 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});
await new Promise((ok) => serveur.listen(0, ok));
const base = `http://localhost:${serveur.address().port}`;

const navigateur = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
// Thème clair à l'impression, quelle que soit la préférence du système
const contexte = await navigateur.newContext({ colorScheme: 'light' });
await contexte.addInitScript(() => { try { localStorage.setItem('starlight-theme', 'light'); } catch {} });

for (const { url, fichier } of PAGES) {
  const page = await contexte.newPage();
  await page.goto(`${base}/${url}`, { waitUntil: 'networkidle' });
  // Les notes enseignant restent masquées ; on retire le lien de téléchargement lui-même.
  await page.addStyleTag({ content: '.telechargement-pdf { display: none !important; }' });
  await page.emulateMedia({ media: 'print' });
  await page.pdf({
    path: path.join(sortie, fichier),
    format: 'A4',
    printBackground: true,
    margin: { top: '15mm', bottom: '15mm', left: '12mm', right: '12mm' },
    displayHeaderFooter: true,
    headerTemplate: '<span></span>',
    footerTemplate: `<div style="font-size:8px;width:100%;padding:0 12mm;display:flex;justify-content:space-between;color:#555">
      <span>Le Web de A à Z — web-a-z.rouages.net — CC BY-SA 4.0</span>
      <span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>`,
  });
  console.log(`✓ telechargements/${fichier}`);
  await page.close();
}

await navigateur.close();
serveur.close();
