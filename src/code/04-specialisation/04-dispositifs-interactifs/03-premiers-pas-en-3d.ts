// Code des exemples interactifs de la page `04-specialisation/04-dispositifs-interactifs/03-premiers-pas-en-3d.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quiz : passer des pixels du canvas aux coordonnées normalisées attendues par le Raycaster. */
export const quizNdc = `// Le canvas mesure 400 × 300 pixels CSS.
// L'utilisateur clique à 300 pixels du bord gauche et 75 pixels du bord haut.
const largeur = 400;
const hauteur = 300;
const offsetX = 300;
const offsetY = 75;

const x = (offsetX / largeur) * 2 - 1;
const y = -(offsetY / hauteur) * 2 + 1;

console.log(x, y);`;

/** Playground : une scène Three.js minimale avec survol et sélection par lancer de rayon. */
export const playgroundScene: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Trois formes</h1>
  <p id="aide">Survolez une forme, cliquez pour la sélectionner. Les boutons font de même au clavier.</p>
  <div id="scene"></div>
  <div class="commandes" role="group" aria-label="Sélectionner une forme">
    <button type="button" data-nom="cube" aria-pressed="false">Cube</button>
    <button type="button" data-nom="sphère" aria-pressed="false">Sphère</button>
    <button type="button" data-nom="cône" aria-pressed="false">Cône</button>
  </div>
  <p id="annonce" role="status"></p>
  <script type="module" src="script.ts"></script>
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
#aide { margin: 0 0 0.75rem; color: #334155; }
#scene { width: 100%; aspect-ratio: 4 / 3; border-radius: 8px; overflow: hidden; }
#scene canvas { display: block; }
.commandes { display: flex; gap: 0.75rem; margin-top: 0.75rem; }
button {
  font: inherit;
  padding: 0.35rem 0.9rem;
  border: 2px solid #1e3a8a;
  border-radius: 6px;
  background: white;
  color: #1e3a8a;
  cursor: pointer;
}
button[aria-pressed="true"] { background: #1e3a8a; color: white; }
button:focus-visible { outline: 3px solid #b45309; outline-offset: 2px; }`,
  '/script.ts': `// Version figée dans l'URL : le même code à chaque chargement
import * as THREE from 'https://esm.sh/three@0.170.0';

const conteneur = document.querySelector<HTMLDivElement>('#scene')!;
const annonce = document.querySelector<HTMLParagraphElement>('#annonce')!;
const boutons = [...document.querySelectorAll<HTMLButtonElement>('.commandes button')];
const mouvementReduit = window.matchMedia('(prefers-reduced-motion: reduce)');

// 1. Scène, caméra, moteur de rendu
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xe2e8f0);
// champ de vision vertical (degrés), rapport largeur/hauteur, plans proche et lointain
const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
camera.position.set(0, 2.5, 6); // un peu au-dessus, en reculant sur l'axe z
camera.lookAt(0, 0.5, 0);

const rendu = new THREE.WebGLRenderer({ antialias: true });
rendu.setPixelRatio(Math.min(window.devicePixelRatio, 2));
rendu.domElement.setAttribute('role', 'img');
rendu.domElement.setAttribute('aria-label', 'Un cube bleu, une sphère verte et un cône orange posés sur un sol gris');
conteneur.append(rendu.domElement);

// 2. Lumières : sans elles, un MeshStandardMaterial reste noir
scene.add(new THREE.HemisphereLight(0xffffff, 0x94a3b8, 1.5));
const soleil = new THREE.DirectionalLight(0xffffff, 2);
soleil.position.set(3, 5, 4);
scene.add(soleil);

// 3. Le sol et les trois formes (un matériau par forme, pour les colorer séparément)
const sol = new THREE.Mesh(
  new THREE.PlaneGeometry(10, 10),
  new THREE.MeshStandardMaterial({ color: 0xcbd5e1 }),
);
sol.rotation.x = -Math.PI / 2; // le plan est vertical à sa création : on le couche
scene.add(sol);

function creer(nom: string, geometrie: THREE.BufferGeometry, couleur: number, x: number): THREE.Mesh {
  const maillage = new THREE.Mesh(geometrie, new THREE.MeshStandardMaterial({ color: couleur }));
  maillage.name = nom;
  maillage.position.set(x, 0.6, 0); // y vers le haut : posé sur le sol
  scene.add(maillage);
  return maillage;
}

const formes = [
  creer('cube', new THREE.BoxGeometry(1, 1, 1), 0x2563eb, -2),
  creer('sphère', new THREE.SphereGeometry(0.6, 32, 16), 0x16a34a, 0),
  creer('cône', new THREE.ConeGeometry(0.6, 1.2, 32), 0xea580c, 2),
];

// 4. Survol et sélection
let survolee: THREE.Mesh | null = null;
let choisie: THREE.Mesh | null = null;

function majApparence(): void {
  for (const forme of formes) {
    const materiau = forme.material as THREE.MeshStandardMaterial;
    // emissive : une lueur propre au matériau, indépendante des lumières
    materiau.emissive.setHex(forme === choisie ? 0x444444 : forme === survolee ? 0x222222 : 0x000000);
  }
  for (const bouton of boutons) {
    bouton.setAttribute('aria-pressed', String(bouton.dataset.nom === choisie?.name));
  }
}

function choisir(forme: THREE.Mesh | null): void {
  choisie = forme;
  annonce.textContent = forme ? 'Sélection : ' + forme.name + '.' : 'Aucune sélection.';
  majApparence();
}

// Lancer de rayon : de la caméra, à travers le point visé, jusqu'aux objets
const rayon = new THREE.Raycaster();
const pointeur = new THREE.Vector2();

function formeSousLePointeur(e: PointerEvent | MouseEvent): THREE.Mesh | null {
  const zone = rendu.domElement.getBoundingClientRect();
  // pixels → coordonnées normalisées : de -1 à 1, y vers le haut
  pointeur.x = ((e.clientX - zone.left) / zone.width) * 2 - 1;
  pointeur.y = -((e.clientY - zone.top) / zone.height) * 2 + 1;
  rayon.setFromCamera(pointeur, camera);
  const touches = rayon.intersectObjects(formes, false); // triées de la plus proche à la plus lointaine
  return touches.length > 0 ? (touches[0].object as THREE.Mesh) : null;
}

rendu.domElement.addEventListener('pointermove', (e) => {
  const forme = formeSousLePointeur(e);
  if (forme === survolee) return;
  survolee = forme;
  rendu.domElement.style.cursor = forme ? 'pointer' : 'default';
  majApparence();
});
rendu.domElement.addEventListener('pointerleave', () => {
  survolee = null;
  majApparence();
});
rendu.domElement.addEventListener('click', (e) => choisir(formeSousLePointeur(e)));

for (const bouton of boutons) {
  bouton.addEventListener('click', () => {
    const forme = formes.find((f) => f.name === bouton.dataset.nom) ?? null;
    choisir(forme === choisie ? null : forme); // second appui : désélection
  });
}

// 5. Redimensionnement : on observe le conteneur, pas seulement la fenêtre
function ajusterTaille(): void {
  const largeur = conteneur.clientWidth;
  const hauteur = conteneur.clientHeight;
  if (largeur === 0 || hauteur === 0) return;
  camera.aspect = largeur / hauteur;
  camera.updateProjectionMatrix(); // sans cet appel, l'image est déformée
  rendu.setSize(largeur, hauteur);
}
new ResizeObserver(ajusterTaille).observe(conteneur);
ajusterTaille();

// 6. La boucle : la forme choisie tourne, sauf si le mouvement réduit est demandé
let precedent: number | null = null;

function animer(temps: number): void {
  const dt = precedent === null ? 0 : Math.min((temps - precedent) / 1000, 0.1);
  precedent = temps;
  if (choisie && !mouvementReduit.matches) choisie.rotation.y += 1.5 * dt; // radians par seconde
  rendu.render(scene, camera);
}
rendu.setAnimationLoop(animer);

// Onglet caché : on arrête la boucle (null), on la relance au retour
document.addEventListener('visibilitychange', () => {
  precedent = null;
  rendu.setAnimationLoop(document.hidden ? null : animer);
});`,
};
