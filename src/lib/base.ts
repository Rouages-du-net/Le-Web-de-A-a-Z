// Liens internes et sous-chemin du site (option `base` d'Astro, variable SITE_BASE au build).
// L'édition courante est à la racine (base « / ») : ces fonctions ne changent alors rien.
// L'édition PN 2022 est servie sous /2022-2026/ : chaque lien « /… » écrit dans le code doit
// passer par withBase(), et chaque chemin lu dans l'adresse (location.pathname) par sansBase()
// avant de servir d'identifiant de progression (identifiants communs aux deux éditions).
import { prefixerLien, retirerBase } from '@/edition';

/** Sous-chemin du site, sans barre finale : « / » ou « /2022-2026 ». */
export const BASE = import.meta.env.BASE_URL.replace(/(.)\/+$/, '$1') || '/';

/** « /progression/ » → « /2022-2026/progression/ » (inchangé à la racine, ou si externe). */
export const withBase = (href: string) => prefixerLien(href, BASE);

/** « /2022-2026/annexes/ » → « /annexes/ » : chemin de page indépendant de l'édition. */
export const sansBase = (chemin: string) => retirerBase(chemin, BASE);
