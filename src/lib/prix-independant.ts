// Calcul de prix du chapitre 7.2.3 : du revenu visé au coût d'une journée, puis au forfait.
// Fonctions pures, partagées par CalculPrix.tsx, le corrigé du chapitre et
// scripts/test-independant.mjs. Les taux viennent de src/data/independant.ts.
import { ACRE_REDUCTION, TAUX } from '../data/independant.ts';

export type Activite = keyof typeof TAUX;

export interface Hypotheses {
  activite: Activite;
  acre: boolean;
  /** Ce qui doit rester sur l'année, cotisations et frais payés, avant impôt (€) */
  revenu: number;
  /** Frais professionnels de l'année (€) */
  frais: number;
  /** Jours réellement facturés dans l'année */
  joursFactures: number;
  /** Jours estimés pour la mission */
  joursMission: number;
  /** Marge pour les imprévus, en % des jours estimés */
  marge: number;
}

export interface Resultat {
  /** Part du chiffre d'affaires qui part en cotisations et formation (0 à 1) */
  taux: number;
  /** Chiffre d'affaires annuel nécessaire (€) */
  chiffreAffaires: number;
  /** Prix d'une journée facturée (€) */
  journee: number;
  /** Prix de la mission, arrondi à l'euro supérieur */
  forfait: number;
  /** Cotisations et contribution à la formation dues sur ce forfait (€) */
  cotisationsForfait: number;
}

/** L'Acre réduit les cotisations, pas la contribution à la formation professionnelle. */
export function tauxTotal(activite: Activite, acre: boolean): number {
  const { cotisations, cfp } = TAUX[activite];
  return (cotisations * (acre ? 1 - ACRE_REDUCTION / 100 : 1) + cfp) / 100;
}

/** null si une hypothèse rend le calcul impossible (champ vide, négatif, zéro jour facturé). */
export function calculerPrix(h: Hypotheses): Resultat | null {
  const nombres = [h.revenu, h.frais, h.joursFactures, h.joursMission, h.marge];
  if (nombres.some((n) => !Number.isFinite(n) || n < 0) || h.joursFactures === 0) return null;
  const taux = tauxTotal(h.activite, h.acre);
  // Les cotisations se calculent sur tout le chiffre d'affaires, sans déduire les frais :
  // CA − CA × taux − frais = revenu, donc CA = (revenu + frais) / (1 − taux).
  const chiffreAffaires = (h.revenu + h.frais) / (1 - taux);
  const journee = chiffreAffaires / h.joursFactures;
  // toFixed : évite qu'une erreur d'arrondi binaire ne fasse monter le forfait d'un euro
  const forfait = Math.ceil(Number((journee * h.joursMission * (1 + h.marge / 100)).toFixed(6)));
  return { taux, chiffreAffaires, journee, forfait, cotisationsForfait: forfait * taux };
}

/** Jours de travail, marge comprise, qu'un budget donné permet de payer. */
export function joursPourBudget(budget: number, journee: number, marge: number): number {
  return budget / journee / (1 + marge / 100);
}

const format = (decimales: number) =>
  new Intl.NumberFormat('fr-FR', { minimumFractionDigits: decimales, maximumFractionDigits: decimales });
export const euros = (n: number, decimales = 0) => `${format(decimales).format(n)}\u00a0€`;
export const pourcent = (part: number) =>
  `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(part * 100)}\u00a0%`;
export const jours = (n: number) => `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 }).format(n)}\u00a0jours`;
