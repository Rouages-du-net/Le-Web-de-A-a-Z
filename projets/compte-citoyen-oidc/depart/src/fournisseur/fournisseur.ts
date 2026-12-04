// src/fournisseur/fournisseur.ts : le fournisseur d'identité OpenID Connect « Compte citoyen ».
// Il s'appuie sur la bibliothèque certifiée oidc-provider ; on écrit seulement sa configuration
// et la page de connexion. Ne servez jamais ce fichier tel quel en production (clés, secrets).
import express from 'express';
import Provider, { type Configuration, errors } from 'oidc-provider';
import { exportJWK, generateKeyPair } from 'jose';
import { ADRESSES, CLIENT_PISCINE, PORTEES_API } from '../config.ts';
import { trouverCompte, verifierIdentifiants } from './comptes.ts';

export async function creerFournisseur(issuer = ADRESSES.fournisseur) {
  // Clé de signature des jetons, créée au démarrage : redémarrer invalide les jetons émis
  const { privateKey } = await generateKeyPair('RS256', { extractable: true });
  const cleDeSignature = { ...(await exportJWK(privateKey)), kid: 'cle-1', alg: 'RS256', use: 'sig' };

  const configuration: Configuration = {
    clients: [
      {
        client_id: CLIENT_PISCINE.id,
        client_secret: CLIENT_PISCINE.secret,
        redirect_uris: [`${ADRESSES.piscine}/retour`],
        post_logout_redirect_uris: [`${ADRESSES.piscine}/`],
        grant_types: ['authorization_code'],
        response_types: ['code'],
      },
    ],
    jwks: { keys: [cleDeSignature] },
    cookies: { keys: ['cle-cookies-de-developpement'] },
    pkce: { required: () => true },                     // PKCE exigé pour tous les clients
    claims: { openid: ['sub'], email: ['email'], profile: ['name'] },
    conformIdTokenClaims: false,                        // nom et adresse dans le jeton d'identité
    features: {
      devInteractions: { enabled: false },              // on fournit notre propre page de connexion
      resourceIndicators: {
        enabled: true,
        // L'API des créneaux est la seule ressource connue : jetons JWT, 10 minutes
        getResourceServerInfo(_ctx, ressource) {
          if (ressource !== ADRESSES.api) throw new errors.InvalidTarget();
          return {
            scope: PORTEES_API.join(' '),
            audience: ADRESSES.api,
            accessTokenFormat: 'jwt',
            accessTokenTTL: 600,
            jwt: { sign: { alg: 'RS256' } },
          };
        },
      },
    },
    async findAccount(_ctx, sub) {
      const compte = trouverCompte(sub);
      if (!compte) return undefined;
      return {
        accountId: sub,
        async claims() {
          return { sub, email: compte.email, name: compte.nom };
        },
      };
    },
    // Services de la collectivité : consentement donné une fois pour toutes (pas d'écran d'accord)
    async loadExistingGrant(ctx) {
      const { client, session, provider } = ctx.oidc;
      if (!client || !session?.accountId) return undefined;
      const existant = session.grantIdFor(client.clientId);
      if (existant) return provider.Grant.find(existant);
      const accord = new provider.Grant({ clientId: client.clientId, accountId: session.accountId });
      accord.addOIDCScope('openid email profile');
      accord.addResourceScope(ADRESSES.api, PORTEES_API.join(' '));
      await accord.save();
      return accord;
    },
    ttl: {
      AuthorizationCode: 120, // laisse le temps de l'échange à la main (séance 1) ; plus court en production
      Session: 8 * 3600, Interaction: 3600, Grant: 14 * 86400, IdToken: 3600, AccessToken: 600,
    },
    interactions: { url: (_ctx, interaction) => `/interaction/${interaction.uid}` },
  };

  const fournisseur = new Provider(issuer, configuration);
  const app = express();

  app.get('/interaction/:uid', async (req, res) => {
    const details = await fournisseur.interactionDetails(req, res);
    res.type('html').send(pageConnexion(details.uid, String(details.params.client_id)));
  });

  app.post('/interaction/:uid/connexion', express.urlencoded({ extended: false }), async (req, res) => {
    const details = await fournisseur.interactionDetails(req, res);
    const compte = verifierIdentifiants(String(req.body.email ?? ''), String(req.body.motDePasse ?? ''));
    if (!compte) {
      res.status(401).type('html').send(pageConnexion(details.uid, String(details.params.client_id), true));
      return;
    }
    await fournisseur.interactionFinished(req, res, { login: { accountId: compte.sub } }, {
      mergeWithLastSubmission: false,
    });
  });

  app.use(fournisseur.callback()); // toutes les autres adresses : /auth, /token, /jwks…
  return { app, fournisseur };
}

const echapper = (texte: string) =>
  texte.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function pageConnexion(uid: string, client: string, erreur = false): string {
  return `<!doctype html>
<html lang="fr">
<head><meta charset="utf-8"><title>Compte citoyen : connexion</title></head>
<body>
  <main>
    <h1>Compte citoyen</h1>
    <p>Le service « ${echapper(client)} » vous demande de vous connecter.</p>
    ${erreur ? '<p role="alert">Adresse ou mot de passe incorrect.</p>' : ''}
    <form method="post" action="/interaction/${echapper(uid)}/connexion">
      <label>Adresse électronique <input name="email" type="email" autocomplete="username" required></label>
      <label>Mot de passe <input name="motDePasse" type="password" autocomplete="current-password" required></label>
      <button type="submit">Se connecter</button>
    </form>
  </main>
</body>
</html>`;
}
