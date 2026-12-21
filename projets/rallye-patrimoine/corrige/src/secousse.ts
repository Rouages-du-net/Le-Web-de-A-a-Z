// src/secousse.ts — reconnaître une secousse dans une suite de mesures, sans capteur : testable
export type Mesure = { force: number; t: number }; // force : accélération hors gravité (m/s²) ; t en ms

export interface ReglagesSecousse {
  seuil: number; // un pic commence au-dessus de ce seuil…
  relache: number; // … et ne se termine qu'en dessous de celui-ci (hystérésis, comme l'atelier 34)
  picsRequis: number;
  fenetreMs: number; // les pics doivent tenir dans cette durée
  reposMs: number; // après une secousse, on attend avant d'en reconnaître une autre
}
export const REGLAGES_SECOUSSE: ReglagesSecousse = { seuil: 12, relache: 6, picsRequis: 3, fenetreMs: 1200, reposMs: 1500 };

export interface EtatSecousse {
  dansUnPic: boolean;
  pics: number[]; // instants de début des pics récents
  derniere: number; // instant de la dernière secousse reconnue
}
export const ETAT_SECOUSSE: EtatSecousse = { dansUnPic: false, pics: [], derniere: -Infinity };

/** Ajoute une mesure ; renvoie le nouvel état, et `secousse: true` à l'instant où une secousse est reconnue. */
export function analyserMesure(etat: EtatSecousse, m: Mesure, r = REGLAGES_SECOUSSE): { etat: EtatSecousse; secousse: boolean } {
  const debutDePic = !etat.dansUnPic && m.force >= r.seuil; // on compte les pics, pas les mesures
  const dansUnPic = etat.dansUnPic ? m.force >= r.relache : debutDePic;
  const pics = etat.pics.filter((t) => m.t - t <= r.fenetreMs); // les pics trop anciens sont oubliés
  if (debutDePic) pics.push(m.t);
  if (pics.length >= r.picsRequis && m.t - etat.derniere >= r.reposMs) {
    return { etat: { dansUnPic, pics: [], derniere: m.t }, secousse: true };
  }
  return { etat: { dansUnPic, pics, derniere: etat.derniere }, secousse: false };
}

type Vecteur = { x: number | null; y: number | null; z: number | null } | null;

/** La force d'un événement devicemotion : sans la gravité si l'appareil la fournit, sinon on la retranche (approximation). */
export function forceDe(sansGravite: Vecteur, avecGravite: Vecteur): number | null {
  const norme = (v: Vecteur): number | null =>
    v && v.x !== null && v.y !== null && v.z !== null ? Math.hypot(v.x, v.y, v.z) : null;
  const n = norme(sansGravite);
  if (n !== null) return n;
  const g = norme(avecGravite);
  return g === null ? null : Math.abs(g - 9.81);
}
