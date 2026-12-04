// src/piscine/application.ts : l'application « Piscine », cliente OpenID Connect du compte citoyen.
// Flux « code d'autorisation » avec PKCE ; les jetons restent sur le serveur, dans la session.
import express from 'express';
import session from 'express-session';
import * as oidc from 'openid-client';
import { ADRESSES, CLIENT_PISCINE } from '../config.ts';
import { pageAccueil, pageCreneaux, pageErreur, type Creneau } from './pages.ts';

declare module 'express-session' {
  interface SessionData {
    connexion?: { verificateur: string; etat: string; nonce: string };
    utilisateur?: { sub: string; nom: string; email: string };
    jetons?: { acces: string; identite: string };
  }
}

const PORTEES = 'openid email profile creneaux:lecture creneaux:reservation';

export async function creerApplicationPiscine() {
  // 1. Découverte : le client lit /.well-known/openid-configuration du fournisseur
  const configuration = await oidc.discovery(
    new URL(ADRESSES.fournisseur),
    CLIENT_PISCINE.id,
    CLIENT_PISCINE.secret,
    undefined,
    { execute: [oidc.allowInsecureRequests] }, // http autorisé en local SEULEMENT
  );

  const app = express();
  app.use(
    session({
      name: 'piscine.sid',
      secret: process.env.SESSION_SECRET ?? 'secret-de-session-de-developpement',
      resave: false,
      saveUninitialized: false,
      // lax : le cookie accompagne le retour depuis le fournisseur (navigation de haut niveau)
      cookie: { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' },
    }),
  );

  app.get('/', (req, res) => {
    res.type('html').send(pageAccueil(req.session.utilisateur));
  });

  // 2. Départ : on prépare les preuves (PKCE, state, nonce) et on redirige vers le fournisseur
  app.get('/connexion', async (req, res) => {
    const verificateur = oidc.randomPKCECodeVerifier();
    const etat = oidc.randomState();
    const nonce = oidc.randomNonce();
    req.session.connexion = { verificateur, etat, nonce };

    const adresse = oidc.buildAuthorizationUrl(configuration, {
      redirect_uri: `${ADRESSES.piscine}/retour`,
      scope: PORTEES,
      resource: ADRESSES.api,                     // le jeton d'accès sera destiné à l'API
      code_challenge: await oidc.calculatePKCECodeChallenge(verificateur),
      code_challenge_method: 'S256',
      state: etat,
      nonce,
    });
    res.redirect(adresse.href);
  });

  // 3. Retour : on échange le code contre les jetons, en vérifiant state, nonce et PKCE
  app.get('/retour', async (req, res) => {
    const attendu = req.session.connexion;
    if (!attendu) {
      res.status(400).type('html').send(pageErreur('Aucune connexion en cours : recommencez.'));
      return;
    }
    try {
      const jetons = await oidc.authorizationCodeGrant(
        configuration,
        new URL(req.originalUrl, ADRESSES.piscine),
        {
          pkceCodeVerifier: attendu.verificateur,
          expectedState: attendu.etat,
          expectedNonce: attendu.nonce,
          idTokenExpected: true,
        },
        { resource: ADRESSES.api }, // redemandé au guichet des jetons (RFC 8707)
      );
      const identite = jetons.claims();
      if (!identite || !jetons.id_token) throw new Error('jeton d’identité absent');

      // Nouvel identifiant de session à la connexion (contre la fixation de session)
      await new Promise<void>((ok, ko) => req.session.regenerate((e) => (e ? ko(e) : ok())));
      req.session.utilisateur = {
        sub: identite.sub,
        nom: String(identite.name ?? ''),
        email: String(identite.email ?? ''),
      };
      req.session.jetons = { acces: jetons.access_token, identite: jetons.id_token };
      res.redirect('/');
    } catch (erreur) {
      console.error('Retour refusé :', erreur instanceof Error ? erreur.message : erreur);
      res.status(400).type('html').send(pageErreur('La connexion a échoué : recommencez.'));
    }
  });

  // 4. Utiliser le jeton d'accès : la page appelle l'API au nom de l'utilisateur
  app.get('/creneaux', async (req, res) => {
    if (!req.session.jetons) {
      res.redirect('/connexion');
      return;
    }
    const reponse = await fetch(`${ADRESSES.api}/creneaux`, {
      headers: { authorization: `Bearer ${req.session.jetons.acces}` },
    });
    if (reponse.status === 401) {
      res.redirect('/connexion'); // jeton expiré : on refait le tour, la session du fournisseur évite le mot de passe
      return;
    }
    const creneaux = (await reponse.json()) as Creneau[];
    res.type('html').send(pageCreneaux(creneaux));
  });

  app.post('/creneaux/:id/reservation', async (req, res) => {
    if (!req.session.jetons) {
      res.redirect('/connexion');
      return;
    }
    const reponse = await fetch(`${ADRESSES.api}/creneaux/${encodeURIComponent(req.params.id)}/reservations`, {
      method: 'POST',
      headers: { authorization: `Bearer ${req.session.jetons.acces}` },
    });
    if (!reponse.ok) {
      res.status(reponse.status).type('html').send(pageErreur('Réservation impossible (créneau complet ou déjà réservé).'));
      return;
    }
    res.redirect(303, '/creneaux');
  });

  // 5. Déconnexion : session locale détruite, puis déconnexion chez le fournisseur
  app.post('/deconnexion', (req, res) => {
    const identite = req.session.jetons?.identite;
    req.session.destroy(() => {
      res.clearCookie('piscine.sid');
      const sortie = oidc.buildEndSessionUrl(configuration, {
        post_logout_redirect_uri: `${ADRESSES.piscine}/`,
        ...(identite ? { id_token_hint: identite } : {}),
      });
      res.redirect(303, sortie.href);
    });
  });

  return app;
}
