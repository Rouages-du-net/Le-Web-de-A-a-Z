// Tests de bout en bout du flux « code d'autorisation + PKCE » : un navigateur simulé
// (fetch et un pot de cookies) parcourt les trois serveurs, lancés sur des ports de test.
// Lancement : npm test (les ports 4100, 3100 et 3600 doivent être libres).
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import type { Server } from 'node:http';

process.env.FOURNISSEUR_URL = 'http://localhost:4100';
process.env.PISCINE_URL = 'http://localhost:3100';
process.env.API_URL = 'http://localhost:3600';
// Import après la configuration : config.ts lit ces variables au chargement
const { demarrer } = await import('../src/demarrer.ts');
const { ADRESSES } = await import('../src/config.ts');

let serveurs: Server[] = [];
before(async () => { serveurs = await demarrer(); });
after(() => { for (const s of serveurs) s.close(); });

/** Un navigateur minimal : suit les redirections à la main et garde les cookies par hôte. */
class Navigateur {
  cookies = new Map<string, Map<string, string>>();

  async aller(adresse: string, init: RequestInit = {}): Promise<Response> {
    const url = new URL(adresse);
    const pot = this.cookies.get(url.host) ?? new Map<string, string>();
    const entetes = new Headers(init.headers);
    if (pot.size) entetes.set('cookie', [...pot].map(([n, v]) => `${n}=${v}`).join('; '));
    const reponse = await fetch(url, { ...init, headers: entetes, redirect: 'manual' });
    for (const ligne of reponse.headers.getSetCookie()) {
      const [paire] = ligne.split(';');
      const [nom, ...valeur] = paire.split('=');
      if (/expires=Thu, 01 Jan 1970/i.test(ligne)) pot.delete(nom.trim());
      else pot.set(nom.trim(), valeur.join('='));
    }
    this.cookies.set(url.host, pot);
    return reponse;
  }

  /** Suit les redirections jusqu'à une réponse finale, et renvoie aussi les adresses traversées. */
  async suivre(adresse: string, init: RequestInit = {}) {
    const etapes: string[] = [];
    let reponse = await this.aller(adresse, init);
    while (reponse.status >= 300 && reponse.status < 400) {
      const suivante = new URL(reponse.headers.get('location')!, reponse.url || adresse).href;
      etapes.push(suivante);
      reponse = await this.aller(suivante);
      adresse = suivante;
    }
    return { reponse, etapes, adresse };
  }
}

async function seConnecter(nav: Navigateur, email = 'ines.morel@exemple.fr', motDePasse = 'piscine-2027') {
  const { reponse, adresse } = await nav.suivre(`${ADRESSES.piscine}/connexion`);
  const page = await reponse.text();
  const action = page.match(/action="([^"]+)"/)?.[1];
  assert.ok(action, `formulaire de connexion attendu sur ${adresse}`);
  return nav.suivre(new URL(action, ADRESSES.fournisseur).href, {
    method: 'POST',
    body: new URLSearchParams({ email, motDePasse }),
  });
}

test('le fournisseur publie sa configuration et ses clés publiques', async () => {
  const conf = await (await fetch(`${ADRESSES.fournisseur}/.well-known/openid-configuration`)).json();
  assert.equal(conf.issuer, ADRESSES.fournisseur);
  assert.deepEqual(conf.code_challenge_methods_supported, ['S256']);
  const jwks = await (await fetch(conf.jwks_uri)).json();
  assert.equal(jwks.keys[0].kty, 'RSA');
  assert.equal(jwks.keys[0].d, undefined, 'la clé privée ne doit jamais être publiée');
});

test('la demande d’autorisation contient PKCE (S256), state et nonce', async () => {
  const reponse = await new Navigateur().aller(`${ADRESSES.piscine}/connexion`);
  const vers = new URL(reponse.headers.get('location')!);
  assert.equal(vers.origin, ADRESSES.fournisseur);
  assert.equal(vers.searchParams.get('response_type'), 'code');
  assert.equal(vers.searchParams.get('code_challenge_method'), 'S256');
  assert.match(vers.searchParams.get('code_challenge') ?? '', /^[\w-]{43}$/);
  assert.ok(vers.searchParams.get('state'));
  assert.ok(vers.searchParams.get('nonce'));
});

test('flux complet : connexion, nom affiché, créneaux lus puis réservés via l’API', async () => {
  const nav = new Navigateur();
  const { reponse, etapes } = await seConnecter(nav);
  assert.ok(etapes.some((e) => e.startsWith(`${ADRESSES.piscine}/retour?code=`)), 'retour avec un code');
  assert.match(await reponse.text(), /Bonjour Inès Morel/);

  const creneaux = await nav.suivre(`${ADRESSES.piscine}/creneaux`);
  assert.match(await creneaux.reponse.text(), /Bassin sportif : 2 place/);

  const reservation = await nav.suivre(`${ADRESSES.piscine}/creneaux/1/reservation`, { method: 'POST' });
  assert.match(await reservation.reponse.text(), /Bassin sportif : 1 place\(s\)\s+\(réservé\)/);
});

test('mauvais mot de passe : 401 chez le fournisseur, aucun code émis', async () => {
  const { reponse, etapes } = await seConnecter(new Navigateur(), 'ines.morel@exemple.fr', 'faux');
  assert.equal(reponse.status, 401);
  assert.ok(!etapes.some((e) => e.includes('code=')));
});

test('un state falsifié au retour est refusé', async () => {
  const nav = new Navigateur();
  const { etapes } = await seConnecter(nav);
  const retour = new URL(etapes.find((e) => e.includes('/retour?code='))!);
  // Rejouer le retour avec un autre state, dans une nouvelle tentative de connexion
  await nav.aller(`${ADRESSES.piscine}/connexion`);
  retour.searchParams.set('state', 'state-falsifie');
  const reponse = await nav.aller(retour.href);
  assert.equal(reponse.status, 400);
});

test('le fournisseur refuse d’échanger un code sans le bon code_verifier', async () => {
  const nav = new Navigateur();
  let code = '';
  // On intercepte le code au lieu de laisser la Piscine l'échanger
  const { reponse } = await nav.suivre(`${ADRESSES.piscine}/connexion`);
  const action = (await reponse.text()).match(/action="([^"]+)"/)![1];
  let etape = await nav.aller(new URL(action, ADRESSES.fournisseur).href, {
    method: 'POST', body: new URLSearchParams({ email: 'ines.morel@exemple.fr', motDePasse: 'piscine-2027' }),
  });
  while (!code) {
    const suivante = etape.headers.get('location')!;
    if (suivante.includes('/retour?')) code = new URL(suivante).searchParams.get('code')!;
    else etape = await nav.aller(new URL(suivante, ADRESSES.fournisseur).href);
  }
  const jetons = await fetch(`${ADRESSES.fournisseur}/token`, {
    method: 'POST',
    headers: { authorization: `Basic ${Buffer.from('piscine:secret-de-developpement-piscine').toString('base64')}` },
    body: new URLSearchParams({
      grant_type: 'authorization_code', code, redirect_uri: `${ADRESSES.piscine}/retour`,
      code_verifier: 'un-verificateur-qui-ne-correspond-pas-au-challenge-envoye-1234',
    }),
  });
  assert.equal(jetons.status, 400);
  assert.equal((await jetons.json()).error, 'invalid_grant');
});

test('l’API refuse un appel sans jeton, avec un jeton invalide ou avec un jeton d’identité', async () => {
  const sans = await fetch(`${ADRESSES.api}/creneaux`);
  assert.equal(sans.status, 401);
  assert.match(sans.headers.get('www-authenticate') ?? '', /^Bearer/);
  const invalide = await fetch(`${ADRESSES.api}/creneaux`, { headers: { authorization: 'Bearer abc.def.ghi' } });
  assert.equal(invalide.status, 401);

  // Un vrai jeton d'identité, signé par le fournisseur, récupéré dans l'adresse de déconnexion
  const nav = new Navigateur();
  await seConnecter(nav);
  const sortie = await nav.aller(`${ADRESSES.piscine}/deconnexion`, { method: 'POST' });
  const jetonIdentite = new URL(sortie.headers.get('location')!).searchParams.get('id_token_hint')!;
  const identite = await fetch(`${ADRESSES.api}/creneaux`, { headers: { authorization: `Bearer ${jetonIdentite}` } });
  assert.equal(identite.status, 401, 'audience « piscine » et type JWT : ce n’est pas un jeton d’accès');
});

test('connexion unique : une seconde visite ne redemande pas le mot de passe', async () => {
  const nav = new Navigateur();
  await seConnecter(nav);
  // La Piscine oublie l'utilisateur (cookie de session supprimé) ; le fournisseur, lui, s'en souvient
  nav.cookies.delete(new URL(ADRESSES.piscine).host);
  const { reponse, etapes } = await nav.suivre(`${ADRESSES.piscine}/connexion`);
  assert.ok(!etapes.some((e) => e.includes('/interaction/')), 'aucune page de connexion');
  assert.match(await reponse.text(), /Bonjour Inès Morel/);
});

test('déconnexion : session locale détruite, puis passage par le fournisseur', async () => {
  const nav = new Navigateur();
  await seConnecter(nav);
  const sortie = await nav.aller(`${ADRESSES.piscine}/deconnexion`, { method: 'POST' });
  assert.equal(sortie.status, 303);
  const vers = new URL(sortie.headers.get('location')!);
  assert.equal(vers.origin + vers.pathname, `${ADRESSES.fournisseur}/session/end`);
  assert.ok(vers.searchParams.get('id_token_hint'));
  const accueil = await nav.aller(`${ADRESSES.piscine}/`);
  assert.match(await accueil.text(), /Se connecter avec mon compte citoyen/);
});
