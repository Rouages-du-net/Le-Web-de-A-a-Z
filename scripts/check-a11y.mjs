// Audit d'accessibilité automatique (axe-core, WCAG 2.2 A et AA) des pages du site compilé,
// en thème clair et en thème sombre.
//
// Usage : npm run build && npm run check:a11y [-- filtre-de-chemin]
// Le contenu des aperçus de playground (iframes) est exclu : certains exemples sont
// volontairement inaccessibles (« version fautive » à corriger par l'étudiant).
// axe ne détecte qu'une partie des problèmes : il ne remplace pas un audit manuel.
// Variable PW_CHROMIUM : chemin d'un Chromium déjà installé (facultatif).
// Variables DIST et SITE_BASE : build dans un autre dossier, sous un sous-chemin (voir lib-serveur.mjs).
// Variable PW_CONCURRENCE : pages auditées en même temps (par défaut le nombre de cœurs, au plus 4 ;
// 1 pour le parcours page par page). Le rapport ne dépend pas de cette valeur.
// Variable A11Y_THEMES : thèmes audités, « light », « dark » ou « light,dark » (par défaut, les deux) ;
// la CI lance un job par thème. Chaque thème a son propre contexte : les résultats n'en dépendent pas.
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { CONCURRENCE, DIST as dist, enParallele, servir } from './lib-serveur.mjs';
import { AxeBuilder } from '@axe-core/playwright';

const filtre = process.argv[2] ?? '';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const THEMES = (process.env.A11Y_THEMES || 'light,dark').split(',').map((t) => t.trim()).filter(Boolean);
for (const t of THEMES) if (!['light', 'dark'].includes(t)) throw new Error(`A11Y_THEMES : thème inconnu « ${t} » (light ou dark)`);

const { url: base, fermer } = await servir();

const pages = fs.readdirSync(dist, { recursive: true })
  .filter((f) => f.endsWith('.html') && !f.startsWith('_') && !f.startsWith('pagefind'))
  .map((f) => f.replace(/index\.html$/, '').split(path.sep).join('/'))
  .filter((f) => f.includes(filtre))
  .sort();

// Pages de redirection (pages déplacées : <meta http-equiv="refresh" content="0;url=…">) : la
// navigation part juste après « load ». On attend la page d'arrivée avant de lancer axe, sinon
// l'analyse peut être coupée par la navigation quand plusieurs onglets tournent en même temps.
const redirections = new Map(pages.flatMap((page) => {
  const html = fs.readFileSync(path.join(dist, page.endsWith('.html') ? page : `${page}index.html`), 'utf8');
  const m = /<meta http-equiv="refresh" content="\d+;\s*url=([^"]+)"/i.exec(html);
  return m ? [[page, m[1]]] : [];
}));

const navigateur = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const parRegle = new Map(); // id → { aide, impact, occurrences: [{ page, theme, cible }] }

const contextes = {};
for (const theme of THEMES) {
  contextes[theme] = await navigateur.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: theme });
  await contextes[theme].addInitScript((t) => { try { localStorage.setItem('starlight-theme', t); } catch {} }, theme);
}
// Toutes les pages du premier thème, puis toutes celles du second, au plus CONCURRENCE à la
// fois ; les résultats sont ensuite lus dans cet ordre, comme lors d'un parcours page par page.
const audits = THEMES.flatMap((theme) => pages.map((page) => ({ theme, page })));
const resultats = await enParallele(audits, CONCURRENCE, async ({ theme, page }) => {
  const onglet = await contextes[theme].newPage();
  await onglet.goto(`${base}/${page}`, { waitUntil: 'load' });
  if (redirections.has(page)) {
    const arrivee = new URL(redirections.get(page), onglet.url()).pathname;
    await onglet.waitForURL((u) => u.pathname === arrivee, { waitUntil: 'load' });
  }
  await onglet.waitForTimeout(300); // îles React hydratées (client:load)
  const { violations } = await new AxeBuilder({ page: onglet }).withTags(TAGS).exclude('iframe').analyze();
  await onglet.close();
  return violations;
});
for (const [i, violations] of resultats.entries()) {
  const { theme, page } = audits[i];
  for (const v of violations) {
    // Faux positif : la zone de saisie de CodeMirror (contenteditable) est focalisable
    // et les flèches y font défiler le contenu, mais axe ne la compte pas.
    if (v.id === 'scrollable-region-focusable') v.nodes = v.nodes.filter((n) => !n.target.join(' ').endsWith('.cm-scroller'));
    if (!v.nodes.length) continue;
    if (!parRegle.has(v.id)) parRegle.set(v.id, { aide: v.help, impact: v.impact, occurrences: [] });
    for (const n of v.nodes) parRegle.get(v.id).occurrences.push({ page, theme, cible: n.target.join(' '), html: n.html.slice(0, 160), detail: n.failureSummary?.split('\n').slice(-1)[0] });
  }
}
for (const contexte of Object.values(contextes)) await contexte.close();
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
const themes = THEMES.length === 2 ? '2 thèmes' : `${THEMES.length} thème (${THEMES.join(', ')})`;
console.log(`✓ ${pages.length} page(s) × ${themes}, aucune violation WCAG 2.2 A/AA détectée par axe.`);
