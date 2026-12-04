// Code des exemples interactifs de la page `05-autonomie-professionnelle/05-ateliers/22-atelier-oauth-openid.mdx`.

export const quizDecoder = `// Une première version de la protection de l'API, « plus simple »
import { decodeJwt } from 'jose';

function exigerPortee(portee: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    const jeton = (req.headers.authorization ?? '').replace('Bearer ', '');
    try {
      const contenu = decodeJwt(jeton);           // lit l'en-tête et le contenu du jeton
      if (!String(contenu.scope).split(' ').includes(portee)) return res.sendStatus(403);
      res.locals.sub = contenu.sub;
      next();
    } catch {
      res.sendStatus(401);
    }
  };
}

// Un visiteur fabrique lui-même ce jeton (en-tête {"alg":"none"}, sans signature) :
// base64url({"alg":"none"}) + "." + base64url({"sub":"c-91bd","scope":"creneaux:reservation"}) + "."
// et appelle POST /creneaux/1/reservations avec.`;

export const quizSameSite = `// src/piscine/application.ts : on « durcit » le cookie de session
cookie: { httpOnly: true, sameSite: 'strict', secure: true },

// En local, tout fonctionne (localhost:4000 et localhost:3000 sont le même site).
// En production :
//   fournisseur  https://compte.agglo-exemple.fr
//   piscine      https://piscine.sport-exemple.fr
// Inès clique sur « Se connecter », saisit son mot de passe chez le fournisseur,
// qui la renvoie vers https://piscine.sport-exemple.fr/retour?code=…&state=…`;

// Playground : PKCE et lecture d'un jeton, dans le navigateur
export const playgroundPkce: Record<string, string> = {
  '/index.html': `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <title>PKCE et jetons</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <main>
    <h1>PKCE et jetons, à la main</h1>
    <section aria-labelledby="titre-pkce">
      <h2 id="titre-pkce">1. Le vérificateur et le défi</h2>
      <button type="button" id="generer">Nouveau vérificateur</button>
      <dl>
        <dt>code_verifier (gardé secret par le client)</dt><dd><code id="verificateur">…</code></dd>
        <dt>code_challenge = BASE64URL(SHA-256(verifier))</dt><dd><code id="defi">…</code></dd>
      </dl>
    </section>
    <section aria-labelledby="titre-jeton">
      <h2 id="titre-jeton">2. Décoder un jeton d'accès</h2>
      <label for="jeton">Jeton (JWT)</label>
      <textarea id="jeton" rows="5"></textarea>
      <button type="button" id="decoder">Décoder</button>
      <pre id="contenu" aria-live="polite"></pre>
    </section>
  </main>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body { font-family: system-ui, sans-serif; margin: 1rem; color: #1a1a1a; background: #fff; }
button { font: inherit; padding: 0.4rem 0.9rem; border: 2px solid #1d4ed8; background: #1d4ed8; color: #fff; border-radius: 6px; cursor: pointer; margin: 0.5rem 0; }
button:focus-visible, textarea:focus-visible { outline: 3px solid #92400e; outline-offset: 2px; }
code { word-break: break-all; }
dd { margin: 0 0 0.75rem 0; }
label { display: block; font-weight: 600; }
textarea { width: 100%; font-family: ui-monospace, monospace; font-size: 0.8rem; }
pre { background: #f3f4f6; padding: 0.75rem; white-space: pre-wrap; word-break: break-all; }`,
  '/script.ts': `// base64url : base64 sans « + / = », utilisable tel quel dans une URL
function base64url(octets: Uint8Array): string {
  let binaire = '';
  for (const o of octets) binaire += String.fromCharCode(o);
  return btoa(binaire).replace(/\\+/g, '-').replace(/\\//g, '_').replace(/=+$/, '');
}

async function genererPkce(): Promise<{ verificateur: string; defi: string }> {
  const verificateur = base64url(crypto.getRandomValues(new Uint8Array(32))); // 43 caractères
  const empreinte = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verificateur));
  return { verificateur, defi: base64url(new Uint8Array(empreinte)) };
}

document.querySelector('#generer')!.addEventListener('click', async () => {
  const { verificateur, defi } = await genererPkce();
  document.querySelector('#verificateur')!.textContent = verificateur;
  document.querySelector('#defi')!.textContent = defi;
  console.log('Le fournisseur reçoit le défi maintenant, le vérificateur seulement à l\\'échange du code.');
});

// Décoder n'est PAS vérifier : on lit l'en-tête et le contenu, la signature est ignorée
function decoder(jeton: string): { entete: unknown; contenu: unknown } {
  const [entete, contenu] = jeton.trim().split('.');
  const lire = (partie: string) =>
    JSON.parse(new TextDecoder().decode(Uint8Array.from(
      atob(partie.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))));
  return { entete: lire(entete), contenu: lire(contenu) };
}

const exemple = 'eyJhbGciOiJSUzI1NiIsInR5cCI6ImF0K2p3dCIsImtpZCI6ImNsZS0xIn0.eyJzY29wZSI6ImNyZW5lYXV4OmxlY3R1cmUiLCJjbGllbnRfaWQiOiJwaXNjaW5lIiwianRpIjoiYTRXbzhLWUtQRkYzYklnVTlrcGtrSjNjbFhxdnRFMG9xUkRFYTZxTFA0WiIsInN1YiI6ImMtN2YzYSIsImlhdCI6MTc5NjM0MDAxMCwiZXhwIjoxNzk2MzQwNjEwLCJpc3MiOiJodHRwOi8vbG9jYWxob3N0OjQwMDAiLCJhdWQiOiJodHRwOi8vbG9jYWxob3N0OjM1MDAifQ.BHBebeftzNfC-_N32R2sKpsKUUpPbZIf1JAzY52Q3caHd-uwVBrvzn16-uyiZVebtEcCpUbBmUqBjwhIB72vlSkZke-dICgSipoXNVNKplDcE4JckeGIgHO4_U_mVX9Aw-o_Eygl6XGPqQFVCYAnVBEjcHfpOV-cKoXD3E1z5h4O0zJDfl2w9S6SvqpmUaBr-fgPe1Gzs8agGyRcTsGHya30fBHxnXcKRQPYavyzgzkMqZ5YalgMVpM6bem-rf9cN4IZElNnlaP-N_ZnqPjUfjYFKgTGXRGai5hnZ9Mwr9XZaWqFvJOMTjgzngNgcb-7IAryU877gus99-iCGoSQsA';
const zone = document.querySelector<HTMLTextAreaElement>('#jeton')!;
zone.value = exemple;

document.querySelector('#decoder')!.addEventListener('click', () => {
  const sortie = document.querySelector('#contenu')!;
  try {
    const { entete, contenu } = decoder(zone.value);
    sortie.textContent = JSON.stringify({ entete, contenu }, null, 2);
    const exp = (contenu as { exp?: number }).exp;
    if (exp) console.log('Expire le', new Date(exp * 1000).toLocaleString('fr-FR'));
    console.log('Signature non vérifiée : modifiez le contenu, le décodage marchera toujours.');
  } catch {
    sortie.textContent = 'Ce texte n\\'est pas un JWT lisible.';
  }
});`,
};
