// src/mouvement.ts — l'accès au mouvement et la vibration, avec leurs différences entre navigateurs
type AvecPermission = { requestPermission?: () => Promise<'granted' | 'denied'> };

/** À appeler dans un gestionnaire de clic : certains navigateurs demandent la permission (Safari iOS notamment). */
export async function autoriserMouvement(): Promise<boolean> {
  if (!('DeviceMotionEvent' in window)) return false; // aucun capteur exposé
  const Mouvement = DeviceMotionEvent as unknown as AvecPermission;
  if (typeof Mouvement.requestPermission !== 'function') return true; // rien à demander
  try {
    return (await Mouvement.requestPermission()) === 'granted';
  } catch {
    return false; // appelée hors d'un geste de l'utilisateur, ou hors contexte sécurisé
  }
}

/** Un retour haptique quand il existe, jamais le seul retour : Safari iOS n'a pas navigator.vibrate. */
export function vibrer(motif: number | number[] = 60): void {
  if ('vibrate' in navigator) navigator.vibrate(motif);
}
