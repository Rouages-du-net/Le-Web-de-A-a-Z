// Code des exemples interactifs de la page `05-autonomie-professionnelle/01-front-avance/05-graphismes-interactifs.mdx`.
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

/** Playground : mini-jeu en Canvas 2D (boucle, temps écoulé, clavier et pointeur, pause). */
export const playgroundJeu: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Attrape-fruits</h1>
  <p id="aide">
    Déplacez le panier avec les flèches gauche et droite,
    ou avec la souris ou le doigt sur la zone de jeu.
  </p>
  <canvas id="jeu" role="img" aria-label="Zone de jeu : un panier en bas, des fruits qui tombent"></canvas>
  <div class="barre">
    <button type="button" id="pause">Jouer</button>
    <p id="score">Score : 0 · Manqués : 0</p>
  </div>
  <p id="annonce" role="status"></p>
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
#aide { margin: 0 0 0.75rem; color: #334155; }
#jeu {
  display: block;
  width: 100%;
  aspect-ratio: 4 / 3;
  background: #e0f2fe;
  border-radius: 8px;
  touch-action: none; /* le doigt déplace le panier, pas la page */
}
.barre { display: flex; align-items: center; gap: 1rem; margin-top: 0.75rem; }
.barre p { margin: 0; font-variant-numeric: tabular-nums; }
button {
  font: inherit;
  padding: 0.4rem 1rem;
  border: none;
  border-radius: 6px;
  background: #1e3a8a;
  color: white;
  cursor: pointer;
}
button:focus-visible { outline: 3px solid #f59e0b; outline-offset: 2px; }`,
  '/script.ts': `interface Fruit {
  x: number;
  y: number;
  vitesse: number; // pixels par seconde
}

const RAYON = 10;
const HAUTEUR_PANIER = 14;

const canvas = document.querySelector<HTMLCanvasElement>('#jeu')!;
const ctx = canvas.getContext('2d')!;
const boutonPause = document.querySelector<HTMLButtonElement>('#pause')!;
const affichageScore = document.querySelector<HTMLParagraphElement>('#score')!;
const annonce = document.querySelector<HTMLParagraphElement>('#annonce')!;

// 1. L'état : tout ce qui décrit le jeu à un instant donné
const etat = {
  largeur: 0,
  hauteur: 0,
  panierX: 0, // centre du panier, en pixels CSS
  largeurPanier: 70,
  vitessePanier: 360, // pixels par seconde
  touches: { gauche: false, droite: false },
  cibleX: null as number | null, // position demandée par le pointeur
  fruits: [] as Fruit[],
  avantProchainFruit: 0, // secondes
  score: 0,
  manques: 0,
  enPause: true,
};

const borner = (x: number): number =>
  Math.min(Math.max(x, etat.largeurPanier / 2), etat.largeur - etat.largeurPanier / 2);

const texteScore = (): string => 'Score : ' + etat.score + ' · Manqués : ' + etat.manques;

// Rendu net : le tampon du canvas suit la densité de pixels de l'écran
function ajusterTaille(): void {
  const ratio = window.devicePixelRatio || 1;
  etat.largeur = canvas.clientWidth;
  etat.hauteur = canvas.clientHeight;
  canvas.width = Math.round(etat.largeur * ratio);
  canvas.height = Math.round(etat.hauteur * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0); // ensuite, on dessine en pixels CSS
  etat.panierX = borner(etat.panierX || etat.largeur / 2);
  dessiner();
}

// 2. La mise à jour : dt est le temps écoulé depuis l'image précédente, en secondes
function mettreAJour(dt: number): void {
  const direction = Number(etat.touches.droite) - Number(etat.touches.gauche);
  if (direction !== 0) {
    etat.cibleX = null; // le clavier reprend la main
    etat.panierX += direction * etat.vitessePanier * dt;
  } else if (etat.cibleX !== null) {
    etat.panierX = etat.cibleX;
  }
  etat.panierX = borner(etat.panierX);

  etat.avantProchainFruit -= dt;
  if (etat.avantProchainFruit <= 0) {
    etat.fruits.push({
      x: RAYON + Math.random() * (etat.largeur - 2 * RAYON),
      y: -RAYON,
      vitesse: 120 + Math.random() * 80,
    });
    etat.avantProchainFruit = 0.9;
  }

  const hautPanier = etat.hauteur - HAUTEUR_PANIER - 6;
  const restants: Fruit[] = [];
  for (const fruit of etat.fruits) {
    fruit.y += fruit.vitesse * dt;
    const attrape =
      fruit.y + RAYON >= hautPanier &&
      fruit.y < hautPanier + HAUTEUR_PANIER &&
      Math.abs(fruit.x - etat.panierX) <= etat.largeurPanier / 2;
    if (attrape) etat.score++;
    else if (fruit.y - RAYON > etat.hauteur) etat.manques++;
    else restants.push(fruit);
  }
  etat.fruits = restants;
}

// 3. Le dessin : on efface tout et on redessine l'état, à chaque image
function dessiner(): void {
  ctx.clearRect(0, 0, etat.largeur, etat.hauteur);

  ctx.fillStyle = '#16a34a';
  for (const fruit of etat.fruits) {
    ctx.beginPath();
    ctx.arc(fruit.x, fruit.y, RAYON, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(
    etat.panierX - etat.largeurPanier / 2,
    etat.hauteur - HAUTEUR_PANIER - 6,
    etat.largeurPanier,
    HAUTEUR_PANIER,
  );

  if (etat.enPause) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.6)';
    ctx.fillRect(0, 0, etat.largeur, etat.hauteur);
    ctx.fillStyle = 'white';
    ctx.font = '600 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    const debut = etat.score === 0 && etat.manques === 0;
    ctx.fillText(debut ? 'Appuyez sur Jouer' : 'Pause', etat.largeur / 2, etat.hauteur / 2);
  }
}

// La boucle : rAF appelle boucle() avant chaque image affichée
let idImage = 0;
let precedent: number | null = null;

function boucle(maintenant: number): void {
  // Premier appel : rien à mesurer. Après une longue absence : on borne le saut.
  const dt = precedent === null ? 0 : Math.min((maintenant - precedent) / 1000, 0.1);
  precedent = maintenant;
  mettreAJour(dt);
  dessiner();
  const texte = texteScore();
  if (affichageScore.textContent !== texte) affichageScore.textContent = texte;
  if (!etat.enPause) idImage = requestAnimationFrame(boucle);
}

function reprendre(): void {
  etat.enPause = false;
  precedent = null;
  boutonPause.textContent = 'Pause';
  annonce.textContent = '';
  idImage = requestAnimationFrame(boucle);
}

function mettreEnPause(): void {
  etat.enPause = true;
  cancelAnimationFrame(idImage);
  boutonPause.textContent = 'Reprendre';
  annonce.textContent = 'Jeu en pause. ' + texteScore() + '.';
  dessiner();
}

// Les événements ne déplacent rien : ils modifient l'état, la boucle fait le reste
boutonPause.addEventListener('click', () => (etat.enPause ? reprendre() : mettreEnPause()));

document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') etat.touches.gauche = true;
  else if (e.key === 'ArrowRight') etat.touches.droite = true;
  else return;
  e.preventDefault(); // pas de défilement de la page
});
document.addEventListener('keyup', (e) => {
  if (e.key === 'ArrowLeft') etat.touches.gauche = false;
  if (e.key === 'ArrowRight') etat.touches.droite = false;
});
window.addEventListener('blur', () => {
  etat.touches = { gauche: false, droite: false }; // évite une touche « collée »
});

canvas.addEventListener('pointermove', (e) => { etat.cibleX = e.offsetX; });
canvas.addEventListener('pointerdown', (e) => { etat.cibleX = e.offsetX; });

// Onglet caché : on met en pause plutôt que de laisser filer la partie
document.addEventListener('visibilitychange', () => {
  if (document.hidden && !etat.enPause) mettreEnPause();
});

window.addEventListener('resize', ajusterTaille);
ajusterTaille();`,
};

/** Playground : un cube Three.js piloté par un curseur et un bouton. */
export const playgroundThree: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Un cube en WebGL</h1>
  <div id="scene"></div>
  <div class="commandes">
    <label for="vitesse">Vitesse de rotation</label>
    <input type="range" id="vitesse" min="-3" max="3" step="0.1" value="1">
    <output id="valeur" for="vitesse">1.0 rad/s</output>
    <button type="button" id="pause">Pause</button>
  </div>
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
h1 { font-size: 1.4rem; margin: 0 0 0.75rem; }
#scene { width: 100%; aspect-ratio: 4 / 3; border-radius: 8px; overflow: hidden; }
#scene canvas { display: block; }
.commandes { display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem; margin-top: 0.75rem; }
output { font-variant-numeric: tabular-nums; min-width: 5rem; }
button {
  font: inherit;
  padding: 0.4rem 1rem;
  border: none;
  border-radius: 6px;
  background: #1e3a8a;
  color: white;
  cursor: pointer;
}
button:focus-visible, input:focus-visible { outline: 3px solid #f59e0b; outline-offset: 2px; }`,
  '/script.ts': `// Version figée dans l'URL : le même code à chaque chargement,
// même quand une nouvelle version de Three.js est publiée
import * as THREE from 'https://esm.sh/three@0.170.0';

const conteneur = document.querySelector<HTMLDivElement>('#scene')!;
const curseur = document.querySelector<HTMLInputElement>('#vitesse')!;
const valeur = document.querySelector<HTMLOutputElement>('#valeur')!;
const boutonPause = document.querySelector<HTMLButtonElement>('#pause')!;

// 1. La scène, la caméra et le moteur de rendu
const scene = new THREE.Scene();
// champ de vision vertical (degrés), ratio largeur/hauteur, plans proche et lointain
const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
camera.position.z = 4;

const rendu = new THREE.WebGLRenderer({ antialias: true });
rendu.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // net, sans exploser le coût
rendu.setClearColor(0xe2e8f0);
rendu.domElement.setAttribute('role', 'img');
rendu.domElement.setAttribute('aria-label', 'Un cube bleu qui tourne sur lui-même');
conteneur.append(rendu.domElement);

// 2. Un maillage = une géométrie (la forme) + un matériau (l'aspect)
const geometrie = new THREE.BoxGeometry(1.5, 1.5, 1.5);
const materiau = new THREE.MeshStandardMaterial({ color: 0x2563eb });
const cube = new THREE.Mesh(geometrie, materiau);
scene.add(cube);

// 3. Des lumières : sans elles, un MeshStandardMaterial reste noir
const soleil = new THREE.DirectionalLight(0xffffff, 2);
soleil.position.set(3, 4, 5);
scene.add(soleil, new THREE.AmbientLight(0xffffff, 0.5));

// 4. Redimensionnement : ratio de la caméra et taille du canvas
function ajusterTaille(): void {
  const largeur = conteneur.clientWidth;
  const hauteur = conteneur.clientHeight;
  camera.aspect = largeur / hauteur;
  camera.updateProjectionMatrix();
  rendu.setSize(largeur, hauteur);
  rendu.render(scene, camera);
}
window.addEventListener('resize', ajusterTaille);
ajusterTaille();

// 5. La boucle : setAnimationLoop appelle animer() avant chaque image
let vitesse = Number(curseur.value); // radians par seconde
let precedent: number | null = null;

function animer(temps: number): void {
  const dt = precedent === null ? 0 : Math.min((temps - precedent) / 1000, 0.1);
  precedent = temps;
  cube.rotation.y += vitesse * dt;
  cube.rotation.x += vitesse * 0.3 * dt;
  rendu.render(scene, camera);
}

let enPause = false;
function basculer(pause: boolean): void {
  enPause = pause;
  precedent = null;
  rendu.setAnimationLoop(pause ? null : animer); // null arrête la boucle
  boutonPause.textContent = pause ? 'Reprendre' : 'Pause';
}

curseur.addEventListener('input', () => {
  vitesse = Number(curseur.value);
  valeur.textContent = vitesse.toFixed(1) + ' rad/s';
});
boutonPause.addEventListener('click', () => basculer(!enPause));
document.addEventListener('visibilitychange', () => {
  if (document.hidden) basculer(true);
});

// Mouvement réduit demandé : on démarre à l'arrêt, l'utilisateur décide
basculer(window.matchMedia('(prefers-reduced-motion: reduce)').matches);`,
};
