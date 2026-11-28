// Code des exemples interactifs de la page `03-front-moderne/01-penser-en-composants/01-decomposer.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Décomposition en composants — fonctions vanilla */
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
    '/styles.css': `body { font-family: system-ui, sans-serif; margin: 0; background: #f8fafc; }
header { background: #1e293b; color: white; padding: 1rem 2rem; display: flex; justify-content: space-between; align-items: center; }
header h1 { margin: 0; font-size: 1.2rem; }
nav a { color: #93c5fd; text-decoration: none; margin-left: 1rem; }
main { max-width: 50rem; margin: 2rem auto; padding: 0 1.5rem; }
.cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 1rem; }
.card { background: white; border: 1px solid #e2e8f0; border-radius: 8px; padding: 1.25rem; }
.card h3 { margin: 0 0 0.5rem; color: #1e40af; }
.card p { margin: 0; font-size: 0.9rem; color: #4b5563; }
.tag { display: inline-block; font-size: 0.7rem; background: #eff6ff; color: #3b82f6; padding: 0.1rem 0.5rem; border-radius: 10px; margin-right: 0.25rem; }
footer { text-align: center; padding: 2rem; color: #94a3b8; margin-top: 3rem; }`,
    '/script.ts': `// === CHAQUE COMPOSANT = UNE FONCTION ===

interface Projet {
  titre: string;
  description: string;
  tags: string[];
}

function Header(): string {
  return \`<header>
    <h1>MonPortfolio</h1>
    <nav>
      <a href="#projets">Projets</a>
      <a href="#contact">Contact</a>
    </nav>
  </header>\`;
}

function Card(projet: Projet): string {
  return \`<div class="card">
    <h3>\${projet.titre}</h3>
    <p>\${projet.description}</p>
    <div>\${projet.tags.map(t => \`<span class="tag">\${t}</span>\`).join('')}</div>
  </div>\`;
}

function CardGrid(projets: Projet[]): string {
  return \`<div class="cards">
    \${projets.map(p => Card(p)).join('')}
  </div>\`;
}

function Footer(): string {
  return \`<footer>© 2026 — Fait avec des composants vanilla</footer>\`;
}

// === DONNÉES ===
const projets: Projet[] = [
  { titre: "Portfolio", description: "Site personnel responsive", tags: ["HTML", "CSS"] },
  { titre: "Blog", description: "Articles dev web", tags: ["JS", "API"] },
  { titre: "App météo", description: "Météo en temps réel", tags: ["JS", "fetch"] },
  { titre: "Mini-jeu", description: "Jeu de mémoire", tags: ["JS", "DOM"] },
];

// === APP = ASSEMBLAGE DE COMPOSANTS ===
function App(): string {
  return Header() + \`<main>\${CardGrid(projets)}</main>\` + Footer();
}

document.querySelector<HTMLDivElement>('#app')!.innerHTML = App();`
};

/** Combien de types de composants différents identifiez-vous (minimum) ? */
export const quiz1 = `// Une page de blog avec :
// - un header avec logo et menu
// - une liste de 10 articles (titre + résumé + date)
// - une sidebar avec 5 catégories cliquables
// - un footer avec 3 colonnes de liens`;
