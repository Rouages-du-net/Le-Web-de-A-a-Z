// Code des exemples interactifs de la page `05-autonomie-professionnelle/06-integrer-l-ia/02-modele-distant-ou-local.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.
//
// Aucun appel réseau, aucune clé : le flux du playground est enregistré (et fictif).

/** Quiz `cle-dans-le-front` : appeler l'API d'un fournisseur depuis le navigateur. */
export const quizCleFront = `// src/resume.ts : composant front d'une application Vite, déployée sur un hébergeur statique
const CLE = import.meta.env.VITE_CLE_IA; // « dans le .env, donc secrète »

export async function resumer(texte: string): Promise<string> {
  const reponse = await fetch('https://api.fournisseur.example/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: \`Bearer \${CLE}\` },
    body: JSON.stringify({
      model: 'modele-exemple',
      messages: [{ role: 'user', content: \`Résume : \${texte}\` }],
    }),
  });
  const json = await reponse.json();
  return json.choices[0].message.content;
}`;

/** Quiz `reessai-sans-limite` : réessayer tout, tout de suite, sans fin. */
export const quizReessai = `async function genererCoute(messages: Message[]): Promise<string> {
  while (true) {
    const reponse = await fetch(URL_MODELE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: \`Bearer \${CLE}\` },
      body: JSON.stringify({ model: MODELE, messages }),
    });
    if (reponse.ok) return (await reponse.json()).choices[0].message.content;
    // « ça finira bien par passer »
  }
}

// Ce matin, 200 utilisateurs cliquent sur « Résumer » en même temps.
// Le fournisseur répond 429 (trop de requêtes) à la plupart des appels.`;

/** Playground : lire un flux de jetons (Server-Sent Events) arrivé en morceaux. */
export const playgroundFlux: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Lire une réponse diffusée</h1>
  <p class="note">Flux <strong>enregistré et fictif</strong>, rejoué morceau par morceau : aucun modèle n'est appelé.</p>
  <button id="rejouer" type="button">Rejouer le flux</button>

  <h2>Lecteur naïf : chaque morceau analysé seul</h2>
  <p><output id="naif" aria-live="off"></output></p>
  <p id="naif-pertes" class="note"></p>

  <h2>Lecteur avec tampon : lignes complètes seulement</h2>
  <p><output id="tampon" aria-live="off"></output></p>
  <p id="tampon-fin" class="note" role="status"></p>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 40rem;
  margin: 1rem auto;
  padding: 0 1rem;
  color: #0f172a;
  background: #ffffff;
}
h1 { font-size: 1.2rem; }
h2 { font-size: 1rem; margin: 1.2rem 0 0.3rem; }
.note { font-size: 0.9rem; }
output {
  display: block;
  min-height: 3rem;
  padding: 0.5rem;
  border: 1px solid #94a3b8;
  border-radius: 0.3rem;
  white-space: pre-wrap;
}
button { font: inherit; padding: 0.3rem 0.8rem; }
button:focus-visible { outline: 3px solid #1e3a8a; outline-offset: 2px; }`,
  '/script.ts': `// Un flux au format des API « chat completions » : des événements Server-Sent Events,
// chacun sur une ligne « data: {...} », séparés par une ligne vide, terminés par « data: [DONE] ».
const jetons = ['Le ', 'festival ', 'ouvre ', 'ses ', 'portes ', 'à ', '18 h. ',
  "L'entrée ", 'B ', 'est ', 'accessible ', 'en ', 'fauteuil.'];
const flux = jetons
  .map((t) => 'data: ' + JSON.stringify({ choices: [{ index: 0, delta: { content: t } }] }) + '\\n\\n')
  .join('') + 'data: [DONE]\\n\\n';
const attendu = jetons.join('');

// Le réseau ne respecte pas les lignes : il livre des MORCEAUX de taille quelconque.
// Ici, des morceaux de 20 à 119 caractères, toujours les mêmes (générateur pseudo-aléatoire fixé).
function decouper(texte: string): string[] {
  const morceaux: string[] = [];
  let graine = 42;
  for (let i = 0; i < texte.length;) {
    graine = (graine * 16807) % 2147483647;
    const taille = 20 + (graine % 100);
    morceaux.push(texte.slice(i, i + taille));
    i += taille;
  }
  return morceaux;
}
const morceaux = decouper(flux);

// --- Lecteur naïf : suppose que chaque morceau contient des lignes entières ---
function lecteurNaif() {
  let pertes = 0;
  return {
    lire(morceau: string): string {
      let texte = '';
      for (const ligne of morceau.split('\\n')) {
        if (!ligne.startsWith('data: ') || ligne === 'data: [DONE]') continue;
        try {
          texte += JSON.parse(ligne.slice(6)).choices[0].delta.content ?? '';
        } catch {
          pertes++; // ligne coupée en deux : JSON invalide, le fragment est perdu
        }
      }
      return texte;
    },
    get pertes() { return pertes; },
  };
}

// --- Lecteur avec tampon : garde le début de ligne jusqu'à l'arrivée de la fin ---
function lecteurTampon() {
  let tampon = '';
  let termine = false;
  return {
    lire(morceau: string): string {
      tampon += morceau;
      let texte = '';
      let fin: number;
      while ((fin = tampon.indexOf('\\n')) >= 0) {
        const ligne = tampon.slice(0, fin);
        tampon = tampon.slice(fin + 1);
        if (!ligne.startsWith('data: ')) continue; // ligne vide entre deux événements
        const donnees = ligne.slice(6);
        if (donnees === '[DONE]') { termine = true; continue; }
        texte += JSON.parse(donnees).choices[0].delta.content ?? '';
      }
      return texte;
    },
    get termine() { return termine; },
  };
}

// --- Vérification hors affichage : le lecteur avec tampon reconstitue tout le texte ---
{
  const l = lecteurTampon();
  const texte = morceaux.map((m) => l.lire(m)).join('');
  console.assert(texte === attendu, 'Le lecteur avec tampon doit reconstituer le texte', texte);
  console.assert(l.termine, 'Le lecteur doit voir [DONE]');
  const n = lecteurNaif();
  const texteNaif = morceaux.map((m) => n.lire(m)).join('');
  console.log(morceaux.length + ' morceaux reçus ; naïf : ' + n.pertes + ' lignes perdues, '
    + texteNaif.length + ' caractères sur ' + attendu.length + ' ; tampon : texte complet.');
}

// --- Rejouer le flux à l'écran, un morceau toutes les 60 ms ---
const sortieNaif = document.querySelector<HTMLOutputElement>('#naif')!;
const sortieTampon = document.querySelector<HTMLOutputElement>('#tampon')!;
const pertesNaif = document.querySelector<HTMLElement>('#naif-pertes')!;
const finTampon = document.querySelector<HTMLElement>('#tampon-fin')!;
let minuteur: number | undefined;

function rejouer(): void {
  clearInterval(minuteur);
  const naif = lecteurNaif();
  const tampon = lecteurTampon();
  sortieNaif.value = '';
  sortieTampon.value = '';
  pertesNaif.textContent = '';
  finTampon.textContent = '';
  let i = 0;
  minuteur = setInterval(() => {
    if (i >= morceaux.length) {
      clearInterval(minuteur);
      pertesNaif.textContent = 'Lignes perdues : ' + naif.pertes + '.';
      finTampon.textContent = tampon.termine ? 'Réponse complète ([DONE] reçu).' : 'Flux interrompu.';
      return;
    }
    sortieNaif.value += naif.lire(morceaux[i]);
    sortieTampon.value += tampon.lire(morceaux[i]);
    i++;
  }, 60);
}

document.querySelector('#rejouer')!.addEventListener('click', rejouer);
rejouer();
`,
};
