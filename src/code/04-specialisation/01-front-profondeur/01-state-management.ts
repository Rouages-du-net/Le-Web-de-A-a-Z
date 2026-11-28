// Code des exemples interactifs de la page `04-specialisation/01-front-profondeur/01-state-management.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Panier d'achat — état partagé sans prop drilling */
export const playground1: Record<string, string> = {
  '/App.tsx': `import { useState, createContext, useContext } from 'react';
import type { ReactNode } from 'react';

interface Product {
  id: number;
  name: string;
  price: number;
  emoji: string;
}

interface CartContextValue {
  items: Product[];
  addItem: (product: Product) => void;
  removeItem: (id: number) => void;
  total: number;
}

// STORE simplifié (même principe que Zustand)
const CartContext = createContext<CartContextValue | null>(null);

function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Product[]>([]);
  const addItem = (product: Product) => setItems(prev => [...prev, product]);
  const removeItem = (id: number) => setItems(prev => prev.filter(i => i.id !== id));
  const total = items.reduce((sum, i) => sum + i.price, 0);
  return (
    <CartContext.Provider value={{ items, addItem, removeItem, total }}>
      {children}
    </CartContext.Provider>
  );
}
function useCart(): CartContextValue {
  const cart = useContext(CartContext);
  if (!cart) throw new Error('useCart doit être utilisé dans <CartProvider>');
  return cart;
}

// HEADER — lit le panier (pas de props !)
function Header() {
  const { items, total } = useCart();
  return (
    <header style={{ background: '#1e293b', color: 'white', padding: '1rem', display: 'flex', justifyContent: 'space-between' }}>
      <strong>MonShop</strong>
      <span>🛒 {items.length} article(s) — {total.toFixed(2)}€</span>
    </header>
  );
}

// PRODUIT — écrit dans le panier (pas de props !)
function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  return (
    <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 8, padding: '1rem', textAlign: 'center' }}>
      <div style={{ fontSize: '2rem' }}>{product.emoji}</div>
      <strong>{product.name}</strong>
      <div style={{ color: '#3b82f6', fontWeight: 'bold' }}>{product.price}€</div>
      <button onClick={() => addItem(product)}
        style={{ marginTop: '0.5rem', padding: '0.4rem 0.8rem', background: '#3b82f6', color: 'white', border: 'none', borderRadius: 6, cursor: 'pointer' }}>
        Ajouter
      </button>
    </div>
  );
}

const products: Product[] = [
  { id: 1, name: 'Clavier', price: 49, emoji: '⌨️' },
  { id: 2, name: 'Souris', price: 29, emoji: '🖱️' },
  { id: 3, name: 'Écran', price: 299, emoji: '🖥️' },
];

export default function App() {
  return (
    <CartProvider>
      <div style={{ fontFamily: 'system-ui', background: '#f8fafc', minHeight: '100vh' }}>
        <Header />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', padding: '1.5rem', maxWidth: '40rem', margin: '0 auto' }}>
          {products.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      </div>
    </CartProvider>
  );
}`
};

/** Comment Composant B sait-il que items a changé ? */
export const quiz1 = `// Zustand store
interface Product { id: number; name: string; price: number }

interface CartState {
  items: Product[];
  addItem: (item: Product) => void;
}

const useCartStore = create<CartState>()((set) => ({
  items: [],
  addItem: (item) => set((state) => ({
    items: [...state.items, item]
  })),
}));

// Composant A appelle addItem
// Composant B lit items
// Les deux composants sont dans des branches différentes de l'arbre`;

/** Un store maison en 30 lignes, branché sur React avec useSyncExternalStore */
export const playground2: Record<string, string> = {
  '/App.tsx': `import { useSyncExternalStore } from 'react';

// ---------- 1. Le store : un état, des abonnés, une façon de le modifier ----------
interface Store<T> {
  getState: () => T;
  setState: (maj: (etat: T) => Partial<T>) => void;
  subscribe: (ecouteur: () => void) => () => void;
}

function creerStore<T extends object>(etatInitial: T): Store<T> {
  let etat = etatInitial;
  const ecouteurs = new Set<() => void>();
  return {
    getState: () => etat,
    setState: (maj) => {
      etat = { ...etat, ...maj(etat) }; // nouvel objet : jamais de mutation
      ecouteurs.forEach((ecouteur) => ecouteur());
    },
    subscribe: (ecouteur) => {
      ecouteurs.add(ecouteur);
      return () => { ecouteurs.delete(ecouteur); };
    },
  };
}

// ---------- 2. Le hook : lire une partie du store depuis un composant ----------
function useStore<T, S>(store: Store<T>, selecteur: (etat: T) => S): S {
  return useSyncExternalStore(store.subscribe, () => selecteur(store.getState()));
}

// ---------- 3. Le store du panier et ses actions ----------
interface Produit { id: number; nom: string; prix: number }
interface Ligne { produit: Produit; quantite: number }
interface EtatPanier { lignes: Ligne[]; codePromo: string }

const panier = creerStore<EtatPanier>({ lignes: [], codePromo: '' });

function ajouter(produit: Produit) {
  panier.setState((etat) => {
    const existe = etat.lignes.some((l) => l.produit.id === produit.id);
    return {
      lignes: existe
        ? etat.lignes.map((l) => l.produit.id === produit.id ? { ...l, quantite: l.quantite + 1 } : l)
        : [...etat.lignes, { produit, quantite: 1 }],
    };
  });
}

function vider() {
  panier.setState(() => ({ lignes: [] }));
}

// ---------- 4. Les composants : chacun ne lit que ce dont il a besoin ----------
function Entete() {
  // Sélecteur qui renvoie un nombre : Entete ne se re-rend que si ce nombre change.
  const nbArticles = useStore(panier, (e) => e.lignes.reduce((n, l) => n + l.quantite, 0));
  console.log('rendu : Entete');
  return <header style={{ background: '#1e293b', color: 'white', padding: '0.8rem 1rem' }}>
    <strong>MonShop</strong> — panier : {nbArticles} article(s)
  </header>;
}

function Resume() {
  const lignes = useStore(panier, (e) => e.lignes);
  console.log('rendu : Resume');
  const total = lignes.reduce((t, l) => t + l.produit.prix * l.quantite, 0);
  return <section style={{ padding: '0 1rem' }}>
    <h2 style={{ fontSize: '1.1rem' }}>Votre panier</h2>
    {lignes.length === 0 ? <p>Panier vide.</p> : <ul>
      {lignes.map((l) => <li key={l.produit.id}>{l.produit.nom} × {l.quantite}</li>)}
    </ul>}
    <p><strong>Total : {total} €</strong></p>
    <button onClick={vider}>Vider le panier</button>
  </section>;
}

function ChampPromo() {
  const code = useStore(panier, (e) => e.codePromo);
  console.log('rendu : ChampPromo');
  return <label style={{ display: 'block', padding: '0 1rem' }}>
    Code promo :{' '}
    <input value={code} onChange={(ev) => panier.setState(() => ({ codePromo: ev.target.value }))} />
  </label>;
}

const catalogue: Produit[] = [
  { id: 1, nom: 'Clavier', prix: 49 },
  { id: 2, nom: 'Souris', prix: 29 },
  { id: 3, nom: 'Écran', prix: 299 },
];

export default function App() {
  return (
    <div style={{ fontFamily: 'system-ui' }}>
      <Entete />
      <div style={{ display: 'flex', gap: '0.5rem', padding: '1rem' }}>
        {catalogue.map((p) => <button key={p.id} onClick={() => ajouter(p)}>Ajouter {p.nom}</button>)}
      </div>
      <Resume />
      <ChampPromo />
      <p style={{ padding: '0 1rem', color: '#475569', fontSize: '0.85rem' }}>
        Ouvrez la console : tapez un code promo et regardez quels composants se re-rendent.
      </p>
    </div>
  );
}`,
};

/** Mutation directe contre setState */
export const quiz2 = `// Le store maison du playground ci-dessus
const panier = creerStore({ articles: [] as string[] });

let notifications = 0;
panier.subscribe(() => notifications++);

// 1. Mutation directe de l'état
panier.getState().articles.push('Clavier');

// 2. Mise à jour par setState, avec un nouveau tableau
panier.setState((etat) => ({ articles: [...etat.articles, 'Souris'] }));

console.log(panier.getState().articles.length, notifications);`;
