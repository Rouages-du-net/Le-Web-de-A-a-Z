// Code des exemples interactifs de la page `02-integration-maitrisee/06-cote-serveur/03-de-la-conception-a-la-base.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quiz : une association (1,1)-(1,n) dans le MLD. */
export const quizCardinalite = `Règles de gestion du festival :
- un bénévole est affecté à une seule équipe (accueil, bar, sécurité…) ;
- une équipe compte au moins un bénévole.

MCD :  BÉNÉVOLE ──1,1──( APPARTENIR )──1,n── ÉQUIPE`;

/** Quiz : un CSV fabriqué avec join(','). */
export const quizCsv = `const artistes = [
  { id: 1, nom: 'Les Ondes', genre: 'électro' },
  { id: 3, nom: 'Trio Sud, Est & Ouest', genre: 'jazz' },
];

const csv = [
  'id,nom,genre',
  ...artistes.map((a) => [a.id, a.nom, a.genre].join(',')),
].join('\\n');`;

/** Playground : exporter les mêmes données en CSV, JSON et XML. */
export const playgroundExports: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Exporter le programme du festival</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Exporter le programme du festival</h1>
  <form id="formulaire">
    <div class="ligne">
      <label>Données
        <select id="donnees">
          <option value="artistes">La table artistes</option>
          <option value="programme">Le programme (jointure de quatre tables)</option>
        </select>
      </label>
      <label>Format
        <select id="format">
          <option value="csv">CSV</option>
          <option value="json">JSON</option>
          <option value="xml">XML</option>
        </select>
      </label>
      <label>Séparateur CSV
        <select id="separateur">
          <option value=",">virgule</option>
          <option value=";">point-virgule</option>
        </select>
      </label>
    </div>
    <p>
      <input type="checkbox" id="naif">
      <label for="naif" class="enligne">CSV naïf (sans guillemets ni échappement)</label>
    </p>
    <button type="submit">Exporter</button>
  </form>
  <h2>Résultat</h2>
  <pre id="sortie" tabindex="0" aria-label="Fichier exporté"></pre>
  <p id="bilan" role="status"></p>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 44rem;
  margin: 0 auto;
  padding: 1.25rem;
  color: #1f2937;
  background: #ffffff;
}
h1 { font-size: 1.4rem; margin: 0 0 0.75rem; }
h2 { font-size: 1.1rem; margin: 1.25rem 0 0.5rem; }
form { display: grid; gap: 0.75rem; }
.ligne { display: flex; flex-wrap: wrap; gap: 0.75rem; }
label { display: grid; gap: 0.25rem; font-weight: 600; }
label.enligne { display: inline; }
select { font: inherit; padding: 0.35rem; border: 1px solid #6b7280; border-radius: 6px; }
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
button:focus-visible, select:focus-visible, input:focus-visible, pre:focus-visible {
  outline: 3px solid #1d4ed8;
  outline-offset: 2px;
}
pre {
  margin: 0;
  padding: 0.75rem;
  background: #f3f4f6;
  border-radius: 6px;
  font-size: 0.85rem;
  overflow-x: auto;
}`,
  '/script.ts': `// ===== Les tables du festival (comme dans la base) =====
interface Scene { id: number; nom: string; jauge: number }
interface Artiste { id: number; nom: string; genre: string | null }
interface Concert { id: number; debut: string; sceneId: number }
interface Participation { artisteId: number; concertId: number; ordre: number }

const scenes: Scene[] = [
  { id: 1, nom: 'Grande scène', jauge: 3000 },
  { id: 2, nom: 'Chapiteau', jauge: 800 },
];
const artistes: Artiste[] = [
  { id: 1, nom: 'Les Ondes', genre: 'électro' },
  { id: 2, nom: 'Nina "La Voix" Roy', genre: 'soul' },
  { id: 3, nom: 'Trio Sud, Est & Ouest', genre: 'jazz' },
  { id: 4, nom: '<Bruit Blanc>', genre: null },
];
const concerts: Concert[] = [
  { id: 1, debut: '2027-07-09 20:00', sceneId: 1 },
  { id: 2, debut: '2027-07-09 22:30', sceneId: 2 },
];
const participations: Participation[] = [
  { artisteId: 1, concertId: 1, ordre: 1 },
  { artisteId: 2, concertId: 1, ordre: 2 },
  { artisteId: 3, concertId: 2, ordre: 1 },
  { artisteId: 4, concertId: 2, ordre: 2 },
];

// Une ligne exportable : des colonnes nommées, des valeurs simples
type Valeur = string | number | null;
type Ligne = Record<string, Valeur>;

// SELECT c.debut, s.nom AS scene, p.ordre, a.nom AS artiste FROM … (quatre tables)
function programme(): Ligne[] {
  return participations.map((p) => {
    const concert = concerts.find((c) => c.id === p.concertId)!;
    return {
      debut: concert.debut,
      scene: scenes.find((s) => s.id === concert.sceneId)!.nom,
      ordre: p.ordre,
      artiste: artistes.find((a) => a.id === p.artisteId)!.nom,
    };
  });
}

// ===== CSV =====
function champCsv(valeur: Valeur, separateur: string): string {
  const texte = valeur === null ? '' : String(valeur);
  // Guillemets si le champ contient le séparateur, un guillemet ou un saut de ligne ;
  // un guillemet du texte est doublé (règle de la RFC 4180).
  if (texte.includes(separateur) || /["\\r\\n]/.test(texte)) {
    return '"' + texte.replaceAll('"', '""') + '"';
  }
  return texte;
}

function versCsv(lignes: Ligne[], separateur: string, naif: boolean): string {
  const colonnes = Object.keys(lignes[0] ?? {});
  const formater = (v: Valeur) => (naif ? String(v ?? '') : champCsv(v, separateur));
  return [
    colonnes.join(separateur),
    ...lignes.map((ligne) => colonnes.map((c) => formater(ligne[c])).join(separateur)),
  ].join('\\r\\n');
}

// ===== JSON =====
function versJson(lignes: Ligne[]): string {
  return JSON.stringify(lignes, null, 2); // JSON.stringify échappe lui-même les guillemets
}

// ===== XML =====
function echapperXml(texte: string): string {
  return texte
    .replaceAll('&', '&amp;') // en premier, sinon on échapperait nos propres échappements
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function versXml(lignes: Ligne[], racine: string, element: string): string {
  const corps = lignes.map((ligne) => {
    const champs = Object.entries(ligne)
      .filter(([, v]) => v !== null) // une valeur absente : pas de balise
      .map(([cle, v]) => '    <' + cle + '>' + echapperXml(String(v)) + '</' + cle + '>');
    return ['  <' + element + '>', ...champs, '  </' + element + '>'].join('\\n');
  });
  return ['<?xml version="1.0" encoding="UTF-8"?>', '<' + racine + '>', ...corps, '</' + racine + '>'].join('\\n');
}

// ===== Interface =====
const formulaire = document.querySelector<HTMLFormElement>('#formulaire')!;
const choixDonnees = document.querySelector<HTMLSelectElement>('#donnees')!;
const choixFormat = document.querySelector<HTMLSelectElement>('#format')!;
const choixSeparateur = document.querySelector<HTMLSelectElement>('#separateur')!;
const naif = document.querySelector<HTMLInputElement>('#naif')!;
const sortie = document.querySelector<HTMLPreElement>('#sortie')!;
const bilan = document.querySelector<HTMLParagraphElement>('#bilan')!;

function exporter(): void {
  const lignes: Ligne[] = choixDonnees.value === 'programme' ? programme() : artistes.map((a) => ({ ...a }));
  const separateur = choixSeparateur.value;
  let texte: string;
  if (choixFormat.value === 'json') texte = versJson(lignes);
  else if (choixFormat.value === 'xml') {
    texte = choixDonnees.value === 'programme'
      ? versXml(lignes, 'programme', 'passage')
      : versXml(lignes, 'artistes', 'artiste');
  } else texte = versCsv(lignes, separateur, naif.checked);
  sortie.textContent = texte;

  if (choixFormat.value === 'csv') {
    // Vérification : chaque ligne a-t-elle le même nombre de colonnes que l'en-tête ?
    const attendu = Object.keys(lignes[0] ?? {}).length;
    const fautives = texte.split('\\r\\n').slice(1).filter((l) => naif.checked && l.split(separateur).length !== attendu);
    bilan.textContent = fautives.length
      ? fautives.length + ' ligne(s) avec un nombre de colonnes faux : un tableur les décalera.'
      : lignes.length + ' ligne(s) exportée(s).';
  } else {
    bilan.textContent = lignes.length + ' ligne(s) exportée(s).';
  }
}

formulaire.addEventListener('submit', (e) => {
  e.preventDefault();
  exporter();
});
exporter();`,
};
