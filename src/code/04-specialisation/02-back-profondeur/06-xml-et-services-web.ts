// Code des exemples interactifs de la page `04-specialisation/02-back-profondeur/06-xml-et-services-web.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quiz : un élément répété ou un seul, converti en objet par fast-xml-parser. */
export const quizTableau = `import { XMLParser } from 'fast-xml-parser';

const analyseur = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '' });

const lundi = analyseur.parse('<taux><devise code="USD" valeur="1.08"/><devise code="CHF" valeur="0.94"/></taux>');
const mardi = analyseur.parse('<taux><devise code="USD" valeur="1.09"/></taux>');

console.log(lundi.taux.devise.length);
console.log(mardi.taux.devise.length);`;

/** Quiz : DOMParser face à un XML mal formé. */
export const quizDomParser = `const xml = '<a><b></a>'; // la balise b n'est jamais fermée

try {
  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  console.log(doc.getElementsByTagName('*').length);
} catch {
  console.log('Flux illisible');
}`;

/** Playground : produire un flux RSS, puis le relire avec DOMParser. */
export const playgroundFlux: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Le flux RSS de la ressourcerie</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Le flux RSS de la ressourcerie</h1>
  <form id="formulaire">
    <label>Titre de l'article
      <input id="titre" value="Atelier vélo : freins & dérailleurs" required>
    </label>
    <label>Résumé
      <input id="resume" value="Samedi, on règle les <freins> ensemble." required>
    </label>
    <p>
      <input type="checkbox" id="naif">
      <label for="naif" class="enligne">Génération naïve (sans échappement)</label>
    </p>
    <button type="submit">Ajouter l'article et régénérer le flux</button>
  </form>
  <h2>Le fichier rss.xml produit</h2>
  <pre id="xml" tabindex="0" aria-label="Contenu du flux RSS"></pre>
  <h2>Relu par DOMParser, comme le ferait un lecteur de flux</h2>
  <p id="bilan" role="status"></p>
  <ul id="articles"></ul>
  <script src="script.ts"></script>
</body>
</html>
`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 44rem;
  margin: 0 auto;
  padding: 1.25rem;
  color: #1f2937;
  background: #ffffff;
}
h1 { font-size: 1.3rem; margin: 0 0 0.75rem; }
h2 { font-size: 1.1rem; margin: 1.25rem 0 0.5rem; }
form { display: grid; gap: 0.6rem; }
label { display: grid; gap: 0.25rem; font-weight: 600; }
label.enligne { display: inline; font-weight: 400; }
input:not([type]) { font: inherit; padding: 0.35rem; border: 1px solid #6b7280; border-radius: 6px; }
button {
  justify-self: start; padding: 0.5rem 1rem; border: none; border-radius: 6px;
  background: #1d4ed8; color: #ffffff; font: inherit; cursor: pointer;
}
button:focus-visible, input:focus-visible, pre:focus-visible { outline: 3px solid #b45309; outline-offset: 2px; }
pre {
  background: #f3f4f6; padding: 0.75rem; border-radius: 6px;
  overflow-x: auto; font-size: 0.85rem; max-height: 16rem;
}
.erreur { color: #b91c1c; font-weight: 600; }
.ok { color: #166534; font-weight: 600; }
`,
  '/script.ts': `interface Article { slug: string; titre: string; resume: string; publieLe: Date }

const SITE = 'https://ressourcerie.example';
const articles: Article[] = [
  { slug: 'repair-cafe', titre: 'Repair café de décembre', resume: 'Apportez vos grille-pain.', publieLe: new Date('2026-11-25T09:30:00Z') },
];

// 1. Échapper les cinq caractères réservés de XML (& en premier !)
function echapperXml(texte: string): string {
  return texte
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

// 2. Produire le flux : RSS 2.0, avec un élément d'un autre espace de noms (atom:link)
function genererRss(liste: Article[], naif: boolean): string {
  const e = naif ? (t: string) => t : echapperXml;
  const items = liste.map((a) => \`    <item>
      <title>\${e(a.titre)}</title>
      <link>\${SITE}/actualites/\${a.slug}/</link>
      <guid>\${SITE}/actualites/\${a.slug}/</guid>
      <pubDate>\${a.publieLe.toUTCString()}</pubDate>
      <description>\${e(a.resume)}</description>
    </item>\`).join('\\n');
  return \`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Ressourcerie du quartier</title>
    <link>\${SITE}/</link>
    <description>Ateliers de réparation et actualités</description>
    <language>fr</language>
    <atom:link href="\${SITE}/rss.xml" rel="self" type="application/rss+xml"/>
\${items}
  </channel>
</rss>\`;
}

// 3. Relire le flux comme un client : DOMParser ne lève pas d'exception, il faut chercher <parsererror>
function relire(xml: string): void {
  const bilan = document.querySelector<HTMLElement>('#bilan')!;
  const liste = document.querySelector<HTMLUListElement>('#articles')!;
  liste.replaceChildren();
  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  const erreur = doc.querySelector('parsererror');
  if (erreur) {
    bilan.className = 'erreur';
    // Le message varie selon le navigateur ; on en garde la ligne et la colonne
    const detail = erreur.textContent?.match(/line \\d+[^\\n]*/i)?.[0] ?? erreur.textContent?.slice(0, 160);
    bilan.textContent = \`XML mal formé : \${detail}\`;
    console.warn('Le lecteur de flux rejette le document');
    return;
  }
  const ATOM = 'http://www.w3.org/2005/Atom';
  const self = doc.getElementsByTagNameNS(ATOM, 'link')[0]?.getAttribute('href');
  const items = [...doc.querySelectorAll('channel > item')];
  bilan.className = 'ok';
  bilan.textContent = \`Flux valide pour un lecteur : \${items.length} article(s), adresse du flux \${self}\`;
  for (const item of items) {
    const li = document.createElement('li');
    const date = new Date(item.querySelector('pubDate')?.textContent ?? '');
    li.textContent = \`\${item.querySelector('title')?.textContent} (\${date.toLocaleDateString('fr-FR')}) : \${item.querySelector('description')?.textContent}\`;
    liste.append(li);
  }
}

function afficher(): void {
  const naif = document.querySelector<HTMLInputElement>('#naif')!.checked;
  const xml = genererRss(articles, naif);
  document.querySelector('#xml')!.textContent = xml;
  relire(xml);
}

document.querySelector('#formulaire')!.addEventListener('submit', (ev) => {
  ev.preventDefault();
  const titre = document.querySelector<HTMLInputElement>('#titre')!.value;
  const resume = document.querySelector<HTMLInputElement>('#resume')!.value;
  const slug = titre.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  articles.unshift({ slug, titre, resume, publieLe: new Date() });
  afficher();
});
document.querySelector('#naif')!.addEventListener('change', afficher);
afficher();
`,
};
