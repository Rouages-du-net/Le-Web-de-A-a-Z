// Code des exemples interactifs de la page `02-integration-maitrisee/03-js-evenementiel/01-event-state-render.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Menu burger — event → state → render */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <header>
    <h1>Mon site</h1>
    <button class="menu-btn" aria-label="Menu" aria-expanded="false" aria-controls="menu">☰</button>
    <nav id="menu" class="menu" hidden>
      <a href="#accueil">Accueil</a>
      <a href="#projets">Projets</a>
      <a href="#contact">Contact</a>
    </nav>
  </header>
  <main>
    <p>Cliquez sur ☰ pour ouvrir le menu.</p>
  </main>
  <script src="script.ts"></script>
</body>
</html>`,
    '/styles.css': `body {
  font-family: system-ui, sans-serif;
  margin: 0;
  background: #f8fafc;
}

header {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  background: #1e293b;
  color: white;
}

.menu-btn {
  background: none;
  border: 1px solid #64748b;
  color: white;
  font-size: 1.5rem;
  padding: 0.25rem 0.75rem;
  border-radius: 4px;
  cursor: pointer;
}

.menu {
  display: flex;
  gap: 1rem;
}

.menu a {
  color: #93c5fd;
  text-decoration: none;
}

.menu a:hover {
  text-decoration: underline;
}

main { padding: 2rem; }`,
    '/script.ts': `// SÉLECTION
// querySelector peut renvoyer null : le « ! » affirme que l'élément
// existe (il est bien dans le HTML ci-contre).
const bouton = document.querySelector<HTMLButtonElement>('.menu-btn')!;
const menu = document.querySelector<HTMLElement>('.menu')!;

// ÉVÉNEMENT → ÉTAT → RENDU
bouton.addEventListener('click', () => {
  // L'attribut hidden est l'état
  menu.hidden = !menu.hidden;
  // Accessibilité : le bouton annonce si le menu est ouvert (une string)
  bouton.setAttribute('aria-expanded', String(!menu.hidden));
});`
};

/** Compteur — event → state → render séparés */
export const playground2: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <div class="compteur">
    <button id="moins">−</button>
    <span id="affichage">0</span>
    <button id="plus">+</button>
  </div>
  <script src="script.ts"></script>
</body>
</html>`,
    '/styles.css': `.compteur {
  display: flex;
  align-items: center;
  gap: 1rem;
  justify-content: center;
  margin-top: 3rem;
  font-family: system-ui, sans-serif;
}

#affichage {
  font-size: 3rem;
  font-weight: bold;
  min-width: 4rem;
  text-align: center;
  color: #1e40af;
}

button {
  font-size: 2rem;
  width: 3rem;
  height: 3rem;
  border: 2px solid #3b82f6;
  background: white;
  border-radius: 50%;
  cursor: pointer;
  color: #3b82f6;
  transition: background 0.2s;
}

button:hover {
  background: #eff6ff;
}`,
    '/script.ts': `// ── ÉTAT ──────────────────────────
interface State {
  count: number;
}

const state: State = { count: 0 };

// ── SÉLECTION ─────────────────────
const affichage = document.querySelector<HTMLSpanElement>('#affichage')!;
const plus = document.querySelector<HTMLButtonElement>('#plus')!;
const moins = document.querySelector<HTMLButtonElement>('#moins')!;

// ── RENDU ─────────────────────────
function render(): void {
  // textContent attend une string : TypeScript refuse un number
  affichage.textContent = String(state.count);
}

// ── ÉVÉNEMENTS ────────────────────
plus.addEventListener('click', () => {
  state.count += 1;  // modifier l'état
  render();          // déclencher le rendu
});

moins.addEventListener('click', () => {
  state.count -= 1;
  render();
});

// Rendu initial — synchroniser le DOM avec l'état
render();`
};

/** Qu'affiche render() si on l'appelle avant le premier clic ? */
export const quiz1 = `interface State {
  count: number;
}

const state: State = { count: 0 };
const display = document.querySelector<HTMLSpanElement>('#display')!;
const btn = document.querySelector<HTMLButtonElement>('#btn')!;

function render(): void {
  display.textContent = String(state.count);
}

btn.addEventListener('click', () => {
  state.count += 1;
  render();
});

// Que se passe-t-il si on appelle render() au chargement ?`;

/** Que fait ce code quand on clique sur .menu-btn ? */
export const quiz2 = `const bouton = document.querySelector<HTMLButtonElement>('.menu-btn')!;
const menu = document.querySelector<HTMLElement>('.menu')!;

bouton.addEventListener('click', () => {
  menu.classList.toggle('ouvert');
});`;

/** Que construit ce code ? */
export const quiz3 = `const items = document.querySelectorAll<HTMLButtonElement>('.faq-question');

items.forEach((item) => {
  item.addEventListener('click', () => {
    // nextElementSibling peut être null : « ?. » évite le plantage
    item.nextElementSibling?.classList.toggle('visible');
  });
});`;
