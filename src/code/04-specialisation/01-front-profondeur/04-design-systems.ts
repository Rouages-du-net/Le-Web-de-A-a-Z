// Code des exemples interactifs de la page `04-specialisation/01-front-profondeur/04-design-systems.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Design system — composant Button avec variantes */
export const playground1: Record<string, string> = {
  '/App.tsx': `import type { CSSProperties, ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'danger';
type Size = 'sm' | 'md' | 'lg';

const variants: Record<Variant, CSSProperties> = {
  primary: { background: '#3b82f6', color: 'white', border: 'none' },
  secondary: { background: 'white', color: '#1f2937', border: '1px solid #cbd5e1' },
  danger: { background: '#dc2626', color: 'white', border: 'none' },
};

const sizes: Record<Size, CSSProperties> = {
  sm: { padding: '0.3rem 0.6rem', fontSize: '0.8rem' },
  md: { padding: '0.5rem 1rem', fontSize: '0.9rem' },
  lg: { padding: '0.7rem 1.5rem', fontSize: '1.1rem' },
};

interface ButtonProps {
  variant?: Variant;
  size?: Size;
  disabled?: boolean;
  children: ReactNode;
  onClick?: () => void;
}

function Button({ variant = 'primary', size = 'md', disabled = false, children, onClick }: ButtonProps) {
  const v = variants[variant];
  const s = sizes[size];
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        ...v, ...s,
        borderRadius: 6,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        fontFamily: 'system-ui',
        transition: 'opacity 0.2s',
      }}
    >
      {children}
    </button>
  );
}

export default function App() {
  return (
    <div style={{ fontFamily: 'system-ui', padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <h1>Design System — Button</h1>
      <div>
        <h3>Variantes</h3>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="danger">Danger</Button>
        </div>
      </div>
      <div>
        <h3>Tailles</h3>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
        </div>
      </div>
      <div>
        <h3>États</h3>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Button>Normal</Button>
          <Button disabled>Disabled</Button>
        </div>
      </div>
      <div>
        <h3>Combinaisons</h3>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <Button variant="danger" size="sm">Supprimer</Button>
          <Button variant="secondary" size="lg">Annuler</Button>
          <Button variant="primary" size="lg">Confirmer</Button>
        </div>
      </div>
    </div>
  );
}`
};

/** Combien de combinaisons visuelles différentes ce bouton peut-il avoir ? */
export const quiz1 = `// Composant Button avec ces props :
// variant: 'primary' | 'secondary' | 'danger'
// size: 'sm' | 'md' | 'lg'
// disabled: boolean
// children: ReactNode`;
