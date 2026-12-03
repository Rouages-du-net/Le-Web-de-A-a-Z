// Code des exemples interactifs de la page `02-integration-maitrisee/03-js-evenementiel/05-stocker-et-attendre.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quiz : une date passée par JSON revient en chaîne. */
export const quizDate = `const brouillon = { titre: 'Sortie au lac', date: new Date('2027-06-12') };
sessionStorage.setItem('brouillon', JSON.stringify(brouillon));

const relu = JSON.parse(sessionStorage.getItem('brouillon') ?? '{}');
console.log(relu.date.getFullYear());`;

/** Quiz : ordre d'exécution (pile, microtâches, tâches). */
export const quizBoucle = `console.log('1');
setTimeout(() => console.log('2'), 0);
Promise.resolve().then(() => console.log('3'));
console.log('4');`;

/** Playground : un panier persistant, un brouillon de session, et un stockage qui peut être refusé. */
export const playgroundStockage: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Le panier du marché</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Le marché des producteurs</h1>
  <p id="mode" class="mode" role="status"></p>

  <h2>Produits</h2>
  <ul id="produits" class="produits"></ul>

  <h2>Votre panier <span class="discret">(localStorage)</span></h2>
  <ul id="panier"></ul>
  <p id="vide" class="discret">Le panier est vide.</p>
  <div class="actions">
    <button type="button" id="vider">Vider le panier</button>
    <button type="button" id="corrompre">Simuler une donnée corrompue</button>
  </div>

  <h2>Message pour le producteur <span class="discret">(sessionStorage)</span></h2>
  <label for="message">Brouillon, gardé tant que l'onglet reste ouvert</label>
  <textarea id="message" rows="3"></textarea>

  <h2>Ce qui est réellement stocké</h2>
  <pre id="brut"></pre>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 40rem;
  margin: 0 auto;
  padding: 1.25rem;
  color: #1f2937;
  background: #ffffff;
}
h1 { font-size: 1.4rem; margin: 0 0 0.5rem; }
h2 { font-size: 1.1rem; margin: 1.25rem 0 0.5rem; }
.discret { color: #4b5563; font-weight: normal; font-size: 0.9rem; }
.mode { padding: 0.5rem 0.75rem; border-radius: 6px; background: #f3f4f6; }
.mode.repli { background: #fef3c7; color: #78350f; }
ul { padding-left: 1.25rem; }
.produits { list-style: none; padding: 0; display: grid; gap: 0.4rem; }
.produits li, #panier li { display: flex; gap: 0.75rem; align-items: center; justify-content: space-between; }
button {
  padding: 0.35rem 0.8rem;
  border: none;
  border-radius: 6px;
  background: #166534;
  color: #ffffff;
  font: inherit;
  cursor: pointer;
}
button:focus-visible, textarea:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
#corrompre { background: #b91c1c; }
.actions { display: flex; gap: 0.5rem; flex-wrap: wrap; }
label { display: block; margin-bottom: 0.25rem; }
textarea { width: 100%; box-sizing: border-box; font: inherit; padding: 0.4rem; border: 1px solid #6b7280; border-radius: 6px; }
pre {
  margin: 0;
  padding: 0.75rem;
  background: #f3f4f6;
  border-radius: 6px;
  font-size: 0.85rem;
  white-space: pre-wrap;
  word-break: break-all;
}`,
  '/script.ts': `// ===== 1. Un stockage qui peut être refusé =====
// Navigation privée, réglages du navigateur, cadre isolé (comme cet aperçu) :
// le simple accès à localStorage peut lever une exception.
interface Stockage {
  getItem(cle: string): string | null;
  setItem(cle: string, valeur: string): void;
  removeItem(cle: string): void;
}

function stockageNavigateur(type: 'localStorage' | 'sessionStorage'): Stockage | null {
  try {
    const stockage = window[type]; // peut lever une SecurityError
    stockage.setItem('__test__', '1');
    stockage.removeItem('__test__');
    return stockage;
  } catch {
    return null;
  }
}

// Remplaçant en mémoire : même interface, mais tout est perdu au rechargement
function stockageEnMemoire(): Stockage {
  const donnees = new Map<string, string>();
  return {
    getItem: (cle) => donnees.get(cle) ?? null,
    setItem: (cle, valeur) => { donnees.set(cle, valeur); },
    removeItem: (cle) => { donnees.delete(cle); },
  };
}

const local = stockageNavigateur('localStorage');
const session = stockageNavigateur('sessionStorage');
const persistant: Stockage = local ?? stockageEnMemoire();
const temporaire: Stockage = session ?? stockageEnMemoire();

const mode = document.querySelector<HTMLParagraphElement>('#mode')!;
if (local) {
  mode.textContent = 'localStorage disponible : rechargez la page, le panier reste.';
} else {
  mode.textContent = "Ce cadre isolé refuse localStorage (SecurityError) : le panier vit en mémoire et disparaîtra au rechargement. Copiez ces fichiers dans un projet Vite pour voir la vraie persistance.";
  mode.classList.add('repli');
}

// ===== 2. Des données typées, validées à la relecture =====
interface LignePanier {
  produit: string;
  quantite: number;
}

const CLE_PANIER = 'marche.panier';
const CLE_MESSAGE = 'marche.message';
const PRODUITS = ['Pommes (1 kg)', 'Miel de châtaignier', 'Fromage de chèvre', 'Pain au levain'];

function estLignePanier(x: unknown): x is LignePanier {
  return (
    typeof x === 'object' && x !== null &&
    'produit' in x && typeof x.produit === 'string' &&
    'quantite' in x && typeof x.quantite === 'number' && x.quantite > 0
  );
}

function lirePanier(): LignePanier[] {
  const brut = persistant.getItem(CLE_PANIER);
  if (brut === null) return []; // première visite
  try {
    const donnees: unknown = JSON.parse(brut); // peut lever une SyntaxError
    return Array.isArray(donnees) ? donnees.filter(estLignePanier) : [];
  } catch {
    persistant.removeItem(CLE_PANIER); // donnée illisible : on repart de zéro
    return [];
  }
}

function enregistrerPanier(panier: LignePanier[]): void {
  try {
    persistant.setItem(CLE_PANIER, JSON.stringify(panier));
  } catch (erreur) {
    // QuotaExceededError : l'espace de l'origine est plein
    mode.textContent = "Impossible d'enregistrer le panier : " + (erreur instanceof Error ? erreur.name : 'erreur');
  }
}

// ===== 3. event → state → render =====
let panier: LignePanier[] = lirePanier();

const listeProduits = document.querySelector<HTMLUListElement>('#produits')!;
const listePanier = document.querySelector<HTMLUListElement>('#panier')!;
const vide = document.querySelector<HTMLParagraphElement>('#vide')!;
const brut = document.querySelector<HTMLPreElement>('#brut')!;
const message = document.querySelector<HTMLTextAreaElement>('#message')!;

function ajouter(produit: string): void {
  const ligne = panier.find((l) => l.produit === produit);
  panier = ligne
    ? panier.map((l) => (l === ligne ? { ...l, quantite: l.quantite + 1 } : l))
    : [...panier, { produit, quantite: 1 }];
  enregistrerPanier(panier);
  rendre();
}

function retirer(produit: string): void {
  panier = panier.filter((l) => l.produit !== produit);
  enregistrerPanier(panier);
  rendre();
}

function rendre(): void {
  listePanier.replaceChildren(
    ...panier.map((l) => {
      const li = document.createElement('li');
      const texte = document.createElement('span');
      texte.textContent = l.quantite + ' × ' + l.produit;
      const bouton = document.createElement('button');
      bouton.type = 'button';
      bouton.textContent = 'Retirer';
      bouton.setAttribute('aria-label', 'Retirer ' + l.produit);
      bouton.addEventListener('click', () => retirer(l.produit));
      li.append(texte, bouton);
      return li;
    }),
  );
  vide.hidden = panier.length > 0;
  brut.textContent =
    CLE_PANIER + ' → ' + (persistant.getItem(CLE_PANIER) ?? 'null') + '\\n' +
    CLE_MESSAGE + ' → ' + (temporaire.getItem(CLE_MESSAGE) ?? 'null');
}

listeProduits.replaceChildren(
  ...PRODUITS.map((produit) => {
    const li = document.createElement('li');
    const nom = document.createElement('span');
    nom.textContent = produit;
    const bouton = document.createElement('button');
    bouton.type = 'button';
    bouton.textContent = 'Ajouter';
    bouton.setAttribute('aria-label', 'Ajouter ' + produit);
    bouton.addEventListener('click', () => ajouter(produit));
    li.append(nom, bouton);
    return li;
  }),
);

document.querySelector('#vider')!.addEventListener('click', () => {
  panier = [];
  persistant.removeItem(CLE_PANIER);
  rendre();
});

document.querySelector('#corrompre')!.addEventListener('click', () => {
  persistant.setItem(CLE_PANIER, '[{"produit": "Miel", "quantite"'); // JSON tronqué
  panier = lirePanier(); // la lecture ne plante pas : le panier repart vide
  rendre();
});

// Le brouillon : sessionStorage, écrit à chaque frappe, relu au chargement
message.value = temporaire.getItem(CLE_MESSAGE) ?? '';
message.addEventListener('input', () => {
  temporaire.setItem(CLE_MESSAGE, message.value);
  rendre();
});

rendre();`,
};

/** Playground : trois services simulés, attendus de quatre façons. */
export const playgroundPromesses: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Tableau de bord du marché</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Tableau de bord du marché</h1>
  <p class="discret">Trois services simulés : météo (0,9 s), bus (0,4 s), producteurs présents (1,5 s).</p>
  <p>
    <input type="checkbox" id="panne">
    <label for="panne">La météo tombe en panne</label>
  </p>
  <div class="actions" id="actions">
    <button type="button" data-mode="sequence">L'un après l'autre</button>
    <button type="button" data-mode="all">Promise.all</button>
    <button type="button" data-mode="allSettled">Promise.allSettled</button>
    <button type="button" data-mode="race">Délai maximum (1 s)</button>
  </div>
  <h2>Journal</h2>
  <ol id="journal" aria-live="polite"></ol>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 40rem;
  margin: 0 auto;
  padding: 1.25rem;
  color: #1f2937;
  background: #ffffff;
}
h1 { font-size: 1.4rem; margin: 0 0 0.5rem; }
h2 { font-size: 1.1rem; margin: 1.25rem 0 0.5rem; }
.discret { color: #4b5563; }
.actions { display: flex; gap: 0.5rem; flex-wrap: wrap; }
button {
  padding: 0.45rem 0.9rem;
  border: none;
  border-radius: 6px;
  background: #1d4ed8;
  color: #ffffff;
  font: inherit;
  cursor: pointer;
}
button:focus-visible, input:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
#journal { font-family: ui-monospace, monospace; font-size: 0.9rem; padding-left: 1.5rem; }
.ok { color: #166534; }
.ko { color: #b91c1c; }`,
  '/script.ts': `interface Service {
  nom: string;
  delai: number; // en millisecondes
  reponse: string;
}

const SERVICES: Service[] = [
  { nom: 'Météo', delai: 900, reponse: '18 °C, éclaircies' },
  { nom: 'Bus', delai: 400, reponse: 'ligne 4 dans 6 min' },
  { nom: 'Producteurs', delai: 1500, reponse: '32 stands ouverts' },
];

const journal = document.querySelector<HTMLOListElement>('#journal')!;
const panne = document.querySelector<HTMLInputElement>('#panne')!;
const boutons = document.querySelectorAll<HTMLButtonElement>('#actions button');
let debut = 0;

function noter(texte: string, classe = ''): void {
  const li = document.createElement('li');
  li.textContent = String(Math.round(performance.now() - debut)).padStart(5) + ' ms  ' + texte;
  if (classe) li.className = classe;
  journal.append(li);
}

// Fabrique une promesse : tenue (resolve) ou rompue (reject) après un délai
function interroger(service: Service): Promise<string> {
  const enPanne = service.nom === 'Météo' && panne.checked;
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (enPanne) reject(new Error(service.nom + ' : service indisponible'));
      else resolve(service.nom + ' : ' + service.reponse);
    }, service.delai);
  });
}

// Une promesse rompue au bout de ms millisecondes
function expiration(ms: number): Promise<never> {
  return new Promise((_, reject) => {
    setTimeout(() => reject(new Error('délai de ' + ms + ' ms dépassé')), ms);
  });
}

function avecDelaiMax<T>(promesse: Promise<T>, ms: number): Promise<T> {
  return Promise.race([promesse, expiration(ms)]);
}

async function enSequence(): Promise<void> {
  for (const service of SERVICES) {
    try {
      noter(await interroger(service), 'ok'); // attend chaque réponse avant la suivante
    } catch (erreur) {
      noter(erreur instanceof Error ? erreur.message : String(erreur), 'ko');
    }
  }
}

async function tousOuRien(): Promise<void> {
  try {
    const reponses = await Promise.all(SERVICES.map(interroger));
    for (const r of reponses) noter(r, 'ok');
  } catch (erreur) {
    noter('Promise.all rompue : ' + (erreur instanceof Error ? erreur.message : String(erreur)), 'ko');
  }
}

async function chacunSonSort(): Promise<void> {
  const resultats = await Promise.allSettled(SERVICES.map(interroger));
  for (const r of resultats) {
    if (r.status === 'fulfilled') noter(r.value, 'ok');
    else noter(r.reason instanceof Error ? r.reason.message : String(r.reason), 'ko');
  }
}

async function course(): Promise<void> {
  await Promise.allSettled(
    SERVICES.map(async (service) => {
      try {
        noter(await avecDelaiMax(interroger(service), 1000), 'ok');
      } catch (erreur) {
        noter(service.nom + ' : ' + (erreur instanceof Error ? erreur.message : String(erreur)), 'ko');
      }
    }),
  );
}

const MODES: Record<string, () => Promise<void>> = {
  sequence: enSequence,
  all: tousOuRien,
  allSettled: chacunSonSort,
  race: course,
};

let enCours = false;

for (const bouton of boutons) {
  bouton.addEventListener('click', async () => {
    if (enCours) return; // un essai à la fois (on garde le bouton actif pour ne pas perdre le focus)
    enCours = true;
    journal.replaceChildren();
    journal.setAttribute('aria-busy', 'true');
    debut = performance.now();
    noter('début : ' + bouton.textContent);
    try {
      await MODES[bouton.dataset.mode ?? 'sequence']();
    } finally {
      // finally s'exécute que la promesse soit tenue ou rompue
      noter('fin');
      journal.setAttribute('aria-busy', 'false');
      enCours = false;
    }
  });
}`,
};
