// Code des exemples interactifs de la page `02-integration-maitrisee/02-typescript/03-fonctions-et-generiques.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Catalogue : filtres en callbacks et fonctions génériques */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Catalogue</h1>
  <div class="filtres">
    <button type="button" data-filtre="tous">Tous</button>
    <button type="button" data-filtre="petitPrix">Moins de 50 €</button>
    <button type="button" data-filtre="enStock">En stock</button>
    <button type="button" data-filtre="audio">Audio</button>
  </div>
  <ul id="produits"></ul>
  <p id="resume"></p>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 36rem;
  margin: 0 auto;
  padding: 1.5rem;
  color: #1f2937;
}
.filtres { display: flex; gap: 0.5rem; flex-wrap: wrap; }
.filtres button {
  padding: 0.4rem 0.8rem;
  border: 1px solid #cbd5e1;
  border-radius: 999px;
  background: white;
  cursor: pointer;
}
#produits { list-style: none; padding: 0; }
#produits li {
  display: flex;
  justify-content: space-between;
  padding: 0.6rem 0;
  border-bottom: 1px solid #e5e7eb;
}
.rupture { color: #9ca3af; text-decoration: line-through; }
#resume { font-size: 0.9rem; color: #475569; }`,
  '/script.ts': `type Categorie = 'peripherique' | 'audio' | 'ecran';

interface Produit {
  readonly id: number;
  nom: string;
  prix: number;
  stock: number;
  categorie: Categorie;
}

const catalogue: Produit[] = [
  { id: 1, nom: 'Clavier mécanique', prix: 49, stock: 12, categorie: 'peripherique' },
  { id: 2, nom: 'Casque Bluetooth', prix: 89, stock: 0, categorie: 'audio' },
  { id: 3, nom: 'Souris sans fil', prix: 29, stock: 3, categorie: 'peripherique' },
  { id: 4, nom: 'Écran 27 pouces', prix: 299, stock: 5, categorie: 'ecran' },
  { id: 5, nom: 'Enceinte portable', prix: 39, stock: 8, categorie: 'audio' },
];

// Un type de fonction : « prend un Produit, renvoie un booléen ».
type Filtre = (produit: Produit) => boolean;

// Record<K, V> : un objet avec exactement ces clés, toutes de type Filtre.
const filtres: Record<'tous' | 'petitPrix' | 'enStock' | 'audio', Filtre> = {
  tous: () => true,
  petitPrix: (p) => p.prix < 50,
  enStock: (p) => p.stock > 0,
  audio: (p) => p.categorie === 'audio',
};

// Une fonction générique : marche pour une liste de n'importe quoi.
function premier<T>(liste: T[]): T | undefined {
  return liste[0];
}

function formaterPrix(prix: number, devise = '€'): string {
  return prix.toFixed(2) + ' ' + devise;
}

const listeEl = document.querySelector<HTMLUListElement>('#produits');
const resumeEl = document.querySelector<HTMLParagraphElement>('#resume');

function afficher(filtre: Filtre): void {
  if (!listeEl || !resumeEl) return;
  const visibles = catalogue.filter(filtre);
  listeEl.innerHTML = '';
  for (const p of visibles) {
    const li = document.createElement('li');
    if (p.stock === 0) li.className = 'rupture';
    li.innerHTML = '<span>' + p.nom + '</span><span>' + formaterPrix(p.prix) + '</span>';
    listeEl.append(li);
  }
  const moinsCher = premier([...visibles].sort((a, b) => a.prix - b.prix));
  resumeEl.textContent = moinsCher
    ? visibles.length + ' produit(s). Le moins cher : ' + moinsCher.nom
    : 'Aucun produit.';
}

document.querySelectorAll<HTMLButtonElement>('[data-filtre]').forEach((bouton) => {
  bouton.addEventListener('click', () => {
    const nom = bouton.dataset.filtre;
    if (nom === 'tous' || nom === 'petitPrix' || nom === 'enStock' || nom === 'audio') {
      afficher(filtres[nom]);
    }
  });
});

afficher(filtres.tous);

// Les types se déduisent :
console.log(premier(['a', 'b']));   // T = string
console.log(premier([3, 1, 2]));    // T = number
console.log(premier<Produit>([]));  // undefined

// À vous : ajoutez un filtre 'ecran', puis un bouton correspondant.
`,
};

/** Quiz : retour possiblement undefined d'une fonction générique */
export const quiz1 = `function premier<T>(liste: T[]): T | undefined {
  return liste[0];
}

const nom = premier(['Clavier', 'Souris']);
console.log(nom.toUpperCase());`;

/** Quiz : Omit */
export const quiz2 = `interface Produit {
  id: number;
  nom: string;
  prix: number;
}

type NouveauProduit = Omit<Produit, 'id'>;

const brouillon: NouveauProduit = { nom: 'Webcam' };`;

/** Quiz : as const */
export const quiz3 = `const TAILLES = ['S', 'M', 'L'] as const;
type Taille = (typeof TAILLES)[number];

const choix: Taille = 'M';
TAILLES.push('XL');`;
