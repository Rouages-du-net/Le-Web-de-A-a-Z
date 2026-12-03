// Code des exemples interactifs de la page `05-autonomie-professionnelle/01-front-avance/07-web-workers-et-cartes.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quiz : que reste-t-il du tableau après un transfert ? */
export const quizTransfert = `const worker = new Worker(new URL('./analyse.worker.ts', import.meta.url), { type: 'module' });

const points = new Float64Array(300_000); // 100 000 points : lat, lon, altitude
remplirAvecLaTrace(points);

worker.postMessage({ type: 'analyser', points }, [points.buffer]);

console.log(points.length, points.buffer.byteLength);`;

/** Playground : le même calcul sur le fil principal, puis dans un worker. */
export const playgroundWorker: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Analyse des traces de la saison</h1>
  <p>Toutes les sorties du club mises bout à bout : <strong id="nb-points">…</strong> points GPS.
    On lisse l'altitude, puis on calcule la distance et le dénivelé positif.</p>

  <div class="animation" aria-hidden="true"><div id="balle" class="balle"></div></div>
  <button type="button" id="pause" class="secondaire" aria-pressed="false">Mettre l'animation en pause</button>
  <label>Tapez ici pendant le calcul : <input type="text" autocomplete="off"></label>

  <div class="boutons">
    <button type="button" id="principal">Calculer sur le fil principal</button>
    <button type="button" id="worker">Calculer dans un worker</button>
  </div>
  <p id="etat" role="status">Prêt.</p>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 36rem;
  margin: 1rem auto;
  padding: 0 1rem;
  color: #1c1917;
  background: #ffffff;
}
h1 { font-size: 1.25rem; }
.animation {
  position: relative;
  height: 2rem;
  margin: 1rem 0;
  border-radius: 1rem;
  background: #f5f5f4;
}
.balle {
  position: absolute;
  top: 0.25rem;
  left: 0;
  width: 1.5rem;
  height: 1.5rem;
  border-radius: 50%;
  background: #7c2d12;
}
label { display: grid; gap: 0.25rem; }
input { padding: 0.4rem; font: inherit; border: 1px solid #78716c; border-radius: 0.3rem; }
.boutons { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 1rem; }
button {
  padding: 0.5rem 0.9rem;
  border: none;
  border-radius: 0.4rem;
  background: #7c2d12;
  color: #ffffff;
  font: inherit;
  cursor: pointer;
}
.secondaire { background: #f5f5f4; color: #1c1917; border: 1px solid #78716c; }
button:disabled { opacity: 0.6; cursor: wait; }
button:focus-visible, input:focus-visible { outline: 3px solid #1c1917; outline-offset: 2px; }`,
  '/script.ts': `// --- 1. Le calcul : une fonction pure, sans DOM, utilisable partout ---------
function analyserTrace(points: Float64Array): { distanceKm: number; denivele: number } {
  const R = 6371000;
  const rad = (d: number) => (d * Math.PI) / 180;
  const n = points.length / 3;
  // Lisser l'altitude (moyenne sur 401 points) : le GPS est bruité
  const lissee = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    let somme = 0;
    let compte = 0;
    for (let j = Math.max(0, i - 200); j <= Math.min(n - 1, i + 200); j++) {
      somme += points[j * 3 + 2];
      compte++;
    }
    lissee[i] = somme / compte;
  }
  let distance = 0;
  let denivele = 0;
  for (let i = 1; i < n; i++) {
    const lat1 = rad(points[i * 3 - 3]), lat2 = rad(points[i * 3]);
    const dLat = lat2 - lat1, dLon = rad(points[i * 3 + 1] - points[i * 3 - 2]);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
    distance += 2 * R * Math.asin(Math.sqrt(a));
    if (lissee[i] > lissee[i - 1]) denivele += lissee[i] - lissee[i - 1];
  }
  return { distanceKm: distance / 1000, denivele: Math.round(denivele) };
}

// --- 2. Une trace factice : une marche aléatoire autour de Chamonix ----------
const NB_POINTS = 600_000;
function genererTrace(): Float64Array {
  const t = new Float64Array(NB_POINTS * 3);
  let lat = 45.92, lon = 6.87, alt = 1035;
  for (let i = 0; i < NB_POINTS; i++) {
    lat += (Math.random() - 0.48) * 0.00002;
    lon += (Math.random() - 0.5) * 0.00002;
    alt += (Math.random() - 0.49) * 0.8;
    t.set([lat, lon, alt], i * 3);
  }
  return t;
}
document.querySelector('#nb-points')!.textContent = NB_POINTS.toLocaleString('fr-FR');

// --- 3. Le worker -------------------------------------------------------------
// Dans un projet Vite : new Worker(new URL('./analyse.worker.ts', import.meta.url), { type: 'module' }).
// Un playground n'a qu'un fichier de script : on fabrique le fichier du worker en mémoire (Blob),
// à partir du texte de la même fonction analyserTrace.
const codeWorker = \`\${analyserTrace.toString()}
self.addEventListener('message', (e) => {
  const debut = performance.now();
  const resultat = analyserTrace(e.data.points);
  // On rend le tampon à la page en le transférant à nouveau
  self.postMessage({ ...resultat, dureeMs: performance.now() - debut, points: e.data.points }, [e.data.points.buffer]);
});\`;
const worker = new Worker(URL.createObjectURL(new Blob([codeWorker], { type: 'text/javascript' })));
worker.addEventListener('error', (e) => console.error('Erreur dans le worker :', e.message));

// --- 4. L'interface -------------------------------------------------------------
const etat = document.querySelector<HTMLElement>('#etat')!;
const boutons = [...document.querySelectorAll<HTMLButtonElement>('.boutons button')];
let trace = genererTrace();

function afficher(source: string, r: { distanceKm: number; denivele: number }, dureeMs: number): void {
  etat.textContent = \`\${source} : \${r.distanceKm.toFixed(1)} km, D+ \${r.denivele} m, calculé en \${Math.round(dureeMs)} ms.\`;
  boutons.forEach((b) => (b.disabled = false));
}

document.querySelector('#principal')!.addEventListener('click', () => {
  boutons.forEach((b) => (b.disabled = true));
  etat.textContent = 'Calcul sur le fil principal…';
  // setTimeout laisse le navigateur afficher le message avant de bloquer
  setTimeout(() => {
    const debut = performance.now();
    const r = analyserTrace(trace);
    afficher('Fil principal', r, performance.now() - debut);
  }, 50);
});

document.querySelector('#worker')!.addEventListener('click', () => {
  boutons.forEach((b) => (b.disabled = true));
  etat.textContent = 'Calcul dans le worker…';
  worker.postMessage({ points: trace }, [trace.buffer]); // transfert : aucune copie
  console.log('Après le transfert, côté page :', trace.length, 'valeurs');
});

worker.addEventListener('message', (e: MessageEvent<{ distanceKm: number; denivele: number; dureeMs: number; points: Float64Array }>) => {
  trace = e.data.points; // le tampon revient
  console.log('Retour du worker :', trace.length, 'valeurs');
  afficher('Worker', e.data, e.data.dureeMs);
});

// --- 5. Une animation pilotée par JavaScript : elle s'arrête si le fil principal est bloqué
const balle = document.querySelector<HTMLElement>('#balle')!;
const pause = document.querySelector<HTMLButtonElement>('#pause')!;
pause.addEventListener('click', () => {
  pause.setAttribute('aria-pressed', String(pause.getAttribute('aria-pressed') !== 'true'));
});
function animer(temps: number): void {
  if (pause.getAttribute('aria-pressed') === 'true') {
    requestAnimationFrame(animer);
    return;
  }
  const largeur = balle.parentElement!.clientWidth - balle.offsetWidth;
  const x = (Math.sin(temps / 400) + 1) / 2 * largeur;
  balle.style.transform = \`translateX(\${x}px)\`;
  requestAnimationFrame(animer);
}
requestAnimationFrame(animer);`,
};
