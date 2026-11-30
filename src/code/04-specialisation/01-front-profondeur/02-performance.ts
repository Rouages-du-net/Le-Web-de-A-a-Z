// Code des exemples interactifs de la page `04-specialisation/01-front-profondeur/02-performance.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quelle optimisation aura le plus grand impact ? */
export const quiz1 = `<!-- Page avec :
  - 1 image hero de 3 Mo (non optimisée, format PNG)
  - 20 images de galerie chargées dès l'ouverture de la page
  - Une police Google Fonts (400 Ko)
  - Un bundle JS de 500 Ko

  Score Lighthouse Performance : 32/100 -->`;

/** Quelle modification améliore le LCP ? */
export const quiz2 = `<!-- En haut de la page d'accueil, visible sans défiler :
     c'est l'élément LCP de la page -->
<img src="hero-1600.webp" width="1600" height="900"
     alt="Nouvelle collection d'automne" loading="lazy">

<!-- Plus bas, dans la galerie (20 images) -->
<img src="sac-cuir.webp" width="400" height="400"
     alt="Sac en cuir marron" loading="lazy">`;

/** Une tâche longue bloque l'interface (INP) */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Export des commandes</h1>
  <p class="note">La barre bleue est animée en JavaScript : elle se fige dès que
  le fil principal est occupé. Lancez l'export, puis essayez de taper dans le champ.</p>
  <div class="piste"><div id="barre"></div></div>
  <label>Recherche : <input id="champ" placeholder="tapez pendant l'export"></label>
  <div class="actions">
    <button id="bloquant" type="button">Exporter d'un bloc</button>
    <button id="decoupe" type="button">Exporter par morceaux</button>
  </div>
  <ul id="journal"></ul>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 40rem;
  margin: 0 auto;
  padding: 1rem;
  color: #1f2937;
}
h1 { font-size: 1.3rem; margin: 0 0 0.5rem; }
.note { font-size: 0.85rem; color: #475569; }
.piste { position: relative; height: 1rem; background: #e2e8f0; border-radius: 4px; margin: 1rem 0; overflow: hidden; }
#barre { width: 3rem; height: 100%; background: #2563eb; border-radius: 4px; }
input { font: inherit; padding: 0.3rem; }
.actions { display: flex; gap: 0.5rem; margin-top: 1rem; }
button { font: inherit; padding: 0.4rem 0.8rem; cursor: pointer; }
button:disabled { opacity: 0.5; cursor: wait; }
#journal { font-variant-numeric: tabular-nums; }`,
  '/script.ts': `const barre = document.querySelector<HTMLDivElement>('#barre')!;
const journal = document.querySelector<HTMLUListElement>('#journal')!;
const boutons = document.querySelectorAll<HTMLButtonElement>('button');

// --- Animation pilotée par JavaScript : une image par passage du navigateur ---
let derniereImage = performance.now();
let pireAttente = 0; // plus long écart entre deux images (ms)
let position = 0;

function animer(): void {
  // performance.now() plutôt que l'horodatage reçu : celui-ci date le début
  // prévu de l'image, qui peut précéder une tâche longue.
  const maintenant = performance.now();
  pireAttente = Math.max(pireAttente, maintenant - derniereImage);
  derniereImage = maintenant;
  position = (position + 3) % 600;
  barre.style.transform = 'translateX(' + position + 'px)';
  requestAnimationFrame(animer);
}
requestAnimationFrame(animer);

// --- Simulation d'un calcul lourd : on occupe le processeur pendant dureeMs ---
function traiterLot(dureeMs: number): void {
  const debut = performance.now();
  while (performance.now() - debut < dureeMs) {
    // calcul fictif (formatage de 500 commandes, par exemple)
  }
}

// Rend la main au navigateur : il peut peindre une image et traiter les clics.
function rendreLaMain(): Promise<void> {
  return new Promise((resoudre) => setTimeout(resoudre, 0));
}

async function exporter(decoupe: boolean): Promise<void> {
  boutons.forEach((b) => (b.disabled = true));
  pireAttente = 0;
  derniereImage = performance.now();
  const debut = performance.now();

  for (let lot = 0; lot < 10; lot++) {
    traiterLot(100); // 10 lots de 100 ms = 1 s de travail au total
    if (decoupe) await rendreLaMain();
  }

  // Attendre l'image suivante pour mesurer le dernier écart.
  await new Promise((resoudre) => requestAnimationFrame(() => resoudre(undefined)));

  const ligne = document.createElement('li');
  ligne.textContent = (decoupe ? 'Par morceaux' : "D'un bloc")
    + ' : ' + Math.round(performance.now() - debut) + ' ms au total, '
    + 'plus longue image figée : ' + Math.round(pireAttente) + ' ms';
  journal.append(ligne);
  boutons.forEach((b) => (b.disabled = false));
}

document.querySelector('#bloquant')!.addEventListener('click', () => exporter(false));
document.querySelector('#decoupe')!.addEventListener('click', () => exporter(true));`,
};
