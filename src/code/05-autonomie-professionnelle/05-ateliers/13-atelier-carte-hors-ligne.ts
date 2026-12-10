// Code des exemples interactifs de la page `05-autonomie-professionnelle/05-ateliers/13-atelier-carte-hors-ligne.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Playground (séance 1) : géolocalisation réelle ou simulée, filtrage par précision, stockage et plan. */
export const playgroundReleves: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Inventaire des arbres</h1>
  <fieldset>
    <legend>Source de position</legend>
    <label><input type="radio" name="source" value="simulee" checked> Promenade simulée</label>
    <label><input type="radio" name="source" value="reelle"> Ma position réelle</label>
  </fieldset>
  <p id="position" role="status">En attente d'une position…</p>
  <p>Précision actuelle : <span id="precision">inconnue</span></p>
  <form id="releve">
    <label for="espece">Espèce</label>
    <select id="espece" name="espece">
      <option>Platane</option>
      <option>Tilleul</option>
      <option>Chêne pédonculé</option>
      <option>Marronnier</option>
      <option>Érable sycomore</option>
    </select>
    <label for="circonference">Circonférence (cm)</label>
    <input id="circonference" name="circonference" type="number" min="10" max="2000" value="120" required>
    <button type="submit" disabled>Enregistrer l'arbre ici</button>
  </form>
  <svg id="plan" viewBox="0 0 400 260" role="img" aria-labelledby="titre-plan">
    <title id="titre-plan">Plan des relevés</title>
  </svg>
  <h2>Relevés <span id="stockage"></span></h2>
  <ol id="liste"></ol>
  <script type="module" src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 34rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  color: #0f172a;
  background: #f8fafc;
}
h1 { font-size: 1.3rem; }
h2 { font-size: 1.1rem; }
#stockage { font-size: 0.875rem; font-weight: 400; color: #475569; }
fieldset { border: 1px solid #94a3b8; border-radius: 6px; }
form { display: grid; grid-template-columns: auto 1fr; gap: 0.5rem; align-items: center; margin: 1rem 0; }
form button { grid-column: 1 / -1; justify-self: start; }
#position[data-qualite='mauvaise'], #position[data-qualite='erreur'] { color: #9a3412; }
#plan { width: 100%; background: #ecfdf5; border: 1px solid #94a3b8; border-radius: 8px; }
select, input, button { font: inherit; }
button { padding: 0.35rem 0.8rem; border: none; border-radius: 6px; background: #1e3a8a; color: #fff; cursor: pointer; }
button:disabled { background: #64748b; cursor: not-allowed; }
li button { padding: 0.1rem 0.5rem; margin-left: 0.5rem; background: #fff; color: #1e3a8a; border: 1px solid #1e3a8a; }
button:focus-visible, select:focus-visible, input:focus-visible { outline: 3px solid #b45309; outline-offset: 2px; }`,
  '/script.ts': `// Inventaire des arbres : géolocalisation (réelle ou simulée), filtrage par précision,
// stockage local (IndexedDB, ou mémoire en repli) et plan sans fond de carte.

// --- 1. Une source de positions, réelle ou simulée, derrière la même interface --------
interface Position {
  lat: number;
  lon: number;
  precision: number; // rayon d'incertitude, en mètres
  date: number;
}
type Arreter = () => void;
type SourcePosition = (surPosition: (p: Position) => void, surErreur: (message: string) => void) => Arreter;

const ERREURS: Record<number, string> = {
  1: 'Localisation refusée. Autorisez-la dans les réglages du site, ou utilisez la promenade simulée.',
  2: 'Position indisponible : pas de signal exploitable pour l’instant.',
  3: 'Délai dépassé : réessayez, de préférence à découvert.',
};

const sourceReelle: SourcePosition = (surPosition, surErreur) => {
  if (!('geolocation' in navigator)) {
    surErreur('Ce navigateur ne fournit pas la géolocalisation.');
    return () => {};
  }
  const id = navigator.geolocation.watchPosition(
    (p) => surPosition({ lat: p.coords.latitude, lon: p.coords.longitude, precision: p.coords.accuracy, date: p.timestamp }),
    (e) => surErreur(ERREURS[e.code] ?? e.message),
    { enableHighAccuracy: true, maximumAge: 10_000, timeout: 20_000 },
  );
  return () => navigator.geolocation.clearWatch(id); // sinon le GPS reste allumé
};

// Une promenade autour d'une pelouse, avec de temps en temps une mesure très imprécise
const PARCOURS: [number, number][] = [
  [45.7765, 4.8530], [45.7772, 4.8541], [45.7776, 4.8556], [45.7771, 4.8569],
  [45.7762, 4.8571], [45.7755, 4.8560], [45.7756, 4.8543],
];
const sourceSimulee: SourcePosition = (surPosition) => {
  let pas = 0;
  const minuteur = setInterval(() => {
    const t = (pas % 70) / 10; // 10 positions par segment
    const [a, b] = [PARCOURS[Math.floor(t)], PARCOURS[(Math.floor(t) + 1) % PARCOURS.length]];
    const f = t - Math.floor(t);
    const mauvaise = pas % 9 === 4;
    surPosition({
      lat: a[0] + (b[0] - a[0]) * f,
      lon: a[1] + (b[1] - a[1]) * f,
      precision: mauvaise ? 65 : 6 + (pas % 5) * 2,
      date: Date.now(),
    });
    pas++;
  }, 700);
  return () => clearInterval(minuteur);
};

// --- 2. Le stockage : IndexedDB si possible, la mémoire sinon -------------------------
interface Releve {
  id: string;
  espece: string;
  circonference: number;
  lat: number;
  lon: number;
  precision: number;
  date: number;
}
interface Depot {
  nom: string;
  tous(): Promise<Releve[]>;
  ajouter(r: Releve): Promise<void>;
  supprimer(id: string): Promise<void>;
}

async function ouvrirIndexedDB(): Promise<Depot> {
  const base = await new Promise<IDBDatabase>((ok, ko) => {
    const demande = indexedDB.open('inventaire-arbres', 1); // peut lever une exception (contexte isolé)
    demande.onupgradeneeded = () => demande.result.createObjectStore('releves', { keyPath: 'id' });
    demande.onsuccess = () => ok(demande.result);
    demande.onerror = () => ko(demande.error);
  });
  // Une écriture n'est acquise qu'à la fin de sa transaction (complete), pas au succès de la requête
  const ecrire = (action: (magasin: IDBObjectStore) => void) =>
    new Promise<void>((ok, ko) => {
      const transaction = base.transaction('releves', 'readwrite');
      action(transaction.objectStore('releves'));
      transaction.oncomplete = () => ok();
      transaction.onerror = () => ko(transaction.error);
    });
  return {
    nom: 'IndexedDB',
    tous: () =>
      new Promise((ok, ko) => {
        const demande = base.transaction('releves').objectStore('releves').getAll();
        demande.onsuccess = () => ok(demande.result as Releve[]);
        demande.onerror = () => ko(demande.error);
      }),
    ajouter: (r) => ecrire((m) => m.put(r)),
    supprimer: (id) => ecrire((m) => m.delete(id)),
  };
}

function depotMemoire(): Depot {
  const releves = new Map<string, Releve>();
  return {
    nom: 'mémoire (perdu au rechargement)',
    tous: async () => [...releves.values()],
    ajouter: async (r) => void releves.set(r.id, r),
    supprimer: async (id) => void releves.delete(id),
  };
}

async function ouvrirDepot(): Promise<Depot> {
  try {
    return await ouvrirIndexedDB();
  } catch (erreur) {
    console.warn('IndexedDB indisponible, repli en mémoire :', String(erreur));
    return depotMemoire();
  }
}

// --- 3. Un plan sans fond de carte : projection locale en mètres ---------------------
const SVG = 'http://www.w3.org/2000/svg';
const plan = document.querySelector<SVGSVGElement>('#plan')!;

function dessinerPlan(releves: Releve[], ici: Position | null): void {
  const points = [...releves.map((r) => [r.lat, r.lon]), ...PARCOURS, ...(ici ? [[ici.lat, ici.lon]] : [])];
  const lat0 = Math.min(...points.map((p) => p[0]));
  const lon0 = Math.min(...points.map((p) => p[1]));
  const kx = 111_320 * Math.cos((lat0 * Math.PI) / 180); // mètres par degré de longitude, à cette latitude
  const ky = 110_574; // mètres par degré de latitude (environ)
  const largeur = Math.max(...points.map((p) => (p[1] - lon0) * kx), 50);
  const hauteur = Math.max(...points.map((p) => (p[0] - lat0) * ky), 50);
  const echelle = Math.min(360 / largeur, 220 / hauteur); // pixels par mètre
  const x = (lon: number) => 20 + (lon - lon0) * kx * echelle;
  const y = (lat: number) => 240 - (lat - lat0) * ky * echelle; // le nord en haut

  const formes: SVGElement[] = [];
  const forme = (nom: string, attributs: Record<string, string | number>) => {
    const el = document.createElementNS(SVG, nom);
    for (const [cle, valeur] of Object.entries(attributs)) el.setAttribute(cle, String(valeur));
    formes.push(el);
    return el;
  };
  forme('polyline', {
    points: [...PARCOURS, PARCOURS[0]].map(([la, lo]) => \`\${x(lo)},\${y(la)}\`).join(' '),
    fill: 'none', stroke: '#64748b', 'stroke-dasharray': '4 4',
  });
  for (const r of releves) forme('circle', { cx: x(r.lon), cy: y(r.lat), r: 6, fill: '#166534' });
  if (ici) {
    forme('circle', { cx: x(ici.lon), cy: y(ici.lat), r: Math.max(ici.precision * echelle, 4), fill: '#1d4ed8', 'fill-opacity': 0.15 });
    forme('circle', { cx: x(ici.lon), cy: y(ici.lat), r: 4, fill: '#1d4ed8' });
  }
  // Échelle graphique de 50 m
  forme('line', { x1: 20, y1: 252, x2: 20 + 50 * echelle, y2: 252, stroke: '#0f172a', 'stroke-width': 2 });
  forme('text', { x: 26 + 50 * echelle, y: 256, 'font-size': 11, fill: '#0f172a' }).textContent = '50 m';

  plan.replaceChildren(plan.querySelector('title')!, ...formes);
  plan.querySelector('title')!.textContent =
    \`Plan des relevés : \${releves.length} arbre(s)\` + (ici ? ', votre position en bleu' : '');
}

// --- 4. L'application --------------------------------------------------------------
const PRECISION_MAX = 25; // mètres : au-delà, on n'enregistre pas
const affichagePosition = document.querySelector<HTMLElement>('#position')!;
const affichagePrecision = document.querySelector<HTMLElement>('#precision')!;
const formulaire = document.querySelector<HTMLFormElement>('#releve')!;
const boutonEnregistrer = formulaire.querySelector<HTMLButtonElement>('button')!;
const liste = document.querySelector<HTMLOListElement>('#liste')!;

const depot = await ouvrirDepot();
document.querySelector('#stockage')!.textContent = \`(stockage : \${depot.nom})\`;
let derniere: Position | null = null;
let arreter: Arreter = () => {};

function choisirSource(nom: string): void {
  arreter();
  derniere = null;
  boutonEnregistrer.disabled = true;
  delete affichagePosition.dataset.qualite;
  affichagePrecision.textContent = 'inconnue';
  affichagePosition.textContent = 'En attente d’une position…';
  arreter = (nom === 'reelle' ? sourceReelle : sourceSimulee)(
    (p) => {
      derniere = p;
      const bonne = p.precision <= PRECISION_MAX;
      boutonEnregistrer.disabled = !bonne;
      affichagePrecision.textContent = \`\${Math.round(p.precision)} m\`; // hors région live : lu à la demande
      const qualite = bonne ? 'bonne' : 'mauvaise';
      if (affichagePosition.dataset.qualite !== qualite) {
        // La région role="status" ne change qu'avec la qualité, pas à chaque position
        affichagePosition.dataset.qualite = qualite;
        affichagePosition.textContent = bonne
          ? 'Position assez précise : vous pouvez enregistrer.'
          : 'Précision insuffisante : patientez avant d’enregistrer.';
      }
      void afficher();
    },
    (message) => {
      boutonEnregistrer.disabled = true;
      affichagePosition.dataset.qualite = 'erreur';
      affichagePosition.textContent = message;
    },
  );
}

async function afficher(): Promise<void> {
  const releves = (await depot.tous()).sort((a, b) => a.date - b.date);
  dessinerPlan(releves, derniere);
  liste.replaceChildren(
    ...releves.map((r) => {
      const li = document.createElement('li');
      li.textContent = \`\${r.espece}, \${r.circonference} cm (à \${Math.round(r.precision)} m près) \`;
      const bouton = document.createElement('button');
      bouton.type = 'button';
      bouton.textContent = 'Supprimer';
      bouton.setAttribute('aria-label', \`Supprimer le relevé \${r.espece} de \${r.circonference} cm\`);
      bouton.addEventListener('click', async () => {
        await depot.supprimer(r.id);
        await afficher();
      });
      li.append(bouton);
      return li;
    }),
  );
}

formulaire.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!derniere || derniere.precision > PRECISION_MAX) return;
  const donnees = new FormData(formulaire);
  await depot.ajouter({
    id: \`\${Date.now()}-\${Math.random().toString(36).slice(2, 8)}\`,
    espece: String(donnees.get('espece')),
    circonference: Number(donnees.get('circonference')),
    lat: Number(derniere.lat.toFixed(6)), // de l'ordre de 10 cm : bien assez pour un arbre
    lon: Number(derniere.lon.toFixed(6)),
    precision: derniere.precision,
    date: Date.now(),
  });
  await afficher();
});

for (const radio of document.querySelectorAll<HTMLInputElement>('input[name="source"]')) {
  radio.addEventListener('change', () => choisirSource(radio.value));
}
// Onglet caché : on coupe la source (batterie) ; on la relance au retour
document.addEventListener('visibilitychange', () => {
  if (document.hidden) arreter();
  else choisirSource(document.querySelector<HTMLInputElement>('input[name="source"]:checked')!.value);
});

choisirSource('simulee');
await afficher();`,
};

/** Quiz (séance 2) : une grille de voisinage aux cases trop petites. */
export const quizGrille = `const SEUIL = 8; // mètres : en dessous, deux relevés de même espèce sont des doublons probables
const CASE = SEUIL / 2; // « des cases plus petites, donc moins de comparaisons »

// Pour chaque relevé, on ne compare qu'avec les relevés de sa case
// et des 8 cases voisines (dx, dy ∈ {-1, 0, 1}), comme dans le playground.
// Deux arbres de même espèce, distants de 7 m, sur la même ligne de la grille.`;

/** Playground (séance 2) : doublons dans un worker, deux algorithmes, progression et annulation. */
export const playgroundDoublons: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Doublons dans l'inventaire des arbres</h1>
  <p>
    Deux relevés de la même espèce à moins de 8 mètres l'un de l'autre désignent
    probablement le même arbre, relevé deux fois.
  </p>
  <form id="reglages">
    <label for="nombre">Nombre de relevés</label>
    <select id="nombre">
      <option value="2000">2 000</option>
      <option value="20000" selected>20 000</option>
      <option value="60000">60 000</option>
    </select>
    <fieldset>
      <legend>Méthode</legend>
      <label><input type="radio" name="methode" value="naive" checked> Comparer toutes les paires</label>
      <label><input type="radio" name="methode" value="grille"> Grille de voisinage</label>
    </fieldset>
    <button type="submit">Lancer l'analyse</button>
    <button type="button" id="annuler" disabled>Annuler</button>
  </form>
  <label for="avancement">Avancement</label>
  <progress id="avancement" max="100" value="0"></progress>
  <p id="etat" role="status">Prêt.</p>
  <script type="module" src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 36rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  color: #0f172a;
  background: #f8fafc;
}
h1 { font-size: 1.3rem; }
form { display: grid; gap: 0.6rem; justify-items: start; margin-bottom: 1rem; }
fieldset { border: 1px solid #94a3b8; border-radius: 6px; }
fieldset label { display: block; }
progress { width: 100%; height: 1rem; }
select, button { font: inherit; }
button { padding: 0.35rem 0.8rem; border: none; border-radius: 6px; background: #1e3a8a; color: #fff; cursor: pointer; }
button:disabled { background: #64748b; cursor: not-allowed; }
button:focus-visible, select:focus-visible, input:focus-visible { outline: 3px solid #b45309; outline-offset: 2px; }`,
  '/script.ts': `// Détection de doublons dans un Web Worker : contrat de messages, progression, annulation,
// transfert des coordonnées, et deux algorithmes à comparer.

// --- 1. Le contrat des messages ---------------------------------------------------
type Methode = 'naive' | 'grille';
type VersWorker = { type: 'analyser'; id: number; methode: Methode; coords: Float64Array; especes: Uint8Array };
type DepuisWorker =
  | { type: 'progression'; id: number; pourcent: number }
  | { type: 'resultat'; id: number; paires: number; dureeMs: number }
  | { type: 'erreur'; id: number; message: string };

// --- 2. Le programme du worker -----------------------------------------------------
// Tout ce qu'il utilise est DANS la fonction : elle est convertie en texte (toString)
// et exécutée dans un autre fil, sans accès aux variables de la page.
function programmeWorker(): void {
  const RAYON_TERRE = 6_371_000;
  const SEUIL = 8; // mètres

  function distance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const rad = Math.PI / 180;
    const dLat = (lat2 - lat1) * rad;
    const dLon = (lon2 - lon1) * rad;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) ** 2;
    return 2 * RAYON_TERRE * Math.asin(Math.sqrt(a)); // formule de haversine
  }

  // n × (n − 1) / 2 comparaisons : quadratique
  function naive(c: Float64Array, e: Uint8Array, signaler: (p: number) => void): number {
    const n = e.length;
    let paires = 0;
    for (let i = 0; i < n; i++) {
      if (i % 500 === 0) signaler((100 * i * (2 * n - i)) / (n * n)); // part des comparaisons faites
      for (let j = i + 1; j < n; j++) {
        if (e[i] === e[j] && distance(c[2 * i], c[2 * i + 1], c[2 * j], c[2 * j + 1]) < SEUIL) paires++;
      }
    }
    return paires;
  }

  // On range chaque relevé dans une case de la taille du seuil : un doublon ne peut être
  // que dans la même case ou dans l'une des 8 cases voisines.
  function grille(c: Float64Array, e: Uint8Array, signaler: (p: number) => void): number {
    const n = e.length;
    const pasLat = SEUIL / 111_320; // degrés de latitude pour 8 m
    const pasLon = pasLat / Math.cos((c[0] * Math.PI) / 180); // un degré de longitude est plus court
    const cle = (x: number, y: number) => \`\${x}:\${y}\`;
    const cases = new Map<string, number[]>();
    for (let i = 0; i < n; i++) {
      const k = cle(Math.floor(c[2 * i] / pasLat), Math.floor(c[2 * i + 1] / pasLon));
      const liste = cases.get(k);
      if (liste) liste.push(i);
      else cases.set(k, [i]);
    }
    let paires = 0;
    for (let i = 0; i < n; i++) {
      if (i % 5000 === 0) signaler((100 * i) / n);
      const x = Math.floor(c[2 * i] / pasLat);
      const y = Math.floor(c[2 * i + 1] / pasLon);
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          for (const j of cases.get(cle(x + dx, y + dy)) ?? []) {
            if (j > i && e[i] === e[j] && distance(c[2 * i], c[2 * i + 1], c[2 * j], c[2 * j + 1]) < SEUIL) paires++;
          }
        }
      }
    }
    return paires;
  }

  self.addEventListener('message', (evenement: MessageEvent<VersWorker>) => {
    const { id, methode, coords, especes } = evenement.data;
    const envoyer = (m: DepuisWorker) => self.postMessage(m);
    try {
      if (coords.length !== 2 * especes.length) throw new Error('coordonnées et espèces ne correspondent pas');
      const debut = performance.now();
      const signaler = (pourcent: number) => envoyer({ type: 'progression', id, pourcent });
      const paires = (methode === 'grille' ? grille : naive)(coords, especes, signaler);
      envoyer({ type: 'resultat', id, paires, dureeMs: performance.now() - debut });
    } catch (erreur) {
      envoyer({ type: 'erreur', id, message: String(erreur) });
    }
  });
}

// --- 3. Côté page : une promesse par analyse, annulable ------------------------------
// Dans un projet Vite : new Worker(new URL('./doublons.worker.ts', import.meta.url), { type: 'module' })
function creerWorker(): Worker {
  const source = \`(\${programmeWorker.toString()})()\`;
  return new Worker(URL.createObjectURL(new Blob([source], { type: 'text/javascript' })));
}

let worker = creerWorker();
let compteur = 0;

function analyser(
  methode: Methode,
  coords: Float64Array,
  especes: Uint8Array,
  surProgression: (pourcent: number) => void,
  signal: AbortSignal,
): Promise<{ paires: number; dureeMs: number }> {
  const id = ++compteur;
  return new Promise((resoudre, rejeter) => {
    const ecouter = (e: MessageEvent<DepuisWorker>) => {
      const m = e.data;
      if (m.id !== id) return; // réponse à une analyse précédente : ignorée
      if (m.type === 'progression') return surProgression(m.pourcent);
      worker.removeEventListener('message', ecouter);
      if (m.type === 'resultat') resoudre(m);
      else rejeter(new Error(m.message));
    };
    worker.addEventListener('message', ecouter);
    signal.addEventListener('abort', () => {
      // Une boucle de calcul ne lit pas ses messages : on arrête le worker et on en crée un neuf
      worker.removeEventListener('message', ecouter);
      worker.terminate();
      worker = creerWorker();
      rejeter(new DOMException('Analyse annulée', 'AbortError'));
    });
    // Transfert : les tampons changent de propriétaire, aucune copie (la page ne peut plus les lire)
    const message: VersWorker = { type: 'analyser', id, methode, coords, especes };
    worker.postMessage(message, [coords.buffer, especes.buffer]);
  });
}

// --- 4. Des relevés simulés autour d'un parc, avec quelques doublons -----------------
function genererReleves(n: number): { coords: Float64Array; especes: Uint8Array } {
  const coords = new Float64Array(2 * n);
  const especes = new Uint8Array(n);
  let graine = 42; // générateur pseudo-aléatoire reproductible
  const hasard = () => ((graine = (graine * 1664525 + 1013904223) % 4294967296) / 4294967296);
  for (let i = 0; i < n; i++) {
    if (i > 0 && hasard() < 0.03) {
      // 3 % de doublons : le même arbre, relevé à quelques mètres près
      const j = Math.floor(hasard() * i);
      coords[2 * i] = coords[2 * j] + (hasard() - 0.5) * 0.00005;
      coords[2 * i + 1] = coords[2 * j + 1] + (hasard() - 0.5) * 0.00005;
      especes[i] = especes[j];
    } else {
      coords[2 * i] = 45.75 + hasard() * 0.05; // environ 5,5 km du sud au nord
      coords[2 * i + 1] = 4.82 + hasard() * 0.07; // environ 5,4 km d'ouest en est
      especes[i] = Math.floor(hasard() * 12);
    }
  }
  return { coords, especes };
}

// --- 5. L'interface ------------------------------------------------------------------
const formulaire = document.querySelector<HTMLFormElement>('#reglages')!;
const boutonAnnuler = document.querySelector<HTMLButtonElement>('#annuler')!;
const avancement = document.querySelector<HTMLProgressElement>('#avancement')!;
const etat = document.querySelector<HTMLElement>('#etat')!;
let controleur: AbortController | null = null;

formulaire.addEventListener('submit', async (e) => {
  e.preventDefault();
  const n = Number(document.querySelector<HTMLSelectElement>('#nombre')!.value);
  const methode = new FormData(formulaire).get('methode') as Methode;
  const { coords, especes } = genererReleves(n);
  controleur = new AbortController();
  formulaire.querySelector<HTMLButtonElement>('[type="submit"]')!.disabled = true;
  boutonAnnuler.disabled = false;
  etat.textContent = \`Analyse de \${n.toLocaleString('fr-FR')} relevés…\`;
  try {
    const r = await analyser(methode, coords, especes, (p) => (avancement.value = p), controleur.signal);
    avancement.value = 100;
    etat.textContent = \`\${r.paires.toLocaleString('fr-FR')} paires de doublons probables, en \${Math.round(r.dureeMs)} ms.\`;
    console.log(\`\${methode}, \${n} relevés : \${Math.round(r.dureeMs)} ms\`);
    console.log('Après le transfert, la page voit un tampon vide :', coords.length, 'valeurs');
  } catch (erreur) {
    etat.textContent = erreur instanceof DOMException && erreur.name === 'AbortError' ? 'Analyse annulée.' : \`Erreur : \${String(erreur)}\`;
    avancement.value = 0;
  } finally {
    formulaire.querySelector<HTMLButtonElement>('[type="submit"]')!.disabled = false;
    boutonAnnuler.disabled = true;
  }
});

boutonAnnuler.addEventListener('click', () => controleur?.abort());`,
};

/** Quiz (séance 3) : tuiles sans crossOrigin et réponses opaques dans le service worker. */
export const quizOpaque = `// Dans la page : la couche de tuiles, SANS l'option crossOrigin
L.tileLayer('https://data.geopf.fr/tms/1.0.0/GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2/{z}/{x}/{y}.png').addTo(carte);

// Dans le service worker : la stratégie des tuiles de l'atelier
async function tuile(request: Request): Promise<Response> {
  const cache = await caches.open('tuiles');
  const enCache = await cache.match(request);
  if (enCache) return enCache;
  const reponse = await fetch(request); // même mode que la requête d'origine : no-cors pour une <img>
  if (reponse.ok) await cache.put(request, reponse.clone());
  return reponse;
}

// L'utilisateur consulte la carte en ligne : 24 tuiles s'affichent.
// Combien sont dans le cache « tuiles » ?`;
