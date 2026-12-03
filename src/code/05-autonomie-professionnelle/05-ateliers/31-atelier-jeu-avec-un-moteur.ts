// Code des exemples interactifs de la page `05-autonomie-professionnelle/05-ateliers/31-atelier-jeu-avec-un-moteur.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces d'indentation par ligne dans les expressions JSX.

/** Quiz : une scène Phaser est construite une fois, create est rappelé à chaque lancement. */
export const quizScene = `class Jeu extends Phaser.Scene {
  private score = 0;

  constructor() {
    super('jeu');
    console.log('constructeur');
  }

  create(): void {
    console.log('create, score =', this.score);
  }

  attraper(): void {
    this.score += 1;
  }
}

// Partie 1 : le joueur attrape 7 gobelets, puis la scène de fin est lancée.
// Il choisit de rejouer : la scène de fin appelle this.scene.start('jeu').`;

/** Playground : un jeu Phaser complet (scènes, physique Arcade, plugin d'actions, interface HTML accessible). */
export const playgroundJeu: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Festival zéro déchet</h1>
  <p id="aide">
    Déplacez le bac avec les flèches, Q et D (A et D en QWERTY), la croix ou le stick d'une manette,
    ou en maintenant le doigt sur le jeu. Pause : Échap, P, Start ou le bouton ci-dessous.
  </p>
  <div id="zone-jeu"></div>
  <p id="score">Gobelets : 0 · Vies : 3</p>
  <p id="etat" role="status"></p>
  <button type="button" id="pause">Pause</button>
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
#aide, #etat { color: #334155; }
#zone-jeu { aspect-ratio: 3 / 2; }
#zone-jeu canvas { display: block; border-radius: 8px; }
#score { font-weight: 600; margin: 0.75rem 0 0.25rem; }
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
  '/script.ts': `import * as Phaser from 'https://esm.sh/phaser@4.2.1';

// ---------- L'interface HTML, hors du canvas ----------
const zoneScore = document.querySelector<HTMLParagraphElement>('#score')!;
const zoneEtat = document.querySelector<HTMLParagraphElement>('#etat')!;
const boutonPause = document.querySelector<HTMLButtonElement>('#pause')!;
const mouvementReduit = window.matchMedia('(prefers-reduced-motion: reduce)');

function afficherScore(score: number, vies: number): void {
  zoneScore.textContent = 'Gobelets : ' + score + ' · Vies : ' + vies;
}
function annoncer(texte: string): void {
  zoneEtat.textContent = texte; // role="status" : lu par les lecteurs d'écran
}

// ---------- Le plugin « actions » : un composant réutilisable ----------
type Action = 'gauche' | 'droite' | 'valider' | 'pause';
const ACTIONS: readonly Action[] = ['gauche', 'droite', 'valider', 'pause'];

// KeyboardEvent.code désigne une position physique : 'KeyA' est la touche Q d'un clavier AZERTY
const TOUCHES: Record<Action, string[]> = {
  gauche: ['ArrowLeft', 'KeyA'],
  droite: ['ArrowRight', 'KeyD'],
  valider: ['Enter', 'Space'],
  pause: ['Escape', 'KeyP'],
};
// Boutons de la disposition « standard » de la Gamepad API : 0 = A, 9 = Start, 14 et 15 = croix
const BOUTONS: Record<Action, number[]> = { gauche: [14], droite: [15], valider: [0], pause: [9] };

/** Partie pure : les actions enfoncées maintenant qui ne l'étaient pas à l'image précédente. */
function fronts(avant: ReadonlySet<Action>, maintenant: ReadonlySet<Action>): Set<Action> {
  return new Set([...maintenant].filter((a) => !avant.has(a)));
}

/** Zone morte d'un stick, remise à l'échelle pour rester continue : 0,2 → 0, 1 → 1. */
function zoneMorte(x: number, seuil = 0.2): number {
  return Math.abs(x) < seuil ? 0 : (Math.sign(x) * (Math.abs(x) - seuil)) / (1 - seuil);
}

class ActionsPlugin extends Phaser.Plugins.BasePlugin {
  private touches = new Set<string>(); // touches enfoncées en ce moment
  private tapees = new Set<string>(); // touches appuyées depuis la dernière lecture
  private demandes = new Set<Action>();
  private enfoncees = new Set<Action>();
  private appuyees = new Set<Action>();
  private stick = 0;

  start(): void {
    addEventListener('keydown', this.surTouche);
    addEventListener('keyup', this.surTouche);
    addEventListener('blur', this.toutRelacher);
    // Une seule lecture par image, avant la mise à jour de toutes les scènes
    this.game.events.on(Phaser.Core.Events.PRE_STEP, this.lire, this);
  }

  stop(): void {
    removeEventListener('keydown', this.surTouche);
    removeEventListener('keyup', this.surTouche);
    removeEventListener('blur', this.toutRelacher);
    this.game.events.off(Phaser.Core.Events.PRE_STEP, this.lire, this);
  }

  /** Pour un bouton HTML : l'action compte comme appuyée à la prochaine image. */
  declencher(action: Action): void {
    this.demandes.add(action);
  }

  estEnfoncee(action: Action): boolean {
    return this.enfoncees.has(action);
  }

  vientDEtreAppuyee(action: Action): boolean {
    return this.appuyees.has(action);
  }

  /** Direction horizontale entre -1 et 1 : clavier, croix, stick, ou pointeur maintenu. */
  axeX(xActuel?: number): number {
    let x = this.stick;
    if (this.enfoncees.has('gauche')) x -= 1;
    if (this.enfoncees.has('droite')) x += 1;
    const pointeur = this.game.input.activePointer;
    if (pointeur.isDown && xActuel !== undefined) x += Phaser.Math.Clamp((pointeur.x - xActuel) / 40, -1, 1);
    return Phaser.Math.Clamp(x, -1, 1);
  }

  private surTouche = (e: KeyboardEvent): void => {
    // Espace et Entrée sur un bouton HTML gardent leur rôle : ne pas les détourner
    if (e.target instanceof HTMLElement && e.target.closest('button, input, select, textarea, a')) return;
    if (!ACTIONS.some((a) => TOUCHES[a].includes(e.code))) return;
    e.preventDefault(); // pas de défilement de la page avec les flèches ou l'espace
    if (e.type === 'keyup') {
      this.touches.delete(e.code);
    } else if (!e.repeat) {
      this.touches.add(e.code);
      this.tapees.add(e.code); // une frappe plus brève qu'une image compte quand même
    }
  };

  // Si la fenêtre perd le focus, les keyup n'arrivent jamais : tout relâcher
  private toutRelacher = (): void => {
    this.touches.clear();
  };

  private lire(): void {
    const maintenant = new Set<Action>(this.demandes);
    this.demandes.clear();
    for (const a of ACTIONS) if (TOUCHES[a].some((t) => this.touches.has(t) || this.tapees.has(t))) maintenant.add(a);
    this.tapees.clear();
    const manette = navigator.getGamepads?.().find((m) => m !== null && m.mapping === 'standard');
    this.stick = manette ? zoneMorte(manette.axes[0] ?? 0) : 0;
    if (manette) for (const a of ACTIONS) if (BOUTONS[a].some((b) => manette.buttons[b]?.pressed)) maintenant.add(a);
    if (this.game.input.activePointer.isDown) maintenant.add('valider');
    this.appuyees = fronts(this.enfoncees, maintenant);
    this.enfoncees = maintenant;
  }
}

// ---------- Les scènes ----------
const LARGEUR = 480;
const HAUTEUR = 320;
const VIES = 3;
const VITESSE_BAC = 360; // pixels par seconde : la physique applique le temps écoulé
type Corps = Phaser.Types.Physics.Arcade.ImageWithDynamicBody;
const STYLE_TEXTE = { fontFamily: 'system-ui, sans-serif', fontSize: '22px', color: '#0f172a', align: 'center' };

class Chargement extends Phaser.Scene {
  constructor() {
    super('chargement');
  }
  create(): void {
    // Dans un vrai projet : this.load.image(…) dans preload(), avec des fichiers et leur licence.
    // Ici, les textures sont dessinées par code pour que l'exemple tienne en un fichier.
    const g = this.make.graphics({}, false);
    g.fillStyle(0x1e3a8a).fillRoundedRect(0, 0, 72, 18, 6).generateTexture('bac', 72, 18);
    g.clear().fillStyle(0x15803d).fillRect(0, 0, 16, 22).generateTexture('gobelet', 16, 22);
    g.destroy();
    this.scene.start('accueil');
  }
}

class Accueil extends Phaser.Scene {
  declare actions: ActionsPlugin; // injecté par le plugin (option mapping)
  constructor() {
    super('accueil');
  }
  create(): void {
    this.add.text(LARGEUR / 2, HAUTEUR / 2, 'Festival zéro déchet\\nRécupérez les gobelets !', STYLE_TEXTE).setOrigin(0.5);
    afficherScore(0, VIES);
    annoncer('Appuyez sur Entrée ou sur le bouton A, ou touchez le jeu, pour commencer.');
  }
  update(): void {
    if (this.actions.vientDEtreAppuyee('valider')) this.scene.start('jeu');
  }
}

class Jeu extends Phaser.Scene {
  declare actions: ActionsPlugin;
  private bac!: Corps;
  private gobelets!: Phaser.Physics.Arcade.Group;
  private score = 0;
  private rates = 0;

  constructor() {
    super('jeu');
  }

  create(): void {
    // La même instance de scène sert à chaque partie : on réinitialise ici, pas dans le constructeur
    this.score = 0;
    this.rates = 0;
    this.bac = this.physics.add.image(LARGEUR / 2, HAUTEUR - 20, 'bac');
    this.bac.setCollideWorldBounds(true);
    this.gobelets = this.physics.add.group();
    this.time.addEvent({ delay: 900, loop: true, callback: () => this.lacher() });
    this.physics.add.overlap(this.bac, this.gobelets, (_bac, gobelet) => this.attraper(gobelet as Corps));
    afficherScore(this.score, VIES);
    annoncer('Partie lancée. Échap ou P pour la pause.');
  }

  update(): void {
    if (this.actions.vientDEtreAppuyee('pause')) {
      this.scene.pause();
      this.scene.launch('pause');
      return;
    }
    this.bac.setVelocityX(this.actions.axeX(this.bac.x) * VITESSE_BAC);
    for (const objet of this.gobelets.getChildren()) {
      const gobelet = objet as Corps;
      if (gobelet.y < HAUTEUR + 16) continue;
      gobelet.destroy();
      this.rates += 1;
      afficherScore(this.score, VIES - this.rates);
      if (this.rates >= VIES) {
        this.scene.start('fin', { score: this.score });
        return;
      }
      annoncer('Gobelet perdu. Vies restantes : ' + (VIES - this.rates) + '.');
    }
  }

  private lacher(): void {
    const gobelet = this.gobelets.create(Phaser.Math.Between(16, LARGEUR - 16), -12, 'gobelet') as Corps;
    gobelet.setVelocityY(110 + this.score * 5); // de plus en plus vite
  }

  private attraper(gobelet: Corps): void {
    gobelet.destroy();
    this.score += 1;
    afficherScore(this.score, VIES - this.rates);
    if (this.score % 5 === 0) annoncer('Gobelets récupérés : ' + this.score + '.');
    if (!mouvementReduit.matches) this.tweens.add({ targets: this.bac, scaleX: 1.15, duration: 80, yoyo: true });
  }
}

class Pause extends Phaser.Scene {
  declare actions: ActionsPlugin;
  constructor() {
    super('pause');
  }
  create(): void {
    this.add.rectangle(0, 0, LARGEUR, HAUTEUR, 0xffffff, 0.85).setOrigin(0);
    this.add.text(LARGEUR / 2, HAUTEUR / 2, 'Pause\\nÉchap, P ou Entrée pour reprendre', STYLE_TEXTE).setOrigin(0.5);
    annoncer('Jeu en pause.');
    boutonPause.textContent = 'Reprendre';
  }
  update(): void {
    if (this.actions.vientDEtreAppuyee('pause') || this.actions.vientDEtreAppuyee('valider')) {
      boutonPause.textContent = 'Pause';
      annoncer('Reprise.');
      this.scene.resume('jeu');
      this.scene.stop();
    }
  }
}

class Fin extends Phaser.Scene {
  declare actions: ActionsPlugin;
  private score = 0;
  constructor() {
    super('fin');
  }
  init(donnees: { score: number }): void {
    this.score = donnees.score;
  }
  create(): void {
    let record = 0;
    try {
      record = Math.max(this.score, Number(localStorage.getItem('festival-record') ?? 0));
      localStorage.setItem('festival-record', String(record));
    } catch {
      record = this.score; // stockage indisponible (navigation privée, iframe) : le jeu continue
    }
    const texte = 'Partie terminée\\nGobelets récupérés : ' + this.score + '\\nRecord : ' + record + '\\nEntrée pour rejouer';
    this.add.text(LARGEUR / 2, HAUTEUR / 2, texte, STYLE_TEXTE).setOrigin(0.5);
    annoncer('Partie terminée. Gobelets récupérés : ' + this.score + '. Record : ' + record + '. Entrée pour rejouer.');
  }
  update(): void {
    if (this.actions.vientDEtreAppuyee('valider')) this.scene.start('jeu');
  }
}

// ---------- Le jeu ----------
const jeu = new Phaser.Game({
  type: Phaser.AUTO, // WebGL si possible, sinon Canvas 2D
  parent: 'zone-jeu',
  width: LARGEUR,
  height: HAUTEUR,
  backgroundColor: '#e2e8f0',
  physics: { default: 'arcade', arcade: { debug: false } },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_HORIZONTALLY },
  plugins: { global: [{ key: 'actions', plugin: ActionsPlugin, start: true, mapping: 'actions' }] },
  scene: [Chargement, Accueil, Jeu, Pause, Fin],
});

jeu.events.once(Phaser.Core.Events.READY, () => {
  jeu.canvas.setAttribute('role', 'img');
  jeu.canvas.setAttribute('aria-label', 'Zone de jeu : un bac en bas, des gobelets qui tombent. État de la partie sous le jeu.');
});

// Onglet caché : Phaser suspend sa boucle ; on met aussi la partie en pause pour le retour
jeu.events.on(Phaser.Core.Events.HIDDEN, () => {
  if (jeu.scene.isActive('jeu')) (jeu.plugins.get('actions') as ActionsPlugin).declencher('pause');
});

boutonPause.addEventListener('click', () => {
  (jeu.plugins.get('actions') as ActionsPlugin).declencher('pause');
});`,
};
