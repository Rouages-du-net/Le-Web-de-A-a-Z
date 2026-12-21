// src/progression.ts — garder la progression sur l'appareil, et la relire avec méfiance
export interface Progression {
  rang: number;
  indicesVus: string[]; // identifiants des étapes dont l'indice a été révélé
}
export const DEPART: Progression = { rang: 0, indicesVus: [] };
const CLE = 'rallye-valmont:progression:v1'; // la version dans la clé : un format changé repart à zéro

/** Une valeur abîmée, d'une ancienne version ou d'un autre parcours redonne le départ. */
export function lireProgression(brut: string | null, ids: readonly string[]): Progression {
  try {
    const p: unknown = JSON.parse(brut ?? 'null');
    if (typeof p !== 'object' || p === null) return DEPART;
    const { rang, indicesVus } = p as Record<string, unknown>;
    if (!Number.isInteger(rang) || (rang as number) < 0 || (rang as number) >= ids.length) return DEPART;
    const vus = Array.isArray(indicesVus) ? indicesVus.filter((id): id is string => ids.includes(id as string)) : [];
    return { rang: rang as number, indicesVus: [...new Set(vus)] };
  } catch {
    return DEPART; // JSON illisible
  }
}

export function chargerProgression(ids: readonly string[]): Progression {
  try {
    return lireProgression(localStorage.getItem(CLE), ids);
  } catch {
    return DEPART; // stockage indisponible (navigation privée, réglages) : le parcours marche quand même
  }
}

export function enregistrerProgression(p: Progression): void {
  try {
    localStorage.setItem(CLE, JSON.stringify(p));
  } catch {
    // non enregistré : la progression vaut pour cette visite
  }
}

/** Demande au navigateur de ne pas effacer nos données sous pression d'espace ; il peut refuser. */
export async function demanderStockageDurable(): Promise<boolean> {
  return (await navigator.storage?.persist?.()) ?? false;
}
