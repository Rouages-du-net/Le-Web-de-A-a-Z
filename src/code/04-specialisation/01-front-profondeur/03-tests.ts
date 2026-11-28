// Code des exemples interactifs de la page `04-specialisation/01-front-profondeur/03-tests.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quel test est le plus utile ? */
export const quiz1 = `// Quel test est le meilleur ?
// A)
it('le state count vaut 1 après un clic', () => {
  const { result } = renderHook(() => useState(0));
  act(() => result.current[1](1));
  expect(result.current[0]).toBe(1);
});

// B)
it('affiche 1 après un clic sur le bouton +', () => {
  render(<Counter />);
  fireEvent.click(screen.getByRole('button', { name: '+' }));
  expect(screen.getByText('1')).toBeInTheDocument();
});`;

/** getByText ou queryByText ? */
export const quiz2 = `function MessagePanier({ nbArticles }: { nbArticles: number }) {
  return nbArticles === 0
    ? <p>Votre panier est vide</p>
    : <p>{nbArticles} article(s) dans le panier</p>;
}

it("n'affiche pas le message de panier vide", () => {
  render(<MessagePanier nbArticles={3} />);
  expect(screen.getByText('Votre panier est vide')).not.toBeInTheDocument();
});`;

/** Un Vitest miniature : faire passer les tests au vert */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>calculerTotal — résultats des tests</h1>
  <p id="bilan"></p>
  <ul id="resultats"></ul>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 44rem;
  margin: 0 auto;
  padding: 1rem;
  color: #1f2937;
}
h1 { font-size: 1.2rem; }
ul { list-style: none; padding: 0; }
li { padding: 0.4rem 0.6rem; border-radius: 4px; margin-bottom: 0.3rem; }
.ok { background: #dcfce7; color: #166534; }
.ko { background: #fee2e2; color: #991b1b; }
.message { display: block; font-size: 0.85rem; font-family: ui-monospace, monospace; }
#bilan { font-weight: 600; }`,
  '/script.ts': `// ===== Le code à tester (il contient des bugs) =====
interface Ligne {
  nom: string;
  prixUnitaire: number;
  quantite: number;
}

/** Total du panier en euros, après une remise en pourcentage (0 à 100). */
function calculerTotal(lignes: Ligne[], remisePourcent = 0): number {
  const sousTotal = lignes.reduce((total, ligne) => total + ligne.prixUnitaire, 0);
  return sousTotal - remisePourcent;
}

// ===== Un mini Vitest : it() et expect() =====
const resultats: { nom: string; ok: boolean; message: string }[] = [];

function it(nom: string, test: () => void): void {
  try {
    test();
    resultats.push({ nom, ok: true, message: '' });
  } catch (erreur) {
    const message = erreur instanceof Error ? erreur.message : String(erreur);
    resultats.push({ nom, ok: false, message });
  }
}

function expect(recu: unknown) {
  return {
    toBe(attendu: unknown): void {
      if (!Object.is(recu, attendu)) {
        throw new Error('attendu ' + JSON.stringify(attendu) + ', reçu ' + JSON.stringify(recu));
      }
    },
    toThrow(): void {
      try {
        (recu as () => unknown)();
      } catch {
        return; // une erreur a bien été levée : le test passe
      }
      throw new Error('attendu : une erreur levée, reçu : aucune erreur');
    },
  };
}

// ===== Les tests =====
const clavier: Ligne = { nom: 'Clavier', prixUnitaire: 49, quantite: 2 };
const souris: Ligne = { nom: 'Souris', prixUnitaire: 29, quantite: 1 };
const ecran: Ligne = { nom: 'Écran', prixUnitaire: 200, quantite: 1 };

it('renvoie 0 pour un panier vide', () => {
  expect(calculerTotal([])).toBe(0);
});

it('multiplie chaque prix par sa quantité', () => {
  expect(calculerTotal([clavier, souris])).toBe(127);
});

it('applique une remise de 10 % sur 100 €', () => {
  expect(calculerTotal([{ nom: 'Casque', prixUnitaire: 100, quantite: 1 }], 10)).toBe(90);
});

it('applique une remise de 10 % sur 200 €', () => {
  expect(calculerTotal([ecran], 10)).toBe(180);
});

it('refuse une remise négative', () => {
  expect(() => calculerTotal([ecran], -5)).toThrow();
});

// ===== Affichage =====
const liste = document.querySelector<HTMLUListElement>('#resultats')!;
for (const r of resultats) {
  const li = document.createElement('li');
  li.className = r.ok ? 'ok' : 'ko';
  li.textContent = (r.ok ? '✓ ' : '✗ ') + r.nom;
  if (!r.ok) {
    const detail = document.createElement('span');
    detail.className = 'message';
    detail.textContent = r.message;
    li.append(detail);
  }
  liste.append(li);
}
const reussis = resultats.filter((r) => r.ok).length;
document.querySelector('#bilan')!.textContent = reussis + ' / ' + resultats.length + ' tests réussis';`,
};
