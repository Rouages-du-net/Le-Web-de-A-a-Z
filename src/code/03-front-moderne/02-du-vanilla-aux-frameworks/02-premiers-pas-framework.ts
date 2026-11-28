// Code des exemples interactifs de la page `03-front-moderne/02-du-vanilla-aux-frameworks/02-premiers-pas-framework.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Premier composant React — compteur */
export const playground1: Record<string, string> = {
  '/App.tsx': `import { useState } from 'react';

export default function App() {
  const [count, setCount] = useState<number>(0);

  return (
    <div style={{ fontFamily: 'system-ui', padding: '2rem', textAlign: 'center' }}>
      <h1>Mon premier composant React</h1>
      <p style={{ fontSize: '3rem', fontWeight: 'bold', color: '#1e40af' }}>
        {count}
      </p>
      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
        <button
          onClick={() => setCount(count - 1)}
          style={{ fontSize: '1.5rem', padding: '0.5rem 1rem' }}
        >
          −
        </button>
        <button
          onClick={() => setCount(count + 1)}
          style={{ fontSize: '1.5rem', padding: '0.5rem 1rem' }}
        >
          +
        </button>
      </div>
      <button
        onClick={() => setCount(0)}
        style={{ marginTop: '1rem', padding: '0.5rem 1rem' }}
      >
        Réinitialiser
      </button>
    </div>
  );
}`
};
