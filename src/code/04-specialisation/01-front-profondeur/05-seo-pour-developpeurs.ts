// Code des exemples interactifs de la page `04-specialisation/01-front-profondeur/05-seo-pour-developpeurs.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quiz : un nom de recette saisi dans le back office, inséré dans le JSON-LD. */
export const quizJsonLd = `// Rendu côté serveur de la page d'une recette
function baliseJsonLd(donnees: object): string {
  return \`<script type="application/ld+json">\${JSON.stringify(donnees)}</script>\`;
}

// Le nom vient du back office, saisi par un contributeur :
const recette = {
  '@context': 'https://schema.org',
  '@type': 'Recipe',
  name: 'Tarte </script><script>alert("piégé")</script>',
};

const html = \`<head>\${baliseJsonLd(recette)}</head>\`;
// Ce HTML est envoyé tel quel au navigateur.`;

/** Playground : un mini-audit SEO qui lit le <head> de la page. */
export const playgroundAudit: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Accueil</title>
  <link rel="canonical" href="/recettes/tarte-aux-poireaux/">

  <meta property="og:type" content="article">
  <meta property="og:title" content="Tarte aux poireaux et au comté">
  <meta property="og:image" content="/images/tarte-poireaux-1200.jpg">
  <meta property="og:url" content="https://cooperative-du-marche.example/recettes/tarte-aux-poireaux/">

  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "Recipe",
    "name": "Tarte aux poireaux et au comté",
    "image": ["https://cooperative-du-marche.example/images/tarte-poireaux-1200.jpg"],
    "prepTime": "PT20M",
    "cookTime": "PT35M",
    "recipeYield": "6 parts",
    "recipeIngredient": ["1 pâte brisée", "3 poireaux", "100 g de comté", "3 œufs", "20 cl de crème"]
  }
  </script>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <header><p class="site">La Coopérative du Marché</p></header>
  <main>
    <h1>Tarte aux poireaux et au comté</h1>
    <img src="data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='240'%3E%3Crect width='100%25' height='100%25' fill='%23365314'/%3E%3C/svg%3E" width="600" height="240">
    <p>Une tarte de saison avec les poireaux du maraîcher et le comté de la coopérative.</p>
  </main>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 40rem;
  margin: 1rem auto;
  padding: 0 1rem;
  color: #1e293b;
  background: #ffffff;
}
img { max-width: 100%; height: auto; display: block; }
.site { font-weight: 700; color: #365314; }
.audit {
  margin-top: 1.5rem;
  padding: 1rem;
  border: 2px solid #334155;
  border-radius: 0.5rem;
  background: #f8fafc;
}
.audit h2 { margin: 0 0 0.5rem; font-size: 1.1rem; }
.audit ul { margin: 0; padding-left: 0; list-style: none; }
.audit li { padding: 0.25rem 0; }
.ok { color: #166534; }
.ko { color: #b91c1c; }`,
  '/script.ts': `// Un mini-audit : il lit le <head> de cette page, comme le ferait un robot qui n'exécute pas
// le JavaScript du site. Corrigez le HTML (onglet index.html) jusqu'à tout passer au vert.
type Verification = { libelle: string; ok: boolean; detail: string };

const meta = (selecteur: string): string | null =>
  document.querySelector(selecteur)?.getAttribute('content') ?? null;
const estAbsolue = (url: string | null): boolean => !!url && /^https:\\/\\//.test(url);

const titre = document.title.trim();
const description = meta('meta[name="description"]');
const canonique = document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? null;
const ogImage = meta('meta[property="og:image"]');
const h1 = document.querySelectorAll('h1').length;
const imagesSansAlt = [...document.querySelectorAll('img')].filter((img) => !img.hasAttribute('alt')).length;

function lireJsonLd(): string {
  const script = document.querySelector('script[type="application/ld+json"]');
  if (!script) return 'absent';
  try {
    const donnees = JSON.parse(script.textContent ?? '') as Record<string, unknown>;
    return typeof donnees['@type'] === 'string' ? donnees['@type'] : 'sans @type';
  } catch {
    return 'JSON invalide';
  }
}
const typeJsonLd = lireJsonLd();

const verifications: Verification[] = [
  {
    libelle: 'Titre descriptif (15 à 65 caractères)',
    ok: titre.length >= 15 && titre.length <= 65,
    detail: \`« \${titre} » : \${titre.length} caractères\`,
  },
  {
    libelle: 'Meta description (50 à 160 caractères)',
    ok: !!description && description.length >= 50 && description.length <= 160,
    detail: description ? \`\${description.length} caractères\` : 'absente',
  },
  { libelle: 'URL canonique absolue', ok: estAbsolue(canonique), detail: canonique ?? 'absente' },
  { libelle: 'og:image en URL absolue', ok: estAbsolue(ogImage), detail: ogImage ?? 'absente' },
  { libelle: 'og:description présente', ok: !!meta('meta[property="og:description"]'), detail: '' },
  { libelle: 'Un seul h1', ok: h1 === 1, detail: \`\${h1} trouvé(s)\` },
  { libelle: 'Toutes les images ont un attribut alt', ok: imagesSansAlt === 0, detail: \`\${imagesSansAlt} sans alt\` },
  { libelle: 'JSON-LD lisible, avec un @type', ok: !['absent', 'sans @type', 'JSON invalide'].includes(typeJsonLd), detail: typeJsonLd },
];

// Affichage : le symbole et le texte disent le résultat, la couleur ne fait que le souligner
const section = document.createElement('section');
section.className = 'audit';
section.setAttribute('aria-labelledby', 'titre-audit');
const reussies = verifications.filter((v) => v.ok).length;
section.innerHTML = \`<h2 id="titre-audit">Audit de cette page : \${reussies} / \${verifications.length}</h2><ul></ul>\`;
const liste = section.querySelector('ul')!;
for (const v of verifications) {
  const li = document.createElement('li');
  li.className = v.ok ? 'ok' : 'ko';
  li.textContent = \`\${v.ok ? '✓ Réussi' : '✗ À corriger'} : \${v.libelle}\${v.detail ? \` (\${v.detail})\` : ''}\`;
  liste.append(li);
}
document.body.append(section);
console.log(\`Audit : \${reussies} vérification(s) réussie(s) sur \${verifications.length}\`);`,
};
