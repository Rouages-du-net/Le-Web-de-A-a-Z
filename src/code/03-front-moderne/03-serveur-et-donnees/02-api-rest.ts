// Code des exemples interactifs de la page `03-front-moderne/03-serveur-et-donnees/02-api-rest.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Que reçoit le client la seconde fois ? (idempotence de DELETE) */
export const quiz1 = `// Avec la route DELETE du serveur ci-dessus.
// Le réseau coupe : le client ne sait pas si sa requête est arrivée,
// il la renvoie.
await fetch('/api/produits/7', { method: 'DELETE' }); // 1er envoi
await fetch('/api/produits/7', { method: 'DELETE' }); // 2e envoi`;

/** Que vaut suivante ? (paramètres de requête = chaînes) */
export const quiz2 = `// GET /api/produits?page=2
app.get('/api/produits', (req: Request, res: Response) => {
  const page = (req.query.page as string) ?? '1';
  const suivante = page + 1;
  res.json({ page, suivante });
});`;

/** Playground : une API REST simulée dans le navigateur (faux fetch). */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Boutique : une API simulée</h1>
  <p>Chaque bouton envoie une requête au faux serveur défini dans <code>script.ts</code>.</p>
  <div class="boutons">
    <button data-methode="GET" data-url="/api/produits">GET /api/produits</button>
    <button data-methode="GET" data-url="/api/produits?categorie=audio">GET ?categorie=audio</button>
    <button data-methode="GET" data-url="/api/produits/2">GET /api/produits/2</button>
    <button data-methode="GET" data-url="/api/produits/99">GET /api/produits/99</button>
    <button data-methode="POST" data-url="/api/produits" data-corps='{"nom":"Enceinte","prix":45,"categorie":"audio"}'>POST valide</button>
    <button data-methode="POST" data-url="/api/produits" data-corps='{"nom":"","prix":-3}'>POST invalide</button>
    <button data-methode="DELETE" data-url="/api/produits/1">DELETE /api/produits/1</button>
  </div>
  <pre id="sortie" aria-live="polite"></pre>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body { font-family: system-ui, sans-serif; max-width: 36rem; margin: 1.5rem auto; padding: 0 1rem; color: #1e293b; }
h1 { font-size: 1.25rem; }
.boutons { display: flex; flex-wrap: wrap; gap: 0.5rem; }
button { padding: 0.45rem 0.7rem; font: inherit; font-size: 0.85rem; border: 1px solid #94a3b8; border-radius: 0.4rem; background: white; color: #1e293b; cursor: pointer; }
#sortie { background: #1e293b; color: #e2e8f0; padding: 0.75rem; border-radius: 0.5rem; white-space: pre-wrap; }
#sortie:empty { display: none; }`,
  '/script.ts': `interface Produit {
  id: number;
  nom: string;
  prix: number;
  categorie: string;
}

let produits: Produit[] = [
  { id: 1, nom: 'Casque', prix: 80, categorie: 'audio' },
  { id: 2, nom: 'Clavier', prix: 45, categorie: 'bureau' },
  { id: 3, nom: 'Micro', prix: 60, categorie: 'audio' },
];

function json(statut: number, corps: unknown): Response {
  return new Response(JSON.stringify(corps), {
    status: statut,
    headers: { 'Content-Type': 'application/json' },
  });
}

// Le « serveur » : une fonction qui reçoit une requête et renvoie une réponse
async function fauxFetch(url: string, init: RequestInit = {}): Promise<Response> {
  const methode = init.method ?? 'GET';
  const { pathname, searchParams } = new URL(url, 'http://boutique.test');
  const morceaux = pathname.split('/').filter(Boolean); // ['api', 'produits', '2']
  if (morceaux[0] !== 'api' || morceaux[1] !== 'produits') return json(404, { erreur: 'Route inconnue' });
  const id = morceaux[2] === undefined ? null : Number(morceaux[2]);

  if (methode === 'GET' && id === null) {
    const categorie = searchParams.get('categorie');
    return json(200, categorie ? produits.filter((p) => p.categorie === categorie) : produits);
  }
  if (methode === 'GET') {
    const produit = produits.find((p) => p.id === id);
    return produit ? json(200, produit) : json(404, { erreur: 'Produit introuvable' });
  }
  if (methode === 'POST' && id === null) {
    const corps = JSON.parse(String(init.body ?? '{}'));
    const erreurs: string[] = [];
    if (typeof corps.nom !== 'string' || corps.nom.trim() === '') erreurs.push('nom obligatoire');
    if (typeof corps.prix !== 'number' || corps.prix <= 0) erreurs.push('prix doit être un nombre positif');
    if (erreurs.length > 0) return json(400, { erreurs });
    const produit: Produit = { id: Math.max(0, ...produits.map((p) => p.id)) + 1, nom: corps.nom, prix: corps.prix, categorie: corps.categorie ?? 'divers' };
    produits.push(produit);
    return json(201, produit);
  }
  if (methode === 'DELETE' && id !== null) {
    if (!produits.some((p) => p.id === id)) return json(404, { erreur: 'Produit introuvable' });
    produits = produits.filter((p) => p.id !== id);
    return new Response(null, { status: 204 }); // 204 : pas de corps
  }
  return json(405, { erreur: 'Méthode non prise en charge sur cette route' });
}

// Le « client » : il ne connaît que les requêtes et les réponses
const sortie = document.querySelector<HTMLPreElement>('#sortie')!;

document.querySelectorAll<HTMLButtonElement>('button').forEach((bouton) => {
  bouton.addEventListener('click', async () => {
    const { methode = 'GET', url = '/', corps } = bouton.dataset;
    const reponse = await fauxFetch(url, {
      method: methode,
      headers: { 'Content-Type': 'application/json' },
      body: corps,
    });
    const texte = reponse.status === 204 ? '(pas de corps)' : JSON.stringify(await reponse.json(), null, 2);
    sortie.textContent = methode + ' ' + url + '\\n→ ' + reponse.status + '\\n' + texte;
    console.log(methode, url, reponse.status);
  });
});`,
};
