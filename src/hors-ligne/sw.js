// Service worker du « Web de A à Z » : lire le livre sans réseau.
//
// C'est un vrai exemple du chapitre « PWA et fonctionnalités natives » : aucune bibliothèque, aucune
// compilation. Le build (src/hors-ligne/integration.mjs) remplace seulement __VERSION__, puis copie
// ce fichier à la racine du site, en /sw.js.
//
// Une stratégie par famille de fichiers :
//   pages HTML        réseau d'abord ; la copie enregistrée si le réseau échoue ou tarde trop ;
//   /_astro/…         cache d'abord : le nom contient une empreinte, le contenu ne change jamais ;
//   /pagefind/…       réseau d'abord, copie en secours (la recherche, si elle a été téléchargée) ;
//   tout le reste     jamais intercepté : modèles, .wasm, PDF, .zip, édition PN 2022, autres sites.
//
// Le téléchargement d'une partie entière est fait par la page « Lire hors ligne »
// (src/lib/hors-ligne.ts), qui écrit dans les mêmes caches.

const VERSION = '__VERSION__'; // change à chaque nouvelle version du livre
const BASE = new URL('./', self.location.href).href; // le dossier de sw.js : sa portée

// Noms des caches, partagés avec src/lib/hors-ligne.ts. Le préfixe évite de toucher aux caches d'un
// autre code du même domaine.
const PREFIXE = 'livre-hors-ligne:';
const SOCLE = `${PREFIXE}socle:${VERSION}`; // page de repli et liste des pages, propres à une version
const VISITEES = `${PREFIXE}visitees`; // dernières pages ouvertes
const PARTIES = `${PREFIXE}partie:`; // un cache par partie téléchargée : la supprimer = supprimer son cache
const FICHIERS = `${PREFIXE}fichiers`; // CSS, JS et images de /_astro/, communs à toutes les pages

const PAGES_VISITEES_MAX = 50;
const DELAI_RESEAU = 3000; // au-delà, on montre la copie si elle existe (réseau du train)

// Dossiers laissés au navigateur : gros fichiers à télécharger, et édition PN 2022 (un autre site,
// sans service worker, rangé dans un sous-dossier de celui-ci).
const IGNORES = ['modeles/', 'telechargements/', 'sae/', '2022-2026/'];

/**
 * fetch, en patientant si l'hébergeur répond 429 (« trop de requêtes ») : il limite les rafales, et
 * toute une salle peut partager la même adresse IP.
 */
async function demander(requete, options) {
  for (const attente of [1000, 3000]) {
    const reponse = await fetch(requete, options);
    if (reponse.status !== 429) return reponse;
    await new Promise((ok) => setTimeout(ok, attente));
  }
  return fetch(requete, options);
}

// ── Installation : seulement la page de repli et la liste des pages (quelques Ko) ────────────────

self.addEventListener('install', (event) => {
  event.waitUntil(installerSocle());
  // Pas de skipWaiting() : la nouvelle version attend la fermeture des onglets ouverts. Ce n'est
  // pas gênant : les pages viennent du réseau, donc sont à jour, même avec l'ancienne version.
});

async function installerSocle() {
  const recus = [];
  for (const nom of ['hors-ligne.html', 'hors-ligne.json']) {
    const adresse = BASE + nom;
    const reponse = await demander(adresse, { cache: 'reload' });
    // Le site est envoyé fichier par fichier : sw.js peut arriver avant ces deux-là. Chacun se
    // termine par la version ; si elle manque, l'installation échoue, l'ancien service worker
    // reste en place et le navigateur réessaiera à la prochaine page.
    const texte = await reponse.clone().text();
    if (!reponse.ok || !texte.includes(VERSION)) throw new Error(`${nom} : pas encore en version ${VERSION}`);
    recus.push([adresse, reponse]);
  }
  const cache = await caches.open(SOCLE);
  for (const [adresse, reponse] of recus) await cache.put(adresse, reponse);
}

// ── Activation : plus aucun onglet n'utilise l'ancienne version, on range ────────────────────────

self.addEventListener('activate', (event) => {
  event.waitUntil(activer());
});

async function activer() {
  for (const nom of await caches.keys()) {
    if (nom.startsWith(`${PREFIXE}socle:`) && nom !== SOCLE) await caches.delete(nom);
  }
  // La requête de la page part pendant que le service worker démarre (utile sur un téléphone lent)
  await self.registration.navigationPreload?.enable();
  // Première visite : contrôler tout de suite la page déjà ouverte
  await self.clients.claim();
  // Sans l'attendre : ce ménage ne doit pas retarder l'affichage de la page
  ramasserMiettes().catch(() => {});
}

// ── Requêtes ─────────────────────────────────────────────────────────────────────────────────────

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(BASE)) return;

  const chemin = request.url.slice(BASE.length).split(/[?#]/)[0];
  if (IGNORES.some((dossier) => chemin.startsWith(dossier)) || chemin.endsWith('.wasm')) return;

  if (request.mode === 'navigate') {
    event.respondWith(servirPage(event));
  } else if (chemin.startsWith('_astro/')) {
    event.respondWith(cacheDAbord(request));
  } else if (chemin.startsWith('pagefind/') || chemin === 'hors-ligne.json' || chemin === 'favicon.svg') {
    event.respondWith(reseauDAbord(request));
  }
  // Pas de respondWith : le navigateur fait la requête comme si le service worker n'existait pas.
});

/** Une page : le réseau d'abord, sa copie si le réseau échoue ou tarde, sinon la page de repli. */
async function servirPage(event) {
  const adresse = adresseDePage(event.request.url);
  const copie = await chercher(adresse);

  const reseau = demanderPage(event, adresse);
  event.waitUntil(reseau.catch(() => {})); // finir d'enregistrer, même si la copie est déjà affichée

  try {
    const reponse = await (copie ? Promise.race([reseau, echouerApres(DELAI_RESEAU)]) : reseau);
    if ((reponse.status >= 500 || reponse.status === 429) && copie) throw new Error('serveur en panne ou saturé');
    return reponse;
  } catch {
    if (!copie) return pageDeRepli();
    event.waitUntil(prevenir(event.resultingClientId, copie));
    return copie;
  }
}

async function demanderPage(event, adresse) {
  let reponse = await event.preloadResponse;
  if (!reponse || reponse.status === 429) reponse = await demander(event.request);
  const type = reponse.headers.get('Content-Type') ?? '';
  if (reponse.ok && type.includes('text/html')) {
    event.waitUntil(rangerPage(adresse, reponse.clone())); // clone : un corps ne se lit qu'une fois
  }
  return reponse;
}

const echouerApres = (ms) => new Promise((_, refuser) => setTimeout(refuser, ms, new Error('trop lent')));

async function pageDeRepli() {
  const repli = await chercher(`${BASE}hors-ligne.html`);
  if (!repli) return Response.error();
  return new Response(repli.body, { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}

/** Dit à la page affichée qu'elle est une copie, et de quand (bandeau « hors ligne »). */
async function prevenir(idClient, copie) {
  const client = await self.clients.get(idClient);
  client?.postMessage({ type: 'copie', date: copie.headers.get('Date') });
}

// Fichiers servis depuis le démarrage de ce service worker : le ménage n'y touche pas.
const servis = new Set();

async function cacheDAbord(request) {
  servis.add(nomDe(request.url));
  const copie = await chercher(request.url);
  if (copie) return copie;
  const reponse = await demander(request);
  if (reponse.ok) await ranger(FICHIERS, request.url, reponse.clone());
  return reponse;
}

async function reseauDAbord(request) {
  try {
    return await fetch(request);
  } catch (erreur) {
    const copie = await chercher(request.url);
    if (copie) return copie;
    throw erreur;
  }
}

// ── Messages des pages ───────────────────────────────────────────────────────────────────────────

self.addEventListener('message', (event) => {
  const { type, page, fichiers } = event.data ?? {};
  // Toute première page ouverte : elle a été chargée avant le service worker, on l'enregistre après coup
  if (type === 'garder') event.waitUntil(garder(page, fichiers).catch(() => {}));
  // Une partie vient d'être supprimée ou mise à jour
  if (type === 'nettoyer') event.waitUntil(ramasserMiettes().catch(() => {}));
});

async function garder(page, fichiers) {
  if (!page.startsWith(BASE)) return;
  const reponse = await demander(page);
  if (reponse.ok && !reponse.redirected) await rangerPage(adresseDePage(page), reponse);
  const utiles = fichiers.filter((f) => f.startsWith(`${BASE}_astro/`) && !f.endsWith('.wasm'));
  await Promise.all(utiles.map((f) => cacheDAbord(new Request(f))));
}

// ── Rangement ────────────────────────────────────────────────────────────────────────────────────

/** Cherche dans tous les caches du livre, sans tenir compte des paramètres (?enseignant=1). */
async function chercher(adresse) {
  for (const nom of await caches.keys()) {
    if (!nom.startsWith(PREFIXE)) continue;
    const copie = await (await caches.open(nom)).match(adresse, { ignoreSearch: true, ignoreVary: true });
    if (copie) return copie;
  }
}

/** « /a/b?x=1#c » et « /a/b » → « /a/b/ » : une seule copie par page. */
function adresseDePage(adresse) {
  const url = new URL(adresse);
  const chemin = /\/$|\.\w+$/.test(url.pathname) ? url.pathname : `${url.pathname}/`;
  return url.origin + chemin;
}

const nomDe = (adresse) => new URL(adresse).pathname.split('/').pop();

async function ranger(nomDuCache, adresse, reponse) {
  try {
    await (await caches.open(nomDuCache)).put(adresse, reponse);
  } catch {
    // Plus de place sur l'appareil : la page s'affiche quand même, elle n'est pas enregistrée.
  }
}

/** Range une page dans la partie téléchargée qui la contient, sinon parmi les pages visitées. */
async function rangerPage(adresse, reponse) {
  for (const nom of await caches.keys()) {
    if (nom.startsWith(PARTIES) && (await (await caches.open(nom)).match(adresse))) {
      return ranger(nom, adresse, reponse);
    }
  }
  const visitees = await caches.open(VISITEES);
  await visitees.delete(adresse); // remise en fin de liste : la plus récente
  await ranger(VISITEES, adresse, reponse);
  const pages = await visitees.keys();
  for (const ancienne of pages.slice(0, -PAGES_VISITEES_MAX)) await visitees.delete(ancienne);
}

/**
 * Supprime de FICHIERS ce que plus aucune page enregistrée ne cite (versions précédentes du site,
 * parties supprimées). On part des pages, puis on suit les fichiers cités par d'autres fichiers.
 */
async function ramasserMiettes() {
  const cacheFichiers = await caches.open(FICHIERS);
  const orphelins = new Map((await cacheFichiers.keys()).map((requete) => [nomDe(requete.url), requete]));
  const aLire = [];

  const lire = async (cache, requete) => {
    const texte = (await (await cache.match(requete))?.text()) ?? '';
    for (const [nom, fichier] of orphelins) {
      if (!texte.includes(nom)) continue;
      orphelins.delete(nom); // cité : on le garde, et on lira à son tour ce qu'il cite
      aLire.push(fichier);
    }
  };

  for (const nom of await caches.keys()) {
    if (nom !== VISITEES && !nom.startsWith(PARTIES)) continue;
    const cache = await caches.open(nom);
    for (const page of await cache.keys()) await lire(cache, page);
  }
  while (aLire.length) await lire(cacheFichiers, aLire.pop());

  for (const [nom, fichier] of orphelins) {
    if (!servis.has(nom)) await cacheFichiers.delete(fichier);
  }
}
