// Code des exemples interactifs de la page `03-front-moderne/04-structures-et-complexite/03-memoisation-et-cache.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

const styleBase = `body {
  font-family: system-ui, sans-serif;
  max-width: 44rem;
  margin: 0 auto;
  padding: 1rem;
  color: #1f2937;
}
h1 { font-size: 1.3rem; margin: 0 0 0.75rem; }
button { font: inherit; padding: 0.4rem 0.8rem; cursor: pointer; }
.note { font-size: 0.85rem; color: #475569; }`;

/** Fibonacci naïf contre mémoïsé */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Fibonacci : compter les appels</h1>
  <label>n = <output id="valeur-n">20</output>
    <input id="n" type="range" min="1" max="32" value="20">
  </label>
  <div class="cartes">
    <article>
      <h2>Naïf</h2>
      <p>Résultat : <strong id="res-naif"></strong></p>
      <p>Appels : <strong id="appels-naif"></strong></p>
      <p>Durée : <span id="duree-naif"></span></p>
    </article>
    <article>
      <h2>Mémoïsé</h2>
      <p>Résultat : <strong id="res-memo"></strong></p>
      <p>Appels : <strong id="appels-memo"></strong></p>
      <p>Durée : <span id="duree-memo"></span></p>
    </article>
  </div>
  <p class="note">Faites glisser n de 20 à 32 : le nombre d'appels naïfs est multiplié
  par environ 1,6 à chaque cran.</p>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `${styleBase}
label { display: flex; gap: 0.75rem; align-items: center; }
input[type="range"] { flex: 1; }
.cartes { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-top: 1rem; }
article { border: 1px solid #cbd5e1; border-radius: 6px; padding: 0.5rem 1rem; }
article h2 { font-size: 1rem; margin: 0.25rem 0; }
article p { margin: 0.3rem 0; font-variant-numeric: tabular-nums; }`,
  '/script.ts': `let appelsNaif = 0;

// Version naïve : recalcule les mêmes valeurs des milliers de fois.
function fibNaif(n: number): number {
  appelsNaif++;
  if (n <= 1) return n;
  return fibNaif(n - 1) + fibNaif(n - 2);
}

let appelsMemo = 0;
const memo = new Map<number, number>();

// Version mémoïsée : chaque valeur n'est calculée qu'une fois.
function fibMemo(n: number): number {
  appelsMemo++;
  const dejaCalcule = memo.get(n);
  if (dejaCalcule !== undefined) return dejaCalcule;
  const resultat = n <= 1 ? n : fibMemo(n - 1) + fibMemo(n - 2);
  memo.set(n, resultat);
  return resultat;
}

const curseur = document.querySelector<HTMLInputElement>('#n')!;

function ecrire(id: string, texte: string): void {
  document.querySelector<HTMLElement>(id)!.textContent = texte;
}

function calculer(): void {
  const n = Number(curseur.value);
  ecrire('#valeur-n', String(n));

  appelsNaif = 0;
  let debut = performance.now();
  const resNaif = fibNaif(n);
  ecrire('#duree-naif', (performance.now() - debut).toFixed(2) + ' ms');
  ecrire('#res-naif', String(resNaif));
  ecrire('#appels-naif', appelsNaif.toLocaleString('fr-FR'));

  appelsMemo = 0;
  memo.clear(); // pour comparer à armes égales, on repart d'un cache vide
  debut = performance.now();
  const resMemo = fibMemo(n);
  ecrire('#duree-memo', (performance.now() - debut).toFixed(2) + ' ms');
  ecrire('#res-memo', String(resMemo));
  ecrire('#appels-memo', appelsMemo.toLocaleString('fr-FR'));
}

curseur.addEventListener('input', calculer);
calculer();`,
};

/** Cache avec expiration pour des requêtes (API simulée) */
export const playground2: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Fiches produits</h1>
  <p class="note">L'API est simulée : chaque requête met 800 ms. Le cache garde
  une réponse 5 secondes.</p>
  <div class="actions">
    <button type="button" data-id="1">Clavier</button>
    <button type="button" data-id="2">Souris</button>
    <button type="button" data-id="3">Écran</button>
    <button type="button" id="vider">Vider le cache</button>
  </div>
  <div id="fiche" aria-live="polite">Choisissez un produit.</div>
  <p>Requêtes réseau : <strong id="compteur">0</strong></p>
  <ol id="journal"></ol>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `${styleBase}
.actions { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 1rem; }
#fiche { border: 1px solid #cbd5e1; border-radius: 6px; padding: 0.75rem 1rem; min-height: 2.5rem; }
#journal { font-family: ui-monospace, monospace; font-size: 0.8rem; padding-left: 1.25rem; }
.reseau { color: #b45309; }
.cache { color: #15803d; }`,
  '/script.ts': `interface Produit {
  id: string;
  nom: string;
  prix: number;
}

// ---- Une fausse API, pour ne dépendre d'aucun serveur ----
const BASE: Record<string, Produit> = {
  '1': { id: '1', nom: 'Clavier', prix: 49 },
  '2': { id: '2', nom: 'Souris', prix: 29 },
  '3': { id: '3', nom: 'Écran', prix: 199 },
};
let requetesReseau = 0;

function fausseApi(url: string): Promise<Produit> {
  requetesReseau++;
  const id = url.split('/').pop() ?? '';
  return new Promise((resolve) => setTimeout(() => resolve(BASE[id]), 800));
}

// ---- Le cache : une Map d'URL vers { promesse, date d'expiration } ----
interface EntreeCache {
  promesse: Promise<Produit>;
  expireLe: number;
}
const DUREE_MS = 5000;
const cache = new Map<string, EntreeCache>();

function chargerAvecCache(url: string): { promesse: Promise<Produit>; source: 'cache' | 'réseau' } {
  const entree = cache.get(url);
  if (entree !== undefined && entree.expireLe > Date.now()) {
    return { promesse: entree.promesse, source: 'cache' };
  }
  // On stocke la PROMESSE : deux clics rapides ne lancent qu'une requête.
  const promesse = fausseApi(url);
  cache.set(url, { promesse, expireLe: Date.now() + DUREE_MS });
  promesse.catch(() => cache.delete(url)); // une erreur ne reste pas en cache
  return { promesse, source: 'réseau' };
}

// ---- L'interface ----
const fiche = document.querySelector<HTMLDivElement>('#fiche')!;
const journal = document.querySelector<HTMLOListElement>('#journal')!;
const compteur = document.querySelector<HTMLElement>('#compteur')!;

function noter(texte: string, classe: string): void {
  const li = document.createElement('li');
  li.className = classe;
  li.textContent = new Date().toLocaleTimeString('fr-FR') + ' ' + texte;
  journal.prepend(li);
}

document.querySelectorAll<HTMLButtonElement>('[data-id]').forEach((bouton) => {
  bouton.addEventListener('click', async () => {
    const url = '/api/produits/' + bouton.dataset.id;
    const debut = performance.now();
    fiche.textContent = 'Chargement…';
    const { promesse, source } = chargerAvecCache(url);
    compteur.textContent = String(requetesReseau);
    const produit = await promesse;
    const duree = Math.round(performance.now() - debut);
    fiche.textContent = \`\${produit.nom} : \${produit.prix} €\`;
    noter(\`\${url} depuis le \${source} (\${duree} ms)\`, source === 'cache' ? 'cache' : 'reseau');
  });
});

document.querySelector('#vider')!.addEventListener('click', () => {
  cache.clear();
  noter('cache vidé', '');
});`,
};

/** Quiz : compter les appels de Fibonacci */
export const quiz1 = `let appelsNaif = 0;
function fibNaif(n: number): number {
  appelsNaif++;
  if (n <= 1) return n;
  return fibNaif(n - 1) + fibNaif(n - 2);
}

const memo = new Map<number, number>();
let appelsMemo = 0;
function fibMemo(n: number): number {
  appelsMemo++;
  const dejaCalcule = memo.get(n);
  if (dejaCalcule !== undefined) return dejaCalcule;
  const resultat = n <= 1 ? n : fibMemo(n - 1) + fibMemo(n - 2);
  memo.set(n, resultat);
  return resultat;
}

fibNaif(5);
fibMemo(5);
console.log(appelsNaif, appelsMemo);`;

/** Quiz : cache LRU de capacité 2 */
export const quiz2 = `const cache = new CacheLRU<string, string>(2); // voir la classe ci-dessus

cache.set('a', 'Accueil');
cache.set('b', 'Boutique');
cache.get('a');
cache.set('c', 'Contact');

console.log(cache.cles().join(', '));`;

/** Quiz : six frappes et un debounce */
export const quiz3 = `function debounce(fn: () => void, delai: number): () => void {
  let minuteur: ReturnType<typeof setTimeout> | undefined;
  return () => {
    clearTimeout(minuteur);
    minuteur = setTimeout(fn, delai);
  };
}

let recherches = 0;
const rechercher = debounce(() => recherches++, 300);

// L'utilisateur tape 6 lettres, une toutes les 100 ms.
for (let i = 0; i < 6; i++) setTimeout(rechercher, i * 100);

setTimeout(() => console.log(recherches), 2000);`;

/** Banc d'essai : un test par exigence, à faire passer au cache généré */
export const playground3: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Banc d'essai d'un cache</h1>
  <p class="note">Le cache fourni est volontairement naïf : vos tests doivent d'abord
  échouer sur lui. Remplacez ensuite <code>creerCache</code> par le code généré.</p>
  <button type="button" id="lancer">Relancer les tests</button>
  <ol id="resultats" aria-live="polite"></ol>
  <p id="bilan"></p>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `${styleBase}
#resultats { padding-left: 1.25rem; }
#resultats li { margin: 0.35rem 0; }
.passe { color: #15803d; }
.echoue { color: #b91c1c; }
.a-ecrire { color: #475569; }`,
  '/script.ts': `// ---- 1. Le contrat, tiré de votre spécification ----
interface OptionsCache<T> {
  charger: (url: string) => Promise<T>; // la vraie requête (ici simulée)
  dureeMs: number;                       // durée de vie d'une entrée (TTL)
  tailleMax: number;                     // nombre maximal d'entrées
  maintenant: () => number;              // horloge injectée : les tests n'attendent pas
}

interface Cache<T> {
  obtenir(url: string): Promise<T>;
  invalider(prefixe: string): void;      // supprime les entrées dont l'URL commence par prefixe
  taille(): number;
}

// ---- 2. Le code testé : remplacez-le par celui de l'IA ----
function creerCache<T>(options: OptionsCache<T>): Cache<T> {
  const donnees = new Map<string, T>();
  return {
    async obtenir(url: string): Promise<T> {
      const dejaLa = donnees.get(url);
      if (dejaLa !== undefined) return dejaLa;
      const valeur = await options.charger(url);
      donnees.set(url, valeur);
      return valeur;
    },
    invalider(_prefixe: string): void {},
    taille: () => donnees.size,
  };
}

// ---- 3. Le banc : une API simulée qui compte ses requêtes ----
function preparer() {
  let requetes = 0;
  let enPanne = false;
  let horloge = 0;
  const cache = creerCache<string>({
    charger: (url) => {
      requetes++;
      if (enPanne) return Promise.reject(new Error('réseau coupé'));
      return new Promise((ok) => setTimeout(() => ok('réponse de ' + url), 10));
    },
    dureeMs: 1000,
    tailleMax: 3,
    maintenant: () => horloge,
  });
  return {
    cache,
    requetes: () => requetes,
    panne: (oui: boolean) => { enPanne = oui; },
    avancer: (ms: number) => { horloge += ms; },
  };
}

// ---- 4. Vos tests : un par exigence. true = passe, false = échoue, null = à écrire ----
const tests: Array<[string, () => Promise<boolean | null>]> = [
  ['Déduplication : deux appels simultanés, une seule requête', async () => {
    const banc = preparer();
    await Promise.all([banc.cache.obtenir('/api/a'), banc.cache.obtenir('/api/a')]);
    return banc.requetes() === 1;
  }],
  ['TTL : passé dureeMs, la même URL relance une requête', async () => {
    // Indice : obtenir, banc.avancer(1001), obtenir, puis compter les requêtes.
    return null;
  }],
  ['Taille : jamais plus de tailleMax entrées', async () => {
    return null;
  }],
  ['Erreur : une requête échouée n\\'est pas gardée en cache', async () => {
    // Indice : banc.panne(true), un appel qui échoue (try/catch), banc.panne(false), puis un nouvel appel.
    return null;
  }],
  ['Invalidation : invalider("/api/panier") force une nouvelle requête', async () => {
    return null;
  }],
];

// ---- 5. Affichage ----
const liste = document.querySelector<HTMLOListElement>('#resultats')!;
const bilan = document.querySelector<HTMLParagraphElement>('#bilan')!;

async function lancer(): Promise<void> {
  liste.replaceChildren();
  let passes = 0;
  for (const [nom, test] of tests) {
    let resultat: boolean | null;
    try {
      resultat = await test();
    } catch {
      resultat = false; // une exception non attendue fait échouer le test
    }
    if (resultat === true) passes++;
    const li = document.createElement('li');
    li.className = resultat === null ? 'a-ecrire' : resultat ? 'passe' : 'echoue';
    li.textContent = (resultat === null ? '✍️ à écrire : ' : resultat ? '✅ passe : ' : '❌ échoue : ') + nom;
    liste.append(li);
  }
  bilan.textContent = passes + ' test(s) sur ' + tests.length + ' passent.';
}

document.querySelector('#lancer')!.addEventListener('click', lancer);
lancer();`,
};
