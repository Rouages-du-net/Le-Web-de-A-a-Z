// Code des exemples interactifs de la page `05-autonomie-professionnelle/05-ateliers/32-atelier-installation-multi-ecrans.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces d'indentation par ligne dans les expressions JSX.

/** Quiz : estimer le décalage d'horloge entre un écran et le serveur. */
export const quizDecalage = `// Sur l'écran : horloge locale en millisecondes
const t0 = 1000; // envoi de la demande d'heure
// Le serveur répond aussitôt, avec son horloge : tServeur = 5060
const t1 = 1100; // réception de la réponse

// On suppose l'aller aussi long que le retour.
const decalage = tServeur - (t0 + t1) / 2;
// L'heure du serveur, vue de l'écran : horlogeLocale() + decalage`;

/** Playground : deux écrans simulés, une régie, une horloge commune et la correction de dérive. */
export const playgroundMur: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Frise de la médiathèque : deux écrans, une régie</h1>
  <p>
    Simulation : les deux écrans sont deux lecteurs indépendants, dont l'horloge dérive
    (l'écran 2 avance de 2 %). Ils reçoivent les ordres de la régie par un BroadcastChannel.
  </p>
  <div class="mur" role="img" aria-label="Une frise de paysage qui défile, partagée entre deux écrans côte à côte">
    <canvas id="ecran-0" width="320" height="180"></canvas>
    <canvas id="ecran-1" width="320" height="180"></canvas>
  </div>
  <fieldset>
    <legend>Régie</legend>
    <button type="button" id="lecture">Pause</button>
    <button type="button" id="debut">Revenir au début</button>
    <label><input type="checkbox" id="correction" checked> Corriger la dérive</label>
  </fieldset>
  <dl class="mesures">
    <dt>Écart de l'écran 1</dt><dd id="ecart-0">—</dd>
    <dt>Écart de l'écran 2</dt><dd id="ecart-1">—</dd>
  </dl>
  <script type="module" src="script.ts"></script>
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
h1 { font-size: 1.3rem; margin: 0 0 0.5rem; }
.mur { display: flex; gap: 6px; background: #0f172a; padding: 6px; border-radius: 8px; }
.mur canvas { width: calc(50% - 3px); height: auto; display: block; }
fieldset { margin: 1rem 0; border: 1px solid #94a3b8; border-radius: 8px; display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: center; }
button {
  font: inherit;
  padding: 0.4rem 1rem;
  border: none;
  border-radius: 6px;
  background: #1e3a8a;
  color: white;
  cursor: pointer;
}
button:focus-visible, input:focus-visible { outline: 3px solid #b45309; outline-offset: 2px; }
.mesures { display: grid; grid-template-columns: auto 1fr; gap: 0.25rem 1rem; margin: 0; }
.mesures dd { margin: 0; font-variant-numeric: tabular-nums; }`,
  '/script.ts': `// ---------- Partie pure : la même que sur un vrai mur d'écrans ----------
type Etat = { lecture: boolean; positionDepart: number; depuisMs: number };

/** Position (s) que tous les écrans doivent afficher à l'instant \`maintenantMs\` de l'horloge commune. */
function positionCible(maintenantMs: number, etat: Etat, duree: number): number {
  const ecoule = etat.lecture ? (maintenantMs - etat.depuisMs) / 1000 : 0;
  return (((etat.positionDepart + ecoule) % duree) + duree) % duree;
}

/** Écart ramené dans [-duree/2, duree/2] : en boucle, 19,9 s contre 0,1 s font 0,2 s d'écart. */
function ecartBoucle(locale: number, cible: number, duree: number): number {
  const brut = locale - cible;
  return brut - duree * Math.round(brut / duree);
}

/** Petit écart : on ajuste la vitesse (invisible). Grand écart : on saute. */
function corriger(ecart: number): { saut: boolean; vitesse: number } {
  if (Math.abs(ecart) > 0.5) return { saut: true, vitesse: 1 };
  if (Math.abs(ecart) < 0.02) return { saut: false, vitesse: 1 };
  return { saut: false, vitesse: 1 - Math.max(-0.05, Math.min(0.05, ecart)) };
}

const DUREE = 20; // secondes : la frise boucle

// ---------- Les messages de la régie ----------
type Message = { type: 'etat'; etat: Etat };

// Horloge commune : ici, celle de la page. Sur plusieurs machines : l'horloge du serveur
const horlogeCommune = (): number => performance.now();

// ---------- Un écran : un lecteur qui dérive, corrigé par la cible ----------
class Ecran {
  private position = 0; // ce que l'écran affiche, en secondes
  private vitesse = 1;
  private etat: Etat = { lecture: false, positionDepart: 0, depuisMs: 0 };
  ecart = 0;

  private readonly indice: number;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly derive: number;

  constructor(indice: number, ctx: CanvasRenderingContext2D, derive: number) {
    this.indice = indice;
    this.ctx = ctx;
    this.derive = derive; // 1,02 : cet appareil « compte » 2 % trop vite
    const canal = new BroadcastChannel('frise');
    canal.addEventListener('message', (e: MessageEvent<Message>) => {
      if (e.data.type === 'etat') {
        this.etat = e.data.etat;
        this.position = positionCible(horlogeCommune(), this.etat, DUREE); // nouvel ordre : on se cale
      }
    });
  }

  avancer(dt: number, corrige: boolean): void {
    if (this.etat.lecture) this.position = (this.position + dt * this.vitesse * this.derive) % DUREE;
    this.ecart = ecartBoucle(this.position, positionCible(horlogeCommune(), this.etat, DUREE), DUREE);
    if (!corrige) {
      this.vitesse = 1;
      return;
    }
    const { saut, vitesse } = corriger(this.ecart);
    if (saut) this.position = positionCible(horlogeCommune(), this.etat, DUREE);
    this.vitesse = vitesse;
  }

  dessiner(): void {
    const { ctx } = this;
    const l = ctx.canvas.width;
    const h = ctx.canvas.height;
    // La frise fait deux écrans de large ; chaque écran dessine sa moitié
    const decalage = (this.position / DUREE) * 2 * l + this.indice * l;
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(0, 0, l, h);
    ctx.fillStyle = '#166534';
    for (let k = -1; k <= 2; k++) {
      // montagnes répétées toutes les 2 largeurs d'écran
      const base = k * 2 * l - decalage;
      ctx.beginPath();
      ctx.moveTo(base, h);
      ctx.lineTo(base + l * 0.5, h * 0.3);
      ctx.lineTo(base + l, h);
      ctx.lineTo(base + l * 1.4, h * 0.55);
      ctx.lineTo(base + l * 2, h);
      ctx.fill();
    }
    // Une ligne verticale fixe dans la frise : elle doit passer d'un écran à l'autre sans saut
    ctx.fillStyle = '#b91c1c';
    for (let k = -1; k <= 2; k++) ctx.fillRect(k * 2 * l - decalage + l - 3, 0, 6, h);
    ctx.fillStyle = '#0f172a';
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillText('Écran ' + (this.indice + 1) + ' · ' + this.position.toFixed(2) + ' s', 10, 22);
  }
}

const ecrans = [0, 1].map((i) => {
  const canvas = document.querySelector<HTMLCanvasElement>('#ecran-' + i)!;
  return new Ecran(i, canvas.getContext('2d')!, i === 0 ? 1 : 1.02);
});

// ---------- La régie ----------
const canalRegie = new BroadcastChannel('frise');
const boutonLecture = document.querySelector<HTMLButtonElement>('#lecture')!;
const boutonDebut = document.querySelector<HTMLButtonElement>('#debut')!;
const caseCorrection = document.querySelector<HTMLInputElement>('#correction')!;
let etat: Etat = { lecture: true, positionDepart: 0, depuisMs: horlogeCommune() };

function diffuser(nouvel: Etat): void {
  etat = nouvel;
  canalRegie.postMessage({ type: 'etat', etat } satisfies Message);
  boutonLecture.textContent = etat.lecture ? 'Pause' : 'Lecture';
}

boutonLecture.addEventListener('click', () => {
  const maintenant = horlogeCommune();
  diffuser({ lecture: !etat.lecture, positionDepart: positionCible(maintenant, etat, DUREE), depuisMs: maintenant });
});
boutonDebut.addEventListener('click', () => {
  diffuser({ ...etat, positionDepart: 0, depuisMs: horlogeCommune() });
});

diffuser(etat);

// ---------- Boucle d'affichage ----------
const sorties = [0, 1].map((i) => document.querySelector<HTMLElement>('#ecart-' + i)!);
let precedent = performance.now();
let dernierAffichage = 0;
function image(t: number): void {
  const dt = Math.min((t - precedent) / 1000, 0.1);
  precedent = t;
  for (const ecran of ecrans) {
    ecran.avancer(dt, caseCorrection.checked);
    ecran.dessiner();
  }
  if (t - dernierAffichage > 500) {
    dernierAffichage = t;
    ecrans.forEach((e, i) => (sorties[i].textContent = Math.round(e.ecart * 1000) + ' ms'));
  }
  requestAnimationFrame(image);
}
requestAnimationFrame(image);`,
};
