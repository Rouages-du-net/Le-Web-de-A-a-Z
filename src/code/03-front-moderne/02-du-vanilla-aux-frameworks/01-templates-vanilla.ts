// Code des exemples interactifs de la page `03-front-moderne/02-du-vanilla-aux-frameworks/01-templates-vanilla.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Composant vanilla — template literal + état */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <div id="app"></div>
  <script src="script.js"></script>
</body>
</html>`,
    '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 35rem;
  margin: 2rem auto;
  padding: 0 1.5rem;
  background: #f8fafc;
}
.card {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 1.25rem;
  margin-bottom: 0.75rem;
}
.card h3 { margin: 0 0 0.5rem; color: #1e40af; }
.card p { margin: 0; font-size: 0.9rem; color: #4b5563; }
.card button {
  margin-top: 0.5rem;
  padding: 0.3rem 0.8rem;
  background: #ef4444;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.8rem;
}
form {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
}
input {
  flex: 1;
  padding: 0.5rem;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
}`,
    '/script.js': `// === COMPOSANTS VANILLA ===
// Chaque "composant" est une fonction qui retourne du HTML

function CardComponent(item, onDelete) {
  // Retourne un string HTML
  return \`
    <div class="card" data-id="\${item.id}">
      <h3>\${item.title}</h3>
      <p>\${item.description}</p>
      <button class="delete-btn">Supprimer</button>
    </div>
  \`;
}

function AppComponent(state) {
  return \`
    <h1>Mes projets (\${state.items.length})</h1>
    <form id="add-form">
      <input type="text" id="new-title" placeholder="Nouveau projet" required>
      <button type="submit">Ajouter</button>
    </form>
    <div id="list">
      \${state.items.map(item => CardComponent(item)).join('')}
    </div>
  \`;
}

// === ÉTAT ===
let state = {
  items: [
    { id: 1, title: 'Portfolio', description: 'Site personnel responsive' },
    { id: 2, title: 'Blog', description: 'Articles dev web' },
  ],
  nextId: 3,
};

// === RENDU ===
function render() {
  document.getElementById('app').innerHTML = AppComponent(state);

  // Rebrancher les événements après le rendu
  document.getElementById('add-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('new-title').value.trim();
    if (!title) return;
    state.items = [...state.items, { id: state.nextId++, title, description: 'Nouveau projet' }];
    render();
  });

  document.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = Number(e.target.closest('.card').dataset.id);
      state.items = state.items.filter(item => item.id !== id);
      render();
    });
  });
}

render();`
};

/** Laquelle de ces approches est un standard du navigateur ? */
export const quiz1 = `// Quelle est la différence fondamentale entre :
// A) function CardComponent(props) { return '...' }
// B) class UserCard extends HTMLElement { ... }
// C) function Card({ name }) { return <div>{name}</div> }`;
