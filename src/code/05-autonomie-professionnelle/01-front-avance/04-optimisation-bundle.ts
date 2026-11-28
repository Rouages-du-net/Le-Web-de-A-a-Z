// Code des exemples interactifs de la page `05-autonomie-professionnelle/01-front-avance/04-optimisation-bundle.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quelle optimisation est la plus impactante ? */
export const quiz1 = `// Bundle analysis :
// - react + react-dom : 140 Ko
// - moment.js : 320 Ko (utilisé 1 fois pour formater une date)
// - votre code : 80 Ko
// Total : 540 Ko`;

/** Quand le code de la carte est-il téléchargé ? */
export const quiz2 = `import { lazy, Suspense } from 'react';

// Carte.tsx importe une bibliothèque de cartographie lourde
const Carte = lazy(() => import('./Carte'));

export default function PageAgence() {
  return (
    <main>
      <Presentation />   {/* haut de page */}
      <Horaires />
      <Suspense fallback={<p>Chargement de la carte…</p>}>
        <Carte />        {/* tout en bas, à 3 écrans de hauteur */}
      </Suspense>
    </main>
  );
}`;
