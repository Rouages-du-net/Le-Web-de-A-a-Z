// Audit d'accessibilité automatique (axe-core, WCAG 2.2 A et AA) des pages du site compilé,
// en thème clair et en thème sombre.
//
// Usage : npm run build && npm run check:a11y [-- filtre-de-chemin]
// Le contenu des aperçus de playground (iframes) est exclu : certains exemples sont
// volontairement inaccessibles (« version fautive » à corriger par l'étudiant).
// axe ne détecte qu'une partie des problèmes : il ne remplace pas un audit manuel.
// Variable PW_CHROMIUM : chemin d'un Chromium déjà installé (facultatif).
// Variables DIST et SITE_BASE : build dans un autre dossier, sous un sous-chemin (voir lib-serveur.mjs).
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { DIST as dist, servir } from './lib-serveur.mjs';
import { AxeBuilder } from '@axe-core/playwright';

const filtre = process.argv[2] ?? '';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const { url: base, fermer } = await servir();

const pages = fs.readdirSync(dist, { recursive: true })
  .filter((f) => f.endsWith('.html') && !f.startsWith('_') && !f.startsWith('pagefind'))
  .map((f) => f.replace(/index\.html$/, '').split(path.sep).join('/'))
  .filter((f) => f.includes(filtre))
  .sort();

const navigateur = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const parRegle = new Map(); // id → { aide, impact, occurrences: [{ page, theme, cible }] }

for (const theme of ['light', 'dark']) {
  const contexte = await navigateur.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: theme });
  await contexte.addInitScript((t) => { try { localStorage.setItem('starlight-theme', t); } catch {} }, theme);
  for (const page of pages) {
    const onglet = await contexte.newPage();
    await onglet.goto(`${base}/${page}`, { waitUntil: 'load' });
    await onglet.waitForTimeout(300); // îles React hydratées (client:load)
    const { violations } = await new AxeBuilder({ page: onglet }).withTags(TAGS).exclude('iframe').analyze();
    for (const v of violations) {
      // Faux positif : la zone de saisie de CodeMirror (contenteditable) est focalisable
      // et les flèches y font défiler le contenu, mais axe ne la compte pas.
      if (v.id === 'scrollable-region-focusable') v.nodes = v.nodes.filter((n) => !n.target.join(' ').endsWith('.cm-scroller'));
      if (!v.nodes.length) continue;
      if (!parRegle.has(v.id)) parRegle.set(v.id, { aide: v.help, impact: v.impact, occurrences: [] });
      for (const n of v.nodes) parRegle.get(v.id).occurrences.push({ page, theme, cible: n.target.join(' '), html: n.html.slice(0, 160), detail: n.failureSummary?.split('\n').slice(-1)[0] });
    }
    await onglet.close();
  }
  await contexte.close();
}
await navigateur.close();
fermer();

if (process.env.A11Y_JSON) fs.writeFileSync(process.env.A11Y_JSON, JSON.stringify(Object.fromEntries(parRegle), null, 1));
if (parRegle.size) {
  for (const [id, { aide, impact, occurrences }] of parRegle) {
    const nbPages = new Set(occurrences.map((o) => o.page)).size;
    console.error(`✗ ${id} (${impact}) — ${aide} : ${occurrences.length} élément(s) sur ${nbPages} page(s)`);
    for (const o of occurrences.slice(0, 5)) console.error(`    ${o.theme.padEnd(5)} /${o.page}  ${o.cible}`);
  }
  process.exit(1);
}
console.log(`✓ ${pages.length} page(s) × 2 thèmes, aucune violation WCAG 2.2 A/AA détectée par axe.`);
