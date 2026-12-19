// Code des exemples interactifs de la page `04-specialisation/01-front-profondeur/06-outillage-front.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.
//
// Les sorties citées dans la page ont été obtenues le 19/12/2026 avec Node 22.23,
// npm 10.9 et 12.2, pnpm 12.30, Yarn 4.19, Vite 8.4, PostCSS 8.5, Autoprefixer 10.7,
// Lightning CSS 1.33 et le paquet semver (pour les plages de versions).

/** Quiz : trois plages de versions, sans lockfile (vérifié avec semver.maxSatisfying). */
export const quizPlages = `// Versions de « palette-festival » publiées sur le registre :
//   1.3.9  1.4.0  1.4.2  1.4.7  1.5.0  1.9.3  2.0.0  2.1.0-beta.1

// Trois projets, chacun SANS lockfile, lancent « npm install ».
// Projet A, dans package.json :
"palette-festival": "^1.4.2"
// Projet B :
"palette-festival": "~1.4.2"
// Projet C :
"palette-festival": ">=1.4.2"`;

/** Quiz : la dépendance fantôme, avec npm puis avec pnpm (vérifié avec npm 10.9 et pnpm 12.30). */
export const quizFantome = `// package.json : une seule dépendance déclarée
{
  "type": "module",
  "dependencies": { "express": "^5.0.0" }
}

// serveur.js : « accepts » est une dépendance d'express,
// jamais déclarée par le projet
import express from 'express';
import accepts from 'accepts';
console.log(typeof accepts);

// Équipe 1 : npm install,  puis node serveur.js
// Équipe 2 : pnpm install, puis node serveur.js`;

/** Quiz : ce qu'Autoprefixer fait, et ne fait pas (vérifié avec Autoprefixer 10.7). */
export const quizAutoprefixer = `/* carte.css */
.carte {
  user-select: none;
  backdrop-filter: blur(4px);
  color: oklch(55% 0.2 290);

  & .carte__titre {
    margin: 0;
  }
}

/* postcss.config.js
   export default { plugins: { autoprefixer: {} } };
   .browserslistrc
   safari 14                                          */`;

/** Quiz : ce que Vite 8 fait sans configuration (vérifié avec Vite 8.4.4). */
export const quizVite = `/* src/styles.css, importé par main.ts.
   Projet Vite créé sans rien ajouter :
   pas de postcss.config.js, pas de .browserslistrc,
   pas d'option css ni build dans vite.config.ts.   */
.carte {
  user-select: none;

  & .carte__titre {
    margin: 0;
  }
}

/* Que contient le fichier dist/assets/index-….css
   après « npm run build » ?                        */`;

/** Playground : un interpréteur des plages de versions de npm (sous-ensemble). */
export const playgroundPlages: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Quelle version sera installée ?</h1>
  <p>
    Le paquet fictif <code>palette-festival</code> a publié les versions ci-dessous.
    Écrivez une plage comme dans <code>package.json</code>.
  </p>

  <p>
    <label for="plage">Plage de versions</label>
    <input id="plage" value="^1.4.2" spellcheck="false" autocomplete="off">
  </p>
  <p class="exemples">
    Essayer :
    <button type="button">^1.4.2</button>
    <button type="button">~1.4.2</button>
    <button type="button">1.4.2</button>
    <button type="button">&gt;=1.4.2</button>
    <button type="button">^0.9.0</button>
    <button type="button">1.x || &gt;=2.0.0</button>
    <button type="button">*</button>
  </p>

  <ul id="versions" aria-label="Versions publiées"></ul>

  <p>
    <label for="verrou">Version notée dans le lockfile</label>
    <select id="verrou"></select>
  </p>

  <div id="verdict" aria-live="polite">
    <p id="install"></p>
    <p id="ci"></p>
  </div>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 36rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  background: #f8fafc;
  color: #0f172a;
  line-height: 1.5;
}
h1 { font-size: 1.3rem; margin: 0 0 0.5rem; }
label { display: block; font-weight: 600; }
input, select { font: 1rem ui-monospace, monospace; padding: 0.3rem 0.5rem; }
.exemples button {
  font: 0.9rem ui-monospace, monospace;
  margin: 0.15rem;
  padding: 0.2rem 0.5rem;
  border: 1px solid #64748b;
  border-radius: 4px;
  background: #fff;
  color: inherit;
  cursor: pointer;
}
.exemples button:focus-visible, input:focus-visible, select:focus-visible {
  outline: 3px solid #4338ca;
  outline-offset: 2px;
}
#versions {
  list-style: none;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(9.5rem, 1fr));
  gap: 0.35rem;
}
#versions li {
  font-family: ui-monospace, monospace;
  padding: 0.3rem 0.5rem;
  border-radius: 4px;
  border: 2px solid #cbd5e1;
  background: #fff;
}
/* L'état est écrit en toutes lettres : la couleur n'est qu'un renfort */
#versions li.oui { border-color: #15803d; background: #dcfce7; }
#versions li.choisie { border-width: 3px; font-weight: 700; }
#verdict p { margin: 0.4rem 0; }
.erreur { color: #b91c1c; font-weight: 600; }`,
  '/script.ts': `// Un mini-interpréteur des plages de versions de npm.
// Sous-ensemble : ^, ~, version exacte, >=, >, <=, <, x et *, plusieurs
// comparateurs séparés par des espaces (ET) et des ensembles séparés par || (OU).
// Les résultats ont été comparés à ceux du paquet « semver », utilisé par npm.

interface Version { majeur: number; mineur: number; correctif: number; pre: string }
type Comparateur = { op: '>=' | '>' | '<=' | '<' | '='; v: Version };

const PUBLIEES = ['0.9.0', '1.0.0', '1.3.9', '1.4.0', '1.4.2', '1.4.7',
  '1.5.0', '1.9.3', '2.0.0', '2.1.0-beta.1'];

function lire(texte: string): Version | null {
  const m = /^(\\d+)\\.(\\d+)\\.(\\d+)(?:-([0-9A-Za-z.-]+))?$/.exec(texte.trim());
  if (!m) return null;
  return { majeur: +m[1], mineur: +m[2], correctif: +m[3], pre: m[4] ?? '' };
}

const v = (majeur: number, mineur: number, correctif: number): Version =>
  ({ majeur, mineur, correctif, pre: '' });

function comparer(a: Version, b: Version): number {
  const d = a.majeur - b.majeur || a.mineur - b.mineur || a.correctif - b.correctif;
  if (d !== 0) return d;
  if (a.pre === b.pre) return 0;
  if (!a.pre) return 1;   // 2.0.0 est plus récente que 2.0.0-beta.1
  if (!b.pre) return -1;
  return a.pre < b.pre ? -1 : 1; // simplifié : comparaison de texte
}

const joker = (p: string | undefined) => p === undefined || p === 'x' || p === 'X' || p === '*';

// Une version partielle (« 1 », « 1.4 », « 1.x ») vaut un intervalle
function intervalle(maj: number, min?: number): Comparateur[] {
  if (min === undefined) return [{ op: '>=', v: v(maj, 0, 0) }, { op: '<', v: v(maj + 1, 0, 0) }];
  return [{ op: '>=', v: v(maj, min, 0) }, { op: '<', v: v(maj, min + 1, 0) }];
}

function comparateurs(jeton: string): Comparateur[] {
  if (jeton === '*' || jeton === 'x' || jeton === '') return [];
  const op = /^(>=|<=|>|<|=)(.+)$/.exec(jeton);
  if (op) {
    const cible = lire(op[2]);
    if (!cible) throw new Error('Version complète attendue après ' + op[1] + ' : « ' + op[2] + ' »');
    return [{ op: op[1] as Comparateur['op'], v: cible }];
  }
  const m = /^([\\^~])?(\\d+|[xX*])(?:\\.(\\d+|[xX*]))?(?:\\.(\\d+|[xX*]))?(?:-([0-9A-Za-z.-]+))?$/.exec(jeton);
  if (!m) throw new Error('Plage non reconnue : « ' + jeton + ' »');
  const [, prefixe, a, b, c, pre] = m;
  if (joker(a)) return [];
  const maj = +a;
  if (joker(b)) return intervalle(maj);
  const min = +b;
  if (joker(c)) return prefixe === '^' && maj > 0
    ? [{ op: '>=', v: v(maj, min, 0) }, { op: '<', v: v(maj + 1, 0, 0) }]
    : intervalle(maj, min);
  const bas: Version = { majeur: maj, mineur: min, correctif: +c, pre: pre ?? '' };
  if (!prefixe) return [{ op: '=', v: bas }];
  if (prefixe === '~') return [{ op: '>=', v: bas }, { op: '<', v: v(maj, min + 1, 0) }];
  // ^ : on autorise tout ce qui ne change pas le premier chiffre non nul
  const haut = maj > 0 ? v(maj + 1, 0, 0) : min > 0 ? v(0, min + 1, 0) : v(0, 0, +c + 1);
  return [{ op: '>=', v: bas }, { op: '<', v: haut }];
}

function respecte(version: Version, c: Comparateur): boolean {
  const d = comparer(version, c.v);
  switch (c.op) {
    case '>=': return d >= 0;
    case '>': return d > 0;
    case '<=': return d <= 0;
    case '<': return d < 0;
    default: return d === 0;
  }
}

function satisfait(texte: string, plage: string): boolean {
  const version = lire(texte);
  if (!version) return false;
  return plage.split('||').some((ensemble) => {
    const liste = ensemble.trim().split(/\\s+/).flatMap(comparateurs);
    if (!liste.every((c) => respecte(version, c))) return false;
    // Règle de npm : une préversion (2.1.0-beta.1) n'est retenue que si la plage
    // cite une préversion du même numéro. Sinon, personne ne la reçoit par surprise.
    if (!version.pre) return true;
    return liste.some((c) => c.v.pre && c.v.majeur === version.majeur
      && c.v.mineur === version.mineur && c.v.correctif === version.correctif);
  });
}

function plusRecente(plage: string): string | null {
  const acceptees = PUBLIEES.filter((p) => satisfait(p, plage));
  acceptees.sort((a, b) => comparer(lire(a)!, lire(b)!));
  return acceptees.at(-1) ?? null;
}

// --- Interface ---
const champ = document.querySelector<HTMLInputElement>('#plage')!;
const liste = document.querySelector<HTMLUListElement>('#versions')!;
const verrou = document.querySelector<HTMLSelectElement>('#verrou')!;
const install = document.querySelector<HTMLParagraphElement>('#install')!;
const ci = document.querySelector<HTMLParagraphElement>('#ci')!;

for (const p of PUBLIEES) verrou.add(new Option(p, p, p === '1.4.2', p === '1.4.2'));

function afficher(): void {
  const plage = champ.value.trim();
  liste.replaceChildren();
  install.className = '';
  ci.className = '';
  let choisie: string | null;
  try {
    choisie = plusRecente(plage);
  } catch (e) {
    install.textContent = (e as Error).message;
    install.className = 'erreur';
    ci.textContent = '';
    return;
  }
  for (const p of PUBLIEES) {
    const ok = satisfait(p, plage);
    const li = document.createElement('li');
    li.textContent = p + (ok ? ' : acceptée' : ' : refusée') + (p === choisie ? ' (installée)' : '');
    li.className = (ok ? 'oui' : 'non') + (p === choisie ? ' choisie' : '');
    liste.append(li);
  }
  install.textContent = choisie
    ? 'npm install, sans lockfile : installe la ' + choisie + ', la plus récente acceptée.'
    : 'npm install échoue : aucune version publiée ne correspond (ETARGET).';
  if (!choisie) install.className = 'erreur';

  const verrouillee = verrou.value;
  if (satisfait(verrouillee, plage)) {
    ci.textContent = 'npm ci : installe exactement la ' + verrouillee + ' notée dans le lockfile, même si une version plus récente est acceptée.';
  } else {
    ci.textContent = 'npm ci échoue : le lockfile (' + verrouillee + ') ne respecte plus la plage de package.json. Il faut relancer npm install et commiter le nouveau lockfile.';
    ci.className = 'erreur';
  }
}

champ.addEventListener('input', afficher);
verrou.addEventListener('change', afficher);
for (const bouton of document.querySelectorAll<HTMLButtonElement>('.exemples button')) {
  bouton.addEventListener('click', () => {
    champ.value = bouton.textContent ?? '';
    afficher();
    champ.focus();
  });
}
afficher();`,
};
