// Code des exemples interactifs de la page `04-specialisation/03-deploiement/04-dicp-et-cryptographie.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quiz `dicp-incident` : quels critères sont atteints ? */
export const quizDicp = `Journal d'incident — application de réservation de salles

Lundi 8 h : douze réservations de la semaine ont disparu.
Le compte « secretariat », partagé par trois personnes, a servi à les supprimer
dimanche soir. Le serveur ne journalise que les erreurs : impossible de savoir
qui était connecté, ni depuis où.
Le site est resté en ligne tout le week-end, et aucune donnée n'a été copiée.`;

/** Quiz `hmac-corps-reserialise` : vérifier un HMAC sur un corps JSON réécrit. (venu de 5.3.7) */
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

/** Quiz `iv-fixe` : un IV constant avec AES-GCM. */
export const quizIv = `import { createCipheriv } from 'node:crypto';

const CLE = Buffer.from(process.env.CLE_CHIFFREMENT_B64!, 'base64'); // 32 octets
const IV = Buffer.alloc(12, 0); // « pour simplifier », le même IV à chaque fois

export function chiffrer(texte: string): string {
  const chiffreur = createCipheriv('aes-256-gcm', CLE, IV);
  const chiffre = Buffer.concat([chiffreur.update(texte, 'utf8'), chiffreur.final()]);
  return [chiffreur.getAuthTag().toString('base64'), chiffre.toString('base64')].join(':');
}

// Utilisé pour chiffrer les IBAN de tous les adhérents`;

/** Playground : empreinte SHA-256 et HMAC-SHA-256 avec Web Crypto, vérifiés par des vecteurs de test. */
export const playgroundEmpreintes: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Empreinte et HMAC</h1>

  <label for="message">Message</label>
  <textarea id="message" rows="2" spellcheck="false">{"reservationId": 42, "statut": "payee"}</textarea>

  <label for="cle">Clé secrète (pour le HMAC seulement)</label>
  <input id="cle" type="text" spellcheck="false" autocomplete="off" value="secret-partage-avec-le-prestataire">

  <h2>SHA-256 du message</h2>
  <p>Sans secret : n'importe qui peut la recalculer.</p>
  <p><output id="empreinte" for="message"></output></p>

  <h2>HMAC-SHA-256 du message</h2>
  <p>Avec la clé : seul qui la connaît peut produire cette valeur.</p>
  <p><output id="hmac" for="message cle"></output></p>

  <p id="ecart"></p>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 36rem;
  margin: 1rem auto;
  padding: 0 1rem;
  color: #0f172a;
  background: #ffffff;
}
h1 { font-size: 1.2rem; }
h2 { font-size: 1rem; margin: 1.2rem 0 0.2rem; }
h2 + p { margin: 0 0 0.3rem; font-size: 0.9rem; }
label { display: block; font-weight: 600; margin-top: 0.8rem; }
textarea, input {
  width: 100%;
  box-sizing: border-box;
  padding: 0.4rem;
  font: 0.95rem ui-monospace, monospace;
  border: 1px solid #64748b;
  border-radius: 0.3rem;
}
textarea:focus-visible, input:focus-visible { outline: 3px solid #1e3a8a; outline-offset: 2px; }
output { display: block; font: 0.85rem ui-monospace, monospace; word-break: break-all; }
#ecart { font-size: 0.9rem; }`,
  '/script.ts': `// Web Crypto (crypto.subtle) : les mêmes primitives que node:crypto, dans le navigateur.
const encodeur = new TextEncoder();

function enHex(tampon: ArrayBuffer): string {
  return Array.from(new Uint8Array(tampon), (o) => o.toString(16).padStart(2, '0')).join('');
}

async function sha256(texte: string): Promise<string> {
  return enHex(await crypto.subtle.digest('SHA-256', encodeur.encode(texte)));
}

async function hmacSha256(cle: string, texte: string): Promise<string> {
  const cleCrypto = await crypto.subtle.importKey(
    'raw', encodeur.encode(cle), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'],
  );
  return enHex(await crypto.subtle.sign('HMAC', cleCrypto, encodeur.encode(texte)));
}

// --- Vérification avec des vecteurs de test publiés (FIPS 180-2 pour SHA-256, RFC 4231 pour HMAC) ---
sha256('abc').then((e) => console.assert(
  e === 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad', 'Vecteur SHA-256', e));
hmacSha256('Jefe', 'what do ya want for nothing?').then((h) => {
  console.assert(h === '5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843', 'Vecteur RFC 4231', h);
  console.log('Vecteurs de test SHA-256 et HMAC-SHA-256 : vérifiés');
});

// --- L'interface ---
const message = document.querySelector<HTMLTextAreaElement>('#message')!;
const cle = document.querySelector<HTMLInputElement>('#cle')!;
const sortieEmpreinte = document.querySelector<HTMLOutputElement>('#empreinte')!;
const sortieHmac = document.querySelector<HTMLOutputElement>('#hmac')!;
const ecart = document.querySelector<HTMLElement>('#ecart')!;
const empreinteInitiale = sha256(message.value);

async function rafraichir(): Promise<void> {
  const empreinte = await sha256(message.value);
  sortieEmpreinte.value = empreinte;
  sortieHmac.value = await hmacSha256(cle.value, message.value);
  // Effet avalanche : combien de chiffres hexadécimaux ont changé depuis le message de départ ?
  const depart = await empreinteInitiale;
  const differents = [...empreinte].filter((c, i) => c !== depart[i]).length;
  ecart.textContent = \`Chiffres de l'empreinte différents du message de départ : \${differents} sur 64.\`;
}

message.addEventListener('input', rafraichir);
cle.addEventListener('input', rafraichir);
rafraichir();`,
};
