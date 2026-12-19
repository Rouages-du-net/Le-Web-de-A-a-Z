// Code des exemples interactifs de la page `05-autonomie-professionnelle/08-dispositifs-interactifs/01-graphismes-interactifs.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quiz : vitesse avec et sans temps écoulé, à 60 Hz et à 120 Hz. */
export const quizDeltaTime = `// rAF appelle la mise à jour une fois par image affichée :
// 60 fois par seconde sur un écran à 60 Hz, 120 fois sur un écran à 120 Hz.

// Version A : un pas fixe à chaque image
function mettreAJourA(): void {
  fruit.y += 2; // pixels par image
}

// Version B : dt = temps écoulé depuis l'image précédente, en secondes
function mettreAJourB(dt: number): void {
  fruit.y += 120 * dt; // pixels par seconde
}`;

/** Quiz : ce qu'un lecteur d'écran trouve dans un canvas sans contenu. */
export const quizLecteurEcran = `<canvas id="tableau" width="400" height="200"></canvas>

<script type="module">
  const ctx = document.querySelector('#tableau').getContext('2d');
  ctx.font = '24px system-ui';
  ctx.fillText('Score : 12 — Niveau 3', 20, 50);
  ctx.fillRect(20, 80, 240, 30); // barre de vie
</script>`;

/** Playground : une scène prête pour la réalité virtuelle (WebXR), utilisable aussi à la souris. */
export const playgroundXr: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Galerie en réalité virtuelle</h1>
  <p id="aide">
    À la souris : cliquez sur une forme pour la sélectionner, sur le sol pour vous y déplacer.
    En réalité virtuelle : visez avec une manette et appuyez sur la gâchette.
  </p>
  <div id="scene"></div>
  <p id="etat-xr">Vérification de la prise en charge de WebXR…</p>
  <button type="button" id="entrer" hidden>Entrer en réalité virtuelle</button>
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
#aide, #etat-xr { margin: 0 0 0.75rem; color: #334155; }
#etat-xr { margin-top: 0.75rem; }
#scene { width: 100%; aspect-ratio: 4 / 3; border-radius: 8px; overflow: hidden; }
#scene canvas { display: block; }
button {
  font: inherit;
  padding: 0.4rem 1rem;
  border: none;
  border-radius: 6px;
  background: #1e3a8a;
  color: white;
  cursor: pointer;
}
button:focus-visible { outline: 3px solid #b45309; outline-offset: 2px; }`,
  '/script.ts': `import * as THREE from 'https://esm.sh/three@0.170.0';

const conteneur = document.querySelector<HTMLDivElement>('#scene')!;
const etatXr = document.querySelector<HTMLParagraphElement>('#etat-xr')!;
const boutonEntrer = document.querySelector<HTMLButtonElement>('#entrer')!;
const annonce = document.querySelector<HTMLParagraphElement>('#annonce')!;
const mouvementReduit = window.matchMedia('(prefers-reduced-motion: reduce)');

// ---------- Scène : unités en mètres, comme WebXR ----------
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xe2e8f0);
scene.add(new THREE.HemisphereLight(0xffffff, 0x94a3b8, 1.5));
const soleil = new THREE.DirectionalLight(0xffffff, 2);
soleil.position.set(2, 4, 3);
scene.add(soleil);

const rendu = new THREE.WebGLRenderer({ antialias: true });
rendu.setPixelRatio(Math.min(window.devicePixelRatio, 2));
rendu.xr.enabled = true; // le moteur saura dessiner dans un casque
rendu.domElement.setAttribute('role', 'img');
rendu.domElement.setAttribute('aria-label', 'Trois formes posées à hauteur de table devant vous, sur un sol gris');
conteneur.append(rendu.domElement);

// Le « rig » porte la caméra et les manettes : pour déplacer l'utilisateur,
// on déplace le rig. En immersion, le casque impose la pose de la caméra.
const rig = new THREE.Group();
scene.add(rig);
const camera = new THREE.PerspectiveCamera(60, 1, 0.05, 50);
camera.position.set(0, 1.6, 0); // hauteur des yeux, hors immersion
rig.add(camera);
camera.lookAt(0, 1, -1.5);

const sol = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), new THREE.MeshStandardMaterial({ color: 0xcbd5e1 }));
sol.rotation.x = -Math.PI / 2;
scene.add(sol);

function creer(nom: string, geometrie: THREE.BufferGeometry, couleur: number, x: number): THREE.Mesh {
  const maillage = new THREE.Mesh(geometrie, new THREE.MeshStandardMaterial({ color: couleur }));
  maillage.name = nom;
  maillage.position.set(x, 1, -1.5); // 1 m de haut, 1,5 m devant
  scene.add(maillage);
  return maillage;
}
const formes = [
  creer('cube', new THREE.BoxGeometry(0.3, 0.3, 0.3), 0x2563eb, -0.6),
  creer('sphère', new THREE.SphereGeometry(0.18, 32, 16), 0x16a34a, 0),
  creer('cône', new THREE.ConeGeometry(0.18, 0.36, 32), 0xea580c, 0.6),
];

// ---------- Une seule logique d'interaction, quelle que soit l'entrée ----------
let choisie: THREE.Mesh | null = null;
const rayon = new THREE.Raycaster();

function agir(source: string): void {
  // Le rayon a été orienté par la souris ou par une manette : la suite est commune
  const surForme = rayon.intersectObjects(formes, false)[0];
  if (surForme) {
    choisie = surForme.object as THREE.Mesh;
    for (const f of formes) (f.material as THREE.MeshStandardMaterial).emissive.setHex(f === choisie ? 0x444444 : 0);
    annonce.textContent = 'Sélection : ' + choisie.name + ' (' + source + ').';
    return;
  }
  const surSol = rayon.intersectObject(sol, false)[0];
  if (surSol) {
    // Téléportation : le rig se place sous le point visé, en tenant compte
    // du décalage de la tête dans l'espace de jeu
    rig.position.set(surSol.point.x - camera.position.x, 0, surSol.point.z - camera.position.z);
    annonce.textContent = 'Déplacement (' + source + ').';
  }
}

// Souris, doigt, stylet : rayon depuis la caméra
const pointeur = new THREE.Vector2();
rendu.domElement.addEventListener('click', (e) => {
  const zone = rendu.domElement.getBoundingClientRect();
  pointeur.x = ((e.clientX - zone.left) / zone.width) * 2 - 1;
  pointeur.y = -((e.clientY - zone.top) / zone.height) * 2 + 1;
  rayon.setFromCamera(pointeur, camera);
  agir('pointeur');
});

// Manettes : rayon depuis la manette, dans la direction où elle pointe (-z local)
const rotation = new THREE.Matrix4();
for (const indice of [0, 1]) {
  const manette = rendu.xr.getController(indice); // espace de visée de la manette
  rig.add(manette);
  // un trait de 3 m matérialise la visée
  const trait = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, -3)]),
    new THREE.LineBasicMaterial({ color: 0x1e3a8a }),
  );
  manette.add(trait);
  manette.addEventListener('connected', (e) => {
    manette.userData.main = e.data.handedness; // 'left', 'right' ou 'none'
  });
  manette.addEventListener('select', () => {
    rotation.identity().extractRotation(manette.matrixWorld);
    rayon.ray.origin.setFromMatrixPosition(manette.matrixWorld);
    rayon.ray.direction.set(0, 0, -1).applyMatrix4(rotation);
    agir('manette ' + (manette.userData.main ?? indice));
  });
}

// ---------- Entrer en réalité virtuelle : détecter, puis demander sur un geste ----------
function indisponible(message: string): void {
  etatXr.textContent = message + ' La scène reste utilisable à la souris.';
  boutonEntrer.hidden = true;
}

async function preparerBouton(): Promise<void> {
  // Dans un projet, installez @types/webxr pour typer navigator.xr ; ici, any suffit
  const xr = (navigator as Navigator & { xr?: any }).xr;
  if (!xr) return indisponible('WebXR n\\'est pas disponible ici (navigateur, ou page non sécurisée).');
  try {
    if (!(await xr.isSessionSupported('immersive-vr'))) return indisponible('Aucun casque de réalité virtuelle détecté.');
  } catch {
    // Dans une iframe, WebXR doit être autorisé (allow="xr-spatial-tracking") : ce n'est pas le cas de cet aperçu
    return indisponible('WebXR est bloqué dans cet aperçu.');
  }
  etatXr.textContent = 'Casque détecté.';
  boutonEntrer.hidden = false;
  boutonEntrer.addEventListener('click', async () => {
    const actuelle = rendu.xr.getSession();
    if (actuelle) return void actuelle.end();
    try {
      // local-floor : origine au sol, sous les pieds de l'utilisateur
      const session = await xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor'] });
      await rendu.xr.setSession(session);
      boutonEntrer.textContent = 'Quitter la réalité virtuelle';
      session.addEventListener('end', () => { boutonEntrer.textContent = 'Entrer en réalité virtuelle'; });
    } catch {
      annonce.textContent = 'Impossible d\\'ouvrir la session immersive.';
    }
  });
}
void preparerBouton();

// ---------- Taille et boucle ----------
function ajusterTaille(): void {
  if (rendu.xr.isPresenting) return; // en immersion, le casque fixe la taille
  const largeur = conteneur.clientWidth;
  const hauteur = conteneur.clientHeight;
  if (largeur === 0 || hauteur === 0) return;
  camera.aspect = largeur / hauteur;
  camera.updateProjectionMatrix();
  rendu.setSize(largeur, hauteur);
}
new ResizeObserver(ajusterTaille).observe(conteneur);
ajusterTaille();

let precedent: number | null = null;
// setAnimationLoop, et non requestAnimationFrame : en immersion, c'est le casque qui cadence
rendu.setAnimationLoop((temps: number) => {
  const dt = precedent === null ? 0 : Math.min((temps - precedent) / 1000, 0.1);
  precedent = temps;
  if (choisie && !mouvementReduit.matches) choisie.rotation.y += 1 * dt;
  rendu.render(scene, camera);
});`,
};
