// Outils communs aux scripts qui lisent le site compilé (liens, playgrounds, accessibilité, PDF,
// .zip) : dossier du build et sous-chemin, petit serveur HTTP local.
//
// Variables d'environnement :
//   DIST       dossier du site compilé (par défaut : dist) ;
//   SITE_BASE  sous-chemin sous lequel ce build a été compilé (option `base` d'Astro), ex.
//              /2022-2026 pour l'édition PN 2022 ; par défaut « / ». Le serveur local monte alors
//              le dossier sous ce préfixe, comme en ligne, et les liens « /2022-2026/… » des pages
//              se résolvent dans DIST.
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

/** Dossier du site compilé (absolu). */
export const DIST = path.resolve(process.env.DIST ?? 'dist');

/** Sous-chemin du build, sans barre finale : « / » ou « /2022-2026 » (même règle que src/edition.ts). */
export const BASE = (() => {
  const v = (process.env.SITE_BASE ?? '').trim().replace(/^\/+|\/+$/g, '');
  return v ? `/${v}` : '/';
})();

/** Préfixe d'adresse du build : « » à la racine, « /2022-2026 » sous un sous-chemin. */
export const PREFIXE = BASE === '/' ? '' : BASE;

/**
 * Chemin dans DIST d'un lien absolu du site (« /2022-2026/a/ » → « /a/ »), ou null s'il sort
 * du sous-chemin du build (lien vers une autre édition, ou oubli du préfixe).
 */
export function cheminDansDist(href) {
  if (!PREFIXE) return href;
  if (href === PREFIXE) return '/';
  return href.startsWith(`${PREFIXE}/`) ? href.slice(PREFIXE.length) : null;
}

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.pdf': 'application/pdf',
  '.zip': 'application/zip',
};

/**
 * Sert `dist` sous `prefixe` (« » ou « /2022-2026 ») sur un port libre de localhost. Plusieurs
 * montages possibles : [{ prefixe, dist }, …] (le plus long préfixe d'abord).
 * Renvoie { origine, url, fermer } ; `url` = origine + préfixe du premier montage.
 */
export async function servir(montages = [{ prefixe: PREFIXE, dist: DIST }]) {
  const tries = [...montages].sort((a, b) => b.prefixe.length - a.prefixe.length);
  const serveur = http.createServer((req, res) => {
    const chemin = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const m = tries.find(({ prefixe }) => !prefixe || chemin === prefixe || chemin.startsWith(`${prefixe}/`));
    if (!m) { res.writeHead(404); res.end(); return; }
    let p = path.join(m.dist, chemin.slice(m.prefixe.length) || '/');
    if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html');
    if (!p.startsWith(m.dist) || !fs.existsSync(p)) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] ?? 'application/octet-stream' });
    fs.createReadStream(p).pipe(res);
  });
  await new Promise((ok) => serveur.listen(0, ok));
  const origine = `http://localhost:${serveur.address().port}`;
  return { origine, url: origine + montages[0].prefixe, fermer: () => serveur.close() };
}

/**
 * Nombre d'onglets Chromium ouverts en même temps par les scripts qui parcourent les pages
 * (playgrounds, accessibilité). Variable PW_CONCURRENCE ; par défaut le nombre de cœurs,
 * plafonné à 4. PW_CONCURRENCE=1 retrouve l'ancien parcours page par page.
 */
export const CONCURRENCE = (() => {
  const n = Number.parseInt(process.env.PW_CONCURRENCE ?? '', 10);
  return n >= 1 ? n : Math.min(4, os.availableParallelism());
})();

/**
 * Applique `traiter(element, indice)` à chaque élément, au plus `n` à la fois. Les résultats
 * sont rendus dans l'ordre des éléments (la sortie ne dépend donc pas de la concurrence).
 */
export async function enParallele(elements, n, traiter) {
  const resultats = new Array(elements.length);
  let suivant = 0;
  const ouvrier = async () => {
    while (suivant < elements.length) {
      const i = suivant++;
      resultats[i] = await traiter(elements[i], i);
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(n, elements.length)) }, ouvrier));
  return resultats;
}
