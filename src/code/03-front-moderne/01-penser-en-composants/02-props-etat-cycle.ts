// Code des exemples interactifs de la page `03-front-moderne/01-penser-en-composants/02-props-etat-cycle.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Props + État en React — UserCard */
export const playground1: Record<string, string> = {
  '/App.tsx': `import { useState } from 'react';

interface UserCardProps {
  name: string;
  role: string;
}

// COMPOSANT avec PROPS (lecture seule)
function UserCard({ name, role }: UserCardProps) {
  // ÉTAT LOCAL (peut changer)
  const [likes, setLikes] = useState(0);

  return (
    <div style={{
      background: 'white',
      border: '1px solid #e2e8f0',
      borderRadius: 8,
      padding: '1rem',
      marginBottom: '0.75rem',
    }}>
      <strong style={{ color: '#1e40af' }}>{name}</strong>
      <span style={{ color: '#6b7280' }}> — {role}</span>
      <div style={{ marginTop: '0.5rem' }}>
        <button onClick={() => setLikes(likes + 1)}>
          ❤️ {likes}
        </button>
      </div>
    </div>
  );
}

// APP — passe des PROPS à chaque UserCard
export default function App() {
  return (
    <div style={{ fontFamily: 'system-ui', padding: '1.5rem', background: '#f8fafc' }}>
      <h1>L'équipe</h1>
      <UserCard name="Alice" role="dev front" />
      <UserCard name="Bob" role="dev back" />
      <UserCard name="Charlie" role="designer" />
      <p style={{ color: '#6b7280', fontSize: '0.85rem' }}>
        Chaque carte a son propre compteur de likes (état local).
        Le nom et le rôle viennent du parent (props).
      </p>
    </div>
  );
}`
};

/** Que se passe-t-il si on oublie le démontage (clearInterval) ? */
export const quiz1 = `// Composant "Timer" (pseudo-code)
// - Affiche un compteur qui s'incrémente chaque seconde
// - Se nettoie quand il disparaît

// Montage : démarrer setInterval
// Mise à jour : re-rendre le compteur
// Démontage : clearInterval`;
