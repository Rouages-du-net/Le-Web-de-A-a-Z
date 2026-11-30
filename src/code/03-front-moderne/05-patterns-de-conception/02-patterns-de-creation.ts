// Code des exemples interactifs de la page `03-front-moderne/05-patterns-de-conception/02-patterns-de-creation.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Factory — des toasts selon leur type */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <main>
    <h1>Boutique</h1>
    <div class="actions">
      <button data-demo="succes">Ajouter au panier</button>
      <button data-demo="erreur">Payer (échoue)</button>
      <button data-demo="chargement">Synchroniser</button>
    </div>
  </main>
  <div id="toasts"></div>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  background: #f1f5f9;
  margin: 0;
  padding: 1.5rem;
}

.actions { display: flex; flex-wrap: wrap; gap: 0.5rem; }

button {
  padding: 0.5rem 0.9rem;
  border-radius: 6px;
  border: 1px solid #94a3b8;
  background: white;
  cursor: pointer;
}

#toasts {
  position: fixed;
  right: 1rem;
  bottom: 1rem;
  display: grid;
  gap: 0.5rem;
  max-width: 18rem;
}

.toast {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  color: white;
  box-shadow: 0 4px 12px rgb(0 0 0 / 0.15);
}

.toast button { margin-left: auto; padding: 0.2rem 0.5rem; }
.toast--succes { background: #15803d; }
.toast--erreur { background: #b91c1c; }
.toast--chargement { background: #1e40af; }`,
  '/script.ts': `// 1. Les demandes possibles : une union discriminée sur « type »
type DemandeToast =
  | { type: 'succes'; message: string }
  | { type: 'erreur'; message: string; reessayer?: () => void }
  | { type: 'chargement'; message: string };

// 2. La Factory : TOUTE la connaissance des variantes est ici
function creerToast(demande: DemandeToast): HTMLElement {
  const toast = document.createElement('div');
  toast.className = \`toast toast--\${demande.type}\`;
  let dureeMs: number | null;

  switch (demande.type) {
    case 'succes':
      toast.setAttribute('role', 'status');
      toast.textContent = '✓ ' + demande.message;
      dureeMs = 3000;
      break;
    case 'erreur':
      toast.setAttribute('role', 'alert'); // annoncé immédiatement
      toast.textContent = '⚠ ' + demande.message;
      if (demande.reessayer) {
        const bouton = document.createElement('button');
        bouton.textContent = 'Réessayer';
        bouton.addEventListener('click', demande.reessayer);
        toast.append(bouton);
      }
      dureeMs = null; // une erreur reste affichée
      break;
    case 'chargement':
      toast.setAttribute('role', 'status');
      toast.textContent = '… ' + demande.message;
      dureeMs = 1500;
      break;
    default: {
      // Si on ajoute un type sans le traiter, TypeScript refuse ici
      const exhaustif: never = demande;
      throw new Error(\`Type de toast inconnu : \${JSON.stringify(exhaustif)}\`);
    }
  }

  if (dureeMs !== null) setTimeout(() => toast.remove(), dureeMs);
  return toast;
}

// 3. Les appelants ne savent RIEN des rôles ARIA, durées ou icônes
const zone = document.querySelector<HTMLDivElement>('#toasts')!;

function afficher(demande: DemandeToast): void {
  zone.append(creerToast(demande));
  console.log('toast', demande.type, '—', demande.message);
}

const demos: Record<DemandeToast['type'], () => void> = {
  succes: () => afficher({ type: 'succes', message: 'Casque ajouté au panier' }),
  erreur: () => afficher({
    type: 'erreur',
    message: 'Paiement refusé',
    reessayer: () => afficher({ type: 'chargement', message: 'Nouvelle tentative…' }),
  }),
  chargement: () => afficher({ type: 'chargement', message: 'Synchronisation…' }),
};

document.querySelector('.actions')!.addEventListener('click', (e) => {
  const bouton = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-demo]');
  if (!bouton) return;
  demos[bouton.dataset.demo as DemandeToast['type']]();
});

// 👉 Ajoutez un type 'info' à DemandeToast : sans case correspondant,
//    l'éditeur d'un vrai projet TS soulignerait la ligne « const exhaustif ».
`,
};

/** Builder ou objet d'options — la même URL */
export const playground2: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Recherche de produits</h1>
  <form id="filtres">
    <label>Recherche <input name="q" value="t-shirt bleu"></label>
    <label>Prix max <input name="prixMax" type="number" value="30"></label>
    <label>Tri
      <select name="tri">
        <option value="pertinence">Pertinence</option>
        <option value="prix-asc">Prix croissant</option>
        <option value="nouveautes">Nouveautés</option>
      </select>
    </label>
    <fieldset>
      <legend>Catégories</legend>
      <label><input type="checkbox" name="categorie" value="homme" checked> Homme</label>
      <label><input type="checkbox" name="categorie" value="bio"> Bio</label>
    </fieldset>
  </form>
  <h2>Builder</h2>
  <output id="url-builder"></output>
  <h2>Objet d'options</h2>
  <output id="url-options"></output>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body { font-family: system-ui, sans-serif; padding: 1.25rem; color: #1e293b; }
form { display: grid; gap: 0.5rem; max-width: 22rem; }
fieldset { border: 1px solid #cbd5e1; border-radius: 6px; }
h1 { font-size: 1.2rem; margin-top: 0; }
h2 { font-size: 1rem; margin: 1.25rem 0 0.25rem; }
output {
  display: block;
  font-family: ui-monospace, monospace;
  background: #0f172a;
  color: #a7f3d0;
  padding: 0.6rem;
  border-radius: 6px;
  word-break: break-all;
}`,
  '/script.ts': `type Tri = 'pertinence' | 'prix-asc' | 'nouveautes';

// --- Version 1 : Builder, interface fluide -------------------------
class RechercheProduits {
  private readonly params = new URLSearchParams();
  private readonly base: string;

  constructor(base: string) {
    this.base = base;
  }

  texte(q: string): this {
    if (q.trim()) this.params.set('q', q.trim());
    return this; // ← renvoyer this permet d'enchaîner
  }

  categorie(nom: string): this {
    this.params.append('categorie', nom);
    return this;
  }

  prixMax(max: number): this {
    if (max > 0) this.params.set('prix_max', String(max));
    return this;
  }

  trierPar(tri: Tri): this {
    if (tri !== 'pertinence') this.params.set('tri', tri); // valeur par défaut omise
    return this;
  }

  construire(): string {
    const qs = this.params.toString();
    return qs ? \`\${this.base}?\${qs}\` : this.base;
  }
}

// --- Version 2 : une fonction + un objet d'options -----------------
interface OptionsRecherche {
  texte?: string;
  categories?: string[];
  prixMax?: number;
  tri?: Tri;
}

function urlRecherche(base: string, options: OptionsRecherche = {}): string {
  const { texte = '', categories = [], prixMax = 0, tri = 'pertinence' } = options;
  const params = new URLSearchParams();
  if (texte.trim()) params.set('q', texte.trim());
  for (const c of categories) params.append('categorie', c);
  if (prixMax > 0) params.set('prix_max', String(prixMax));
  if (tri !== 'pertinence') params.set('tri', tri);
  const qs = params.toString();
  return qs ? \`\${base}?\${qs}\` : base;
}

// --- Branchement sur le formulaire --------------------------------
const form = document.querySelector<HTMLFormElement>('#filtres')!;
const sortieBuilder = document.querySelector<HTMLOutputElement>('#url-builder')!;
const sortieOptions = document.querySelector<HTMLOutputElement>('#url-options')!;

function mettreAJour(): void {
  const data = new FormData(form);
  const texte = String(data.get('q') ?? '');
  const prixMax = Number(data.get('prixMax'));
  const tri = String(data.get('tri')) as Tri;
  const categories = data.getAll('categorie').map(String);

  // Le Builder brille quand on construit par étapes, au fil des conditions
  const builder = new RechercheProduits('/api/produits').texte(texte).prixMax(prixMax).trierPar(tri);
  for (const c of categories) builder.categorie(c);
  sortieBuilder.textContent = builder.construire();

  // L'objet d'options suffit quand on a tout sous la main
  sortieOptions.textContent = urlRecherche('/api/produits', { texte, categories, prixMax, tri });

  console.log('identiques ?', sortieBuilder.textContent === sortieOptions.textContent);
}

form.addEventListener('input', mettreAJour);
mettreAJour();
`,
};

/** Quiz — switch exhaustif */
export const quiz1 = `type DemandeToast =
  | { type: 'succes'; message: string }
  | { type: 'erreur'; message: string }
  | { type: 'info'; message: string };   // ← type ajouté aujourd'hui

function dureeToast(demande: DemandeToast): number {
  switch (demande.type) {
    case 'succes': return 3000;
    case 'erreur': return 8000;
    default: {
      const exhaustif: never = demande;
      throw new Error(\`Type inconnu : \${JSON.stringify(exhaustif)}\`);
    }
  }
}`;

/** Quiz — sortie du Builder */
export const quiz2 = `class RechercheProduits {
  private readonly params = new URLSearchParams();
  private readonly base: string;
  constructor(base: string) { this.base = base; }

  texte(q: string): this {
    if (q.trim()) this.params.set('q', q.trim());
    return this;
  }
  categorie(nom: string): this {
    this.params.append('categorie', nom);
    return this;
  }
  construire(): string {
    return \`\${this.base}?\${this.params.toString()}\`;
  }
}

const url = new RechercheProduits('/api/produits')
  .texte('  t-shirt bleu ')
  .categorie('homme')
  .categorie('bio')
  .construire();

console.log(url);`;

/** Quiz — Prototype : copier un modèle */
export const quiz3 = `const modeleArticle = { titre: 'Nouvel article', tags: ['brouillon'] };

const copieSpread = { ...modeleArticle };
const copieProfonde = structuredClone(modeleArticle);

copieSpread.tags.push('web');

console.log(modeleArticle.tags.length, copieProfonde.tags.length);`;
