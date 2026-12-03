// Code des exemples interactifs de la page `02-integration-maitrisee/07-heberger-et-reseaux/03-securite-et-chiffrement.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quel fichier déposer sur le serveur ? */
export const quizCles = `$ ssh-keygen -t ed25519 -C "lea@portable"
Your identification has been saved in /home/lea/.ssh/id_ed25519
Your public key has been saved in /home/lea/.ssh/id_ed25519.pub

# Léa veut se connecter par clé à l'hébergement de l'association.
# Le panneau d'administration propose : « Importer une clé ».`;

/** Que faire de cet avertissement ? */
export const quizEmpreinte = `$ ssh lea@ssh.hebergeur.example
@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
@    WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!     @
@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
IT IS POSSIBLE THAT SOMEONE IS DOING SOMETHING NASTY!
...
Host key verification failed.

# Hier encore, la connexion fonctionnait. Vous êtes sur le Wi-Fi d'un café.`;

/** Du chiffre de César à la clé publique */
export const playgroundChiffrement: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"><link rel="stylesheet" href="styles.css"></head>
<body>
  <h1>Du chiffre de César à la clé publique</h1>

  <section aria-labelledby="titre-cesar">
    <h2 id="titre-cesar">1. Symétrique : le chiffre de César</h2>
    <p class="champ"><label for="cesar-texte">Message</label>
      <input id="cesar-texte" value="Rendez-vous a la porte nord"></p>
    <p class="champ"><label for="cesar-cle">Clé (décalage, 0 à 25)</label>
      <input id="cesar-cle" type="number" min="0" max="25" value="7"></p>
    <p>
      <button type="button" id="cesar-chiffrer">Chiffrer</button>
      <button type="button" id="cesar-dechiffrer">Déchiffrer</button>
      <button type="button" id="cesar-force">Essayer les 26 clés</button>
    </p>
    <pre id="cesar-sortie" aria-live="polite"></pre>
  </section>

  <section aria-labelledby="titre-rsa">
    <h2 id="titre-rsa">2. Asymétrique : chiffrer pour quelqu'un</h2>
    <p>Léa génère une paire de clés et publie la clé publique. N'importe qui peut chiffrer pour elle ;
      seule sa clé privée déchiffre.</p>
    <p class="champ"><label for="rsa-texte">Message pour Léa</label>
      <input id="rsa-texte" value="Code du local : 4821"></p>
    <p>
      <button type="button" id="rsa-chiffrer">Chiffrer avec la clé publique</button>
      <button type="button" id="rsa-dechiffrer">Déchiffrer avec la clé privée</button>
    </p>
    <pre id="rsa-sortie" aria-live="polite"></pre>
  </section>

  <section aria-labelledby="titre-signature">
    <h2 id="titre-signature">3. Signer : prouver l'auteur et l'intégrité</h2>
    <p class="champ"><label for="sig-texte">Message signé par l'association</label>
      <input id="sig-texte" value="Programme 2026 : ouverture le 12 juillet"></p>
    <p><button type="button" id="sig-signer">Signer avec la clé privée</button></p>
    <p class="champ"><label for="sig-recu">Message reçu (modifiez-le)</label>
      <input id="sig-recu"></p>
    <p><button type="button" id="sig-verifier">Vérifier avec la clé publique</button></p>
    <pre id="sig-sortie" aria-live="polite"></pre>
  </section>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body { font-family: system-ui, sans-serif; padding: 1rem; background: #f8fafc; color: #1f2937; }
section { border-top: 1px solid #cbd5e1; padding-top: 0.5rem; margin-top: 1rem; }
h2 { font-size: 1.1rem; }
.champ { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center; }
.champ label { min-width: 13rem; }
.champ input { font: inherit; padding: 0.3rem; flex: 1; min-width: 12rem; }
button { font: inherit; padding: 0.3rem 0.8rem; background: #1d4ed8; color: #fff; border: 0; border-radius: 4px; cursor: pointer; margin: 0.15rem 0; }
pre { background: #111827; color: #e5e7eb; padding: 0.5rem; white-space: pre-wrap; word-break: break-all; font-size: 0.8rem; min-height: 1.2rem; }`,
  '/script.ts': `const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

// ---------- 1. César : une seule clé, la même pour chiffrer et déchiffrer ----------
function cesar(texte: string, decalage: number): string {
  return texte.replace(/[a-z]/gi, (lettre) => {
    const base = lettre <= 'Z' ? 65 : 97;   // code de « A » ou de « a »
    return String.fromCharCode(((lettre.charCodeAt(0) - base + decalage) % 26 + 26) % 26 + base);
  });
}

const cleCesar = () => Number($<HTMLInputElement>('cesar-cle').value) % 26;
const sortieCesar = $<HTMLPreElement>('cesar-sortie');
$('cesar-chiffrer').addEventListener('click', () => {
  sortieCesar.textContent = cesar($<HTMLInputElement>('cesar-texte').value, cleCesar());
});
$('cesar-dechiffrer').addEventListener('click', () => {
  sortieCesar.textContent = cesar($<HTMLInputElement>('cesar-texte').value, -cleCesar());
});
$('cesar-force').addEventListener('click', () => {
  // Attaque par force brute : 26 clés possibles seulement.
  const texte = $<HTMLInputElement>('cesar-texte').value;
  sortieCesar.textContent = Array.from({ length: 26 }, (_, k) => k + ' : ' + cesar(texte, -k)).join('\\n');
});

// ---------- Outils : passer d'octets à du texte lisible ----------
const versBase64 = (octets: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(octets)));
const depuisBase64 = (texte: string) => Uint8Array.from(atob(texte), (c) => c.charCodeAt(0));
const encodeur = new TextEncoder();

// ---------- 2. RSA-OAEP : la clé publique chiffre, la clé privée déchiffre ----------
let pairePourLea: CryptoKeyPair;
let dernierChiffre = '';
const sortieRsa = $<HTMLPreElement>('rsa-sortie');

$('rsa-chiffrer').addEventListener('click', async () => {
  const octets = await crypto.subtle.encrypt(
    { name: 'RSA-OAEP' }, pairePourLea.publicKey, encodeur.encode($<HTMLInputElement>('rsa-texte').value));
  dernierChiffre = versBase64(octets);
  sortieRsa.textContent = 'Message chiffré (' + octets.byteLength + ' octets) :\\n' + dernierChiffre;
});
$('rsa-dechiffrer').addEventListener('click', async () => {
  if (!dernierChiffre) { sortieRsa.textContent = "Chiffrez d'abord un message."; return; }
  const octets = await crypto.subtle.decrypt({ name: 'RSA-OAEP' }, pairePourLea.privateKey, depuisBase64(dernierChiffre));
  sortieRsa.textContent = 'Déchiffré par Léa : ' + new TextDecoder().decode(octets);
});

// ---------- 3. ECDSA : la clé privée signe, la clé publique vérifie ----------
let paireAsso: CryptoKeyPair;
let signature: ArrayBuffer | null = null;
const sortieSig = $<HTMLPreElement>('sig-sortie');
const algoSignature = { name: 'ECDSA', hash: 'SHA-256' };

$('sig-signer').addEventListener('click', async () => {
  const message = $<HTMLInputElement>('sig-texte').value;
  signature = await crypto.subtle.sign(algoSignature, paireAsso.privateKey, encodeur.encode(message));
  $<HTMLInputElement>('sig-recu').value = message;
  sortieSig.textContent = 'Signature (' + signature.byteLength + ' octets) : ' + versBase64(signature);
});
$('sig-verifier').addEventListener('click', async () => {
  if (!signature) { sortieSig.textContent = "Signez d'abord un message."; return; }
  const recu = $<HTMLInputElement>('sig-recu').value;
  const valide = await crypto.subtle.verify(algoSignature, paireAsso.publicKey, signature, encodeur.encode(recu));
  sortieSig.textContent = valide
    ? 'Signature valide : le message vient bien du détenteur de la clé privée, et il est intact.'
    : 'Signature INVALIDE : le message a été modifié, ou signé par une autre clé.';
});

// ---------- Génération des clés au chargement ----------
async function demarrer(): Promise<void> {
  pairePourLea = await crypto.subtle.generateKey(
    { name: 'RSA-OAEP', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' },
    true, ['encrypt', 'decrypt']);
  paireAsso = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign', 'verify']);
  const publique = await crypto.subtle.exportKey('spki', pairePourLea.publicKey);
  sortieRsa.textContent = 'Clé publique de Léa (début, en base64) :\\n' + versBase64(publique).slice(0, 120) + '…';
  console.log('Paires de clés générées dans le navigateur ; elles disparaissent au rechargement.');
}
demarrer();`,
};
