// Code des exemples interactifs de la page `04-specialisation/01-front-profondeur/04-design-systems.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Design system — composant Button avec variantes */
export const playground1: Record<string, string> = {
  '/App.tsx': `import type { CSSProperties, ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'danger';
type Size = 'sm' | 'md' | 'lg';

const variants: Record<Variant, CSSProperties> = {
  primary: { background: '#2563eb', color: 'white', border: 'none' },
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
        <h2>Variantes</h2>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="danger">Danger</Button>
        </div>
      </div>
      <div>
        <h2>Tailles</h2>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
        </div>
      </div>
      <div>
        <h2>États</h2>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Button>Normal</Button>
          <Button disabled>Disabled</Button>
        </div>
      </div>
      <div>
        <h2>Combinaisons</h2>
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

/** Des props booléennes qui se contredisent */
export const quiz2 = `interface BoutonProps {
  isPrimary?: boolean;
  isDanger?: boolean;
  isGhost?: boolean;
  children: ReactNode;
}

function Bouton({ isPrimary, isDanger, isGhost, children }: BoutonProps) {
  const fond = isGhost ? 'transparent'
    : isPrimary ? 'bleu'
    : isDanger ? 'rouge'
    : 'gris';
  return <button className={'fond-' + fond}>{children}</button>;
}

// Quelque part dans la page « Mon compte » :
<Bouton isPrimary isDanger>Supprimer mon compte</Bouton>`;

/** Tokens primitifs et sémantiques, thème clair et sombre */
export const playground2: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <main class="page">
    <div class="barre">
      <h1>Réservation de salle</h1>
      <button id="theme" class="bouton bouton--secondaire" type="button">Thème sombre</button>
    </div>
    <article class="carte">
      <h2>Salle B204 — mardi 14 h</h2>
      <p>Capacité : 24 places. Vidéoprojecteur et tableau blanc.</p>
      <div class="actions">
        <button class="bouton bouton--primaire" type="button">Réserver</button>
        <button class="bouton bouton--secondaire" type="button">Voir le planning</button>
        <button class="bouton bouton--danger" type="button">Annuler ma réservation</button>
      </div>
    </article>
  </main>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `/* ===== 1. Tokens primitifs : la palette brute, sans signification ===== */
:root {
  --bleu-400: #60a5fa;
  --bleu-600: #2563eb;
  --rouge-400: #f87171;
  --rouge-700: #b91c1c;
  --gris-50: #f8fafc;
  --gris-200: #e2e8f0;
  --gris-600: #475569;
  --gris-800: #1e293b;
  --gris-900: #0f172a;
  --blanc: #ffffff;

  --espace-2: 0.5rem;
  --espace-4: 1rem;
  --espace-6: 1.5rem;
  --rayon: 6px;
}

/* ===== 2. Tokens sémantiques : le rôle de chaque couleur ===== */
:root {
  --couleur-fond: var(--gris-50);
  --couleur-surface: var(--blanc);
  --couleur-texte: var(--gris-900);
  --couleur-texte-discret: var(--gris-600);
  --couleur-bordure: var(--gris-200);
  --couleur-action: var(--bleu-600);
  --couleur-action-texte: var(--blanc);
  --couleur-danger: var(--rouge-700);
  --couleur-danger-texte: var(--blanc);
}

/* Le thème sombre ne redéfinit QUE les tokens sémantiques */
:root[data-theme="sombre"] {
  --couleur-fond: var(--gris-900);
  --couleur-surface: var(--gris-800);
  --couleur-texte: var(--gris-50);
  --couleur-texte-discret: var(--gris-200);
  --couleur-bordure: var(--gris-600);
  --couleur-action: var(--bleu-400);
  --couleur-action-texte: var(--gris-900);
  --couleur-danger: var(--rouge-400);
  --couleur-danger-texte: var(--gris-900);
}

/* ===== 3. Composants : ils n'utilisent que des tokens sémantiques ===== */
body {
  margin: 0;
  font-family: system-ui, sans-serif;
  background: var(--couleur-fond);
  color: var(--couleur-texte);
}
.page { max-width: 40rem; margin: 0 auto; padding: var(--espace-6) var(--espace-4); }
.barre { display: flex; justify-content: space-between; align-items: center; gap: var(--espace-4); }
h1 { font-size: 1.3rem; }
.carte {
  background: var(--couleur-surface);
  border: 1px solid var(--couleur-bordure);
  border-radius: var(--rayon);
  padding: var(--espace-4);
}
.carte p { color: var(--couleur-texte-discret); }
.actions { display: flex; flex-wrap: wrap; gap: var(--espace-2); }

.bouton {
  font: inherit;
  padding: var(--espace-2) var(--espace-4);
  border-radius: var(--rayon);
  border: 1px solid transparent;
  cursor: pointer;
}
.bouton:focus-visible { outline: 3px solid var(--couleur-action); outline-offset: 2px; }
.bouton--primaire { background: var(--couleur-action); color: var(--couleur-action-texte); }
.bouton--secondaire { background: transparent; color: var(--couleur-texte); border-color: var(--couleur-bordure); }
.bouton--danger { background: var(--couleur-danger); color: var(--couleur-danger-texte); }`,
  '/script.ts': `const boutonTheme = document.querySelector<HTMLButtonElement>('#theme')!;
const racine = document.documentElement;

boutonTheme.addEventListener('click', () => {
  const sombre = racine.dataset.theme === 'sombre';
  racine.dataset.theme = sombre ? 'clair' : 'sombre';
  boutonTheme.textContent = sombre ? 'Thème sombre' : 'Thème clair';
});`,
};
