// Code des exemples interactifs de la page `02-integration-maitrisee/06-cote-serveur/02-modeliser-et-stocker.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Des tables simulées par des tableaux d'objets : SELECT, WHERE, JOIN 1-n et n-n, INSERT */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Des tables en tableaux d'objets</h1>
  <p class="aide">Chaque table est un tableau de <code>script.ts</code>. Chaque requête est écrite deux fois : en SQL, et en TypeScript.</p>
  <form id="form-requete">
    <label>Requête
      <select id="choix"></select>
    </label>
    <button type="submit">Exécuter</button>
  </form>
  <h2>SQL</h2>
  <pre id="sql"></pre>
  <h2>Résultat</h2>
  <div id="resultat" aria-live="polite"></div>

  <h2>Insérer un commentaire</h2>
  <form id="form-insertion">
    <div class="ligne">
      <label>projet_id <input id="projet" type="number" value="1"></label>
      <label class="large">auteur <input id="auteur" value="Noé"></label>
    </div>
    <label>texte <input id="texte" value="Bravo pour la grille !"></label>
    <button type="submit">INSERT</button>
  </form>
  <p id="message" role="status"></p>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 42rem;
  margin: 0 auto;
  padding: 1.25rem;
  color: #1f2937;
  background: #ffffff;
}
h1 { font-size: 1.4rem; margin: 0 0 0.5rem; }
h2 { font-size: 1.1rem; margin: 1.25rem 0 0.5rem; }
.aide { color: #4b5563; margin: 0 0 1rem; }
form { display: grid; gap: 0.75rem; }
.ligne { display: flex; gap: 0.75rem; }
.large { flex: 1; }
label { display: grid; gap: 0.25rem; font-weight: 600; }
input, select { font: inherit; padding: 0.4rem; border: 1px solid #6b7280; border-radius: 6px; }
button {
  justify-self: start;
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 6px;
  background: #1d4ed8;
  color: #ffffff;
  font: inherit;
  cursor: pointer;
}
pre {
  margin: 0;
  padding: 0.75rem;
  background: #f3f4f6;
  border-radius: 6px;
  font-family: ui-monospace, monospace;
  font-size: 0.9rem;
  white-space: pre-wrap;
}
table { border-collapse: collapse; width: 100%; }
caption { text-align: left; color: #4b5563; padding-bottom: 0.25rem; }
th, td { border: 1px solid #d1d5db; padding: 0.35rem 0.5rem; text-align: left; }
th { background: #f3f4f6; }
.succes { color: #166534; }
.echec { color: #b91c1c; }`,
  '/script.ts': `// ===== Les tables : un tableau d'objets par table, une propriété par colonne =====
interface Projet { id: number; titre: string; annee: number }
interface Commentaire { id: number; projet_id: number; auteur: string; texte: string }
interface Tag { id: number; nom: string }
interface ProjetTag { projet_id: number; tag_id: number } // table d'association (n-n)

const projets: Projet[] = [
  { id: 1, titre: 'Portfolio', annee: 2025 },
  { id: 2, titre: 'Blog tech', annee: 2026 },
  { id: 3, titre: 'Quiz musical', annee: 2026 },
];
const commentaires: Commentaire[] = [
  { id: 1, projet_id: 2, auteur: 'Léa', texte: 'Très clair, merci !' },
  { id: 2, projet_id: 2, auteur: 'Sam', texte: 'Le mode sombre est réussi.' },
];
const tags: Tag[] = [
  { id: 1, nom: 'CSS' },
  { id: 2, nom: 'TypeScript' },
  { id: 3, nom: 'API' },
];
const projetsTags: ProjetTag[] = [
  { projet_id: 1, tag_id: 1 },
  { projet_id: 2, tag_id: 2 },
  { projet_id: 2, tag_id: 3 },
  { projet_id: 3, tag_id: 2 },
];

// ===== JOIN à la main : deux boucles imbriquées =====
// Chaque ligne de gauche est comparée à chaque ligne de droite : n × m comparaisons.
// Une base de données fait mieux grâce à ses index (voir le S3).
function jointure<A, B>(gauche: A[], droite: B[], condition: (a: A, b: B) => boolean): [A, B][] {
  const lignes: [A, B][] = [];
  for (const a of gauche) {
    for (const b of droite) {
      if (condition(a, b)) lignes.push([a, b]);
    }
  }
  return lignes;
}

// ===== Les requêtes : le SQL, puis le même calcul en TypeScript =====
type Ligne = Record<string, string | number>;
interface Requete { titre: string; sql: string; executer: () => Ligne[] }

const parTitre = (a: { titre: string }, b: { titre: string }) => a.titre.localeCompare(b.titre);

const requetes: Requete[] = [
  {
    titre: 'Projets de 2026 (WHERE, ORDER BY)',
    sql: 'SELECT id, titre FROM projets\\nWHERE annee = 2026\\nORDER BY titre;',
    executer: () => projets
      .filter((p) => p.annee === 2026)
      .sort(parTitre)
      .map((p) => ({ id: p.id, titre: p.titre })),
  },
  {
    titre: 'Commentaires et leur projet (JOIN, relation 1-n)',
    sql: 'SELECT p.titre, c.auteur, c.texte\\nFROM commentaires c\\nJOIN projets p ON p.id = c.projet_id;',
    executer: () => jointure(commentaires, projets, (c, p) => p.id === c.projet_id)
      .map(([c, p]) => ({ titre: p.titre, auteur: c.auteur, texte: c.texte })),
  },
  {
    titre: 'Tags de chaque projet (deux JOIN, relation n-n)',
    sql: 'SELECT p.titre, t.nom AS tag\\nFROM projets p\\nJOIN projets_tags pt ON pt.projet_id = p.id\\nJOIN tags t ON t.id = pt.tag_id\\nORDER BY p.titre, t.nom;',
    executer: () => jointure(projets, projetsTags, (p, pt) => pt.projet_id === p.id)
      .flatMap(([p, pt]) => jointure([pt], tags, (lien, t) => t.id === lien.tag_id)
        .map(([, t]) => ({ titre: p.titre, tag: t.nom })))
      .sort((a, b) => a.titre.localeCompare(b.titre) || a.tag.localeCompare(b.tag)),
  },
  {
    titre: 'Projets étiquetés TypeScript',
    sql: "SELECT p.titre\\nFROM projets p\\nJOIN projets_tags pt ON pt.projet_id = p.id\\nJOIN tags t ON t.id = pt.tag_id\\nWHERE t.nom = 'TypeScript';",
    executer: () => {
      const tag = tags.find((t) => t.nom === 'TypeScript');
      return projetsTags
        .filter((pt) => pt.tag_id === tag?.id)
        .flatMap((pt) => projets.filter((p) => p.id === pt.projet_id))
        .map((p) => ({ titre: p.titre }));
    },
  },
];

// ===== INSERT : la base vérifie ses contraintes avant d'écrire =====
// Comme SQLite : NOT NULL refuse l'absence de valeur, mais accepte une chaîne vide !
function insererCommentaire(projetId: number, auteur: string, texte: string): number {
  if (!projets.some((p) => p.id === projetId)) {
    throw new Error('FOREIGN KEY constraint failed : aucun projet ' + projetId);
  }
  // INTEGER PRIMARY KEY : SQLite attribue en général le plus grand id existant + 1
  const id = Math.max(0, ...commentaires.map((c) => c.id)) + 1;
  commentaires.push({ id, projet_id: projetId, auteur, texte });
  return id;
}

// ===== Affichage =====
const choix = document.querySelector<HTMLSelectElement>('#choix')!;
const blocSql = document.querySelector<HTMLPreElement>('#sql')!;
const resultat = document.querySelector<HTMLDivElement>('#resultat')!;
const message = document.querySelector<HTMLParagraphElement>('#message')!;

requetes.forEach((r, i) => choix.add(new Option(r.titre, String(i))));

// Le tableau est construit avec le DOM : un texte saisi n'est jamais lu comme du HTML
function afficherTable(lignes: Ligne[]): void {
  resultat.replaceChildren();
  if (lignes.length === 0) {
    resultat.textContent = 'Aucune ligne.';
    return;
  }
  const table = document.createElement('table');
  table.createCaption().textContent = lignes.length + ' ligne(s)';
  const entete = table.createTHead().insertRow();
  for (const colonne of Object.keys(lignes[0])) {
    const th = document.createElement('th');
    th.scope = 'col';
    th.textContent = colonne;
    entete.append(th);
  }
  const corps = table.createTBody();
  for (const ligne of lignes) {
    const tr = corps.insertRow();
    for (const valeur of Object.values(ligne)) tr.insertCell().textContent = String(valeur);
  }
  resultat.append(table);
}

function executer(): void {
  const requete = requetes[Number(choix.value)];
  blocSql.textContent = requete.sql;
  afficherTable(requete.executer());
}

document.querySelector<HTMLFormElement>('#form-requete')!.addEventListener('submit', (event) => {
  event.preventDefault();
  executer();
});

document.querySelector<HTMLFormElement>('#form-insertion')!.addEventListener('submit', (event) => {
  event.preventDefault();
  const projetId = Number(document.querySelector<HTMLInputElement>('#projet')!.value);
  const auteur = document.querySelector<HTMLInputElement>('#auteur')!.value;
  const texte = document.querySelector<HTMLInputElement>('#texte')!.value;
  try {
    const id = insererCommentaire(projetId, auteur, texte);
    message.textContent = 'Ligne insérée, id = ' + id + '.';
    message.className = 'succes';
    console.log('INSERT INTO commentaires … → id', id);
  } catch (erreur) {
    message.textContent = erreur instanceof Error ? erreur.message : String(erreur);
    message.className = 'echec';
    console.log('INSERT refusé :', message.textContent);
  }
  executer();
});

executer();`,
};

/** JOIN : seules les lignes qui ont une correspondance des deux côtés */
export const quizJoin = `-- projets                      commentaires
-- id | titre        | annee    id | projet_id | auteur
--  1 | Portfolio    | 2025      1 |     2     | Léa
--  2 | Blog tech    | 2026      2 |     2     | Sam
--  3 | Quiz musical | 2026

SELECT p.titre, c.auteur
FROM projets p
JOIN commentaires c ON c.projet_id = p.id;`;

/** Relation n-n : où placer les clés ? */
export const quizCardinalite = `Un étudiant peut participer à plusieurs projets.
Un projet peut être réalisé par plusieurs étudiants.

etudiants (id, nom, prenom)
projets   (id, titre, annee)`;
