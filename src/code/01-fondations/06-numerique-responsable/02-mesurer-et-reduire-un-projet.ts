// Code des exemples interactifs de la page
// `01-fondations/06-numerique-responsable/02-mesurer-et-reduire-un-projet.mdx`.
// Facteurs relus à la source en décembre 2026 : voir la note enseignant de la page.

/** Quel poste domine ? */
export const quizPoste = `Un petit site, sur un an (projet fictif) :
  10 000 visites de 2 minutes, 3 Mo chargés par visite
  30 journées de travail sur un ordinateur portable
  50 km en voiture, une personne à bord, pour voir le client`;

/** Diviser le poids par trois */
export const quizPoids = `Le même site, avant et après optimisation :
  avant : 3 Mo par visite
  après : 1 Mo par visite

Rien d'autre ne change : ni les visites, ni leur durée,
ni les appareils, ni le travail de l'équipe.`;

/** Calculateur d'empreinte aux hypothèses visibles */
export const calculateur: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Calculateur d'empreinte d'un petit site</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>L'empreinte d'un petit site, sur un an</h1>

  <!-- Reste visible en haut de la page pendant que l'on modifie les champs -->
  <p id="total" role="status"></p>

  <section aria-labelledby="titre-postes">
    <h2 id="titre-postes">Poste par poste</h2>
    <ul id="postes"></ul>
  </section>

  <form id="formulaire">
    <fieldset>
      <legend>Votre projet (ce que vous savez)</legend>
      <label>Visites par an
        <input type="number" id="visites" value="10000" min="0" step="any"></label>
      <label>Minutes par visite
        <input type="number" id="minutes" value="2" min="0" step="any"></label>
      <label>Poids chargé par visite, en Mo
        <input type="number" id="poids" value="3" min="0" step="any"></label>
      <label>Journées de travail sur ordinateur
        <input type="number" id="journees" value="30" min="0" step="any"></label>
      <label>Kilomètres en voiture de l'équipe
        <input type="number" id="km" value="50" min="0" step="any"></label>
    </fieldset>

    <fieldset>
      <legend>Les hypothèses (ce que vous supposez)</legend>
      <label>Empreinte d'un appareil de visiteur, en kg CO₂e
        <input type="number" id="appareil" value="57" min="0" step="any">
        <small>Smartphone, cycle de vie : 57 (ADEME, 2025) ; 39 (Base Carbone, 2018)</small></label>
      <label>Durée de vie de l'appareil, en années
        <input type="number" id="vie" value="2.5" min="0.1" step="any">
        <small>2,5 : valeur retenue par l'ADEME</small></label>
      <label>Utilisation de l'appareil, en heures par jour
        <input type="number" id="heures" value="3" min="0.1" step="any">
        <small>Valeur pédagogique, sans source : à discuter</small></label>
      <label>Réseau et centre de données, en kWh par Go
        <input type="number" id="energie" value="0.2" min="0" step="any">
        <small>0,14 (réseau mobile, Arcep, 2024) + 0,055 (modèle SWDM, v4)</small></label>
      <label>Électricité, en g CO₂e par kWh
        <input type="number" id="electricite" value="52" min="0" step="any">
        <small>France : 52 (Base Carbone, 2024) ; monde : 494 (SWDM, v4)</small></label>
    </fieldset>
  </form>

  <p>Remplacer les cinq hypothèses d'un coup :</p>
  <p class="boutons">
    <button type="button" data-jeu="basses">Basses</button>
    <button type="button" data-jeu="centrales">Centrales</button>
    <button type="button" data-jeu="hautes">Hautes</button>
  </p>

  <script src="script.js"></script>
</body>
</html>`,
  '/styles.css': `* { box-sizing: border-box; }
body {
  margin: 0;
  padding: 1rem;
  font-family: system-ui, sans-serif;
  line-height: 1.4;
  color: #1e293b;
  background: #f8fafc;
}
h1 { font-size: 1.25rem; margin: 0 0 0.75rem; }
h2 { font-size: 1rem; margin: 0; }
section, fieldset {
  margin: 0 0 1rem;
  padding: 0.75rem 1rem;
  background: white;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
}
legend { font-weight: 600; }
label { display: block; margin: 0.6rem 0; font-size: 0.9rem; }
input {
  display: block;
  width: 9rem;
  margin-top: 0.2rem;
  padding: 0.3rem 0.5rem;
  font: inherit;
  border: 1px solid #64748b;
  border-radius: 4px;
}
small { display: block; color: #475569; }
#total {
  position: sticky;
  top: 0;
  margin: 0 0 1rem;
  padding: 0.6rem 1rem;
  font-weight: 600;
  background: #ccfbf1;
  border: 1px solid #0f766e;
  border-radius: 8px;
}
#postes { margin: 0.5rem 0 0; padding: 0; list-style: none; }
#postes li { margin-bottom: 0.6rem; font-size: 0.9rem; }
.barre {
  height: 0.8rem;
  min-width: 2px;
  background: #0f766e;
  border-radius: 0 4px 4px 0;
}
button {
  padding: 0.4rem 0.8rem;
  font: inherit;
  color: #1e293b;
  background: white;
  border: 1px solid #475569;
  border-radius: 6px;
  cursor: pointer;
}
/* Un champ atteint au clavier ne se cache pas sous le total */
input, button { scroll-margin-top: 6rem; }
input:focus-visible, button:focus-visible { outline: 3px solid #2563eb; outline-offset: 2px; }

/* Assez de place : les deux groupes de champs côte à côte */
@media (min-width: 34rem) {
  form { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; align-items: start; }
}`,
  '/script.js': `// Deux facteurs fixes, que vous pouvez aussi modifier ici.
// Un ordinateur portable : 160 kg CO₂e, 5 ans (ADEME) ; 220 jours de travail
// par an est une valeur pédagogique.
const KG_PAR_JOURNEE = 160 / (5 * 220);
// Voiture thermique, une personne à bord, fabrication comprise (ADEME, 2025)
const KG_PAR_KM = 0.256;

// Trois jeux d'hypothèses : le projet ne change pas, seules nos suppositions changent
const jeux = {
  basses:    { appareil: 39, vie: 5,   heures: 5, energie: 0.075, electricite: 52 },
  centrales: { appareil: 57, vie: 2.5, heures: 3, energie: 0.2,   electricite: 52 },
  hautes:    { appareil: 57, vie: 2,   heures: 2, energie: 0.2,   electricite: 494 },
};

// Lit le nombre écrit dans un champ (0 si le champ est vide)
function lire(id) {
  return Number(document.querySelector('#' + id).value) || 0;
}

function calculer() {
  // 1. L'appareil du visiteur : la part du temps passée sur notre site
  const heuresDeVie = lire('vie') * 365 * lire('heures');
  const heuresSurLeSite = lire('visites') * lire('minutes') / 60;
  const appareils = heuresDeVie > 0 ? lire('appareil') * heuresSurLeSite / heuresDeVie : 0;

  // 2. Les données : des Go, puis des kWh, puis des kg
  const go = lire('visites') * lire('poids') / 1000;
  const donnees = go * lire('energie') * lire('electricite') / 1000;

  return [
    { nom: 'Appareils des visiteurs', kg: appareils },
    { nom: 'Réseau et centre de données', kg: donnees },
    { nom: "Ordinateurs de l'équipe", kg: lire('journees') * KG_PAR_JOURNEE },
    { nom: "Trajets de l'équipe", kg: lire('km') * KG_PAR_KM },
  ];
}

function ecrire(nombre) {
  return nombre.toLocaleString('fr-FR', { maximumSignificantDigits: 2 });
}

function afficher() {
  const postes = calculer();
  let total = 0;
  let premier = postes[0];
  for (const poste of postes) {
    total = total + poste.kg;
    if (poste.kg > premier.kg) premier = poste;
  }

  document.querySelector('#total').textContent = total > 0
    ? 'Environ ' + ecrire(total) + ' kg CO₂e. Premier poste : ' + premier.nom + '.'
    : 'Tout est à zéro : rien à compter.';

  const liste = document.querySelector('#postes');
  liste.textContent = '';
  for (const poste of postes) {
    const part = total > 0 ? poste.kg / total * 100 : 0;
    const ligne = document.createElement('li');
    ligne.textContent = poste.nom + ' : ' + ecrire(poste.kg) + ' kg (' + Math.round(part) + ' %)';
    const barre = document.createElement('div');
    barre.className = 'barre';
    barre.style.width = part + '%';
    ligne.append(barre);
    liste.append(ligne);
  }
}

document.querySelector('#formulaire').addEventListener('input', afficher);
// Touche Entrée : ne pas recharger la page
document.querySelector('#formulaire').addEventListener('submit', (e) => e.preventDefault());

for (const bouton of document.querySelectorAll('[data-jeu]')) {
  bouton.addEventListener('click', () => {
    const jeu = jeux[bouton.dataset.jeu];
    for (const id in jeu) document.querySelector('#' + id).value = jeu[id];
    afficher();
  });
}

afficher();`,
};
