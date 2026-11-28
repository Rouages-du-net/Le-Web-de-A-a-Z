// Code des exemples interactifs de la page `02-integration-maitrisee/04-algorithmique/02-trier.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Visualiser le tri par sélection et le tri par insertion */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Trier des prix, étape par étape</h1>
  <div class="commandes">
    <label>Algorithme
      <select id="algo">
        <option value="selection">Tri par sélection</option>
        <option value="insertion">Tri par insertion</option>
      </select>
    </label>
    <button id="melanger">Mélanger</button>
    <button id="presque">Presque triée</button>
    <button id="etape">Étape suivante</button>
    <button id="auto">Lecture auto</button>
  </div>
  <div id="barres" class="barres" aria-hidden="true"></div>
  <p id="message" aria-live="polite"></p>
  <p id="compteur" class="compteur"></p>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 48rem;
  margin: 0 auto;
  padding: 1.5rem;
  color: #1f2937;
}
h1 { font-size: 1.2rem; }
.commandes { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center; }
.barres {
  display: flex;
  align-items: flex-end;
  gap: 0.4rem;
  height: 14rem;
  margin: 1.5rem 0 0.5rem;
  border-bottom: 2px solid #cbd5e1;
}
.barre {
  flex: 1;
  background: #94a3b8;
  border-radius: 4px 4px 0 0;
  color: white;
  font-size: 0.75rem;
  text-align: center;
  padding-top: 0.2rem;
  transition: height 0.3s, background 0.3s;
}
.barre.zone-triee { background: #3b82f6; }
.barre.active { background: #f59e0b; }
.compteur { color: #64748b; font-size: 0.9rem; }`,
  '/script.ts': `type Algo = 'selection' | 'insertion';

interface Etape {
  valeurs: number[];     // une photo du tableau à ce moment
  actifs: number[];      // indices qui viennent de bouger
  zoneTriee: number;     // les indices 0..zoneTriee-1 sont triés entre eux
  comparaisons: number;  // total depuis le départ
  message: string;
}

// Chaque algorithme renvoie la liste de ses étapes (une par tour de boucle externe)
function etapesSelection(depart: number[]): Etape[] {
  const t = [...depart];
  let comparaisons = 0;
  const etapes: Etape[] = [{ valeurs: [...t], actifs: [], zoneTriee: 0, comparaisons, message: 'Départ.' }];
  for (let i = 0; i < t.length - 1; i++) {
    let iMin = i;
    for (let j = i + 1; j < t.length; j++) {
      comparaisons++;
      if (t[j] < t[iMin]) iMin = j;
    }
    [t[i], t[iMin]] = [t[iMin], t[i]]; // échange
    etapes.push({ valeurs: [...t], actifs: [i, iMin], zoneTriee: i + 1, comparaisons,
      message: 'Le plus petit restant (' + t[i] + ' €) est placé en position ' + i + '.' });
  }
  return etapes;
}

function etapesInsertion(depart: number[]): Etape[] {
  const t = [...depart];
  let comparaisons = 0;
  const etapes: Etape[] = [{ valeurs: [...t], actifs: [], zoneTriee: 1, comparaisons, message: 'Départ : un seul élément est forcément trié.' }];
  for (let i = 1; i < t.length; i++) {
    const courant = t[i];
    let j = i - 1;
    while (j >= 0) {
      comparaisons++;
      if (t[j] <= courant) break;
      t[j + 1] = t[j]; // on décale vers la droite
      j--;
    }
    t[j + 1] = courant;
    etapes.push({ valeurs: [...t], actifs: [j + 1], zoneTriee: i + 1, comparaisons,
      message: courant + ' € est inséré en position ' + (j + 1) + ' dans la partie triée.' });
  }
  return etapes;
}

// --- État ---
const prixDeDepart = [42, 18, 75, 9, 64, 33, 129, 25, 51, 12];
let algo: Algo = 'selection';
let depart: number[] = [...prixDeDepart];
let etapes: Etape[] = [];
let index = 0;
let minuterie: number | undefined;

function preparer(): void {
  etapes = algo === 'selection' ? etapesSelection(depart) : etapesInsertion(depart);
  index = 0;
}

// --- Rendu ---
const zoneBarres = document.querySelector<HTMLDivElement>('#barres')!;
const message = document.querySelector<HTMLParagraphElement>('#message')!;
const compteur = document.querySelector<HTMLParagraphElement>('#compteur')!;

function render(): void {
  const etape = etapes[index];
  const max = Math.max(...etape.valeurs);
  zoneBarres.innerHTML = '';
  etape.valeurs.forEach((v, i) => {
    const barre = document.createElement('div');
    barre.className = 'barre';
    barre.style.height = (v / max) * 100 + '%';
    barre.textContent = String(v);
    if (i < etape.zoneTriee) barre.classList.add('zone-triee');
    if (etape.actifs.includes(i)) barre.classList.add('active');
    zoneBarres.append(barre);
  });
  const fini = index === etapes.length - 1;
  message.textContent = 'Étape ' + index + '/' + (etapes.length - 1) + ' — ' + etape.message + (fini ? ' Terminé !' : '');
  compteur.textContent = etape.comparaisons + ' comparaisons';
}

// --- Événements ---
function avancer(): void {
  if (index < etapes.length - 1) index++;
  else stopper();
  render();
}

function stopper(): void {
  window.clearInterval(minuterie);
  minuterie = undefined;
}

document.querySelector<HTMLSelectElement>('#algo')!.addEventListener('change', (event) => {
  algo = (event.target as HTMLSelectElement).value as Algo;
  stopper(); preparer(); render();
});

document.querySelector('#melanger')!.addEventListener('click', () => {
  depart = [...prixDeDepart].sort(() => Math.random() - 0.5); // mélange approximatif, suffisant ici
  stopper(); preparer(); render();
});

document.querySelector('#presque')!.addEventListener('click', () => {
  depart = [9, 12, 18, 25, 33, 42, 51, 64, 129, 75]; // seuls les deux derniers sont inversés
  stopper(); preparer(); render();
});

document.querySelector('#etape')!.addEventListener('click', avancer);

document.querySelector('#auto')!.addEventListener('click', () => {
  if (minuterie !== undefined) { stopper(); return; }
  minuterie = window.setInterval(avancer, 700);
});

preparer();
render();`,
};

/** Catalogue trié : toSorted dans le rendu */
export const playground2: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Boutique — accessoires</h1>
  <label>Trier par
    <select id="tri">
      <option value="pertinence">Pertinence</option>
      <option value="prix-asc">Prix croissant</option>
      <option value="prix-desc">Prix décroissant</option>
      <option value="nom">Nom (localeCompare)</option>
      <option value="nom-brut">Nom (sort sans comparateur)</option>
      <option value="note">Mieux notés</option>
      <option value="categorie">Catégorie, puis prix</option>
    </select>
  </label>
  <ul id="catalogue" class="catalogue"></ul>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 44rem;
  margin: 0 auto;
  padding: 1.5rem;
  background: #f8fafc;
  color: #1f2937;
}
h1 { font-size: 1.2rem; }
select { padding: 0.3rem; }
.catalogue { list-style: none; padding: 0; display: grid; gap: 0.5rem; margin-top: 1rem; }
.catalogue li {
  display: grid;
  grid-template-columns: 1fr auto auto;
  gap: 1rem;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 0.6rem 0.9rem;
}
.catalogue small { display: block; color: #64748b; }
.prix { font-weight: 600; font-variant-numeric: tabular-nums; }`,
  '/script.ts': `type Tri = 'pertinence' | 'prix-asc' | 'prix-desc' | 'nom' | 'nom-brut' | 'note' | 'categorie';

interface Produit {
  nom: string;
  categorie: string;
  prix: number;
  note: number; // sur 5
}

interface Etat {
  produits: Produit[]; // l'ordre d'origine (« pertinence ») n'est jamais modifié
  tri: Tri;
}

const state: Etat = {
  tri: 'pertinence',
  produits: [
    { nom: 'casque audio', categorie: 'Audio', prix: 89, note: 4.5 },
    { nom: 'Écouteurs sans fil', categorie: 'Audio', prix: 59, note: 4.1 },
    { nom: 'Batterie externe', categorie: 'Énergie', prix: 29, note: 4.5 },
    { nom: 'Câble USB-C', categorie: 'Énergie', prix: 9, note: 3.8 },
    { nom: 'enceinte nomade', categorie: 'Audio', prix: 45, note: 4.7 },
    { nom: 'Support de téléphone', categorie: 'Bureau', prix: 15, note: 4.1 },
    { nom: 'Lampe de bureau', categorie: 'Bureau', prix: 39, note: 4.3 },
  ],
};

const parNom = (a: Produit, b: Produit): number => a.nom.localeCompare(b.nom, 'fr');

const comparateurs: Record<Exclude<Tri, 'pertinence' | 'nom-brut'>, (a: Produit, b: Produit) => number> = {
  'prix-asc': (a, b) => a.prix - b.prix,
  'prix-desc': (a, b) => b.prix - a.prix,
  nom: parNom,
  // note décroissante ; à note égale, le moins cher d'abord
  note: (a, b) => b.note - a.note || a.prix - b.prix,
  // catégorie (ordre alphabétique français), puis prix croissant
  categorie: (a, b) => a.categorie.localeCompare(b.categorie, 'fr') || a.prix - b.prix,
};

function produitsVisibles(etat: Etat): Produit[] {
  if (etat.tri === 'pertinence') return etat.produits;
  if (etat.tri === 'nom-brut') {
    // sort() sans comparateur compare les codes des caractères : majuscules, puis minuscules, puis accents
    const noms = etat.produits.map((p) => p.nom).toSorted();
    return noms.map((nom) => etat.produits.find((p) => p.nom === nom)!);
  }
  return etat.produits.toSorted(comparateurs[etat.tri]); // une COPIE triée
}

const liste = document.querySelector<HTMLUListElement>('#catalogue')!;

function render(): void {
  liste.innerHTML = '';
  for (const p of produitsVisibles(state)) {
    const li = document.createElement('li');
    const nom = document.createElement('span');
    nom.textContent = p.nom;
    const categorie = document.createElement('small');
    categorie.textContent = p.categorie;
    nom.append(categorie);
    const note = document.createElement('span');
    note.textContent = '★ ' + p.note.toLocaleString('fr-FR');
    const prix = document.createElement('span');
    prix.className = 'prix';
    prix.textContent = p.prix + ' €';
    li.append(nom, note, prix);
    liste.append(li);
  }
}

document.querySelector<HTMLSelectElement>('#tri')!.addEventListener('change', (event) => {
  state.tri = (event.target as HTMLSelectElement).value as Tri; // event → state
  render();                                                       // state → render
});

render();`,
};

/** Quiz : sort() sans comparateur */
export const quiz1 = `const notes = [10, 9, 1, 100, 25];
notes.sort();
console.log(notes);`;

/** Quiz : sort modifie le tableau */
export const quiz2 = `const prix = [30, 10, 20];
const tries = prix.sort((a, b) => a - b);
console.log(prix);
console.log(tries === prix);`;

/** Quiz : chaînes accentuées */
export const quiz3 = `const villes = ['Évry', 'angers', 'Bordeaux', 'épinal', 'Amiens'];
console.log([...villes].sort());`;

