// tests/fournisseur.test.ts : le fournisseur d'identité fourni fonctionne (état de départ).
// Lancement : npm test (les ports 4100, 3100 et 3600 doivent être libres).
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import type { Server } from 'node:http';

process.env.FOURNISSEUR_URL = 'http://localhost:4100';
process.env.PISCINE_URL = 'http://localhost:3100';
process.env.API_URL = 'http://localhost:3600';
const { demarrer } = await import('../src/demarrer.ts');
const { ADRESSES, CLIENT_PISCINE } = await import('../src/config.ts');

let serveurs: Server[] = [];
before(async () => { serveurs = await demarrer(); });
after(() => { for (const s of serveurs) s.close(); });

const demande = (extra: Record<string, string>) => {
  const url = new URL('/auth', ADRESSES.fournisseur);
  url.search = new URLSearchParams({
    response_type: 'code', client_id: CLIENT_PISCINE.id, redirect_uri: `${ADRESSES.piscine}/retour`,
    scope: 'openid', state: 'etat-de-test', ...extra,
  }).toString();
  return fetch(url, { redirect: 'manual' });
};

test('le document de découverte annonce l’émetteur et PKCE S256', async () => {
  const conf = await (await fetch(`${ADRESSES.fournisseur}/.well-known/openid-configuration`)).json();
  assert.equal(conf.issuer, ADRESSES.fournisseur);
  assert.deepEqual(conf.code_challenge_methods_supported, ['S256']);
});

test('une demande avec PKCE mène à la page de connexion', async () => {
  const reponse = await demande({
    code_challenge: 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM', code_challenge_method: 'S256',
  });
  assert.equal(reponse.status, 303);
  assert.match(reponse.headers.get('location') ?? '', /\/interaction\//);
});

test('une demande sans PKCE est refusée et renvoyée au client avec une erreur', async () => {
  const reponse = await demande({});
  const retour = new URL(reponse.headers.get('location') ?? '', ADRESSES.fournisseur);
  assert.equal(retour.origin + retour.pathname, `${ADRESSES.piscine}/retour`);
  assert.equal(retour.searchParams.get('error'), 'invalid_request');
  assert.equal(retour.searchParams.get('state'), 'etat-de-test');
});
