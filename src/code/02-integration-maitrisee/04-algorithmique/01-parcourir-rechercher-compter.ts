// Code des exemples interactifs de la page `02-integration-maitrisee/04-algorithmique/01-parcourir-rechercher-compter.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Tableau de bord des commandes — les patrons de boucle en action */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Tableau de bord — commandes du jour</h1>
  <div class="tuiles">
    <div class="tuile"><span>Chiffre d'affaires</span><strong id="ca"></strong></div>
    <div class="tuile"><span>Commandes livrées</span><strong id="livrees"></strong></div>
    <div class="tuile"><span>Plus grosse commande</span><strong id="max"></strong></div>
  </div>

  <form id="recherche">
    <label for="numero">Retrouver la commande n°</label>
    <input id="numero" type="number" value="1004">
    <button>Chercher</button>
    <p id="resultat" aria-live="polite"></p>
  </form>

  <h2>Commandes par ville</h2>
  <ul id="villes"></ul>

  <h2>Commandes par statut</h2>
  <div id="statuts" class="colonnes"></div>

  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 48rem;
  margin: 0 auto;
  padding: 1.5rem;
  background: #f8fafc;
  color: #1f2937;
}
h1 { font-size: 1.3rem; }
h2 { font-size: 1.05rem; margin-top: 1.5rem; }
.tuiles {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
  gap: 0.75rem;
}
.tuile {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 0.75rem;
  display: grid;
  gap: 0.25rem;
}
.tuile span { font-size: 0.8rem; color: #64748b; }
.tuile strong { font-size: 1.2rem; }
form { margin-top: 1.25rem; }
input { width: 6rem; padding: 0.3rem; }
.colonnes {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
  gap: 0.75rem;
}
.colonnes section {
  background: white;
  border-radius: 8px;
  padding: 0.5rem 0.75rem;
  border: 1px solid #e2e8f0;
}
.colonnes h3 { font-size: 0.9rem; margin: 0 0 0.25rem; }
.colonnes p { margin: 0.15rem 0; font-size: 0.85rem; }`,
  '/script.ts': `type Statut = 'en préparation' | 'expédiée' | 'livrée';

interface Commande {
  numero: number;
  client: string;
  ville: string;
  montant: number; // en euros
  statut: Statut;
}

const commandes: Commande[] = [
  { numero: 1001, client: 'Inès', ville: 'Lyon', montant: 42.5, statut: 'livrée' },
  { numero: 1002, client: 'Tom', ville: 'Paris', montant: 18, statut: 'expédiée' },
  { numero: 1003, client: 'Awa', ville: 'Lyon', montant: 129.9, statut: 'livrée' },
  { numero: 1004, client: 'Hugo', ville: 'Lille', montant: 64, statut: 'en préparation' },
  { numero: 1005, client: 'Léa', ville: 'Paris', montant: 9.99, statut: 'livrée' },
  { numero: 1006, client: 'Yanis', ville: 'Nantes', montant: 75, statut: 'expédiée' },
  { numero: 1007, client: 'Chloé', ville: 'Paris', montant: 33.2, statut: 'en préparation' },
];

const euros = (n: number): string =>
  n.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });

// 1. Accumulateur : une variable qui grossit à chaque tour
let chiffreAffaires = 0;
for (const c of commandes) {
  chiffreAffaires += c.montant;
}

// 2. Compteur : +1 quand la condition est vraie
let nbLivrees = 0;
for (const c of commandes) {
  if (c.statut === 'livrée') nbLivrees++;
}

// 3. Maximum ET l'élément qui l'atteint : on part du premier élément
let plusGrosse = commandes[0];
for (const c of commandes) {
  if (c.montant > plusGrosse.montant) plusGrosse = c;
}

// 4. Fréquences : un objet « clé → nombre »
const parVille: Record<string, number> = {};
for (const c of commandes) {
  parVille[c.ville] = (parVille[c.ville] ?? 0) + 1;
}

// 5. Regroupement : un objet « clé → liste »
const parStatut: Record<string, Commande[]> = {};
for (const c of commandes) {
  if (!parStatut[c.statut]) parStatut[c.statut] = [];
  parStatut[c.statut].push(c);
}

// 6. Recherche linéaire avec arrêt anticipé
function trouverCommande(numero: number): Commande | undefined {
  for (const c of commandes) {
    console.log('examen de', c.numero);
    if (c.numero === numero) return c; // on s'arrête dès qu'on a trouvé
  }
  return undefined;
}

// --- Affichage ---
document.querySelector('#ca')!.textContent = euros(chiffreAffaires);
document.querySelector('#livrees')!.textContent = String(nbLivrees);
document.querySelector('#max')!.textContent =
  euros(plusGrosse.montant) + ' (' + plusGrosse.client + ')';

const listeVilles = document.querySelector<HTMLUListElement>('#villes')!;
for (const [ville, nombre] of Object.entries(parVille)) {
  const li = document.createElement('li');
  li.textContent = ville + ' : ' + nombre;
  listeVilles.append(li);
}

const zoneStatuts = document.querySelector<HTMLDivElement>('#statuts')!;
for (const [statut, liste] of Object.entries(parStatut)) {
  const section = document.createElement('section');
  const titre = document.createElement('h3');
  titre.textContent = statut + ' (' + liste.length + ')';
  section.append(titre);
  for (const c of liste) {
    const p = document.createElement('p');
    p.textContent = '#' + c.numero + ' — ' + c.client;
    section.append(p);
  }
  zoneStatuts.append(section);
}

const form = document.querySelector<HTMLFormElement>('#recherche')!;
const champ = document.querySelector<HTMLInputElement>('#numero')!;
const resultat = document.querySelector<HTMLParagraphElement>('#resultat')!;

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const trouvee = trouverCommande(Number(champ.value));
  resultat.textContent = trouvee
    ? trouvee.client + ', ' + trouvee.ville + ', ' + euros(trouvee.montant) + ' — ' + trouvee.statut
    : 'Aucune commande avec ce numéro.';
});`,
};

/** Recherche dichotomique pas à pas */
export const playground2: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Retrouver un numéro de commande (liste triée)</h1>
  <form id="form">
    <label for="cible">Numéro cherché</label>
    <input id="cible" type="number" value="1041">
    <button type="submit">Démarrer</button>
    <button type="button" id="etape">Étape suivante</button>
  </form>
  <ol id="cases" class="cases"></ol>
  <p id="journal" aria-live="polite"></p>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 50rem;
  margin: 0 auto;
  padding: 1.5rem;
  color: #1f2937;
}
h1 { font-size: 1.2rem; }
input { width: 6rem; padding: 0.3rem; }
.cases {
  list-style: none;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
  margin: 1.25rem 0;
}
.cases li {
  min-width: 3.2rem;
  padding: 0.5rem 0.25rem;
  text-align: center;
  border: 2px solid #94a3b8;
  border-radius: 6px;
  font-variant-numeric: tabular-nums;
  position: relative;
}
.cases li small {
  position: absolute;
  top: -1.1rem;
  left: 0;
  right: 0;
  font-size: 0.65rem;
  color: #64748b;
}
.cases li.hors-zone { opacity: 0.3; }
.cases li.milieu { border-color: #f59e0b; background: #fef3c7; }
.cases li.trouve { border-color: #16a34a; background: #dcfce7; }
#journal { min-height: 3em; }`,
  '/script.ts': `// Liste TRIÉE : condition indispensable de la dichotomie
const numeros: number[] = [
  1003, 1008, 1012, 1017, 1021, 1026, 1030, 1034,
  1041, 1047, 1052, 1058, 1063, 1070, 1077, 1085,
];

interface Etat {
  cible: number;
  debut: number;
  fin: number;
  milieu: number | null;
  trouve: boolean;
  termine: boolean;
  tours: number;
  message: string;
}

let etat: Etat = {
  cible: 0, debut: 0, fin: numeros.length - 1,
  milieu: null, trouve: false, termine: true, tours: 0,
  message: 'Choisissez un numéro puis cliquez sur « Démarrer ».',
};

// Un tour de boucle de la dichotomie, sous forme d'une fonction pure
function etapeSuivante(e: Etat): Etat {
  if (e.termine) return e;
  if (e.debut > e.fin) {
    return { ...e, termine: true, milieu: null,
      message: 'Zone vide : ' + e.cible + ' n\\'est pas dans la liste (' + e.tours + ' tours).' };
  }
  const milieu = Math.floor((e.debut + e.fin) / 2);
  const valeur = numeros[milieu];
  const tours = e.tours + 1;
  if (valeur === e.cible) {
    return { ...e, milieu, tours, trouve: true, termine: true,
      message: 'Tour ' + tours + ' : trouvé à l\\'indice ' + milieu + ' !' };
  }
  if (valeur < e.cible) {
    return { ...e, milieu, tours, debut: milieu + 1,
      message: 'Tour ' + tours + ' : ' + valeur + ' < ' + e.cible + ' → on garde la moitié droite.' };
  }
  return { ...e, milieu, tours, fin: milieu - 1,
    message: 'Tour ' + tours + ' : ' + valeur + ' > ' + e.cible + ' → on garde la moitié gauche.' };
}

const cases = document.querySelector<HTMLOListElement>('#cases')!;
const journal = document.querySelector<HTMLParagraphElement>('#journal')!;

function render(): void {
  cases.innerHTML = '';
  numeros.forEach((n, i) => {
    const li = document.createElement('li');
    li.textContent = String(n);
    const repere = document.createElement('small');
    const marques: string[] = [];
    if (!etat.termine && i === etat.debut) marques.push('début');
    if (!etat.termine && i === etat.fin) marques.push('fin');
    repere.textContent = marques.join(' / ');
    li.append(repere);
    if (i < etat.debut || i > etat.fin) li.classList.add('hors-zone');
    if (i === etat.milieu) li.classList.add(etat.trouve ? 'trouve' : 'milieu');
    cases.append(li);
  });
  journal.textContent = etat.message;
}

document.querySelector('#form')!.addEventListener('submit', (event) => {
  event.preventDefault();
  const cible = Number(document.querySelector<HTMLInputElement>('#cible')!.value);
  etat = { cible, debut: 0, fin: numeros.length - 1, milieu: null,
    trouve: false, termine: false, tours: 0,
    message: 'Zone de recherche : toute la liste. Cliquez sur « Étape suivante ».' };
  render();
});

document.querySelector('#etape')!.addEventListener('click', () => {
  etat = etapeSuivante(etat);
  render();
});

render();`,
};

/** Quiz : maximum initialisé à 0 */
export const quiz1 = `const temperatures: number[] = [-4, -1, -7, -3]; // nuit de janvier
let max = 0;
for (const t of temperatures) {
  if (t > max) max = t;
}
console.log(max);`;

/** Quiz : comptage de fréquences */
export const quiz2 = `const navigateurs = ['Firefox', 'Chrome', 'Safari', 'Chrome', 'Firefox', 'Chrome'];
const compte: Record<string, number> = {};
for (const nav of navigateurs) {
  compte[nav] = (compte[nav] ?? 0) + 1;
}
console.log(compte);`;

/** Quiz : dichotomie */
export const quiz3 = `const ids = [3, 8, 12, 17, 21, 26, 30, 34, 41, 47, 52];

function chercher(liste: number[], cible: number): number {
  let debut = 0;
  let fin = liste.length - 1;
  while (debut <= fin) {
    const milieu = Math.floor((debut + fin) / 2);
    console.log('examen de', liste[milieu]);
    if (liste[milieu] === cible) return milieu;
    if (liste[milieu] < cible) debut = milieu + 1;
    else fin = milieu - 1;
  }
  return -1;
}

chercher(ids, 47);`;

/** Chasse aux bugs : trois patrons mal écrits */
export const bugHunt1 = `function statsPanier(prix: number[]) {
  let total = 0;
  let moinsCher = 0;
  for (let i = 0; i <= prix.length; i++) {
    total += prix[i];
    if (prix[i] < moinsCher) moinsCher = prix[i];
  }
  return { total, moinsCher };
}

function contientRupture(stocks: number[]): boolean {
  for (const stock of stocks) {
    if (stock === 0) return true;
    else return false;
  }
  return false;
}

function compterStatuts(statuts: string[]) {
  const compte: Record<string, number> = {};
  for (const s of statuts) {
    compte[s]++;
  }
  return compte;
}`;
