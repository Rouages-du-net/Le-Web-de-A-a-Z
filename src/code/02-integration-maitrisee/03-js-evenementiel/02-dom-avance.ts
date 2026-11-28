// Code des exemples interactifs de la page `02-integration-maitrisee/03-js-evenementiel/02-dom-avance.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Menu burger — avec aria-expanded et Escape */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <header>
    <h1>MonSite</h1>
    <button class="menu-btn" aria-expanded="false" aria-controls="menu">
      ☰ Menu
    </button>
    <nav id="menu" class="menu">
      <a href="#accueil">Accueil</a>
      <a href="#projets">Projets</a>
      <a href="#contact">Contact</a>
    </nav>
  </header>
  <main>
    <p>Testez : cliquez le bouton, puis appuyez sur Escape.</p>
    <p>Testez aussi au <strong>clavier</strong> : Tab → Enter → Escape.</p>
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
  flex-wrap: wrap;
}
.menu-btn {
  background: none;
  border: 1px solid #64748b;
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
}
/* Menu fermé par défaut */
.menu {
  display: none;
  gap: 1rem;
  width: 100%;
}
/* Menu ouvert */
.menu.is-open {
  display: flex;
}
.menu a {
  color: #93c5fd;
  text-decoration: none;
}
main { padding: 2rem; }`,
    '/script.ts': `const bouton = document.querySelector<HTMLButtonElement>('.menu-btn')!;
const menu = document.querySelector<HTMLElement>('.menu')!;

// Ouvrir / fermer
bouton.addEventListener('click', () => {
  menu.classList.toggle('is-open');
  // Accessibilité : dire si le menu est ouvert
  const isOpen = menu.classList.contains('is-open');
  // setAttribute attend une string : TypeScript refuse le booléen brut
  bouton.setAttribute('aria-expanded', String(isOpen));
});

// Fermer avec Escape — event est inféré comme KeyboardEvent
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.classList.contains('is-open')) {
    menu.classList.remove('is-open');
    bouton.setAttribute('aria-expanded', 'false');
    bouton.focus(); // remettre le focus sur le bouton
  }
});`
};

/** 4 bugs classiques dans un rendu de liste */
export const bugHunt1 = `interface Task { text: string; done: boolean }
const state: { tasks: Task[] } = { tasks: [] };

function render(): void {
  const container = document.querySelector<HTMLUListElement>('#tasks')!;

  state.tasks.forEach((task) => {
    const li = document.createElement('li');
    li.innerHTML = task.text;
    li.className = task.done ? 'done' : '';

    const btn = document.createElement('button');
    btn.textContent = 'Supprimer';
    btn.addEventListener('click', () => {
      state.tasks.splice(task, 1);
      console.log('Tâche supprimée');
    });

    li.appendChild(btn);
    container.appendChild(li);
  });
}`;

/** Accordéon FAQ — querySelectorAll + forEach */
export const playground2: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>FAQ</h1>
  <div class="faq">
    <div class="faq-item">
      <button class="faq-question" aria-expanded="false">
        Qu'est-ce que le DOM ?
      </button>
      <div class="faq-answer">
        <p>Le DOM (Document Object Model) est la représentation en arbre de votre page HTML, accessible et modifiable par JavaScript.</p>
      </div>
    </div>
    <div class="faq-item">
      <button class="faq-question" aria-expanded="false">
        Pourquoi utiliser classList plutôt que style ?
      </button>
      <div class="faq-answer">
        <p>classList sépare le comportement (JS) de l'apparence (CSS). element.style mélange les deux, rendant le code plus dur à maintenir.</p>
      </div>
    </div>
    <div class="faq-item">
      <button class="faq-question" aria-expanded="false">
        C'est quoi event → state → render ?
      </button>
      <div class="faq-answer">
        <p>Le pattern fondamental : un événement modifie un état, qui déclenche un rendu. C'est le modèle de React, Vue et tous les frameworks.</p>
      </div>
    </div>
  </div>
  <script src="script.ts"></script>
</body>
</html>`,
    '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 40rem;
  margin: 0 auto;
  padding: 1.5rem;
  background: #f8fafc;
}
.faq-item {
  margin-bottom: 0.5rem;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  overflow: hidden;
}
.faq-question {
  width: 100%;
  padding: 1rem;
  background: white;
  border: none;
  text-align: left;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.faq-question::after {
  content: '+';
  font-size: 1.3rem;
  color: #6b7280;
  transition: transform 0.2s;
}
.faq-question.is-open::after {
  transform: rotate(45deg);
  color: #3b82f6;
}
.faq-question:focus-visible {
  outline: 2px solid #3b82f6;
  outline-offset: -2px;
}
.faq-answer {
  max-height: 0;
  overflow: hidden;
  transition: max-height 0.3s ease;
}
.faq-answer.is-visible {
  max-height: 200px;
}
.faq-answer p {
  padding: 0 1rem 1rem;
  margin: 0;
  color: #4b5563;
}`,
    '/script.ts': `// querySelectorAll + forEach = même comportement sur N éléments
const questions = document.querySelectorAll<HTMLButtonElement>('.faq-question');

questions.forEach((question) => {
  question.addEventListener('click', () => {
    // nextElementSibling est de type Element | null : on vérifie
    const answer = question.nextElementSibling;
    if (!answer) return;

    // Toggle la réponse
    question.classList.toggle('is-open');
    answer.classList.toggle('is-visible');

    // Accessibilité : aria-expanded (une string, pas un booléen)
    const isOpen = question.classList.contains('is-open');
    question.setAttribute('aria-expanded', String(isOpen));
  });
});`
};

/** Combien de <li> dans le container après ces 3 opérations ? */
export const quiz1 = `const container = document.querySelector<HTMLUListElement>('#list')!;
container.appendChild(document.createElement('li'));
container.appendChild(document.createElement('li'));
container.innerHTML = '<li>Reset</li>';`;
