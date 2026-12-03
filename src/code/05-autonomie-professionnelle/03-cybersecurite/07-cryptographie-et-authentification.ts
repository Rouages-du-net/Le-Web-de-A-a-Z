// Code des exemples interactifs de la page `05-autonomie-professionnelle/03-cybersecurite/07-cryptographie-et-authentification.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quiz : vérifier un HMAC sur un corps JSON réécrit. */
export const quizHmac = `// Le prestataire de paiement envoie :
//   corps       : {"type": "paiement.reussi", "reservationId": 42}
//   X-Signature : HMAC-SHA256(SECRET, corps), en hexadécimal, calculé sur ces octets exacts

app.post('/webhooks/paiement', express.json(), (req, res) => {
  const attendue = createHmac('sha256', SECRET)
    .update(JSON.stringify(req.body))
    .digest('hex');
  if (attendue !== req.get('X-Signature')) return res.status(401).end();
  marquerPayee(req.body.reservationId);
  res.status(204).end();
});`;

/** Playground : un code TOTP calculé dans le navigateur avec Web Crypto. */
export const playgroundTotp: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Un code à usage unique, pas à pas</h1>
  <p>Le serveur et l'application d'authentification partagent un <strong>secret</strong>, transmis
    une seule fois par un QR code. Ensuite, chacun calcule le code de son côté à partir de l'heure.</p>

  <label for="secret">Secret partagé (base32)</label>
  <input id="secret" type="text" spellcheck="false" autocomplete="off">
  <button type="button" id="nouveau">Générer un nouveau secret</button>

  <p>Adresse contenue dans le QR code :</p>
  <p><code id="uri"></code></p>

  <p class="code">Code actuel : <output id="code" for="secret">……</output></p>
  <p>Il change dans <span id="reste">…</span> s.</p>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 34rem;
  margin: 1rem auto;
  padding: 0 1rem;
  color: #0f172a;
  background: #ffffff;
}
h1 { font-size: 1.2rem; }
label { display: block; font-weight: 600; margin-top: 1rem; }
input {
  width: 100%;
  box-sizing: border-box;
  padding: 0.4rem;
  font: 1rem ui-monospace, monospace;
  border: 1px solid #64748b;
  border-radius: 0.3rem;
}
button {
  margin-top: 0.5rem;
  padding: 0.45rem 0.9rem;
  border: none;
  border-radius: 0.3rem;
  background: #1e3a8a;
  color: #ffffff;
  font: inherit;
}
input:focus-visible, button:focus-visible { outline: 3px solid #0f172a; outline-offset: 2px; }
code { word-break: break-all; font-size: 0.85rem; }
.code { font-size: 1.3rem; }
output { font: 700 1.6rem ui-monospace, monospace; letter-spacing: 0.15em; }`,
  '/script.ts': `// --- Le décodage base32 (l'alphabet des secrets TOTP) ---
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

function base32VersOctets(texte: string): Uint8Array {
  const propre = texte.toUpperCase().replace(/[^A-Z2-7]/g, '');
  let bits = '';
  for (const c of propre) bits += ALPHABET.indexOf(c).toString(2).padStart(5, '0');
  const octets = new Uint8Array(Math.floor(bits.length / 8));
  for (let i = 0; i < octets.length; i++) octets[i] = parseInt(bits.slice(i * 8, i * 8 + 8), 2);
  return octets;
}

function octetsVersBase32(octets: Uint8Array): string {
  let bits = '';
  for (const o of octets) bits += o.toString(2).padStart(8, '0');
  let texte = '';
  for (let i = 0; i + 5 <= bits.length; i += 5) texte += ALPHABET[parseInt(bits.slice(i, i + 5), 2)];
  return texte;
}

// --- Le calcul TOTP (RFC 6238) : un HMAC-SHA1 du numéro de la fenêtre de 30 s ---
async function totp(secret: Uint8Array, instantMs: number, chiffres = 6, periode = 30): Promise<string> {
  const compteur = Math.floor(instantMs / 1000 / periode);
  const message = new DataView(new ArrayBuffer(8));
  message.setBigUint64(0, BigInt(compteur)); // entier sur 8 octets, gros-boutiste
  const cle = await crypto.subtle.importKey('raw', secret, { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
  const hmac = new Uint8Array(await crypto.subtle.sign('HMAC', cle, message.buffer));
  const decalage = hmac[hmac.length - 1] & 0x0f; // « troncature dynamique »
  const nombre = new DataView(hmac.buffer).getUint32(decalage) & 0x7fffffff;
  return String(nombre % 10 ** chiffres).padStart(chiffres, '0');
}

// --- Vérification avec les vecteurs de test publiés dans la RFC 6238 ---
const secretRfc = new TextEncoder().encode('12345678901234567890');
totp(secretRfc, 59_000, 8).then((c) => console.assert(c === '94287082', 'Vecteur RFC à 59 s', c));
totp(secretRfc, 1_111_111_109_000, 8).then((c) => {
  console.assert(c === '07081804', 'Vecteur RFC à 1111111109 s', c);
  console.log('Vecteurs de test de la RFC 6238 : vérifiés');
});

// --- L'interface ---
const champ = document.querySelector<HTMLInputElement>('#secret')!;
const sortie = document.querySelector<HTMLOutputElement>('#code')!;
const reste = document.querySelector<HTMLElement>('#reste')!;
const uri = document.querySelector<HTMLElement>('#uri')!;

function nouveauSecret(): void {
  champ.value = octetsVersBase32(crypto.getRandomValues(new Uint8Array(20))); // 160 bits
  rafraichir();
}

async function rafraichir(): Promise<void> {
  const secret = champ.value.toUpperCase().replace(/[^A-Z2-7]/g, '');
  uri.textContent = \`otpauth://totp/Resa-Salles:lea@exemple.fr?secret=\${secret}&issuer=Resa-Salles\`;
  const maintenant = Date.now();
  reste.textContent = String(30 - (Math.floor(maintenant / 1000) % 30));
  sortie.value = secret.length >= 16 ? await totp(base32VersOctets(secret), maintenant) : 'secret trop court';
}

document.querySelector('#nouveau')!.addEventListener('click', nouveauSecret);
champ.addEventListener('input', rafraichir);
setInterval(rafraichir, 1000);
nouveauSecret();`,
};
