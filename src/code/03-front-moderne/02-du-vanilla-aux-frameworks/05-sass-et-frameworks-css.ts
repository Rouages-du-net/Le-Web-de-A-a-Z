// Code des exemples interactifs de la page `03-front-moderne/02-du-vanilla-aux-frameworks/05-sass-et-frameworks-css.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quiz : que produit l'imbrication ? (sortie vérifiée avec Dart Sass 1.108) */
export const quizImbrication = `// menu.scss
.menu {
  a {
    color: navy;

    &:hover {
      color: purple;
    }

    .menu--ouvert & {
      font-weight: bold;
    }
  }
}`;

/** Quiz : la classe construite à l'exécution */
export const quizClasseDynamique = `// Pastille.tsx, dans un projet Tailwind CSS 4
type Statut = 'ouvert' | 'complet';
const couleurs: Record<Statut, string> = { ouvert: 'green', complet: 'red' };

export function Pastille({ statut }: { statut: Statut }) {
  return (
    <span className={\`rounded px-2 text-white bg-\${couleurs[statut]}-700\`}>
      {statut}
    </span>
  );
}
// Aucun autre fichier du projet n'écrit bg-green-700 ni bg-red-700.`;

/** Playground : navigation adaptative et images srcset */
export const playgroundNavigation: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <header class="entete">
    <a class="logo" href="#programme">Festival Lumière</a>
    <nav class="navigation" aria-label="Navigation principale">
      <button type="button" class="bouton-menu" aria-expanded="false" aria-controls="menu-principal">
        Menu
      </button>
      <ul id="menu-principal" class="menu">
        <li><a href="#programme" aria-current="page">Programme</a></li>
        <li><a href="#billetterie">Billetterie</a></li>
        <li><a href="#acces">Accès</a></li>
        <li><a href="#benevoles">Bénévoles</a></li>
      </ul>
    </nav>
  </header>

  <main id="programme">
    <h1>Programme</h1>
    <figure>
      <img id="affiche"
        sizes="(min-width: 48rem) 50vw, 100vw"
        width="1600" height="900"
        alt="Affiche du festival : une lanterne violette sur fond sombre">
      <figcaption>Fichier choisi par le navigateur : <strong id="choix">…</strong></figcaption>
    </figure>
    <p class="aide">
      Passez l'aperçu en plein écran, puis revenez : le menu change de forme à 48rem.
      Au clavier : Tab jusqu'au bouton « Menu », Entrée pour ouvrir, Échap pour refermer.
    </p>
  </main>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `/* Mobile d'abord : le menu replié derrière un bouton */
* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: system-ui, sans-serif;
  color: #1e293b;
  background: #ffffff;
}
.entete {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid #cbd5e1;
}
.logo { font-weight: 700; color: #1e293b; text-decoration: none; }
.navigation {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  flex: 1 1 12rem;
}
.bouton-menu {
  padding: 0.5rem 0.9rem;
  border: 2px solid #5b21b6;
  border-radius: 0.5rem;
  background: #ffffff;
  color: #5b21b6;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}
.bouton-menu[aria-expanded="true"] { background: #5b21b6; color: #ffffff; }
.menu {
  display: none;            /* replié par défaut sur petit écran */
  width: 100%;
  margin: 0;
  padding: 0;
  list-style: none;
}
.bouton-menu[aria-expanded="true"] + .menu { display: block; }
.menu a {
  display: block;
  padding: 0.75rem 0.25rem;  /* cible tactile confortable */
  color: #5b21b6;
  text-decoration: none;
  border-top: 1px solid #e2e8f0;
}
.menu a[aria-current="page"] { font-weight: 700; text-decoration: underline; }
a:focus-visible, button:focus-visible { outline: 3px solid #1e293b; outline-offset: 2px; }

main { padding: 1rem; max-width: 60rem; margin: 0 auto; }
img { max-width: 100%; height: auto; display: block; }
figure { margin: 0; }
figcaption, .aide { font-size: 0.9rem; color: #475569; }

/* À partir de 48rem : tous les liens tiennent, le bouton disparaît */
@media (min-width: 48rem) {
  .bouton-menu { display: none; }
  .menu { display: flex; justify-content: flex-end; gap: 1rem; }
  .menu a { border-top: none; padding: 0.5rem 0.25rem; }
  figure { width: 50%; }
}`,
  '/script.ts': `// 1. Le bouton de menu : un « disclosure » (aria-expanded + aria-controls)
const bouton = document.querySelector<HTMLButtonElement>('.bouton-menu')!;
const menu = document.querySelector<HTMLUListElement>('#menu-principal')!;

function basculer(ouvrir: boolean): void {
  bouton.setAttribute('aria-expanded', String(ouvrir));
}

bouton.addEventListener('click', () => {
  basculer(bouton.getAttribute('aria-expanded') !== 'true');
});

// Échap referme le menu et rend le focus au bouton
document.addEventListener('keydown', (e: KeyboardEvent) => {
  if (e.key === 'Escape' && bouton.getAttribute('aria-expanded') === 'true') {
    basculer(false);
    bouton.focus();
  }
});

// Choisir un lien referme aussi le menu
menu.addEventListener('click', (e: MouseEvent) => {
  if ((e.target as HTMLElement).closest('a')) basculer(false);
});

// 2. srcset : trois fichiers fabriqués ici en SVG, pour voir lequel le navigateur choisit
function affiche(largeur: number): string {
  const hauteur = Math.round((largeur * 9) / 16);
  const svg = \`<svg xmlns="http://www.w3.org/2000/svg" width="\${largeur}" height="\${hauteur}">
    <rect width="100%" height="100%" fill="#2e1065"/>
    <circle cx="50%" cy="45%" r="\${hauteur / 5}" fill="#a78bfa"/>
    <text x="50%" y="85%" font-size="\${hauteur / 9}" fill="#ffffff" text-anchor="middle"
      font-family="sans-serif">affiche-\${largeur}.svg</text></svg>\`;
  // Une adresse blob: joue le rôle d'un fichier sur le serveur
  return URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
}

const fichiers = new Map<string, number>(); // adresse → largeur réelle du fichier
for (const largeur of [400, 800, 1600]) fichiers.set(affiche(largeur), largeur);

const image = document.querySelector<HTMLImageElement>('#affiche')!;
const choix = document.querySelector<HTMLElement>('#choix')!;

image.addEventListener('load', () => {
  const largeurAffichee = Math.round(image.getBoundingClientRect().width);
  choix.textContent = \`affiche-\${fichiers.get(image.currentSrc)}.svg (affichée sur \${largeurAffichee} px, densité \${window.devicePixelRatio})\`;
});

image.srcset = [...fichiers].map(([adresse, largeur]) => \`\${adresse} \${largeur}w\`).join(', ');`,
};
