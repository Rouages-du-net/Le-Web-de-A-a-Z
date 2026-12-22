// Arrêt d'urgence de la lecture hors ligne : ce fichier remplace /sw.js quand src/hors-ligne/etat.mjs
// vaut 'arret'. Chez chaque visiteur, à sa prochaine page ouverte avec du réseau, il efface les
// copies hors ligne et se désinscrit : le site redevient un site sans service worker.
// La progression (localStorage) n'est pas touchée.
//
// À laisser en ligne plusieurs mois : un visiteur qui ne revient qu'en septembre en a besoin aussi.
self.addEventListener('install', () => {
  // Ici, et seulement ici, on n'attend pas la fermeture des onglets : l'ancien code est défectueux.
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const nom of await caches.keys()) {
        if (nom.startsWith('livre-hors-ligne:')) await caches.delete(nom);
      }
      await self.registration.unregister();
      // Pas de rechargement forcé : quelqu'un écrit peut-être dans un exemple. Sans gestionnaire
      // « fetch », les onglets ouverts passent déjà directement par le réseau.
    })(),
  );
});
