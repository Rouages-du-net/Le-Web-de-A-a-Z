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
