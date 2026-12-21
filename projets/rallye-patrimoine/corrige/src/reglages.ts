// src/reglages.ts — les réglages des gestes, gardés sur l'appareil et relus avec méfiance
import { REGLAGES_SECOUSSE } from './secousse.ts';
import type { ReglagesSecousse } from './secousse.ts';

export type Sensibilite = 'faible' | 'moyenne' | 'forte';
export interface Reglages {
  secousse: boolean; // WCAG 2.5.4 : la réponse au mouvement doit pouvoir être désactivée
  sensibilite: Sensibilite;
}
export const REGLAGES_DEFAUT: Reglages = { secousse: true, sensibilite: 'moyenne' };
const CLE = 'rallye-valmont:reglages:v1';

/** Seuils de la secousse selon la sensibilité : plus sensible, c'est un seuil plus bas. */
export function seuilsDe(sensibilite: Sensibilite): ReglagesSecousse {
  const seuil = { faible: 16, moyenne: 12, forte: 8 }[sensibilite];
  return { ...REGLAGES_SECOUSSE, seuil, relache: seuil / 2 };
}

export function lireReglages(brut: string | null): Reglages {
  try {
    const r: unknown = JSON.parse(brut ?? 'null');
    if (typeof r !== 'object' || r === null) return REGLAGES_DEFAUT;
    const { secousse, sensibilite } = r as Record<string, unknown>;
    return {
      secousse: typeof secousse === 'boolean' ? secousse : REGLAGES_DEFAUT.secousse,
      sensibilite: sensibilite === 'faible' || sensibilite === 'moyenne' || sensibilite === 'forte'
        ? sensibilite
        : REGLAGES_DEFAUT.sensibilite,
    };
  } catch {
    return REGLAGES_DEFAUT;
  }
}

export function chargerReglages(): Reglages {
  try {
    return lireReglages(localStorage.getItem(CLE));
  } catch {
    return REGLAGES_DEFAUT;
  }
}

export function enregistrerReglages(r: Reglages): void {
  try {
    localStorage.setItem(CLE, JSON.stringify(r));
  } catch {
    // non enregistrés : valables pour cette visite
  }
}
