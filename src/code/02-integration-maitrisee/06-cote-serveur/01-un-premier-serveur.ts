// Code des exemples interactifs de la page `02-integration-maitrisee/06-cote-serveur/01-un-premier-serveur.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Un routeur, une validation et un modèle simulés dans la page, sans réseau */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Un serveur simulé</h1>
  <p class="aide">Aucune requête ne quitte cette page : le « serveur » est une fonction de <code>script.ts</code>. Son journal s'affiche dans la console.</p>
  <form id="requete">
    <label>Exemple
      <select id="exemple">
        <option value="0">Lister les projets</option>
        <option value="1">Détail du projet 2</option>
        <option value="2">Projet inexistant</option>
        <option value="3">Commentaire valide</option>
        <option value="4">Commentaire invalide</option>
        <option value="5">Corps qui n'est pas du JSON</option>
      </select>
    </label>
    <div class="ligne">
      <label>Méthode
        <select id="methode">
          <option>GET</option>
          <option>POST</option>
        </select>
      </label>
      <label class="large">Chemin <input id="chemin" value="/api/projets"></label>
    </div>
    <label>Corps de la requête (JSON)
      <textarea id="corps" rows="4" spellcheck="false"></textarea>
    </label>
    <button type="submit">Envoyer au serveur</button>
  </form>
  <h2>Réponse</h2>
  <div id="reponse" aria-live="polite">
    <p id="statut">Aucune requête envoyée.</p>
    <pre id="json"></pre>
  </div>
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
.aide { color: #4b5563; margin: 0 0 1rem; }
form { display: grid; gap: 0.75rem; }
.ligne { display: flex; gap: 0.75rem; }
.large { flex: 1; }
label { display: grid; gap: 0.25rem; font-weight: 600; }
input, select, textarea { font: inherit; padding: 0.4rem; border: 1px solid #6b7280; border-radius: 6px; }
textarea, pre { font-family: ui-monospace, monospace; font-size: 0.9rem; }
button {
  justify-self: start;
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 6px;
  background: #1d4ed8;
  color: #ffffff;
  font: inherit;
  cursor: pointer;
}
#statut { font-weight: 700; margin: 0 0 0.5rem; }
.succes { color: #166534; }
.echec { color: #b91c1c; }
pre {
  margin: 0;
  padding: 0.75rem;
  background: #f3f4f6;
  border-radius: 6px;
  white-space: pre-wrap;
}`,
  '/script.ts': `// ===== Types échangés entre le client et le serveur =====
interface Requete {
  methode: 'GET' | 'POST';
  chemin: string;
  corps: string; // le texte brut envoyé, comme sur le réseau
}

interface Reponse {
  statut: number;
  donnees: unknown;
}

// ===== MODÈLE : les données et les fonctions qui y accèdent =====
interface Projet { id: number; titre: string; annee: number }
interface Commentaire { id: number; projetId: number; auteur: string; texte: string }

const projets: Projet[] = [
  { id: 1, titre: 'Portfolio', annee: 2025 },
  { id: 2, titre: 'Blog tech', annee: 2026 },
];
const commentaires: Commentaire[] = [];
let prochainId = 1;

function trouverProjet(id: number): Projet | undefined {
  return projets.find((p) => p.id === id);
}

function ajouterCommentaire(projetId: number, auteur: string, texte: string): Commentaire {
  const commentaire = { id: prochainId++, projetId, auteur, texte };
  commentaires.push(commentaire);
  return commentaire;
}

// ===== VALIDATION : ne jamais croire ce qui arrive du client =====
type Resultat<T> = { ok: true; valeur: T } | { ok: false; erreurs: string[] };

function validerCommentaire(corps: unknown): Resultat<{ auteur: string; texte: string }> {
  if (typeof corps !== 'object' || corps === null) {
    return { ok: false, erreurs: ['corps JSON attendu'] };
  }
  const erreurs: string[] = [];
  const auteur = 'auteur' in corps && typeof corps.auteur === 'string' ? corps.auteur.trim() : '';
  const texte = 'texte' in corps && typeof corps.texte === 'string' ? corps.texte.trim() : '';
  if (auteur === '') erreurs.push('auteur : obligatoire');
  if (auteur.length > 40) erreurs.push('auteur : 40 caractères au plus');
  if (texte.length < 3) erreurs.push('texte : 3 caractères au moins');
  if (texte.length > 500) erreurs.push('texte : 500 caractères au plus');
  if (erreurs.length > 0) return { ok: false, erreurs };
  return { ok: true, valeur: { auteur, texte } };
}

// ===== CONTRÔLEUR : une fonction par route =====
type Parametres = Record<string, string>;
type Gestionnaire = (params: Parametres, corps: unknown) => Reponse;

const liste: Gestionnaire = () => ({ statut: 200, donnees: projets });

const detail: Gestionnaire = (params) => {
  const projet = trouverProjet(Number(params.id));
  if (!projet) return { statut: 404, donnees: { erreur: 'Projet introuvable' } };
  const siens = commentaires.filter((c) => c.projetId === projet.id);
  return { statut: 200, donnees: { ...projet, commentaires: siens } };
};

const commenter: Gestionnaire = (params, corps) => {
  const projet = trouverProjet(Number(params.id));
  if (!projet) return { statut: 404, donnees: { erreur: 'Projet introuvable' } };
  const resultat = validerCommentaire(corps);
  if (!resultat.ok) return { statut: 400, donnees: { erreurs: resultat.erreurs } };
  const { auteur, texte } = resultat.valeur;
  return { statut: 201, donnees: ajouterCommentaire(projet.id, auteur, texte) };
};

// ===== ROUTEUR : méthode + chemin → gestionnaire =====
const routes: { methode: string; motif: string; gestionnaire: Gestionnaire }[] = [
  { methode: 'GET', motif: '/api/projets', gestionnaire: liste },
  { methode: 'GET', motif: '/api/projets/:id', gestionnaire: detail },
  { methode: 'POST', motif: '/api/projets/:id/commentaires', gestionnaire: commenter },
];

// Compare '/api/projets/:id' à '/api/projets/2' et renvoie { id: '2' }, ou null
function correspond(motif: string, chemin: string): Parametres | null {
  const attendus = motif.split('/');
  const recus = chemin.split('/');
  if (attendus.length !== recus.length) return null;
  const params: Parametres = {};
  for (let i = 0; i < attendus.length; i++) {
    if (attendus[i].startsWith(':')) params[attendus[i].slice(1)] = recus[i];
    else if (attendus[i] !== recus[i]) return null;
  }
  return params;
}

function serveur(requete: Requete): Reponse {
  console.log('[serveur]', requete.methode, requete.chemin);
  // Comme express.json() : un corps illisible est refusé avant d'atteindre la route
  let corps: unknown = undefined;
  if (requete.corps.trim() !== '') {
    try {
      corps = JSON.parse(requete.corps);
    } catch {
      console.log('[serveur] corps illisible → 400');
      return { statut: 400, donnees: { erreur: 'JSON illisible' } };
    }
  }
  for (const route of routes) {
    if (route.methode !== requete.methode) continue;
    const params = correspond(route.motif, requete.chemin);
    if (params) return route.gestionnaire(params, corps);
  }
  return { statut: 404, donnees: { erreur: 'Route inconnue' } };
}

// ===== CLIENT : le formulaire joue le rôle de fetch =====
const exemples: Requete[] = [
  { methode: 'GET', chemin: '/api/projets', corps: '' },
  { methode: 'GET', chemin: '/api/projets/2', corps: '' },
  { methode: 'GET', chemin: '/api/projets/9', corps: '' },
  { methode: 'POST', chemin: '/api/projets/2/commentaires', corps: '{ "auteur": "Léa", "texte": "Très clair !" }' },
  { methode: 'POST', chemin: '/api/projets/2/commentaires', corps: '{ "auteur": "   ", "texte": 42 }' },
  { methode: 'POST', chemin: '/api/projets/2/commentaires', corps: 'auteur=Léa&texte=Bravo' },
];

const form = document.querySelector<HTMLFormElement>('#requete')!;
const choixExemple = document.querySelector<HTMLSelectElement>('#exemple')!;
const champMethode = document.querySelector<HTMLSelectElement>('#methode')!;
const champChemin = document.querySelector<HTMLInputElement>('#chemin')!;
const champCorps = document.querySelector<HTMLTextAreaElement>('#corps')!;
const statut = document.querySelector<HTMLParagraphElement>('#statut')!;
const json = document.querySelector<HTMLPreElement>('#json')!;

choixExemple.addEventListener('change', () => {
  const exemple = exemples[Number(choixExemple.value)];
  champMethode.value = exemple.methode;
  champChemin.value = exemple.chemin;
  champCorps.value = exemple.corps;
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const reponse = serveur({
    methode: champMethode.value === 'POST' ? 'POST' : 'GET',
    chemin: champChemin.value.trim(),
    corps: champCorps.value,
  });
  console.log('[serveur] →', reponse.statut);
  statut.textContent = 'Statut ' + reponse.statut;
  statut.className = reponse.statut < 400 ? 'succes' : 'echec';
  json.textContent = JSON.stringify(reponse.donnees, null, 2);
});`,
};

/** L'ordre des routes : /api/projets/recents capturé par /api/projets/:id */
export const quizOrdre = `// src/server.ts
const projets = [
  { id: 1, titre: 'Portfolio', annee: 2025 },
  { id: 2, titre: 'Blog tech', annee: 2026 },
];

app.get('/api/projets/:id', (req, res) => {
  const projet = projets.find((p) => p.id === Number(req.params.id));
  if (!projet) {
    res.status(404).json({ erreur: 'Projet introuvable' });
    return;
  }
  res.json(projet);
});

app.get('/api/projets/recents', (req, res) => {
  res.json(projets.filter((p) => p.annee === 2026));
});

// Le client demande : GET /api/projets/recents`;

/** fetch sans en-tête Content-Type : express.json() ne lit pas le corps */
export const quizContentType = `// Côté client (dans la page)
const reponse = await fetch('/api/projets/1/commentaires', {
  method: 'POST',
  body: JSON.stringify({ auteur: 'Léa', texte: 'Bravo !' }),
});
console.log(reponse.status, await reponse.json());

// Côté serveur : app.use(express.json()) est bien présent,
// et la route est celle du chapitre (validerCommentaire, puis 201).`;
