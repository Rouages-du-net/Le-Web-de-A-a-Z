// Code des exemples interactifs de la page `02-integration-maitrisee/01-css-avance/04-variables-css.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.
// Le groupe CSS avancé (2.1) précède le groupe TypeScript : script.js (voir README).

/** Variables CSS — palette et thème sombre */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <header>
    <h1>Mon site</h1>
    <button id="bascule-theme" type="button">Passer en mode sombre</button>
  </header>
  <main>
    <p>Ce site utilise des variables CSS pour son design system.</p>
    <button class="bouton-principal" type="button">Action principale</button>
    <a href="#" class="lien">Un lien</a>
  </main>
  <script src="script.js"></script>
</body>
</html>`,
  '/styles.css': `/* Thème clair : valeurs par défaut */
:root {
  color-scheme: light;
  --color-primary: #4f46e5;
  --color-primary-dark: #3730a3;
  --color-bg: #ffffff;
  --color-text: #1f2937;
  --color-surface: #f8fafc;
  --space-sm: 0.5rem;
  --space-md: 1rem;
  --space-lg: 2rem;
  --radius: 8px;
}

/* Thème sombre automatique, sauf si l'utilisateur a choisi le clair */
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="clair"]) {
    color-scheme: dark;
    --color-primary: #818cf8;
    --color-primary-dark: #6366f1;
    --color-bg: #0f172a;
    --color-text: #e2e8f0;
    --color-surface: #1e293b;
  }
}

/* Thème sombre choisi avec le bouton */
:root[data-theme="sombre"] {
  color-scheme: dark;
  --color-primary: #818cf8;
  --color-primary-dark: #6366f1;
  --color-bg: #0f172a;
  --color-text: #e2e8f0;
  --color-surface: #1e293b;
}

body {
  font-family: system-ui, sans-serif;
  background: var(--color-bg);
  color: var(--color-text);
  padding: var(--space-lg);
  line-height: 1.6;
  transition: background 0.3s, color 0.3s;
}

header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--space-md);
  margin-bottom: var(--space-lg);
}

.bouton-principal {
  background: var(--color-primary);
  color: var(--color-bg);
  border: none;
  padding: var(--space-sm) var(--space-md);
  border-radius: var(--radius);
  cursor: pointer;
  font-size: 1rem;
}

.bouton-principal:hover {
  background: var(--color-primary-dark);
}

.lien { color: var(--color-primary); }

#bascule-theme {
  background: var(--color-surface);
  color: var(--color-text);
  border: 1px solid var(--color-text);
  padding: var(--space-sm) var(--space-md);
  border-radius: var(--radius);
  cursor: pointer;
}`,
  '/script.js': `const racine = document.documentElement;
const bouton = document.querySelector('#bascule-theme');
const prefereSombre = window.matchMedia('(prefers-color-scheme: dark)');

// Thème affiché : le choix de l'utilisateur, sinon celui du système
function themeActuel() {
  return racine.dataset.theme ?? (prefereSombre.matches ? 'sombre' : 'clair');
}

function mettreAJourBouton() {
  bouton.textContent = themeActuel() === 'sombre'
    ? 'Passer en mode clair'
    : 'Passer en mode sombre';
}

bouton.addEventListener('click', () => {
  // Le script ne touche aucune couleur : il pose un attribut
  racine.dataset.theme = themeActuel() === 'sombre' ? 'clair' : 'sombre';
  mettreAJourBouton();
});

mettreAJourBouton();`
};

/** Modifier une variable depuis le script avec setProperty */
export const playground2: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <form class="reglages">
    <label for="teinte">Teinte de la marque</label>
    <input id="teinte" type="range" min="0" max="360" value="245">
    <label for="rayon">Arrondi des angles</label>
    <input id="rayon" type="range" min="0" max="24" value="8">
  </form>
  <article class="carte">
    <h2>Aperçu du thème</h2>
    <p>Toutes les couleurs et les arrondis viennent de deux variables.</p>
    <button class="bouton-principal" type="button">Réserver</button>
  </article>
  <script src="script.js"></script>
</body>
</html>`,
  '/styles.css': `:root {
  --teinte: 245;
  --rayon: 8px;
  /* Couleurs calculées à partir de --teinte */
  --color-primary: hsl(var(--teinte) 70% 35%);
  --color-surface: hsl(var(--teinte) 60% 96%);
}

body {
  font-family: system-ui, sans-serif;
  padding: 1.5rem;
  color: #1f2937;
  line-height: 1.5;
}

.reglages {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0.5rem 1rem;
  align-items: center;
  max-width: 28rem;
  margin-bottom: 1.5rem;
}

.carte {
  max-width: 28rem;
  padding: 1.5rem;
  background: var(--color-surface);
  border: 2px solid var(--color-primary);
  border-radius: var(--rayon);
}

.carte h2 { margin-top: 0; color: var(--color-primary); }

.bouton-principal {
  background: var(--color-primary);
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: var(--rayon);
  font-size: 1rem;
}`,
  '/script.js': `const racine = document.documentElement;
const teinte = document.querySelector('#teinte');
const rayon = document.querySelector('#rayon');

teinte.addEventListener('input', () => {
  // Nombre sans unité : hsl() l'interprète comme des degrés
  racine.style.setProperty('--teinte', teinte.value);
});

rayon.addEventListener('input', () => {
  // L'unité fait partie de la valeur : on l'ajoute à la chaîne
  racine.style.setProperty('--rayon', rayon.value + 'px');
  const valeur = getComputedStyle(racine).getPropertyValue('--rayon');
  console.log('--rayon vaut maintenant', valeur);
});`
};

/** Quelle couleur prend le lien dans .carte ? */
export const quiz1 = `:root {
  --color-primary: blue;
}

.carte {
  --color-primary: green;
  border: 2px solid var(--color-primary);
}

.carte a {
  color: var(--color-primary);
}

/* De quelle couleur est le lien à l'intérieur de .carte ? */`;

/** Valeur de repli et variable invalide */
export const quiz2 = `:root {
  --espace: rouge;
}

.carte {
  padding: var(--espace, 1rem);
}

/* Quel padding a .carte ? */`;
