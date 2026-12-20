// Test de bout en bout du composant <ModeleLocal> avec le VRAI modèle (npm run test:modele-local).
// Local seulement, hors CI : il faut les poids (237 Mo) et quelques minutes de calcul.
//
//   npm run modele:telecharger && npm run build && npm run test:modele-local
//
// Ce que fait le test, dans le Chromium de Playwright, sur le site compilé (dist/) servi par un
// petit serveur qui imite o2switch (requêtes Range, types MIME, même origine pour tout) :
//  1. aucune requête du moteur (wllama, .wasm, .gguf) au chargement de la page ;
//  2. chargement du modèle depuis le serveur, avec sha256 vérifié ; mesure du temps ;
//  3. génération, compte de tokens, tokens par seconde ; T = 0 reproductible ;
//  4. rechargement de la page : modèle relu depuis le cache du navigateur (0 octet du .gguf servi) ;
//  5. bouton Annuler pendant un téléchargement ralenti ;
//  6. modes dégradés : WebAssembly absent, modèle absent du serveur (404) → réponses enregistrées ;
//  7. RÉGÉNÈRE src/code/modele-local/reponses-enregistrees.ts : réponses du vrai modèle à chaque
//     prompt de src/code/modele-local/activites.ts (option --sans-enregistrer pour ne pas l'écrire) ;
//  8. captures (ordinateur et mobile, clair et sombre, avec modèle et en mode dégradé) dans le
//     dossier CAPTURES (défaut : un dossier temporaire, affiché à la fin) ; audit axe (WCAG 2.2 AA)
//     du composant dans ses états interactifs, que check:a11y (page au repos) ne voit pas.
//
// Option --isole : mesure seulement la vitesse avec les en-têtes COOP/COEP (option désactivée de
// public/.htaccess), donc avec plusieurs fils d'exécution ; n'écrit rien.
//
// Variables : PW_CHROMIUM (Chromium déjà installé), DIST (dossier du build), CAPTURES.
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { chromium, devices } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
import { MODELE_LOCAL } from '../src/data/modele-local.ts';
import { ACTIVITES_MODELE_LOCAL } from '../src/code/modele-local/activites.ts';

const DIST = path.resolve(process.env.DIST ?? 'dist');
const CAPTURES = path.resolve(process.env.CAPTURES ?? fs.mkdtempSync(path.join(os.tmpdir(), 'modele-local-captures-')));
const ISOLE = process.argv.includes('--isole');
const ENREGISTRER = !ISOLE && !process.argv.includes('--sans-enregistrer');
const FICHIER_REPONSES = 'src/code/modele-local/reponses-enregistrees.ts';
fs.mkdirSync(CAPTURES, { recursive: true });

const modeleDist = path.join(DIST, MODELE_LOCAL.url);
if (!fs.existsSync(modeleDist) || fs.statSync(modeleDist).size !== MODELE_LOCAL.taille) {
  console.error(`✗ ${path.relative(process.cwd(), modeleDist)} absent ou incomplet.\n  Lancez : npm run modele:telecharger && npm run build`);
  process.exit(1);
}

// ------------------------------------------------------------------ serveur
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml',
  '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.wasm': 'application/wasm',
  '.gguf': 'application/octet-stream', '.txt': 'text/plain; charset=utf-8', '.webp': 'image/webp',
};
const servis = new Map(); // chemin → octets envoyés
let modeleAbsent = false;
const serveur = http.createServer((req, res) => {
  const chemin = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let p = path.join(DIST, chemin);
  if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html');
  if (!p.startsWith(DIST) || !fs.existsSync(p) || (modeleAbsent && p.endsWith('.gguf'))) {
    res.writeHead(404, { 'Content-Type': 'text/html' });
    res.end('<!doctype html><title>404</title>');
    return;
  }
  const taille = fs.statSync(p).size;
  const entetes = { 'Content-Type': TYPES[path.extname(p)] ?? 'application/octet-stream', 'Accept-Ranges': 'bytes', ETag: `"${taille}"` };
  // --isole : les en-têtes de l'option commentée de public/.htaccess (tout est de même origine ici)
  if (ISOLE) Object.assign(entetes, { 'Cross-Origin-Opener-Policy': 'same-origin', 'Cross-Origin-Embedder-Policy': 'require-corp' });
  const plage = req.headers.range && /bytes=(\d*)-(\d*)/.exec(req.headers.range);
  let debut = 0;
  let fin = taille - 1;
  if (plage) {
    debut = plage[1] ? Number(plage[1]) : taille - Number(plage[2]);
    fin = plage[1] && plage[2] ? Math.min(Number(plage[2]), taille - 1) : taille - 1;
    res.writeHead(206, { ...entetes, 'Content-Range': `bytes ${debut}-${fin}/${taille}`, 'Content-Length': fin - debut + 1 });
  } else {
    res.writeHead(200, { ...entetes, 'Content-Length': taille });
  }
  if (req.method === 'HEAD') { res.end(); return; }
  const flux = fs.createReadStream(p, { start: debut, end: fin });
  // octets réellement envoyés (une connexion interrompue par le client ne compte que ce qu'elle a reçu)
  flux.on('data', (m) => servis.set(chemin, (servis.get(chemin) ?? 0) + m.length));
  res.on('close', () => flux.destroy());
  flux.pipe(res);
});
await new Promise((ok) => serveur.listen(0, ok));
const ORIGINE = `http://localhost:${serveur.address().port}`;
const octetsModele = () => servis.get(MODELE_LOCAL.url) ?? 0;

// ------------------------------------------------------------------ outils
const resultats = [];
let echecs = 0;
function verifier(condition, message, detail = '') {
  resultats.push(`${condition ? '✓' : '✗'} ${message}${detail ? ` — ${detail}` : ''}`);
  console.log(resultats.at(-1));
  if (!condition) echecs++;
}
const lancer = (options = {}) =>
  chromium.launchPersistentContext(fs.mkdtempSync(path.join(os.tmpdir(), 'modele-local-profil-')), {
    ...(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {}),
    viewport: { width: 1280, height: 900 },
    locale: 'fr-FR',
    ...options,
  });
const theme = (contexte, t) => contexte.addInitScript((v) => localStorage.setItem('starlight-theme', v), t);
const labo = (page) => page.locator('section.modele-local').first();
const nombreFr = (s) => Number(String(s).replace(/\s/g, '').replace(',', '.'));

async function charger(page, attendu) {
  const l = labo(page);
  const t0 = Date.now();
  await l.getByRole('button', { name: /^Charger le modèle/ }).click();
  await page.waitForFunction(() => ['pret', 'degrade'].includes(document.querySelector('section.modele-local')?.dataset.etat), null, { timeout: 180_000 });
  const etat = await l.getAttribute('data-etat');
  const infos = etat === 'pret' ? await l.locator('.modele-local-infos p').innerText() : await l.locator('.modele-local-alerte').innerText();
  verifier(etat === 'pret' && infos.includes(attendu), `chargement (${attendu})`, `${((Date.now() - t0) / 1000).toFixed(1)} s ; ${infos.replace(/\s+/g, ' ')}`);
  return { duree: Date.now() - t0, infos };
}

async function onglet(page, nom) {
  const t = labo(page).getByRole('tab', { name: nom });
  if (await t.count()) await t.click();
}

const panneau = (page) => labo(page).locator('.modele-local-panneau:not([hidden])');

/** Audit axe du composant seul, dans l'état où il est (WCAG 2.2 A/AA, comme check:a11y). */
async function auditer(page, etat) {
  const r = await new AxeBuilder({ page }).include('section.modele-local')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  verifier(r.violations.length === 0, `axe, ${etat} : aucune violation WCAG 2.2 A/AA`,
    r.violations.map((v) => `${v.id} (${v.nodes.length}) ${v.nodes[0]?.target}`).join(' | '));
}

/** Lance `action` et attend une annonce (zone role="status") qui correspond à `motif`. */
async function annonceApres(page, motif, action, timeout = 300_000) {
  await page.evaluate(() => {
    window.__annonces = [];
    const s = document.querySelector('section.modele-local [role="status"]');
    window.__obs?.disconnect();
    window.__obs = new MutationObserver(() => s.textContent && window.__annonces.push(s.textContent));
    window.__obs.observe(s, { childList: true, characterData: true, subtree: true });
  });
  await action();
  const h = await page.waitForFunction((m) => window.__annonces.find((a) => new RegExp(m).test(a)), motif.source, { timeout });
  return h.jsonValue();
}

async function generer(page, prompt, { temperature, maxTokens, graine } = {}) {
  await onglet(page, 'Générer');
  const p = panneau(page);
  await p.getByLabel('Votre prompt').fill(prompt);
  if (temperature !== undefined) await p.getByLabel(/^Température/).fill(String(temperature));
  if (maxTokens !== undefined) await p.getByLabel('Tokens au plus').fill(String(maxTokens));
  if (graine !== undefined) await p.getByLabel('Graine').fill(String(graine));
  const texteAnnonce = await annonceApres(page, /Réponse terminée|Génération arrêtée|Erreur/, () => p.getByRole('button', { name: 'Générer' }).click());
  const texte = await p.locator('.modele-local-sortie').innerText();
  const mesures = await p.locator('.modele-local-mesures').innerText();
  const tokens = Number(/(\d+) tokens/.exec(mesures)?.[1]);
  const vitesse = /([\d,]+) tokens par seconde/.exec(mesures)?.[1];
  return { texte, tokens, tokParSeconde: vitesse ? nombreFr(vitesse) : null, arret: /limite de tokens/.test(mesures) ? 'longueur' : 'fin', annonce: texteAnnonce };
}

async function tokeniser(page, texte) {
  await onglet(page, 'Voir les tokens');
  const p = panneau(page);
  await p.getByLabel('Texte à découper').fill(texte);
  const ids = p.getByLabel('Numéros des tokens');
  if (!(await ids.isChecked())) await ids.check();
  await annonceApres(page, /tokens pour/, () => p.getByRole('button', { name: 'Découper en tokens' }).click());
  return p.locator('.modele-local-tokens li').evaluateAll((lis) =>
    lis.map((li) => ({ id: Number(li.querySelector('.modele-local-id')?.textContent), piece: li.dataset.piece })));
}

async function suivant(page, texte) {
  await onglet(page, 'Token suivant');
  const p = panneau(page);
  await p.getByLabel('Début de texte à continuer').fill(texte);
  await annonceApres(page, /candidats|Aucun candidat/, () => p.getByRole('button', { name: /^Calculer les/ }).click());
  return p.locator('tr[data-token]').evaluateAll((trs) => trs.map((tr) => ({ token: tr.dataset.token, p: Number(tr.dataset.p) })));
}

async function comparer(page, prompt) {
  await onglet(page, 'Comparer');
  const p = panneau(page);
  await p.getByLabel('Même prompt pour tous les tirages').fill(prompt);
  await annonceApres(page, /Comparaison terminée/, () => p.getByRole('button', { name: /^Lancer/ }).click(), 600_000);
  const colonnes = await p.locator('.modele-local-comparaison > div').evaluateAll((divs) =>
    divs.map((d) => ({ temperature: Number(d.querySelector('h4').textContent.replace(/[^\d,]/g, '').replace(',', '.')), textes: [...d.querySelectorAll('li')].map((li) => li.textContent) })));
  return colonnes;
}

// ================================================================== 1-4 : modèle réel
const ctx = await lancer();
await theme(ctx, 'light');
const page = await ctx.newPage();
const requetes = [];
page.on('request', (r) => requetes.push(r.url()));
const erreursConsole = [];
page.on('pageerror', (e) => erreursConsole.push(e.message));
const pagePrologue = `${ORIGINE}${ACTIVITES_MODELE_LOCAL.prologue.page}`;
await page.goto(pagePrologue, { waitUntil: 'networkidle' });
await labo(page).scrollIntoViewIfNeeded();
await page.waitForTimeout(1500); // hydratation client:visible et détection
const moteurAuChargement = requetes.filter((u) => /moteur|wllama|\.wasm|\.gguf|verifier\.worker/.test(u));
verifier(moteurAuChargement.length === 0, 'aucune requête du moteur ni du modèle au chargement de la page', moteurAuChargement.join(', '));
verifier(await labo(page).getByRole('button', { name: /^Charger le modèle \(≈ 240 Mo\)/ }).isVisible(), 'bouton « Charger le modèle (≈ 240 Mo) » visible');

await labo(page).screenshot({ path: path.join(CAPTURES, 'ordinateur-clair-avant-chargement.png') });
const premier = await charger(page, 'depuis le serveur du livre');
verifier(premier.infos.includes('SHA-256 vérifié'), 'sha256 vérifié après le téléchargement');
// wllama ouvre d'abord « Range: bytes=0- » (pour savoir si le serveur accepte les plages), garde les
// 32 premiers Mo de cette réponse puis la coupe, et prend le reste en plages de 32 Mo sur 4 connexions.
// En boucle locale, le serveur a déjà poussé bien plus dans les tampons au moment de la coupure :
// le compte dépasse la taille du fichier, sans que le navigateur ait reçu ces octets.
verifier(octetsModele() >= MODELE_LOCAL.taille, '.gguf téléchargé (octets poussés par le serveur, coupure du premier flux comprise)', `${(octetsModele() / 1e6).toFixed(1)} Mo`);
const fils = Number(/(\d+) fils? d'exécution/.exec(premier.infos)?.[1] ?? 1);
if (ISOLE) {
  verifier(fils > 1, 'page isolée (COOP/COEP) : plusieurs fils d\'exécution', `${fils} fils, crossOriginIsolated = ${await page.evaluate(() => crossOriginIsolated)}`);
  const v = [];
  for (const prompt of ACTIVITES_MODELE_LOCAL.prologue.prompts.generer) {
    const r = await generer(page, prompt, { temperature: 0.7, maxTokens: 200, graine: 42 });
    v.push(r.tokParSeconde);
    console.log(`  ${r.tokens} tokens, ${r.tokParSeconde} tok/s`);
  }
  verifier(erreursConsole.length === 0, 'aucune exception JavaScript dans la page', erreursConsole.join(' | '));
  console.log(`\nMesure isolée : ${fils} fils, ${(v.reduce((a, b) => a + b, 0) / v.length).toFixed(1)} tok/s en moyenne ; chargement ${(premier.duree / 1000).toFixed(1)} s.`);
  await ctx.close();
  serveur.close();
  process.exit(echecs ? 1 : 0);
}
verifier(fils === 1, 'monothread : page non isolée (pas de COOP/COEP), mode normal du site', `${fils} fil(s)`);

const g1 = await generer(page, ACTIVITES_MODELE_LOCAL.prologue.prompts.generer[0], { temperature: 0, maxTokens: 60, graine: 1 });
verifier(g1.texte.length > 0 && g1.tokens > 0, 'génération et compte de tokens', `${g1.tokens} tokens, ${g1.tokParSeconde} tok/s : ${JSON.stringify(g1.texte.slice(0, 80))}`);
verifier(/Réponse terminée, \d+ tokens/.test(g1.annonce), 'annonce de fin pour les lecteurs d\'écran', g1.annonce);
const g2 = await generer(page, ACTIVITES_MODELE_LOCAL.prologue.prompts.generer[0], { temperature: 0, maxTokens: 60, graine: 999 });
verifier(g1.texte === g2.texte, 'T = 0 reproductible (même texte, graines différentes)');
const g3 = await generer(page, ACTIVITES_MODELE_LOCAL.prologue.prompts.comparer[0], { temperature: 1.3, maxTokens: 40, graine: 7 });
const g4 = await generer(page, ACTIVITES_MODELE_LOCAL.prologue.prompts.comparer[0], { temperature: 1.3, maxTokens: 40, graine: 7 });
verifier(g3.texte === g4.texte, 'T = 1,3 avec la même graine : même texte (reproductible sur cette machine)');
const tk = await tokeniser(page, ACTIVITES_MODELE_LOCAL.prologue.prompts.tokens[0]);
verifier(tk.length > 5 && tk.map((t) => t.piece).join('').replace(/·/g, ' ').length > 0, 'découpage en tokens', `${tk.length} tokens : ${tk.map((t) => t.piece).join(' | ')}`);
const sv = await suivant(page, ACTIVITES_MODELE_LOCAL.prologue.prompts.suivant[0]);
verifier(sv.length >= 5 && sv.every((c, i) => i === 0 || c.p <= sv[i - 1].p), 'token suivant : 5 à 10 candidats triés', sv.map((c) => `${JSON.stringify(c.token)} ${(c.p * 100).toFixed(1)} %`).join(', '));

for (const [nom, theme_] of [['ordinateur-clair-avec-modele', 'light'], ['ordinateur-sombre-avec-modele', 'dark']]) {
  await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme_);
  for (const o of ['Générer', 'Voir les tokens', 'Comparer', 'Token suivant']) {
    await onglet(page, o);
    await auditer(page, `modèle chargé, onglet ${o}, thème ${theme_}`);
  }
  await labo(page).screenshot({ path: path.join(CAPTURES, `${nom}.png`) });
}
await page.evaluate(() => { document.documentElement.dataset.theme = 'light'; });

// Rechargement : le modèle doit venir du cache (OPFS), sans octet du .gguf
const avant = octetsModele();
await page.reload({ waitUntil: 'networkidle' });
await labo(page).scrollIntoViewIfNeeded();
await page.waitForTimeout(1500);
verifier(await labo(page).getByRole('button', { name: 'Charger le modèle (déjà dans le cache)' }).isVisible(), 'libellé « déjà dans le cache » après rechargement');
const second = await charger(page, 'depuis le cache du navigateur');
verifier(octetsModele() === avant, 'aucun octet du .gguf servi au second chargement', `${octetsModele() - avant} octets`);

// ================================================================== 7 : réponses enregistrées
const enregistrement = {
  date: new Date().toISOString().slice(0, 10),
  modele: { nom: MODELE_LOCAL.nom, fichier: MODELE_LOCAL.fichier, sha256: MODELE_LOCAL.sha256 },
  conditions: '',
  generer: {}, tokens: {}, suivant: {}, comparer: {},
};
const vitesses = [];
const tousPrompts = { generer: new Set(), tokens: new Set(), suivant: new Set(), comparer: new Set() };
for (const a of Object.values(ACTIVITES_MODELE_LOCAL)) for (const [f, liste] of Object.entries(a.prompts)) for (const p of liste) tousPrompts[f].add(p);
for (const prompt of tousPrompts.generer) {
  const r = await generer(page, prompt, { temperature: 0.7, maxTokens: 200, graine: 42 });
  if (r.tokParSeconde) vitesses.push(r.tokParSeconde);
  enregistrement.generer[prompt] = { temperature: 0.7, maxTokens: 200, graine: 42, texte: r.texte, tokens: r.tokens, tokParSeconde: r.tokParSeconde, arret: r.arret };
  console.log(`  [générer] ${prompt.slice(0, 60)}… → ${JSON.stringify(r.texte.slice(0, 120))}`);
}
for (const texte of tousPrompts.tokens) enregistrement.tokens[texte] = await tokeniser(page, texte);
for (const texte of tousPrompts.suivant) {
  enregistrement.suivant[texte] = await suivant(page, texte);
  console.log(`  [suivant] ${texte} → ${enregistrement.suivant[texte].slice(0, 4).map((c) => `${JSON.stringify(c.token)} ${(c.p * 100).toFixed(1)} %`).join(', ')}`);
}
for (const prompt of tousPrompts.comparer) {
  const [basse, haute] = await comparer(page, prompt);
  enregistrement.comparer[prompt] = { maxTokens: 60, graine: 42, basse, haute };
  verifier(new Set(basse.textes).size === 1, `Comparer, T = 0 : ${basse.textes.length} tirages identiques`, prompt.slice(0, 50));
  console.log(`  [comparer] T=1,3 : ${new Set(haute.textes).size} réponses différentes sur ${haute.textes.length}`);
}
const version = ctx.browser()?.version() ?? (await page.evaluate(() => navigator.userAgent.match(/Chrome\/([\d.]+)/)?.[1]));
const moyenne = vitesses.length ? vitesses.reduce((a, b) => a + b, 0) / vitesses.length : 0;
enregistrement.conditions = `Chromium ${String(version).split('.')[0]}, ${fils} fil d'exécution, ${os.cpus().length} cœurs ${os.cpus()[0]?.model.replace(/\s+/g, ' ').trim()}, ${moyenne.toFixed(1).replace('.', ',')} tokens par seconde en moyenne`;
verifier(erreursConsole.length === 0, 'aucune exception JavaScript dans la page', erreursConsole.join(' | '));
await ctx.close();

// ================================================================== mesures et captures en mode dégradé
// Annuler pendant un téléchargement ralenti
{
  const c = await lancer();
  const p = await c.newPage();
  await p.route('**/*.gguf', async (route) => { await new Promise((r) => setTimeout(r, 4000)); await route.continue().catch(() => {}); });
  await p.goto(pagePrologue, { waitUntil: 'networkidle' });
  await labo(p).scrollIntoViewIfNeeded();
  await p.waitForTimeout(1000);
  await labo(p).getByRole('button', { name: /^Charger le modèle/ }).click();
  await labo(p).getByRole('button', { name: 'Annuler' }).waitFor();
  await labo(p).locator('progress').waitFor();
  await auditer(p, 'téléchargement en cours');
  await labo(p).screenshot({ path: path.join(CAPTURES, 'ordinateur-clair-telechargement.png') });
  await labo(p).getByRole('button', { name: 'Annuler' }).click();
  await p.waitForFunction(() => document.querySelector('section.modele-local')?.dataset.etat === 'repos', null, { timeout: 20_000 }).catch(() => {});
  verifier(await labo(p).getAttribute('data-etat') === 'repos', 'Annuler interrompt le téléchargement et revient à l\'état initial');
  await c.close();
}
// Modèle absent du serveur → message et réponses enregistrées
{
  modeleAbsent = true;
  const c = await lancer();
  await theme(c, 'dark');
  const p = await c.newPage();
  await p.goto(pagePrologue, { waitUntil: 'networkidle' });
  await labo(p).scrollIntoViewIfNeeded();
  await p.waitForTimeout(1000);
  await labo(p).getByRole('button', { name: /^Charger le modèle/ }).click();
  await p.waitForFunction(() => document.querySelector('section.modele-local')?.dataset.etat === 'degrade', null, { timeout: 60_000 }).catch(() => {});
  const alerte = await labo(p).locator('.modele-local-alerte').innerText().catch(() => '');
  verifier(/ne peut pas tourner ici/.test(alerte), 'modèle absent (404) : message clair et mode dégradé', alerte.replace(/\s+/g, ' ').slice(0, 160));
  await auditer(p, 'mode dégradé (404), thème sombre');
  await labo(p).screenshot({ path: path.join(CAPTURES, 'ordinateur-sombre-degrade-404.png') });
  modeleAbsent = false;
  await c.close();
}
// WebAssembly indisponible (stratégie de sécurité) → réponses enregistrées, sans bouton de chargement
for (const [nom, options, t] of [
  ['ordinateur-clair-sans-wasm', {}, 'light'],
  ['mobile-clair-sans-wasm', { ...devices['Pixel 7'] }, 'light'],
  ['mobile-sombre-sans-wasm', { ...devices['Pixel 7'] }, 'dark'],
]) {
  const c = await lancer(options);
  await theme(c, t);
  await c.addInitScript(() => { delete globalThis.WebAssembly; });
  const p = await c.newPage();
  await p.goto(pagePrologue, { waitUntil: 'networkidle' });
  await labo(p).scrollIntoViewIfNeeded();
  await p.waitForTimeout(1500);
  const etat = await labo(p).getAttribute('data-etat');
  if (nom === 'ordinateur-clair-sans-wasm') verifier(etat === 'degrade' && (await labo(p).getByRole('tab').count()) > 0, 'sans WebAssembly : mode dégradé, onglets des réponses enregistrées');
  const largeur = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  if (nom.startsWith('mobile')) verifier(largeur <= 0, `${nom} : pas de défilement horizontal (${p.viewportSize().width} px)`, `${largeur} px de trop`);
  await labo(p).screenshot({ path: path.join(CAPTURES, `${nom}.png`) });
  await c.close();
}
// Mobile, avec avertissement avant chargement, puis modèle chargé (cache neuf)
for (const t of ['light', 'dark']) {
  const c = await lancer({ ...devices['iPhone 13'], viewport: { width: 375, height: 812 } });
  await theme(c, t);
  const p = await c.newPage();
  await p.goto(pagePrologue, { waitUntil: 'networkidle' });
  await labo(p).scrollIntoViewIfNeeded();
  await p.waitForTimeout(1500);
  if (t === 'light') verifier(/Sur téléphone ou tablette/.test(await labo(p).innerText()), 'mobile : avertissement de taille et de mémoire avant le chargement');
  await labo(p).screenshot({ path: path.join(CAPTURES, `mobile-${t === 'light' ? 'clair' : 'sombre'}-avant-chargement.png`) });
  if (t === 'dark') {
    await charger(p, 'depuis le serveur du livre');
    await tokeniser(p, ACTIVITES_MODELE_LOCAL.prologue.prompts.tokens[0]);
    const largeur = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    verifier(largeur <= 0, 'mobile 375 px avec le modèle : pas de défilement horizontal', `${largeur} px de trop`);
    await labo(p).screenshot({ path: path.join(CAPTURES, 'mobile-sombre-avec-modele.png') });
  }
  await c.close();
}
serveur.close();

// ================================================================== écriture
if (ENREGISTRER) {
  const contenu = `// FICHIER GÉNÉRÉ par \`npm run test:modele-local\` (scripts/test-modele-local.mjs) : ne pas modifier
// à la main. Réponses du vrai modèle aux prompts de ./activites.ts, affichées par <ModeleLocal>
// quand le modèle ne peut pas tourner (mode dégradé).
import type { ReponsesEnregistrees } from '@/components/interactive/modele-local/types';

export const REPONSES_ENREGISTREES: ReponsesEnregistrees | null = ${JSON.stringify(enregistrement, null, 2)};
`;
  fs.writeFileSync(FICHIER_REPONSES, contenu);
  console.log(`\nRéponses enregistrées écrites dans ${FICHIER_REPONSES} (${Object.keys(enregistrement.generer).length} générations, ${Object.keys(enregistrement.tokens).length} découpages, ${Object.keys(enregistrement.suivant).length} tokens suivants, ${Object.keys(enregistrement.comparer).length} comparaisons). Relancez npm run build.`);
}
console.log(`\nMesures : premier chargement ${(premier.duree / 1000).toFixed(1)} s (réseau local), depuis le cache ${(second.duree / 1000).toFixed(1)} s ; génération ${moyenne.toFixed(1)} tok/s en moyenne (${fils} fil).`);
console.log(`Captures : ${CAPTURES}`);
console.log(echecs ? `\n✗ ${echecs} vérification(s) en échec` : '\n✓ Toutes les vérifications passent');
process.exit(echecs ? 1 : 0);
