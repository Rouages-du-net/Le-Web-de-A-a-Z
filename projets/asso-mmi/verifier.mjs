// Vérification dans Chromium de la page d'accueil de l'Asso MMI (lancée par npm run check:projets).
// Usage : node projets/asso-mmi/verifier.mjs <dossier> <depart|corrige>
//   depart  : la page se sert sans erreur, le HTML est celui du corrigé, style.css est vide ;
//   corrige : la mise en page visée (mobile, ≥ 60rem), le titre fluide, le thème sombre,
//             prefers-reduced-motion, et axe (WCAG 2.2 A/AA) en thème clair et sombre.
// Variable PW_CHROMIUM : chemin d'un Chromium déjà installé (facultatif).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';

const [dossier, etat] = process.argv.slice(2);
assert.ok(dossier && ['depart', 'corrige'].includes(etat), 'usage : verifier.mjs <dossier> <depart|corrige>');
const racine = path.resolve(dossier);
const ici = path.dirname(new URL(import.meta.url).pathname);

const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css' };
const serveur = http.createServer((req, res) => {
  let p = path.join(racine, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (p.endsWith(path.sep)) p = path.join(p, 'index.html');
  if (!p.startsWith(racine) || !fs.existsSync(p)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': types[path.extname(p)] ?? 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});
await new Promise((ok) => serveur.listen(0, ok));
const base = `http://localhost:${serveur.address().port}/`;
const navigateur = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});

async function ouvrir(options = {}) {
  const contexte = await navigateur.newContext({ viewport: { width: 1440, height: 900 }, ...options });
  const page = await contexte.newPage();
  const erreurs = [];
  page.on('pageerror', (e) => erreurs.push(e.message));
  page.on('response', (r) => { if (r.status() >= 400) erreurs.push(`${r.status()} ${r.url()}`); });
  await page.goto(base, { waitUntil: 'load' });
  assert.deepEqual(erreurs, [], 'erreurs au chargement');
  return page;
}

const boite = (page, selecteur) => page.locator(selecteur).first().boundingBox();
const style = (page, selecteur, propriete) =>
  page.locator(selecteur).first().evaluate((el, p) => getComputedStyle(el).getPropertyValue(p), propriete);

try {
  // Le HTML est fourni et ne change pas : identique dans le départ et le corrigé
  const htmlCorrige = fs.readFileSync(path.join(ici, 'corrige', 'index.html'), 'utf8');
  assert.equal(fs.readFileSync(path.join(racine, 'index.html'), 'utf8'), htmlCorrige, 'index.html modifié');

  if (etat === 'depart') {
    assert.equal(fs.readFileSync(path.join(racine, 'style.css'), 'utf8'), '', 'style.css doit être vide au départ');
    const page = await ouvrir();
    assert.equal(await page.title(), 'Asso MMI — Accueil');
    console.log('départ : page servie, HTML conforme, style.css vide');
  } else {
    // Mobile (375px) : une colonne, zones dans l'ordre du document, cartes empilées
    const mobile = await ouvrir({ viewport: { width: 375, height: 800 } });
    const zones = await Promise.all(['.entete', '.contenu', '.encart', '.pied'].map((s) => boite(mobile, s)));
    for (let i = 1; i < zones.length; i++) assert.ok(zones[i].y > zones[i - 1].y, 'mobile : zones dans l\'ordre, empilées');
    const cartesMobile = await mobile.locator('.carte').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().x));
    assert.equal(new Set(cartesMobile).size, 1, 'mobile : cartes sur une colonne');
    assert.equal(await mobile.evaluate(() => document.documentElement.scrollWidth), 375, 'mobile : pas de défilement horizontal');
    const h1Mobile = parseFloat(await style(mobile, 'h1', 'font-size'));

    // Large (1440px) : contenu et encart (18rem) côte à côte, en-tête et pied sur toute la largeur
    const large = await ouvrir();
    const [entete, contenu, encart, pied] = await Promise.all(['.entete', '.contenu', '.encart', '.pied'].map((s) => boite(large, s)));
    assert.equal(Math.round(encart.y), Math.round(contenu.y), 'large : contenu et encart sur la même ligne');
    assert.ok(encart.x > contenu.x, 'large : encart à droite du contenu');
    assert.equal(Math.round(encart.width), 18 * 16, 'large : encart de 18rem');
    assert.equal(Math.round(entete.width), 1440, 'large : en-tête sur toute la largeur');
    assert.equal(Math.round(pied.width), 1440, 'large : pied sur toute la largeur');
    const colonnes = new Set(await large.locator('.carte').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().x))));
    assert.ok(colonnes.size >= 2 && colonnes.size <= 4, `large : cartes sur plusieurs colonnes (${colonnes.size})`);
    assert.equal(await style(large, '.entete', 'display'), 'flex', 'en-tête en Flexbox');
    assert.equal(await style(large, '.menu', 'display'), 'flex', 'menu en Flexbox');
    const h1Large = parseFloat(await style(large, 'h1', 'font-size'));
    assert.ok(h1Mobile >= 28 && h1Large <= 48 && h1Large > h1Mobile, `titre fluide (${h1Mobile}px → ${h1Large}px)`);
    assert.match(await style(large, '.bouton-principal', 'transition-property'), /transform/, 'transition sur transform');

    // Mouvement réduit : plus de transition
    const reduit = await ouvrir({ reducedMotion: 'reduce' });
    assert.equal(await style(reduit, '.bouton-principal', 'transition-property'), 'none', 'prefers-reduced-motion respecté');

    // Thèmes : système sombre, puis choix explicite « clair » qui l'emporte
    const sombre = await ouvrir({ colorScheme: 'dark' });
    assert.equal(await style(sombre, 'body', 'background-color'), 'rgb(15, 23, 42)', 'thème sombre automatique');
    await sombre.evaluate(() => document.documentElement.setAttribute('data-theme', 'clair'));
    assert.equal(await style(sombre, 'body', 'background-color'), 'rgb(255, 255, 255)', 'data-theme="clair" l\'emporte');
    const force = await ouvrir({ colorScheme: 'light' });
    await force.evaluate(() => document.documentElement.setAttribute('data-theme', 'sombre'));
    assert.equal(await style(force, 'body', 'background-color'), 'rgb(15, 23, 42)', 'data-theme="sombre"');

    // Accessibilité automatique (axe), en clair et en sombre, à 375 et 1440px
    for (const page of [mobile, large, sombre, force]) {
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      assert.deepEqual(violations.map((v) => `${v.id} : ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`), [], 'axe');
    }
    console.log(`corrigé : mise en page mobile et large, titre ${h1Mobile}px → ${h1Large}px, thèmes, mouvement réduit, axe sans erreur`);
  }
} finally {
  await navigateur.close();
  serveur.close();
}
