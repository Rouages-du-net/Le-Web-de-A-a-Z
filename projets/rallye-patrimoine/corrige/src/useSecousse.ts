// src/useSecousse.ts — écouter le capteur seulement quand il sert : moins de calcul, moins de batterie
import { useEffect, useEffectEvent, useSyncExternalStore } from 'react';
import { analyserMesure, ETAT_SECOUSSE, forceDe, REGLAGES_SECOUSSE } from './secousse.ts';

const abonnerVisibilite = (rappel: () => void) => {
  document.addEventListener('visibilitychange', rappel);
  return () => document.removeEventListener('visibilitychange', rappel);
};

/** Vrai tant que la page est à l'écran (ni onglet caché, ni application en arrière-plan, ni écran éteint). */
export function usePageVisible(): boolean {
  return useSyncExternalStore(abonnerVisibilite, () => document.visibilityState === 'visible');
}

export function useSecousse(actif: boolean, surSecousse: () => void, reglages = REGLAGES_SECOUSSE): void {
  const quandSecousse = useEffectEvent(surSecousse);
  const visible = usePageVisible();
  const ecouter = actif && visible;
  useEffect(() => {
    if (!ecouter) return;
    let etat = ETAT_SECOUSSE;
    const surMouvement = (e: DeviceMotionEvent): void => {
      const force = forceDe(e.acceleration, e.accelerationIncludingGravity);
      if (force === null) return;
      const r = analyserMesure(etat, { force, t: e.timeStamp }, reglages);
      etat = r.etat;
      if (r.secousse) quandSecousse();
    };
    window.addEventListener('devicemotion', surMouvement);
    return () => window.removeEventListener('devicemotion', surMouvement); // le capteur s'arrête avec l'écouteur
  }, [ecouter, reglages]);
}
