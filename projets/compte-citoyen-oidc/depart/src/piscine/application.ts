// src/piscine/application.ts : l'application « Piscine » (état de départ de l'atelier).
// Séance 2 : la découverte du fournisseur, puis /connexion, /retour, /creneaux et /deconnexion.
import express from 'express';
import session from 'express-session';
import { pageAccueil } from './pages.ts';

declare module 'express-session' {
  interface SessionData {
    connexion?: { verificateur: string; etat: string; nonce: string };
    utilisateur?: { sub: string; nom: string; email: string };
    jetons?: { acces: string; identite: string };
  }
}

export async function creerApplicationPiscine() {
  const app = express();
  app.use(
    session({
      name: 'piscine.sid',
      secret: process.env.SESSION_SECRET ?? 'secret-de-session-de-developpement',
      resave: false,
      saveUninitialized: false,
      cookie: { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' },
    }),
  );

  app.get('/', (req, res) => {
    res.type('html').send(pageAccueil(req.session.utilisateur));
  });

  // À compléter pendant l'atelier.

  return app;
}
