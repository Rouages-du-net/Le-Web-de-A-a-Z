import { useEffect, useMemo, useState } from 'react';
import { ETAPES } from './etapes.ts';
import { Installer } from './Installer.tsx';
import { MiseAJour } from './MiseAJour.tsx';
import { autoriserMouvement, vibrer } from './mouvement.ts';
import { chargerProgression, demanderStockageDurable, enregistrerProgression } from './progression.ts';
import { chargerReglages, enregistrerReglages, seuilsDe } from './reglages.ts';
import type { Sensibilite } from './reglages.ts';
import { useBalayage } from './useBalayage.ts';
import { useSecousse } from './useSecousse.ts';

const IDS = ETAPES.map((e) => e.id);

export function App() {
  const [progression, setProgression] = useState(() => chargerProgression(IDS));
  const [reglages, setReglages] = useState(chargerReglages);
  const [mouvementAutorise, setMouvementAutorise] = useState(false);
  const [annonce, setAnnonce] = useState('');
  const { rang, indicesVus } = progression;
  const etape = ETAPES[rang];
  const indiceVisible = indicesVus.includes(etape.id);

  useEffect(() => enregistrerProgression(progression), [progression]);
  useEffect(() => enregistrerReglages(reglages), [reglages]);
  useEffect(() => void demanderStockageDurable(), []);

  const aller = (pas: number): void => {
    const suivant = Math.min(ETAPES.length - 1, Math.max(0, rang + pas));
    if (suivant === rang) return;
    setProgression({ ...progression, rang: suivant });
    setAnnonce(`Étape ${suivant + 1} : ${ETAPES[suivant].titre}`);
  };
  const reveler = (): void => {
    if (indiceVisible) return;
    setProgression({ ...progression, indicesVus: [...indicesVus, etape.id] });
    setAnnonce(`Indice : ${etape.indice}`);
    vibrer();
  };

  const balayage = useBalayage((geste) => aller(geste === 'suivante' ? 1 : -1));
  const seuils = useMemo(() => seuilsDe(reglages.sensibilite), [reglages.sensibilite]);
  useSecousse(mouvementAutorise && reglages.secousse && !indiceVisible, reveler, seuils);

  return (
    <main className="app">
      <header className="barre">
        <h1>Rallye du patrimoine</h1>
        <p>
          Étape {rang + 1} sur {ETAPES.length}
        </p>
      </header>
      <div className="contenu">
        <MiseAJour />
        <article className="carte" aria-labelledby="titre-etape" {...balayage}>
          <h2 id="titre-etape">{etape.titre}</h2>
          <p className="lieu">{etape.lieu}</p>
          <p>{etape.texte}</p>
          <section aria-label="Indice">
            {indiceVisible ? (
              <p className="indice">{etape.indice}</p>
            ) : (
              <button type="button" onClick={reveler}>
                Révéler l’indice
              </button>
            )}
            {reglages.secousse && !mouvementAutorise && !indiceVisible && (
              <button type="button" className="secondaire" onClick={() => void autoriserMouvement().then(setMouvementAutorise)}>
                Activer « secouer pour l’indice »
              </button>
            )}
          </section>
        </article>
        <details className="reglages">
          <summary>Réglages</summary>
          <label>
            <input
              type="checkbox"
              checked={reglages.secousse}
              onChange={(e) => setReglages({ ...reglages, secousse: e.target.checked })}
            />{' '}
            Secouer le téléphone révèle l’indice
          </label>
          <label>
            Sensibilité de la secousse{' '}
            <select
              value={reglages.sensibilite}
              disabled={!reglages.secousse}
              onChange={(e) => setReglages({ ...reglages, sensibilite: e.target.value as Sensibilite })}
            >
              <option value="faible">faible (secousse forte)</option>
              <option value="moyenne">moyenne</option>
              <option value="forte">forte (secousse légère)</option>
            </select>
          </label>
        </details>
        <Installer />
        <p role="status" className="visuellement-cache">
          {annonce}
        </p>
      </div>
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
