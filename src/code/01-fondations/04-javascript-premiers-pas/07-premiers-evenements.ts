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
  <p aria-live="polite">Vous avez cliqué <strong id="compteur">0</strong> fois.</p>
  <button id="bouton-plus" type="button">+1</button>
  <button id="bouton-zero" type="button">Réinitialiser</button>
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
  color: #1d4ed8;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
}
button:hover {
  background: #eff6ff;
}`,
  '/script.js': `// 1. Sélectionner les éléments
const affichage = document.querySelector('#compteur');
const boutonPlus = document.querySelector('#bouton-plus');
const boutonZero = document.querySelector('#bouton-zero');

// 2. Variable pour stocker l'état
let clics = 0;

// 3. Écouter les événements
boutonPlus.addEventListener('click', () => {
  clics = clics + 1;
  affichage.textContent = clics;
});

boutonZero.addEventListener('click', () => {
  clics = 0;
  affichage.textContent = clics;
});

// À essayer : ajoutez un bouton « -1 » qui ne descend jamais sous 0
// (une clause de garde suffit).`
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
    <button id="bouton-theme" type="button" aria-pressed="false">Mode sombre</button>
  </header>
  <main>
    <p>Cliquez sur « Mode sombre » pour basculer l'affichage.</p>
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

#bouton-theme {
  font: inherit;
  padding: 0.4rem 0.9rem;
  background: var(--bg);
  color: var(--text);
  border: 2px solid currentColor;
  border-radius: 999px;
  cursor: pointer;
}`,
  '/script.js': `const boutonTheme = document.querySelector('#bouton-theme');

boutonTheme.addEventListener('click', () => {
  // classList.toggle = ajoute si absente, retire si présente
  document.body.classList.toggle('dark');

  // Le libellé reste le même ; aria-pressed dit aux lecteurs d'écran
  // si le mode sombre est actif (une chaîne 'true' ou 'false').
  const estSombre = document.body.classList.contains('dark');
  boutonTheme.setAttribute('aria-pressed', String(estSombre));
});`
};

/** Ajouter une tâche avec un formulaire */
export const playground3: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"><link rel="stylesheet" href="styles.css"></head>
<body>
  <h1>Mes tâches</h1>
  <form id="formulaire-tache">
    <label for="nouvelle-tache">Nouvelle tâche</label>
    <input id="nouvelle-tache" type="text">
    <button type="submit">Ajouter</button>
  </form>
  <p id="erreur" class="erreur" aria-live="polite"></p>
  <ul id="taches"></ul>
  <script src="script.js"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  padding: 2rem;
  background: #f8fafc;
}
form { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center; }
input { padding: 0.4rem; }
button { padding: 0.4rem 0.9rem; cursor: pointer; }
.erreur { color: #b91c1c; min-height: 1.5em; }
li { margin-bottom: 0.3rem; }`,
  '/script.js': `const formulaire = document.querySelector('#formulaire-tache');
const champ = document.querySelector('#nouvelle-tache');
const erreur = document.querySelector('#erreur');
const liste = document.querySelector('#taches');

// submit se déclenche au clic sur le bouton ET avec Entrée dans le champ
formulaire.addEventListener('submit', (event) => {
  event.preventDefault(); // sans cette ligne, la page se recharge

  const texte = champ.value.trim();
  if (texte === '') {
    erreur.textContent = "Écrivez une tâche avant de l'ajouter.";
    return; // clause de garde : on n'ajoute rien
  }

  erreur.textContent = '';
  const tache = document.createElement('li');
  tache.textContent = texte; // textContent : le texte saisi reste du texte
  liste.append(tache);

  champ.value = '';  // vider le champ
  champ.focus();     // et y replacer le curseur pour la tâche suivante
});

// À essayer : commentez la ligne preventDefault et ajoutez une tâche.
// Que devient la liste ?`
};

/** Qu'affiche la console après 3 clics ? */
export const quiz1 = `const bouton = document.querySelector('button');
let nbClics = 0;

bouton.addEventListener('click', () => {
  nbClics++;
  console.log(nbClics);
});

// L'utilisateur clique 3 fois sur le bouton.`;


/** Les parenthèses de trop */
export const quiz2 = `const bouton = document.querySelector('button');

function direBonjour() {
  console.log('Bonjour');
}

bouton.addEventListener('click', direBonjour());

// L'utilisateur clique 2 fois sur le bouton.`;
