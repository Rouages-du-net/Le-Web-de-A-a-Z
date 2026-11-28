// Code des exemples interactifs de la page `02-integration-maitrisee/04-algorithmique/03-recursivite.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Menu imbriqué rendu récursivement */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <nav id="menu" aria-label="Menu principal"></nav>
  <p id="ariane" class="ariane">Cliquez sur un lien du menu.</p>
  <p id="stats" class="stats"></p>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 40rem;
  margin: 0 auto;
  padding: 1.5rem;
  color: #1f2937;
}
nav ul { list-style: none; margin: 0; padding-left: 1.25rem; border-left: 2px solid #e2e8f0; }
nav > ul { padding-left: 0; border-left: none; }
nav li { margin: 0.25rem 0; }
nav a { color: #1d4ed8; text-decoration: none; }
nav a:hover, nav a:focus-visible { text-decoration: underline; }
.ariane { margin-top: 1.5rem; padding: 0.5rem 0.75rem; background: #f1f5f9; border-radius: 6px; }
.stats { color: #64748b; font-size: 0.9rem; }`,
  '/script.ts': `interface Lien {
  titre: string;
  url: string;
  enfants: Lien[];
}

const menu: Lien[] = [
  { titre: 'Accueil', url: '/', enfants: [] },
  { titre: 'Boutique', url: '/boutique', enfants: [
    { titre: 'Vêtements', url: '/boutique/vetements', enfants: [
      { titre: 'T-shirts', url: '/boutique/vetements/t-shirts', enfants: [] },
      { titre: 'Sweats', url: '/boutique/vetements/sweats', enfants: [] },
    ] },
    { titre: 'Papeterie', url: '/boutique/papeterie', enfants: [
      { titre: 'Carnets', url: '/boutique/papeterie/carnets', enfants: [] },
      { titre: 'Stickers', url: '/boutique/papeterie/stickers', enfants: [
        { titre: 'Éditions limitées', url: '/boutique/papeterie/stickers/limitees', enfants: [] },
      ] },
    ] },
  ] },
  { titre: 'Blog', url: '/blog', enfants: [
    { titre: 'Tutoriels', url: '/blog/tutoriels', enfants: [] },
  ] },
  { titre: 'Contact', url: '/contact', enfants: [] },
];

// Rendre une liste de liens… dont chaque lien peut contenir une liste de liens
function rendreMenu(liens: Lien[]): HTMLUListElement {
  const ul = document.createElement('ul');
  for (const lien of liens) {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = lien.url;
    a.textContent = lien.titre;
    li.append(a);
    if (lien.enfants.length > 0) {
      li.append(rendreMenu(lien.enfants)); // appel récursif sur un problème plus petit
    }
    ul.append(li);
  }
  return ul;
}

// Compter les liens à toutes les profondeurs
function compterLiens(liens: Lien[]): number {
  let total = 0;
  for (const lien of liens) {
    total += 1 + compterLiens(lien.enfants);
  }
  return total; // liste vide → 0 : c'est le cas de base
}

// Compter les éléments d'un sous-arbre du DOM
function compterElements(el: Element): number {
  let total = 1;
  for (const enfant of el.children) {
    total += compterElements(enfant);
  }
  return total;
}

// À VOUS : renvoyer les titres du chemin jusqu'à url, ou null (voir l'exercice)
function chemin(liens: Lien[], url: string): string[] | null {
  return null;
}

const nav = document.querySelector<HTMLElement>('#menu')!;
nav.append(rendreMenu(menu));

document.querySelector('#stats')!.textContent =
  compterLiens(menu) + ' liens dans le menu ; ' +
  compterElements(document.body) + ' éléments dans <body> (querySelectorAll en compte ' +
  (document.body.querySelectorAll('*').length + 1) + ' avec body).';

nav.addEventListener('click', (event) => {
  const a = (event.target as HTMLElement).closest('a');
  if (!a) return;
  event.preventDefault(); // pas de vraie navigation dans le playground
  const titres = chemin(menu, a.getAttribute('href') ?? '');
  document.querySelector('#ariane')!.textContent = titres
    ? 'Vous êtes ici : ' + titres.join(' › ')
    : 'Fil d\\'Ariane à écrire : complétez la fonction chemin().';
});`,
};

/** Fil de commentaires en arbre */
export const playground2: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Discussion — « Quel framework pour débuter ? »</h1>
  <p id="resume"></p>
  <div id="fil"></div>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 42rem;
  margin: 0 auto;
  padding: 1.5rem;
  background: #f8fafc;
  color: #1f2937;
}
h1 { font-size: 1.15rem; }
.commentaire {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 0.6rem 0.8rem;
  margin-top: 0.6rem;
}
.commentaire .reponses { margin-left: 1rem; border-left: 2px solid #cbd5e1; padding-left: 0.75rem; }
.auteur { font-weight: 600; }
.meta { color: #64748b; font-size: 0.8rem; }
.commentaire p { margin: 0.3rem 0; }`,
  '/script.ts': `interface Commentaire {
  auteur: string;
  texte: string;
  reponses: Commentaire[];
}

const fil: Commentaire[] = [
  { auteur: 'Inès', texte: 'Je commence React la semaine prochaine, des conseils ?', reponses: [
    { auteur: 'Tom', texte: 'Fais d\\'abord du JS sans framework, tu comprendras mieux.', reponses: [
      { auteur: 'Inès', texte: 'C\\'est ce que je fais en ce moment !', reponses: [] },
      { auteur: 'Awa', texte: 'Pareil, le chapitre event → state → render aide beaucoup.', reponses: [
        { auteur: 'Tom', texte: 'Exactement, React reprend cette idée.', reponses: [] },
      ] },
    ] },
    { auteur: 'Hugo', texte: 'Le tutoriel officiel est très bien fait.', reponses: [] },
  ] },
  { auteur: 'Léa', texte: 'Et Svelte, quelqu\\'un a essayé ?', reponses: [] },
];

// Nombre de réponses sous un commentaire, à toutes les profondeurs
function compterReponses(c: Commentaire): number {
  let total = 0;
  for (const r of c.reponses) {
    total += 1 + compterReponses(r);
  }
  return total;
}

// Profondeur maximale d'un fil (1 = commentaire sans réponse)
function profondeur(c: Commentaire): number {
  let max = 0;
  for (const r of c.reponses) {
    max = Math.max(max, profondeur(r));
  }
  return 1 + max;
}

function rendreCommentaire(c: Commentaire): HTMLElement {
  const article = document.createElement('article');
  article.className = 'commentaire';

  const auteur = document.createElement('span');
  auteur.className = 'auteur';
  auteur.textContent = c.auteur;
  const meta = document.createElement('span');
  meta.className = 'meta';
  const n = compterReponses(c);
  meta.textContent = n > 0 ? ' · ' + n + ' réponse' + (n > 1 ? 's' : '') : '';
  const texte = document.createElement('p');
  texte.textContent = c.texte;
  article.append(auteur, meta, texte);

  if (c.reponses.length > 0) {
    const zone = document.createElement('div');
    zone.className = 'reponses';
    for (const r of c.reponses) {
      zone.append(rendreCommentaire(r)); // la fonction s'appelle elle-même
    }
    article.append(zone);
  }
  return article;
}

const conteneur = document.querySelector<HTMLDivElement>('#fil')!;
for (const c of fil) conteneur.append(rendreCommentaire(c));

let total = 0;
let plusProfond = 0;
for (const c of fil) {
  total += 1 + compterReponses(c);
  plusProfond = Math.max(plusProfond, profondeur(c));
}
document.querySelector('#resume')!.textContent =
  total + ' commentaires, jusqu\\'à ' + plusProfond + ' niveaux d\\'imbrication.';`,
};

/** Quiz : avant / après l'appel récursif */
export const quiz1 = `function compter(n: number): void {
  if (n === 0) return;
  console.log('avant', n);
  compter(n - 1);
  console.log('après', n);
}

compter(3);`;

/** Quiz : compter les nœuds d'un arbre */
export const quiz2 = `interface Commentaire { auteur: string; reponses: Commentaire[] }

const fil: Commentaire = { auteur: 'Inès', reponses: [
  { auteur: 'Tom', reponses: [
    { auteur: 'Inès', reponses: [] },
    { auteur: 'Awa', reponses: [] },
  ] },
  { auteur: 'Hugo', reponses: [] },
] };

function compter(c: Commentaire): number {
  let total = 1;
  for (const r of c.reponses) total += compter(r);
  return total;
}

console.log(compter(fil));`;

/** Quiz : un problème qui ne rapetisse pas vers le cas de base */
export const quiz3 = `function etages(n: number): number {
  if (n === 0) return 0;
  return 1 + etages(n - 2);
}

console.log(etages(5));`;
