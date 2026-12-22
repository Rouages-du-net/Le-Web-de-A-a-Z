// Code des exemples interactifs du chapitre 7.1.1 « Déboguer avec méthode ».
// Les pannes sont voulues. Les erreurs de console attendues sont déclarées dans
// scripts/playground-erreurs-attendues.json (seul le playground 2 échoue au chargement).

const styles = `body { font-family: system-ui, sans-serif; margin: 1rem; color: #1f2937; }
button { font: inherit; padding: 0.4rem 0.8rem; }
.total, .etat { font-weight: 700; }`;

/** 1. Le résultat est faux, sans message (guidé : la boucle du chapitre). */
export const playgroundPanier: Record<string, string> = {
  '/script.js': `const articles = document.querySelectorAll('[data-prix]');
const sortie = document.querySelector('.total');

let total = 0;
for (const article of articles) {
  total = total + article.dataset.prix;
}

sortie.textContent = 'Total : ' + total + ' €';`,
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Panier</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Panier</h1>
  <ul>
    <li data-prix="12">Affiche du festival, 12 €</li>
    <li data-prix="8">Badge, 8 €</li>
  </ul>
  <p class="total"></p>
  <script src="script.js"></script>
</body>
</html>`,
  '/styles.css': styles,
};

/** 2. Trois pannes l'une derrière l'autre : au chargement, au clic, puis sans message. */
export const playgroundBillets: Record<string, string> = {
  '/script.js': `const bouton = document.querySelector('#reserver');
const etat = document.querySelector('#places');
let restantes = 3;

function afficher() {
  etat.textContent = restantes + ' place(s) restante(s)';
}

bouton.addEventListener('click', () => {
  restantes = restantes - 1;
  affiche();
});

afficher();`,
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Billetterie</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Concert du vendredi</h1>
  <p class="etat" id="nb-places"></p>
  <button type="button" id="reserver">Réserver une place</button>
  <script src="script.js"></script>
</body>
</html>`,
  '/styles.css': styles,
};

/** 3. Le bouton ne répond pas à la souris, et la console est vide : un voile invisible. */
export const playgroundVoile: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Fiche produit</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <main>
    <h1>Affiche du festival</h1>
    <button type="button" id="ajouter">Ajouter au panier</button>
    <p class="etat">Dans le panier : <span id="nombre">0</span></p>
  </main>

  <div class="voile">
    <div class="fenetre">Merci pour votre commande !</div>
  </div>

  <script src="script.js"></script>
</body>
</html>`,
  '/styles.css': `body { font-family: system-ui, sans-serif; margin: 1rem; color: #1f2937; }
button { font: inherit; padding: 0.4rem 0.8rem; }
.etat { font-weight: 700; }

/* La fenêtre de confirmation, affichée après la commande */
.voile {
  position: fixed;
  inset: 0;
  display: grid;
  place-items: center;
  background: rgb(0 0 0 / 0.6);
  opacity: 0;
  transition: opacity 0.2s;
}
.voile.ouvert { opacity: 1; }
.fenetre { padding: 1rem 2rem; background: white; }`,
  '/script.js': `const bouton = document.querySelector('#ajouter');
const nombre = document.querySelector('#nombre');
let quantite = 0;

bouton.addEventListener('click', () => {
  quantite = quantite + 1;
  nombre.textContent = quantite;
});`,
};

/** 4. Bogue « intermittent » : la réponse d'une ancienne recherche écrase la nouvelle. */
export const playgroundRecherche: Record<string, string> = {
  '/script.ts': `const villes: string[] = ['Pau', 'Paris', 'Perpignan', 'Poitiers', 'Lyon', 'Lille'];

// Simule le serveur : une recherche courte renvoie plus de résultats et prend plus de temps
function chercher(texte: string): Promise<string[]> {
  const delai = texte.length === 1 ? 900 : 200;
  const trouvees = villes.filter((v) => v.toLowerCase().startsWith(texte.toLowerCase()));
  return new Promise((resoudre) => setTimeout(() => resoudre(trouvees), delai));
}

const champ = document.querySelector<HTMLInputElement>('#ville')!;
const liste = document.querySelector<HTMLUListElement>('#resultats')!;
const rejouer = document.querySelector<HTMLButtonElement>('#rejouer')!;

async function rechercher(texte: string): Promise<void> {
  const trouvees = await chercher(texte);
  liste.replaceChildren(
    ...trouvees.map((ville) => {
      const li = document.createElement('li');
      li.textContent = ville;
      return li;
    }),
  );
}

champ.addEventListener('input', () => rechercher(champ.value));

// Rejoue toujours la même frappe : « p », puis « pa » 100 ms plus tard
rejouer.addEventListener('click', () => {
  champ.value = 'p';
  rechercher('p');
  setTimeout(() => {
    champ.value = 'pa';
    rechercher('pa');
  }, 100);
});`,
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Recherche de ville</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <label>Ville <input id="ville" autocomplete="off"></label>
  <button type="button" id="rejouer">Rejouer la frappe « p », « pa »</button>
  <ul id="resultats"></ul>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body { font-family: system-ui, sans-serif; margin: 1rem; color: #1f2937; }
button, input { font: inherit; padding: 0.4rem 0.8rem; box-sizing: border-box; max-width: 100%; }`,
};

/** Quiz : lire une pile d'appels (sortie réelle de Node 22, chemins raccourcis). */
export const quizPile = `// panier.mjs
 1  import { formaterPrix } from './format.mjs';
 2
 3  const produits = [
 4    { nom: 'Affiche', prix: 12 },
 5    { nom: 'Badge', tarif: 3 },
 6  ];
 7
 8  function afficherPanier(liste) {
 9    return liste.map((p) => p.nom + ' : ' + formaterPrix(p.prix)).join('\\n');
10  }
11
12  console.log(afficherPanier(produits));

// format.mjs
 1  export function formaterPrix(prix) {
 2    return prix.toFixed(2) + ' €';
 3  }

// Terminal
TypeError: Cannot read properties of undefined (reading 'toFixed')
    at formaterPrix (format.mjs:2:15)
    at panier.mjs:9:43
    at Array.map (<anonymous>)
    at afficherPanier (panier.mjs:9:16)
    at panier.mjs:12:13`;

/** Quiz : où couper en premier ? */
export const quizCouper = `La page « Mes projets » affiche « Aucun projet ».
La base contient trois projets. La console est vide.

Onglet Réseau, ligne GET /api/projets :
  Status    200
  Response  [{"id":1,"titre":"Festival"},
             {"id":2,"titre":"Musée"},
             {"id":3,"titre":"Radio"}]`;

/** BugHunt : trois pannes silencieuses dans un composant React. */
export const chasseReact = `interface Tache { id: string; titre: string }

export function ListeTaches({ projetId }: { projetId: number }) {
  const [taches, setTaches] = useState<Tache[]>([]);

  useEffect(() => {
    fetch(\`/api/projets/\${projetId}/taches\`)
      .then((reponse) => {
        if (!reponse.ok) throw new Error(\`Statut \${reponse.status}\`);
        return reponse.json();
      })
      .then((recues: Tache[]) => setTaches(recues))
      .catch(() => {});
  }, []);

  function ajouter(titre: string) {
    const nouvelle: Tache = { id: crypto.randomUUID(), titre };
    setTaches((liste) => { liste.push(nouvelle); return liste; });
  }

  return (
    <>
      <button type="button" onClick={() => ajouter('Relire')}>Ajouter</button>
      <ul>{taches.map((t) => <li key={t.id}>{t.titre}</li>)}</ul>
    </>
  );
}`;
