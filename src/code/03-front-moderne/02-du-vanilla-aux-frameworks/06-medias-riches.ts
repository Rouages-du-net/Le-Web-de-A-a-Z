// Code des exemples interactifs de la page `03-front-moderne/02-du-vanilla-aux-frameworks/06-medias-riches.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quiz : une piste <track> sans default, lue en JavaScript. */
export const quizPiste = `// HTML : <video src="videos/atelier-couture.mp4" controls>
//          <track kind="captions" src="videos/atelier-couture.fr.vtt" srclang="fr" label="Français">
//        </video>
//        <p id="sous-titres"></p>
const piste = document.querySelector('track')!.track; // l'objet TextTrack de la balise
const zone = document.querySelector<HTMLElement>('#sous-titres')!;

console.log(piste.mode);
piste.addEventListener('cuechange', () => {
  zone.textContent = (piste.activeCues?.[0] as VTTCue | undefined)?.text ?? '';
});`;

/** Quiz : duration avant et après loadedmetadata. */
export const quizDuree = `const audio = new Audio('podcast/episode-12.mp3'); // un épisode d'exactement 25 minutes

function formater(s: number): string {
  return \`\${Math.floor(s / 60)}:\${String(Math.floor(s % 60)).padStart(2, '0')}\`;
}

console.log(formater(audio.duration));
audio.addEventListener('loadedmetadata', () => console.log(formater(audio.duration)));`;

/** Playground : une vidéo générée par un canvas, et le journal des événements du média. */
export const playgroundVideo: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Une vidéo sans fichier</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Une vidéo sans fichier : les événements d'un média</h1>
  <video id="video" width="320" height="180" muted playsinline aria-describedby="description"></video>
  <p id="description">Vidéo muette générée par un canvas : un disque qui tourne et un compteur.</p>
  <div class="commandes">
    <button type="button" id="lire">play()</button>
    <button type="button" id="pause">pause()</button>
    <button type="button" id="saut">currentTime = 0</button>
  </div>
  <h2>Journal des événements</h2>
  <ol id="journal" class="journal" tabindex="0" aria-label="Journal des événements du média"></ol>
  <script src="script.ts"></script>
</body>
</html>
`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 44rem;
  margin: 0 auto;
  padding: 1.25rem;
  color: #1f2937;
  background: #ffffff;
}
h1 { font-size: 1.3rem; margin: 0 0 0.75rem; }
h2 { font-size: 1.1rem; margin: 1rem 0 0.5rem; }
video { display: block; background: #111827; border-radius: 6px; max-width: 100%; height: auto; }
.commandes { display: flex; flex-wrap: wrap; gap: 0.5rem; }
button {
  font: inherit; padding: 0.35rem 0.7rem; border-radius: 6px;
  border: 1px solid #1d4ed8; background: #1d4ed8; color: #ffffff; cursor: pointer;
}
button:focus-visible, .journal:focus-visible { outline: 3px solid #b45309; outline-offset: 2px; }
.journal {
  font-family: ui-monospace, monospace; font-size: 0.9rem;
  max-height: 12rem; overflow-y: auto; margin: 0; padding: 0.5rem 0.5rem 0.5rem 2.5rem;
  background: #f3f4f6; border-radius: 6px;
}
`,
  '/script.ts': `// 1. Une « caméra » en canvas : chaque image est dessinée par le script
const canvas = document.createElement('canvas');
canvas.width = 320;
canvas.height = 180;
const ctx = canvas.getContext('2d')!;
let image = 0;
function dessiner(): void {
  image++;
  ctx.fillStyle = '#111827';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#60a5fa';
  const angle = image / 20;
  ctx.beginPath();
  ctx.arc(160 + Math.cos(angle) * 60, 90 + Math.sin(angle) * 50, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '20px system-ui';
  ctx.fillText(\`image \${image}\`, 12, 30);
  requestAnimationFrame(dessiner);
}
dessiner();

// 2. Le flux du canvas devient la source de la vidéo (srcObject, et non src)
const video = document.querySelector<HTMLVideoElement>('#video')!;
video.srcObject = canvas.captureStream(30);

// 3. Journaliser les événements du cycle de vie d'un média
const journal = document.querySelector<HTMLOListElement>('#journal')!;
function noter(texte: string): void {
  const li = document.createElement('li');
  li.textContent = texte;
  journal.append(li);
  journal.scrollTop = journal.scrollHeight;
}
for (const nom of ['loadedmetadata', 'canplay', 'play', 'playing', 'pause', 'seeking', 'waiting', 'ended']) {
  video.addEventListener(nom, () => noter(\`\${nom} (duration = \${video.duration})\`));
}

// 4. play() renvoie une promesse : on attend son verdict
async function lire(origine: string): Promise<void> {
  try {
    await video.play();
    noter(\`\${origine} : play() résolue\`);
  } catch (erreur) {
    noter(\`\${origine} : play() rejetée (\${erreur instanceof DOMException ? erreur.name : erreur})\`);
  }
}
lire('Au chargement, vidéo muette'); // la lecture automatique muette est autorisée

document.querySelector('#lire')!.addEventListener('click', () => lire('Clic'));
document.querySelector('#pause')!.addEventListener('click', () => video.pause());
document.querySelector('#saut')!.addEventListener('click', () => {
  video.currentTime = 0;
  noter(\`currentTime vaut maintenant \${video.currentTime.toFixed(1)}\`);
});
`,
};

/** Playground : un lecteur audio personnalisé et accessible (son généré, sous-titres et chapitres WebVTT, spectre). */
export const playgroundAudioguide: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Audioguide du musée</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Audioguide : salle des instruments anciens</h1>
  <section id="lecteur" class="lecteur" aria-labelledby="titre-lecteur">
    <h2 id="titre-lecteur">Lecteur</h2>
    <audio id="media" preload="metadata" controls></audio>
    <canvas id="spectre" width="320" height="60" aria-hidden="true"></canvas>
    <p id="sous-titres" class="sous-titres" hidden></p>
    <div class="commandes">
      <button type="button" id="lecture" disabled>Lecture</button>
      <label for="position" class="visuellement-cache">Position dans l'audioguide</label>
      <input type="range" id="position" min="0" max="1" step="0.1" value="0" disabled>
      <span id="temps">--:-- / --:--</span>
      <button type="button" id="muet" aria-pressed="false">Muet</button>
      <button type="button" id="btn-sous-titres" aria-pressed="false">Sous-titres</button>
      <label>Vitesse
        <select id="vitesse">
          <option value="0.75">0,75×</option>
          <option value="1" selected>1×</option>
          <option value="1.5">1,5×</option>
        </select>
      </label>
    </div>
    <h3>Chapitres</h3>
    <ol id="chapitres" class="chapitres"></ol>
    <p class="aide">Clavier, dans le lecteur : K lecture ou pause, flèches gauche et droite ±5 s, M muet, C sous-titres.</p>
  </section>
  <p id="etat" role="status">Préparation du son…</p>
  <script src="script.ts"></script>
</body>
</html>
`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 44rem;
  margin: 0 auto;
  padding: 1.25rem;
  color: #1f2937;
  background: #ffffff;
}
h1 { font-size: 1.3rem; margin: 0 0 0.75rem; }
h2 { font-size: 1.1rem; margin: 0 0 0.5rem; }
h3 { font-size: 1rem; margin: 0.75rem 0 0.25rem; }
.lecteur { border: 1px solid #6b7280; border-radius: 8px; padding: 0.75rem; }
#spectre { display: block; width: 100%; height: 60px; background: #eff6ff; border-radius: 4px; }
.sous-titres {
  min-height: 2.5em;
  margin: 0.5rem 0;
  padding: 0.4rem 0.6rem;
  background: #111827;
  color: #ffffff;
  white-space: pre-line;
  border-radius: 4px;
}
.commandes { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; margin-top: 0.5rem; }
#position { flex: 1 1 10rem; }
button, select { font: inherit; padding: 0.35rem 0.7rem; border-radius: 6px; }
button { border: 1px solid #1d4ed8; background: #1d4ed8; color: #ffffff; cursor: pointer; }
button[aria-pressed="true"] { background: #1e3a8a; outline: 2px solid #f59e0b; }
button:disabled { background: #6b7280; border-color: #6b7280; cursor: not-allowed; }
button[aria-current="true"] { background: #065f46; border-color: #065f46; text-decoration: underline; }
select { border: 1px solid #6b7280; }
button:focus-visible, select:focus-visible, input:focus-visible { outline: 3px solid #b45309; outline-offset: 2px; }
.chapitres { display: flex; flex-wrap: wrap; gap: 0.5rem; list-style: none; padding: 0; margin: 0; }
.aide { font-size: 0.9rem; color: #374151; }
.visuellement-cache {
  position: absolute; width: 1px; height: 1px; overflow: hidden;
  clip-path: inset(50%); white-space: nowrap;
}
`,
  '/script.ts': `// 1. Les sous-titres et les chapitres, au format WebVTT (modifiez-les !)
const SOUS_TITRES = \`WEBVTT

00:00.000 --> 00:03.500
Bienvenue dans la salle des instruments anciens.

00:03.500 --> 00:06.000
[Note grave, tenue]

00:06.000 --> 00:09.500
Voici la vièle, ancêtre du violon.

00:09.500 --> 00:12.000
[Trois notes montantes]\`;

const CHAPITRES = \`WEBVTT

00:00.000 --> 00:06.000
Accueil

00:06.000 --> 00:12.000
La vièle\`;

// 2. Un mini-analyseur WebVTT : « hh:mm:ss.mmm » ou « mm:ss.mmm » --> en secondes
function enSecondes(horodatage: string): number {
  return horodatage.split(':').reduce((total, partie) => total * 60 + Number(partie), 0);
}

function lireVtt(texte: string): VTTCue[] {
  return texte
    .split(/\\n\\s*\\n/) // un bloc par repère, séparés par une ligne vide
    .filter((bloc) => bloc.includes('-->'))
    .map((bloc) => {
      const lignes = bloc.trim().split('\\n');
      const iTemps = lignes.findIndex((l) => l.includes('-->'));
      const [debut, fin] = lignes[iTemps].split('-->').map((t) => enSecondes(t.trim()));
      return new VTTCue(debut, fin, lignes.slice(iTemps + 1).join('\\n'));
    });
}

// 3. Un son de 12 secondes, fabriqué par Web Audio puis encodé en WAV : aucun fichier externe
async function fabriquerAudioguide(): Promise<string> {
  const frequence = 22050;
  const hors = new OfflineAudioContext(1, frequence * 12, frequence);
  const notes: Array<[debut: number, duree: number, hz: number]> = [
    [0.2, 3, 330], [3.6, 2.2, 165], [6.2, 3, 392], [9.6, 0.6, 440], [10.3, 0.6, 494], [11, 0.8, 523],
  ];
  for (const [debut, duree, hz] of notes) {
    const osc = new OscillatorNode(hors, { type: 'triangle', frequency: hz });
    const gain = new GainNode(hors, { gain: 0 });
    gain.gain.setValueAtTime(0, debut);
    gain.gain.linearRampToValueAtTime(0.25, debut + 0.05);
    gain.gain.linearRampToValueAtTime(0, debut + duree);
    osc.connect(gain).connect(hors.destination);
    osc.start(debut);
    osc.stop(debut + duree);
  }
  const tampon = await hors.startRendering();
  return URL.createObjectURL(encoderWav(tampon.getChannelData(0), frequence));
}

function encoderWav(echantillons: Float32Array, frequence: number): Blob {
  const vue = new DataView(new ArrayBuffer(44 + echantillons.length * 2));
  const ecrire = (pos: number, texte: string) =>
    [...texte].forEach((c, i) => vue.setUint8(pos + i, c.charCodeAt(0)));
  ecrire(0, 'RIFF'); vue.setUint32(4, 36 + echantillons.length * 2, true); ecrire(8, 'WAVE');
  ecrire(12, 'fmt '); vue.setUint32(16, 16, true); vue.setUint16(20, 1, true); vue.setUint16(22, 1, true);
  vue.setUint32(24, frequence, true); vue.setUint32(28, frequence * 2, true);
  vue.setUint16(32, 2, true); vue.setUint16(34, 16, true);
  ecrire(36, 'data'); vue.setUint32(40, echantillons.length * 2, true);
  echantillons.forEach((v, i) => vue.setInt16(44 + i * 2, Math.max(-1, Math.min(1, v)) * 0x7fff, true));
  return new Blob([vue], { type: 'audio/wav' });
}

// 4. Le lecteur : l'état vit dans l'élément média, l'interface ne fait que le refléter
const media = document.querySelector<HTMLAudioElement>('#media')!;
media.controls = false; // amélioration progressive : sans ce script, les contrôles natifs restent
const lecteur = document.querySelector<HTMLElement>('#lecteur')!;
const btnLecture = document.querySelector<HTMLButtonElement>('#lecture')!;
const btnMuet = document.querySelector<HTMLButtonElement>('#muet')!;
const btnSousTitres = document.querySelector<HTMLButtonElement>('#btn-sous-titres')!;
const barre = document.querySelector<HTMLInputElement>('#position')!;
const temps = document.querySelector<HTMLElement>('#temps')!;
const vitesse = document.querySelector<HTMLSelectElement>('#vitesse')!;
const zoneSousTitres = document.querySelector<HTMLElement>('#sous-titres')!;
const listeChapitres = document.querySelector<HTMLOListElement>('#chapitres')!;
const etat = document.querySelector<HTMLElement>('#etat')!;

function formater(s: number): string {
  if (!Number.isFinite(s)) return '--:--';
  const m = Math.floor(s / 60);
  return \`\${m}:\${String(Math.floor(s % 60)).padStart(2, '0')}\`;
}

function majTemps(): void {
  barre.value = String(media.currentTime);
  temps.textContent = \`\${formater(media.currentTime)} / \${formater(media.duration)}\`;
  barre.setAttribute('aria-valuetext', \`\${Math.floor(media.currentTime)} secondes sur \${Math.floor(media.duration)}\`);
}

media.addEventListener('loadedmetadata', () => {
  barre.max = String(media.duration);
  barre.disabled = false;
  btnLecture.disabled = false;
  majTemps();
  etat.textContent = 'Audioguide prêt.';
});
media.addEventListener('timeupdate', majTemps);
media.addEventListener('play', () => { btnLecture.textContent = 'Pause'; });
media.addEventListener('pause', () => { btnLecture.textContent = 'Lecture'; });
media.addEventListener('ended', () => { etat.textContent = 'Fin de l’audioguide.'; });
media.addEventListener('volumechange', () => {
  btnMuet.setAttribute('aria-pressed', String(media.muted));
});
media.addEventListener('error', () => { etat.textContent = 'Le média n’a pas pu être chargé.'; });

async function basculerLecture(): Promise<void> {
  if (!media.paused) { media.pause(); return; }
  try {
    await media.play(); // une promesse : elle peut être refusée (lecture automatique bloquée…)
    demarrerVisualisation();
    console.log('play() résolue : lecture en cours');
  } catch (erreur) {
    const nom = erreur instanceof DOMException ? erreur.name : 'Erreur';
    etat.textContent = \`Lecture refusée (\${nom}) : cliquez sur Lecture.\`;
    console.warn('play() rejetée :', nom);
  }
}

function deplacer(secondes: number): void {
  media.currentTime = Math.min(Math.max(media.currentTime + secondes, 0), media.duration || 0);
}

btnLecture.addEventListener('click', basculerLecture);
btnMuet.addEventListener('click', () => { media.muted = !media.muted; });
barre.addEventListener('input', () => { media.currentTime = Number(barre.value); });
vitesse.addEventListener('change', () => { media.playbackRate = Number(vitesse.value); });

// Raccourcis clavier, actifs quand le focus est dans le lecteur (pas sur toute la page)
lecteur.addEventListener('keydown', (e) => {
  const cible = e.target as HTMLElement;
  if (cible.matches('input, select')) return; // la barre et la liste gèrent déjà les flèches
  if (e.key === 'k') { basculerLecture(); }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); deplacer(-5); }
  else if (e.key === 'ArrowRight') { e.preventDefault(); deplacer(5); }
  else if (e.key === 'm') { media.muted = !media.muted; }
  else if (e.key === 'c') { btnSousTitres.click(); }
});

// 5. Sous-titres : une piste « hidden » déclenche cuechange sans affichage natif ; on affiche nous-mêmes
// Les repères actifs, bornes revérifiées : on a observé dans Chromium qu'un repère qui finit
// pile à la position d'un saut (6 s ici) peut rester dans activeCues.
function reperesActifs(p: TextTrack): VTTCue[] {
  const t = media.currentTime;
  return ([...(p.activeCues ?? [])] as VTTCue[]).filter((r) => r.startTime <= t && t < r.endTime);
}
const piste = media.addTextTrack('captions', 'Français', 'fr');
lireVtt(SOUS_TITRES).forEach((repere) => piste.addCue(repere));
piste.mode = 'hidden';
piste.addEventListener('cuechange', () => {
  zoneSousTitres.textContent = reperesActifs(piste).map((r) => r.text).join('\\n');
});
btnSousTitres.addEventListener('click', () => {
  const actives = btnSousTitres.getAttribute('aria-pressed') !== 'true';
  btnSousTitres.setAttribute('aria-pressed', String(actives));
  zoneSousTitres.hidden = !actives;
});

// 6. Chapitres : une piste « chapters », dont on fait une liste de boutons
const pisteChapitres = media.addTextTrack('chapters', 'Chapitres', 'fr');
lireVtt(CHAPITRES).forEach((repere) => pisteChapitres.addCue(repere));
pisteChapitres.mode = 'hidden';
for (const repere of [...(pisteChapitres.cues ?? [])] as VTTCue[]) {
  const li = document.createElement('li');
  const bouton = document.createElement('button');
  bouton.type = 'button';
  bouton.textContent = \`\${repere.text} (\${formater(repere.startTime)})\`;
  bouton.addEventListener('click', () => { media.currentTime = repere.startTime; });
  li.append(bouton);
  listeChapitres.append(li);
}
pisteChapitres.addEventListener('cuechange', () => {
  const actif = reperesActifs(pisteChapitres)[0];
  listeChapitres.querySelectorAll('button').forEach((b, i) => {
    const courant = [...(pisteChapitres.cues ?? [])][i] === actif;
    if (courant) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
  });
});

// 7. Visualisation : Web Audio lit le son de l'élément et en donne le spectre
let analyseur: AnalyserNode | null = null;
function demarrerVisualisation(): void {
  if (analyseur) return; // une seule source par élément média
  const contexte = new AudioContext(); // créé après un clic : il n'est pas suspendu
  analyseur = new AnalyserNode(contexte, { fftSize: 64 });
  contexte.createMediaElementSource(media).connect(analyseur).connect(contexte.destination);
  const canvas = document.querySelector<HTMLCanvasElement>('#spectre')!;
  const ctx = canvas.getContext('2d')!;
  const valeurs = new Uint8Array(analyseur.frequencyBinCount);
  const dessiner = () => {
    analyseur!.getByteFrequencyData(valeurs);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const largeur = canvas.width / valeurs.length;
    valeurs.forEach((v, i) => {
      const h = (v / 255) * canvas.height;
      ctx.fillStyle = '#1d4ed8';
      ctx.fillRect(i * largeur, canvas.height - h, largeur - 2, h);
    });
    requestAnimationFrame(dessiner);
  };
  dessiner();
}

fabriquerAudioguide().then((url) => { media.src = url; });
`,
};
