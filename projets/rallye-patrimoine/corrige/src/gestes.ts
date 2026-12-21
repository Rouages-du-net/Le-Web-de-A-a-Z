// src/gestes.ts — d'un geste du doigt à une intention, sans DOM ni React : testable
export type Point = { x: number; y: number; t: number }; // t : horodatage en millisecondes
export type Geste = 'suivante' | 'precedente' | null;

export const DISTANCE_MIN = 60; // pixels CSS parcourus horizontalement
export const VITESSE_MIN = 0.2; // pixels par milliseconde : plus lent, c'est une lecture, pas un balayage

/** Classe un geste d'après son point de départ et son point d'arrivée. */
export function classerGeste(debut: Point, fin: Point): Geste {
  const dx = fin.x - debut.x;
  const dy = fin.y - debut.y;
  const duree = Math.max(1, fin.t - debut.t);
  if (Math.abs(dx) < DISTANCE_MIN) return null; // trop court : un appui, un tremblement
  if (Math.abs(dy) > Math.abs(dx)) return null; // surtout vertical : c'est un défilement
  if (Math.abs(dx) / duree < VITESSE_MIN) return null; // trop lent : le doigt suivait le texte
  return dx < 0 ? 'suivante' : 'precedente'; // vers la gauche, la carte suivante arrive de la droite
}
