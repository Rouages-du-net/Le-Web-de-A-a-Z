// Code des exemples interactifs de la page `04-specialisation/05-vers-le-stage/02-arriver-sur-un-projet.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quiz : lire une CI pour reproduire ses vérifications en local. */
export const quizCi = `# .github/workflows/ci.yml du projet (extrait)
on:
  pull_request:
    branches: [main]

jobs:
  verifier:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version-file: .nvmrc   # le fichier contient : 22
      - run: npm ci
      - run: npm run lint
      - run: npm run test -- --run
      - run: npm run build

# Sur votre poste : Node 20, et vous avez seulement lancé « npm run dev »
# pour vérifier que la page s'affiche.`;

/** Exemple de sortie de git log, collée dans le playground. */
const exempleLog = `--2025-10-02 Camille
src/routes/commandes.ts
src/services/paiement.ts

--2025-10-03 Yanis
src/components/Panier.tsx
src/services/paiement.ts

--2025-10-07 Camille
src/services/paiement.ts
src/services/paiement.test.ts

--2025-10-09 Inès
README.md

--2025-10-10 Yanis
src/components/Panier.tsx
src/styles/panier.css

--2025-10-14 Camille
src/routes/commandes.ts
src/services/paiement.ts

--2025-10-15 Inès
src/components/Panier.tsx`;

/** Playground : repérer les fichiers les plus modifiés d'un dépôt. */
export const playgroundHistorique: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Les zones chaudes d'un dépôt</h1>
  <p>
    Dans le dépôt, lancez la commande ci-dessous, puis collez sa sortie
    (ou gardez l'exemple) :
  </p>
  <pre><code>git log --since="6 months ago" --name-only --format="--%as %an"</code></pre>
  <label for="journal">Sortie de git log</label>
  <textarea id="journal" rows="10" spellcheck="false"></textarea>
  <button type="button" id="analyser">Analyser</button>
  <div id="resultat" aria-live="polite"></div>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 40rem;
  margin: 1rem auto;
  padding: 0 1rem;
  background: #f8fafc;
  color: #0f172a;
}
h1 { font-size: 1.3rem; margin: 0 0 0.5rem; }
h2 { font-size: 1.05rem; margin: 1rem 0 0.4rem; }
pre {
  background: #e2e8f0;
  padding: 0.5rem;
  border-radius: 6px;
  overflow-x: auto;
}
label { display: block; font-weight: bold; margin-bottom: 0.25rem; }
textarea {
  width: 100%;
  box-sizing: border-box;
  font-family: ui-monospace, monospace;
  font-size: 0.85rem;
  border: 1px solid #475569;
  border-radius: 6px;
  padding: 0.4rem;
}
button {
  font: inherit;
  margin-top: 0.5rem;
  padding: 0.4rem 1rem;
  border: none;
  border-radius: 6px;
  background: #1e3a8a;
  color: white;
  cursor: pointer;
}
button:focus-visible, textarea:focus-visible { outline: 3px solid #b45309; outline-offset: 2px; }
table { border-collapse: collapse; width: 100%; }
th, td { text-align: left; padding: 0.3rem 0.5rem; border-bottom: 1px solid #cbd5e1; }
td.nombre { font-variant-numeric: tabular-nums; }`,
  '/script.ts': `interface Commit {
  date: string;
  auteur: string;
  fichiers: string[];
}

// Chaque commit commence par une ligne « --date auteur »,
// suivie des fichiers qu'il a modifiés.
function lireJournal(texte: string): Commit[] {
  const commits: Commit[] = [];
  for (const ligne of texte.split('\\n').map((l) => l.trim())) {
    if (ligne === '') continue;
    if (ligne.startsWith('--')) {
      const [date, ...nom] = ligne.slice(2).split(' ');
      commits.push({ date, auteur: nom.join(' '), fichiers: [] });
    } else if (commits.length > 0) {
      commits[commits.length - 1].fichiers.push(ligne);
    }
  }
  return commits;
}

interface Zone {
  fichier: string;
  modifications: number;
  auteurs: Set<string>;
}

function zonesChaudes(commits: Commit[]): Zone[] {
  const parFichier = new Map<string, Zone>();
  for (const commit of commits) {
    for (const fichier of commit.fichiers) {
      const zone = parFichier.get(fichier) ?? { fichier, modifications: 0, auteurs: new Set<string>() };
      zone.modifications += 1;
      zone.auteurs.add(commit.auteur);
      parFichier.set(fichier, zone);
    }
  }
  return [...parFichier.values()].sort((a, b) => b.modifications - a.modifications);
}

const champ = document.querySelector<HTMLTextAreaElement>('#journal')!;
const resultat = document.querySelector<HTMLDivElement>('#resultat')!;

function cellule(texte: string, classe?: string): HTMLTableCellElement {
  const td = document.createElement('td');
  td.textContent = texte;
  if (classe) td.className = classe;
  return td;
}

function analyser(): void {
  const commits = lireJournal(champ.value);
  const zones = zonesChaudes(commits).slice(0, 5);
  resultat.replaceChildren();

  const titre = document.createElement('h2');
  titre.textContent = commits.length + ' commits lus : les 5 fichiers les plus modifiés';
  resultat.append(titre);

  if (zones.length === 0) {
    const p = document.createElement('p');
    p.textContent = 'Aucun fichier trouvé : vérifiez le format de la commande.';
    resultat.append(p);
    return;
  }

  const table = document.createElement('table');
  const entete = document.createElement('tr');
  for (const nom of ['Fichier', 'Modifications', 'Personnes']) {
    const th = document.createElement('th');
    th.scope = 'col';
    th.textContent = nom;
    entete.append(th);
  }
  table.append(entete);
  for (const zone of zones) {
    const tr = document.createElement('tr');
    tr.append(
      cellule(zone.fichier),
      cellule(String(zone.modifications), 'nombre'),
      cellule([...zone.auteurs].join(', ')),
    );
    table.append(tr);
  }
  resultat.append(table);
  console.log('Fichier le plus modifié : ' + zones[0].fichier);
}

champ.value = ${JSON.stringify(exempleLog)};
document.querySelector('#analyser')!.addEventListener('click', analyser);
analyser();`,
};
