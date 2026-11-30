// Code des exemples interactifs de la page `03-front-moderne/06-visualiser-des-donnees/02-graphiques-interactifs.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quiz : une échelle dont le domaine ne commence pas à zéro. */
export const quizAxeTronque = `function echelleLineaire(domaine: [number, number], etendue: [number, number]) {
  const [d0, d1] = domaine;
  const [r0, r1] = etendue;
  return (v: number): number => r0 + ((v - d0) / (d1 - d0)) * (r1 - r0);
}

// Hauteur des barres, en pixels : le domaine commence à 80
const hauteur = echelleLineaire([80, 100], [0, 300]);

const barreA = hauteur(85);
const barreB = hauteur(95);
console.log(barreA, barreB, barreB / barreA);`;

/** Playground : diagramme en barres SVG dessiné à la main, filtrable, triable, accessible. */
export const playgroundBarres: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Précipitations mensuelles</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Précipitations mensuelles en 2024</h1>
  <p class="note">Valeurs illustratives, arrondies au millimètre.</p>

  <div class="commandes">
    <div>
      <label for="station">Station</label>
      <select id="station">
        <option>Station littorale</option>
        <option selected>Station de plaine</option>
        <option>Station de montagne</option>
      </select>
    </div>
    <div>
      <label for="tri">Ordre des barres</label>
      <select id="tri">
        <option value="chrono">Chronologique</option>
        <option value="desc">Du plus pluvieux au moins pluvieux</option>
      </select>
    </div>
  </div>

  <p id="resume" aria-live="polite"></p>

  <figure>
    <div class="zone">
      <svg id="graphique" viewBox="0 0 640 320" role="group"
           aria-labelledby="titre-svg" aria-describedby="desc-svg">
        <title id="titre-svg">Précipitations mensuelles en 2024</title>
        <desc id="desc-svg"></desc>
        <g id="contenu"></g>
      </svg>
      <div id="infobulle" class="infobulle" aria-hidden="true" hidden></div>
    </div>
    <figcaption>
      Survolez une barre, ou parcourez les barres avec la touche Tab ;
      Échap masque l'info-bulle. Source : données illustratives.
    </figcaption>
  </figure>

  <details>
    <summary>Données du graphique (tableau)</summary>
    <table>
      <caption id="legende-tableau"></caption>
      <thead>
        <tr><th scope="col">Mois</th><th scope="col">Précipitations (mm)</th></tr>
      </thead>
      <tbody id="donnees"></tbody>
    </table>
  </details>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 44rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  background: #f8fafc;
  color: #0f172a;
}
h1 { font-size: 1.35rem; margin: 0 0 0.25rem; }
.note { color: #475569; margin: 0 0 1rem; }
.commandes { display: flex; flex-wrap: wrap; gap: 0.75rem 1.5rem; }
label { display: block; font-weight: 600; margin-bottom: 0.2rem; }
select { font: inherit; padding: 0.3rem; }
select:focus-visible, summary:focus-visible { outline: 3px solid #b45309; outline-offset: 2px; }
figure { margin: 0.5rem 0 1rem; }
figcaption { color: #475569; font-size: 0.9rem; margin-top: 0.4rem; }

.zone { position: relative; background: #ffffff; border: 1px solid #cbd5e1; border-radius: 8px; }
svg { display: block; width: 100%; height: auto; font: 13px system-ui, sans-serif; }
svg text { fill: #334155; }
.repere { stroke: #e2e8f0; }
.ligne-zero { stroke: #0f172a; }
.barre rect { fill: #2563eb; }
.barre-max rect { fill: #1e3a8a; }
.barre .etiquette-max { fill: #1e3a8a; font-weight: 700; }
.barre:focus { outline: none; }
.barre:hover rect, .barre:focus-visible rect { stroke: #b45309; stroke-width: 3; }

.infobulle {
  position: absolute;
  max-width: 15rem;
  padding: 0.4rem 0.6rem;
  border-radius: 6px;
  background: #0f172a;
  color: #ffffff;
  font-size: 0.875rem;
  line-height: 1.35;
}
table { border-collapse: collapse; margin-top: 0.5rem; }
caption { text-align: left; color: #475569; }
th, td { border-bottom: 1px solid #cbd5e1; padding: 0.3rem 0.75rem; text-align: left; }
td { font-variant-numeric: tabular-nums; text-align: right; }`,
  '/script.ts': `// 1. Les données (déjà nettoyées) et l'état de l'interface
const PLUIE: Record<string, number[]> = {
  'Station littorale': [128, 102, 95, 78, 70, 52, 48, 55, 72, 118, 135, 140],
  'Station de plaine': [52, 45, 50, 68, 85, 72, 60, 64, 80, 95, 88, 58],
  'Station de montagne': [110, 98, 120, 135, 150, 118, 95, 105, 112, 140, 160, 125],
};
const MOIS_LONGS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet',
  'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const MOIS_COURTS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.',
  'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const INITIALES = 'JFMAMJJASOND';

interface Mesure { mois: number; pluie: number }  // mois : 0 à 11
type Tri = 'chrono' | 'desc';
const etat: { station: string; tri: Tri } = { station: 'Station de plaine', tri: 'chrono' };

const zone = document.querySelector<HTMLDivElement>('.zone')!;
const svg = document.querySelector<SVGSVGElement>('#graphique')!;
const contenu = document.querySelector<SVGGElement>('#contenu')!;
const description = document.querySelector('#desc-svg')!;
const infobulle = document.querySelector<HTMLDivElement>('#infobulle')!;
const resume = document.querySelector<HTMLParagraphElement>('#resume')!;
const legendeTableau = document.querySelector('#legende-tableau')!;
const corpsTableau = document.querySelector<HTMLTableSectionElement>('#donnees')!;
const choixStation = document.querySelector<HTMLSelectElement>('#station')!;
const choixTri = document.querySelector<HTMLSelectElement>('#tri')!;

// 2. Les échelles : convertir une valeur (mm) en position (pixels)
function echelleLineaire(domaine: [number, number], etendue: [number, number]) {
  const [d0, d1] = domaine;
  const [r0, r1] = etendue;
  return (v: number): number => r0 + ((v - d0) / (d1 - d0)) * (r1 - r0);
}

// Des graduations « rondes » : un pas de 1, 2 ou 5 fois une puissance de 10
function graduations(max: number, nombreVise = 5): number[] {
  const pasBrut = max / nombreVise;
  const puissance = 10 ** Math.floor(Math.log10(pasBrut));
  const pas = [1, 2, 5, 10].map((m) => m * puissance).find((p) => p >= pasBrut)!;
  const valeurs: number[] = [];
  for (let v = 0; v <= Math.ceil(max / pas) * pas; v += pas) valeurs.push(v);
  return valeurs;
}

// Même échelle verticale pour toutes les stations : changer de station
// ne doit pas changer la signification d'une hauteur
const GRADUATIONS = graduations(Math.max(...Object.values(PLUIE).flat()));
const Y_MAX = GRADUATIONS[GRADUATIONS.length - 1];
const HAUTEUR = 320;
const MARGES = { haut: 28, droite: 12, bas: 36, gauche: 48 };

// 3. Un élément SVG se crée dans l'espace de noms SVG
const SVG_NS = 'http://www.w3.org/2000/svg';
function creer<K extends keyof SVGElementTagNameMap>(
  balise: K, attributs: Record<string, string | number>, parent: Element,
): SVGElementTagNameMap[K] {
  const element = document.createElementNS(SVG_NS, balise);
  for (const [nom, valeur] of Object.entries(attributs)) element.setAttribute(nom, String(valeur));
  parent.append(element);
  return element;
}

function mesures(): Mesure[] {
  const liste = PLUIE[etat.station].map((pluie, mois) => ({ mois, pluie }));
  return etat.tri === 'desc' ? liste.sort((a, b) => b.pluie - a.pluie) : liste;
}

// 4. Le dessin, à la largeur réelle du conteneur
let largeurDessinee = 0;
function dessiner(): void {
  const largeur = Math.max(300, Math.round(zone.clientWidth));
  largeurDessinee = largeur;
  svg.setAttribute('viewBox', '0 0 ' + largeur + ' ' + HAUTEUR);
  contenu.replaceChildren();
  masquerInfobulle();

  const donnees = mesures();
  const max = Math.max(...donnees.map((d) => d.pluie));
  const y = echelleLineaire([0, Y_MAX], [HAUTEUR - MARGES.bas, MARGES.haut]);
  const pas = (largeur - MARGES.gauche - MARGES.droite) / donnees.length;
  const largeurBarre = pas * 0.8;
  const xBarre = (i: number): number => MARGES.gauche + i * pas + (pas - largeurBarre) / 2;

  // Axe vertical : lignes de repère, graduations, unité (décoratif pour les lecteurs d'écran)
  const axe = creer('g', { 'aria-hidden': 'true' }, contenu);
  for (const v of GRADUATIONS) {
    creer('line', { class: 'repere', x1: MARGES.gauche, x2: largeur - MARGES.droite, y1: y(v), y2: y(v) }, axe);
    creer('text', { x: MARGES.gauche - 8, y: y(v), 'text-anchor': 'end', 'dominant-baseline': 'middle' }, axe)
      .textContent = String(v);
  }
  creer('text', { x: MARGES.gauche - 8, y: MARGES.haut - 14, 'text-anchor': 'end' }, axe).textContent = 'mm';

  // Les barres : une liste d'éléments focalisables, chacun avec un nom accessible
  const liste = creer('g', { role: 'list', 'aria-label': 'Précipitations par mois' }, contenu);
  donnees.forEach((d, i) => {
    const estMax = d.pluie === max;
    const groupe = creer('g', {
      class: estMax ? 'barre barre-max' : 'barre',
      role: 'listitem',
      tabindex: 0,
      'aria-label': MOIS_LONGS[d.mois] + ' : ' + d.pluie + ' mm' + (estMax ? ', maximum' : ''),
    }, liste);
    const centre = xBarre(i) + largeurBarre / 2;
    const rect = creer('rect', { x: xBarre(i), y: y(d.pluie), width: largeurBarre, height: y(0) - y(d.pluie) }, groupe);
    // Le maximum est signalé par la couleur ET par un texte
    if (estMax) {
      creer('text', { class: 'etiquette-max', x: centre, y: y(d.pluie) - 6, 'text-anchor': 'middle', 'aria-hidden': 'true' }, groupe)
        .textContent = 'max';
    }
    creer('text', { x: centre, y: HAUTEUR - MARGES.bas + 20, 'text-anchor': 'middle', 'aria-hidden': 'true' }, groupe)
      .textContent = pas < 40 ? INITIALES[d.mois] : MOIS_COURTS[d.mois];

    groupe.addEventListener('pointerenter', () => afficherInfobulle(rect, d));
    groupe.addEventListener('pointerleave', masquerBientot);
    groupe.addEventListener('focus', () => afficherInfobulle(rect, d));
    groupe.addEventListener('blur', masquerInfobulle);
  });

  // La ligne de base, dessinée après les barres pour rester visible
  creer('line', { class: 'ligne-zero', x1: MARGES.gauche, x2: largeur - MARGES.droite, y1: y(0), y2: y(0), 'aria-hidden': 'true' }, contenu);
}

// 5. L'info-bulle : au survol ET au focus, masquable avec Échap
const arrondi = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });
let minuterie = 0;

function afficherInfobulle(barre: SVGRectElement, d: Mesure): void {
  clearTimeout(minuterie);
  const valeurs = PLUIE[etat.station];
  const moyenne = valeurs.reduce((acc, v) => acc + v, 0) / valeurs.length;
  const titre = document.createElement('strong');
  titre.textContent = MOIS_LONGS[d.mois] + ' 2024';
  infobulle.replaceChildren(titre, document.createElement('br'),
    d.pluie + ' mm (moyenne mensuelle de la station : ' + arrondi.format(moyenne) + ' mm)');
  infobulle.hidden = false;

  const cadre = zone.getBoundingClientRect();
  const r = barre.getBoundingClientRect();
  const gauche = r.left - cadre.left + r.width / 2 - infobulle.offsetWidth / 2;
  infobulle.style.left = Math.min(Math.max(0, gauche), cadre.width - infobulle.offsetWidth) + 'px';
  infobulle.style.top = Math.max(0, r.top - cadre.top - infobulle.offsetHeight - 8) + 'px';
}

function masquerInfobulle(): void {
  clearTimeout(minuterie);
  infobulle.hidden = true;
}

// Un court délai laisse le temps d'amener le pointeur sur l'info-bulle
function masquerBientot(): void {
  minuterie = window.setTimeout(masquerInfobulle, 150);
}
infobulle.addEventListener('pointerenter', () => clearTimeout(minuterie));
infobulle.addEventListener('pointerleave', masquerInfobulle);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') masquerInfobulle();
});

// 6. Tout ce qui dépend des données : résumé, description, tableau, dessin
function mettreAJour(): void {
  const donnees = mesures();
  const valeurs = PLUIE[etat.station];
  const total = valeurs.reduce((acc, v) => acc + v, 0);
  const max = Math.max(...valeurs);
  const moisMax = MOIS_LONGS[valeurs.indexOf(max)];

  resume.textContent = etat.station + ' : ' + arrondi.format(total) + ' mm sur l\\'année ; mois le plus pluvieux : ' +
    moisMax + ' (' + max + ' mm).';
  description.textContent = 'Diagramme en barres des précipitations mensuelles de 2024, ' +
    etat.station.toLowerCase() + ', en millimètres, axe vertical de 0 à ' + Y_MAX + ' mm. ' + resume.textContent;
  legendeTableau.textContent = 'Précipitations mensuelles 2024, ' + etat.station.toLowerCase();
  corpsTableau.replaceChildren(...donnees.map((d) => {
    const ligne = document.createElement('tr');
    const mois = document.createElement('th');
    mois.scope = 'row';
    mois.textContent = MOIS_LONGS[d.mois];
    const valeur = document.createElement('td');
    valeur.textContent = String(d.pluie);
    ligne.append(mois, valeur);
    return ligne;
  }));
  dessiner();
}

choixStation.addEventListener('change', () => {
  etat.station = choixStation.value;
  mettreAJour();
});
choixTri.addEventListener('change', () => {
  etat.tri = choixTri.value as Tri;
  mettreAJour();
});

// Redessiner quand la largeur change (rotation d'écran, fenêtre redimensionnée)
new ResizeObserver(() => {
  requestAnimationFrame(() => {
    if (Math.round(zone.clientWidth) !== largeurDessinee) dessiner();
  });
}).observe(zone);

mettreAJour();`,
};

/** Playground : le même graphique avec Observable Plot, chargé depuis esm.sh. */
export const playgroundPlot: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Observable Plot</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Station de plaine, 2024</h1>
  <div id="graphique"></div>
  <p class="note">Valeurs illustratives. Survolez une barre pour l'info-bulle.</p>
  <script type="module" src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 44rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  background: #ffffff;
  color: #0f172a;
}
h1 { font-size: 1.35rem; margin: 0 0 0.75rem; }
.note { color: #475569; }`,
  '/script.ts': `// Version figée dans l'URL, comme pour toute bibliothèque chargée depuis un CDN
import * as Plot from 'https://esm.sh/@observablehq/plot@0.6.17';

const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.',
  'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const PLUIE = [52, 45, 50, 68, 85, 72, 60, 64, 80, 95, 88, 58];

const donnees = MOIS.map((mois, i) => ({ mois, pluie: PLUIE[i] }));

const graphique = Plot.plot({
  ariaLabel: 'Précipitations mensuelles 2024, station de plaine, en millimètres',
  marginLeft: 48,
  // Sans domain, l'axe ordinal serait trié par ordre alphabétique : août, avr., déc.…
  x: { domain: MOIS, label: null },
  y: { label: 'Précipitations (mm)', grid: true },
  marks: [
    Plot.barY(donnees, { x: 'mois', y: 'pluie', fill: '#2563eb', tip: true }),
    Plot.ruleY([0]),
  ],
});

document.querySelector('#graphique')!.append(graphique);`,
};
