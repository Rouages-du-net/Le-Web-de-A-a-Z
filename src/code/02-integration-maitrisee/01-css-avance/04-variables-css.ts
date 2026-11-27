// Code des exemples interactifs de la page `02-integration-maitrisee/01-css-avance/04-variables-css.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Variables CSS — palette et thème sombre */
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
    <button id="theme-toggle">🌙 Mode sombre</button>
  </header>
  <main>
    <p>Ce site utilise des variables CSS pour son design system.</p>
    <button class="btn-primary">Action principale</button>
    <a href="#" class="link">Un lien</a>
  </main>
  <script src="script.js"></script>
</body>
</html>`,
    '/styles.css': `:root {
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

/* Thème sombre : redéfinir les variables */
.dark {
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
  margin-bottom: var(--space-lg);
}

.btn-primary {
  background: var(--color-primary);
  color: white;
  border: none;
  padding: var(--space-sm) var(--space-md);
  border-radius: var(--radius);
  cursor: pointer;
  font-size: 1rem;
}

.btn-primary:hover {
  background: var(--color-primary-dark);
}

.link { color: var(--color-primary); }

#theme-toggle {
  background: var(--color-surface);
  color: var(--color-text);
  border: 1px solid var(--color-text);
  padding: var(--space-sm) var(--space-md);
  border-radius: var(--radius);
  cursor: pointer;
}`,
    '/script.js': `const toggle = document.querySelector('#theme-toggle');

toggle.addEventListener('click', () => {
  document.body.classList.toggle('dark');

  // Mettre à jour le texte du bouton
  const isDark = document.body.classList.contains('dark');
  toggle.textContent = isDark ? '☀️ Mode clair' : '🌙 Mode sombre';
});`
};

/** Quelle couleur prend le lien dans .card ? */
export const quiz1 = `:root {
  --color-primary: blue;
}

.card {
  --color-primary: green;
  border: 2px solid var(--color-primary);
}

.card a {
  color: var(--color-primary);
}

/* De quelle couleur est le lien à l'intérieur de .card ? */`;
