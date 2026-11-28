// Code des exemples interactifs de la page `01-fondations/04-javascript-premiers-pas/07-premiers-evenements.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Premier événement — compteur de clics */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Compteur de clics</h1>
  <p>Vous avez cliqué <strong id="compteur">0</strong> fois.</p>
  <button id="btn-plus">+1</button>
  <button id="btn-reset">Réinitialiser</button>
  <script src="script.js"></script>
</body>
</html>`,
    '/styles.css': `body {
  font-family: system-ui, sans-serif;
  text-align: center;
  padding: 2rem;
  background: #f8fafc;
}
#compteur {
  font-size: 2rem;
  color: #1e40af;
}
button {
  padding: 0.5rem 1.2rem;
  margin: 0.5rem;
  border: 2px solid #3b82f6;
  background: white;
  color: #3b82f6;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
}
button:hover {
  background: #eff6ff;
}`,
    '/script.js': `// 1. Sélectionner les éléments
const affichage = document.querySelector('#compteur');
const btnPlus = document.querySelector('#btn-plus');
const btnReset = document.querySelector('#btn-reset');

// 2. Variable pour stocker l'état
let clics = 0;

// 3. Écouter les événements
btnPlus.addEventListener('click', () => {
  clics = clics + 1;
  affichage.textContent = clics;
});

btnReset.addEventListener('click', () => {
  clics = 0;
  affichage.textContent = clics;
});`
};

/** classList — toggle dark mode */
export const playground2: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <header>
    <h1>Mon site</h1>
    <button id="theme-btn">🌙</button>
  </header>
  <main>
    <p>Cliquez sur la lune pour basculer en mode sombre.</p>
    <p>Le JavaScript ne touche <strong>aucune couleur</strong>. 
       Il ajoute juste une classe, le CSS fait le reste.</p>
  </main>
  <script src="script.js"></script>
</body>
</html>`,
    '/styles.css': `:root {
  --bg: #ffffff;
  --text: #1f2937;
  --surface: #f8fafc;
}

body.dark {
  --bg: #0f172a;
  --text: #e2e8f0;
  --surface: #1e293b;
}

body {
  font-family: system-ui, sans-serif;
  background: var(--bg);
  color: var(--text);
  margin: 0;
  transition: background 0.3s, color 0.3s;
}

header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.5rem;
  background: var(--surface);
}

main { padding: 1.5rem; }

#theme-btn {
  font-size: 1.5rem;
  background: none;
  border: none;
  cursor: pointer;
}`,
    '/script.js': `const btn = document.querySelector('#theme-btn');

btn.addEventListener('click', () => {
  // classList.toggle = ajoute si absente, retire si présente
  document.body.classList.toggle('dark');

  // Changer l'icône
  const isDark = document.body.classList.contains('dark');
  btn.textContent = isDark ? '☀️' : '🌙';
});`
};

/** Qu'affiche la console après 3 clics ? */
export const quiz1 = `const btn = document.querySelector('button');
let count = 0;

btn.addEventListener('click', () => {
  count++;
  console.log(count);
});

// L'utilisateur clique 3 fois sur le bouton.`;
