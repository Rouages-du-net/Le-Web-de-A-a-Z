// Lecture hors ligne, côté page : inscription du service worker (src/hors-ligne/sw.js) et
// téléchargement d'une partie du livre. Rien n'est téléchargé d'avance : c'est l'étudiant qui
// demande une partie, sur la page « Lire hors ligne ».
//
// La page écrit elle-même dans les caches du service worker (même origine, mêmes noms) : la
// progression et l'annulation n'ont ainsi pas besoin d'échanges de messages.
import { BASE } from '@/lib/base';
import { edition } from '@/edition';

declare const __WEB_A_Z_HORS_LIGNE__: 'actif' | 'arret';

const RACINE = BASE === '/' ? '/' : `${BASE}/`;
const PREFIXE = 'livre-hors-ligne:';
const FICHIERS = `${PREFIXE}fichiers`;
const cachePartie = (id: string) => `${PREFIXE}partie:${id}`;
const EN_TETE = 'X-Empreinte';

export interface Mesure {
  empreinte: string;
  /** place occupée sur l'appareil */
  octets: number;
  /** données à recevoir (compressées), estimées au build */
  transfert: number;
}
export interface PageDuLivre extends Mesure {
  chemin: string;
  titre: string;
}
export interface Partie {
  id: string;
  titre: string;
  pages: PageDuLivre[];
  fichiers: string[];
}
export interface Catalogue {
  version: string;
  parties: Partie[];
  fichiers: Record<string, Mesure>;
}

/** Lecture hors ligne possible dans ce navigateur, sur cette édition ? */
export const horsLignePossible = () =>
  !edition.archive && import.meta.env.PROD && 'serviceWorker' in navigator && 'caches' in window;

export const arretUrgence = () => __WEB_A_Z_HORS_LIGNE__ === 'arret';

async function supprimerCaches(): Promise<void> {
  for (const nom of await caches.keys()) if (nom.startsWith(PREFIXE)) await caches.delete(nom);
}

/** Inscrit le service worker, une fois la page chargée (appelé par toutes les pages). */
export async function demarrer(): Promise<void> {
  if (!horsLignePossible()) return;

  if (arretUrgence()) {
    // Ceinture et bretelles : sw-arret.js fait déjà ce travail. On ne touche qu'à notre service worker.
    for (const inscription of await navigator.serviceWorker.getRegistrations()) {
      if (new URL(inscription.scope).pathname === RACINE) await inscription.unregister();
    }
    return supprimerCaches();
  }

  const premiereVisite = !navigator.serviceWorker.controller;
  await navigator.serviceWorker.register(`${RACINE}sw.js`, { scope: RACINE, updateViaCache: 'none' });
  if (!premiereVisite) return;

  // Cette page a été chargée sans le service worker : on lui demande de l'enregistrer aussi.
  const { active } = await navigator.serviceWorker.ready;
  active?.postMessage({
    type: 'garder',
    page: location.href,
    fichiers: performance.getEntriesByType('resource').map((r) => r.name),
  });
}

// ── Téléchargement ───────────────────────────────────────────────────────────────────────────

export async function lireCatalogue(): Promise<Catalogue> {
  const reponse = await fetch(`${RACINE}hors-ligne.json`, { cache: 'no-cache' });
  if (!reponse.ok) throw new Error(`hors-ligne.json : ${reponse.status}`);
  return reponse.json();
}

interface Tache extends Mesure {
  adresse: string;
  cache: string;
  /** page HTML : l'empreinte est écrite dedans ; sinon elle est calculée sur le contenu */
  page: boolean;
}

export interface Etat {
  /** absente : rien ; partielle : téléchargement interrompu ; ancienne : une nouvelle version existe */
  etat: 'absente' | 'partielle' | 'ancienne' | 'complete';
  /** ce qui reste à recevoir */
  taches: Tache[];
}

const somme = (mesures: Mesure[], cle: 'octets' | 'transfert') => mesures.reduce((n, m) => n + m[cle], 0);
export const aRecevoir = ({ taches }: Etat) => somme(taches, 'transfert');

/** La recherche n'a pas de page : ses fichiers sont rangés dans son propre cache. */
const cacheDesFichiers = (partie: Partie) => (partie.pages.length ? FICHIERS : cachePartie(partie.id));

/** Place occupée par une partie sur l'appareil, fichiers communs compris. */
export const taille = (partie: Partie, { fichiers }: Catalogue) =>
  somme(partie.pages, 'octets') + somme(partie.fichiers.map((f) => fichiers[f]), 'octets');

async function empreinteEnregistree(reponse: Response): Promise<string | undefined> {
  // Page rafraîchie par le service worker lors d'une visite : pas d'en-tête, on lit la balise.
  return reponse.headers.get(EN_TETE) ?? /<meta name="empreinte" content="(\w+)"/.exec(await reponse.text())?.[1];
}

/** Compare ce qui est enregistré avec la version en ligne. */
export async function etatDe(partie: Partie, catalogue: Catalogue): Promise<Etat> {
  const nom = cachePartie(partie.id);
  const existe = await caches.has(nom);
  const taches: Tache[] = [];
  let absentes = 0;

  const verifier = async (cache: string, chemin: string, mesure: Mesure, page: boolean) => {
    const adresse = new URL(RACINE + chemin, location.origin).href;
    const copie = await caches.match(adresse, { cacheName: cache, ignoreVary: true });
    if (copie && (await perime(copie, cache, mesure)) === false) return;
    if (!copie && (page || cache === nom)) absentes++;
    taches.push({ ...mesure, adresse, cache, page });
  };
  for (const page of partie.pages) await verifier(nom, page.chemin, page, true);
  for (const f of partie.fichiers) await verifier(cacheDesFichiers(partie), f, catalogue.fichiers[f], false);

  const etat = !existe ? 'absente' : absentes ? 'partielle' : taches.length ? 'ancienne' : 'complete';
  return { etat, taches };
}

/** Un fichier de /_astro/ a un nom unique par contenu : présent, il est forcément à jour. */
async function perime(copie: Response, cache: string, mesure: Mesure): Promise<boolean> {
  return cache !== FICHIERS && (await empreinteEnregistree(copie)) !== mesure.empreinte;
}

/** Le contenu reçu n'est pas celui annoncé : le site est sans doute en cours de mise à jour. */
export class SiteEnMiseAJour extends Error {}
/** L'hébergeur refuse encore les requêtes (429) après plusieurs attentes. */
export class ServeurSature extends Error {}

const PARALLELE = 2; // l'hébergeur répond 429 aux rafales : peu de fichiers à la fois
const ATTENTES = [2, 4, 8, 16, 30]; // secondes, si le serveur ne dit pas combien attendre (Retry-After)

function patienter(secondes: number, signal: AbortSignal): Promise<void> {
  return new Promise((ok, refuser) => {
    const minuteur = setTimeout(ok, secondes * 1000);
    signal.addEventListener('abort', () => (clearTimeout(minuteur), refuser(signal.reason)), { once: true });
  });
}

/** fetch qui attend et recommence quand le serveur demande de ralentir. */
async function demander(tache: Tache, cache: RequestCache, signal: AbortSignal, ralenti: () => void): Promise<Response> {
  for (const attente of ATTENTES) {
    const reponse = await fetch(tache.adresse, { signal, cache });
    if (reponse.status !== 429 && reponse.status !== 503) return reponse;
    ralenti();
    await patienter(Math.min(Number(reponse.headers.get('Retry-After')) || attente, 60), signal);
  }
  throw new ServeurSature(tache.adresse);
}

async function empreinteDe(contenu: ArrayBuffer, page: boolean): Promise<string | undefined> {
  if (page) return /<meta name="empreinte" content="(\w+)"/.exec(new TextDecoder().decode(contenu))?.[1];
  const hachage = new Uint8Array(await crypto.subtle.digest('SHA-256', contenu));
  return Array.from(hachage, (o) => o.toString(16).padStart(2, '0')).join('').slice(0, 16);
}

async function recevoir(tache: Tache, signal: AbortSignal, ralenti: () => void): Promise<void> {
  // « no-cache » : demander au serveur si la copie du navigateur est à jour ; « reload » : l'ignorer.
  for (const cache of ['no-cache', 'reload'] as const) {
    const reponse = await demander(tache, cache, signal, ralenti);
    if (!reponse.ok) continue;
    const contenu = await reponse.arrayBuffer();
    if ((await empreinteDe(contenu, tache.page)) !== tache.empreinte) continue;
    const headers = new Headers({ [EN_TETE]: tache.empreinte });
    for (const nom of ['Content-Type', 'Date']) headers.set(nom, reponse.headers.get(nom) ?? '');
    signal.throwIfAborted();
    await (await caches.open(tache.cache)).put(tache.adresse, new Response(contenu, { headers }));
    if (tache.page) await (await caches.open(`${PREFIXE}visitees`)).delete(tache.adresse);
    return;
  }
  throw new SiteEnMiseAJour(tache.adresse);
}

/**
 * Télécharge ce qui manque à des parties, deux fichiers à la fois. Interrompu (signal, réseau,
 * page fermée), ce qui est reçu reste enregistré : relancer reprend où l'on en était.
 */
export async function telecharger(
  parties: Partie[],
  catalogue: Catalogue,
  signal: AbortSignal,
  avancement: (recu: number, total: number) => void,
  ralenti: () => void = () => {},
): Promise<void> {
  const taches = new Map<string, Tache>();
  for (const partie of parties) {
    await caches.open(cachePartie(partie.id));
    for (const t of (await etatDe(partie, catalogue)).taches) taches.set(t.adresse, t);
  }
  const total = somme([...taches.values()], 'transfert');
  let recu = 0;
  avancement(0, total);

  const file = [...taches.values()];
  const arret = new AbortController(); // annulation demandée, ou premier échec
  signal.addEventListener('abort', () => arret.abort(), { once: true });
  if (signal.aborted) arret.abort();
  const ouvrier = async () => {
    for (let t = file.shift(); t; t = file.shift()) {
      arret.signal.throwIfAborted();
      await recevoir(t, arret.signal, ralenti);
      avancement((recu += t.transfert), total);
    }
  };
  try {
    await Promise.all(Array.from({ length: PARALLELE }, ouvrier));
  } catch (erreur) {
    arret.abort(); // un fichier a échoué : inutile de continuer les autres
    throw erreur;
  }

  // Pages retirées du livre depuis le téléchargement précédent
  for (const partie of parties) {
    const attendus = new Set([...partie.pages.map((p) => p.chemin), ...partie.fichiers]);
    const cache = await caches.open(cachePartie(partie.id));
    for (const requete of await cache.keys()) {
      if (!attendus.has(new URL(requete.url).pathname.slice(RACINE.length))) await cache.delete(requete);
    }
  }
  nettoyer();
}

export async function supprimer(ids: string[]): Promise<void> {
  for (const id of ids) await caches.delete(cachePartie(id));
  nettoyer();
}

/** Supprime toutes les copies : parties, pages visitées, fichiers. Pas la progression (localStorage). */
export async function toutSupprimer(): Promise<void> {
  for (const nom of await caches.keys()) {
    // le « socle » (page de repli, quelques Ko) appartient au service worker, qui en a encore besoin
    if (nom.startsWith(PREFIXE) && !nom.includes(':socle:')) await caches.delete(nom);
  }
}

const nettoyer = () => navigator.serviceWorker.controller?.postMessage({ type: 'nettoyer' });

/** 1234567 → « 1,2 Mo » */
export function lisible(octets: number): string {
  if (octets >= 1e9) return `${Math.round(octets / 1e9)}\u00a0Go`;
  if (octets < 1e6) return `${Math.max(1, Math.round(octets / 1e3))}\u00a0Ko`;
  const mo = octets / 1e6;
  return `${mo.toLocaleString('fr-FR', { maximumFractionDigits: mo < 10 ? 1 : 0 })}\u00a0Mo`;
}
