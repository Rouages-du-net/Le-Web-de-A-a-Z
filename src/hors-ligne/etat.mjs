// BOUTON D'ARRÊT D'URGENCE de la lecture hors ligne (voir « Lire hors ligne » dans README.md).
//
//   'actif'  le site publie son service worker (src/hors-ligne/sw.js) ;
//   'arret'  le site publie à la place, à la même adresse, un service worker qui efface les copies
//            hors ligne et se désinscrit (src/hors-ligne/sw-arret.js), et les pages cessent de l'inscrire.
//
// En cas de problème : remplacer 'actif' par 'arret', pousser sur main. Ne JAMAIS supprimer sw.js du
// serveur à la place : un sw.js introuvable (404) laisse l'ancien service worker en place chez tous.
const REGLAGE = 'actif';

// La variable HORS_LIGNE ne sert qu'aux tests (npm run test:hors-ligne).
export const HORS_LIGNE = process.env.HORS_LIGNE || REGLAGE;
if (!['actif', 'arret'].includes(HORS_LIGNE)) {
  throw new Error(`HORS_LIGNE="${HORS_LIGNE}" inconnu : « actif » ou « arret » (src/hors-ligne/etat.mjs).`);
}
