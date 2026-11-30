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
  <script src="script.ts"></script>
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
.card h2 { margin: 0 0 0.5rem; font-size: 1.1rem; color: #1e40af; }
.card p { margin: 0; font-size: 0.9rem; color: #4b5563; }
.card button {
  margin-top: 0.5rem;
  padding: 0.3rem 0.8rem;
  background: #b91c1c;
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
    '/script.ts': `// === COMPOSANTS VANILLA ===
// Chaque « composant » est une fonction qui renvoie du HTML

interface Item {
  id: number;
  title: string;
  description: string;
}

interface State {
  items: Item[];
  nextId: number;
}

function CardComponent(item: Item): string {
  // Renvoie une chaîne de HTML
  return \`
    <div class="card" data-id="\${item.id}">
      <h2>\${item.title}</h2>
      <p>\${item.description}</p>
      <button type="button" class="delete-btn">Supprimer</button>
    </div>
  \`;
}

function AppComponent(state: State): string {
  return \`
    <h1>Mes projets (\${state.items.length})</h1>
    <form id="add-form">
      <label for="new-title">Titre du projet</label>
      <input type="text" id="new-title" required>
      <button type="submit">Ajouter</button>
    </form>
    <div id="list">
      \${state.items.map(item => CardComponent(item)).join('')}
    </div>
  \`;
}

// === ÉTAT ===
let state: State = {
  items: [
    { id: 1, title: 'Portfolio', description: 'Site personnel responsive' },
    { id: 2, title: 'Blog', description: 'Articles dev web' },
  ],
  nextId: 3,
};

// === RENDU ===
function render(): void {
  document.querySelector<HTMLDivElement>('#app')!.innerHTML = AppComponent(state);

  // Rebrancher les événements après le rendu
  document.querySelector<HTMLFormElement>('#add-form')!.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.querySelector<HTMLInputElement>('#new-title')!.value.trim();
    if (!title) return;
    state.items = [...state.items, { id: state.nextId++, title, description: 'Nouveau projet' }];
    render();
  });

  document.querySelectorAll<HTMLButtonElement>('.delete-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const card = btn.closest<HTMLDivElement>('.card');
      if (!card) return;
      const id = Number(card.dataset.id);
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
// B) class CarteMembre extends HTMLElement { ... }
// C) function Card({ name }: { name: string }) { return <div>{name}</div> }`;

/** Que contient la console ? (observedAttributes oublié) */
export const quiz2 = `class StatutBadge extends HTMLElement {
  connectedCallback(): void {
    this.textContent = this.getAttribute('statut');
  }
  attributeChangedCallback(name: string, avant: string | null, apres: string | null): void {
    console.log(name, avant, '→', apres);
    this.textContent = apres;
  }
}
customElements.define('statut-badge', StatutBadge);

const badge = document.createElement('statut-badge');
badge.setAttribute('statut', 'brouillon');
document.body.append(badge);
badge.setAttribute('statut', 'publié');`;

/** Web Component — <template>, Shadow DOM, slot et attributs observés */
export const playground2: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>L'équipe du projet</h1>

  <!-- Le gabarit : analysé par le navigateur, mais jamais affiché -->
  <template id="carte-template">
    <style>
      /* Ces règles ne s'appliquent qu'à l'intérieur du composant */
      :host { display: block; margin-bottom: 0.75rem; }
      article {
        background: white;
        border: 1px solid #cbd5e1;
        border-radius: 8px;
        padding: 1rem 1.25rem;
      }
      h2 { margin: 0 0 0.25rem; font-size: 1.2rem; color: #1e40af; }
      .role { margin: 0 0 0.5rem; font-weight: 600; color: #374151; }
    </style>
    <article>
      <h2 class="nom"></h2>
      <p class="role"></p>
      <slot>Pas encore de présentation.</slot>
    </article>
  </template>

  <carte-membre name="Alice" role="étudiante">
    <p>Passionnée d'accessibilité et de CSS Grid.</p>
  </carte-membre>
  <carte-membre id="bob" name="Bob" role="alternant"></carte-membre>

  <button type="button" id="changer">Changer le rôle de Bob</button>

  <h2>Ce titre de la page est rouge : la règle h2 ne traverse pas le Shadow DOM</h2>

  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 35rem;
  margin: 2rem auto;
  padding: 0 1.5rem;
  background: #f8fafc;
}
/* Règle globale : elle ne touche pas les h2 situés dans le Shadow DOM */
h2 { color: #b91c1c; }
button {
  padding: 0.5rem 1rem;
  border: 1px solid #1e40af;
  border-radius: 6px;
  background: #1e40af;
  color: white;
  cursor: pointer;
}`,
  '/script.ts': `const template = document.querySelector<HTMLTemplateElement>('#carte-template')!;

class CarteMembre extends HTMLElement {
  // Les seuls attributs dont le changement appelle attributeChangedCallback
  static observedAttributes = ['name', 'role'];

  constructor() {
    super();
    const shadow = this.attachShadow({ mode: 'open' });
    // cloneNode(true) : une copie profonde du gabarit pour CHAQUE carte
    shadow.append(template.content.cloneNode(true));
  }

  connectedCallback(): void {
    console.log('connectedCallback :', this.getAttribute('name'));
    this.update();
  }

  attributeChangedCallback(name: string, avant: string | null, apres: string | null): void {
    console.log(\`attributeChangedCallback : \${name} \${avant} → \${apres}\`);
    this.update();
  }

  private update(): void {
    const root = this.shadowRoot!;
    // textContent et non innerHTML : un nom comme "<img onerror=…>" reste du texte
    root.querySelector('.nom')!.textContent = this.getAttribute('name') ?? 'Anonyme';
    root.querySelector('.role')!.textContent = this.getAttribute('role') ?? '';
  }
}

customElements.define('carte-membre', CarteMembre);

const roles = ['alternant', 'développeur', 'chef de projet'];
let i = 0;
document.querySelector<HTMLButtonElement>('#changer')!.addEventListener('click', () => {
  i = (i + 1) % roles.length;
  document.querySelector('#bob')!.setAttribute('role', roles[i]);
});`,
};
