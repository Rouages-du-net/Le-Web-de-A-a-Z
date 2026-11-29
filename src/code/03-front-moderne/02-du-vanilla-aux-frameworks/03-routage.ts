// Code des exemples interactifs de la page `03-front-moderne/02-du-vanilla-aux-frameworks/03-routage.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Mini SPA router — vanilla TypeScript, API History */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Accueil | Mon site</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <nav aria-label="Navigation principale">
    <a href="/">Accueil</a>
    <a href="/blog">Blog</a>
    <a href="/contact">Contact</a>
  </nav>
  <div class="barre">
    <button type="button" id="precedent">← Précédent</button>
    <span>Adresse : <code id="adresse">/</code></span>
    <span>Onglet : <code id="titre"></code></span>
  </div>
  <main id="app"></main>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body { font-family: system-ui, sans-serif; margin: 0; background: #f8fafc; }
nav { background: #1e293b; padding: 1rem; display: flex; gap: 1rem; }
nav a { color: #bfdbfe; text-decoration: none; padding: 0.3rem 0.7rem; border-radius: 4px; }
nav a[aria-current="page"] { background: #2563eb; color: white; }
.barre { display: flex; flex-wrap: wrap; gap: 1rem; align-items: center; padding: 0.5rem 1rem; background: #e2e8f0; font-size: 0.85rem; color: #1f2937; }
main { max-width: 40rem; margin: 2rem auto; padding: 0 1.5rem; }
h1 { color: #1e40af; }`,
  '/script.ts': `interface Page {
  titre: string;
  html: string;
}

const articles: Record<string, string> = {
  '1': 'Bien débuter avec CSS Grid',
  '2': 'Les promesses sans douleur',
};

// TABLE DE ROUTES : un motif d'URL → une fonction qui construit la page
const routes: { motif: RegExp; page: (params: string[]) => Page | null }[] = [
  { motif: /^\\/$/, page: () => ({ titre: 'Accueil', html: '<p>Bienvenue sur mon site !</p>' }) },
  {
    motif: /^\\/blog$/,
    page: () => ({
      titre: 'Blog',
      html: '<ul>' + Object.entries(articles)
        .map(([id, titre]) => \`<li><a href="/blog/\${id}">\${titre}</a></li>\`)
        .join('') + '</ul>',
    }),
  },
  // Route paramétrée : /blog/1, /blog/2… le groupe (\\d+) capture l'identifiant
  {
    motif: /^\\/blog\\/(\\d+)$/,
    page: ([id]) => (articles[id] ? { titre: articles[id], html: \`<p>Article n° \${id}.</p><p><a href="/blog">Retour au blog</a></p>\` } : null),
  },
  { motif: /^\\/contact$/, page: () => ({ titre: 'Contact', html: '<p>Écrivez-moi à hello@example.com</p>' }) },
];

const introuvable: Page = { titre: 'Page introuvable', html: '<p>Cette adresse ne correspond à aucune page.</p>' };

function trouverPage(chemin: string): Page {
  for (const route of routes) {
    const resultat = chemin.match(route.motif);
    if (resultat) return route.page(resultat.slice(1)) ?? introuvable;
  }
  return introuvable;
}

// AFFICHAGE : construit la page et annonce le changement
function afficher(chemin: string, deplacerFocus: boolean): void {
  const page = trouverPage(chemin);
  const main = document.querySelector<HTMLElement>('#app')!;
  main.innerHTML = \`<h1 tabindex="-1">\${page.titre}</h1>\${page.html}\`;

  // 1. Le titre de l'onglet : lu par les lecteurs d'écran, affiché dans l'historique
  document.title = \`\${page.titre} | Mon site\`;
  document.querySelector('#titre')!.textContent = document.title;
  document.querySelector('#adresse')!.textContent = chemin;

  // 2. Le focus sur le nouveau titre (pas au premier chargement)
  if (deplacerFocus) main.querySelector('h1')!.focus();

  // 3. Le lien de la page courante
  document.querySelectorAll<HTMLAnchorElement>('nav a').forEach((lien) => {
    if (lien.getAttribute('href') === chemin) lien.setAttribute('aria-current', 'page');
    else lien.removeAttribute('aria-current');
  });

  // Ne pas remonter au-delà de la première page du playground
  const etat = history.state as { index: number } | null;
  document.querySelector<HTMLButtonElement>('#precedent')!.disabled = !etat || etat.index === 0;
}

// NAVIGATION : un clic sur un lien interne ne recharge pas la page
let index = 0;
document.addEventListener('click', (event) => {
  const lien = (event.target as Element).closest('a');
  if (!lien || !lien.getAttribute('href')?.startsWith('/')) return; // lien externe : laisser faire
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return; // nouvel onglet
  event.preventDefault();
  const chemin = lien.getAttribute('href')!;
  index++;
  // Sur un vrai site : history.pushState({ chemin, index }, '', chemin);
  // le bac à sable du livre interdit de changer l'adresse, d'où le 3e argument absent.
  history.pushState({ chemin, index }, '');
  afficher(chemin, true); // pushState ne déclenche aucun événement : on affiche nous-mêmes
});

// PRÉCÉDENT / SUIVANT : le navigateur restaure l'état enregistré par pushState
window.addEventListener('popstate', (event) => {
  const etat = event.state as { chemin: string; index: number } | null;
  index = etat?.index ?? 0;
  afficher(etat?.chemin ?? '/', true);
});

document.querySelector('#precedent')!.addEventListener('click', () => history.back());

// Premier affichage : on enregistre l'état de départ sans créer d'entrée
history.replaceState({ chemin: '/', index: 0 }, '');
afficher('/', false);`,
};

/** Que se passe-t-il côté réseau (onglet Network des DevTools) ? */
export const quiz1 = `// L'utilisateur est sur /blog
// Il clique un lien vers /contact
// L'app utilise un routeur côté client (SPA)`;

/** Que contient la console ? (pushState et popstate) */
export const quiz2 = `window.addEventListener('popstate', () => {
  console.log('popstate', location.pathname);
});

console.log('avant', location.pathname);   // avant /
history.pushState({}, '', '/blog');
console.log('après', location.pathname);
// Aucun clic, aucun bouton Précédent.`;
