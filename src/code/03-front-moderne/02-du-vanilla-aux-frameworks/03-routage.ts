// Code des exemples interactifs de la page `03-front-moderne/02-du-vanilla-aux-frameworks/03-routage.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Mini SPA router — vanilla TypeScript */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <nav>
    <a href="#/" class="nav-link">Accueil</a>
    <a href="#/blog" class="nav-link">Blog</a>
    <a href="#/contact" class="nav-link">Contact</a>
  </nav>
  <main id="app"></main>
  <script src="script.ts"></script>
</body>
</html>`,
    '/styles.css': `body { font-family: system-ui, sans-serif; margin: 0; background: #f8fafc; }
nav { background: #1e293b; padding: 1rem; display: flex; gap: 1rem; }
nav a { color: #93c5fd; text-decoration: none; padding: 0.3rem 0.7rem; border-radius: 4px; }
nav a.active { background: #3b82f6; color: white; }
main { max-width: 40rem; margin: 2rem auto; padding: 0 1.5rem; }
h1 { color: #1e40af; }`,
    '/script.ts': `// COMPOSANTS = fonctions qui retournent du HTML
type Page = () => string;

const routes: Record<string, Page> = {
  '/':       () => '<h1>Accueil</h1><p>Bienvenue sur mon site !</p>',
  '/blog':   () => '<h1>Blog</h1><p>Mes articles récents...</p><ul><li>Article 1</li><li>Article 2</li></ul>',
  '/contact':() => '<h1>Contact</h1><p>Envoyez-moi un email à hello@example.com</p>',
};

function notFound(): string {
  return '<h1>404</h1><p>Page introuvable.</p>';
}

// ROUTER — écoute le hash et affiche le bon composant
function router(): void {
  const hash = window.location.hash.slice(1) || '/';
  const page = routes[hash] ?? notFound;
  document.querySelector<HTMLElement>('#app')!.innerHTML = page();

  // Mettre à jour le lien actif
  document.querySelectorAll<HTMLAnchorElement>('.nav-link').forEach(link => {
    const href = (link.getAttribute('href') ?? '').slice(1);
    link.classList.toggle('active', href === hash);
  });
}

// Écouter les changements de hash
window.addEventListener('hashchange', router);
// Rendu initial
router();`
};

/** Que se passe-t-il côté réseau (onglet Network des DevTools) ? */
export const quiz1 = `// L'utilisateur est sur /blog
// Il clique un lien vers /contact
// L'app utilise un routeur côté client (SPA)`;
