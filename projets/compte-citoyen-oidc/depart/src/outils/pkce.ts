// src/outils/pkce.ts : prépare une demande d'autorisation « à la main » (séance 1).
// Lancement : npm run pkce
import { createHash, randomBytes } from 'node:crypto';
import { ADRESSES, CLIENT_PISCINE } from '../config.ts';

const base64url = (octets: Buffer) => octets.toString('base64url');

// 1. Le vérificateur : 32 octets aléatoires, gardés secrets par le client
const verificateur = base64url(randomBytes(32));
// 2. Le défi : l'empreinte SHA-256 du vérificateur, envoyée au fournisseur
const defi = base64url(createHash('sha256').update(verificateur).digest());

const adresse = new URL('/auth', ADRESSES.fournisseur);
adresse.search = new URLSearchParams({
  response_type: 'code',
  client_id: CLIENT_PISCINE.id,
  redirect_uri: `${ADRESSES.piscine}/retour`,
  scope: 'openid email profile creneaux:lecture',
  resource: ADRESSES.api,
  code_challenge: defi,
  code_challenge_method: 'S256',
  state: base64url(randomBytes(16)),
  nonce: base64url(randomBytes(16)),
}).toString();

console.log(`code_verifier : ${verificateur}`);
console.log(`code_challenge : ${defi}`);
console.log(`\nOuvrez cette adresse dans le navigateur :\n${adresse.href}`);
