// Génère les aide-mémoire en PDF à partir du site compilé (dist/), avec la feuille
// d'impression de Starlight. À lancer après `npm run build` (le déploiement le fait) :
//   npm run pdf
// Sortie : dist/telechargements/<page>.pdf, liés depuis les pages d'aide-mémoire.
// Variable PW_CHROMIUM : chemin d'un Chromium déjà installé (facultatif).
// Variables DIST et SITE_BASE : build dans un autre dossier, sous un sous-chemin (voir lib-serveur.mjs).
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { DIST as dist, PREFIXE, servir } from './lib-serveur.mjs';

const PAGES = [
  { url: 'annexes/cheatsheet-css/', fichier: 'aide-memoire-css.pdf' },
  { url: 'annexes/cheatsheet-js/', fichier: 'aide-memoire-javascript.pdf' },
  { url: 'annexes/cheatsheet-git/', fichier: 'aide-memoire-git.pdf' },
  // Fiche recto : le script échoue si elle déborde sur une seconde page
  { url: 'annexes/cheatsheet-debogage/', fichier: 'aide-memoire-debogage.pdf', pagesMax: 1 },
  { url: 'annexes/boite-a-outils/', fichier: 'boite-a-outils.pdf' },
];

const sortie = path.join(dist, 'telechargements');
// Pied de page : adresse de l'édition (sous-chemin compris) et, pour l'édition PN 2022, son nom
const nomLivre = process.env.EDITION === 'archive-2022-2026' ? 'Le Web de A à Z, édition PN 2022' : 'Le Web de A à Z';
const adresse = `web-a-z.rouages.net${PREFIXE}`;
fs.mkdirSync(sortie, { recursive: true });

const { url: base, fermer } = await servir();

const navigateur = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
// Thème clair à l'impression, quelle que soit la préférence du système
const contexte = await navigateur.newContext({ colorScheme: 'light' });
await contexte.addInitScript(() => { try { localStorage.setItem('starlight-theme', 'light'); } catch {} });

for (const { url, fichier, pagesMax } of PAGES) {
  const page = await contexte.newPage();
  await page.goto(`${base}/${url}`, { waitUntil: 'networkidle' });
  // Les notes enseignant restent masquées ; on retire le lien de téléchargement lui-même.
  await page.addStyleTag({ content: '.telechargement-pdf { display: none !important; }' });
  await page.emulateMedia({ media: 'print' });
  const pdf = await page.pdf({
    path: path.join(sortie, fichier),
    format: 'A4',
    printBackground: true,
    margin: { top: '15mm', bottom: '15mm', left: '12mm', right: '12mm' },
    displayHeaderFooter: true,
    headerTemplate: '<span></span>',
    footerTemplate: `<div style="font-size:8px;width:100%;padding:0 12mm;display:flex;justify-content:space-between;color:#555">
      <span>${nomLivre} — ${adresse} — CC BY-SA 4.0</span>
      <span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>`,
  });
  // Chromium n'écrit pas les objets « /Type /Page » dans un flux compressé : les compter suffit
  const nbPages = pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length ?? 0;
  if (pagesMax && nbPages > pagesMax) {
    console.error(`✗ telechargements/${fichier} : ${nbPages} pages au lieu de ${pagesMax}`);
    process.exitCode = 1;
  } else {
    console.log(`✓ telechargements/${fichier} (${nbPages} page${nbPages > 1 ? 's' : ''})`);
  }
  await page.close();
}

await navigateur.close();
fermer();
