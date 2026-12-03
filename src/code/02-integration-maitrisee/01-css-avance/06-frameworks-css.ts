// Code des exemples interactifs de la page `02-integration-maitrisee/01-css-avance/06-frameworks-css.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quiz : redéfinir --bs-primary ne recolore pas .btn-primary. */
export const quizBsPrimary = `<!-- bootstrap.min.css (5.3) est chargé avant styles.css -->
<button type="button" class="btn btn-primary">S'inscrire</button>
<p class="text-primary">4 places restantes</p>

/* styles.css */
:root {
  --bs-primary: #1f5130; /* vert forêt */
}`;

/** Playground : une page de Bootstrap, personnalisée par ses variables CSS. */
export const playgroundBootstrap: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Ateliers du tiers-lieu (Bootstrap)</title>
  <!-- Version figée dans l'URL, comme pour toute ressource chargée depuis un CDN -->
  <link rel="stylesheet" href="https://esm.sh/bootstrap@5.3.8/dist/css/bootstrap.min.css">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <main class="container py-4">
    <h1 class="h3 mb-3">Ateliers du tiers-lieu</h1>
    <div class="row g-3">
      <div class="col-sm-6">
        <article class="card h-100">
          <div class="card-body">
            <h2 class="card-title h5">Initiation à la céramique</h2>
            <p class="card-text mb-2">Samedi 14 mars, de 10 h à 12 h</p>
            <p><span class="badge text-bg-success">4 places restantes</span></p>
            <button type="button" class="btn btn-primary">S'inscrire<span class="visually-hidden"> à l'initiation à la céramique</span></button>
          </div>
        </article>
      </div>
      <div class="col-sm-6">
        <article class="card h-100">
          <div class="card-body">
            <h2 class="card-title h5">Réparer son vélo</h2>
            <p class="card-text mb-2">Mercredi 18 mars, de 18 h à 20 h</p>
            <p><span class="badge text-bg-secondary">Complet</span></p>
            <button type="button" class="btn btn-outline-secondary">Liste d'attente<span class="visually-hidden"> pour l'atelier vélo</span></button>
          </div>
        </article>
      </div>
    </div>

    <h2 class="h4 mt-4">Questions fréquentes</h2>
    <div class="accordion" id="faq">
      <div class="accordion-item">
        <h3 class="accordion-header">
          <button class="accordion-button collapsed" type="button" data-bs-toggle="collapse"
            data-bs-target="#reponse-1" aria-expanded="false" aria-controls="reponse-1">
            Faut-il apporter du matériel ?
          </button>
        </h3>
        <div id="reponse-1" class="accordion-collapse collapse" data-bs-parent="#faq">
          <div class="accordion-body">Non, l'argile et les outils sont fournis. Prévoyez une tenue qui ne craint rien.</div>
        </div>
      </div>
      <div class="accordion-item">
        <h3 class="accordion-header">
          <button class="accordion-button collapsed" type="button" data-bs-toggle="collapse"
            data-bs-target="#reponse-2" aria-expanded="false" aria-controls="reponse-2">
            Les ateliers sont-ils accessibles en fauteuil ?
          </button>
        </h3>
        <div id="reponse-2" class="accordion-collapse collapse" data-bs-parent="#faq">
          <div class="accordion-body">Oui, toutes les salles sont de plain-pied.</div>
        </div>
      </div>
    </div>
  </main>
  <script type="module" src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `/* Personnaliser Bootstrap sans toucher à ses fichiers : redéfinir ses variables CSS. */

/* 1. Variables globales : utilisées par les utilitaires (text-primary, bg-primary…) */
:root {
  --bs-body-font-family: system-ui, sans-serif;
  --bs-primary: #1f5130;
  --bs-primary-rgb: 31, 81, 48; /* les utilitaires lisent cette version, en r, g, b */
}

/* 2. Variables de composant : chaque composant a les siennes, calculées à la compilation Sass.
      --bs-primary ne suffit donc pas pour le bouton : il faut redéfinir les siennes. */
.btn-primary {
  --bs-btn-bg: #1f5130;
  --bs-btn-border-color: #1f5130;
  --bs-btn-hover-bg: #163c24;
  --bs-btn-hover-border-color: #163c24;
  --bs-btn-active-bg: #163c24;
  --bs-btn-active-border-color: #163c24;
  --bs-btn-focus-shadow-rgb: 31, 81, 48;
}

/* Essayez : redonnez au bouton un vert plus clair (#4caf50) et mesurez le contraste
   du texte blanc dans les DevTools. */`,
  '/script.ts': `// Le JavaScript de Bootstrap : à l'import, il active les attributs data-bs-*
// (ici, l'accordéon). Dans un projet Vite : import 'bootstrap';
// ou seulement le composant utile : import Collapse from 'bootstrap/js/dist/collapse';
import 'https://esm.sh/bootstrap@5.3.8';

// Vérifier ce que l'accordéon fait de l'accessibilité : ouvrez une question,
// puis lisez aria-expanded dans l'inspecteur.
document.addEventListener('shown.bs.collapse', (e) => {
  const panneau = e.target as HTMLElement;
  const bouton = document.querySelector<HTMLButtonElement>('[data-bs-target="#' + panneau.id + '"]');
  console.log(panneau.id, 'ouvert ; aria-expanded =', bouton?.getAttribute('aria-expanded'));
});`,
};

/** Playground : la même page en Tailwind, compilée dans le navigateur (prototype uniquement). */
export const playgroundTailwind: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Ateliers du tiers-lieu (Tailwind)</title>
  <!-- Vos jetons de design : chaque variable --color-* crée des classes bg-*, text-*, border-*… -->
  <style type="text/tailwindcss">
    @theme {
      --color-foret: #1f5130;
      --color-foret-fonce: #163c24;
    }
  </style>
</head>
<body class="bg-white font-sans text-slate-900">
  <main class="mx-auto max-w-3xl p-6">
    <h1 class="mb-4 text-2xl font-bold">Ateliers du tiers-lieu</h1>
    <div class="grid gap-4 sm:grid-cols-2">
      <article class="rounded-lg border border-slate-300 p-4 shadow-sm">
        <h2 class="text-lg font-semibold">Initiation à la céramique</h2>
        <p class="mt-1 text-slate-700">Samedi 14 mars, de 10 h à 12 h</p>
        <p class="mt-2"><span class="rounded bg-green-800 px-2 py-0.5 text-sm text-white">4 places restantes</span></p>
        <button type="button"
          class="mt-4 rounded-md bg-foret px-4 py-2 text-white hover:bg-foret-fonce focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-foret motion-safe:transition-colors">
          S'inscrire<span class="sr-only"> à l'initiation à la céramique</span>
        </button>
      </article>
      <article class="rounded-lg border border-slate-300 p-4 shadow-sm">
        <h2 class="text-lg font-semibold">Réparer son vélo</h2>
        <p class="mt-1 text-slate-700">Mercredi 18 mars, de 18 h à 20 h</p>
        <p class="mt-2"><span class="rounded bg-slate-700 px-2 py-0.5 text-sm text-white">Complet</span></p>
        <button type="button"
          class="mt-4 rounded-md border border-slate-600 px-4 py-2 text-slate-800 hover:bg-slate-100 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-foret">
          Liste d'attente<span class="sr-only"> pour l'atelier vélo</span>
        </button>
      </article>
    </div>
  </main>
  <script type="module" src="script.ts"></script>
</body>
</html>`,
  '/script.ts': `// Le compilateur de Tailwind, exécuté dans le navigateur : il lit les classes de la page
// et produit le CSS correspondant. Pratique pour un prototype ou un playground ;
// en projet, on utilise le module de Vite (@tailwindcss/vite), qui produit un fichier CSS.
import 'https://esm.sh/@tailwindcss/browser@4.1.18';

// Combien de règles CSS ont été générées ? (seulement celles des classes utilisées)
setTimeout(() => {
  const regles = [...document.styleSheets].reduce((n, feuille) => n + feuille.cssRules.length, 0);
  console.log('Feuilles de style :', document.styleSheets.length, '— règles de premier niveau :', regles);
}, 1500);`,
};

/** Playground : une galerie agrandie avec PhotoSwipe (lightbox), configurée en français. */
export const playgroundLightbox: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Exposition du club photo</title>
  <link rel="stylesheet" href="https://esm.sh/photoswipe@5.4.4/dist/photoswipe.css">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Exposition « Les toits de la ville »</h1>
  <p>Sélectionnez une vignette pour l'agrandir. Au clavier : Tab jusqu'à une vignette, Entrée,
    puis les flèches pour naviguer et Échap pour fermer.</p>
  <ul id="galerie" class="galerie"></ul>
  <script type="module" src="script.ts"></script>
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
h1 { font-size: 1.4rem; }
.galerie {
  list-style: none;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(9rem, 1fr));
  gap: 0.75rem;
}
.galerie a { display: block; border-radius: 6px; }
.galerie a:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 3px; }
.galerie img { display: block; width: 100%; height: auto; border-radius: 6px; }
/* La légende ajoutée à la lightbox */
.legende {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 0.75rem 1rem;
  background: rgb(0 0 0 / 0.75);
  color: #ffffff;
  text-align: center;
}`,
  '/script.ts': `// Dans un projet Vite :
//   npm install photoswipe
//   import PhotoSwipeLightbox from 'photoswipe/lightbox';
//   import 'photoswipe/style.css';
import PhotoSwipeLightbox from 'https://esm.sh/photoswipe@5.4.4/lightbox';

// ===== Des « photos » dessinées en SVG (pas de réseau nécessaire) =====
interface Photo {
  titre: string;
  alt: string;
  ciel: string;
  toits: string;
}

const PHOTOS: Photo[] = [
  { titre: 'Aube sur les zincs', alt: 'Toits gris sous un ciel rose pâle, à l’aube', ciel: '#f9c6c9', toits: '#475569' },
  { titre: 'Orage d’été', alt: 'Toits de tuiles sous un ciel violet sombre', ciel: '#4c1d95', toits: '#9a3412' },
  { titre: 'Midi, plein soleil', alt: 'Toits ocre sous un ciel bleu vif', ciel: '#38bdf8', toits: '#b45309' },
  { titre: 'Nuit d’hiver', alt: 'Silhouettes de toits noirs sous un ciel bleu nuit', ciel: '#1e3a8a', toits: '#0f172a' },
];

const LARGEUR = 1200;
const HAUTEUR = 800;

function dessin(photo: Photo): string {
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="' + LARGEUR + '" height="' + HAUTEUR + '" viewBox="0 0 12 8">' +
    '<rect width="12" height="8" fill="' + photo.ciel + '"/>' +
    '<path d="M0 8V5l1.5-1.5L3 5V4l2-2 2 2v1.5L8.5 4 10 5.5V3.5l1-1 1 1V8Z" fill="' + photo.toits + '"/>' +
    '</svg>';
  return 'data:image/svg+xml,' + encodeURIComponent(svg);
}

// ===== Le balisage attendu par PhotoSwipe : un lien vers la grande image =====
// Sans JavaScript, le lien ouvre simplement l'image : la galerie reste utilisable.
const galerie = document.querySelector<HTMLUListElement>('#galerie')!;
galerie.replaceChildren(
  ...PHOTOS.map((photo) => {
    const li = document.createElement('li');
    const lien = document.createElement('a');
    lien.href = dessin(photo);
    lien.dataset.pswpWidth = String(LARGEUR);   // PhotoSwipe exige les dimensions
    lien.dataset.pswpHeight = String(HAUTEUR);
    lien.dataset.titre = photo.titre;
    const vignette = document.createElement('img');
    vignette.src = dessin(photo);
    vignette.alt = photo.alt + ' — agrandir';
    vignette.width = 300;
    vignette.height = 200;
    lien.append(vignette);
    li.append(lien);
    return li;
  }),
);

// ===== Configuration =====
const mouvementReduit = matchMedia('(prefers-reduced-motion: reduce)').matches;

const lightbox = new PhotoSwipeLightbox({
  gallery: '#galerie',
  children: 'a',
  pswpModule: () => import('https://esm.sh/photoswipe@5.4.4'), // chargé au premier clic
  showHideAnimationType: mouvementReduit ? 'none' : 'zoom',
  // Les libellés des boutons sont en anglais par défaut : on les traduit
  closeTitle: 'Fermer (Échap)',
  zoomTitle: 'Zoomer',
  arrowPrevTitle: 'Image précédente',
  arrowNextTitle: 'Image suivante',
  errorMsg: "L'image n'a pas pu être chargée.",
  indexIndicatorSep: ' sur ',
});

// Une légende visible : le titre de la photo, mis à jour à chaque changement d'image
lightbox.on('uiRegister', () => {
  lightbox.pswp.ui.registerElement({
    name: 'legende',
    order: 9,
    isButton: false,
    appendTo: 'root',
    html: '',
    onInit: (element: HTMLElement) => {
      element.classList.add('legende');
      element.setAttribute('aria-live', 'polite'); // annoncée à chaque changement d'image
      lightbox.pswp.on('change', () => {
        const lien = lightbox.pswp.currSlide?.data.element as HTMLElement | undefined;
        element.textContent = lien?.dataset.titre ?? '';
      });
    },
  });
});

// Correction issue de l'audit : la boîte de dialogue n'a pas de nom accessible
lightbox.on('afterInit', () => {
  lightbox.pswp.element?.setAttribute('aria-label', 'Exposition : image agrandie');
});

lightbox.init();`,
};
