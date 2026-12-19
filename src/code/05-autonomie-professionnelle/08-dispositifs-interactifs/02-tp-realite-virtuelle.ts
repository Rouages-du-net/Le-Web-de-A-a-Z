// Code des exemples interactifs de la page `05-autonomie-professionnelle/08-dispositifs-interactifs/02-tp-realite-virtuelle.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quiz : tourner le rig autour de son origine quand la tête n'y est pas. */
export const quizRotationRig = `// L'utilisateur se tient à 1 m à droite du centre de son espace de jeu.
// Le casque écrit donc, à chaque image, la position locale de la caméra :
camera.position.set(1, 1.6, 0); // dans le repère du rig
rig.position.set(0, 0, 0);
rig.rotation.y = 0;

// Rotation par cran, version naïve : un quart de tour vers la gauche
rig.rotation.y += Math.PI / 2;

// De combien la tête de l'utilisateur s'est-elle déplacée dans la scène ?
const tete = camera.getWorldPosition(new THREE.Vector3());`;

/** Playground : téléportation et rotation par crans, vues de dessus, sans casque. */
export const playgroundLocomotion: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Locomotion confortable, vue de dessus</h1>
  <p class="aide">
    Le rectangle en pointillés est l'espace de jeu réel (le rig). Le rond orangé est la tête de
    l'utilisateur, qui ne se tient pas au centre de cet espace. Cliquez sur le sol pour vous
    téléporter, ou utilisez les boutons.
  </p>
  <canvas id="plan" role="img" aria-label="Plan de la salle d'exposition vu de dessus"></canvas>
  <div class="commandes">
    <button type="button" id="gauche">Tourner à gauche</button>
    <button type="button" id="droite">Tourner à droite</button>
    <button type="button" id="avancer">Se téléporter 1 m devant</button>
    <label>Cran
      <select id="cran">
        <option value="15">15°</option>
        <option value="30" selected>30°</option>
        <option value="45">45°</option>
      </select>
    </label>
    <label class="case"><input type="checkbox" id="pivot-tete" checked> Pivoter autour de la tête</label>
  </div>
  <p id="annonce" role="status"></p>
  <script type="module" src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 36rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  background: #f8fafc;
  color: #0f172a;
}
h1 { font-size: 1.3rem; margin: 0 0 0.5rem; }
.aide { margin: 0 0 0.75rem; color: #334155; }
canvas { display: block; width: 100%; aspect-ratio: 4 / 3; border-radius: 8px; cursor: crosshair; }
.commandes { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center; margin-top: 0.75rem; }
button, select {
  font: inherit;
  padding: 0.35rem 0.8rem;
  border-radius: 6px;
}
button { border: none; background: #1e3a8a; color: #ffffff; cursor: pointer; }
select { border: 1px solid #475569; background: #ffffff; color: #0f172a; }
.case { display: flex; gap: 0.35rem; align-items: center; }
button:focus-visible, select:focus-visible, input:focus-visible { outline: 3px solid #b45309; outline-offset: 2px; }
#annonce { min-height: 1.5em; margin-top: 0.75rem; }`,
  '/script.ts': `// Vue de dessus de la scène : x vers la droite, z vers le bas de l'écran.
// Même convention que Three.js : l'utilisateur regarde vers -z, rotation.y > 0 tourne à gauche.
type Vec2 = { x: number; z: number };
interface Rig { x: number; z: number; lacet: number } // lacet : rotation.y du rig, en radians

// ---------- Les calculs, indépendants de l'affichage (et de Three.js) ----------

/** Fait tourner un vecteur autour de l'axe vertical, comme Object3D.rotation.y. */
function tourner(v: Vec2, angle: number): Vec2 {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return { x: v.x * c + v.z * s, z: -v.x * s + v.z * c };
}

/** Position de la tête dans la scène : origine du rig + position locale tournée. */
function teteDansLaScene(rig: Rig, teteLocale: Vec2): Vec2 {
  const r = tourner(teteLocale, rig.lacet);
  return { x: rig.x + r.x, z: rig.z + r.z };
}

/** Rotation par cran : autour de la tête (confortable) ou de l'origine du rig (naïf). */
function tournerParCran(rig: Rig, teteLocale: Vec2, angle: number, autourDeLaTete: boolean): Rig {
  if (!autourDeLaTete) return { ...rig, lacet: rig.lacet + angle };
  const pivot = teteDansLaScene(rig, teteLocale);
  const d = tourner({ x: rig.x - pivot.x, z: rig.z - pivot.z }, angle);
  return { x: pivot.x + d.x, z: pivot.z + d.z, lacet: rig.lacet + angle };
}

/** Téléportation : déplace le rig pour que la TÊTE arrive sur la cible, quel que soit le lacet. */
function teleporter(rig: Rig, teteLocale: Vec2, cible: Vec2): Rig {
  const t = teteDansLaScene(rig, teteLocale);
  return { ...rig, x: rig.x + cible.x - t.x, z: rig.z + cible.z - t.z };
}

// ---------- La salle (en mètres) ----------
const SALLE = { largeur: 8, profondeur: 6 }; // centrée sur l'origine
const MARGE = 0.3; // ni contre un mur ni dans un socle
const socles = [
  { nom: 'Affiche', x: -2.5, z: -1.5, rayon: 0.4 },
  { nom: 'Maquette', x: 0.5, z: -1.8, rayon: 0.5 },
  { nom: 'Borne', x: 2.6, z: 0.8, rayon: 0.4 },
  { nom: 'Sculpture', x: -1.2, z: 1.6, rayon: 0.45 },
];

function cibleValide(p: Vec2): boolean {
  const dansLaSalle = Math.abs(p.x) <= SALLE.largeur / 2 - MARGE && Math.abs(p.z) <= SALLE.profondeur / 2 - MARGE;
  return dansLaSalle && socles.every((s) => Math.hypot(p.x - s.x, p.z - s.z) > s.rayon + MARGE);
}

// L'utilisateur se tient 0,6 m à droite et 0,4 m en avant du centre de son espace de jeu.
// Dans un casque, cette valeur est camera.position, réécrite à chaque image.
const teteLocale: Vec2 = { x: 0.6, z: -0.4 };
let rig: Rig = { x: 0.4, z: 2.0, lacet: 0 };
let ancienneTete: Vec2 | null = null;
let survol: Vec2 | null = null;

// Preuve rapide : la rotation autour de la tête ne déplace pas la tête
{
  const avant = teteDansLaScene(rig, teteLocale);
  const apres = teteDansLaScene(tournerParCran(rig, teteLocale, Math.PI / 6, true), teteLocale);
  console.assert(Math.hypot(apres.x - avant.x, apres.z - avant.z) < 1e-9, 'la tête a bougé pendant la rotation');
}

// ---------- Affichage ----------
const plan = document.querySelector<HTMLCanvasElement>('#plan')!;
const ctx = plan.getContext('2d')!;
const annonce = document.querySelector<HTMLParagraphElement>('#annonce')!;
const cran = document.querySelector<HTMLSelectElement>('#cran')!;
const pivotTete = document.querySelector<HTMLInputElement>('#pivot-tete')!;
let echelle = 1; // pixels par mètre

function versEcran(p: Vec2): [number, number] {
  return [(p.x + SALLE.largeur / 2) * echelle, (p.z + SALLE.profondeur / 2) * echelle];
}
function versScene(px: number, py: number): Vec2 {
  return { x: px / echelle - SALLE.largeur / 2, z: py / echelle - SALLE.profondeur / 2 };
}

function dessiner(): void {
  const l = plan.width;
  const h = plan.height;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(0, 0, l, h);
  ctx.font = Math.max(12, echelle * 0.22) + 'px system-ui, sans-serif';
  ctx.textAlign = 'center';

  for (const s of socles) {
    const [x, y] = versEcran(s);
    ctx.beginPath();
    ctx.arc(x, y, s.rayon * echelle, 0, Math.PI * 2);
    ctx.fillStyle = '#64748b';
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.fillText(s.nom, x, y + s.rayon * echelle + echelle * 0.25);
  }

  // Espace de jeu (2 m × 1,5 m) : il tourne avec le rig
  const [ox, oy] = versEcran(rig);
  ctx.save();
  ctx.translate(ox, oy);
  ctx.rotate(-rig.lacet); // à l'écran, z vers le bas : le sens s'inverse
  ctx.setLineDash([6, 4]);
  ctx.strokeStyle = '#1e3a8a';
  ctx.lineWidth = 2;
  ctx.strokeRect(-1 * echelle, -0.75 * echelle, 2 * echelle, 1.5 * echelle);
  ctx.setLineDash([]);
  ctx.beginPath(); // origine du rig : une croix
  ctx.moveTo(-6, 0); ctx.lineTo(6, 0); ctx.moveTo(0, -6); ctx.lineTo(0, 6);
  ctx.stroke();
  ctx.restore();

  // Ancienne position de la tête, pour voir le saut éventuel
  if (ancienneTete) {
    const [ax, ay] = versEcran(ancienneTete);
    ctx.beginPath();
    ctx.arc(ax, ay, echelle * 0.15, 0, Math.PI * 2);
    ctx.strokeStyle = '#7c2d12';
    ctx.setLineDash([3, 3]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Tête et direction du regard (-z local, tourné du lacet)
  const tete = teteDansLaScene(rig, teteLocale);
  const regard = tourner({ x: 0, z: -0.6 }, rig.lacet);
  const [tx, ty] = versEcran(tete);
  const [rx, ry] = versEcran({ x: tete.x + regard.x, z: tete.z + regard.z });
  ctx.strokeStyle = '#7c2d12';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(rx, ry); ctx.stroke();
  ctx.beginPath();
  ctx.arc(tx, ty, echelle * 0.15, 0, Math.PI * 2);
  ctx.fillStyle = '#ea580c';
  ctx.fill();
  ctx.stroke();

  // Repère de téléportation : un anneau si la cible est valide, une croix sinon
  if (survol) {
    const [sx, sy] = versEcran(survol);
    const r = echelle * 0.2;
    ctx.lineWidth = 3;
    ctx.beginPath();
    if (cibleValide(survol)) {
      ctx.strokeStyle = '#166534';
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
    } else {
      ctx.strokeStyle = '#b91c1c';
      ctx.moveTo(sx - r, sy - r); ctx.lineTo(sx + r, sy + r);
      ctx.moveTo(sx + r, sy - r); ctx.lineTo(sx - r, sy + r);
    }
    ctx.stroke();
  }
}

function ajusterTaille(): void {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const largeur = plan.clientWidth;
  if (largeur === 0) return;
  plan.width = Math.round(largeur * ratio);
  plan.height = Math.round(largeur * 0.75 * ratio);
  echelle = plan.width / SALLE.largeur;
  dessiner();
}
new ResizeObserver(ajusterTaille).observe(plan);

function decrire(prefixe: string): void {
  const avant = ancienneTete!;
  const tete = teteDansLaScene(rig, teteLocale);
  const saut = Math.hypot(tete.x - avant.x, tete.z - avant.z);
  const degres = Math.round((((rig.lacet * 180) / Math.PI) % 360 + 360) % 360);
  annonce.textContent = prefixe + ' Orientation : ' + degres + '°. La tête s\\'est déplacée de '
    + saut.toFixed(2).replace('.', ',') + ' m.';
  plan.setAttribute('aria-label', 'Plan de la salle vu de dessus. Tête en x = ' + tete.x.toFixed(1)
    + ' m, z = ' + tete.z.toFixed(1) + ' m, orientation ' + degres + '°.');
  dessiner();
}

function tournerDe(signe: 1 | -1): void {
  ancienneTete = teteDansLaScene(rig, teteLocale);
  const angle = (signe * Number(cran.value) * Math.PI) / 180;
  rig = tournerParCran(rig, teteLocale, angle, pivotTete.checked);
  decrire(signe > 0 ? 'Rotation à gauche.' : 'Rotation à droite.');
}

function allerA(cible: Vec2): void {
  if (!cibleValide(cible)) {
    annonce.textContent = 'Destination refusée : trop près d\\'un mur ou d\\'un socle.';
    return;
  }
  ancienneTete = teteDansLaScene(rig, teteLocale);
  rig = teleporter(rig, teteLocale, cible);
  decrire('Téléportation.');
}

function pointSous(e: PointerEvent | MouseEvent): Vec2 {
  const zone = plan.getBoundingClientRect();
  const ratio = plan.width / zone.width;
  return versScene((e.clientX - zone.left) * ratio, (e.clientY - zone.top) * ratio);
}

plan.addEventListener('pointermove', (e) => { survol = pointSous(e); dessiner(); });
plan.addEventListener('pointerleave', () => { survol = null; dessiner(); });
plan.addEventListener('click', (e) => allerA(pointSous(e)));
document.querySelector('#gauche')!.addEventListener('click', () => tournerDe(1));
document.querySelector('#droite')!.addEventListener('click', () => tournerDe(-1));
document.querySelector('#avancer')!.addEventListener('click', () => {
  const tete = teteDansLaScene(rig, teteLocale);
  const devant = tourner({ x: 0, z: -1 }, rig.lacet);
  allerA({ x: tete.x + devant.x, z: tete.z + devant.z });
});

ajusterTaille();`,
};
