// Code des exemples interactifs de la page `03-front-moderne/01-penser-en-composants/02-props-etat-cycle.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Props + État en React — CarteMembre */
export const playground1: Record<string, string> = {
  '/App.tsx': `import { useState } from 'react';

interface CarteMembreProps {
  nom: string;
  poste: string;
}

// COMPOSANT avec PROPS (lecture seule)
function CarteMembre({ nom, poste }: CarteMembreProps) {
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
      <strong style={{ color: '#1e40af' }}>{nom}</strong>
      <span style={{ color: '#6b7280' }}> — {poste}</span>
      <div style={{ marginTop: '0.5rem' }}>
        {/* Mise à jour fonctionnelle : on part de la valeur courante */}
        <button type="button" onClick={() => setLikes((n) => n + 1)}>
          J'aime ({likes})
        </button>
      </div>
    </div>
  );
}

// APP — passe des PROPS à chaque CarteMembre
export default function App() {
  return (
    <div style={{ fontFamily: 'system-ui', padding: '1.5rem', background: '#f8fafc' }}>
      <h1>L'équipe</h1>
      <CarteMembre nom="Alice" poste="dev front" />
      <CarteMembre nom="Bob" poste="dev back" />
      <CarteMembre nom="Charlie" poste="designer" />
      <p style={{ color: '#6b7280', fontSize: '0.85rem' }}>
        Chaque carte a son propre compteur de « J'aime » (état local).
        Le nom et le rôle viennent du parent (props).
      </p>
    </div>
  );
}`
};

/** Que se passe-t-il si on oublie le démontage (clearInterval) ? */
export const quiz1 = `// Composant "Minuteur" (pseudo-code)
// - Affiche un compteur qui s'incrémente chaque seconde
// - Se nettoie quand il disparaît

// Montage : démarrer setInterval
// Mise à jour : re-rendre le compteur
// Démontage : clearInterval`;

/** Cycle de vie : un minuteur qui se synchronise avec setInterval */
export const playground2: Record<string, string> = {
  '/App.tsx': `import { useEffect, useState } from 'react';

interface CompteAReboursProps {
  dureeInitiale: number;  // en secondes
}

function CompteARebours({ dureeInitiale }: CompteAReboursProps) {
  const [secondes, setSecondes] = useState(dureeInitiale);

  // Synchronisation avec un système extérieur à React : le minuteur du navigateur.
  useEffect(() => {
    console.log('Effet : démarrage du minuteur');
    const id = setInterval(() => {
      setSecondes((s) => (s > 0 ? s - 1 : 0));  // mise à jour fonctionnelle
    }, 1000);

    // Nettoyage : appelé quand le composant disparaît de la page.
    return () => {
      console.log('Nettoyage : arrêt du minuteur');
      clearInterval(id);
    };
  }, []);  // tableau vide : se synchroniser une fois, au montage

  // État dérivé : calculé pendant le rendu, jamais stocké.
  const minutes = Math.floor(secondes / 60);
  const reste = String(secondes % 60).padStart(2, '0');
  const terminee = secondes === 0;

  return (
    <p style={{ fontSize: '1.25rem', fontVariantNumeric: 'tabular-nums' }}>
      {terminee ? "L'offre est terminée." : 'Fin de l’offre dans ' + minutes + ' min ' + reste + ' s'}
    </p>
  );
}

export default function App() {
  const [visible, setVisible] = useState(true);

  return (
    <div style={{ fontFamily: 'system-ui', padding: '1.5rem' }}>
      <h1 style={{ fontSize: '1.3rem' }}>Offre flash : sweat MMI à 28 €</h1>
      <button type="button" onClick={() => setVisible((v) => !v)}>
        {visible ? 'Masquer' : 'Afficher'} le minuteur
      </button>
      {visible && <CompteARebours dureeInitiale={90} />}
      <p style={{ color: '#6b7280', fontSize: '0.85rem' }}>
        Ouvrez la console, puis masquez et réaffichez le minuteur.
      </p>
    </div>
  );
}`
};

/** Qu'affiche le composant après 5 secondes ? */
export const quiz2 = `function CompteARebours() {
  const [secondes, setSecondes] = useState(60);

  useEffect(() => {
    const id = setInterval(() => {
      setSecondes(secondes - 1);
    }, 1000);
    return () => clearInterval(id);
  }, []);

  return <p>{secondes} s</p>;
}`;

/** Exercice : le total du panier */
export const playground3: Record<string, string> = {
  '/App.tsx': `import { useEffect, useState } from 'react';

interface LignePanierProps {
  nom: string;
  prixUnitaire: number;  // en euros
}

function LignePanier({ nom, prixUnitaire }: LignePanierProps) {
  const [quantite, setQuantite] = useState(1);
  const [total, setTotal] = useState(prixUnitaire);  // un état de plus… nécessaire ?

  useEffect(() => {
    setTotal(prixUnitaire * quantite);
  }, [prixUnitaire, quantite]);

  console.log('rendu', nom, 'quantité', quantite, 'total', total);

  return (
    <li style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginBottom: '0.5rem' }}>
      <span style={{ flex: 1 }}>{nom}</span>
      <button type="button" onClick={() => setQuantite(quantite - 1)}>−</button>
      <span>{quantite}</span>
      <button type="button" onClick={() => setQuantite(quantite + 1)}>+</button>
      <strong>{total} €</strong>
    </li>
  );
}

export default function App() {
  return (
    <div style={{ fontFamily: 'system-ui', padding: '1.5rem', maxWidth: '28rem' }}>
      <h1 style={{ fontSize: '1.3rem' }}>Mon panier</h1>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        <LignePanier nom="Sweat MMI" prixUnitaire={35} />
        <LignePanier nom="Tote bag" prixUnitaire={12} />
      </ul>
    </div>
  );
}`
};
