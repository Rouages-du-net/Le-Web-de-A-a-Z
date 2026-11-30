// Code des exemples interactifs de la page `03-front-moderne/02-du-vanilla-aux-frameworks/04-etat-global.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Context React — thème clair/sombre sans prop drilling */
export const playground1: Record<string, string> = {
  '/App.tsx': `import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';

interface ThemeContextValue {
  dark: boolean;
  toggle: () => void;
}

// 1. CRÉER le context (avec une valeur par défaut typée)
const ThemeContext = createContext<ThemeContextValue>({ dark: false, toggle: () => {} });

// 2. PROVIDER — fournit la valeur à tout l'arbre
function ThemeProvider({ children }: { children: ReactNode }) {
  const [dark, setDark] = useState(false);
  return (
    // React 19 : le contexte s'utilise directement comme fournisseur
    // (les versions précédentes écrivaient <ThemeContext.Provider value={…}>)
    <ThemeContext value={{ dark, toggle: () => setDark(d => !d) }}>
      {children}
    </ThemeContext>
  );
}

// 3. CONSOMMER — n'importe où dans l'arbre, sans props
function Header() {
  const { dark, toggle } = useContext(ThemeContext);
  return (
    <header style={{
      background: dark ? '#0f172a' : '#1e293b',
      color: 'white', padding: '1rem',
      display: 'flex', justifyContent: 'space-between',
    }}>
      <strong>MonApp</strong>
      <button onClick={toggle} style={{
        background: 'none', border: '1px solid #64748b',
        color: 'white', padding: '0.3rem 0.8rem', borderRadius: 4, cursor: 'pointer',
      }}>
        {dark ? '☀️ Clair' : '🌙 Sombre'}
      </button>
    </header>
  );
}

interface CarteProps {
  titre: string;
  children: ReactNode;
}

function Carte({ titre, children }: CarteProps) {
  const { dark } = useContext(ThemeContext);
  return (
    <div style={{
      background: dark ? '#1e293b' : 'white',
      color: dark ? '#e2e8f0' : '#1f2937',
      border: '1px solid ' + (dark ? '#334155' : '#e2e8f0'),
      borderRadius: 8, padding: '1rem', marginBottom: '0.75rem',
    }}>
      <h2 style={{ margin: '0 0 0.5rem', fontSize: '1.1rem', color: dark ? '#93c5fd' : '#1e40af' }}>{titre}</h2>
      <p style={{ margin: 0 }}>{children}</p>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <div style={{ fontFamily: 'system-ui', minHeight: '100vh' }}>
        <Header />
        <main style={{ maxWidth: '30rem', margin: '1.5rem auto', padding: '0 1rem' }}>
          <Carte titre="Sans prop drilling">
            Header et Carte accèdent au thème via useContext — pas besoin de passer dark={'{dark}'} à travers 5 niveaux.
          </Carte>
          <Carte titre="Context = données ambiantes">
            Le thème, la langue, l'utilisateur connecté — ce sont des données dont toute l'app a besoin.
          </Carte>
        </main>
      </div>
    </ThemeProvider>
  );
}`
};

/** Qu'affiche le bouton du Header après trois clics ? */
export const quiz1 = `const ThemeContext = createContext({ dark: false, toggle: () => {} });

function ThemeProvider({ children }: { children: ReactNode }) {
  const [dark, setDark] = useState(false);
  return <ThemeContext value={{ dark, toggle: () => setDark((d) => !d) }}>{children}</ThemeContext>;
}

function Header() {
  const { dark, toggle } = useContext(ThemeContext);
  return <button onClick={toggle}>{dark ? 'Sombre' : 'Clair'}</button>;
}

export default function App() {
  return (
    <>
      <Header />
      <ThemeProvider>
        <main>Contenu</main>
      </ThemeProvider>
    </>
  );
}
// On clique trois fois sur le bouton du Header.`;

/** Deux compteurs : que montrent-ils ? */
export const quiz2 = `function Compteur() {
  const [n, setN] = useState(0);
  return <button onClick={() => setN(n + 1)}>{n}</button>;
}

export default function App() {
  return (
    <>
      <Compteur />
      <Compteur />
    </>
  );
}
// On clique deux fois sur le PREMIER bouton.`;

/** Exercice — supprimer le prop drilling de la langue */
export const playground2: Record<string, string> = {
  '/App.tsx': `import { useState } from 'react';

type Langue = 'fr' | 'en';

const textes = {
  fr: { bonjour: 'Bonjour', panier: 'Votre panier est vide.' },
  en: { bonjour: 'Hello', panier: 'Your cart is empty.' },
};

// Salutation et Panier sont les SEULS composants qui utilisent la langue…
function Salutation({ langue }: { langue: Langue }) {
  return <strong>{textes[langue].bonjour}, Alice</strong>;
}

// … mais Header et Layout doivent la transporter
function Header({ langue }: { langue: Langue }) {
  return (
    <header style={{ background: '#1e293b', color: 'white', padding: '1rem' }}>
      <Salutation langue={langue} />
    </header>
  );
}

function Layout({ langue }: { langue: Langue }) {
  return (
    <div style={{ fontFamily: 'system-ui' }}>
      <Header langue={langue} />
      <main style={{ padding: '1rem' }}>
        <Panier langue={langue} />
      </main>
    </div>
  );
}

function Panier({ langue }: { langue: Langue }) {
  return <p>{textes[langue].panier}</p>;
}

export default function App() {
  const [langue, setLangue] = useState<Langue>('fr');
  return (
    <>
      <label style={{ display: 'block', padding: '1rem', fontFamily: 'system-ui' }}>
        Langue{' '}
        <select value={langue} onChange={(e) => setLangue(e.target.value as Langue)}>
          <option value="fr">Français</option>
          <option value="en">English</option>
        </select>
      </label>
      <Layout langue={langue} />
    </>
  );
}`,
};
