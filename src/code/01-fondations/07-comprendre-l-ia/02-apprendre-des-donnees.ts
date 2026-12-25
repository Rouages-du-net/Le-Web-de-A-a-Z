// Code des exemples interactifs de la page `01-fondations/07-comprendre-l-ia/02-apprendre-des-donnees.mdx`.
// Les proportions citées dans la page (1/3, 5 sur 11…) dépendent des corpus ci-dessous :
// si vous changez un corpus, recalculez-les.

/** Un prédicteur du mot suivant par comptage */
export const predicteur: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Un modèle minuscule</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <label for="choix">1. Les textes d'entraînement</label>
  <select id="choix"></select>
  <textarea id="corpus" rows="8" aria-label="Corpus, une phrase par ligne" spellcheck="false"></textarea>

  <label for="contexte">2. Mots regardés avant de prédire</label>
  <select id="contexte">
    <option value="1">1 mot</option>
    <option value="2">2 mots</option>
    <option value="3">3 mots</option>
    <option value="4">4 mots</option>
  </select>

  <label for="debut">3. Début de phrase</label>
  <input id="debut" autocomplete="off" spellcheck="false">

  <fieldset>
    <legend>4. Choix du mot suivant</legend>
    <label><input type="radio" name="methode" value="probable" checked> toujours le plus probable</label>
    <label><input type="radio" name="methode" value="hasard"> au hasard, selon les probabilités</label>
  </fieldset>

  <p>
    <button type="button" id="mot">Ajouter un mot</button>
    <button type="button" id="phrases">Écrire dix phrases</button>
  </p>

  <h2>Mot suivant : ce que prévoit le modèle</h2>
  <p id="etat"></p>
  <table>
    <thead><tr><th scope="col">Mot</th><th scope="col">Vu</th><th scope="col">Probabilité</th></tr></thead>
    <tbody id="candidats"></tbody>
  </table>

  <h2>Phrases produites</h2>
  <ol id="resultats" aria-live="polite"></ol>

  <script src="corpus.js"></script>
  <script src="modele.js"></script>
  <script src="script.js"></script>
</body>
</html>`,
  '/modele.js': `// LE MODÈLE : un tableau de comptage, rien d'autre.
const DEBUT = '(début)';
const FIN = '.';

// ENTRAÎNER = lire les textes et compter quel mot suit quoi.
function entrainer(texte, contexte) {
  const comptages = {};
  for (const phrase of enPhrases(texte)) {
    const mots = [...Array(contexte).fill(DEBUT), ...phrase, FIN];
    for (let i = contexte; i < mots.length; i++) {
      const avant = mots.slice(i - contexte, i).join(' '); // ex. « sur la »
      const suivant = mots[i];                             // ex. « Loire »
      comptages[avant] ??= {};
      comptages[avant][suivant] = (comptages[avant][suivant] ?? 0) + 1;
    }
  }
  return comptages;
}

// PRÉDIRE = transformer les comptages en probabilités.
function predire(comptages, motsDejaEcrits, contexte) {
  const mots = [...Array(contexte).fill(DEBUT), ...motsDejaEcrits];
  const vus = comptages[mots.slice(-contexte).join(' ')] ?? {};
  let total = 0;
  for (const mot in vus) total += vus[mot];
  return Object.keys(vus)
    .map((mot) => ({ mot, vu: vus[mot], probabilite: vus[mot] / total }))
    .sort((a, b) => b.probabilite - a.probabilite);
}

// CHOISIR un mot parmi les candidats.
function choisir(candidats, methode) {
  if (methode === 'probable') return candidats[0].mot;
  let tirage = Math.random(); // un nombre au hasard entre 0 et 1
  for (const candidat of candidats) {
    tirage -= candidat.probabilite;
    if (tirage < 0) return candidat.mot;
  }
  return candidats[candidats.length - 1].mot;
}

// Une phrase par ligne ; un mot = ce qui est entre deux espaces.
function enPhrases(texte) {
  return texte.split(/[.\\n]/).map(enMots).filter((mots) => mots.length > 0);
}
function enMots(texte) {
  return texte.trim().split(/\\s+/).filter(Boolean);
}`,
  '/corpus.js': `const corpus = {
  'Villes et fleuves (tout est vrai)': {
    debut: 'Nantes est',
    texte: \`Nantes est sur la Loire.
Orléans est sur la Loire.
Paris est sur la Seine.
Rouen est sur la Seine.
Bordeaux est sur la Garonne.
Toulouse est sur la Garonne.\`,
  },
  'Offres d\\'emploi (fictives)': {
    debut: 'L\\'agence cherche',
    texte: \`L'agence cherche un développeur.
L'agence cherche un développeur.
L'agence cherche un développeur.
L'agence cherche un développeur.
L'agence cherche un développeur.
L'agence cherche un graphiste.
L'agence cherche une assistante.
L'agence cherche une assistante.
L'agence cherche une assistante.
L'agence cherche une développeuse.
L'agence cherche une graphiste.\`,
  },
  'Pages d\\'un festival (fictives, trois sont périmées)': {
    debut: 'Le festival commence',
    texte: \`Le festival commence samedi.
Le festival commence samedi.
Le festival commence samedi.
Le festival commence vendredi.\`,
  },
  'Mon corpus': { debut: '', texte: '' },
};`,
  '/script.js': `// L'INTERFACE : inutile de la lire pour comprendre le modèle.
const $ = (id) => document.querySelector('#' + id);
const methode = () => document.querySelector('[name=methode]:checked').value;
const contexte = () => Number($('contexte').value);
const enTexte = (mots) => mots.join(' ') + '.';

function creer(balise, texte) {
  const element = document.createElement(balise);
  element.textContent = texte;
  return element;
}

function afficher() {
  const comptages = entrainer($('corpus').value, contexte());
  const candidats = predire(comptages, enMots($('debut').value), contexte());
  $('candidats').replaceChildren(...candidats.map((c) => {
    const ligne = document.createElement('tr');
    const pourcent = Math.round(c.probabilite * 100) + ' %';
    ligne.append(creer('td', c.mot === FIN ? '. (fin de phrase)' : c.mot), creer('td', c.vu + ' fois'), creer('td', pourcent));
    ligne.lastChild.style.setProperty('--part', pourcent.replace(' ', ''));
    return ligne;
  }));
  $('etat').textContent = candidats.length
    ? 'Après « ' + $('debut').value + ' » :'
    : 'Ce début n\\'apparaît nulle part dans le corpus : aucune prévision.';
}

function finirPhrase(comptages) {
  const mots = enMots($('debut').value);
  for (let i = 0; i < 30; i++) {
    const candidats = predire(comptages, mots, contexte());
    if (candidats.length === 0) return null;
    const mot = choisir(candidats, methode());
    if (mot === FIN) return mots;
    mots.push(mot);
  }
  return mots;
}

$('mot').addEventListener('click', () => {
  const mots = enMots($('debut').value);
  const candidats = predire(entrainer($('corpus').value, contexte()), mots, contexte());
  if (candidats.length === 0) return;
  const mot = choisir(candidats, methode());
  if (mot === FIN) { $('etat').textContent = 'Le modèle choisit de finir la phrase.'; return; }
  $('debut').value = [...mots, mot].join(' ');
  afficher();
});

$('phrases').addEventListener('click', () => {
  const comptages = entrainer($('corpus').value, contexte());
  const connues = enPhrases($('corpus').value).map(enTexte);
  const lignes = [];
  for (let i = 0; i < 10; i++) {
    const mots = finirPhrase(comptages);
    if (!mots) { lignes.push(creer('li', 'Aucune phrase : début inconnu.')); break; }
    const phrase = enTexte(mots);
    const ligne = creer('li', phrase + ' ');
    ligne.append(creer('small', connues.includes(phrase) ? 'copie d\\'une phrase du corpus' : 'phrase nouvelle'));
    lignes.push(ligne);
  }
  $('resultats').replaceChildren(...lignes);
});

for (const nom in corpus) $('choix').append(new Option(nom));
function charger() {
  $('corpus').value = corpus[$('choix').value].texte;
  $('debut').value = corpus[$('choix').value].debut;
  $('resultats').replaceChildren();
  afficher();
}
$('choix').addEventListener('change', charger);
for (const id of ['corpus', 'contexte', 'debut']) $(id).addEventListener('input', afficher);
charger();`,
  '/styles.css': `body { font-family: system-ui, sans-serif; padding: 1rem; color: #1f2937; background: #fff; }
h2 { font-size: 1rem; margin: 1rem 0 0.25rem; }
body > label, legend { display: block; font-weight: 600; margin-top: 0.75rem; }
fieldset { margin: 0.75rem 0; border: 1px solid #94a3b8; border-radius: 6px; }
fieldset label { display: block; }
select, textarea, #debut { width: 100%; box-sizing: border-box; padding: 0.4rem; margin-top: 0.25rem; font: inherit; }
button { padding: 0.5rem 0.75rem; font: inherit; }
table { width: 100%; border-collapse: collapse; }
th, td { text-align: left; padding: 0.3rem 0.5rem; border-bottom: 1px solid #cbd5e1; }
td:last-child { background: linear-gradient(to right, #bfdbfe var(--part, 0%), transparent var(--part, 0%)); }
small { color: #475569; }`,
};

export const quizComptage = `Corpus d'entraînement :
  Le stage dure huit semaines.
  Le stage dure huit semaines.
  Le stage dure dix semaines.
  Le stage commence lundi.

Contexte : 1 mot. Le modèle vient d'écrire « Le stage dure ».`;

export const quizContexte = `Corpus « Villes et fleuves », contexte de 4 mots.
Début : « Nantes est »   → dix phrases sur dix sont justes.
Début : « Angers est »   → aucune prévision.`;
