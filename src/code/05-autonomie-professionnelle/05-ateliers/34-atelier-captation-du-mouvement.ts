// Code des exemples interactifs de la page `05-autonomie-professionnelle/05-ateliers/34-atelier-captation-du-mouvement.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces d'indentation par ligne dans les expressions JSX.

/** Quiz : un seuil unique ou une hystérésis pour détecter un pincement. */
export const quizHysteresis = `// Mesures successives de l'ouverture : une main qui tremble près du seuil
const ouvertures = [0.5, 0.29, 0.31, 0.29, 0.31, 0.29, 0.5];

// A : un seul seuil
let saisiesA = 0;
let pinceA = false;
for (const o of ouvertures) {
  const maintenant = o < 0.3;
  if (maintenant && !pinceA) saisiesA += 1;
  pinceA = maintenant;
}

// B : hystérésis (on pince sous 0,3, on ne relâche qu'au-dessus de 0,45)
let saisiesB = 0;
let pinceB = false;
for (const o of ouvertures) {
  const maintenant = pinceB ? o < 0.45 : o < 0.3;
  if (maintenant && !pinceB) saisiesB += 1;
  pinceB = maintenant;
}

console.log(saisiesA, saisiesB);`;

/** Playground : une main simulée (21 points) traitée comme une vraie détection : miroir, lissage, pincement avec hystérésis. */
export const playgroundHerbier: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>L'herbier sans contact</h1>
  <p>
    Simulation : une main de synthèse produit les 21 points qu'un modèle de détection fournirait.
    Déplacez-la à la souris, ou aux flèches après avoir cliqué sur la scène ; maintenez le bouton
    de la souris ou la barre d'espace pour pincer. Pincez sur une planche pour la saisir.
  </p>
  <canvas id="scene" width="480" height="300" tabindex="0" aria-describedby="etat"
    aria-label="Table de l'herbier : trois planches et la main simulée"></canvas>
  <p>
    <label for="fermeture">Fermeture de la pince</label>
    <input type="range" id="fermeture" min="0" max="1" step="0.01" value="0">
  </p>
  <div class="reglages">
    <label><input type="checkbox" id="tremblement" checked> Bruit de détection</label>
    <label><input type="checkbox" id="lissage" checked> Lissage</label>
    <label><input type="checkbox" id="hysteresis" checked> Hystérésis</label>
  </div>
  <p class="mesure">Ouverture de la pince : <output id="ouverture">—</output></p>
  <p id="etat" role="status"></p>
  <script type="module" src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 34rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  background: #f8fafc;
  color: #0f172a;
}
h1 { font-size: 1.4rem; margin: 0 0 0.5rem; }
#scene { width: 100%; height: auto; display: block; border-radius: 8px; background: #fefce8; cursor: none; }
#scene:focus-visible { outline: 3px solid #b45309; outline-offset: 2px; }
.reglages { display: flex; flex-wrap: wrap; gap: 1rem; margin: 0.75rem 0 0.25rem; }
.mesure { font-variant-numeric: tabular-nums; margin: 0.25rem 0; }
input:focus-visible { outline: 3px solid #b45309; outline-offset: 2px; }`,
  '/script.ts': `// ---------- Des points de la main aux gestes (les mêmes fonctions qu'avec une vraie caméra) ----------
type Point = { x: number; y: number };
const POIGNET = 0;
const POUCE_BOUT = 4;
const INDEX_BOUT = 8;
const MAJEUR_BASE = 9;

const distance = (a: Point, b: Point): number => Math.hypot(a.x - b.x, a.y - b.y);

function ouverturePince(main: readonly Point[]): number {
  return distance(main[POUCE_BOUT], main[INDEX_BOUT]) / distance(main[POIGNET], main[MAJEUR_BASE]);
}
function pince(ouverture: number, pinceAvant: boolean, fermer = 0.3, ouvrir = 0.45): boolean {
  return pinceAvant ? ouverture < ouvrir : ouverture < fermer;
}
function lisser(avant: Point | null, mesure: Point, alpha = 0.4): Point {
  if (!avant) return mesure;
  return { x: avant.x + alpha * (mesure.x - avant.x), y: avant.y + alpha * (mesure.y - avant.y) };
}
function versEcran(p: Point, largeur: number, hauteur: number, miroir = true): Point {
  return { x: (miroir ? 1 - p.x : p.x) * largeur, y: p.y * hauteur };
}
function pointDeSaisie(main: readonly Point[]): Point {
  const a = main[POUCE_BOUT];
  const b = main[INDEX_BOUT];
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

// ---------- La main de synthèse : ce que renverrait le détecteur, en coordonnées de l'image ----------
// Main ouverte, autour de l'origine (unités : taille de la main), doigts vers le haut
const MAIN_OUVERTE: Point[] = [
  { x: 0, y: 0 },
  { x: -0.35, y: -0.15 }, { x: -0.55, y: -0.35 }, { x: -0.65, y: -0.55 }, { x: -0.7, y: -0.75 },
  { x: -0.2, y: -0.9 }, { x: -0.22, y: -1.2 }, { x: -0.23, y: -1.4 }, { x: -0.24, y: -1.6 },
  { x: 0, y: -1 }, { x: 0, y: -1.35 }, { x: 0, y: -1.58 }, { x: 0, y: -1.78 },
  { x: 0.2, y: -0.92 }, { x: 0.22, y: -1.22 }, { x: 0.23, y: -1.42 }, { x: 0.24, y: -1.58 },
  { x: 0.38, y: -0.8 }, { x: 0.45, y: -1.02 }, { x: 0.5, y: -1.18 }, { x: 0.54, y: -1.32 },
];
const DOIGTS = [[0, 1, 2, 3, 4], [0, 5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16], [0, 17, 18, 19, 20], [5, 9, 13, 17]];
const TAILLE = 0.12; // taille de la main dans l'image (fraction de la largeur)

const RENCONTRE = { x: -0.22, y: -1.15 }; // point de rencontre du pouce et de l'index

/** \`fermeture\` de 0 (ouverte) à 1 (pouce contre index) ; \`pinceEn\` : où se rejoignent pouce et index, dans l'image. */
function mainSimulee(pinceEn: Point, fermeture: number, bruit: number): Point[] {
  const cible = RENCONTRE;
  return MAIN_OUVERTE.map((p, i) => {
    let q = p;
    if (i === POUCE_BOUT || i === INDEX_BOUT) q = { x: p.x + (cible.x - p.x) * fermeture, y: p.y + (cible.y - p.y) * fermeture };
    // Image de la caméra : elle voit l'utilisateur de face, donc retournée par rapport à l'écran
    return {
      x: pinceEn.x - (q.x - cible.x) * TAILLE + (Math.random() - 0.5) * bruit,
      y: pinceEn.y + (q.y - cible.y) * TAILLE * 1.6 + (Math.random() - 0.5) * bruit,
    };
  });
}

// ---------- La scène ----------
const scene = document.querySelector<HTMLCanvasElement>('#scene')!;
const ctx = scene.getContext('2d')!;
const zoneEtat = document.querySelector<HTMLParagraphElement>('#etat')!;
const sortieOuverture = document.querySelector<HTMLOutputElement>('#ouverture')!;
const caseTremblement = document.querySelector<HTMLInputElement>('#tremblement')!;
const caseLissage = document.querySelector<HTMLInputElement>('#lissage')!;
const caseHysteresis = document.querySelector<HTMLInputElement>('#hysteresis')!;
const curseurFermeture = document.querySelector<HTMLInputElement>('#fermeture')!;

type Planche = { nom: string; x: number; y: number; couleur: string };
const planches: Planche[] = [
  { nom: 'Fougère', x: 80, y: 90, couleur: '#166534' },
  { nom: 'Lavande', x: 220, y: 170, couleur: '#6d28d9' },
  { nom: 'Chêne', x: 360, y: 100, couleur: '#92400e' },
];
const L = 90;
const H = 60;

let visee: Point = { x: 240, y: 240 }; // où l'utilisateur place sa pince, vu à l'écran
let fermetureVoulue = 0;
let fermeture = 0;
let curseur: Point | null = null;
let pinceActive = false;
let saisie: { planche: Planche; dx: number; dy: number } | null = null;
let saisies = 0;

function annoncer(texte: string): void {
  zoneEtat.textContent = texte;
}

function mettreAJour(): void {
  fermeture += (fermetureVoulue - fermeture) * 0.15; // le pouce se ferme progressivement
  // Écran → image : l'image est le reflet de l'écran
  const viseeImage = { x: 1 - visee.x / scene.width, y: visee.y / scene.height };
  const main = mainSimulee(viseeImage, fermeture, caseTremblement.checked ? 0.012 : 0);

  // À partir d'ici, exactement le traitement d'une vraie détection
  const mesure = versEcran(pointDeSaisie(main), scene.width, scene.height);
  curseur = caseLissage.checked ? lisser(curseur, mesure) : mesure;
  const ouverture = ouverturePince(main);
  const avant = pinceActive;
  pinceActive = caseHysteresis.checked ? pince(ouverture, pinceActive) : ouverture < 0.3;
  sortieOuverture.textContent = ouverture.toFixed(2) + (pinceActive ? ' (pincé)' : '');

  if (pinceActive && !avant) {
    saisies += 1;
    const touchee = planches.find((p) => Math.abs(curseur!.x - p.x) < L / 2 && Math.abs(curseur!.y - p.y) < H / 2);
    if (touchee) {
      saisie = { planche: touchee, dx: touchee.x - curseur.x, dy: touchee.y - curseur.y };
      annoncer(touchee.nom + ' saisie (saisie n° ' + saisies + ').');
    } else {
      annoncer('Pince fermée dans le vide (saisie n° ' + saisies + ').');
    }
  }
  if (!pinceActive && avant && saisie) {
    annoncer(saisie.planche.nom + ' posée.');
    saisie = null;
  }
  if (saisie) {
    saisie.planche.x = Math.min(scene.width - L / 2, Math.max(L / 2, curseur.x + saisie.dx));
    saisie.planche.y = Math.min(scene.height - H / 2, Math.max(H / 2, curseur.y + saisie.dy));
  }
  dessiner(main);
  requestAnimationFrame(mettreAJour);
}

function dessiner(main: Point[]): void {
  ctx.clearRect(0, 0, scene.width, scene.height);
  ctx.font = '15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  for (const p of planches) {
    ctx.fillStyle = p.couleur;
    ctx.fillRect(p.x - L / 2, p.y - H / 2, L, H);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(p.nom, p.x, p.y + 5);
  }
  // Squelette de la main, affiché en miroir
  const ecran = main.map((p) => versEcran(p, scene.width, scene.height));
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 2;
  for (const doigt of DOIGTS) {
    ctx.beginPath();
    doigt.forEach((i, k) => (k === 0 ? ctx.moveTo(ecran[i].x, ecran[i].y) : ctx.lineTo(ecran[i].x, ecran[i].y)));
    ctx.stroke();
  }
  if (curseur) {
    ctx.beginPath();
    ctx.arc(curseur.x, curseur.y, pinceActive ? 6 : 10, 0, Math.PI * 2);
    ctx.fillStyle = pinceActive ? '#b45309' : 'rgba(180, 83, 9, 0.35)';
    ctx.fill();
  }
}

// ---------- Entrées de la simulation : souris ou clavier ----------
scene.addEventListener('pointermove', (e) => {
  const zone = scene.getBoundingClientRect();
  visee = { x: ((e.clientX - zone.left) / zone.width) * scene.width, y: ((e.clientY - zone.top) / zone.height) * scene.height };
});
scene.addEventListener('pointerdown', () => (fermetureVoulue = 1));
addEventListener('pointerup', () => (fermetureVoulue = Number(curseurFermeture.value)));
// Le curseur fixe une fermeture partielle : idéal pour observer le seuil et l'hystérésis
curseurFermeture.addEventListener('input', () => (fermetureVoulue = Number(curseurFermeture.value)));
scene.addEventListener('keydown', (e) => {
  const pas = 12;
  const deplacements: Record<string, [number, number]> = { ArrowLeft: [-pas, 0], ArrowRight: [pas, 0], ArrowUp: [0, -pas], ArrowDown: [0, pas] };
  const d = deplacements[e.key];
  if (d) {
    e.preventDefault();
    visee = { x: visee.x + d[0], y: visee.y + d[1] };
  } else if (e.key === ' ') {
    e.preventDefault();
    fermetureVoulue = 1;
  }
});
scene.addEventListener('keyup', (e) => {
  if (e.key === ' ') fermetureVoulue = Number(curseurFermeture.value);
});

requestAnimationFrame(mettreAJour);`,
};
