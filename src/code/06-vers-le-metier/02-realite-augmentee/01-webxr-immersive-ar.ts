// Code des exemples interactifs de la page `06-vers-le-metier/02-realite-augmentee/01-webxr-immersive-ar.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quiz : la liste des impacts est vide au début de la session. */
export const quizImpacts = `renderer.setAnimationLoop((_temps: number, frame?: XRFrame) => {
  if (frame && sourceHitTest) {
    const impacts = frame.getHitTestResults(sourceHitTest);
    const pose = impacts[0].getPose(renderer.xr.getReferenceSpace()!);
    reticule.visible = true;
    reticule.matrix.fromArray(pose!.transform.matrix);
  }
  renderer.render(scene, camera);
});`;

/** Quiz : une fonctionnalité requise que l'appareil ne gère pas. */
export const quizFeatures = `// Le téléphone de l'utilisateur gère le hit-test, mais pas les ancres.
bouton.addEventListener('click', async () => {
  const session = await navigator.xr!.requestSession('immersive-ar', {
    requiredFeatures: ['hit-test', 'anchors'],
  });
  await renderer.xr.setSession(session);
});`;

/** Playground : hit-test, ancres et lumière simulés à la souris et au clavier, sans casque ni téléphone. */
export const playgroundHitTest: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Poser une plante sur une surface</h1>
  <p id="aide">
    La scène imite ce que verrait un téléphone : un sol et une table « détectés ».
    Visez à la souris (ou avec les flèches, la scène ayant le focus) et cliquez
    (ou appuyez sur Entrée) pour poser une plante là où le réticule apparaît.
  </p>
  <div id="scene"></div>
  <div class="reglages">
    <label><input type="checkbox" id="avec-ancres" checked> Poser avec une ancre</label>
    <label for="lumiere">Lumière estimée</label>
    <input type="range" id="lumiere" min="0.2" max="3" step="0.1" value="1.5">
    <button type="button" id="recaler">Simuler un recalage du suivi</button>
    <button type="button" id="vider">Tout retirer</button>
  </div>
  <p id="etat-xr">Vérification de la prise en charge de la réalité augmentée…</p>
  <p id="annonce" role="status"></p>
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
#aide, #etat-xr { margin: 0 0 0.75rem; color: #334155; }
#scene { width: 100%; aspect-ratio: 4 / 3; border-radius: 8px; overflow: hidden; }
#scene canvas { display: block; }
#scene canvas:focus-visible { outline: 3px solid #b45309; outline-offset: -3px; }
.reglages {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  align-items: center;
  margin: 0.75rem 0;
}
button {
  font: inherit;
  padding: 0.4rem 1rem;
  border: none;
  border-radius: 6px;
  background: #1e3a8a;
  color: white;
  cursor: pointer;
}
button:focus-visible, input:focus-visible { outline: 3px solid #b45309; outline-offset: 2px; }`,
  '/script.ts': `import * as THREE from 'https://esm.sh/three@0.170.0';

// Ce playground SIMULE la réalité augmentée : pas de caméra, pas de casque.
// Les noms suivent ceux de WebXR pour que le passage au vrai code soit direct.

const conteneur = document.querySelector<HTMLDivElement>('#scene')!;
const annonce = document.querySelector<HTMLParagraphElement>('#annonce')!;
const etatXr = document.querySelector<HTMLParagraphElement>('#etat-xr')!;
const caseAncres = document.querySelector<HTMLInputElement>('#avec-ancres')!;
const curseurLumiere = document.querySelector<HTMLInputElement>('#lumiere')!;

// ---------- La « pièce » : ce que le système de suivi a compris (unités : mètres) ----------
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x475569); // à la place du flux de la caméra
const lumiere = new THREE.HemisphereLight(0xffffff, 0x64748b, Number(curseurLumiere.value));
scene.add(lumiere);

// En réalité augmentée, le système recale sans cesse sa carte du monde.
// Le groupe « monde » représente cette carte : un recalage le déplace.
const monde = new THREE.Group();
scene.add(monde);

interface PlanDetecte { nom: string; centre: THREE.Vector3; largeur: number; profondeur: number }
const plans: PlanDetecte[] = [
  { nom: 'le sol', centre: new THREE.Vector3(0, 0, -1.2), largeur: 3, profondeur: 2.4 },
  { nom: 'la table', centre: new THREE.Vector3(0.35, 0.75, -1.0), largeur: 0.9, profondeur: 0.6 },
];

for (const plan of plans) {
  const maillage = new THREE.Mesh(
    new THREE.PlaneGeometry(plan.largeur, plan.profondeur).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: plan.nom === 'le sol' ? 0x94a3b8 : 0xd6d3d1 }),
  );
  maillage.position.copy(plan.centre);
  monde.add(maillage);
  const grille = new THREE.GridHelper(Math.max(plan.largeur, plan.profondeur), 8, 0x1e3a8a, 0x1e3a8a);
  grille.position.copy(plan.centre).add(new THREE.Vector3(0, 0.002, 0));
  grille.scale.set(plan.largeur / Math.max(plan.largeur, plan.profondeur), 1, plan.profondeur / Math.max(plan.largeur, plan.profondeur));
  monde.add(grille);
}

const camera = new THREE.PerspectiveCamera(60, 4 / 3, 0.01, 20);
camera.position.set(0, 1.4, 0.4); // le téléphone, tenu à hauteur de poitrine
camera.lookAt(0.15, 0.45, -1.1);

const rendu = new THREE.WebGLRenderer({ antialias: true });
rendu.setPixelRatio(Math.min(window.devicePixelRatio, 2));
rendu.domElement.tabIndex = 0;
rendu.domElement.setAttribute('role', 'application');
rendu.domElement.setAttribute('aria-label', 'Vue simulée de la pièce. Flèches : viser ; Entrée : poser une plante.');
conteneur.append(rendu.domElement);

// ---------- Hit-test simulé : l'équivalent de frame.getHitTestResults() ----------
interface Impact { surface: string; pose: THREE.Matrix4 }

function hitTest(rayon: THREE.Ray): Impact | null {
  const impacts: { distance: number; impact: Impact }[] = [];
  for (const plan of plans) {
    // Le plan tel qu'il est AUJOURD'HUI dans la carte (après d'éventuels recalages)
    const centre = plan.centre.clone().add(monde.position);
    const point = rayon.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -centre.y), new THREE.Vector3());
    if (!point) continue;
    const dedans = Math.abs(point.x - centre.x) <= plan.largeur / 2 && Math.abs(point.z - centre.z) <= plan.profondeur / 2;
    if (!dedans) continue;
    // Une pose = position + orientation (ici l'axe y suit la normale de la surface)
    impacts.push({ distance: point.distanceTo(rayon.origin), impact: { surface: plan.nom, pose: new THREE.Matrix4().makeTranslation(point.x, point.y, point.z) } });
  }
  impacts.sort((a, b) => a.distance - b.distance); // WebXR renvoie aussi le plus proche en premier
  return impacts[0]?.impact ?? null;
}

// ---------- Réticule et viseur ----------
const reticule = new THREE.Mesh(
  new THREE.RingGeometry(0.05, 0.07, 32).rotateX(-Math.PI / 2),
  new THREE.MeshBasicMaterial({ color: 0xffffff }),
);
reticule.matrixAutoUpdate = false;
reticule.visible = false;
scene.add(reticule);

const viseur = new THREE.Vector2(0, 0); // coordonnées normalisées (-1 à 1), comme le centre de l'écran
const lanceur = new THREE.Raycaster();
let impactCourant: Impact | null = null;

function viser(): void {
  lanceur.setFromCamera(viseur, camera);
  impactCourant = hitTest(lanceur.ray);
  reticule.visible = impactCourant !== null;
  if (impactCourant) reticule.matrix.copy(impactCourant.pose);
}

// ---------- Poser : avec ou sans ancre ----------
let nombre = 0;
function poser(): void {
  if (!impactCourant) {
    annonce.textContent = 'Aucune surface visée : rien n\\'est posé.';
    return;
  }
  const plante = new THREE.Group();
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.045, 0.1, 24), new THREE.MeshStandardMaterial({ color: 0xb45309 }));
  pot.position.y = 0.05;
  const feuillage = new THREE.Mesh(new THREE.SphereGeometry(0.08, 24, 12), new THREE.MeshStandardMaterial({ color: 0x15803d }));
  feuillage.position.y = 0.17;
  plante.add(pot, feuillage);
  const position = new THREE.Vector3().setFromMatrixPosition(impactCourant.pose);
  if (caseAncres.checked) {
    // Ancrée : rattachée à la carte du monde, elle suit chaque recalage
    monde.add(plante);
    plante.position.copy(position).sub(monde.position);
  } else {
    // Simple pose : des coordonnées figées dans l'espace de référence
    scene.add(plante);
    plante.position.copy(position);
  }
  nombre += 1;
  annonce.textContent = 'Plante ' + nombre + ' posée sur ' + impactCourant.surface + (caseAncres.checked ? ', avec une ancre.' : ', sans ancre.');
}

// ---------- Entrées : souris et clavier, une seule logique ----------
rendu.domElement.addEventListener('pointermove', (e) => {
  const zone = rendu.domElement.getBoundingClientRect();
  viseur.set(((e.clientX - zone.left) / zone.width) * 2 - 1, -((e.clientY - zone.top) / zone.height) * 2 + 1);
  viser();
});
rendu.domElement.addEventListener('click', () => { viser(); poser(); });
rendu.domElement.addEventListener('keydown', (e) => {
  const pas = 0.05;
  const deplacements: Record<string, [number, number]> = {
    ArrowLeft: [-pas, 0], ArrowRight: [pas, 0], ArrowUp: [0, pas], ArrowDown: [0, -pas],
  };
  const d = deplacements[e.key];
  if (d) {
    e.preventDefault();
    viseur.set(THREE.MathUtils.clamp(viseur.x + d[0], -1, 1), THREE.MathUtils.clamp(viseur.y + d[1], -1, 1));
    viser();
  } else if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    poser();
  }
});

// ---------- Réglages ----------
curseurLumiere.addEventListener('input', () => {
  // Sur un vrai appareil, XREstimatedLight ajuste la lumière d'après la caméra
  lumiere.intensity = Number(curseurLumiere.value);
});
document.querySelector('#recaler')!.addEventListener('click', () => {
  monde.position.x += 0.12;
  monde.position.z += 0.08;
  viser();
  annonce.textContent = 'Le suivi s\\'est recalé : la carte du monde a bougé de quelques centimètres.';
});
document.querySelector('#vider')!.addEventListener('click', () => {
  for (const objet of [...scene.children, ...monde.children]) {
    if (objet instanceof THREE.Group && objet !== monde) objet.removeFromParent();
  }
  monde.position.set(0, 0, 0);
  nombre = 0;
  viser();
  annonce.textContent = 'Toutes les plantes ont été retirées.';
});

// ---------- La vraie réalité augmentée est-elle disponible ? ----------
async function detecter(): Promise<void> {
  const xr = (navigator as Navigator & { xr?: any }).xr;
  if (!xr) {
    etatXr.textContent = 'WebXR est absent de ce navigateur (ou la page n\\'est pas sécurisée) : la simulation suffit pour apprendre.';
    return;
  }
  try {
    const ok = await xr.isSessionSupported('immersive-ar');
    etatXr.textContent = ok
      ? 'Ce navigateur annonce la prise en charge de immersive-ar : essayez le vrai code dans un projet local.'
      : 'Ce navigateur ne propose pas de session immersive-ar ici.';
  } catch {
    etatXr.textContent = 'WebXR est bloqué dans cet aperçu (iframe non autorisée) : la simulation suffit pour apprendre.';
  }
}
void detecter();

// ---------- Taille et boucle ----------
function ajusterTaille(): void {
  const largeur = conteneur.clientWidth;
  const hauteur = conteneur.clientHeight;
  if (largeur === 0 || hauteur === 0) return;
  camera.aspect = largeur / hauteur;
  camera.updateProjectionMatrix();
  rendu.setSize(largeur, hauteur);
}
new ResizeObserver(ajusterTaille).observe(conteneur);
ajusterTaille();
viser();
rendu.setAnimationLoop(() => rendu.render(scene, camera));`,
};
