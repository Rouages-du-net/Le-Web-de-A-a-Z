// Code des exemples interactifs de la page `02-integration-maitrisee/04-algorithmique/04-resoudre-un-probleme.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Banc d'essai : la pagination, tests d'abord */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Kata : paginer une liste de produits</h1>
  <p id="bilan" class="bilan"></p>
  <ul id="resultats" class="resultats"></ul>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 44rem;
  margin: 0 auto;
  padding: 1.5rem;
  color: #1f2937;
}
h1 { font-size: 1.15rem; }
.bilan { font-weight: 600; }
.resultats { list-style: none; padding: 0; display: grid; gap: 0.35rem; }
.resultats li { padding: 0.4rem 0.6rem; border-radius: 6px; font-size: 0.9rem; }
.resultats .ok { background: #dcfce7; }
.resultats .ko { background: #fee2e2; }
.resultats code { font-size: 0.8rem; }`,
  '/script.ts': `// ÉNONCÉ
// paginer(liste, page, parPage) renvoie les éléments de la page demandée.
// - les pages sont numérotées à partir de 1 ;
// - totalPages vaut au moins 1 (une liste vide a une page, vide) ;
// - une page trop petite ou trop grande est ramenée dans [1, totalPages].

interface Page<T> {
  elements: T[];
  page: number;       // la page réellement affichée
  totalPages: number;
}

// À VOUS : faites passer tous les tests au vert
function paginer<T>(liste: T[], page: number, parPage: number): Page<T> {
  return { elements: [], page, totalPages: 0 };
}

// --- Mini banc d'essai (les vrais outils de test viendront au S4) ---
const resultats = document.querySelector<HTMLUListElement>('#resultats')!;
let reussis = 0;
let total = 0;

function verifier(nom: string, obtenu: unknown, attendu: unknown): void {
  total++;
  const ok = JSON.stringify(obtenu) === JSON.stringify(attendu);
  if (ok) reussis++;
  else console.error(nom + ' : attendu ' + JSON.stringify(attendu) + ', obtenu ' + JSON.stringify(obtenu));
  const li = document.createElement('li');
  li.className = ok ? 'ok' : 'ko';
  li.textContent = (ok ? '✓ ' : '✗ ') + nom;
  if (!ok) {
    const detail = document.createElement('code');
    detail.textContent = ' — attendu ' + JSON.stringify(attendu) + ', obtenu ' + JSON.stringify(obtenu);
    li.append(detail);
  }
  resultats.append(li);
}

const produits = Array.from({ length: 23 }, (_, i) => i + 1); // produits n°1 à 23

verifier('page 1 : les 10 premiers', paginer(produits, 1, 10).elements, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
verifier('23 produits, 10 par page → 3 pages', paginer(produits, 1, 10).totalPages, 3);
verifier('dernière page incomplète', paginer(produits, 3, 10).elements, [21, 22, 23]);
verifier('page trop grande → dernière page', paginer(produits, 4, 10).page, 3);
verifier('page 0 → page 1', paginer(produits, 0, 10).page, 1);
verifier('division exacte : 20 produits, 10 par page', paginer(produits.slice(0, 20), 1, 10).totalPages, 2);
verifier('liste vide → une page vide', paginer([], 1, 10), { elements: [], page: 1, totalPages: 1 });

document.querySelector('#bilan')!.textContent = reussis + ' / ' + total + ' tests réussis';`,
};

/** Autocomplétion par préfixe */
export const playground2: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Ville de livraison</h1>
  <label for="ville">Commencez à taper une ville</label>
  <input id="ville" type="text" autocomplete="off" placeholder="ex. sai, evr, LY…">
  <p id="info" class="info" aria-live="polite"></p>
  <ul id="suggestions" class="suggestions"></ul>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 30rem;
  margin: 0 auto;
  padding: 1.5rem;
  color: #1f2937;
}
h1 { font-size: 1.15rem; }
label { display: block; margin-bottom: 0.3rem; }
input { width: 100%; padding: 0.5rem; font-size: 1rem; box-sizing: border-box; }
.info { color: #64748b; font-size: 0.85rem; min-height: 1.2em; }
.suggestions { list-style: none; padding: 0; margin: 0; border: 1px solid #e2e8f0; border-radius: 6px; }
.suggestions:empty { display: none; }
.suggestions li { padding: 0.4rem 0.6rem; border-bottom: 1px solid #f1f5f9; }
.suggestions mark { background: #fef08a; }`,
  '/script.ts': `const villes: string[] = [
  'Paris', 'Marseille', 'Lyon', 'Toulouse', 'Nice', 'Nantes', 'Montpellier',
  'Strasbourg', 'Bordeaux', 'Lille', 'Rennes', 'Reims', 'Saint-Étienne',
  'Le Havre', 'Toulon', 'Grenoble', 'Dijon', 'Angers', 'Nîmes', 'Villeurbanne',
  'Saint-Denis', 'Le Mans', 'Aix-en-Provence', 'Clermont-Ferrand', 'Brest',
  'Limoges', 'Tours', 'Amiens', 'Perpignan', 'Metz', 'Besançon', 'Orléans',
  'Saint-Malo', 'Évry-Courcouronnes', 'Évreux', 'Épinal', 'Saint-Nazaire',
];

const MAX_SUGGESTIONS = 6;

// « Saint-Étienne » et « saint-etienne » doivent se ressembler
function normaliser(texte: string): string {
  return texte.normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toLowerCase().trim();
}

function suggerer(saisie: string, liste: string[]): string[] {
  const prefixe = normaliser(saisie);
  if (prefixe === '') return []; // cas limite : rien tapé
  return liste
    .filter((v) => normaliser(v).startsWith(prefixe))
    .toSorted((a, b) => a.localeCompare(b, 'fr'))
    .slice(0, MAX_SUGGESTIONS);
}

const champ = document.querySelector<HTMLInputElement>('#ville')!;
const zone = document.querySelector<HTMLUListElement>('#suggestions')!;
const info = document.querySelector<HTMLParagraphElement>('#info')!;

function render(): void {
  const saisie = champ.value;
  const resultats = suggerer(saisie, villes);
  const longueur = normaliser(saisie).length;
  zone.innerHTML = '';
  for (const v of resultats) {
    const li = document.createElement('li');
    // Le préfixe tapé est surligné. On suppose ici que normaliser() garde la même longueur :
    // vrai pour les accents de cette liste (é → e), pas pour toutes les langues.
    const mark = document.createElement('mark');
    mark.textContent = v.slice(0, longueur);
    li.append(mark, v.slice(longueur));
    zone.append(li);
  }
  info.textContent = saisie.trim() === '' ? '' : resultats.length + ' suggestion(s)';
}

champ.addEventListener('input', render);`,
};

/** Quiz : console.assert */
export const quiz1 = `console.assert(2 + 2 === 4, 'addition');
console.assert(0.1 + 0.2 === 0.3, 'flottants');
console.assert([1, 2] === [1, 2], 'tableaux');
console.log('fin des tests');`;

/** Quiz : pagination */
export const quiz2 = `const produits = Array.from({ length: 23 }, (_, i) => 'Produit ' + (i + 1));
const parPage = 10;
const totalPages = Math.ceil(produits.length / parPage);
const page3 = produits.slice((3 - 1) * parPage, 3 * parPage);
console.log(totalPages, page3.length, page3[0]);`;

/** Quiz : normalisation */
export const quiz3 = `const normaliser = (s: string): string =>
  s.normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toLowerCase();

console.log(normaliser('Hélène') === normaliser('HELENE'));
console.log('Hélène'.toLowerCase() === 'helene');`;
