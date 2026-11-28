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
    <ThemeContext.Provider value={{ dark, toggle: () => setDark(d => !d) }}>
      {children}
    </ThemeContext.Provider>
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

interface CardProps {
  title: string;
  children: ReactNode;
}

function Card({ title, children }: CardProps) {
  const { dark } = useContext(ThemeContext);
  return (
    <div style={{
      background: dark ? '#1e293b' : 'white',
      color: dark ? '#e2e8f0' : '#1f2937',
      border: '1px solid ' + (dark ? '#334155' : '#e2e8f0'),
      borderRadius: 8, padding: '1rem', marginBottom: '0.75rem',
    }}>
      <h3 style={{ margin: '0 0 0.5rem', color: dark ? '#93c5fd' : '#1e40af' }}>{title}</h3>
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
          <Card title="Sans prop drilling">
            Header et Card accèdent au thème via useContext — pas besoin de passer dark={'{dark}'} à travers 5 niveaux.
          </Card>
          <Card title="Context = données ambiantes">
            Le thème, la langue, l'utilisateur connecté — ce sont des données dont toute l'app a besoin.
          </Card>
        </main>
      </div>
    </ThemeProvider>
  );
}`
};
