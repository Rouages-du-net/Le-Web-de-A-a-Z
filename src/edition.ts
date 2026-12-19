// Éditions du livre, choisies au build par deux variables d'environnement :
//   SITE_BASE  sous-chemin du site (base d'Astro), ex. « /2022-2026 » ; « / » par défaut ;
//   EDITION    « courante » (par défaut) ou « archive-2022-2026 ».
// L'édition courante est publiée à la racine et suit le programme national en vigueur ;
// l'édition « PN 2022 » est construite depuis le tag git `pn-2022-2026`, figée, et publiée
// sous /2022-2026/ (voir « Éditions » dans README.md et .github/workflows/deploy.yml).
//
// Ce module est lu par astro.config.mjs (au build) et par le code des pages (dans le navigateur,
// via la constante __WEB_A_Z_EDITION__ injectée par Vite). Il ne dépend de rien d'autre.

export type EditionId = 'courante' | 'archive-2022-2026';

export interface Edition {
  id: EditionId;
  /** édition figée (bandeau « n'évolue plus », noindex, stockage séparé) */
  archive: boolean;
  /** nom du site (en-tête, <title>) */
  titre: string;
  /**
   * Préfixe des clés localStorage de la progression et de l'identité. Vide pour l'édition
   * courante : ses clés (« web-a-z:progress:v2 »…) ne changent pas.
   */
  prefixeStockage: string;
}

export const EDITIONS: Record<EditionId, Edition> = {
  courante: {
    id: 'courante',
    archive: false,
    titre: 'Le Web de A à Z',
    prefixeStockage: '',
  },
  'archive-2022-2026': {
    id: 'archive-2022-2026',
    archive: true,
    titre: 'Le Web de A à Z (PN 2022)',
    prefixeStockage: '2022-2026:',
  },
};

/** Adresse, à la racine du domaine, de l'édition conforme au PN 2022 (lien du bandeau). */
export const CHEMIN_ARCHIVE_PN_2022 = '/2022-2026/';

/** Édition désignée par la valeur de EDITION (vide : courante). Lève une erreur si inconnue. */
export function editionDepuis(valeur: string | undefined): Edition {
  const id = (valeur || 'courante').trim() as EditionId;
  const edition = EDITIONS[id];
  if (!edition) {
    throw new Error(`EDITION="${valeur}" inconnue : valeurs possibles ${Object.keys(EDITIONS).join(', ')}.`);
  }
  return edition;
}

/**
 * Normalise SITE_BASE : « / » si vide, sinon « /segment[/segment…] » sans barre finale
 * (forme attendue par l'option `base` d'Astro). Refuse une adresse complète.
 */
export function baseDepuis(valeur: string | undefined): string {
  const v = (valeur ?? '').trim();
  if (!v || v === '/') return '/';
  if (/^[a-z]+:|^\/\//i.test(v)) throw new Error(`SITE_BASE="${valeur}" : un chemin est attendu (ex. /2022-2026), pas une adresse.`);
  return `/${v.replace(/^\/+|\/+$/g, '')}`;
}

/**
 * Préfixe un lien interne absolu (« /… ») par `base`. Laisse tels quels les liens externes,
 * protocolaires (`//hôte`), relatifs, les ancres seules et les liens déjà préfixés.
 */
export function prefixerLien(href: string, base: string): string {
  if (base === '/' || typeof href !== 'string') return href;
  if (!href.startsWith('/') || href.startsWith('//')) return href;
  if (href === base || href.startsWith(`${base}/`) || href.startsWith(`${base}?`) || href.startsWith(`${base}#`)) {
    return href;
  }
  return `${base}${href}`;
}

/** Retire `base` d'un chemin (« /2022-2026/a/ » → « /a/ ») ; inchangé s'il ne commence pas par base. */
export function retirerBase(chemin: string, base: string): string {
  if (base === '/') return chemin;
  if (chemin === base) return '/';
  return chemin.startsWith(`${base}/`) ? chemin.slice(base.length) : chemin;
}

// ── Dans les pages ─────────────────────────────────────────────────────────────────────
// __WEB_A_Z_EDITION__ est remplacée au build par Vite (option `define` d'astro.config.mjs).
declare const __WEB_A_Z_EDITION__: string | undefined;

/** Édition de ce build (dans les composants et les scripts des pages). */
export const edition: Edition = editionDepuis(
  typeof __WEB_A_Z_EDITION__ === 'string' ? __WEB_A_Z_EDITION__ : undefined,
);
