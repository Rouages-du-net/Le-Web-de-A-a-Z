import { useState } from 'react';
import { ETAPES } from './etapes.ts';

// Point de départ de l'atelier 35. À ajouter au fil des étapes :
// séance 1 : le balayage entre les étapes (gestes.ts, useBalayage.ts) ;
// séance 2 : l'indice en secouant (secousse.ts, useSecousse.ts), la progression gardée, la mise à jour ;
// séance 3 : les réglages (exercice), puis la publication.
export function App() {
  const [rang, setRang] = useState(0);
  const etape = ETAPES[rang];
  const aller = (pas: number): void => setRang((r) => Math.min(ETAPES.length - 1, Math.max(0, r + pas)));

  return (
    <main className="app">
      <header className="barre">
        <h1>Rallye du patrimoine</h1>
        <p>
          Étape {rang + 1} sur {ETAPES.length}
        </p>
      </header>
      <article className="carte" aria-labelledby="titre-etape">
        <h2 id="titre-etape">{etape.titre}</h2>
        <p className="lieu">{etape.lieu}</p>
        <p>{etape.texte}</p>
      </article>
      <nav className="navigation" aria-label="Étapes">
        <button type="button" onClick={() => aller(-1)} disabled={rang === 0}>
          Étape précédente
        </button>
        <button type="button" onClick={() => aller(1)} disabled={rang === ETAPES.length - 1}>
          Étape suivante
        </button>
      </nav>
    </main>
  );
}
