// Code des exemples interactifs de la page `04-specialisation/04-dispositifs-interactifs/01-mini-jeu-canvas.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quiz : collisions AABB, bord commun, inclusion, chevauchement sur un seul axe. */
export const quizCollision = `interface Rect { x: number; y: number; l: number; h: number }

// Deux rectangles alignés sur les axes se chevauchent
// s'ils se chevauchent sur l'axe x ET sur l'axe y.
function chevauche(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.l && a.x + a.l > b.x
      && a.y < b.y + b.h && a.y + a.h > b.y;
}

const joueur = { x: 0, y: 0, l: 10, h: 10 };

console.log(chevauche(joueur, { x: 10, y: 0, l: 10, h: 10 })); // (1)
console.log(chevauche(joueur, { x: 4, y: 4, l: 2, h: 2 }));    // (2)
console.log(chevauche(joueur, { x: 5, y: 20, l: 10, h: 10 })); // (3)`;

/** Playground : le mini-jeu « Récolte » (machine à états, boucle, entrées, AABB, son, accessibilité). */
export const playgroundJeu: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Récolte</h1>
  <p id="aide">
    Récoltez un maximum de pièces en 30 secondes sans toucher les drones.
    Déplacez-vous avec les touches (modifiables dans les réglages),
    ou maintenez la souris ou le doigt sur la zone de jeu.
    Échap ou la touche de pause met le jeu en pause.
  </p>
  <canvas id="jeu" role="img"
    aria-label="Zone de jeu : votre carré bleu, une pièce dorée, deux drones rouges"></canvas>
  <p id="resume">Menu. Score : 0. Temps restant : 30 s.</p>
  <div class="barre">
    <button type="button" id="principal">Jouer</button>
    <button type="button" id="secondaire" hidden>Retour au menu</button>
  </div>
  <p id="annonce" role="status"></p>

  <details>
    <summary>Réglages</summary>
    <h2>Commandes</h2>
    <ul id="commandes"></ul>
    <p>
      <label><input type="checkbox" id="son" checked> Effets sonores</label>
    </p>
    <p>
      <label for="vitesse">Vitesse des drones</label>
      <select id="vitesse">
        <option value="1">Normale</option>
        <option value="0.6">Lente</option>
      </select>
    </p>
  </details>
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
h2 { font-size: 1rem; margin: 0.75rem 0 0.25rem; }
#aide { margin: 0 0 0.75rem; color: #334155; }
#jeu {
  display: block;
  width: 100%;
  aspect-ratio: 4 / 3;
  background: #e0f2fe;
  border-radius: 8px;
  touch-action: none; /* le doigt pilote le jeu, il ne fait pas défiler la page */
}
#resume { margin: 0.5rem 0 0; font-variant-numeric: tabular-nums; }
.barre { display: flex; gap: 0.75rem; margin-top: 0.75rem; }
button, select {
  font: inherit;
  padding: 0.35rem 0.9rem;
  border-radius: 6px;
}
button {
  border: none;
  background: #1e3a8a;
  color: white;
  cursor: pointer;
}
button:focus-visible, select:focus-visible, input:focus-visible, summary:focus-visible {
  outline: 3px solid #b45309;
  outline-offset: 2px;
}
details { margin-top: 1rem; }
summary { cursor: pointer; font-weight: 600; }
#commandes { list-style: none; padding: 0; margin: 0; display: grid; gap: 0.4rem; }
#commandes li { display: flex; align-items: center; gap: 0.5rem; }
#commandes span { min-width: 4.5rem; }
kbd {
  min-width: 2.5rem;
  text-align: center;
  padding: 0.1rem 0.4rem;
  border: 1px solid #64748b;
  border-radius: 4px;
  background: white;
}`,
  '/script.ts': `// ---------- Types et constantes ----------
type Phase = 'menu' | 'partie' | 'pause' | 'fin';
type Evenement = 'jouer' | 'pause' | 'reprendre' | 'terminer' | 'menu';
type Action = 'haut' | 'bas' | 'gauche' | 'droite' | 'pause';

interface Rect { x: number; y: number; l: number; h: number }
interface Drone extends Rect { vx: number; vy: number } // vitesses en pixels par seconde

const DUREE = 30; // secondes
const TAILLE = 24;
const VITESSE_JOUEUR = 220; // pixels par seconde

// La machine à états : depuis chaque phase, les seuls événements acceptés
const TRANSITIONS: Record<Phase, Partial<Record<Evenement, Phase>>> = {
  menu: { jouer: 'partie' },
  partie: { pause: 'pause', terminer: 'fin' },
  pause: { reprendre: 'partie', menu: 'menu' },
  fin: { jouer: 'partie', menu: 'menu' },
};

const canvas = document.querySelector<HTMLCanvasElement>('#jeu')!;
const ctx = canvas.getContext('2d')!;
const resume = document.querySelector<HTMLParagraphElement>('#resume')!;
const annonce = document.querySelector<HTMLParagraphElement>('#annonce')!;
const principal = document.querySelector<HTMLButtonElement>('#principal')!;
const secondaire = document.querySelector<HTMLButtonElement>('#secondaire')!;
const listeCommandes = document.querySelector<HTMLUListElement>('#commandes')!;
const caseSon = document.querySelector<HTMLInputElement>('#son')!;
const choixVitesse = document.querySelector<HTMLSelectElement>('#vitesse')!;

// ---------- L'état ----------
const etat = {
  phase: 'menu' as Phase,
  largeur: 0,
  hauteur: 0,
  joueur: { x: 0, y: 0, l: TAILLE, h: TAILLE } as Rect,
  piece: { x: 0, y: 0, l: 16, h: 16 } as Rect,
  drones: [] as Drone[],
  score: 0,
  temps: DUREE,
  cible: null as { x: number; y: number } | null, // point visé au pointeur
  eclat: 0, // durée restante du retour visuel après une pièce
  raison: '',
};

// Commandes remappables : e.code (position physique de la touche) et un nom à afficher
const commandes: Record<Action, { code: string; nom: string }> = {
  haut: { code: 'ArrowUp', nom: '↑' },
  bas: { code: 'ArrowDown', nom: '↓' },
  gauche: { code: 'ArrowLeft', nom: '←' },
  droite: { code: 'ArrowRight', nom: '→' },
  pause: { code: 'KeyP', nom: 'P' },
};
const NOMS: Record<Action, string> = { haut: 'Haut', bas: 'Bas', gauche: 'Gauche', droite: 'Droite', pause: 'Pause' };
const enfoncees = new Set<string>();
let enAttente: Action | null = null; // action en cours de remappage

const mouvementReduit = window.matchMedia('(prefers-reduced-motion: reduce)');

// ---------- Outils ----------
function chevauche(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.l && a.x + a.l > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
const borner = (v: number, min: number, max: number): number => Math.min(Math.max(v, min), max);
const actif = (action: Action): boolean => enfoncees.has(commandes[action].code);

// ---------- Son : un AudioContext créé lors d'un geste de l'utilisateur ----------
let audio: AudioContext | null = null;

function activerSon(): void {
  audio ??= new AudioContext();
  if (audio.state === 'suspended') void audio.resume();
}

function bip(frequence: number, duree: number): void {
  if (!audio || !caseSon.checked) return;
  const t = audio.currentTime;
  const oscillateur = audio.createOscillator();
  const volume = audio.createGain();
  oscillateur.frequency.value = frequence;
  volume.gain.setValueAtTime(0.15, t);
  volume.gain.exponentialRampToValueAtTime(0.001, t + duree); // pas de clic à la coupure
  oscillateur.connect(volume);
  volume.connect(audio.destination);
  oscillateur.start(t);
  oscillateur.stop(t + duree);
}

// ---------- Transitions ----------
function envoyer(evenement: Evenement): void {
  const suivante = TRANSITIONS[etat.phase][evenement];
  if (!suivante) return; // transition non prévue : ignorée
  const precedente = etat.phase;
  etat.phase = suivante;
  entrer(suivante, precedente);
}

function entrer(phase: Phase, depuis: Phase): void {
  if (phase === 'partie') {
    if (depuis !== 'pause') nouvellePartie();
    demarrerBoucle();
    annoncer(depuis === 'pause' ? 'Reprise.' : 'Partie lancée.');
  } else {
    arreterBoucle();
    if (phase === 'pause') annoncer(texteResume()); // « Pause. Score : … »
    if (phase === 'menu') { nouvellePartie(); annoncer('Retour au menu.'); }
    if (phase === 'fin') { bip(196, 0.4); annoncer(etat.raison + ' Score final : ' + etat.score + '.'); }
  }
  majBoutons();
  majResume();
  dessiner();
}

const BOUTON: Record<Phase, [string, Evenement]> = {
  menu: ['Jouer', 'jouer'],
  partie: ['Pause', 'pause'],
  pause: ['Reprendre', 'reprendre'],
  fin: ['Rejouer', 'jouer'],
};

function majBoutons(): void {
  principal.textContent = BOUTON[etat.phase][0];
  secondaire.hidden = etat.phase !== 'pause' && etat.phase !== 'fin';
}

// ---------- Alternative textuelle ----------
const NOM_PHASE: Record<Phase, string> = { menu: 'Menu', partie: 'Partie en cours', pause: 'Pause', fin: 'Partie terminée' };
const texteResume = (): string =>
  NOM_PHASE[etat.phase] + '. Score : ' + etat.score + '. Temps restant : ' + Math.ceil(etat.temps) + ' s.';

function majResume(): void {
  const texte = texteResume();
  if (resume.textContent !== texte) resume.textContent = texte; // pas d'écriture inutile du DOM
}

function annoncer(message: string): void {
  annonce.textContent = message; // région role="status" : lue sans déplacer le focus
}

// ---------- Mise en place ----------
function placerPiece(): void {
  const p = etat.piece;
  for (let essai = 0; essai < 20; essai++) {
    p.x = Math.random() * (etat.largeur - p.l);
    p.y = Math.random() * (etat.hauteur - p.h);
    if (!chevauche(p, etat.joueur)) return;
  }
}

function nouvellePartie(): void {
  etat.joueur.x = (etat.largeur - TAILLE) / 2;
  etat.joueur.y = (etat.hauteur - TAILLE) / 2;
  etat.drones = [
    { x: 8, y: 8, l: 30, h: 30, vx: 140, vy: 45 }, // départ le long des bords :
    { x: etat.largeur - 38, y: etat.hauteur - 38, l: 30, h: 30, vx: -110, vy: -55 }, // le joueur a le temps de réagir
  ];
  etat.score = 0;
  etat.temps = DUREE;
  etat.cible = null;
  etat.eclat = 0;
  placerPiece();
}

function ajusterTaille(): void {
  const ratio = window.devicePixelRatio || 1;
  etat.largeur = canvas.clientWidth;
  etat.hauteur = canvas.clientHeight;
  canvas.width = Math.round(etat.largeur * ratio);
  canvas.height = Math.round(etat.hauteur * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0); // on dessine ensuite en pixels CSS
  if (etat.phase === 'menu') nouvellePartie();
  dessiner();
}

// ---------- Mise à jour ----------
function deplacerJoueur(dt: number): void {
  const j = etat.joueur;
  let dx = Number(actif('droite')) - Number(actif('gauche'));
  let dy = Number(actif('bas')) - Number(actif('haut'));
  if (dx !== 0 || dy !== 0) {
    etat.cible = null; // le clavier reprend la main
  } else if (etat.cible) {
    dx = etat.cible.x - (j.x + j.l / 2);
    dy = etat.cible.y - (j.y + j.h / 2);
  }
  const distance = Math.hypot(dx, dy);
  if (distance > 0) {
    // même vitesse en diagonale, et on ne dépasse pas le point visé
    const pas = Math.min(VITESSE_JOUEUR * dt, etat.cible ? distance : Infinity);
    j.x += (dx / distance) * pas;
    j.y += (dy / distance) * pas;
  }
  j.x = borner(j.x, 0, etat.largeur - j.l);
  j.y = borner(j.y, 0, etat.hauteur - j.h);
}

function deplacerDrone(d: Drone, dt: number): void {
  const facteur = Number(choixVitesse.value);
  d.x += d.vx * facteur * dt;
  d.y += d.vy * facteur * dt;
  if (d.x < 0) { d.x = 0; d.vx = Math.abs(d.vx); }
  if (d.x + d.l > etat.largeur) { d.x = etat.largeur - d.l; d.vx = -Math.abs(d.vx); }
  if (d.y < 0) { d.y = 0; d.vy = Math.abs(d.vy); }
  if (d.y + d.h > etat.hauteur) { d.y = etat.hauteur - d.h; d.vy = -Math.abs(d.vy); }
}

function mettreAJour(dt: number): void {
  deplacerJoueur(dt);

  for (const drone of etat.drones) {
    deplacerDrone(drone, dt);
    if (chevauche(etat.joueur, drone)) {
      etat.raison = 'Touché par un drone !';
      envoyer('terminer');
      return;
    }
  }

  if (chevauche(etat.joueur, etat.piece)) {
    etat.score++;
    etat.eclat = 0.2;
    bip(880, 0.08);
    placerPiece();
  }
  etat.eclat = Math.max(0, etat.eclat - dt);

  etat.temps -= dt;
  if (etat.temps <= 0) {
    etat.temps = 0;
    etat.raison = 'Temps écoulé !';
    envoyer('terminer');
    return;
  }
  majResume();
}

// ---------- Dessin ----------
function dessiner(): void {
  ctx.clearRect(0, 0, etat.largeur, etat.hauteur);
  const anime = !mouvementReduit.matches;

  // la pièce « respire », sauf si l'utilisateur a demandé moins de mouvement
  const p = etat.piece;
  const pulsation = anime ? Math.sin(performance.now() / 150) * 1.5 : 0;
  ctx.fillStyle = '#b45309';
  ctx.beginPath();
  ctx.arc(p.x + p.l / 2, p.y + p.h / 2, p.l / 2 + pulsation, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#b91c1c';
  for (const d of etat.drones) ctx.fillRect(d.x, d.y, d.l, d.h);

  const j = etat.joueur;
  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(j.x, j.y, j.l, j.h);
  if (etat.eclat > 0) {
    // retour visuel : un contour fixe si le mouvement est réduit, qui s'élargit sinon
    const marge = anime ? 4 + (0.2 - etat.eclat) * 40 : 4;
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 3;
    ctx.strokeRect(j.x - marge, j.y - marge, j.l + 2 * marge, j.h + 2 * marge);
  }

  if (etat.phase !== 'partie') {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
    ctx.fillRect(0, 0, etat.largeur, etat.hauteur);
    ctx.fillStyle = 'white';
    ctx.font = '600 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    const textes: Record<Phase, string> = {
      menu: 'Appuyez sur Jouer',
      partie: '',
      pause: 'Pause',
      fin: etat.raison + ' ' + etat.score + ' point(s)',
    };
    ctx.fillText(textes[etat.phase], etat.largeur / 2, etat.hauteur / 2);
  }
}

// ---------- La boucle ----------
let idImage = 0;
let precedent: number | null = null;

function boucle(maintenant: number): void {
  // premier appel : rien à mesurer ; après une longue absence : saut borné
  const dt = precedent === null ? 0 : Math.min((maintenant - precedent) / 1000, 0.1);
  precedent = maintenant;
  mettreAJour(dt);
  dessiner();
  if (etat.phase === 'partie') idImage = requestAnimationFrame(boucle);
}

function demarrerBoucle(): void {
  precedent = null;
  cancelAnimationFrame(idImage);
  idImage = requestAnimationFrame(boucle);
}

function arreterBoucle(): void {
  cancelAnimationFrame(idImage);
  enfoncees.clear();
  etat.cible = null;
}

// ---------- Entrées : elles modifient l'état, la boucle fait le reste ----------
principal.addEventListener('click', () => {
  activerSon(); // geste de l'utilisateur : le navigateur autorise le son
  envoyer(BOUTON[etat.phase][1]);
});
secondaire.addEventListener('click', () => envoyer('menu'));

function basculerPause(): void {
  if (etat.phase === 'partie') envoyer('pause');
  else if (etat.phase === 'pause') envoyer('reprendre');
}

document.addEventListener('keydown', (e) => {
  if (enAttente) { remapper(e); return; }
  if (e.code === 'Escape' || e.code === commandes.pause.code) {
    if (etat.phase === 'partie' || etat.phase === 'pause') { e.preventDefault(); basculerPause(); }
    return;
  }
  const utilisee = Object.values(commandes).some((c) => c.code === e.code);
  if (utilisee && etat.phase === 'partie') {
    e.preventDefault(); // pas de défilement de la page pendant la partie
    enfoncees.add(e.code);
  }
});
document.addEventListener('keyup', (e) => enfoncees.delete(e.code));
window.addEventListener('blur', () => enfoncees.clear()); // évite une touche « collée »

canvas.addEventListener('pointerdown', (e) => {
  if (etat.phase !== 'partie') return;
  canvas.setPointerCapture(e.pointerId); // on suit le pointeur même hors du canvas
  etat.cible = { x: e.offsetX, y: e.offsetY };
});
canvas.addEventListener('pointermove', (e) => {
  if (canvas.hasPointerCapture(e.pointerId)) etat.cible = { x: e.offsetX, y: e.offsetY };
});
canvas.addEventListener('pointerup', () => { etat.cible = null; });
canvas.addEventListener('pointercancel', () => { etat.cible = null; });

// Onglet caché : on met en pause, le joueur reprendra quand il le décidera
document.addEventListener('visibilitychange', () => {
  if (document.hidden && etat.phase === 'partie') envoyer('pause');
});
mouvementReduit.addEventListener('change', dessiner);
window.addEventListener('resize', ajusterTaille);

// ---------- Commandes remappables ----------
function majCommandes(): void {
  listeCommandes.replaceChildren(
    ...(Object.keys(commandes) as Action[]).map((action) => {
      const li = document.createElement('li');
      const nom = document.createElement('span');
      nom.textContent = NOMS[action];
      const touche = document.createElement('kbd');
      touche.textContent = commandes[action].nom;
      const bouton = document.createElement('button');
      bouton.type = 'button';
      bouton.dataset.action = action;
      bouton.textContent = enAttente === action ? 'Appuyez sur une touche…' : 'Changer';
      bouton.setAttribute('aria-label', 'Changer la touche ' + NOMS[action]);
      bouton.addEventListener('click', () => {
        if (etat.phase === 'partie') envoyer('pause');
        enAttente = action;
        majCommandes();
        listeCommandes.querySelector<HTMLButtonElement>('[data-action="' + action + '"]')?.focus();
        annoncer('Appuyez sur la nouvelle touche pour ' + NOMS[action] + ', ou Échap pour annuler.');
      });
      li.append(nom, touche, bouton);
      return li;
    }),
  );
}

function remapper(e: KeyboardEvent): void {
  if (e.code === 'Tab') { enAttente = null; majCommandes(); return; } // ne jamais piéger Tab
  e.preventDefault();
  const action = enAttente!;
  enAttente = null;
  if (e.code === 'Escape') {
    annoncer('Changement annulé.');
  } else {
    const deja = (Object.keys(commandes) as Action[]).find((a) => a !== action && commandes[a].code === e.code);
    if (deja) {
      annoncer('Touche déjà utilisée pour ' + NOMS[deja] + '.');
    } else {
      const nom = e.key === ' ' ? 'Espace' : e.key.length === 1 ? e.key.toUpperCase() : e.key;
      commandes[action] = { code: e.code, nom };
      annoncer(NOMS[action] + ' : ' + nom + '.');
    }
  }
  majCommandes();
  listeCommandes.querySelector<HTMLButtonElement>('[data-action="' + action + '"]')?.focus();
}

majCommandes();
ajusterTaille();
majBoutons();`,
};
