// Code des exemples interactifs de la page `03-front-moderne/05-patterns-de-conception/05-patterns-du-web.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Container / Presentational + hooks personnalisés (useFetch, useLocalStorage) */
export const playground1: Record<string, string> = {
  '/App.tsx': `import { useEffect, useState } from 'react';

type Produit = { id: number; nom: string; prix: number };

// --- Faux serveur : en vrai, ce serait fetch(url).then((r) => r.json()) ---
const CATALOGUE: Produit[] = [
  { id: 1, nom: 'Casque audio', prix: 79 },
  { id: 2, nom: 'Clavier mécanique', prix: 119 },
  { id: 3, nom: 'Souris sans fil', prix: 35 },
  { id: 4, nom: 'Webcam HD', prix: 59 },
];
function fausseApi(url: string): Promise<unknown> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (url.includes('panne')) reject(new Error('503 — service indisponible'));
      else resolve(CATALOGUE);
    }, 800);
  });
}

// ===== HOOKS PERSONNALISÉS : de la logique réutilisable, sans affichage =====

type EtatRequete<T> =
  | { statut: 'chargement' }
  | { statut: 'succes'; donnees: T }
  | { statut: 'erreur'; message: string };

// Le chargeur est injecté : fausseApi ici, un vrai fetch en production
function useFetch<T>(url: string, charger: (url: string) => Promise<unknown> = fausseApi): EtatRequete<T> {
  const [etat, setEtat] = useState<EtatRequete<T>>({ statut: 'chargement' });

  useEffect(() => {
    let annule = false; // ignore une réponse arrivée après un changement d'URL
    setEtat({ statut: 'chargement' });
    charger(url)
      .then((donnees) => {
        if (!annule) setEtat({ statut: 'succes', donnees: donnees as T });
      })
      .catch((e: unknown) => {
        if (!annule) setEtat({ statut: 'erreur', message: e instanceof Error ? e.message : String(e) });
      });
    return () => { annule = true; };
  }, [url, charger]);

  return etat;
}

// Même signature que useState : [valeur, setValeur], setValeur acceptant aussi une fonction
function useLocalStorage<T>(cle: string, valeurInitiale: T): [T, (maj: T | ((actuel: T) => T)) => void] {
  const [valeur, setValeur] = useState<T>(() => {
    try {
      const brut = localStorage.getItem(cle);
      return brut === null ? valeurInitiale : (JSON.parse(brut) as T);
    } catch {
      return valeurInitiale;
    }
  });

  useEffect(() => {
    localStorage.setItem(cle, JSON.stringify(valeur));
  }, [cle, valeur]);

  return [valeur, setValeur];
}

// ===== COMPOSANTS DE PRÉSENTATION : des props en entrée, du JSX en sortie =====

type ListeProduitsProps = {
  produits: Produit[];
  favoris: number[];
  onBasculerFavori: (id: number) => void;
};

function ListeProduits({ produits, favoris, onBasculerFavori }: ListeProduitsProps) {
  return (
    <ul className="liste">
      {produits.map((p) => {
        const estFavori = favoris.includes(p.id);
        return (
          <li key={p.id}>
            <span>{p.nom}</span>
            <strong>{p.prix} €</strong>
            <button
              onClick={() => onBasculerFavori(p.id)}
              aria-pressed={estFavori}
              aria-label={(estFavori ? 'Retirer des favoris : ' : 'Ajouter aux favoris : ') + p.nom}
            >
              {estFavori ? '★' : '☆'}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function MessageErreur({ message }: { message: string }) {
  return <p className="erreur" role="alert">Impossible de charger le catalogue ({message}).</p>;
}

// ===== CONTAINER : il sait OÙ sont les données, pas COMMENT les afficher =====

function CatalogueContainer({ panne }: { panne: boolean }) {
  const etat = useFetch<Produit[]>(panne ? '/api/produits?panne' : '/api/produits');
  const [favoris, setFavoris] = useLocalStorage<number[]>('favoris', []);

  function basculerFavori(id: number): void {
    setFavoris((actuels) => (actuels.includes(id) ? actuels.filter((f) => f !== id) : [...actuels, id]));
  }

  switch (etat.statut) {
    case 'chargement':
      return <p className="info">Chargement…</p>;
    case 'erreur':
      return <MessageErreur message={etat.message} />;
    case 'succes':
      return (
        <>
          <ListeProduits produits={etat.donnees} favoris={favoris} onBasculerFavori={basculerFavori} />
          <p className="info">{favoris.length} favori(s), mémorisé(s) dans localStorage</p>
        </>
      );
  }
}

export default function App() {
  const [panne, setPanne] = useState(false);
  return (
    <main>
      <h1>Catalogue</h1>
      <label className="interrupteur">
        <input type="checkbox" checked={panne} onChange={(e) => setPanne(e.target.checked)} />
        Simuler une panne du serveur
      </label>
      <CatalogueContainer panne={panne} />
    </main>
  );
}`,
  '/styles.css': `body { font-family: system-ui, sans-serif; color: #1e293b; background: #f8fafc; }
main { max-width: 26rem; margin: 1.5rem auto; padding: 0 1rem; }
h1 { font-size: 1.3rem; }
.interrupteur { display: flex; gap: 0.5rem; font-size: 0.9rem; margin-bottom: 1rem; }
.liste { list-style: none; padding: 0; margin: 0; }
.liste li {
  display: flex; align-items: center; gap: 0.75rem;
  background: white; border: 1px solid #e2e8f0; border-radius: 0.5rem;
  padding: 0.6rem 0.8rem; margin-bottom: 0.4rem;
}
.liste span { flex: 1; }
.liste button { border: none; background: none; font-size: 1.3rem; cursor: pointer; color: #d97706; }
.info { font-size: 0.85rem; color: #64748b; }
.erreur { color: #b91c1c; background: #fef2f2; padding: 0.75rem; border-radius: 0.5rem; }`,
};

/** Middleware — un mini-pipeline de serveur */
export const playground2: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Pipeline de middlewares</h1>
  <p>Envoyez une requête et suivez-la à travers les couches :</p>
  <div class="boutons">
    <button data-chemin="/profil" data-jeton="">GET /profil (sans jeton)</button>
    <button data-chemin="/profil" data-jeton="Bearer secret">GET /profil (avec jeton)</button>
    <button data-chemin="/boum" data-jeton="Bearer secret">GET /boum (la route plante)</button>
  </div>
  <ol id="trace"></ol>
  <pre id="reponse"></pre>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body { font-family: system-ui, sans-serif; max-width: 34rem; margin: 1.5rem auto; padding: 0 1rem; color: #1e293b; }
h1 { font-size: 1.25rem; }
.boutons { display: flex; flex-wrap: wrap; gap: 0.5rem; }
button { padding: 0.45rem 0.7rem; font: inherit; font-size: 0.85rem; border: 1px solid #cbd5e1; border-radius: 0.4rem; background: white; cursor: pointer; }
#trace { font-family: ui-monospace, monospace; font-size: 0.85rem; background: #f1f5f9; padding: 0.75rem 0.75rem 0.75rem 2.25rem; border-radius: 0.5rem; }
#trace:empty { display: none; }
#reponse { background: #1e293b; color: #e2e8f0; padding: 0.75rem; border-radius: 0.5rem; white-space: pre-wrap; }
#reponse:empty { display: none; }`,
  '/script.ts': `type Requete = { methode: string; chemin: string; entetes: Record<string, string>; utilisateur?: string };
type Reponse = { statut: number; corps: unknown };
type Suivant = () => Promise<Reponse>;
type Middleware = (req: Requete, next: Suivant) => Promise<Reponse>;
type Gestionnaire = (req: Requete) => Promise<Reponse>;

const trace: string[] = []; // pour visualiser le trajet

// Le cœur du pattern : chaque middleware reçoit « la suite » sous forme de fonction
function composer(middlewares: Middleware[], gestionnaire: Gestionnaire): Gestionnaire {
  return (req) => {
    const appeler = (i: number): Promise<Reponse> => {
      const middleware = middlewares[i];
      return middleware ? middleware(req, () => appeler(i + 1)) : gestionnaire(req);
    };
    return appeler(0);
  };
}

const gestionErreurs: Middleware = async (req, next) => {
  trace.push('→ gestionErreurs');
  try {
    const reponse = await next();
    trace.push('← gestionErreurs');
    return reponse;
  } catch (erreur: unknown) {
    trace.push(\`⚠ gestionErreurs attrape : \${erreur instanceof Error ? erreur.message : erreur}\`);
    return { statut: 500, corps: { erreur: 'Erreur interne' } }; // on ne divulgue pas le détail
  }
};

const journal: Middleware = async (req, next) => {
  trace.push('→ journal');
  const debut = performance.now();
  const reponse = await next();
  trace.push(\`← journal : \${req.methode} \${req.chemin} → \${reponse.statut} (\${Math.round(performance.now() - debut)} ms)\`);
  return reponse;
};

const authentification: Middleware = async (req, next) => {
  trace.push('→ authentification');
  if (req.entetes['authorization'] !== 'Bearer secret') {
    trace.push('✋ authentification : pas de jeton valide, on s\\'arrête là');
    return { statut: 401, corps: { erreur: 'Non authentifié' } }; // next() n'est PAS appelé
  }
  req.utilisateur = 'alice';
  const reponse = await next();
  trace.push('← authentification');
  return reponse;
};

// La route elle-même ne s'occupe que de son métier
const routes: Gestionnaire = async (req) => {
  trace.push(\`● route \${req.chemin}\`);
  await new Promise((r) => setTimeout(r, 150)); // simule un accès à la base
  if (req.chemin === '/boum') throw new Error('base de données injoignable');
  return { statut: 200, corps: { message: \`Bonjour \${req.utilisateur}\` } };
};

// L'ordre du tableau = l'ordre de traversée. Essayez de mettre gestionErreurs en dernier !
const app = composer([gestionErreurs, journal, authentification], routes);

// --- Interface du playground ---
const listeTrace = document.querySelector<HTMLOListElement>('#trace')!;
const sortie = document.querySelector<HTMLPreElement>('#reponse')!;

document.querySelectorAll<HTMLButtonElement>('.boutons button').forEach((bouton) => {
  bouton.addEventListener('click', async () => {
    trace.length = 0;
    const jeton = bouton.dataset.jeton ?? '';
    const req: Requete = {
      methode: 'GET',
      chemin: bouton.dataset.chemin ?? '/',
      entetes: jeton ? { authorization: jeton } : {},
    };
    const reponse = await app(req);
    listeTrace.innerHTML = trace.map((ligne) => \`<li>\${ligne}</li>\`).join('');
    sortie.textContent = \`HTTP \${reponse.statut}\\n\${JSON.stringify(reponse.corps, null, 2)}\`;
  });
});`,
};

/** Quiz — l'ordre d'exécution « en oignon » */
export const quiz1 = `type Suivant = () => Promise<void>;
type Middleware = (next: Suivant) => Promise<void>;

const a: Middleware = async (next) => {
  console.log('A avant');
  await next();
  console.log('A après');
};
const b: Middleware = async (next) => {
  console.log('B avant');
  await next();
  console.log('B après');
};
const route = async (): Promise<void> => console.log('route');

// Équivalent de composer([a, b], route)
await a(() => b(route));`;

/** Quiz — un reducer qui mute l'état */
export const quiz2 = `type EtatPanier = { lignes: string[] };
type Action = { type: 'ajouter'; nom: string };

function panierReducer(etat: EtatPanier, action: Action): EtatPanier {
  etat.lignes.push(action.nom);
  return etat;
}

const avant: EtatPanier = { lignes: ['Casque'] };
const apres = panierReducer(avant, { type: 'ajouter', nom: 'Câble' });

console.log(apres === avant, avant.lignes.length);`;
