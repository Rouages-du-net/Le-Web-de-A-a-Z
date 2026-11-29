// Code des exemples interactifs de la page `03-front-moderne/01-penser-en-composants/03-communication.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Props ↓ Events ↑ — liste de tâches React */
export const playground1: Record<string, string> = {
  '/App.tsx': `import { useState } from 'react';
import type { FormEvent } from 'react';

interface Todo {
  id: number;
  text: string;
  done: boolean;
}

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
}

// ENFANT — reçoit des props, émet des événements via callback
function TodoItem({ todo, onToggle, onDelete }: TodoItemProps) {
  return (
    <li style={{
      display: 'flex', alignItems: 'center', gap: '0.5rem',
      padding: '0.5rem', background: 'white', marginBottom: '0.25rem',
      borderRadius: 6, border: '1px solid #e2e8f0',
    }}>
      <input
        type="checkbox"
        checked={todo.done}
        onChange={() => onToggle(todo.id)}  // ↑ événement remonte
      />
      <span style={{
        flex: 1,
        textDecoration: todo.done ? 'line-through' : 'none',
        color: todo.done ? '#9ca3af' : '#1f2937',
      }}>
        {todo.text}
      </span>
      <button
        type="button"
        onClick={() => onDelete(todo.id)}  // ↑ événement remonte
        aria-label={'Supprimer « ' + todo.text + ' »'}
        style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
        🗑️
      </button>
    </li>
  );
}

// PARENT — possède l'état, passe les props ↓ et les callbacks ↓
export default function App() {
  const [todos, setTodos] = useState<Todo[]>([
    { id: 1, text: 'Comprendre les props', done: true },
    { id: 2, text: "Comprendre l'état", done: true },
    { id: 3, text: 'Comprendre la communication', done: false },
  ]);
  const [input, setInput] = useState('');

  const handleToggle = (id: number) => {
    // Mise à jour fonctionnelle : on part toujours de la liste courante
    setTodos(actuels => actuels.map(t => t.id === id ? { ...t, done: !t.done } : t));
  };

  const handleDelete = (id: number) => {
    setTodos(actuels => actuels.filter(t => t.id !== id));
  };

  const handleAdd = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!input.trim()) return;
    const text = input.trim();
    setTodos(actuels => [...actuels, { id: Date.now(), text, done: false }]);
    setInput('');
  };

  return (
    <div style={{ fontFamily: 'system-ui', maxWidth: '30rem', margin: '0 auto', padding: '1.5rem' }}>
      <h1>Todo — Props ↓ Events ↑</h1>
      <form onSubmit={handleAdd} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Nouvelle tâche..."
          style={{ flex: 1, padding: '0.5rem', borderRadius: 6, border: '1px solid #cbd5e1' }}
        />
        <button type="submit" style={{ padding: '0.5rem 1rem', background: '#3b82f6', color: 'white', border: 'none', borderRadius: 6 }}>
          Ajouter
        </button>
      </form>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {todos.map(todo => (
          <TodoItem
            key={todo.id}
            todo={todo}          // ↓ props descendent
            onToggle={handleToggle}  // ↓ callback descend
            onDelete={handleDelete}  // ↓ callback descend
          />
        ))}
      </ul>
      <p style={{ color: '#6b7280', fontSize: '0.85rem' }}>
        {todos.filter(t => !t.done).length} tâche(s) restante(s)
      </p>
    </div>
  );
}`
};

/** Quel composant modifie l'état (la liste de tâches) ? */
export const quiz1 = `// App contient une liste de tâches
// TodoList affiche les tâches
// TodoItem affiche une tâche + bouton supprimer

// Quand on clique "supprimer" dans TodoItem,
// qui doit modifier la liste ?`;

/** Remonter l'état — catalogue, recherche et panier de la boutique */
export const playground2: Record<string, string> = {
  '/App.tsx': `import { useState } from 'react';

interface Produit {
  id: string;
  nom: string;
  prix: number;  // en euros
}

// Le panier ne stocke que des quantités : id du produit → quantité.
type Panier = Record<string, number>;

const catalogue: Produit[] = [
  { id: 'sweat-mmi', nom: 'Sweat MMI', prix: 35 },
  { id: 'tote-bag', nom: 'Tote bag', prix: 12 },
  { id: 'mug-bde', nom: 'Mug du BDE', prix: 8 },
  { id: 'stickers', nom: 'Planche de stickers', prix: 4 },
];

function formaterPrix(prix: number): string {
  return prix.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });
}

// === ENFANT CONTRÔLÉ : il affiche la valeur reçue et signale chaque frappe ===
interface RechercheProps {
  valeur: string;
  onChange: (valeur: string) => void;
}

function Recherche({ valeur, onChange }: RechercheProps) {
  return (
    <label style={{ display: 'block', marginBottom: '1rem' }}>
      Rechercher{' '}
      <input type="search" value={valeur} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

// === ENFANT : reçoit un produit, signale « ajouter » ===
interface CarteProduitProps {
  produit: Produit;
  quantite: number;
  onAjouter: (id: string) => void;
}

function CarteProduit({ produit, quantite, onAjouter }: CarteProduitProps) {
  return (
    <li style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', padding: '0.5rem 0' }}>
      <span style={{ flex: 1 }}>{produit.nom} — {formaterPrix(produit.prix)}</span>
      {quantite > 0 && <span style={{ color: '#15803d' }}>× {quantite}</span>}
      <button type="button" onClick={() => onAjouter(produit.id)}>Ajouter</button>
    </li>
  );
}

// === FRÈRE : lit le même panier, ne le modifie que via onVider ===
interface ResumePanierProps {
  produits: Produit[];
  panier: Panier;
  onVider: () => void;
}

function ResumePanier({ produits, panier, onVider }: ResumePanierProps) {
  // Tout est dérivé du panier : rien n'est stocké en double.
  const lignes = produits.filter((p) => (panier[p.id] ?? 0) > 0);
  const nbArticles = lignes.reduce((somme, p) => somme + panier[p.id], 0);
  const total = lignes.reduce((somme, p) => somme + p.prix * panier[p.id], 0);

  return (
    <aside style={{ background: '#f1f5f9', borderRadius: 8, padding: '1rem', marginTop: '1rem' }}>
      <h2 style={{ fontSize: '1.1rem', marginTop: 0 }}>Panier</h2>
      {nbArticles === 0 ? (
        <p>Votre panier est vide.</p>
      ) : (
        <>
          <p>{nbArticles} article(s) — {formaterPrix(total)}</p>
          <button type="button" onClick={onVider}>Vider le panier</button>
        </>
      )}
    </aside>
  );
}

// === PARENT COMMUN : possède l'état, distribue valeurs et callbacks ===
export default function App() {
  const [recherche, setRecherche] = useState('');
  const [panier, setPanier] = useState<Panier>({});

  // Liste filtrée : dérivée de la recherche, pas stockée.
  const terme = recherche.trim().toLowerCase();
  const produitsAffiches = catalogue.filter((p) => p.nom.toLowerCase().includes(terme));

  function ajouterAuPanier(id: string) {
    setPanier((actuel) => ({ ...actuel, [id]: (actuel[id] ?? 0) + 1 }));
  }

  function viderPanier() {
    setPanier({});
  }

  return (
    <div style={{ fontFamily: 'system-ui', maxWidth: '30rem', margin: '0 auto', padding: '1.5rem' }}>
      <h1 style={{ fontSize: '1.3rem' }}>Boutique du BDE</h1>
      <Recherche valeur={recherche} onChange={setRecherche} />
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {produitsAffiches.map((produit) => (
          <CarteProduit
            key={produit.id}
            produit={produit}
            quantite={panier[produit.id] ?? 0}
            onAjouter={ajouterAuPanier}
          />
        ))}
      </ul>
      {produitsAffiches.length === 0 && <p>Aucun produit ne correspond.</p>}
      <ResumePanier produits={catalogue} panier={panier} onVider={viderPanier} />
    </div>
  );
}`
};

/** Quels messages la console affiche-t-elle après le clic ? */
export const quiz2 = `function App() {
  const [panier, setPanier] = useState<Panier>({});
  console.log('rendu App');

  return (
    <>
      <Catalogue
        onAjouter={(id) => setPanier((p) => ({ ...p, [id]: (p[id] ?? 0) + 1 }))}
      />
      <ResumePanier panier={panier} />
      <PiedDePage />
    </>
  );
}

// Catalogue, ResumePanier et PiedDePage commencent chacun
// par console.log('rendu Catalogue'), etc.
// La console est vidée, puis on clique une fois sur
// un bouton « Ajouter » de Catalogue.`;

/** Exercice : filtrer les réservations de salles */
export const playground3: Record<string, string> = {
  '/App.tsx': `import { useState } from 'react';

type Statut = 'confirmee' | 'en-attente' | 'annulee';
type Filtre = Statut | 'toutes';

interface Reservation {
  id: string;
  salle: string;
  creneau: string;
  statut: Statut;
}

const reservations: Reservation[] = [
  { id: 'r1', salle: 'TP 101', creneau: 'lundi 8 h – 10 h', statut: 'confirmee' },
  { id: 'r2', salle: 'TP 102', creneau: 'lundi 10 h – 12 h', statut: 'en-attente' },
  { id: 'r3', salle: 'Amphi B', creneau: 'mardi 14 h – 16 h', statut: 'annulee' },
  { id: 'r4', salle: 'TP 101', creneau: 'mercredi 8 h – 10 h', statut: 'confirmee' },
  { id: 'r5', salle: 'Studio vidéo', creneau: 'jeudi 13 h – 17 h', statut: 'en-attente' },
];

const libellesFiltre: Record<Filtre, string> = {
  toutes: 'Toutes',
  confirmee: 'Confirmées',
  'en-attente': 'En attente',
  annulee: 'Annulées',
};

const libellesStatut: Record<Statut, string> = {
  confirmee: 'confirmée',
  'en-attente': 'en attente',
  annulee: 'annulée',
};

// ❌ Le filtre garde son état pour lui : la liste ne peut pas le lire.
function FiltreStatut() {
  const [filtre, setFiltre] = useState<Filtre>('toutes');

  return (
    <label>
      Statut{' '}
      <select value={filtre} onChange={(e) => setFiltre(e.target.value as Filtre)}>
        {(Object.keys(libellesFiltre) as Filtre[]).map((cle) => (
          <option key={cle} value={cle}>{libellesFiltre[cle]}</option>
        ))}
      </select>
    </label>
  );
}

interface ListeReservationsProps {
  reservations: Reservation[];
}

function ListeReservations({ reservations }: ListeReservationsProps) {
  return (
    <ul>
      {reservations.map((r) => (
        <li key={r.id}>{r.salle} — {r.creneau} ({libellesStatut[r.statut]})</li>
      ))}
    </ul>
  );
}

export default function App() {
  // À faire : App doit posséder le filtre et le transmettre aux deux enfants.
  return (
    <main style={{ fontFamily: 'system-ui', padding: '1.5rem' }}>
      <h1 style={{ fontSize: '1.3rem' }}>Réservations de salles</h1>
      <FiltreStatut />
      <ListeReservations reservations={reservations} />
    </main>
  );
}`
};
