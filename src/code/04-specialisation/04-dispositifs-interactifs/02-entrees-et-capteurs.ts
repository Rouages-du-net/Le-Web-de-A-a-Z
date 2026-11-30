// Code des exemples interactifs de la page `04-specialisation/04-dispositifs-interactifs/02-entrees-et-capteurs.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quiz : une seule « position précédente » pour plusieurs doigts. */
export const quizMultiTouch = `const canvas = document.querySelector<HTMLCanvasElement>('#ardoise')!;
const ctx = canvas.getContext('2d')!;
let precedent: { x: number; y: number } | null = null;

canvas.addEventListener('pointerdown', (e) => {
  precedent = { x: e.offsetX, y: e.offsetY };
});

canvas.addEventListener('pointermove', (e) => {
  if (!precedent) return;
  ctx.beginPath();
  ctx.moveTo(precedent.x, precedent.y);
  ctx.lineTo(e.offsetX, e.offsetY);
  ctx.stroke();
  precedent = { x: e.offsetX, y: e.offsetY };
});

canvas.addEventListener('pointerup', () => {
  precedent = null;
});

// Deux doigts posés, qui glissent en même temps,
// puis le premier doigt se lève pendant que l'autre continue.`;

/** Playground : ardoise multi-pointeurs (souris, doigts, stylet) avec Pointer Events. */
export const playgroundArdoise: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Ardoise</h1>
  <p id="aide">
    Dessinez avec la souris, un stylet ou plusieurs doigts à la fois.
    Chaque pointeur trace son propre trait ; la pression du stylet règle l'épaisseur.
  </p>
  <canvas id="ardoise" role="img" aria-label="Ardoise de dessin"></canvas>
  <div class="barre">
    <button type="button" id="effacer">Effacer</button>
    <label><input type="checkbox" id="vibrer"> Vibration au contact (si l'appareil le permet)</label>
  </div>
  <h2>Pointeurs actifs</h2>
  <ul id="pointeurs"><li>Aucun</li></ul>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 32rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  background: #f8fafc;
  color: #0f172a;
}
h1 { font-size: 1.4rem; margin: 0 0 0.5rem; }
h2 { font-size: 1rem; margin: 1rem 0 0.25rem; }
#aide { margin: 0 0 0.75rem; color: #334155; }
#ardoise {
  display: block;
  width: 100%;
  aspect-ratio: 4 / 3;
  background: white;
  border: 2px solid #64748b;
  border-radius: 8px;
  touch-action: none; /* sans cela : défilement, zoom, puis pointercancel */
  cursor: crosshair;
}
.barre { display: flex; flex-wrap: wrap; align-items: center; gap: 1rem; margin-top: 0.75rem; }
button {
  font: inherit;
  padding: 0.35rem 0.9rem;
  border: none;
  border-radius: 6px;
  background: #1e3a8a;
  color: white;
  cursor: pointer;
}
button:focus-visible, input:focus-visible { outline: 3px solid #b45309; outline-offset: 2px; }
#pointeurs { margin: 0; padding-left: 1.2rem; font-variant-numeric: tabular-nums; }`,
  '/script.ts': `interface Trace {
  x: number;
  y: number;
  couleur: string;
  type: string;
}

const canvas = document.querySelector<HTMLCanvasElement>('#ardoise')!;
const ctx = canvas.getContext('2d')!;
const liste = document.querySelector<HTMLUListElement>('#pointeurs')!;
const caseVibrer = document.querySelector<HTMLInputElement>('#vibrer')!;

const COULEURS = ['#1e3a8a', '#b91c1c', '#15803d', '#7e22ce', '#b45309'];
let prochaineCouleur = 0;

// Une trace par pointeur : la clé est pointerId, unique tant que le pointeur est actif
const traces = new Map<number, Trace>();

function ajusterTaille(): void {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(canvas.clientWidth * ratio);
  canvas.height = Math.round(canvas.clientHeight * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0); // redimensionner efface le dessin
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
}

function epaisseur(e: PointerEvent): number {
  if (e.pointerType === 'pen') return 1 + e.pressure * 8; // pressure : de 0 à 1
  if (e.pointerType === 'touch') return 6;
  return 3;
}

function majListe(): void {
  if (traces.size === 0) {
    liste.replaceChildren(Object.assign(document.createElement('li'), { textContent: 'Aucun' }));
    return;
  }
  liste.replaceChildren(
    ...[...traces].map(([id, t]) =>
      Object.assign(document.createElement('li'), { textContent: t.type + ' n° ' + id }),
    ),
  );
}

canvas.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse' && e.button !== 0) return; // clic gauche seulement
  canvas.setPointerCapture(e.pointerId); // la suite arrive ici, même hors du canvas
  const couleur = COULEURS[prochaineCouleur++ % COULEURS.length];
  const type = { mouse: 'Souris', pen: 'Stylet', touch: 'Doigt' }[e.pointerType] ?? e.pointerType;
  traces.set(e.pointerId, { x: e.offsetX, y: e.offsetY, couleur, type });

  // Retour immédiat : un point dès le contact
  ctx.fillStyle = couleur;
  ctx.beginPath();
  ctx.arc(e.offsetX, e.offsetY, epaisseur(e) / 2, 0, Math.PI * 2);
  ctx.fill();
  if (caseVibrer.checked && 'vibrate' in navigator) navigator.vibrate(15);
  majListe();
});

canvas.addEventListener('pointermove', (e) => {
  const trace = traces.get(e.pointerId);
  if (!trace) return; // pointeur survolant sans appui
  // Entre deux images, le navigateur peut regrouper plusieurs mouvements :
  // getCoalescedEvents() les restitue tous, pour un trait plus fidèle.
  const evenements = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : [];
  for (const point of evenements.length > 0 ? evenements : [e]) {
    ctx.strokeStyle = trace.couleur;
    ctx.lineWidth = epaisseur(point);
    ctx.beginPath();
    ctx.moveTo(trace.x, trace.y);
    ctx.lineTo(point.offsetX, point.offsetY);
    ctx.stroke();
    trace.x = point.offsetX;
    trace.y = point.offsetY;
  }
});

// Fin du trait : relâché, annulé par le système (appel entrant, geste du navigateur…)
function terminer(e: PointerEvent): void {
  if (traces.delete(e.pointerId)) majListe();
}
canvas.addEventListener('pointerup', terminer);
canvas.addEventListener('pointercancel', terminer);
canvas.addEventListener('lostpointercapture', terminer);

document.querySelector('#effacer')!.addEventListener('click', () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
});

window.addEventListener('resize', ajusterTaille);
ajusterTaille();`,
};
