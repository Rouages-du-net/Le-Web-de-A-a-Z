// Code des exemples interactifs de la page `05-autonomie-professionnelle/05-ateliers/35-atelier-application-mobile.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces d'indentation par ligne dans les expressions JSX.

/** Quiz : trois gestes passés à classerGeste. */
export const quizGeste = `// classerGeste, DISTANCE_MIN = 60 et VITESSE_MIN = 0.2 : voir src/gestes.ts ci-dessus
const a = classerGeste({ x: 300, y: 400, t: 0 }, { x: 200, y: 250, t: 120 });
const b = classerGeste({ x: 300, y: 200, t: 0 }, { x: 150, y: 220, t: 1000 });
const c = classerGeste({ x: 100, y: 200, t: 0 }, { x: 180, y: 195, t: 150 });
console.log(a, b, c);`;

/** Quiz : compter les mesures au lieu de compter les pics. */
export const quizSecousse = `function compterNaif(forces: number[], seuil = 12): number {
  return forces.filter((f) => f >= seuil).length; // chaque mesure au-dessus du seuil compte
}

// Le téléphone tombe sur le canapé : un seul choc, mesuré toutes les 16 ms
const chute = [1, 2, 14, 19, 16, 13, 3, 1];
// La personne secoue trois fois, nettement
const secousse = [15, 4, 16, 3, 14, 2];

console.log(compterNaif(chute) >= 3, compterNaif(secousse) >= 3);`;

/** Playground : le balayage et la secousse du rallye, avec un capteur simulé. */
export const playgroundRallye: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <main class="app">
    <p class="compteur" id="compteur">Étape 1 sur 3</p>
    <article class="carte" id="carte" aria-labelledby="titre">
      <h1 id="titre"></h1>
      <p id="texte"></p>
      <p id="indice" class="indice" hidden></p>
      <button type="button" id="reveler">Révéler l'indice</button>
    </article>
    <nav class="navigation" aria-label="Étapes">
      <button type="button" id="precedente">Étape précédente</button>
      <button type="button" id="suivante">Étape suivante</button>
    </nav>
    <p id="annonce" role="status" class="visuellement-cache"></p>
  </main>

  <h2>Capteur simulé</h2>
  <p class="aide">Balayez la carte à la souris ou au doigt. Les boutons envoient des mesures à 50 ms d'intervalle, comme <code>devicemotion</code>.</p>
  <div class="simulation">
    <button type="button" id="secouer">Secouer trois fois</button>
    <button type="button" id="chute">Faire tomber sur le canapé</button>
    <button type="button" id="marche">Marcher en le tenant</button>
    <label><input type="checkbox" id="naif"> Comptage naïf (chaque mesure)</label>
  </div>
  <ol id="journal" class="journal"></ol>
  <script type="module" src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `:root {
  --accent: #7c2d12;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  color: #1c1917;
  background: #fffbeb;
}
body { margin: 0 auto; max-width: 30rem; padding: 0 1rem 1rem; }
.app { padding: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left); }
.compteur { margin: 0.75rem 0 0.5rem; font-weight: 600; }
.carte {
  padding: 1rem;
  border-radius: 12px;
  background: white;
  box-shadow: 0 1px 3px rgb(0 0 0 / 0.15);
  touch-action: pan-y;
  user-select: none;
}
.carte h1 { font-size: 1.2rem; margin: 0 0 0.5rem; }
.indice { padding: 0.5rem 0.75rem; border-left: 4px solid var(--accent); background: #fef3c7; }
.navigation, .simulation { display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; margin-top: 0.75rem; }
button {
  min-height: 48px;
  font: inherit;
  border: none;
  border-radius: 8px;
  background: var(--accent);
  color: white;
  padding: 0 0.75rem;
}
button:disabled { background: #a8a29e; }
button:focus-visible, input:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
h2 { font-size: 1.05rem; margin: 1.25rem 0 0.25rem; }
.aide { font-size: 0.9rem; color: #44403c; margin: 0; }
.simulation label { display: flex; align-items: center; gap: 0.5rem; min-height: 48px; }
.journal { font-family: ui-monospace, monospace; font-size: 0.85rem; color: #44403c; min-height: 4rem; }
.visuellement-cache { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }`,
  '/script.ts': `// ---------- src/gestes.ts : un geste du doigt devient une intention ----------
type Point = { x: number; y: number; t: number };
type Geste = 'suivante' | 'precedente' | null;
const DISTANCE_MIN = 60;
const VITESSE_MIN = 0.2;

function classerGeste(debut: Point, fin: Point): Geste {
  const dx = fin.x - debut.x;
  const dy = fin.y - debut.y;
  const duree = Math.max(1, fin.t - debut.t);
  if (Math.abs(dx) < DISTANCE_MIN) return null;
  if (Math.abs(dy) > Math.abs(dx)) return null;
  if (Math.abs(dx) / duree < VITESSE_MIN) return null;
  return dx < 0 ? 'suivante' : 'precedente';
}

// ---------- src/secousse.ts : des mesures à la secousse ----------
type Mesure = { force: number; t: number };
type EtatSecousse = { dansUnPic: boolean; pics: number[]; derniere: number };
const R = { seuil: 12, relache: 6, picsRequis: 3, fenetreMs: 1200, reposMs: 1500 };
const ETAT_SECOUSSE: EtatSecousse = { dansUnPic: false, pics: [], derniere: -Infinity };

function analyserMesure(etat: EtatSecousse, m: Mesure): { etat: EtatSecousse; secousse: boolean } {
  const debutDePic = !etat.dansUnPic && m.force >= R.seuil;
  const dansUnPic = etat.dansUnPic ? m.force >= R.relache : debutDePic;
  const pics = etat.pics.filter((t) => m.t - t <= R.fenetreMs);
  if (debutDePic) pics.push(m.t);
  if (pics.length >= R.picsRequis && m.t - etat.derniere >= R.reposMs) {
    return { etat: { dansUnPic, pics: [], derniere: m.t }, secousse: true };
  }
  return { etat: { dansUnPic, pics, derniere: etat.derniere }, secousse: false };
}

/** Le défaut du quiz : chaque mesure au-dessus du seuil compte pour un pic. */
function analyserNaif(etat: EtatSecousse, m: Mesure): { etat: EtatSecousse; secousse: boolean } {
  const pics = etat.pics.filter((t) => m.t - t <= R.fenetreMs);
  if (m.force >= R.seuil) pics.push(m.t);
  if (pics.length >= R.picsRequis && m.t - etat.derniere >= R.reposMs) {
    return { etat: { dansUnPic: false, pics: [], derniere: m.t }, secousse: true };
  }
  return { etat: { ...etat, pics }, secousse: false };
}

// ---------- L'application ----------
const ETAPES = [
  { titre: "La porte de l'Horloge", texte: "Seule porte conservée des remparts. Son horloge n'a qu'une aiguille.", indice: 'Comptez les écus au-dessus de l’arche.' },
  { titre: 'La halle aux grains', texte: 'Charpente de chêne de 1642 sur trente-deux piliers de pierre.', indice: 'Une mesure à grains est restée contre le troisième pilier.' },
  { titre: 'Le lavoir de la Lys', texte: 'Le niveau de la rivière se lit sur l’échelle peinte du mur.', indice: 'Cherchez la date de la grande crue.' },
];
let rang = 0;
const vus = new Set<number>();
const $ = <T extends HTMLElement>(s: string): T => document.querySelector<T>(s)!;
const carte = $<HTMLElement>('#carte');
const annonce = $<HTMLParagraphElement>('#annonce');
const journal = $<HTMLOListElement>('#journal');

function journaliser(texte: string): void {
  const li = document.createElement('li');
  li.textContent = texte;
  journal.prepend(li);
  while (journal.children.length > 8) journal.lastElementChild!.remove();
}

function afficher(): void {
  const e = ETAPES[rang];
  $('#titre').textContent = e.titre;
  $('#texte').textContent = e.texte;
  $('#compteur').textContent = 'Étape ' + (rang + 1) + ' sur ' + ETAPES.length;
  const indice = $<HTMLParagraphElement>('#indice');
  indice.textContent = e.indice;
  indice.hidden = !vus.has(rang);
  $<HTMLButtonElement>('#reveler').hidden = vus.has(rang);
  $<HTMLButtonElement>('#precedente').disabled = rang === 0;
  $<HTMLButtonElement>('#suivante').disabled = rang === ETAPES.length - 1;
}

function aller(pas: number): void {
  const suivant = Math.min(ETAPES.length - 1, Math.max(0, rang + pas));
  if (suivant === rang) return;
  rang = suivant;
  afficher();
  annonce.textContent = 'Étape ' + (rang + 1) + ' : ' + ETAPES[rang].titre;
}

function reveler(origine: string): void {
  if (vus.has(rang)) return;
  vus.add(rang);
  afficher();
  annonce.textContent = 'Indice : ' + ETAPES[rang].indice;
  journaliser('indice révélé (' + origine + ')');
  if ('vibrate' in navigator) navigator.vibrate(60); // sans effet dans Safari iOS : le retour visuel reste
}

// Le balayage, par les Pointer Events (src/useBalayage.ts, sans React)
let debut: Point | null = null;
carte.addEventListener('pointerdown', (e) => {
  if (e.isPrimary) debut = { x: e.clientX, y: e.clientY, t: e.timeStamp };
});
carte.addEventListener('pointerup', (e) => {
  if (!e.isPrimary || !debut) return;
  const fin = { x: e.clientX, y: e.clientY, t: e.timeStamp };
  const geste = classerGeste(debut, fin);
  journaliser('geste : dx ' + Math.round(fin.x - debut.x) + ' px, ' + Math.round(fin.t - debut.t) + ' ms → ' + (geste ?? 'ignoré'));
  debut = null;
  if (geste) aller(geste === 'suivante' ? 1 : -1);
});
carte.addEventListener('pointercancel', () => {
  debut = null;
});
$('#precedente').addEventListener('click', () => aller(-1));
$('#suivante').addEventListener('click', () => aller(1));
$('#reveler').addEventListener('click', () => reveler('bouton'));

// Le capteur simulé : les mêmes mesures qu'un vrai devicemotion, toutes les 50 ms
let etat = ETAT_SECOUSSE;
let horloge = 0;
const bruit = (): number => Math.random() * 2;
const SCENARIOS: Record<string, number[]> = {
  secouer: [2, 15, 4, 16, 3, 14, 2, 1].map((f) => f + bruit()),
  chute: [1, 2, 14, 19, 16, 13, 3, 1].map((f) => f + bruit()),
  marche: Array.from({ length: 24 }, (_, i) => 3 + 3 * Math.abs(Math.sin(i / 2)) + bruit()),
};

function rejouer(nom: string): void {
  const naif = $<HTMLInputElement>('#naif').checked;
  const forces = SCENARIOS[nom];
  journaliser(nom + ' : ' + forces.map((f) => f.toFixed(0)).join(' '));
  forces.forEach((force, i) => {
    setTimeout(() => {
      horloge += 50;
      const r = (naif ? analyserNaif : analyserMesure)(etat, { force, t: horloge });
      etat = r.etat;
      if (r.secousse) reveler(naif ? 'secousse, comptage naïf' : 'secousse');
      if (i === forces.length - 1) {
        horloge += R.reposMs; // le temps passe entre deux essais
        etat = ETAT_SECOUSSE;
      }
    }, i * 50);
  });
}
for (const nom of Object.keys(SCENARIOS)) $('#' + nom).addEventListener('click', () => rejouer(nom));

afficher();
console.assert(classerGeste({ x: 300, y: 200, t: 0 }, { x: 120, y: 210, t: 150 }) === 'suivante', 'balayage vers la gauche');`,
};
