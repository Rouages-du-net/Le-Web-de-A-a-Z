// Test de bout en bout de la lecture hors ligne, dans Chromium, sur le site compilé.
//
//   npm run build && npm run test:hors-ligne
//
// Couvre : page visitée relue sans réseau, page jamais ouverte (page de repli), réseau lent, retour
// du réseau, édition PN 2022 non interceptée, téléchargement d'une partie (taille annoncée, annulation,
// reprise, suppression), recherche, mise à jour du site (y compris pendant l'envoi FTP), arrêt d'urgence.
// Variables : DIST (dossier du build) et PW_CHROMIUM (Chromium déjà installé), comme les autres scripts.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright';
import { DIST } from './lib-serveur.mjs';

const lire = (f) => fs.readFileSync(path.join(DIST, f), 'utf8');
if (!fs.existsSync(path.join(DIST, 'hors-ligne.json'))) {
  console.error(`✗ ${DIST}/hors-ligne.json absent : lancer d'abord npm run build (édition courante, HORS_LIGNE=actif).`);
  process.exit(1);
}

// ── Serveur dont on commande les pannes ──
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png' };
const etat = { coupe: false, delai: 0, remplaces: new Map(), demandes: [], refuser: () => false };
const serveur = http.createServer(async (req, res) => {
  if (etat.coupe) return req.socket.destroy();
  const chemin = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  etat.demandes.push(chemin);
  if (etat.delai) await new Promise((ok) => setTimeout(ok, etat.delai));
  // Hébergeur qui limite les rafales : 429, comme Tiger Protect d'o2switch face aux robots
  if (etat.refuser(chemin)) return res.writeHead(429, { 'Content-Type': 'text/html' }).end();
  const f = (chemin.endsWith('/') ? `${chemin}index.html` : chemin).slice(1);
  const disque = path.join(DIST, f);
  const corps = etat.remplaces.get(f) ?? (fs.existsSync(disque) && fs.statSync(disque).isFile() ? fs.readFileSync(disque) : null);
  if (corps === null) return res.writeHead(404, { 'Content-Type': 'text/html' }).end('absent');
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] ?? 'application/octet-stream' }).end(corps);
});
await new Promise((ok) => serveur.listen(0, ok));
const site = `http://localhost:${serveur.address().port}`;

const VUE = '/01-fondations/03-css-les-bases/03-flexbox/';
const JAMAIS_VUE = '/02-integration-maitrisee/02-typescript/01-pourquoi-typescript/';
const ARCHIVE = '/2022-2026/';
etat.remplaces.set('2022-2026/index.html', '<!doctype html><title>Archive</title><h1>PN 2022</h1>');
const catalogue = JSON.parse(lire('hors-ligne.json'));
const petite = catalogue.parties.find((p) => p.id === '06-vers-le-metier');

const profil = fs.mkdtempSync(path.join(os.tmpdir(), 'test-hors-ligne-'));
let contexte, page;
async function ouvrirNavigateur() {
  contexte = await chromium.launchPersistentContext(profil, { locale: 'fr-FR', executablePath: process.env.PW_CHROMIUM || undefined });
  page = contexte.pages()[0] ?? (await contexte.newPage());
}
/**
 * Ferme puis rouvre le navigateur, avec le même profil. Nécessaire pour changer de service worker :
 * Playwright s'y attache comme un débogueur, et Chromium peut alors garder l'ancien indéfiniment.
 */
async function relancerNavigateur() {
  await contexte.close();
  await ouvrirNavigateur();
}
await ouvrirNavigateur();

const couper = async (oui) => {
  etat.coupe = oui;
  await contexte.setOffline(oui);
};
/** Contenu des caches : { nom: [chemins] } */
const caches_ = () =>
  page.evaluate(async () => {
    const r = {};
    for (const nom of await caches.keys()) r[nom.replace('livre-hors-ligne:', '')] = (await (await caches.open(nom)).keys()).map((q) => new URL(q.url).pathname);
    return r;
  });
/** Attend qu'une condition (asynchrone) soit vraie. */
async function attendre(quoi, condition, ms = 15000) {
  for (const fin = Date.now() + ms; Date.now() < fin; await new Promise((ok) => setTimeout(ok, 100))) if (await condition()) return;
  assert.fail(`délai dépassé : ${quoi}`);
}
const titre = () => page.locator('h1').first().textContent();
const avis = () => page.locator('.avis-hors-ligne').textContent();

const etapes = [];
const test = (nom, f) => etapes.push([nom, f]);

test('première visite : la page est enregistrée, rien de lourd n\'est téléchargé', async () => {
  await page.goto(site + VUE);
  await page.evaluate(() => localStorage.setItem('web-a-z:temoin', 'intact'));
  await attendre('page enregistrée', async () => (await caches_()).visitees?.includes(VUE));
  await attendre('fichiers enregistrés', async () => (await caches_()).fichiers?.some((f) => f.includes('CodePlayground')));
  assert.deepEqual(etat.demandes.filter((d) => /\.wasm$|^\/(modeles|pagefind|telechargements)\//.test(d)), []);
});

test('sans réseau : la page visitée se lit, avec ses exemples et un avis', async () => {
  await couper(true);
  await page.goto(`${site}${VUE}?enseignant=0`);
  assert.match(await titre(), /Flexbox/);
  await page.locator('.cm-editor').first().waitFor();
  await attendre('avis de copie', async () => /copie enregistrée le \d/.test(await avis()));
});

test('sans réseau : une page jamais ouverte donne la page de repli et la liste des copies', async () => {
  const reponse = await page.goto(site + JAMAIS_VUE);
  assert.equal(reponse.status(), 503);
  await page.locator(`#liste a[href="${VUE}"]`).waitFor();
  assert.match(await titre(), /^« .*TypeScript.* » n'est pas enregistrée/);
});

test('réseau revenu : la page de repli laisse place à la page demandée', async () => {
  await couper(false);
  await page.locator('h1', { hasText: /^(?!.*enregistrée).*TypeScript/ }).waitFor();
  await page.waitForLoadState();
});

test('réseau trop lent : la copie s\'affiche sans attendre', async () => {
  etat.delai = 7000;
  const debut = Date.now();
  await page.goto(site + VUE, { waitUntil: 'commit' });
  assert.ok(Date.now() - debut < 5000, `${Date.now() - debut} ms`);
  etat.delai = 0;
  await new Promise((ok) => setTimeout(ok, 7000)); // laisser arriver la réponse lente
});

test('réseau revenu : la version en ligne s\'affiche, jamais la copie', async () => {
  etat.remplaces.set(`${VUE.slice(1)}index.html`, lire(`${VUE.slice(1)}index.html`).replace(/(<h1[^>]*>)/, '$1NOUVEAU '));
  await page.goto(site + VUE);
  assert.match(await titre(), /NOUVEAU/);
  assert.equal(await avis(), '');
  etat.remplaces.delete(`${VUE.slice(1)}index.html`);
});

test('serveur saturé (429) : la copie s\'affiche, une page jamais vue est redemandée', async () => {
  etat.refuser = () => true;
  await page.goto(site + VUE);
  assert.match(await titre(), /Flexbox/);
  let refus = 1;
  etat.refuser = (c) => c === '/04-specialisation/' && refus-- > 0;
  const reponse = await page.goto(`${site}/04-specialisation/`);
  assert.equal(reponse.status(), 200);
  assert.ok(refus < 1);
  etat.refuser = () => false;
});

test('édition PN 2022 : ni interceptée, ni enregistrée', async () => {
  await page.goto(site + ARCHIVE);
  assert.equal(await titre(), 'PN 2022');
  assert.ok(!Object.values(await caches_()).flat().some((c) => c.startsWith(ARCHIVE)));
  await couper(true);
  await assert.rejects(page.goto(site + ARCHIVE), /ERR_/); // l'erreur du navigateur, pas notre page de repli
  await couper(false);
});

const ligne = (id) => page.locator(`.hl-liste li[data-partie="${id}"]`);
test('téléchargement d\'une partie : taille annoncée, annulation, reprise', async () => {
  await page.goto(`${site}/lire-hors-ligne/`);
  const partie = ligne(petite.id);
  assert.match(await partie.locator('.hl-detail').textContent(), new RegExp(`^${petite.pages.length} pages, environ .+[KM]o à télécharger, .+[KM]o sur l'appareil$`));
  etat.delai = 300;
  await partie.locator('.hl-principal').click();
  await attendre('progression', async () => (await page.locator('.hl-barre progress').evaluate((p) => p.value)) > 0);
  await partie.locator('.hl-principal', { hasText: 'Annuler' }).click();
  etat.delai = 0;
  // Reprise sur un serveur qui refuse une partie des requêtes : elle ralentit, et va au bout
  let n = 0;
  etat.refuser = () => ++n % 12 === 3;
  await partie.locator('.hl-principal', { hasText: 'Reprendre' }).click();
  await page.locator('.hl-message', { hasText: 'demande de ralentir' }).waitFor();
  await page.locator(`li[data-partie="${petite.id}"][data-etat="complete"]`).waitFor({ timeout: 60000 });
  etat.refuser = () => false;
  const contenu = await caches_();
  assert.equal(contenu[`partie:${petite.id}`].length, petite.pages.length);
  assert.deepEqual(petite.fichiers.filter((f) => !contenu.fichiers.includes(`/${f}`)), []);
});

test('recherche téléchargée : elle répond sans réseau', async () => {
  await ligne('recherche').locator('.hl-principal').click();
  await page.locator('li[data-partie="recherche"][data-etat="complete"]').waitFor({ timeout: 60000 });
  await couper(true);
  for (const { chemin } of petite.pages) {
    await page.goto(`${site}/${chemin}`);
    await page.locator('.avis-hors-ligne p').waitFor();
  }
  await page.locator('button[data-open-modal]').click();
  await page.locator('#starlight__search input').fill('flexbox');
  await page.locator('#starlight__search a[href*="flexbox"]').first().waitFor();
  await couper(false);
});

const V2 = 'deuxiemefois';
const SOCLE_V1 = `socle:${catalogue.version}`;
const enVersion2 = (f) => etat.remplaces.set(f, lire(f).replaceAll(catalogue.version, V2));
test('mise à jour en cours d\'envoi : sw.js seul arrivé, l\'ancienne version reste en service', async () => {
  enVersion2('sw.js');
  await page.goto(site + VUE);
  const r = await page.evaluate(async () => {
    const i = await navigator.serviceWorker.ready;
    await i.update().catch(() => {});
    await new Promise((ok) => setTimeout(ok, 1000));
    return { attente: Boolean(i.waiting), actif: i.active?.state };
  });
  assert.deepEqual(r, { attente: false, actif: 'activated' });
  assert.ok(SOCLE_V1 in (await caches_()));
});

test('mise à jour complète : elle attend la fermeture des onglets, puis nettoie', async () => {
  enVersion2('hors-ligne.html');
  enVersion2('hors-ligne.json');
  await page.evaluate(async () => (await caches.open('livre-hors-ligne:fichiers')).put('/_astro/ancien.AAAAAAAA.js', new Response('')));
  await page.goto(site + VUE);
  await attendre('nouvelle version en attente', () => page.evaluate(async () => Boolean((await navigator.serviceWorker.ready).waiting)));
  assert.ok(SOCLE_V1 in (await caches_()));
  await relancerNavigateur();
  // Le navigateur active la nouvelle version peu après la fermeture du dernier onglet
  await attendre('nouvelle version active', async () => {
    await page.goto(site + VUE);
    const noms = Object.keys(await caches_());
    return noms.includes(`socle:${V2}`) && !noms.includes(SOCLE_V1);
  });
  await attendre('fichiers inutiles supprimés', async () => !(await caches_()).fichiers.includes('/_astro/ancien.AAAAAAAA.js'));
  const contenu = await caches_();
  assert.equal(contenu[`partie:${petite.id}`].length, petite.pages.length);
  assert.deepEqual(petite.fichiers.filter((f) => !contenu.fichiers.includes(`/${f}`)), []);
});

test('suppression d\'une partie : ses pages disparaissent, pas la progression', async () => {
  await page.goto(`${site}/lire-hors-ligne/`);
  await ligne(petite.id).locator('.hl-supprimer').click();
  await page.locator(`li[data-partie="${petite.id}"][data-etat="absente"]`).waitFor();
  assert.ok(!(`partie:${petite.id}` in (await caches_())));
  assert.equal(await page.evaluate(() => localStorage.getItem('web-a-z:temoin')), 'intact');
});

test('arrêt d\'urgence : service worker désinscrit, copies effacées, site intact', async () => {
  etat.remplaces.set('sw.js', fs.readFileSync(new URL('../src/hors-ligne/sw-arret.js', import.meta.url)));
  await page.goto(site + VUE);
  await attendre('arrêt reçu', () => page.evaluate(async () => {
    const i = await navigator.serviceWorker.getRegistration();
    return !i || Boolean(i.waiting);
  }));
  await relancerNavigateur();
  await page.goto(site + ARCHIVE); // page sans le code du livre : elle n'inscrit rien
  await attendre('désinscription', () =>
    page.evaluate(async () => !(await navigator.serviceWorker.getRegistrations()).length && !(await caches.keys()).length));
  assert.equal(await page.evaluate(() => localStorage.getItem('web-a-z:temoin')), 'intact');
  await page.goto(site + JAMAIS_VUE);
  assert.match(await titre(), /TypeScript/);
  await couper(true);
  await assert.rejects(page.goto(site + VUE), /ERR_/);
});

// Les étapes se suivent dans le même navigateur : la première qui échoue arrête le test.
let echec = false;
for (const [nom, f] of etapes) {
  const debut = Date.now();
  try {
    await f();
    console.log(`✓ ${nom} (${((Date.now() - debut) / 1000).toFixed(1)} s)`);
  } catch (e) {
    console.error(`✗ ${nom}\n  ${String(e?.stack ?? e).split('\n').slice(0, 8).join('\n  ')}`);
    echec = true;
    break;
  }
}
await contexte.close();
fs.rmSync(profil, { recursive: true, force: true });
serveur.close();
serveur.closeAllConnections();
process.exit(echec ? 1 : 0);
