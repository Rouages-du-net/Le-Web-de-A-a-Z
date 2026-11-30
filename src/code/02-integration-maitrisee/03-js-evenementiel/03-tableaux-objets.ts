// Code des exemples interactifs de la page `02-integration-maitrisee/03-js-evenementiel/03-tableaux-objets.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Rendu dynamique — liste de projets */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Mes projets</h1>
  <div class="filtres">
    <button class="filtre active" data-tag="tous" aria-pressed="true">Tous</button>
    <button class="filtre" data-tag="HTML" aria-pressed="false">HTML</button>
    <button class="filtre" data-tag="CSS" aria-pressed="false">CSS</button>
    <button class="filtre" data-tag="JS" aria-pressed="false">JS</button>
    <button class="filtre" data-tag="API" aria-pressed="false">API</button>
  </div>
  <div id="projets-liste"></div>
  <script src="script.ts"></script>
</body>
</html>`,
    '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 50rem;
  margin: 0 auto;
  padding: 1.5rem;
  background: #f8fafc;
  color: #1f2937;
}
.filtres {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
}
.filtre {
  padding: 0.4rem 0.8rem;
  border: 1px solid #cbd5e1;
  background: white;
  border-radius: 20px;
  cursor: pointer;
}
.filtre.active {
  background: #3b82f6;
  color: white;
  border-color: #3b82f6;
}
#projets-liste {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 1rem;
}
.carte {
  background: white;
  padding: 1.25rem;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}
.carte h2 { margin: 0 0 0.5rem; font-size: 1.1rem; color: #1e40af; }
.carte p { margin: 0 0 0.75rem; font-size: 0.9rem; }
.tags { display: flex; gap: 0.3rem; flex-wrap: wrap; }
.tag {
  font-size: 0.75rem;
  background: #eff6ff;
  color: #3b82f6;
  padding: 0.15rem 0.5rem;
  border-radius: 12px;
}`,
    '/script.ts': `// TYPES — la liste fermée des tags possibles
type Tag = 'HTML' | 'CSS' | 'JS' | 'API';
type Filtre = Tag | 'tous';

interface Projet {
  id: number;
  titre: string;
  description: string;
  tags: Tag[];
}

const projets: Projet[] = [
  { id: 1, titre: "Portfolio", description: "Mon site personnel responsive.", tags: ["HTML", "CSS"] },
  { id: 2, titre: "Blog tech", description: "Articles sur le développement web.", tags: ["JS", "API"] },
  { id: 3, titre: "App météo", description: "Météo en temps réel.", tags: ["JS", "API"] },
  { id: 4, titre: "Refonte asso", description: "Site pour une association.", tags: ["HTML", "CSS"] },
  { id: 5, titre: "Mini-jeu", description: "Jeu de mémoire en JS.", tags: ["JS"] },
];

const conteneur = document.querySelector<HTMLDivElement>('#projets-liste')!;

// RENDU — données → HTML
function afficherProjets(liste: Projet[]): void {
  conteneur.innerHTML = '';
  liste.forEach((projet) => {
    const carte = document.createElement('article');
    carte.classList.add('carte');
    carte.innerHTML = \`
      <h2>\${projet.titre}</h2>
      <p>\${projet.description}</p>
      <div class="tags">
        \${projet.tags.map(tag => \`<span class="tag">\${tag}</span>\`).join('')}
      </div>
    \`;
    conteneur.append(carte);
  });
}

// FILTRAGE — événement → filter → rendu
const boutons = document.querySelectorAll<HTMLButtonElement>('.filtre');
boutons.forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelector('.filtre.active')?.classList.remove('active');
    btn.classList.add('active');
    // Accessibilité : seul le filtre actif est « enfoncé »
    boutons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));

    // dataset renvoie string | undefined : on affirme que la valeur
    // fait partie de nos filtres (les data-tag sont écrits dans le HTML)
    const tag = (btn.dataset.tag ?? 'tous') as Filtre;
    const filtres = tag === 'tous'
      ? projets
      : projets.filter(p => p.tags.includes(tag));

    afficherProjets(filtres);
  });
});

// Rendu initial
afficherProjets(projets);`
};

/** Ajouter un projet via formulaire */
export const playground2: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Projets</h1>
  <form id="form-ajout">
    <input type="text" id="titre" aria-label="Titre du projet" placeholder="Titre du projet" required>
    <input type="text" id="desc" aria-label="Description" placeholder="Description">
    <button type="submit">Ajouter</button>
  </form>
  <p id="stats"></p>
  <div id="liste"></div>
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
form {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
  flex-wrap: wrap;
}
input {
  padding: 0.5rem;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  flex: 1;
  min-width: 150px;
}
button {
  padding: 0.5rem 1rem;
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}
#stats {
  font-size: 0.85rem;
  color: #6b7280;
}
.projet {
  background: white;
  padding: 1rem;
  margin-bottom: 0.5rem;
  border-radius: 6px;
  border: 1px solid #e2e8f0;
}
.projet h2 { margin: 0; font-size: 1.1rem; color: #1e40af; }
.projet p { margin: 0.25rem 0 0; font-size: 0.9rem; }`,
    '/script.ts': `// TYPES
interface Projet {
  titre: string;
  description: string;
}

// ÉTAT
let projets: Projet[] = [
  { titre: "Portfolio", description: "Site personnel responsive" },
  { titre: "Blog", description: "Articles dev web" },
];

// SÉLECTION
const liste = document.querySelector<HTMLDivElement>('#liste')!;
const stats = document.querySelector<HTMLParagraphElement>('#stats')!;
const form = document.querySelector<HTMLFormElement>('#form-ajout')!;
const champTitre = document.querySelector<HTMLInputElement>('#titre')!;
const champDesc = document.querySelector<HTMLInputElement>('#desc')!;

// RENDU
function render(): void {
  liste.innerHTML = '';

  projets.forEach(p => {
    const div = document.createElement('div');
    div.classList.add('projet');
    div.innerHTML = \`<h2>\${p.titre}</h2><p>\${p.description}</p>\`;
    liste.append(div);
  });

  // Stats avec reduce
  const total = projets.length;
  const longueurMoyenne = projets
    .map(p => p.description.length)
    .reduce((sum, len) => sum + len, 0) / total;

  stats.textContent =
    \`\${total} projets · description moyenne : \${Math.round(longueurMoyenne)} caractères\`;
}

// ÉVÉNEMENT — ajout
form.addEventListener('submit', (e) => {
  e.preventDefault();
  // .value existe parce que ce sont des HTMLInputElement
  const titre = champTitre.value.trim();
  const desc = champDesc.value.trim();

  if (!titre) return;

  // Spread : nouveau tableau (pas de mutation)
  projets = [...projets, { titre, description: desc || 'Pas de description' }];

  // Reset du formulaire (e.target n'est qu'un EventTarget pour TS :
  // on passe par la constante form, déjà typée)
  form.reset();

  // Re-rendu
  render();
});

// Rendu initial
render();`
};

/** Que contient résultat ? */
export const quiz1 = `const produits = [
  { nom: 'Clavier', prix: 49 },
  { nom: 'Souris', prix: 29 },
  { nom: 'Écran', prix: 299 },
  { nom: 'Câble', prix: 9 }
];

const résultat = produits
  .filter(p => p.prix > 20)
  .map(p => p.nom);`;

/** Que vaut uniques.length ? */
export const quiz2 = `const fruits = ['pomme', 'banane', 'pomme', 'cerise', 'banane'];
const uniques = [...new Set(fruits)];
console.log(uniques.length);`;
