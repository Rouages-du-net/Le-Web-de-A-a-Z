// src/Installer.tsx — proposer l'installation là où le navigateur le permet, l'expliquer ailleurs
import { useEffect, useState } from 'react';

type InvitationInstallation = Event & { prompt(): Promise<void> }; // BeforeInstallPromptEvent, Chromium seulement

export function estInstallee(): boolean {
  const ios = (navigator as Navigator & { standalone?: boolean }).standalone; // propriété historique de Safari iOS
  return window.matchMedia('(display-mode: standalone)').matches || ios === true;
}

export function Installer() {
  const [invitation, setInvitation] = useState<InvitationInstallation | null>(null);
  const [installee] = useState(estInstallee);

  useEffect(() => {
    const garder = (e: Event): void => {
      e.preventDefault(); // pas de bandeau automatique : on propose l'installation au bon moment
      setInvitation(e as InvitationInstallation);
    };
    window.addEventListener('beforeinstallprompt', garder);
    return () => window.removeEventListener('beforeinstallprompt', garder);
  }, []);

  if (installee) return null;
  if (invitation) {
    return (
      <button type="button" onClick={() => void invitation.prompt().then(() => setInvitation(null))}>
        Installer le parcours sur ce téléphone
      </button>
    );
  }
  // Safari iOS et Firefox n'ont pas d'invitation programmable : on explique le geste
  return (
    <p className="aide">
      Pour garder le parcours sous la main, même sans réseau : sur iPhone, bouton Partager puis « Sur l'écran
      d'accueil » ; sur Android, menu du navigateur puis « Ajouter à l'écran d'accueil » ou « Installer ».
    </p>
  );
}
