// Résultats des revues de diff (composant AICodeReview, format="diff"), gardés dans le navigateur.
//
// Stockage : clé `web-a-z:revues-diff:v1` (édition PN 2022 : `web-a-z:2022-2026:revues-diff:v1`),
// séparée de la progression des quiz. C'est la SOURCE : le composant y écrit le dernier résultat
// de chaque revue, la restauration d'une sauvegarde y écrit aussi. Objet indexé par « chemin#id »
// (chemin de la page sans le sous-chemin de l'édition, `id` explicite de la revue) :
//   { at, trouves, total, fausses, decision, decisionJuste, tentatives, manques? }
// `manques` (index, dans `criteria`, des écarts manqués) est absent des résultats enregistrés
// avant son ajout : le tableau de classe ne compte alors que les résultats qui l'ont.
//
// Sauvegarde : `exportProgress` (progress.ts) recopie ces résultats dans le champ facultatif
// `revuesDiff` du fichier, au même format ; `parseBackup` les relit avec `nettoyerResultats`.
// Une version plus ancienne du site ignore ce champ (elle ne lit que `progress`, `student`,
// `exportedAt`).
//
// Pages déplacées (src/data/chemins-deplaces.ts) : à la lecture du stockage et d'une sauvegarde,
// le chemin de chaque clé suit la table, comme pour les quiz.
import { edition } from '@/edition';
import { CHEMINS_DEPLACES } from '@/data/chemins-deplaces';
import { cheminActuel } from '@/lib/chemins-deplaces';
import { DECISIONS, type Decision } from '@/lib/revue-diff';

/** Dernier résultat d'une revue. */
export interface ResultatRevue {
  /** date de la dernière correction */
  at: string;
  /** écarts (non facultatifs) trouvés */
  trouves: number;
  /** écarts (non facultatifs) de la revue */
  total: number;
  /** lignes signalées sans écart */
  fausses: number;
  decision: Decision;
  /** la décision fait partie des décisions acceptables */
  decisionJuste: boolean;
  /** nombre de corrections demandées pour cette revue */
  tentatives: number;
  /** index (dans `criteria`) des écarts manqués ; absent des résultats anciens */
  manques?: number[];
}

export const CLE_REVUES = `web-a-z:${edition.prefixeStockage}revues-diff:v1`;
/** Événement émis après chaque écriture (ProgressView se met à jour). */
export const REVUES_EVENT = 'web-a-z:revues-diff';
/** Garde-fous de validation (fichiers ramassés, stockage modifié à la main). */
export const REVUES_MAX = 500;
const CLE_MAX = 300;
const NOMBRE_MAX = 999;
const TENTATIVES_MAX = 99_999;
const MANQUES_MAX = 50;
const CLE = /^\/(?:[^#\s?]*\/)?#[A-Za-z0-9_.-]{1,100}$/;
const DECISIONS_VALIDES = new Set<string>(DECISIONS.map((d) => d.valeur));

/** Identifiant d'une revue : « /chemin/de/la/page/#id ». */
export const cleRevue = (chemin: string, id: string) => `${chemin.endsWith('/') ? chemin : `${chemin}/`}#${id}`;

const entier = (v: unknown, min: number, max: number): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max;

/** Valide une entrée ; null si elle est inutilisable. Les champs inconnus sont retirés. */
export function nettoyerResultat(v: unknown): ResultatRevue | null {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return null;
  const r = v as Record<string, unknown>;
  if (typeof r.at !== 'string' || r.at.length > 40 || Number.isNaN(Date.parse(r.at))) return null;
  if (!entier(r.total, 0, NOMBRE_MAX) || !entier(r.trouves, 0, r.total) || !entier(r.fausses, 0, NOMBRE_MAX)) return null;
  if (typeof r.decision !== 'string' || !DECISIONS_VALIDES.has(r.decision) || typeof r.decisionJuste !== 'boolean') return null;
  const resultat: ResultatRevue = {
    at: r.at,
    trouves: r.trouves,
    total: r.total,
    fausses: r.fausses,
    decision: r.decision as Decision,
    decisionJuste: r.decisionJuste,
    tentatives: entier(r.tentatives, 1, TENTATIVES_MAX) ? r.tentatives : 1,
  };
  if (Array.isArray(r.manques) && r.manques.length <= MANQUES_MAX && r.manques.every((i) => entier(i, 0, NOMBRE_MAX))) {
    const manques = [...new Set(r.manques as number[])].sort((a, b) => a - b);
    // cohérence : autant d'écarts manqués que total − trouvés
    if (manques.length === r.total - r.trouves) resultat.manques = manques;
  }
  return resultat;
}

/** Valide un objet « chemin#id » → résultat : entrées invalides retirées, REVUES_MAX au plus. */
export function nettoyerResultats(v: unknown): Record<string, ResultatRevue> {
  const sortie: Record<string, ResultatRevue> = {};
  if (!v || typeof v !== 'object' || Array.isArray(v)) return sortie;
  let n = 0;
  for (const [cle, brut] of Object.entries(v as Record<string, unknown>)) {
    if (n >= REVUES_MAX) break;
    if (cle.length > CLE_MAX || !CLE.test(cle)) continue;
    const r = nettoyerResultat(brut);
    if (r) {
      sortie[cle] = r;
      n++;
    }
  }
  return sortie;
}

/** Deux résultats de la même revue : le plus récent l'emporte ; tentatives : le plus grand compte. */
export function fusionnerResultat(a: ResultatRevue, b: ResultatRevue): ResultatRevue {
  const recent = Date.parse(b.at) > Date.parse(a.at) ? b : a;
  return { ...recent, tentatives: Math.max(a.tentatives, b.tentatives) };
}

/** Réunit deux ensembles de résultats (fonction pure), revue par revue. */
export function fusionnerResultats(
  base: Record<string, ResultatRevue>,
  ajout: Record<string, ResultatRevue>,
): Record<string, ResultatRevue> {
  const sortie = { ...base };
  for (const [cle, r] of Object.entries(ajout)) sortie[cle] = Object.hasOwn(sortie, cle) ? fusionnerResultat(sortie[cle], r) : r;
  return sortie;
}

/**
 * Fait suivre aux clés la table des pages déplacées. Renvoie la MÊME référence si rien ne bouge ;
 * deux résultats qui arrivent sur la même revue sont fusionnés (le plus récent l'emporte).
 */
export function deplacerResultats(
  resultats: Record<string, ResultatRevue>,
  chemins: Record<string, string> = CHEMINS_DEPLACES,
): Record<string, ResultatRevue> {
  if (!Object.keys(chemins).length) return resultats;
  let change = false;
  const sortie: Record<string, ResultatRevue> = {};
  const entrees = Object.entries(resultats).map(([cle, r]) => {
    const diese = cle.indexOf('#');
    const cible = `${cheminActuel(cle.slice(0, diese), { chemins })}${cle.slice(diese)}`;
    if (cible !== cle) change = true;
    return [cle, cible, r] as const;
  });
  if (!change) return resultats;
  // celles déjà à leur place d'abord
  for (const [, cible, r] of [...entrees.filter(([c, t]) => c === t), ...entrees.filter(([c, t]) => c !== t)]) {
    sortie[cible] = Object.hasOwn(sortie, cible) ? fusionnerResultat(sortie[cible], r) : r;
  }
  return sortie;
}

// ── Stockage (navigateur) ──

/** Résultats du navigateur, validés et migrés (pages déplacées : réécrits une fois). */
export function lireResultats(): Record<string, ResultatRevue> {
  let brut: unknown;
  try {
    brut = JSON.parse(localStorage.getItem(CLE_REVUES) ?? '{}');
  } catch {
    return {};
  }
  const lus = nettoyerResultats(brut);
  const resultats = deplacerResultats(lus);
  if (resultats !== lus) ecrireResultats(resultats, false);
  return resultats;
}

/** Remplace tous les résultats du navigateur. */
export function ecrireResultats(resultats: Record<string, ResultatRevue>, prevenir = true) {
  try {
    if (Object.keys(resultats).length) localStorage.setItem(CLE_REVUES, JSON.stringify(resultats));
    else localStorage.removeItem(CLE_REVUES);
  } catch {
    /* navigation privée ou stockage plein : les résultats ne sont pas gardés */
  }
  if (prevenir && typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(REVUES_EVENT));
}

/** Enregistre le dernier résultat d'une revue (le compteur de tentatives augmente). */
export function enregistrerResultat(cle: string, r: Omit<ResultatRevue, 'tentatives'>) {
  const tous = lireResultats();
  tous[cle] = { ...r, tentatives: Math.min((tous[cle]?.tentatives ?? 0) + 1, TENTATIVES_MAX) };
  ecrireResultats(tous);
}

export function effacerResultats() {
  ecrireResultats({});
}

// ── Résumés (« Ma progression », tableau de classe) ──

export interface ResumeRevues {
  /** revues faites (parmi `cles` si donné) */
  faites: number;
  trouves: number;
  total: number;
  fausses: number;
  decisionsJustes: number;
}

/** Totaux sur les revues faites ; `cles` restreint aux revues encore présentes dans le livre. */
export function resumerRevues(resultats: Record<string, ResultatRevue>, cles?: Set<string>): ResumeRevues {
  const resume: ResumeRevues = { faites: 0, trouves: 0, total: 0, fausses: 0, decisionsJustes: 0 };
  for (const [cle, r] of Object.entries(resultats)) {
    if (cles && !cles.has(cle)) continue;
    resume.faites++;
    resume.trouves += r.trouves;
    resume.total += r.total;
    resume.fausses += r.fausses;
    if (r.decisionJuste) resume.decisionsJustes++;
  }
  return resume;
}
