// Code des exemples interactifs de la page `03-front-moderne/08-integration-avancee/04-de-la-maquette-au-code.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

import { rangsDe, type RevueDiff } from '@/lib/revue-diff';

const html = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Les ateliers · La Rustine</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <header class="titre-page">
    <div class="conteneur">
      <h1>Les ateliers</h1>
      <p>Deux heures pour apprendre un geste, avec un bénévole. Six places par atelier.</p>
    </div>
  </header>

  <main class="conteneur mise-en-page">
    <!-- Composant « Filtres » -->
    <section class="filtres" aria-labelledby="titre-filtres">
      <button type="button" class="bouton-secondaire bouton-filtres" aria-expanded="false" aria-controls="panneau-filtres">
        Filtres
      </button>
      <div class="panneau" id="panneau-filtres">
        <h2 id="titre-filtres">Filtrer</h2>

        <label for="recherche">Rechercher un atelier</label>
        <input id="recherche" type="search" aria-describedby="erreur-recherche">
        <p id="erreur-recherche" class="message-erreur" hidden>Saisissez au moins deux lettres.</p>

        <fieldset>
          <legend>Thème</legend>
          <div class="bascules">
            <button type="button" class="bascule" aria-pressed="false" data-theme="freins"><span class="coche" aria-hidden="true">✓</span> Freins</button>
            <button type="button" class="bascule" aria-pressed="false" data-theme="transmission"><span class="coche" aria-hidden="true">✓</span> Transmission</button>
            <button type="button" class="bascule" aria-pressed="false" data-theme="roues"><span class="coche" aria-hidden="true">✓</span> Roues</button>
            <button type="button" class="bascule" aria-pressed="false" data-theme="entretien"><span class="coche" aria-hidden="true">✓</span> Entretien</button>
          </div>
        </fieldset>

        <label class="case"><input type="checkbox" id="places-libres"> Places libres uniquement</label>

        <button type="button" class="bouton-secondaire" id="reinitialiser" disabled>Réinitialiser les filtres</button>
      </div>
    </section>

    <!-- Composant « Liste d'ateliers » -->
    <section class="resultats" aria-labelledby="compteur">
      <h2 class="visuellement-cache">Résultats</h2>
      <p id="compteur" class="compteur" role="status"></p>
      <ul class="cartes" id="cartes"></ul>
      <p class="vide" id="vide" hidden>
        Aucun atelier ne correspond à ces filtres.
        <button type="button" class="lien" id="reinitialiser-vide">Réinitialiser les filtres</button>
      </p>
    </section>
  </main>

  <!-- Composant « Carte d'atelier » : un gabarit, cloné pour chaque atelier -->
  <template id="gabarit-carte">
    <li class="carte">
      <span class="etiquette"></span>
      <h3 class="carte-titre"></h3>
      <p class="carte-date"></p>
      <p class="carte-places"></p>
      <a class="bouton" href="#inscription">S'inscrire</a>
    </li>
  </template>

  <script src="script.ts"></script>
</body>
</html>`;

const styles = `/* ===== 1. Jetons primitifs : les valeurs de la planche ===== */
:root {
  --couleur-texte: #1f2933;
  --couleur-fond: #ffffff;
  --couleur-fond-doux: #f4f1ea;
  --couleur-primaire: #1d6b4f;
  --couleur-primaire-fonce: #14523c;
  --couleur-survol-doux: #e8f3ee;
  --couleur-bordure: #d6d1c4;
  --couleur-discret: #5f6670;
  --couleur-focus: #b45309;
  --couleur-erreur: #b42318;
  --couleur-desactive-fond: #ece8df;

  --espace-2: 0.5rem;   /* 8 */
  --espace-3: 1rem;     /* 16 */
  --espace-4: 1.5rem;   /* 24 */
  --espace-6: 3rem;     /* 48 */

  --rayon-bouton: 0.5rem;     /* 8 */
  --rayon-carte: 0.75rem;     /* 12 */
  --rayon-pilule: 1.25rem;    /* 20 */
  --largeur-contenu: 66rem;   /* 1056 */
  --largeur-filtres: 16.5rem; /* 264 */
}

/* ===== 2. Jetons sémantiques : à quoi sert la valeur ===== */
:root {
  --action-fond: var(--couleur-primaire);
  --action-fond-survol: var(--couleur-primaire-fonce);
  --action-texte: #ffffff;
  --focus-anneau: 3px solid var(--couleur-focus);
}

/* ===== Base ===== */
*,
*::before,
*::after {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  color: var(--couleur-texte);
  background: var(--couleur-fond);
}

:focus-visible {
  outline: var(--focus-anneau);
  outline-offset: 3px;
}

.conteneur {
  max-width: calc(var(--largeur-contenu) + 2 * var(--espace-4));
  margin: 0 auto;
  padding: 0 var(--espace-4);
}

.visuellement-cache {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

/* ===== Titre de page ===== */
.titre-page {
  padding: var(--espace-6) 0 var(--espace-4);
  background: var(--couleur-fond-doux);
}

.titre-page h1 {
  margin: 0 0 var(--espace-2);
  font-size: 2rem;
  line-height: 1.25;
}

.titre-page p {
  margin: 0;
}

/* ===== Mise en page : une colonne, puis filtres à gauche à partir de 60rem ===== */
.mise-en-page {
  display: grid;
  gap: var(--espace-4);
  padding-top: var(--espace-4);
  padding-bottom: var(--espace-6);
}

@media (min-width: 60rem) {
  .mise-en-page {
    grid-template-columns: var(--largeur-filtres) 1fr;
    padding-top: var(--espace-6);
  }

  .titre-page h1 {
    font-size: 2.5rem;
    line-height: 1.2;
  }

  .titre-page p {
    font-size: 1.125rem;
  }
}

/* ===== Composant : boutons ===== */
.bouton,
.bouton-secondaire {
  display: inline-block;
  min-height: 2.5rem;
  padding: var(--espace-2) var(--espace-4);
  border-radius: var(--rayon-bouton);
  font: inherit;
  font-weight: 700;
  text-align: center;
  text-decoration: none;
  cursor: pointer;
}

.bouton {
  border: 0;
  background: var(--action-fond);
  color: var(--action-texte);
}

.bouton:hover {
  background: var(--action-fond-survol);
}

.bouton-secondaire {
  border: 2px solid var(--action-fond);
  background: var(--couleur-fond);
  color: var(--action-fond);
}

.bouton-secondaire:hover {
  background: var(--couleur-survol-doux);
}

.bouton-secondaire:disabled {
  border-color: transparent;
  background: var(--couleur-desactive-fond);
  color: var(--couleur-discret);
  cursor: not-allowed;
}

.lien {
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  color: var(--couleur-primaire);
  text-decoration: underline;
  cursor: pointer;
}

/* ===== Composant : filtres ===== */
.filtres {
  min-width: 0; /* sans cela, la largeur naturelle du champ élargit la colonne de 264 */
}

.panneau {
  display: grid;
  gap: var(--espace-2);
}

.panneau h2 {
  margin: 0;
  font-size: 1.25rem;
}

.panneau label,
legend {
  font-size: 0.875rem;
  font-weight: 700;
}

.panneau .case {
  font-size: 1rem;
  font-weight: 400;
}

input[type="search"] {
  width: 100%;
  min-height: 3rem;
  padding: var(--espace-2) var(--espace-3);
  border: 1px solid var(--couleur-discret);
  border-radius: var(--rayon-bouton);
  font: inherit;
}

input[type="search"]:focus-visible {
  border: 2px solid var(--couleur-primaire);
}

input[aria-invalid="true"] {
  border: 2px solid var(--couleur-erreur);
}

.message-erreur {
  margin: 0;
  font-size: 0.875rem;
  color: var(--couleur-erreur);
}

.message-erreur::before {
  content: "! ";
  font-weight: 700;
}

fieldset {
  margin: var(--espace-2) 0 0;
  padding: 0;
  border: 0;
}

.bascules {
  display: flex;
  flex-wrap: wrap;
  gap: var(--espace-2);
  margin-top: var(--espace-2);
}

.bascule {
  min-height: 2.5rem;
  padding: 0 var(--espace-3);
  border: 1px solid var(--couleur-primaire);
  border-radius: var(--rayon-pilule);
  background: var(--couleur-fond);
  font: inherit;
  color: var(--couleur-primaire);
  cursor: pointer;
}

.bascule:hover {
  background: var(--couleur-survol-doux);
}

.bascule .coche {
  display: none;
}

.bascule[aria-pressed="true"] {
  background: var(--action-fond);
  color: var(--action-texte);
  font-weight: 700;
}

.bascule[aria-pressed="true"] .coche {
  display: inline;
}

/* Téléphone et tablette : panneau replié derrière le bouton « Filtres » */
@media (max-width: 59.99rem) {
  .bouton-filtres {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
  }

  /* chevron : vers le bas quand le panneau est replié, vers le haut quand il est déplié */
  .bouton-filtres::after {
    content: "";
    width: 0.5rem;
    height: 0.5rem;
    border-right: 2px solid currentColor;
    border-bottom: 2px solid currentColor;
    transform: rotate(45deg);
  }

  .bouton-filtres[aria-expanded="true"]::after {
    transform: rotate(-135deg);
  }

  .bouton-filtres[aria-expanded="false"] + .panneau {
    display: none;
  }

  .panneau {
    margin-top: var(--espace-3);
  }
}

@media (min-width: 60rem) {
  .bouton-filtres {
    display: none;
  }
}

/* ===== Composant : liste et carte d'atelier ===== */
.compteur {
  margin: 0 0 var(--espace-3);
  color: var(--couleur-discret);
}

.cartes {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr));
  gap: var(--espace-4);
  margin: 0;
  padding: 0;
  list-style: none;
}

.carte {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--espace-2);
  padding: var(--espace-4);
  border: 1px solid var(--couleur-bordure);
  border-radius: var(--rayon-carte);
}

.etiquette {
  padding: 0.125rem 0.75rem;
  border-radius: var(--rayon-carte);
  background: var(--couleur-fond-doux);
  font-size: 0.875rem;
}

.carte-titre {
  margin: 0;
  font-size: 1.25rem;
  line-height: 1.4;
}

.carte-date,
.carte-places {
  margin: 0;
  font-size: 0.875rem;
}

.carte-date {
  color: var(--couleur-discret);
}

.carte .bouton {
  align-self: stretch;
  margin-top: auto;
}

.vide {
  padding: var(--espace-4);
  border: 1px solid var(--couleur-bordure);
  border-radius: var(--rayon-carte);
  background: var(--couleur-fond-doux);
}`;

const script = `// ===== Données (viendraient d'une API) =====
type Theme = 'freins' | 'transmission' | 'roues' | 'entretien';
interface Atelier {
  id: string;
  theme: Theme;
  titre: string;
  quand: string;
  places: number;
}

const ateliers: Atelier[] = [
  { id: 'patins', theme: 'freins', titre: 'Régler des freins à patins', quand: 'Samedi, 10 h', places: 3 },
  { id: 'hydrau', theme: 'freins', titre: 'Purger des freins hydrauliques', quand: 'Samedi, 14 h', places: 0 },
  { id: 'chaine', theme: 'transmission', titre: 'Entretenir sa chaîne', quand: 'Mercredi, 18 h', places: 5 },
  { id: 'crevaison', theme: 'roues', titre: 'Réparer une crevaison', quand: 'Samedi, 10 h', places: 2 },
  { id: 'hiver', theme: 'entretien', titre: "Révision avant l'hiver", quand: 'Mercredi, 18 h', places: 6 },
];

const nomsDeTheme: Record<Theme, string> = {
  freins: 'Freins',
  transmission: 'Transmission',
  roues: 'Roues',
  entretien: 'Entretien',
};

// ===== Composant « Carte d'atelier » : des données en entrée, un élément en sortie =====
const gabarit = document.querySelector<HTMLTemplateElement>('#gabarit-carte')!;

function carteAtelier(atelier: Atelier): HTMLLIElement {
  const carte = gabarit.content.firstElementChild!.cloneNode(true) as HTMLLIElement;
  carte.querySelector('.etiquette')!.textContent = nomsDeTheme[atelier.theme];
  carte.querySelector('.carte-titre')!.textContent = atelier.titre;
  carte.querySelector('.carte-date')!.textContent = atelier.quand;
  carte.querySelector('.carte-places')!.textContent =
    \`\${atelier.places} place\${atelier.places > 1 ? 's' : ''} restante\${atelier.places > 1 ? 's' : ''}\`;
  const lien = carte.querySelector<HTMLAnchorElement>('.bouton')!;
  lien.href = \`#inscription-\${atelier.id}\`;
  // Le nom accessible précise l'atelier : sinon, cinq liens « S'inscrire » identiques
  lien.setAttribute('aria-label', \`S'inscrire : \${atelier.titre}\`);
  return carte;
}

// ===== État des filtres =====
const filtres = { recherche: '', themes: new Set<Theme>(), placesLibres: false };

const normaliser = (texte: string): string =>
  texte.normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toLowerCase();

function correspond(atelier: Atelier): boolean {
  if (filtres.themes.size > 0 && !filtres.themes.has(atelier.theme)) return false;
  if (filtres.placesLibres && atelier.places === 0) return false;
  if (filtres.recherche.length >= 2 && !normaliser(atelier.titre).includes(normaliser(filtres.recherche))) return false;
  return true;
}

// ===== Rendu =====
const liste = document.querySelector<HTMLUListElement>('#cartes')!;
const compteur = document.querySelector<HTMLParagraphElement>('#compteur')!;
const vide = document.querySelector<HTMLParagraphElement>('#vide')!;
const recherche = document.querySelector<HTMLInputElement>('#recherche')!;
const erreurRecherche = document.querySelector<HTMLParagraphElement>('#erreur-recherche')!;
const reinitialiser = document.querySelector<HTMLButtonElement>('#reinitialiser')!;
const bascules = document.querySelectorAll<HTMLButtonElement>('.bascule');
const placesLibres = document.querySelector<HTMLInputElement>('#places-libres')!;

function afficher(): void {
  const resultats = ateliers.filter(correspond);
  liste.replaceChildren(...resultats.map(carteAtelier));
  compteur.textContent = \`\${resultats.length} atelier\${resultats.length > 1 ? 's' : ''}\`;
  vide.hidden = resultats.length > 0;

  // État « erreur » du champ : une seule lettre ne filtre pas, on le dit
  const enErreur = filtres.recherche.length === 1;
  erreurRecherche.hidden = !enErreur;
  if (enErreur) recherche.setAttribute('aria-invalid', 'true');
  else recherche.removeAttribute('aria-invalid');

  // État « désactivé » : rien à réinitialiser
  reinitialiser.disabled = filtres.recherche === '' && filtres.themes.size === 0 && !filtres.placesLibres;
}

// ===== Événements =====
recherche.addEventListener('input', () => {
  filtres.recherche = recherche.value.trim();
  afficher();
});

for (const bascule of bascules) {
  bascule.addEventListener('click', () => {
    const theme = bascule.dataset.theme as Theme;
    const actif = bascule.getAttribute('aria-pressed') !== 'true';
    bascule.setAttribute('aria-pressed', String(actif));
    if (actif) filtres.themes.add(theme);
    else filtres.themes.delete(theme);
    afficher();
  });
}

placesLibres.addEventListener('change', () => {
  filtres.placesLibres = placesLibres.checked;
  afficher();
});

function toutReinitialiser(): void {
  filtres.recherche = '';
  filtres.themes.clear();
  filtres.placesLibres = false;
  recherche.value = '';
  placesLibres.checked = false;
  for (const bascule of bascules) bascule.setAttribute('aria-pressed', 'false');
  afficher();
  recherche.focus(); // le bouton qui avait le focus vient d'être désactivé
}

reinitialiser.addEventListener('click', toutReinitialiser);
document.querySelector('#reinitialiser-vide')!.addEventListener('click', toutReinitialiser);

// Bouton « Filtres » (téléphone et tablette) : ouvre et ferme le panneau
const boutonFiltres = document.querySelector<HTMLButtonElement>('.bouton-filtres')!;
boutonFiltres.addEventListener('click', () => {
  const ouvert = boutonFiltres.getAttribute('aria-expanded') === 'true';
  boutonFiltres.setAttribute('aria-expanded', String(!ouvert));
});

afficher();`;

/** Playground : la page « Les ateliers », jetons, composants, états, responsive */
export const playgroundAteliers: Record<string, string> = {
  '/index.html': html,
  '/styles.css': styles,
  '/script.ts': script,
};

/** Quiz : jeton sémantique et redéfinition locale */
export const quizJetons = `:root {
  --couleur-primaire: #1d6b4f;                /* vert */
  --action-fond: var(--couleur-primaire);
}

.carte {
  --couleur-primaire: #b45309;                /* orange, pour cette carte seulement ? */
}

.bouton {
  background: var(--action-fond);
}

<!-- HTML -->
<li class="carte">
  <a class="bouton" href="#inscription">S'inscrire</a>
</li>`;

/** Quiz : combien de colonnes ? */
export const quizColonnes = `/* La zone de résultats mesure 760 px de large (1rem = 16px). */
.cartes {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr));
  gap: 1.5rem;
}`;

// ── Revue de diff (AICodeReview, format « diff ») ─────────────────────────────────────

const diffEclairage = `diff --git a/index.html b/index.html
@@ -37,6 +37,7 @@
             <button type="button" class="bascule" aria-pressed="false" data-theme="transmission"><span class="coche" aria-hidden="true">✓</span> Transmission</button>
             <button type="button" class="bascule" aria-pressed="false" data-theme="roues"><span class="coche" aria-hidden="true">✓</span> Roues</button>
             <button type="button" class="bascule" aria-pressed="false" data-theme="entretien"><span class="coche" aria-hidden="true">✓</span> Entretien</button>
+            <button type="button" class="bascule" aria-pressed="false" data-theme="eclairage"><span class="coche" aria-hidden="true">✓</span> Éclairage</button>
           </div>
         </fieldset>
 
diff --git a/script.ts b/script.ts
@@ -1,5 +1,5 @@
 // ===== Données (viendraient d'une API) =====
-type Theme = 'freins' | 'transmission' | 'roues' | 'entretien';
+type Theme = 'freins' | 'transmission' | 'roues' | 'entretien' | 'eclairage';
 interface Atelier {
   id: string;
   theme: Theme;
@@ -15,6 +15,7 @@ const ateliers: Atelier[] = [
   { id: 'chaine', theme: 'transmission', titre: 'Entretenir sa chaîne', quand: 'Mercredi, 18 h', places: 5 },
   { id: 'crevaison', theme: 'roues', titre: 'Réparer une crevaison', quand: 'Samedi, 10 h', places: 2 },
   { id: 'hiver', theme: 'entretien', titre: "Révision avant l'hiver", quand: 'Mercredi, 18 h', places: 6 },
+  { id: 'eclairage', theme: 'eclairage', titre: 'Installer un éclairage fixe', quand: 'Mercredi, 18 h', places: 4 },
 ];
 
 const nomsDeTheme: Record<Theme, string> = {
@@ -22,6 +23,7 @@ const nomsDeTheme: Record<Theme, string> = {
   transmission: 'Transmission',
   roues: 'Roues',
   entretien: 'Entretien',
+  eclairage: 'Éclairage',
 };`;

/** Revue de diff (S3) : une intégration sans défaut grave */
export const revueEclairage: RevueDiff = {
  title: 'Revue de diff : un nouveau thème « Éclairage »',
  request:
    "L'association ouvre un atelier « Installer un éclairage fixe » (mercredi, 18 h, 4 places). Ajoutez le thème « Éclairage » aux filtres, avec le même composant de bascule que les autres thèmes, et l'atelier aux données. Aucun autre changement.",
  agentSummary:
    'Thème « eclairage » ajouté au type Theme, à nomsDeTheme et aux bascules ; atelier ajouté aux données. Vérifié : la bascule filtre bien, et le compteur annonce « 1 atelier ».',
  code: diffEclairage,
  criteria: [],
  decision: 'accepter',
  decisionExplanation:
    "Le diff fait exactement ce qui est demandé, avec les composants existants : la bascule reprend le gabarit des autres (aria-pressed, coche décorative), les styles ne changent pas, et le type Record<Theme, string> a obligé à compléter nomsDeTheme. Il n'y a rien à demander. Avant d'approuver, vérifiez-le comme à l'étape 4 : la bascule au clavier, le compteur, et la largeur téléphone, où la rangée de bascules, plus longue, doit passer à la ligne sans déborder.",
  falseAlarms: [
    {
      lines: rangsDe(diffEclairage, '+            <button type="button" class="bascule"'),
      explanation:
        "Correct : même structure que les quatre autres bascules. La coche est aria-hidden parce qu'aria-pressed porte déjà l'état ; data-theme reprend la clé du type Theme, sans accent, comme les autres.",
    },
    {
      lines: rangsDe(diffEclairage, "+type Theme = 'freins'"),
      explanation:
        "Correct, et c'est le bon endroit pour commencer : en ajoutant le thème à l'union, TypeScript signale chaque endroit à compléter (ici nomsDeTheme, typé Record<Theme, string>).",
    },
    {
      lines: rangsDe(diffEclairage, "+  { id: 'eclairage', theme: 'eclairage'"),
      explanation:
        "Correct : les données suivent la demande (mercredi, 18 h, 4 places). Que l'id et le thème portent le même mot n'est pas un problème : ce sont deux champs différents.",
    },
    {
      lines: rangsDe(diffEclairage, "-type Theme = 'freins'"),
      explanation:
        "Correct : la ligne supprimée est remplacée juste en dessous par la même union, augmentée du nouveau thème.",
    },
  ],
};
