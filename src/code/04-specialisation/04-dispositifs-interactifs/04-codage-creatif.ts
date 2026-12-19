// Code des exemples interactifs de la page `04-specialisation/04-dispositifs-interactifs/04-codage-creatif.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.
//
// Vérifié le 19/12/2026 : sorties de mulberry32 avec Node 22 ; RangeError de
// exponentialRampToValueAtTime(0, …) dans Chromium (Playwright 1.65) ; extrait p5.js
// (p5@2.4.0, lib/p5.esm.min.js depuis jsDelivr) exécuté dans Chromium.

/** Quiz : une graine, des générateurs (sorties vérifiées : true, false, false). */
export const quizGraine = `// mulberry32 : un générateur pseudo-aléatoire à graine
function mulberry32(graine: number): () => number {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const a = mulberry32(42);
const b = mulberry32(42);
const c = mulberry32(43);

const x = a();
console.log(x === b());   // (1)
console.log(x === a());   // (2)
console.log(b() === c()); // (3)`;

/** Quiz : l'aléa tiré à chaque image. */
export const quizAleaBoucle = `const ctx = canvas.getContext('2d')!;

function dessiner(): void {
  ctx.clearRect(0, 0, 400, 400);
  for (let i = 0; i < 30; i++) {
    const x = Math.random() * 380;
    const y = Math.random() * 380;
    ctx.fillStyle = i % 2 ? '#facc15' : '#1e1b4b';
    ctx.fillRect(x, y, 20, 20);
  }
  requestAnimationFrame(dessiner);
}
requestAnimationFrame(dessiner);`;

/** Quiz : une enveloppe qui descend jusqu'à zéro (RangeError vérifiée dans Chromium). */
export const quizRampe = `// Dans l'écouteur de clic du bouton « Jouer »
const audio = new AudioContext();
const t = audio.currentTime;
const osc = audio.createOscillator();
const volume = audio.createGain();

volume.gain.setValueAtTime(0.2, t);
volume.gain.exponentialRampToValueAtTime(0, t + 1);

osc.connect(volume).connect(audio.destination);
osc.start(t);
osc.stop(t + 1);`;

/** Fonctions communes aux playgrounds : hachage d'un texte et générateur à graine. */
const ALEA = `// Un texte (la graine) devient un entier : hachage FNV-1a sur 32 bits
function hacher(texte: string): number {
  let h = 2166136261;
  for (const caractere of texte) {
    h ^= caractere.codePointAt(0)!;
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// mulberry32 : la même graine donne toujours la même suite de nombres dans [0, 1)
function mulberry32(graine: number): () => number {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}`;

const STYLES_COMMUNS = `body {
  font-family: system-ui, sans-serif;
  max-width: 34rem;
  margin: 1.25rem auto;
  padding: 0 1rem;
  background: #f8fafc;
  color: #0f172a;
  line-height: 1.5;
}
h1 { font-size: 1.25rem; margin: 0 0 0.5rem; }
canvas {
  display: block;
  width: 100%;
  border-radius: 8px;
  background: #0f172a;
}
.barre { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: end; margin: 0.75rem 0; }
button, input, select {
  font: inherit;
  padding: 0.35rem 0.7rem;
  border-radius: 6px;
  border: 1px solid #475569;
}
button { background: #4338ca; color: #fff; border-color: #4338ca; cursor: pointer; }
button.discret { background: #fff; color: #312e81; }
button:focus-visible, input:focus-visible, select:focus-visible {
  outline: 3px solid #f97316;
  outline-offset: 2px;
}
label { display: block; font-size: 0.9rem; font-weight: 600; }
.note { color: #334155; font-size: 0.95rem; }`;

/** Playground : une composition générative déterminée par une graine. */
export const playgroundGraine: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Une graine, une composition</h1>
  <form id="formulaire" class="barre">
    <p>
      <label for="graine">Graine</label>
      <input id="graine" value="mmi-2027" autocomplete="off" spellcheck="false">
    </p>
    <button type="submit">Dessiner</button>
    <button type="button" id="hasard" class="discret">Graine au hasard</button>
  </form>
  <canvas id="toile" role="img" aria-label="Composition générée"></canvas>
  <p id="legende" class="note"></p>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `${STYLES_COMMUNS}
canvas { aspect-ratio: 1; }`,
  '/script.ts': `${ALEA}

// Palettes : la première couleur sert de fond
const PALETTES: string[][] = [
  ['#1e1b4b', '#f97316', '#facc15', '#38bdf8', '#f8fafc'],
  ['#052e16', '#84cc16', '#fde047', '#f472b6', '#ecfccb'],
  ['#0f172a', '#e11d48', '#a78bfa', '#2dd4bf', '#fefce8'],
];

const TAILLE = 480; // en pixels CSS
const toile = document.querySelector<HTMLCanvasElement>('#toile')!;
const ctx = toile.getContext('2d')!;
const champ = document.querySelector<HTMLInputElement>('#graine')!;
const legende = document.querySelector<HTMLParagraphElement>('#legende')!;

// Tampon à la densité de l'écran, dessin en pixels CSS (voir 4.4.1)
const ratio = window.devicePixelRatio || 1;
toile.width = TAILLE * ratio;
toile.height = TAILLE * ratio;
ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

function dessiner(graine: string): void {
  // TOUT l'aléa de la composition vient de ce générateur : même graine, même image
  const alea = mulberry32(hacher(graine));
  const entre = (min: number, max: number) => min + alea() * (max - min);
  const choisir = <T,>(liste: T[]): T => liste[Math.floor(alea() * liste.length)];

  const [fond, ...couleurs] = choisir(PALETTES);
  ctx.fillStyle = fond;
  ctx.fillRect(0, 0, TAILLE, TAILLE);

  const n = Math.floor(entre(6, 12)); // cellules par côté
  const c = TAILLE / n;
  let arcs = 0;
  let disques = 0;
  ctx.lineCap = 'round';

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const x = i * c;
      const y = j * c;
      if (alea() < 0.12) {
        // Une cellule sur huit environ : un disque
        ctx.fillStyle = choisir(couleurs);
        ctx.beginPath();
        ctx.arc(x + c / 2, y + c / 2, c * entre(0.15, 0.35), 0, Math.PI * 2);
        ctx.fill();
        disques++;
        continue;
      }
      // Tuile de Truchet : deux quarts de cercle dans des coins opposés
      ctx.strokeStyle = choisir(couleurs);
      ctx.lineWidth = c * entre(0.08, 0.2);
      const coins = alea() < 0.5
        ? [[x, y, 0], [x + c, y + c, Math.PI]]
        : [[x + c, y, Math.PI / 2], [x, y + c, -Math.PI / 2]];
      for (const [cx, cy, depart] of coins) {
        ctx.beginPath();
        ctx.arc(cx, cy, c / 2, depart, depart + Math.PI / 2);
        ctx.stroke();
        arcs++;
      }
    }
  }

  const description = 'Composition générée avec la graine « ' + graine + ' » : grille de '
    + n + ' cellules sur ' + n + ', ' + arcs + ' arcs et ' + disques + ' disques.';
  toile.setAttribute('aria-label', description);
  legende.textContent = description;
}

document.querySelector('#formulaire')!.addEventListener('submit', (e) => {
  e.preventDefault();
  dessiner(champ.value);
});

document.querySelector('#hasard')!.addEventListener('click', () => {
  // Le hasard « vrai » ne sert qu'à CHOISIR une graine, que l'on affiche et garde
  champ.value = 'graine-' + Math.floor(Math.random() * 100000);
  dessiner(champ.value);
});

dessiner(champ.value);`,
};

/** Playground : champ de flux, particules, pointeur, pause et mouvement réduit. */
export const playgroundParticules: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Un champ de flux</h1>
  <p class="note">
    Des particules suivent un bruit lissé. Approchez le pointeur : elles s'écartent.
  </p>
  <canvas id="toile" role="img"
    aria-label="Des lignes colorées qui s'enroulent comme des courants sur fond sombre"></canvas>
  <div class="barre">
    <button type="button" id="lecture">Pause</button>
    <button type="button" id="nouvelle" class="discret">Nouvelle graine</button>
  </div>
  <p id="etat" class="note" aria-live="polite"></p>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `${STYLES_COMMUNS}
canvas { aspect-ratio: 4 / 3; touch-action: none; }`,
  '/script.ts': `${ALEA}

// Bruit de valeur 2D : une valeur pseudo-aléatoire à chaque nœud d'une grille entière,
// interpolée en douceur entre les nœuds. Deux points proches ont des valeurs proches.
function creerBruit(graine: number): (x: number, y: number) => number {
  const valeur = (i: number, j: number): number => {
    let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ graine;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const lisser = (t: number) => t * t * (3 - 2 * t);
  return (x, y) => {
    const i = Math.floor(x);
    const j = Math.floor(y);
    const fx = lisser(x - i);
    const fy = lisser(y - j);
    const haut = valeur(i, j) + (valeur(i + 1, j) - valeur(i, j)) * fx;
    const bas = valeur(i, j + 1) + (valeur(i + 1, j + 1) - valeur(i, j + 1)) * fx;
    return haut + (bas - haut) * fy;
  };
}

interface Particule { x: number; y: number; age: number; vie: number }

const L = 480;
const H = 360;
const NOMBRE = 500;
const VITESSE = 50;    // pixels par seconde
const ECHELLE = 0.006; // plus petit : courants plus larges
const RAYON = 70;      // zone d'influence du pointeur

const toile = document.querySelector<HTMLCanvasElement>('#toile')!;
const ctx = toile.getContext('2d')!;
const boutonLecture = document.querySelector<HTMLButtonElement>('#lecture')!;
const etatTexte = document.querySelector<HTMLParagraphElement>('#etat')!;
const ratio = window.devicePixelRatio || 1;
toile.width = L * ratio;
toile.height = H * ratio;
ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

let graine = 1;
let alea = mulberry32(graine);
let bruit = creerBruit(graine);
let particules: Particule[] = [];
let pointeur: { x: number; y: number } | null = null;
let enCours = false;
let idImage = 0;
let precedent: number | null = null;

function naitre(): Particule {
  return { x: alea() * L, y: alea() * H, age: 0, vie: 2 + alea() * 4 };
}

function recommencer(): void {
  alea = mulberry32(graine);
  bruit = creerBruit(graine);
  particules = Array.from({ length: NOMBRE }, naitre);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, L, H);
}

function avancer(dt: number): void {
  // Voile translucide : les traces s'estompent au lieu de disparaître
  ctx.fillStyle = 'rgba(15, 23, 42, 0.05)';
  ctx.fillRect(0, 0, L, H);
  ctx.lineWidth = 1.4;
  for (const p of particules) {
    const n = bruit(p.x * ECHELLE, p.y * ECHELLE);
    const angle = n * Math.PI * 4;
    let vx = Math.cos(angle) * VITESSE;
    let vy = Math.sin(angle) * VITESSE;
    if (pointeur) {
      const dx = p.x - pointeur.x;
      const dy = p.y - pointeur.y;
      const d = Math.hypot(dx, dy);
      if (d > 0 && d < RAYON) {
        const force = (1 - d / RAYON) * 150;
        vx += (dx / d) * force;
        vy += (dy / d) * force;
      }
    }
    const x0 = p.x;
    const y0 = p.y;
    p.x += vx * dt;
    p.y += vy * dt;
    p.age += dt;
    // Teinte tirée du bruit : la couleur suit les courants, sans clignoter
    ctx.strokeStyle = 'hsl(' + (Math.round(170 + n * 220) % 360) + ' 85% 65% / 0.85)';
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    if (p.age > p.vie || p.x < 0 || p.x > L || p.y < 0 || p.y > H) Object.assign(p, naitre());
  }
}

function boucle(maintenant: number): void {
  const dt = precedent === null ? 0 : Math.min((maintenant - precedent) / 1000, 0.1);
  precedent = maintenant;
  avancer(dt);
  idImage = requestAnimationFrame(boucle);
}

function lancer(): void {
  if (enCours) return;
  enCours = true;
  precedent = null;
  idImage = requestAnimationFrame(boucle);
  boutonLecture.textContent = 'Pause';
  etatTexte.textContent = 'Animation en cours. Graine : ' + graine + '.';
}

function arreter(message: string): void {
  enCours = false;
  cancelAnimationFrame(idImage);
  boutonLecture.textContent = 'Animer';
  etatTexte.textContent = message + ' Graine : ' + graine + '.';
}

// Une image fixe : on calcule d'un coup 4 secondes de trajets, sans rien animer
function poseLongue(): void {
  for (let i = 0; i < 240; i++) avancer(1 / 60);
}

boutonLecture.addEventListener('click', () => {
  if (enCours) arreter('En pause.');
  else lancer();
});

document.querySelector('#nouvelle')!.addEventListener('click', () => {
  graine++;
  recommencer();
  if (enCours) {
    etatTexte.textContent = 'Animation en cours. Graine : ' + graine + '.';
  } else {
    poseLongue();
    arreter('Image fixe.');
  }
});

toile.addEventListener('pointermove', (e) => {
  const r = toile.getBoundingClientRect();
  pointeur = { x: ((e.clientX - r.left) / r.width) * L, y: ((e.clientY - r.top) / r.height) * H };
});
toile.addEventListener('pointerleave', () => { pointeur = null; });
toile.addEventListener('pointercancel', () => { pointeur = null; });

// Onglet caché : pause, c'est l'utilisateur qui relance (voir 4.4.1)
document.addEventListener('visibilitychange', () => {
  if (document.hidden && enCours) arreter('En pause (onglet caché).');
});

// Mouvement réduit demandé : une image fixe, l'animation reste un choix explicite
recommencer();
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  poseLongue();
  arreter('Image fixe, car votre système demande de réduire les animations. Le bouton « Animer » la lance.');
} else {
  lancer();
}`,
};

/** Playground : oscillateur, enveloppe et mélodie à graine, sans lecture automatique. */
export const playgroundSon: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Oscillateur et enveloppe</h1>
  <p class="barre">
    <button type="button" id="son" aria-pressed="false">Activer le son</button>
    <span id="etat-audio" class="note">Son désactivé : rien ne sera joué.</span>
  </p>

  <div class="barre" role="group" aria-label="Notes">
    <button type="button" class="discret" data-note="Do" data-frequence="261.63">Do</button>
    <button type="button" class="discret" data-note="Ré" data-frequence="293.66">Ré</button>
    <button type="button" class="discret" data-note="Mi" data-frequence="329.63">Mi</button>
    <button type="button" class="discret" data-note="Sol" data-frequence="392">Sol</button>
    <button type="button" class="discret" data-note="La" data-frequence="440">La</button>
    <button type="button" class="discret" data-note="Do aigu" data-frequence="523.25">Do aigu</button>
  </div>

  <div class="barre">
    <p>
      <label for="forme">Forme d'onde</label>
      <select id="forme">
        <option value="sine">Sinusoïde</option>
        <option value="triangle">Triangle</option>
        <option value="square">Carré</option>
        <option value="sawtooth">Dent de scie</option>
      </select>
    </p>
    <p>
      <label for="attaque">Attaque : <output id="val-attaque" for="attaque"></output></label>
      <input type="range" id="attaque" min="5" max="500" step="5" value="20">
    </p>
    <p>
      <label for="relache">Relâchement : <output id="val-relache" for="relache"></output></label>
      <input type="range" id="relache" min="50" max="2000" step="50" value="600">
    </p>
  </div>

  <canvas id="enveloppe" role="img" aria-label="Courbe de l'enveloppe de volume"></canvas>

  <p class="barre">
    <label for="graine">Graine de la mélodie</label>
    <input id="graine" value="mmi" autocomplete="off" spellcheck="false">
    <button type="button" id="melodie">Jouer la mélodie</button>
  </p>
  <p id="derniere" class="note" aria-live="polite"></p>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `${STYLES_COMMUNS}
canvas { aspect-ratio: 4 / 1; background: #fff; border: 1px solid #cbd5e1; }
.barre p { margin: 0; }
button[aria-pressed="true"] { background: #15803d; border-color: #15803d; }
input[type="range"] { padding: 0; }`,
  '/script.ts': `${ALEA}

const VOLUME = 0.15; // volume maximal, prudent : on ne connaît pas les écouteurs de l'utilisateur
let audio: AudioContext | null = null;
let sonActif = false;

const boutonSon = document.querySelector<HTMLButtonElement>('#son')!;
const etatAudio = document.querySelector<HTMLSpanElement>('#etat-audio')!;
const forme = document.querySelector<HTMLSelectElement>('#forme')!;
const attaqueChamp = document.querySelector<HTMLInputElement>('#attaque')!;
const relacheChamp = document.querySelector<HTMLInputElement>('#relache')!;
const derniere = document.querySelector<HTMLParagraphElement>('#derniere')!;
const toile = document.querySelector<HTMLCanvasElement>('#enveloppe')!;
const ctx = toile.getContext('2d')!;

const attaque = () => Number(attaqueChamp.value) / 1000; // en secondes
const relache = () => Number(relacheChamp.value) / 1000;

// L'AudioContext n'est créé (ou repris) que dans un écouteur de clic :
// les navigateurs bloquent le son lancé sans geste de l'utilisateur.
boutonSon.addEventListener('click', async () => {
  sonActif = !sonActif;
  if (sonActif) {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') await audio.resume();
  }
  boutonSon.setAttribute('aria-pressed', String(sonActif));
  boutonSon.textContent = sonActif ? 'Couper le son' : 'Activer le son';
  etatAudio.textContent = sonActif
    ? 'Son activé (AudioContext : ' + audio!.state + ').'
    : 'Son désactivé : rien ne sera joué.';
});

// Une note : oscillateur → gain (l'enveloppe) → haut-parleurs
function jouer(frequence: number, debut: number): void {
  if (!audio || !sonActif) return;
  const osc = audio.createOscillator();
  const enveloppe = audio.createGain();
  osc.type = forme.value as OscillatorType;
  osc.frequency.value = frequence;
  enveloppe.gain.setValueAtTime(0, debut);
  enveloppe.gain.linearRampToValueAtTime(VOLUME, debut + attaque());
  // Une rampe exponentielle ne peut pas viser 0 : on vise un volume inaudible
  enveloppe.gain.exponentialRampToValueAtTime(0.0001, debut + attaque() + relache());
  osc.connect(enveloppe).connect(audio.destination);
  osc.start(debut);
  osc.stop(debut + attaque() + relache() + 0.02);
}

const maintenant = () => (audio ? audio.currentTime : 0);

// Ce qu'on entend est aussi écrit : le son n'est jamais le seul porteur d'information
for (const bouton of document.querySelectorAll<HTMLButtonElement>('[data-frequence]')) {
  bouton.addEventListener('click', () => {
    const f = Number(bouton.dataset.frequence);
    jouer(f, maintenant());
    derniere.textContent = (sonActif ? 'Note jouée : ' : 'Son coupé, note non jouée : ')
      + bouton.dataset.note + ', ' + f + ' Hz.';
  });
}

// Une mélodie de 8 notes tirée de la graine : même graine, même mélodie
document.querySelector('#melodie')!.addEventListener('click', () => {
  const graine = document.querySelector<HTMLInputElement>('#graine')!.value;
  const alea = mulberry32(hacher(graine));
  const notes = [...document.querySelectorAll<HTMLButtonElement>('[data-frequence]')];
  const debut = maintenant() + 0.05;
  const noms: string[] = [];
  for (let i = 0; i < 8; i++) {
    const note = notes[Math.floor(alea() * notes.length)];
    jouer(Number(note.dataset.frequence), debut + i * 0.3);
    noms.push(note.dataset.note!);
  }
  derniere.textContent = (sonActif ? 'Mélodie jouée' : 'Son coupé, mélodie non jouée')
    + ' (graine « ' + graine + ' ») : ' + noms.join(', ') + '.';
});

// Dessin de l'enveloppe : une courbe fixe, mise à jour quand on change un réglage
const L = 480;
const H = 120;
const ratio = window.devicePixelRatio || 1;
toile.width = L * ratio;
toile.height = H * ratio;
ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

function dessinerEnveloppe(): void {
  const a = attaque();
  const r = relache();
  const total = 2.5; // secondes représentées
  const px = (t: number) => 10 + (t / total) * (L - 20);
  const py = (v: number) => H - 10 - (v / VOLUME) * (H - 20);
  ctx.clearRect(0, 0, L, H);
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(10, H - 10);
  ctx.lineTo(L - 10, H - 10);
  ctx.stroke();
  ctx.strokeStyle = '#4338ca';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(px(0), py(0));
  ctx.lineTo(px(a), py(VOLUME));
  for (let t = a; t <= Math.min(a + r, total); t += 0.01) {
    // même loi que exponentialRampToValueAtTime : de VOLUME à 0,0001 en r secondes
    ctx.lineTo(px(t), py(VOLUME * Math.pow(0.0001 / VOLUME, (t - a) / r)));
  }
  ctx.stroke();
  document.querySelector('#val-attaque')!.textContent = attaqueChamp.value + ' ms';
  document.querySelector('#val-relache')!.textContent = relacheChamp.value + ' ms';
  toile.setAttribute('aria-label', 'Enveloppe de volume : montée linéaire en '
    + attaqueChamp.value + ' ms, puis descente exponentielle en ' + relacheChamp.value + ' ms.');
}

attaqueChamp.addEventListener('input', dessinerEnveloppe);
relacheChamp.addEventListener('input', dessinerEnveloppe);
dessinerEnveloppe();`,
};
