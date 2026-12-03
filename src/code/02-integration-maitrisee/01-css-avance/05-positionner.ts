// Code des exemples interactifs de la page `02-integration-maitrisee/01-css-avance/05-positionner.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Programme d'un théâtre : badge, légende, en-tête collant */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <header class="entete">
    <p class="logo">Théâtre du Port</p>
    <a href="#billetterie">Billetterie</a>
  </header>

  <main>
    <h1>Saison 2026-2027</h1>
    <ul class="spectacles">
      <li class="carte">
        <div class="visuel">
          <p class="badge">Complet</p>
          <p class="legende">Comédie · 1 h 40</p>
        </div>
        <h2>Le Malade imaginaire</h2>
        <p>Molière, par la troupe du Port. Le 12 octobre à 20 h.</p>
      </li>
      <li class="carte">
        <div class="visuel">
          <p class="legende">Danse · 1 h 10</p>
        </div>
        <h2>Marées</h2>
        <p>Six danseurs et un violoncelle. Le 8 novembre à 20 h 30.</p>
      </li>
      <li class="carte">
        <div class="visuel">
          <p class="badge">Dernières places</p>
          <p class="legende">Jeune public · 50 min</p>
        </div>
        <h2>Le Phare et la Baleine</h2>
        <p>Marionnettes, dès 5 ans. Le 3 décembre à 15 h.</p>
      </li>
      <li class="carte">
        <div class="visuel">
          <p class="legende">Concert · 1 h 30</p>
        </div>
        <h2>Fanfare des Quais</h2>
        <p>Cuivres et percussions. Le 17 janvier à 20 h.</p>
      </li>
    </ul>
    <p id="billetterie">Billetterie ouverte du mardi au samedi, de 14 h à 18 h.</p>
  </main>
</body>
</html>`,
  '/styles.css': `body {
  margin: 0;
  font-family: system-ui, sans-serif;
  background: #f8fafc;
  color: #1f2937;
}

/* 1. COLLANT : reste en haut de la fenêtre pendant le défilement */
.entete {
  position: sticky;
  top: 0;
  z-index: 10; /* passe devant les badges positionnés plus bas */
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1.5rem;
  background: #ffffff;
  border-bottom: 1px solid #cbd5e1;
}
.logo { margin: 0; font-weight: 700; }
.entete a { color: #1d4ed8; }

main { padding: 1.5rem; }

.spectacles {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
  gap: 1.5rem;
  list-style: none;
  padding: 0;
}
.carte { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 0.75rem; }
.carte h2 { font-size: 1.1rem; margin: 0.75rem 0 0.25rem; }
.carte p { margin: 0; }

/* 2. LE CONTEXTE : les enfants absolus se placent par rapport à .visuel */
.visuel {
  position: relative;
  height: 9rem;
  border-radius: 6px;
  background: linear-gradient(135deg, #1e3a8a, #6d28d9);
}

/* 3. ABSOLU : sorti du flux, posé dans un coin du visuel */
.carte .badge {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  padding: 0.2rem 0.6rem;
  border-radius: 999px;
  background: #b91c1c;
  color: #ffffff;
  font-size: 0.85rem;
  font-weight: 600;
}

/* inset: auto 0 0 0 = top: auto; right: 0; bottom: 0; left: 0 */
.carte .legende {
  position: absolute;
  inset: auto 0 0 0;
  padding: 0.4rem 0.75rem;
  border-radius: 0 0 6px 6px;
  background: rgb(0 0 0 / 0.65);
  color: #ffffff;
  font-size: 0.9rem;
}`
};

/** Menu déroulant accessible */
export const playground2: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <header class="entete">
    <a class="logo" href="#">Médiathèque des Tilleuls</a>
    <nav class="navigation" aria-label="Navigation principale">
      <ul class="menu">
        <li><a href="#">Accueil</a></li>
        <li class="a-sous-menu">
          <button type="button" aria-expanded="false" aria-controls="sous-menu-collections">
            Collections
          </button>
          <ul id="sous-menu-collections" class="sous-menu" hidden>
            <li><a href="#">Romans</a></li>
            <li><a href="#">Bandes dessinées</a></li>
            <li><a href="#">Musique et films</a></li>
          </ul>
        </li>
        <li class="a-sous-menu">
          <button type="button" aria-expanded="false" aria-controls="sous-menu-services">
            Services
          </button>
          <ul id="sous-menu-services" class="sous-menu" hidden>
            <li><a href="#">Réserver un document</a></li>
            <li><a href="#">Ateliers numériques</a></li>
            <li><a href="#">Portage à domicile</a></li>
          </ul>
        </li>
        <li><a href="#">Contact</a></li>
      </ul>
    </nav>
  </header>

  <main class="contenu">
    <section class="mise-en-avant" aria-labelledby="titre-accueil">
      <h1 id="titre-accueil">Bienvenue à la médiathèque</h1>
      <p>Nouveautés du mois : quarante bandes dessinées et un rayon « Facile à lire »
        vous attendent au rez-de-chaussée.</p>
    </section>
  </main>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  margin: 0;
  font-family: system-ui, sans-serif;
  color: #1f2937;
  background: #ffffff;
}

.entete {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem 1.5rem;
  border-bottom: 1px solid #cbd5e1;
  /* Essayez : position: relative; z-index: 0; puis ouvrez un sous-menu */
}
.logo { font-weight: 700; color: #1f2937; }

.menu {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
  margin: 0;
  padding: 0;
  list-style: none;
}
.menu a,
.menu button {
  display: block;
  padding: 0.5rem 0.75rem;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: #1d4ed8;
  font: inherit;
  cursor: pointer;
}
.menu button::after { content: " ▾"; }
.menu button[aria-expanded="true"] { background: #e0e7ff; }
.menu a:focus-visible,
.menu button:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }

/* Le contexte de positionnement du sous-menu */
.a-sous-menu { position: relative; }

/* Le sous-menu : sous son bouton, devant le contenu.
   Pas de « display » ici : il écraserait l'attribut hidden. */
.sous-menu {
  position: absolute;
  top: 100%;
  left: 0;
  z-index: 10;
  min-width: 14rem;
  margin: 0.25rem 0 0;
  padding: 0.25rem;
  list-style: none;
  background: #ffffff;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  box-shadow: 0 8px 24px rgb(0 0 0 / 0.15);
}

.contenu { padding: 1rem 1.5rem; }
.mise-en-avant h1 { margin-top: 0; }

/* Un bloc positionné avec z-index : il crée son propre contexte d'empilement */
.mise-en-avant {
  position: relative;
  z-index: 1;
  padding: 1rem;
  border-radius: 8px;
  background: #fef3c7;
}`,
  '/script.ts': `// ÉTAT : l'identifiant du sous-menu ouvert, ou null si tout est fermé
interface State {
  ouvert: string | null;
}
const state: State = { ouvert: null };

const nav = document.querySelector<HTMLElement>('.navigation')!;
const boutons = nav.querySelectorAll<HTMLButtonElement>('button[aria-controls]');

// RENDU : l'état décide de aria-expanded et de hidden, partout à la fois
function render(): void {
  boutons.forEach((bouton) => {
    const id = bouton.getAttribute('aria-controls')!;
    const estOuvert = state.ouvert === id;
    bouton.setAttribute('aria-expanded', String(estOuvert));
    document.getElementById(id)!.hidden = !estOuvert;
  });
}

// ÉVÉNEMENT 1 : un clic (ou Entrée, ou Espace) sur un bouton
boutons.forEach((bouton) => {
  bouton.addEventListener('click', () => {
    const id = bouton.getAttribute('aria-controls')!;
    state.ouvert = state.ouvert === id ? null : id; // un seul sous-menu à la fois
    render();
  });
});

// ÉVÉNEMENT 2 : Échap ferme et rend le focus au bouton
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || state.ouvert === null) return;
  const bouton = nav.querySelector<HTMLButtonElement>(\`[aria-controls="\${state.ouvert}"]\`);
  state.ouvert = null;
  render();
  bouton?.focus(); // sans cela, le focus resterait sur un lien devenu caché
});

// ÉVÉNEMENT 3 : un clic en dehors de la navigation ferme
document.addEventListener('click', (event) => {
  if (state.ouvert !== null && !nav.contains(event.target as Node)) {
    state.ouvert = null;
    render();
  }
});

render();`
};

/** Où s'affiche le badge ? */
export const quiz1 = `/* HTML :
<body>
  <h1>Ateliers du mois</h1>
  <article class="carte">
    <span class="badge">Nouveau</span>
    <h2>Initiation à la reliure</h2>
  </article>
</body> */

.carte {
  margin: 2rem;
  padding: 1rem;
  border: 1px solid #cbd5e1;
}

.badge {
  position: absolute;
  top: 0;
  right: 0;
}`;

/** Qui est devant ? */
export const quiz2 = `/* HTML :
<header class="entete">
  <nav> … <ul class="sous-menu">…</ul> </nav>
</header>
<main>
  <section class="bandeau">…</section>
</main> */

.entete {
  position: relative;
  z-index: 1;
}

.sous-menu {
  position: absolute;
  top: 100%;
  z-index: 9999;
}

.bandeau {
  position: relative;
  z-index: 2;
}`;

/** L'encart reste-t-il collé ? */
export const quiz3 = `/* HTML :
<div class="page">
  <article> … un très long texte … </article>
  <aside class="reservation"> … </aside>
</div> */

.page {
  display: grid;
  grid-template-columns: 1fr 18rem;
  gap: 2rem;
}

.reservation {
  position: sticky;
  top: 1rem;
}`;
