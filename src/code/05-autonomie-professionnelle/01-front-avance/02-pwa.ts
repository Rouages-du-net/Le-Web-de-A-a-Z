// Code des exemples interactifs de la page `05-autonomie-professionnelle/01-front-avance/02-pwa.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Que se passe-t-il ? */
export const quiz1 = `// L'utilisateur ouvre votre PWA dans le métro (pas de réseau)
// Le Service Worker a mis en cache :
// - index.html
// - styles.css
// - app.js
// MAIS PAS les données de l'API (/api/utilisateurs)`;

/** Le CSS corrigé n'arrive jamais */
export const quiz2 = `// sw.ts — déployé en septembre, jamais modifié depuis
const CACHE = 'statique-v1';

self.addEventListener('install', (event: ExtendableEvent) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(['/', '/styles.css', '/app.js'])),
  );
});

self.addEventListener('fetch', (event: FetchEvent) => {
  event.respondWith(
    caches.match(event.request).then((cached) => cached ?? fetch(event.request)),
  );
});

// En octobre, vous corrigez un bug dans styles.css et vous redéployez
// (même URL /styles.css, sw.ts inchangé).
// Une utilisatrice qui a visité le site en septembre revient.`;
