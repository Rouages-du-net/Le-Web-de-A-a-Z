// Code des exemples interactifs de la page `02-integration-maitrisee/02-typescript/04-typescript-dans-le-navigateur.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Formulaire d'avis : SubmitEvent, FormData, délégation et instanceof */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Avis sur le clavier mécanique</h1>
  <form id="form-avis">
    <label>Pseudo <input name="pseudo" required></label>
    <label>Note
      <select name="note">
        <option value="5">5 — Excellent</option>
        <option value="4">4 — Bien</option>
        <option value="3">3 — Correct</option>
        <option value="2">2 — Décevant</option>
        <option value="1">1 — À éviter</option>
      </select>
    </label>
    <label>Commentaire <textarea name="commentaire" rows="3"></textarea></label>
    <button type="submit">Publier</button>
  </form>
  <p id="erreur" role="alert"></p>
  <ul id="avis"></ul>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 34rem;
  margin: 0 auto;
  padding: 1.5rem;
  color: #1f2937;
}
form { display: grid; gap: 0.75rem; }
label { display: grid; gap: 0.25rem; font-weight: 600; }
input, select, textarea { font: inherit; padding: 0.4rem; }
button {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 6px;
  background: #2563eb;
  color: white;
  cursor: pointer;
}
#erreur { color: #b91c1c; min-height: 1.2em; }
#avis { list-style: none; padding: 0; display: grid; gap: 0.5rem; }
#avis li {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 0.75rem;
}
#avis li button { background: #e2e8f0; color: #1f2937; margin-top: 0.5rem; }`,
  '/script.ts': `interface Avis {
  readonly id: number;
  pseudo: string;
  note: number;
  commentaire: string;
}

let avis: Avis[] = [];
let prochainId = 1;

const form = document.querySelector<HTMLFormElement>('#form-avis');
const liste = document.querySelector<HTMLUListElement>('#avis');
const erreur = document.querySelector<HTMLParagraphElement>('#erreur');

// FormData.get renvoie string | File | null : on ne garde que les chaînes.
function texte(donnees: FormData, nom: string): string {
  const valeur = donnees.get(nom);
  return typeof valeur === 'string' ? valeur.trim() : '';
}

function afficher(): void {
  if (!liste) return;
  liste.innerHTML = '';
  for (const a of avis) {
    // Texte saisi par l'utilisateur : textContent, jamais innerHTML.
    const titre = document.createElement('strong');
    titre.textContent = '★'.repeat(a.note) + ' ' + a.pseudo;
    const texteAvis = document.createElement('p');
    texteAvis.textContent = a.commentaire || '(sans commentaire)';
    const bouton = document.createElement('button');
    bouton.type = 'button';
    bouton.dataset.id = String(a.id);
    bouton.textContent = 'Supprimer';
    const li = document.createElement('li');
    li.append(titre, texteAvis, bouton);
    liste.append(li);
  }
}

if (form && liste && erreur) {
  // event est déduit comme SubmitEvent : aucune annotation nécessaire.
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const donnees = new FormData(form);
    const pseudo = texte(donnees, 'pseudo');
    const note = Number(texte(donnees, 'note'));

    if (pseudo === '' || !Number.isInteger(note) || note < 1 || note > 5) {
      erreur.textContent = 'Pseudo obligatoire et note entre 1 et 5.';
      return;
    }
    erreur.textContent = '';
    avis = [...avis, { id: prochainId++, pseudo, note, commentaire: texte(donnees, 'commentaire') }];
    form.reset();
    afficher();
  });

  // Délégation : un seul écouteur sur la liste.
  liste.addEventListener('click', (event) => {
    // event.target : l'élément réellement cliqué (EventTarget | null).
    // event.currentTarget : l'élément qui porte l'écouteur (ici, la liste).
    const cible = event.target;
    if (!(cible instanceof HTMLButtonElement)) return;
    const id = Number(cible.dataset.id);
    avis = avis.filter((a) => a.id !== id);
    afficher();
  });
}
`,
};

/** Mini-projet : liste filtrable de produits typée de bout en bout */
export const playground2: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Boutique</h1>
  <div class="filtres">
    <label>Rechercher <input type="search" id="recherche" placeholder="clavier…"></label>
    <label>Catégorie
      <select id="categorie">
        <option value="toutes">Toutes</option>
        <option value="peripherique">Périphériques</option>
        <option value="audio">Audio</option>
        <option value="ecran">Écrans</option>
      </select>
    </label>
    <label class="case"><input type="checkbox" id="en-stock"> En stock uniquement</label>
  </div>
  <p id="statut" aria-live="polite"></p>
  <ul id="produits"></ul>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 40rem;
  margin: 0 auto;
  padding: 1.5rem;
  background: #f8fafc;
  color: #1f2937;
}
.filtres { display: flex; flex-wrap: wrap; gap: 1rem; align-items: end; }
.filtres label { display: grid; gap: 0.25rem; font-size: 0.9rem; }
.filtres .case { display: flex; align-items: center; gap: 0.4rem; }
input, select { font: inherit; padding: 0.35rem; }
#statut { font-size: 0.9rem; color: #475569; }
#produits {
  list-style: none;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(10rem, 1fr));
  gap: 0.75rem;
}
#produits li {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 0.75rem;
}
#produits h2 { font-size: 1rem; margin: 0 0 0.25rem; }
#produits p { margin: 0; font-size: 0.9rem; }
.rupture { opacity: 0.5; }`,
  '/script.ts': `// ── 1. Les types ────────────────────────────────────────────
const CATEGORIES = ['peripherique', 'audio', 'ecran'] as const;
type Categorie = (typeof CATEGORIES)[number];

interface Produit {
  readonly id: number;
  nom: string;
  prix: number;
  stock: number;
  categorie: Categorie;
}

interface Filtres {
  recherche: string;
  categorie: Categorie | 'toutes';
  enStockSeulement: boolean;
}

// ── 2. Les données : du texte venu « du serveur » ───────────
// (au chapitre API et fetch, ce texte viendra d'un vrai fetch)
const REPONSE_SERVEUR = \`[
  { "id": 1, "nom": "Clavier mécanique", "prix": 49, "stock": 12, "categorie": "peripherique" },
  { "id": 2, "nom": "Casque Bluetooth", "prix": 89, "stock": 0, "categorie": "audio" },
  { "id": 3, "nom": "Souris sans fil", "prix": "29", "stock": 3, "categorie": "peripherique" },
  { "id": 4, "nom": "Écran 27 pouces", "prix": 299, "stock": 5, "categorie": "ecran" },
  { "id": 5, "nom": "Enceinte portable", "prix": 39, "stock": 8, "categorie": "audio" },
  { "id": 6, "nom": "Webcam HD", "prix": 59, "stock": 2, "categorie": "video" }
]\`;

// ── 3. La validation : unknown → Produit ────────────────────
function estCategorie(x: unknown): x is Categorie {
  return typeof x === 'string' && (CATEGORIES as readonly string[]).includes(x);
}

function estProduit(x: unknown): x is Produit {
  return (
    typeof x === 'object' && x !== null &&
    'id' in x && typeof x.id === 'number' &&
    'nom' in x && typeof x.nom === 'string' &&
    'prix' in x && typeof x.prix === 'number' &&
    'stock' in x && typeof x.stock === 'number' &&
    'categorie' in x && estCategorie(x.categorie)
  );
}

function lireCatalogue(texte: string): { produits: Produit[]; rejetes: number } {
  const brut: unknown = JSON.parse(texte); // JSON.parse renvoie any : on le range en unknown
  if (!Array.isArray(brut)) return { produits: [], rejetes: 0 };
  const produits = brut.filter(estProduit); // Produit[] grâce à la fonction de garde
  return { produits, rejetes: brut.length - produits.length };
}

const { produits, rejetes } = lireCatalogue(REPONSE_SERVEUR);
if (rejetes > 0) console.warn(rejetes + ' produit(s) invalide(s) ignoré(s)');

// ── 4. Le DOM typé ──────────────────────────────────────────
const champRecherche = document.querySelector<HTMLInputElement>('#recherche');
const choixCategorie = document.querySelector<HTMLSelectElement>('#categorie');
const caseStock = document.querySelector<HTMLInputElement>('#en-stock');
const statut = document.querySelector<HTMLParagraphElement>('#statut');
const liste = document.querySelector<HTMLUListElement>('#produits');

const filtres: Filtres = { recherche: '', categorie: 'toutes', enStockSeulement: false };

// ── 5. Filtrer et afficher ──────────────────────────────────
function correspond(p: Produit, f: Filtres): boolean {
  const texteOk = p.nom.toLowerCase().includes(f.recherche.toLowerCase());
  const categorieOk = f.categorie === 'toutes' || p.categorie === f.categorie;
  const stockOk = !f.enStockSeulement || p.stock > 0;
  return texteOk && categorieOk && stockOk;
}

function afficher(): void {
  if (!liste || !statut) return;
  const visibles = produits.filter((p) => correspond(p, filtres));
  statut.textContent = visibles.length + ' produit(s) sur ' + produits.length;
  liste.innerHTML = '';
  for (const p of visibles) {
    const li = document.createElement('li');
    if (p.stock === 0) li.classList.add('rupture');
    li.innerHTML =
      '<h2>' + p.nom + '</h2>' +
      '<p>' + p.prix.toFixed(2) + ' €</p>' +
      '<p>' + (p.stock > 0 ? p.stock + ' en stock' : 'Rupture') + '</p>';
    liste.append(li);
  }
}

// ── 6. Les événements ───────────────────────────────────────
champRecherche?.addEventListener('input', () => {
  filtres.recherche = champRecherche.value;
  afficher();
});

choixCategorie?.addEventListener('change', () => {
  const valeur = choixCategorie.value; // string : il faut vérifier
  filtres.categorie = estCategorie(valeur) ? valeur : 'toutes';
  afficher();
});

caseStock?.addEventListener('change', () => {
  filtres.enStockSeulement = caseStock.checked;
  afficher();
});

afficher();
`,
};

/** Quiz : querySelector sans paramètre de type */
export const quiz1 = `const champ = document.querySelector('#recherche');
console.log(champ.value);`;

/** Quiz : as qui ment */
export const quiz2 = `interface Produit {
  nom: string;
  prix: number;
}

const texte = '[{ "nom": "Clavier", "prix": "49" }]';
const produits = JSON.parse(texte) as Produit[];
console.log(produits[0].prix + 1);`;

/** Quiz : event.target dans un écouteur */
export const quiz3 = `const liste = document.querySelector<HTMLUListElement>('#produits');

liste?.addEventListener('click', (event) => {
  console.log(event.target.dataset.id);
});`;
