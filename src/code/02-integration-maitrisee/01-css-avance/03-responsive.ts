// Code des exemples interactifs de la page `02-integration-maitrisee/01-css-avance/03-responsive.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Mobile-first — de 1 à 4 colonnes */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Responsive mobile-first</h1>
  <p>Redimensionnez la fenêtre pour voir le layout changer.</p>
  <div class="grille">
    <div class="carte">Carte 1</div>
    <div class="carte">Carte 2</div>
    <div class="carte">Carte 3</div>
    <div class="carte">Carte 4</div>
  </div>
</body>
</html>`,
    '/styles.css': `body {
  font-family: system-ui, sans-serif;
  padding: 1.5rem;
  background: #f8fafc;
  color: #1f2937;
  line-height: 1.6;
}

/* ✅ Mobile par défaut — 1 colonne */
.grille {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
}

/* Tablette — 2 colonnes */
@media (min-width: 768px) {
  .grille {
    grid-template-columns: repeat(2, 1fr);
  }
}

/* Desktop — 4 colonnes */
@media (min-width: 1024px) {
  .grille {
    grid-template-columns: repeat(4, 1fr);
    max-width: 1200px;
    margin-inline: auto;
  }
}

.carte {
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  text-align: center;
  font-weight: 600;
}`
};

/** Typographie fluide avec clamp() */
export const playground2: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <article>
    <h1>Typographie fluide</h1>
    <p class="lead">Ce texte s'adapte automatiquement sans aucune media query. Redimensionnez la fenêtre.</p>
    <p>Le titre utilise <code>clamp()</code> pour rester lisible sur mobile comme sur un écran 4K. Le paragraphe d'accroche aussi. Pas de breakpoint, pas de hack — juste une fonction CSS.</p>
    <h2>Comment ça marche ?</h2>
    <p><code>clamp(min, idéal, max)</code> — le navigateur choisit la valeur idéale, mais ne descend jamais sous le min et ne dépasse jamais le max.</p>
  </article>
</body>
</html>`,
    '/styles.css': `body {
  font-family: system-ui, sans-serif;
  margin: 0;
  padding: 0;
  background: #f8fafc;
  color: #1f2937;
  line-height: 1.6;
}

article {
  /* Largeur fluide avec max */
  width: min(100%, 65ch);
  margin: 0 auto;
  padding: clamp(1rem, 4vw, 3rem);
}

h1 {
  /* Titre fluide : 1.8rem → 5vw → 3rem */
  font-size: clamp(1.8rem, 5vw, 3rem);
  line-height: 1.2;
  color: #1e40af;
}

h2 {
  font-size: clamp(1.2rem, 3vw, 1.8rem);
}

.lead {
  font-size: clamp(1rem, 2.5vw, 1.4rem);
  color: #4b5563;
}

code {
  background: #e2e8f0;
  padding: 0.15em 0.4em;
  border-radius: 4px;
  font-size: 0.9em;
}`
};

/** Quelle taille aura le titre sur un écran de 375px ? */
export const quiz1 = `h1 {
  font-size: clamp(1.5rem, 4vw, 3rem);
}

/* Sur un écran de 375px de large */
/* 4vw = 4% de 375px = 15px = 0.9375rem */`;

/** Deux media queries dans le désordre */
export const quiz2 = `.grille {
  display: grid;
  grid-template-columns: 1fr;
}

@media (min-width: 1024px) {
  .grille { grid-template-columns: repeat(4, 1fr); }
}

@media (min-width: 768px) {
  .grille { grid-template-columns: repeat(2, 1fr); }
}

/* Fenêtre de 1200px de large */`;

/** Requêtes de conteneur — la même carte dans deux colonnes */
export const playground3: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <div class="page">
    <aside class="colonne">
      <h2>Barre latérale (étroite)</h2>
      <article class="carte">
        <div class="carte-image" aria-hidden="true"></div>
        <div>
          <h3>Atelier CSS</h3>
          <p>La carte s'empile : son conteneur est étroit.</p>
        </div>
      </article>
    </aside>
    <main class="colonne">
      <h2>Contenu principal (large)</h2>
      <article class="carte">
        <div class="carte-image" aria-hidden="true"></div>
        <div>
          <h3>Atelier CSS</h3>
          <p>Même HTML, même classe : ici l'image passe à gauche, car le conteneur est assez large.</p>
        </div>
      </article>
    </main>
  </div>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  margin: 0;
  padding: 1rem;
  background: #f8fafc;
  color: #1f2937;
  line-height: 1.5;
}

.page {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 1rem;
}

/* 1. Déclarer les conteneurs interrogeables */
.colonne {
  container-type: inline-size;
}

h2 { font-size: 1rem; color: #475569; }

/* 2. Carte par défaut : empilée */
.carte {
  display: grid;
  gap: 0.75rem;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 1rem;
}

.carte-image {
  aspect-ratio: 16 / 9;
  border-radius: 6px;
  background: linear-gradient(135deg, #3b82f6, #a855f7);
}

.carte h3, .carte p { margin: 0; }

/* 3. Si le conteneur fait au moins 24rem : image à gauche */
@container (min-width: 24rem) {
  .carte {
    grid-template-columns: 8rem 1fr;
    align-items: center;
  }
}

/* Essayez : passez .page à grid-template-columns: 1fr 1fr,
   puis à 1fr. Observez chaque carte réagir à SA colonne. */`
};
