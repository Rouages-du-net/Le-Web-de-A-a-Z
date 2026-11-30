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
.card h2 { margin: 0 0 0.5rem; font-size: 1.1rem; color: #1e40af; }
.card p { margin: 0; font-size: 0.9rem; color: #4b5563; }
.tag { display: inline-block; font-size: 0.7rem; background: #eff6ff; color: #1d4ed8; padding: 0.1rem 0.5rem; border-radius: 10px; margin-right: 0.25rem; }
footer { text-align: center; padding: 2rem; color: #475569; margin-top: 3rem; }`,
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
    <h2>\${projet.titre}</h2>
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

/** La même décomposition en React — boutique du BDE */
export const playground2: Record<string, string> = {
  '/App.tsx': `import type { ReactNode } from 'react';

// === LES DONNÉES : un type, puis un tableau ===
interface Produit {
  id: string;       // identifiant stable : il servira de clé de liste
  nom: string;
  prix: number;     // en euros
  enStock: boolean;
}

const produits: Produit[] = [
  { id: 'sweat-mmi', nom: 'Sweat MMI', prix: 35, enStock: true },
  { id: 'tote-bag', nom: 'Tote bag', prix: 12, enStock: true },
  { id: 'mug-bde', nom: 'Mug du BDE', prix: 8, enStock: false },
  { id: 'stickers', nom: 'Planche de stickers', prix: 4, enStock: true },
];

function formaterPrix(prix: number): string {
  return prix.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });
}

// === CHAQUE COMPOSANT = UNE FONCTION QUI RENVOIE DU JSX ===

function EnTete() {
  return (
    <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      background: '#1e293b', color: 'white', padding: '0.75rem 1.25rem', borderRadius: 8 }}>
      <strong>Boutique du BDE</strong>
      <nav style={{ display: 'flex', gap: '1rem' }}>
        <a href="#nouveautes" style={{ color: '#93c5fd' }}>Nouveautés</a>
        <a href="#disponibles" style={{ color: '#93c5fd' }}>Disponibles</a>
      </nav>
    </header>
  );
}

// Un composant « conteneur » : il ne sait pas ce qu'il contient.
interface PanneauProps {
  id: string;
  titre: string;
  children: ReactNode;  // tout ce qui est écrit entre <Panneau> et </Panneau>
}

function Panneau({ id, titre, children }: PanneauProps) {
  return (
    <section id={id} style={{ marginTop: '1.5rem' }}>
      <h2 style={{ fontSize: '1.1rem', borderBottom: '2px solid #e2e8f0' }}>{titre}</h2>
      {children}
    </section>
  );
}

interface CarteProduitProps {
  produit: Produit;  // une prop « objet » plutôt que quatre props séparées
}

function CarteProduit({ produit }: CarteProduitProps) {
  return (
    <article style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 8, padding: '1rem' }}>
      <h3 style={{ margin: '0 0 0.25rem', color: '#1e40af' }}>{produit.nom}</h3>
      <p style={{ margin: '0 0 0.75rem' }}>{formaterPrix(produit.prix)}</p>
      {produit.enStock
        ? <button type="button">Ajouter au panier</button>
        : <p style={{ margin: 0, color: '#b91c1c' }}>Rupture de stock</p>}
    </article>
  );
}

interface GrilleProduitsProps {
  produits: Produit[];
}

function GrilleProduits({ produits }: GrilleProduitsProps) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(10rem, 1fr))', gap: '1rem' }}>
      {produits.map((produit) => (
        <CarteProduit key={produit.id} produit={produit} />
      ))}
    </div>
  );
}

function PiedDePage() {
  return <footer style={{ marginTop: '2rem', color: '#64748b' }}>Retrait des commandes au local du BDE.</footer>;
}

// === APP = ASSEMBLAGE DE COMPOSANTS ===
export default function App() {
  const disponibles = produits.filter((produit) => produit.enStock);

  return (
    <div style={{ fontFamily: 'system-ui', padding: '1rem', background: '#f8fafc' }}>
      <EnTete />
      <main>
        <Panneau id="nouveautes" titre="Nouveautés">
          <GrilleProduits produits={produits} />
        </Panneau>
        <Panneau id="disponibles" titre="Disponibles tout de suite">
          <p>{disponibles.length} articles sur {produits.length} sont en stock.</p>
        </Panneau>
      </main>
      <PiedDePage />
    </div>
  );
}`
};

/** Qu'affiche ce composant App ? */
export const quiz2 = `import type { ReactNode } from 'react';

interface PanneauProps {
  titre: string;
  children?: ReactNode;
}

function Panneau({ titre }: PanneauProps) {
  return (
    <section>
      <h2>{titre}</h2>
    </section>
  );
}

export default function App() {
  return (
    <Panneau titre="Promotions">
      <p>-20 % sur les sweats</p>
    </Panneau>
  );
}`;
