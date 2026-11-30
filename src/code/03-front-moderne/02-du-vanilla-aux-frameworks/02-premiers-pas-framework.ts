// Code des exemples interactifs de la page `03-front-moderne/02-du-vanilla-aux-frameworks/02-premiers-pas-framework.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Premier composant React — compteur */
export const playground1: Record<string, string> = {
  '/App.tsx': `import { useState } from 'react';

export default function App() {
  const [compteur, setCompteur] = useState<number>(0);

  return (
    <div style={{ fontFamily: 'system-ui', padding: '2rem', textAlign: 'center' }}>
      <h1>Mon premier composant React</h1>
      <p style={{ fontSize: '3rem', fontWeight: 'bold', color: '#1e40af' }}>
        {compteur}
      </p>
      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
        <button
          type="button"
          aria-label="Diminuer"
          onClick={() => setCompteur(compteur - 1)}
          style={{ fontSize: '1.5rem', padding: '0.5rem 1rem' }}
        >
          −
        </button>
        <button
          type="button"
          aria-label="Augmenter"
          onClick={() => setCompteur(compteur + 1)}
          style={{ fontSize: '1.5rem', padding: '0.5rem 1rem' }}
        >
          +
        </button>
      </div>
      <button
        type="button"
        onClick={() => setCompteur(0)}
        style={{ marginTop: '1rem', padding: '0.5rem 1rem' }}
      >
        Réinitialiser
      </button>
    </div>
  );
}`
};

/** Que vaut compteur après un clic ? */
export const quiz1 = `function Compteur() {
  const [compteur, setCompteur] = useState(0);

  function ajouterDeux() {
    setCompteur(compteur + 1);
    setCompteur(compteur + 1);
  }

  return <button onClick={ajouterDeux}>{compteur}</button>;
}
// Le bouton affiche 0. On clique une fois.`;

/** Liste filtrée — état, valeur dérivée, événements */
export const playground2: Record<string, string> = {
  '/App.tsx': `import { useState } from 'react';

interface Tache {
  id: number;
  titre: string;
  faite: boolean;
}

const initiales: Tache[] = [
  { id: 1, titre: 'Maquetter la page d\\'accueil', faite: true },
  { id: 2, titre: 'Écrire le composant Carte', faite: false },
  { id: 3, titre: 'Tester au clavier', faite: false },
];

export default function App() {
  // ÉTAT : ce qui peut changer et que l'on ne peut pas recalculer
  const [taches, setTaches] = useState<Tache[]>(initiales);
  const [masquerFaites, setMasquerFaites] = useState(false);

  // VALEURS DÉRIVÉES : recalculées à chaque rendu, jamais stockées
  const visibles = masquerFaites ? taches.filter((t) => !t.faite) : taches;
  const restantes = taches.filter((t) => !t.faite).length;

  function basculer(id: number) {
    // Un NOUVEAU tableau : React compare les références
    setTaches((actuelles) => actuelles.map((t) => (t.id === id ? { ...t, faite: !t.faite } : t)));
  }

  return (
    <main style={{ fontFamily: 'system-ui', maxWidth: '28rem', margin: '2rem auto', padding: '0 1rem' }}>
      <h1>Mes tâches : {restantes} à faire</h1>
      <label>
        <input
          type="checkbox"
          checked={masquerFaites}
          onChange={(e) => setMasquerFaites(e.target.checked)}
        />{' '}
        Masquer les tâches faites
      </label>
      <ul>
        {visibles.map((t) => (
          <li key={t.id}>
            <label style={{ textDecoration: t.faite ? 'line-through' : 'none' }}>
              <input type="checkbox" checked={t.faite} onChange={() => basculer(t.id)} /> {t.titre}
            </label>
          </li>
        ))}
      </ul>
    </main>
  );
}`,
};
