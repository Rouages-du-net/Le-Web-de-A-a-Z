// Code des exemples interactifs de la page `05-autonomie-professionnelle/03-cybersecurite/10-tests-de-bout-en-bout.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quiz : un localisateur par rôle qui désigne deux boutons. */
export const quizStrict = `// La page contient deux boutons :
//   <button type="button">Réserver</button>
//   <button type="button">Réserver en groupe</button>

test('réserver une place', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Réserver' }).click();
  await expect(page.getByRole('status')).toHaveText(/confirmée/);
});`;

/** Quiz : assertion qui attend ou lecture immédiate. */
export const quizAttente = `// Après le clic, la page appelle l'API, puis écrit la confirmation
// dans <p role="status">.

// Version A
await page.getByRole('button', { name: 'Réserver' }).click();
await expect(page.getByRole('status')).toHaveText(/Réservation confirmée/);

// Version B
await page.getByRole('button', { name: 'Réserver' }).click();
expect(await page.getByRole('status').textContent()).toContain('Réservation confirmée');`;

/** Playground : une version simplifiée de getByRole et getByLabel sur une page à réparer. */
export const playgroundRoles: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <!-- La page à tester : réparez-la pour que les trois localisateurs la trouvent -->
  <main id="page-testee">
    <div class="titre">Inscription à l'atelier poterie</div>
    <span>Adresse électronique</span>
    <input type="email" id="courriel">
    <div class="bouton" onclick="inscrire()">S'inscrire</div>
  </main>
  <hr>
  <h2>Ce que trouveraient les localisateurs</h2>
  <ul id="resultats"></ul>
  <script type="module" src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body { font-family: system-ui, sans-serif; max-width: 34rem; margin: 1.5rem auto; padding: 0 1rem; color: #0f172a; background: #f8fafc; }
#page-testee { display: grid; gap: 0.5rem; padding: 1rem; border: 1px solid #cbd5e1; border-radius: 8px; background: white; }
.titre, h1 { font-size: 1.3rem; font-weight: 700; margin: 0; }
input { font: inherit; padding: 0.35rem; }
.bouton, button { font: inherit; justify-self: start; padding: 0.4rem 1rem; border: none; border-radius: 6px; background: #1e3a8a; color: white; cursor: pointer; }
button:focus-visible, input:focus-visible { outline: 3px solid #b45309; outline-offset: 2px; }
h2 { font-size: 1.1rem; }
.trouve { color: #166534; }
.absent { color: #9f1239; }`,
  '/script.ts': `// Une version SIMPLIFIÉE de getByRole et getByLabel, pour voir le principe :
// Playwright calcule le rôle et le nom accessible comme le navigateur les expose
// aux lecteurs d'écran (spécifications ARIA et « Accessible Name »), avec bien plus de cas.

type Role = 'button' | 'heading' | 'textbox' | 'link' | 'checkbox' | 'combobox';

function roleDe(el: Element): string | null {
  const explicite = el.getAttribute('role');
  if (explicite) return explicite;
  const balise = el.tagName.toLowerCase();
  if (balise === 'button') return 'button';
  if (balise === 'a' && el.hasAttribute('href')) return 'link';
  if (/^h[1-6]$/.test(balise)) return 'heading';
  if (balise === 'select') return 'combobox';
  if (balise === 'input') {
    const type = (el.getAttribute('type') ?? 'text').toLowerCase();
    if (type === 'checkbox') return 'checkbox';
    if (['text', 'email', 'search', 'tel', 'url'].includes(type)) return 'textbox';
  }
  return null; // div, span… : aucun rôle
}

function nomDe(el: Element): string {
  const ariaLabel = el.getAttribute('aria-label');
  if (ariaLabel) return ariaLabel.trim();
  const ids = el.getAttribute('aria-labelledby');
  if (ids) return ids.split(/\\s+/).map((id) => document.getElementById(id)?.textContent ?? '').join(' ').trim();
  if (el.id) {
    const etiquette = document.querySelector('label[for="' + el.id + '"]');
    if (etiquette) return (etiquette.textContent ?? '').trim();
  }
  const parent = el.closest('label');
  if (parent) return (parent.textContent ?? '').trim();
  if (['button', 'link', 'heading'].includes(roleDe(el) ?? '')) return (el.textContent ?? '').trim();
  return '';
}

// Comme Playwright par défaut : le nom CONTIENT le texte, sans tenir compte de la casse
function correspond(nom: string, attendu: string): boolean {
  return nom.toLowerCase().includes(attendu.toLowerCase());
}

const page = document.querySelector('#page-testee')!;

function getByRole(role: Role, options: { name: string }): Element[] {
  return [...page.querySelectorAll('*')].filter((el) => roleDe(el) === role && correspond(nomDe(el), options.name));
}

function getByLabel(texte: string): Element[] {
  return [...page.querySelectorAll('input, select, textarea')].filter((el) => correspond(nomDe(el), texte));
}

// Les trois localisateurs du test de bout en bout
const essais: [string, Element[]][] = [
  ["getByRole('heading', { name: 'Inscription' })", getByRole('heading', { name: 'Inscription' })],
  ["getByLabel('Adresse électronique')", getByLabel('Adresse électronique')],
  [\`getByRole('button', { name: "S'inscrire" })\`, getByRole('button', { name: "S'inscrire" })],
];

const liste = document.querySelector('#resultats')!;
for (const [localisateur, trouves] of essais) {
  const ligne = document.createElement('li');
  const ok = trouves.length === 1;
  ligne.className = ok ? 'trouve' : 'absent';
  ligne.textContent = (ok ? '✓ ' : '✗ ') + localisateur + ' : '
    + (trouves.length === 0 ? 'aucun élément' : trouves.length === 1 ? 'trouvé' : trouves.length + ' éléments (ambigu)');
  liste.append(ligne);
  console.log(localisateur, '→', trouves.length, 'élément(s)');
}

// Appelée par la page testée
(window as unknown as { inscrire: () => void }).inscrire = () => console.log('Inscription envoyée');`,
};
