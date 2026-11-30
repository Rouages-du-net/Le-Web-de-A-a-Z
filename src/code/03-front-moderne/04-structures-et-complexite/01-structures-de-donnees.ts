// Code des exemples interactifs de la page `03-front-moderne/04-structures-et-complexite/01-structures-de-donnees.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Undo / redo d'un éditeur de texte avec deux piles */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Mini-éditeur</h1>
  <label for="editeur">Texte</label>
  <textarea id="editeur" rows="4" placeholder="Tapez du texte, faites une pause, recommencez…"></textarea>
  <div class="actions">
    <button id="annuler" type="button">↶ Annuler</button>
    <button id="retablir" type="button">↷ Rétablir</button>
  </div>
  <div class="piles">
    <section>
      <h2>Pile « annuler » (<span id="nb-annuler">0</span>)</h2>
      <ol id="pile-annuler"></ol>
    </section>
    <section>
      <h2>Pile « rétablir » (<span id="nb-retablir">0</span>)</h2>
      <ol id="pile-retablir"></ol>
    </section>
  </div>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 44rem;
  margin: 0 auto;
  padding: 1rem;
  color: #1f2937;
}
h1 { font-size: 1.3rem; margin: 0 0 0.5rem; }
h2 { font-size: 0.95rem; margin: 0 0 0.4rem; }
label { display: block; font-weight: 600; margin-bottom: 0.25rem; }
textarea { width: 100%; font: inherit; padding: 0.5rem; box-sizing: border-box; }
.actions { display: flex; gap: 0.5rem; margin: 0.5rem 0 1rem; }
button { font: inherit; padding: 0.4rem 0.8rem; cursor: pointer; }
button:disabled { opacity: 0.4; cursor: not-allowed; }
.piles { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
ol { list-style: none; margin: 0; padding: 0; }
li {
  border: 1px solid #cbd5e1;
  border-radius: 4px;
  padding: 0.25rem 0.5rem;
  margin-bottom: 0.25rem;
  font-family: ui-monospace, monospace;
  font-size: 0.8rem;
  background: #f8fafc;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
li:first-child { background: #dbeafe; border-color: #3b82f6; } /* le sommet */
li:first-child::before { content: 'sommet : '; font-weight: 600; }`,
  '/script.ts': `// Une pile générique : on n'ajoute et on ne retire qu'au sommet (LIFO).
class Pile<T> {
  private elements: T[] = [];

  empiler(element: T): void {
    this.elements.push(element);
  }

  depiler(): T | undefined {
    return this.elements.pop();
  }

  sommet(): T | undefined {
    return this.elements[this.elements.length - 1];
  }

  get taille(): number {
    return this.elements.length;
  }

  vider(): void {
    this.elements = [];
  }

  /** Copie du contenu, du sommet vers le fond (pour l'affichage). */
  versTableau(): T[] {
    return [...this.elements].reverse();
  }
}

const editeur = document.querySelector<HTMLTextAreaElement>('#editeur')!;
const boutonAnnuler = document.querySelector<HTMLButtonElement>('#annuler')!;
const boutonRetablir = document.querySelector<HTMLButtonElement>('#retablir')!;

const annulations = new Pile<string>();
const retablissements = new Pile<string>();
let etatCourant = '';

function afficherPile(pile: Pile<string>, idListe: string, idCompteur: string): void {
  const liste = document.querySelector<HTMLOListElement>(idListe)!;
  liste.innerHTML = '';
  for (const texte of pile.versTableau()) {
    const li = document.createElement('li');
    li.textContent = texte === '' ? '(vide)' : texte;
    liste.append(li);
  }
  document.querySelector<HTMLSpanElement>(idCompteur)!.textContent = String(pile.taille);
}

function rendre(): void {
  afficherPile(annulations, '#pile-annuler', '#nb-annuler');
  afficherPile(retablissements, '#pile-retablir', '#nb-retablir');
  boutonAnnuler.disabled = annulations.taille === 0;
  boutonRetablir.disabled = retablissements.taille === 0;
}

// Nouvelle étape : l'ancien état part dans la pile « annuler »,
// et tout ce qu'on aurait pu rétablir devient caduc.
function enregistrer(nouveauTexte: string): void {
  if (nouveauTexte === etatCourant) return;
  annulations.empiler(etatCourant);
  etatCourant = nouveauTexte;
  retablissements.vider();
  rendre();
}

// On n'enregistre pas chaque lettre : seulement après 600 ms de pause.
let minuteur: ReturnType<typeof setTimeout> | undefined;
editeur.addEventListener('input', () => {
  clearTimeout(minuteur);
  minuteur = setTimeout(() => enregistrer(editeur.value), 600);
});

boutonAnnuler.addEventListener('click', () => {
  clearTimeout(minuteur);
  enregistrer(editeur.value); // ne pas perdre la frappe en cours
  const precedent = annulations.depiler();
  if (precedent === undefined) return;
  retablissements.empiler(etatCourant);
  etatCourant = precedent;
  editeur.value = etatCourant;
  rendre();
});

boutonRetablir.addEventListener('click', () => {
  const suivant = retablissements.depiler();
  if (suivant === undefined) return;
  annulations.empiler(etatCourant);
  etatCourant = suivant;
  editeur.value = etatCourant;
  rendre();
});

rendre();`,
};

/** Parcourir un menu : en profondeur ou en largeur */
export const playground2: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Plan du site</h1>
  <div class="actions">
    <button id="profondeur" type="button">Parcours en profondeur</button>
    <button id="largeur" type="button">Parcours en largeur</button>
  </div>
  <div id="arbre"></div>
  <p>Ordre de visite : <span id="ordre"></span></p>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body { font-family: system-ui, sans-serif; max-width: 40rem; margin: 0 auto; padding: 1rem; color: #1f2937; }
h1 { font-size: 1.3rem; }
.actions { display: flex; gap: 0.5rem; margin-bottom: 1rem; }
button { font: inherit; padding: 0.4rem 0.8rem; cursor: pointer; }
ul { list-style: none; padding-left: 1.25rem; margin: 0.2rem 0; border-left: 2px solid #e2e8f0; }
#arbre > ul { border-left: none; padding-left: 0; }
.noeud { display: inline-block; padding: 0.15rem 0.5rem; border-radius: 4px; transition: background 0.2s; }
.noeud.visite { background: #fde68a; }
.noeud.actuel { background: #f59e0b; color: #1f2937; font-weight: 700; outline: 2px solid #92400e; }
#ordre { font-family: ui-monospace, monospace; font-size: 0.85rem; }`,
  '/script.ts': `interface Noeud {
  nom: string;
  enfants: Noeud[];
}

const menu: Noeud = {
  nom: 'Accueil',
  enfants: [
    { nom: 'Boutique', enfants: [
      { nom: 'Claviers', enfants: [] },
      { nom: 'Souris', enfants: [] },
    ] },
    { nom: 'Blog', enfants: [
      { nom: 'Tutoriels', enfants: [{ nom: 'CSS Grid', enfants: [] }] },
    ] },
    { nom: 'Contact', enfants: [] },
  ],
};

// En profondeur : une PILE. On finit une branche avant de passer à la suivante.
function parcoursProfondeur(racine: Noeud): string[] {
  const ordre: string[] = [];
  const pile: Noeud[] = [racine];
  while (pile.length > 0) {
    const noeud = pile.pop()!;
    ordre.push(noeud.nom);
    // On empile les enfants à l'envers pour visiter le premier en premier.
    for (let i = noeud.enfants.length - 1; i >= 0; i--) pile.push(noeud.enfants[i]);
  }
  return ordre;
}

// En largeur : une FILE. On visite tout un niveau avant de descendre.
function parcoursLargeur(racine: Noeud): string[] {
  const ordre: string[] = [];
  const file: Noeud[] = [racine];
  while (file.length > 0) {
    const noeud = file.shift()!;
    ordre.push(noeud.nom);
    file.push(...noeud.enfants);
  }
  return ordre;
}

// Rendu récursif de l'arbre (un arbre se dessine naturellement par récursivité).
function rendreNoeud(noeud: Noeud): HTMLLIElement {
  const li = document.createElement('li');
  const etiquette = document.createElement('span');
  etiquette.className = 'noeud';
  etiquette.dataset.nom = noeud.nom;
  etiquette.textContent = noeud.nom;
  li.append(etiquette);
  if (noeud.enfants.length > 0) {
    const ul = document.createElement('ul');
    for (const enfant of noeud.enfants) ul.append(rendreNoeud(enfant));
    li.append(ul);
  }
  return li;
}

const racineUl = document.createElement('ul');
racineUl.append(rendreNoeud(menu));
document.querySelector('#arbre')!.append(racineUl);

const sortie = document.querySelector<HTMLSpanElement>('#ordre')!;
let animation: ReturnType<typeof setInterval> | undefined;

function animer(ordre: string[]): void {
  clearInterval(animation);
  document.querySelectorAll('.noeud').forEach((n) => n.classList.remove('visite', 'actuel'));
  sortie.textContent = '';
  let i = 0;
  animation = setInterval(() => {
    document.querySelector('.actuel')?.classList.replace('actuel', 'visite');
    if (i >= ordre.length) { clearInterval(animation); return; }
    document.querySelector(\`[data-nom="\${ordre[i]}"]\`)!.classList.add('actuel');
    sortie.textContent = ordre.slice(0, i + 1).join(' → ');
    i++;
  }, 500);
}

document.querySelector('#profondeur')!.addEventListener('click', () => animer(parcoursProfondeur(menu)));
document.querySelector('#largeur')!.addEventListener('click', () => animer(parcoursLargeur(menu)));`,
};

/** Quiz : Map vs objet, clés numériques */
export const quiz1 = `const stockMap = new Map<number | string, number>();
stockMap.set(1, 10);
stockMap.set('1', 5);

const stockObjet: Record<string, number> = {};
stockObjet[1] = 10;
stockObjet['1'] = 5;

console.log(stockMap.size, Object.keys(stockObjet).length);`;

/** Quiz : historique de navigation (pile) */
export const quiz2 = `const historique: string[] = [];
historique.push('/accueil');
historique.push('/produits');
historique.push('/produits/42');
historique.pop();
historique.push('/panier');

console.log(historique.pop(), historique.length);`;

/** Quiz : file de notifications */
export const quiz3 = `const file: string[] = [];
file.push('Commande validée');
file.push('Paiement reçu');
const affichee = file.shift();
file.push('Colis expédié');

console.log(affichee, '|', file[0]);`;
