// src/MiseAJour.tsx — prêt hors connexion, ou nouvelle version : l'utilisateur choisit le moment
import { useRegisterSW } from 'virtual:pwa-register/react';

export function MiseAJour() {
  const {
    offlineReady: [pretHorsLigne, setPretHorsLigne],
    needRefresh: [nouvelleVersion, setNouvelleVersion],
    updateServiceWorker,
  } = useRegisterSW();

  return (
    <div role="status" className="bandeau">
      {pretHorsLigne && (
        <p>
          Le parcours est enregistré : il marchera sans réseau.{' '}
          <button type="button" onClick={() => setPretHorsLigne(false)}>
            Compris
          </button>
        </p>
      )}
      {nouvelleVersion && (
        <p>
          Une nouvelle version du parcours est disponible.{' '}
          <button type="button" onClick={() => void updateServiceWorker()}>
            Mettre à jour
          </button>{' '}
          <button type="button" onClick={() => setNouvelleVersion(false)}>
            Plus tard
          </button>
        </p>
      )}
    </div>
  );
}
