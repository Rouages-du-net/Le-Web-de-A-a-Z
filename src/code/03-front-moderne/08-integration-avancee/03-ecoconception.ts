// Code des exemples interactifs de la page `03-front-moderne/08-integration-avancee/03-ecoconception.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Script de mesure, commun aux deux playgrounds : éléments du DOM, règles CSS utilisées ou non. */
const mesure = `// Mesure de la page : nombre d'éléments du DOM, règles CSS qui ne servent à rien.
// Ce script ne modifie pas la page ; il affiche son rapport dans <output id="mesure">.

type Bilan = { regles: number; inutiles: string[]; octets: number; octetsInutiles: number };

/** Retire les pseudo-classes et pseudo-éléments : on cherche si l'élément EXISTE dans la page. */
function selecteurDeBase(selecteur: string): string {
  return selecteur.replace(/::?[a-z-]+(\\([^)]*\\))?/g, '').trim() || '*';
}

function sertDansLaPage(selecteurs: string): boolean {
  return selecteurs.split(',').some((s) => {
    try {
      return document.querySelector(selecteurDeBase(s)) !== null;
    } catch {
      return true; // sélecteur que querySelector ne sait pas lire : on le garde, par prudence
    }
  });
}

function analyser(regles: CSSRuleList, bilan: Bilan): void {
  for (const regle of Array.from(regles)) {
    if (regle instanceof CSSStyleRule) {
      bilan.regles++;
      bilan.octets += regle.cssText.length;
      if (!sertDansLaPage(regle.selectorText)) {
        bilan.inutiles.push(regle.selectorText);
        bilan.octetsInutiles += regle.cssText.length;
      }
    } else if (regle instanceof CSSMediaRule || regle instanceof CSSSupportsRule) {
      analyser(regle.cssRules, bilan); // les règles imbriquées dans @media et @supports
    }
  }
}

const bilan: Bilan = { regles: 0, inutiles: [], octets: 0, octetsInutiles: 0 };
for (const feuille of Array.from(document.styleSheets)) analyser(feuille.cssRules, bilan);

const elements = document.querySelectorAll('body *').length;
const part = bilan.octets ? Math.round((100 * bilan.octetsInutiles) / bilan.octets) : 0;
const sortie = document.querySelector<HTMLOutputElement>('#mesure')!;
sortie.innerHTML = \`
  <strong>Mesure</strong>
  <span>\${elements} éléments dans le DOM</span>
  <span>\${bilan.regles} règles CSS, dont \${bilan.inutiles.length} inutiles</span>
  <span>CSS inutile : environ \${bilan.octetsInutiles} caractères sur \${bilan.octets} (\${part} %)</span>\`;
console.log('Règles inutiles :', bilan.inutiles.join(' | ') || 'aucune');`;

const pageAteliers = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Prochains ateliers · La Rustine</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <main>
    <h1>Prochains ateliers</h1>
    <ul class="ateliers">
      <li class="atelier">
        <h2>Réparer une crevaison</h2>
        <p class="date">Samedi, 10 h</p>
        <a class="bouton" href="#crevaison">S'inscrire</a>
      </li>
      <li class="atelier">
        <h2>Régler ses freins</h2>
        <p class="date">Samedi, 14 h</p>
        <a class="bouton" href="#freins">S'inscrire</a>
      </li>
      <li class="atelier">
        <h2>Entretenir sa chaîne</h2>
        <p class="date">Mercredi, 18 h</p>
        <a class="bouton" href="#chaine">S'inscrire</a>
      </li>
    </ul>
  </main>
  <output id="mesure" aria-live="polite"></output>
  <script src="script.ts"></script>
</body>
</html>`;

/** Base commune des deux feuilles : ce que la page utilise vraiment. */
const cssUtile = `:root {
  --couleur-texte: #1f2933;
  --couleur-fond-doux: #f4f1ea;
  --couleur-primaire: #1d6b4f;
  --couleur-discret: #5f6670;
}

body {
  margin: 0;
  padding: 1.5rem;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  color: var(--couleur-texte);
  background: var(--couleur-fond-doux);
}

.ateliers {
  display: grid;
  gap: 1rem;
  padding: 0;
  list-style: none;
}

.atelier {
  padding: 1rem 1.5rem;
  border-radius: 0.75rem;
  background: #ffffff;
}

.atelier h2 {
  margin: 0;
  font-size: 1.125rem;
}

.date {
  margin: 0 0 0.5rem;
  color: var(--couleur-discret);
}

.bouton {
  display: inline-block;
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  background: var(--couleur-primaire);
  color: #ffffff;
  font-weight: 700;
}

.bouton:focus-visible {
  outline: 3px solid #b45309;
  outline-offset: 3px;
}

#mesure {
  display: grid;
  gap: 0.25rem;
  margin-top: 1.5rem;
  padding: 0.75rem 1rem;
  border: 2px dashed var(--couleur-discret);
  border-radius: 0.5rem;
  font-size: 0.875rem;
}`;

/** Un « kit » copié d'un ancien projet : carrousel, modale, onglets… que la page n'utilise pas. */
const cssInutile = `

/* ===== Kit copié depuis un ancien projet ===== */
.carrousel {
  position: relative;
  overflow: hidden;
}

.carrousel-piste {
  display: flex;
  transition: transform 0.6s ease;
}

.carrousel-fleche {
  position: absolute;
  top: 50%;
  padding: 0.5rem;
  border: 0;
  background: rgb(0 0 0 / 0.5);
  color: #ffffff;
}

.modale {
  position: fixed;
  inset: 0;
  display: grid;
  place-items: center;
  background: rgb(0 0 0 / 0.6);
}

.modale-boite {
  max-width: 32rem;
  padding: 2rem;
  border-radius: 1rem;
  background: #ffffff;
}

.onglets {
  display: flex;
  gap: 0.25rem;
  border-bottom: 1px solid #d6d1c4;
}

.onglet[aria-selected="true"] {
  border-bottom: 3px solid var(--couleur-primaire);
}

.badge-nouveau {
  padding: 0.125rem 0.5rem;
  border-radius: 999px;
  background: #b45309;
  color: #ffffff;
  font-size: 0.75rem;
}

.bandeau-cookies {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 1rem;
  background: var(--couleur-texte);
  color: #ffffff;
}

@media (min-width: 60rem) {
  .ateliers {
    grid-template-columns: repeat(3, 1fr);
  }

  .carrousel-fleche {
    padding: 1rem;
  }

  .modale-boite {
    max-width: 40rem;
  }
}`;

/** Playground : mesurer le CSS inutile d'une page */
export const playgroundCssInutile: Record<string, string> = {
  '/index.html': pageAteliers,
  '/styles.css': cssUtile + cssInutile,
  '/script.ts': mesure,
};

/** Quiz : polices déclarées et polices téléchargées */
export const quizPolices = `/* styles.css : 8 fichiers WOFF2 déclarés */
@font-face { font-family: Atelier; src: url(400.woff2); font-weight: 400; }
@font-face { font-family: Atelier; src: url(400i.woff2); font-weight: 400; font-style: italic; }
@font-face { font-family: Atelier; src: url(500.woff2); font-weight: 500; }
@font-face { font-family: Atelier; src: url(500i.woff2); font-weight: 500; font-style: italic; }
@font-face { font-family: Atelier; src: url(700.woff2); font-weight: 700; }
@font-face { font-family: Atelier; src: url(700i.woff2); font-weight: 700; font-style: italic; }
@font-face { font-family: Atelier; src: url(900.woff2); font-weight: 900; }
@font-face { font-family: Atelier; src: url(900i.woff2); font-weight: 900; font-style: italic; }

body { font-family: Atelier, system-ui, sans-serif; font-weight: 400; }
h1, h2, strong { font-weight: 700; }

<!-- index.html : la seule page du site -->
<h1>Prochains ateliers</h1>
<p>Venez avec votre vélo, <em>même en mauvais état</em>.</p>
<p><strong>Inscription obligatoire.</strong></p>`;

/** Quiz : un fichier versionné et son en-tête de cache */
export const quizCache = `# Réponse du serveur, première visite (lundi)
GET /assets/index-B3f9a1c2.js
HTTP/1.1 200 OK
Content-Type: text/javascript
Cache-Control: public, max-age=31536000, immutable
Content-Length: 48213

# Mardi, le même visiteur revient sur la page d'accueil (en suivant un lien).
# Le HTML référence toujours /assets/index-B3f9a1c2.js.`;
