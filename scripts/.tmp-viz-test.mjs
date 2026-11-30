import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path';
import { chromium } from 'playwright';
import axe from 'axe-core';
import ts from 'typescript';
const dist = process.env.DIST; const out = process.env.OUT;
const serveur = http.createServer((req, res) => {
  let p = path.join(dist, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html');
  if (!fs.existsSync(p)) { res.writeHead(404); res.end(); return; }
  const t = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css' }[path.extname(p)] ?? 'application/octet-stream';
  res.writeHead(200, { 'Content-Type': t }); fs.createReadStream(p).pipe(res);
});
await new Promise((ok) => serveur.listen(0, ok));
const base = `http://localhost:${serveur.address().port}`;
const nav = await chromium.launch({ executablePath: process.env.PW_CHROMIUM });
for (const [page, w] of [['03-front-moderne/06-visualiser-des-donnees/02-graphiques-interactifs/', 1600], ['03-front-moderne/06-visualiser-des-donnees/02-graphiques-interactifs/', 390], ['03-front-moderne/06-visualiser-des-donnees/01-des-donnees-aux-indicateurs/', 1600]]) {
  const o = await nav.newPage({ viewport: { width: w, height: 900 } });
  await o.goto(`${base}/${page}`, { waitUntil: 'load' });
  await o.waitForTimeout(6000);
  for (const f of o.frames()) {
    if (f === o.mainFrame()) continue;
    const h1 = await f.locator('h1').textContent().catch(() => null);
    if (!h1) continue;
    await f.addScriptTag({ content: axe.source });
    const r = await f.evaluate(async () => (await axe.run(document, { runOnly: ['wcag2a','wcag2aa','wcag21aa','wcag22aa'] })).violations.map(v => v.id));
    console.log(w, h1, 'axe:', r);
    const el = await f.frameElement();
    if (h1.startsWith('Précip')) {
      await f.locator('.barre').nth(3).focus();
      console.log('tip focus:', await f.locator('#infobulle').isVisible(), await f.locator('#infobulle').textContent());
      await el.screenshot({ path: `${out}/barres-${w}.png` });
      await o.keyboard.press('Escape');
      console.log('after esc visible:', await f.locator('#infobulle').isVisible());
      await f.selectOption('#station', 'Station de montagne'); await f.selectOption('#tri', 'desc');
      console.log('resume:', await f.locator('#resume').textContent());
      console.log('labels:', await f.locator('.barre').evaluateAll(b => b.map(x => x.getAttribute('aria-label')).join(' | ')));
      console.log('table first:', await f.locator('#donnees tr').first().textContent());
      await f.locator('.barre rect').nth(0).hover();
      console.log('tip hover:', await f.locator('#infobulle').isVisible());
      await el.screenshot({ path: `${out}/barres-${w}-montagne.png` });
    } else if (h1.startsWith('Station')) {
      console.log('plot ticks:', await f.locator('svg [aria-label="x-axis tick label"] text').allTextContents());
      const dom = await f.evaluate(async () => { const P = await import('https://esm.sh/@observablehq/plot@0.6.17'); return P.plot({ marks: [P.barY([{ m: 'mars', v: 1 }, { m: 'avr.', v: 2 }, { m: 'août', v: 3 }, {m:'janv.', v:1}], { x: 'm', y: 'v' })] }).scale('x').domain; });
      console.log('sans domain:', dom);
      await el.screenshot({ path: `${out}/plot-${w}.png` });
    } else {
      await el.screenshot({ path: `${out}/prets-${w}.png` });
    }
  }
  await o.close();
}
// Exercice : solution appliquée
const mod = await import(process.env.MOD);
const pg = mod.playgroundBarres;
let src = pg['/script.ts'];
const rep = (a, b) => { if (!src.includes(a)) throw new Error('absent: ' + a); src = src.replace(a, b); };
rep("const etat:", "let actif = 0;\nconst etat:");
rep("      tabindex: 0,", "      tabindex: i === actif ? 0 : -1,");
rep("    groupe.addEventListener('focus', () => afficherInfobulle(rect, d));", `    groupe.addEventListener('focus', () => {
    liste.querySelectorAll('.barre').forEach((b, j) => b.setAttribute('tabindex', j === i ? '0' : '-1'));
    actif = i;
    afficherInfobulle(rect, d);
  });`);
rep("  // La ligne de base", `  liste.addEventListener('keydown', (e) => {
    const barres = liste.querySelectorAll<SVGGElement>('.barre');
    const cibles: Record<string, number> = { ArrowRight: actif + 1, ArrowLeft: actif - 1, Home: 0, End: barres.length - 1 };
    const cible = cibles[e.key];
    if (cible === undefined) return;
    e.preventDefault();
    barres[Math.min(Math.max(cible, 0), barres.length - 1)].focus();
  });
  // La ligne de base`);
const js = ts.transpileModule(src, { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText;
const html = pg['/index.html'].replace('<link rel="stylesheet" href="styles.css">', '<style>' + pg['/styles.css'] + '</style>').replace('<script src="script.ts"></script>', '<script>' + js + '</script>');
const o = await nav.newPage();
o.on('pageerror', (e) => console.log('ERR', e.message));
await o.setContent(html);
await o.keyboard.press('Tab'); await o.keyboard.press('Tab'); await o.keyboard.press('Tab');
const actifLabel = () => o.evaluate(() => document.activeElement.getAttribute('aria-label') ?? document.activeElement.tagName);
for (let k = 0; k < 6; k++) { await o.keyboard.press('Tab'); console.log('tab', await actifLabel()); if ((await actifLabel()).includes('janvier')) break; }
await o.keyboard.press('ArrowRight'); console.log('→', await actifLabel());
await o.keyboard.press('End'); console.log('End', await actifLabel());
await o.keyboard.press('ArrowRight'); console.log('→ borne', await actifLabel());
await o.keyboard.press('Tab'); console.log('Tab sort vers', await actifLabel());
console.log('tabindex0:', await o.locator('.barre[tabindex="0"]').count());
await nav.close(); serveur.close();
