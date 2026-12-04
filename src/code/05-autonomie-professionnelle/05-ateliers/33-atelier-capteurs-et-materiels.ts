// Code des exemples interactifs de la page `05-autonomie-professionnelle/05-ateliers/33-atelier-capteurs-et-materiels.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces d'indentation par ligne dans les expressions JSX.

/** Quiz : un analyseur MIDI naïf et la Note On de vélocité nulle. */
export const quizMidi = `function analyserNaif(octets: Uint8Array): 'feu' | null {
  const type = octets[0] & 0xf0;
  if (type === 0x90) return 'feu'; // Note On
  return null;
}

// Le pad du contrôleur envoie ces deux messages, à l'appui puis au relâchement :
const messages = [new Uint8Array([0x90, 36, 100]), new Uint8Array([0x90, 36, 0])];
const feux = messages.map(analyserNaif).filter((c) => c === 'feu').length;
console.log(feux);`;

/** Playground : un microcontrôleur et un contrôleur MIDI simulés (ou réels) pilotent une visualisation par la même couche de commandes. */
export const playgroundPupitre: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Le ciel de la Fête de la science</h1>
  <canvas id="ciel" width="480" height="220" role="img" aria-label="Un ciel nocturne : plus l'intensité est forte, plus il y a d'étoiles"></canvas>
  <p id="etat" role="status">Intensité : 50 %</p>

  <h2>Matériel simulé</h2>
  <div class="simulation">
    <fieldset>
      <legend>Microcontrôleur (port série simulé)</legend>
      <label for="pot">Potentiomètre</label>
      <input type="range" id="pot" min="0" max="1" step="0.001" value="0.5">
      <button type="button" id="bouton">Bouton</button>
    </fieldset>
    <fieldset>
      <legend>Contrôleur MIDI simulé</legend>
      <label for="fader">Potentiomètre CC 1</label>
      <input type="range" id="fader" min="0" max="127" step="1" value="64">
      <button type="button" id="pad">Pad (note 36)</button>
    </fieldset>
  </div>

  <h2>Matériel réel</h2>
  <p>
    <button type="button" id="serie">Connecter une carte (Web Serial)</button>
    <button type="button" id="midi">Connecter un contrôleur MIDI</button>
  </p>

  <h2>Données brutes reçues</h2>
  <ol id="journal" class="journal"></ol>
  <script type="module" src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 40rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  background: #f8fafc;
  color: #0f172a;
}
h1 { font-size: 1.4rem; margin: 0 0 0.75rem; }
h2 { font-size: 1.1rem; margin: 1.25rem 0 0.5rem; }
#ciel { width: 100%; height: auto; display: block; border-radius: 8px; }
.simulation { display: grid; grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr)); gap: 0.75rem; }
fieldset { border: 1px solid #94a3b8; border-radius: 8px; display: grid; gap: 0.5rem; }
button {
  font: inherit;
  padding: 0.4rem 1rem;
  border: none;
  border-radius: 6px;
  background: #1e3a8a;
  color: white;
  cursor: pointer;
}
button:focus-visible, input:focus-visible { outline: 3px solid #b45309; outline-offset: 2px; }
.journal { font-family: ui-monospace, monospace; font-size: 0.85rem; color: #334155; min-height: 6rem; }`,
  '/script.ts': `// ---------- Ce que l'application comprend, quel que soit le matériel ----------
type Commande = { type: 'intensite'; valeur: number } | { type: 'declencher' };

const borner = (x: number): number => Math.min(1, Math.max(0, x));

/** Une ligne du microcontrôleur : « pot:0.537 » ou « bouton:1 ». */
function analyserLigne(ligne: string): Commande | null {
  const [cle, brut] = ligne.trim().split(':');
  const valeur = Number(brut);
  if (cle === 'pot' && brut !== '' && Number.isFinite(valeur)) return { type: 'intensite', valeur: borner(valeur) };
  if (cle === 'bouton' && brut === '1') return { type: 'declencher' };
  return null; // ligne inconnue, relâchement ou ligne coupée : ignorée
}

/** Un message MIDI : un potentiomètre (Control Change) ou un pad (Note On). */
function analyserMidi(octets: Uint8Array, controleur = 1): Commande | null {
  const [statut = 0, donnee1 = 0, donnee2 = 0] = octets;
  const type = statut & 0xf0; // les 4 bits de poids faible portent le canal
  if (type === 0xb0 && donnee1 === controleur) return { type: 'intensite', valeur: donnee2 / 127 };
  // Note On de vélocité 0 : c'est un relâchement, pas un appui
  if (type === 0x90 && donnee2 > 0) return { type: 'declencher' };
  return null;
}

/** Octets → texte. \`stream: true\` garde un caractère accentué coupé entre deux morceaux. */
function decoderTexte(): TransformStream<Uint8Array, string> {
  const decodeur = new TextDecoder();
  return new TransformStream({
    transform(octets, controleur) {
      controleur.enqueue(decodeur.decode(octets, { stream: true }));
    },
  });
}

/** Recompose des lignes à partir de morceaux de texte coupés n'importe où. */
function decouperLignes(): TransformStream<string, string> {
  let reste = '';
  return new TransformStream({
    transform(morceau, controleur) {
      const lignes = (reste + morceau).split('\\n');
      reste = lignes.pop() ?? ''; // le dernier morceau n'est peut-être pas fini
      for (const ligne of lignes) controleur.enqueue(ligne.replace(/\\r$/, ''));
    },
  });
}

/** Lit un flux d'octets (port série réel ou simulé) et transmet les commandes reconnues. */
async function lireCommandes(octets: ReadableStream<Uint8Array>, surCommande: (c: Commande) => void): Promise<void> {
  const lecteur = octets.pipeThrough(decoderTexte()).pipeThrough(decouperLignes()).getReader();
  for (;;) {
    const { value, done } = await lecteur.read();
    if (done) return;
    journaliser('série : ' + value);
    const commande = analyserLigne(value);
    if (commande) surCommande(commande);
  }
}

// ---------- L'application : un ciel étoilé ----------
const ctx = document.querySelector<HTMLCanvasElement>('#ciel')!.getContext('2d')!;
const zoneEtat = document.querySelector<HTMLParagraphElement>('#etat')!;
const journal = document.querySelector<HTMLOListElement>('#journal')!;
const mouvementReduit = window.matchMedia('(prefers-reduced-motion: reduce)');
const etoiles = Array.from({ length: 120 }, (_, i) => ({ x: (i * 97) % 480, y: (i * 53) % 200, seuil: (i * 37 % 120) / 120 }));
let intensite = 0.5;
let bouquet = 0; // instant du dernier feu d'artifice
let annonceEnAttente = 0;

function journaliser(texte: string): void {
  journal.prepend(Object.assign(document.createElement('li'), { textContent: texte }));
  while (journal.children.length > 6) journal.lastElementChild!.remove();
}

function appliquer(commande: Commande): void {
  if (commande.type === 'intensite') {
    intensite = commande.valeur;
    // Annonce différée : un potentiomètre envoie des dizaines de valeurs par seconde
    clearTimeout(annonceEnAttente);
    annonceEnAttente = window.setTimeout(() => {
      zoneEtat.textContent = 'Intensité : ' + Math.round(intensite * 100) + ' %';
    }, 400);
  } else {
    bouquet = performance.now();
    zoneEtat.textContent = 'Feu d’artifice !';
  }
}

function dessiner(t: number): void {
  ctx.fillStyle = '#0b1026';
  ctx.fillRect(0, 0, 480, 220);
  ctx.fillStyle = '#f8fafc';
  for (const e of etoiles) if (e.seuil < intensite) ctx.fillRect(e.x, e.y, 2, 2);
  const age = (t - bouquet) / 1000;
  if (age < 1.2) {
    const rayon = mouvementReduit.matches ? 50 : 10 + age * 70; // sans mouvement : bouquet fixe
    ctx.fillStyle = '#fbbf24';
    for (let k = 0; k < 16; k++) {
      const angle = (k / 16) * Math.PI * 2;
      ctx.fillRect(240 + Math.cos(angle) * rayon, 90 + Math.sin(angle) * rayon, 4, 4);
    }
  }
  requestAnimationFrame(dessiner);
}
requestAnimationFrame(dessiner);

// ---------- Simulation : un faux port série qui découpe ses envois au hasard ----------
let fauxPort!: ReadableStreamDefaultController<Uint8Array>;
const fluxSimule = new ReadableStream<Uint8Array>({ start: (c) => void (fauxPort = c) });
void lireCommandes(fluxSimule, appliquer);

function envoyerDepuisLaCarte(ligne: string): void {
  const octets = new TextEncoder().encode(ligne + '\\n');
  // Un vrai port livre des morceaux de taille quelconque : on fait pareil
  for (let i = 0; i < octets.length; ) {
    const taille = 1 + Math.floor(Math.random() * 6);
    fauxPort.enqueue(octets.slice(i, i + taille));
    i += taille;
  }
}

document.querySelector<HTMLInputElement>('#pot')!.addEventListener('input', (e) => {
  envoyerDepuisLaCarte('pot:' + Number((e.target as HTMLInputElement).value).toFixed(3));
});
const boutonCarte = document.querySelector<HTMLButtonElement>('#bouton')!;
boutonCarte.addEventListener('pointerdown', () => envoyerDepuisLaCarte('bouton:1'));
boutonCarte.addEventListener('pointerup', () => envoyerDepuisLaCarte('bouton:0'));
boutonCarte.addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) envoyerDepuisLaCarte('bouton:1');
});
boutonCarte.addEventListener('keyup', (e) => {
  if (e.key === 'Enter' || e.key === ' ') envoyerDepuisLaCarte('bouton:0');
});

function recevoirMidi(octets: Uint8Array): void {
  journaliser('MIDI : ' + [...octets].map((o) => o.toString(16).padStart(2, '0')).join(' '));
  const commande = analyserMidi(octets);
  if (commande) appliquer(commande);
}
document.querySelector<HTMLInputElement>('#fader')!.addEventListener('input', (e) => {
  recevoirMidi(new Uint8Array([0xb0, 1, Number((e.target as HTMLInputElement).value)]));
});
const pad = document.querySelector<HTMLButtonElement>('#pad')!;
pad.addEventListener('pointerdown', () => recevoirMidi(new Uint8Array([0x90, 36, 100])));
pad.addEventListener('pointerup', () => recevoirMidi(new Uint8Array([0x90, 36, 0]))); // relâchement
pad.addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) recevoirMidi(new Uint8Array([0x90, 36, 100]));
});
pad.addEventListener('keyup', (e) => {
  if (e.key === 'Enter' || e.key === ' ') recevoirMidi(new Uint8Array([0x90, 36, 0]));
});

// ---------- Matériel réel : détecter, demander, expliquer un refus ----------
document.querySelector('#serie')!.addEventListener('click', async () => {
  if (!('serial' in navigator)) {
    zoneEtat.textContent = 'Web Serial est indisponible dans ce navigateur : utilisez la simulation.';
    return;
  }
  try {
    const port = await navigator.serial.requestPort({ filters: [{ usbVendorId: 0x2e8a }] });
    await port.open({ baudRate: 115200 });
    zoneEtat.textContent = 'Carte connectée.';
    await lireCommandes(port.readable!, appliquer);
  } catch (erreur) {
    // Aucun port choisi, ou accès bloqué (comme dans cet aperçu, faute d'autorisation de la page)
    zoneEtat.textContent = 'Connexion impossible : ' + (erreur instanceof Error ? erreur.message : String(erreur));
  }
});

document.querySelector('#midi')!.addEventListener('click', async () => {
  if (!('requestMIDIAccess' in navigator)) {
    zoneEtat.textContent = 'Web MIDI est indisponible dans ce navigateur : utilisez la simulation.';
    return;
  }
  try {
    const acces = await navigator.requestMIDIAccess();
    for (const entree of acces.inputs.values()) entree.onmidimessage = (e) => e.data && recevoirMidi(e.data);
    zoneEtat.textContent = 'Entrées MIDI : ' + ([...acces.inputs.values()].map((e) => e.name).join(', ') || 'aucune');
  } catch (erreur) {
    zoneEtat.textContent = 'Accès MIDI refusé : ' + (erreur instanceof Error ? erreur.message : String(erreur));
  }
});`,
};
