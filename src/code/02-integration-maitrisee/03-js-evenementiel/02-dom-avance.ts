// Code des exemples interactifs de la page `02-integration-maitrisee/03-js-evenementiel/02-dom-avance.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Menu burger — avec aria-expanded et Escape */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <header>
    <h1>MonSite</h1>
    <button class="menu-bouton" aria-expanded="false" aria-controls="menu">
      ☰ Menu
    </button>
    <nav id="menu" class="menu">
      <a href="#accueil">Accueil</a>
      <a href="#projets">Projets</a>
      <a href="#contact">Contact</a>
    </nav>
  </header>
  <main>
    <p>Testez : cliquez le bouton, puis appuyez sur Escape.</p>
    <p>Testez aussi au <strong>clavier</strong> : Tab → Enter → Escape.</p>
  </main>
  <script src="script.ts"></script>
</body>
</html>`,
    '/styles.css': `body {
  font-family: system-ui, sans-serif;
  margin: 0;
  background: #f8fafc;
}
header {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  background: #1e293b;
  color: white;
  flex-wrap: wrap;
}
.menu-bouton {
  background: none;
  border: 1px solid #64748b;
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
}
/* Menu fermé par défaut */
.menu {
  display: none;
  gap: 1rem;
  width: 100%;
}
/* Menu ouvert */
.menu.ouvert {
  display: flex;
}
.menu a {
  color: #93c5fd;
  text-decoration: none;
}
main { padding: 2rem; }`,
    '/script.ts': `const bouton = document.querySelector<HTMLButtonElement>('.menu-bouton')!;
const menu = document.querySelector<HTMLElement>('.menu')!;

// Ouvrir / fermer
bouton.addEventListener('click', () => {
  menu.classList.toggle('ouvert');
  // Accessibilité : dire si le menu est ouvert
  const estOuvert = menu.classList.contains('ouvert');
  // setAttribute attend une string : TypeScript refuse le booléen brut
  bouton.setAttribute('aria-expanded', String(estOuvert));
});

// Fermer avec Escape — event est inféré comme KeyboardEvent
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.classList.contains('ouvert')) {
    menu.classList.remove('ouvert');
    bouton.setAttribute('aria-expanded', 'false');
    bouton.focus(); // remettre le focus sur le bouton
  }
});`
};

/** 4 bugs classiques dans un rendu de liste */
export const bugHunt1 = `interface Tache { texte: string; faite: boolean }
const etat: { taches: Tache[] } = { taches: [] };

function render(): void {
  const conteneur = document.querySelector<HTMLUListElement>('#taches')!;

  etat.taches.forEach((tache) => {
    const li = document.createElement('li');
    li.innerHTML = tache.texte;
    li.className = tache.faite ? 'faite' : '';

    const bouton = document.createElement('button');
    bouton.textContent = 'Supprimer';
    bouton.addEventListener('click', () => {
      etat.taches.splice(tache, 1);
      console.log('Tâche supprimée');
    });

    li.appendChild(bouton);
    conteneur.appendChild(li);
  });
}`;

/** Accordéon FAQ — querySelectorAll + forEach */
export const playground2: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>FAQ</h1>
  <div class="faq">
    <div class="faq-entree">
      <button class="faq-question" aria-expanded="false" aria-controls="faq-1">
        Qu'est-ce que le DOM ?
      </button>
      <div class="faq-reponse" id="faq-1" inert>
        <p>Le DOM (Document Object Model) est la représentation en arbre de votre page HTML, accessible et modifiable par JavaScript.</p>
      </div>
    </div>
    <div class="faq-entree">
      <button class="faq-question" aria-expanded="false" aria-controls="faq-2">
        Pourquoi utiliser classList plutôt que style ?
      </button>
      <div class="faq-reponse" id="faq-2" inert>
        <p>classList sépare le comportement (JS) de l'apparence (CSS). element.style mélange les deux, rendant le code plus dur à maintenir.</p>
      </div>
    </div>
    <div class="faq-entree">
      <button class="faq-question" aria-expanded="false" aria-controls="faq-3">
        C'est quoi event → state → render ?
      </button>
      <div class="faq-reponse" id="faq-3" inert>
        <p>Le pattern fondamental : un événement modifie un état, qui déclenche un rendu. C'est le modèle de React, Vue et tous les frameworks.</p>
      </div>
    </div>
  </div>
  <script src="script.ts"></script>
</body>
</html>`,
    '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 40rem;
  margin: 0 auto;
  padding: 1.5rem;
  background: #f8fafc;
}
.faq-entree {
  margin-bottom: 0.5rem;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  overflow: hidden;
}
.faq-question {
  width: 100%;
  padding: 1rem;
  background: white;
  border: none;
  text-align: left;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.faq-question::after {
  content: '+';
  font-size: 1.3rem;
  color: #6b7280;
  transition: transform 0.2s;
}
.faq-question.ouvert::after {
  transform: rotate(45deg);
  color: #3b82f6;
}
.faq-question:focus-visible {
  outline: 2px solid #3b82f6;
  outline-offset: -2px;
}
.faq-reponse {
  max-height: 0;
  overflow: hidden;
  transition: max-height 0.3s ease;
}
.faq-reponse.visible {
  max-height: 200px;
}
.faq-reponse p {
  padding: 0 1rem 1rem;
  margin: 0;
  color: #4b5563;
}`,
    '/script.ts': `// querySelectorAll + forEach = même comportement sur N éléments
const questions = document.querySelectorAll<HTMLButtonElement>('.faq-question');

questions.forEach((question) => {
  question.addEventListener('click', () => {
    // aria-controls contient l'id de la réponse ; getElementById renvoie HTMLElement | null
    const reponse = document.getElementById(question.getAttribute('aria-controls') ?? '');
    if (!reponse) return;

    // Toggle la réponse
    question.classList.toggle('ouvert');
    reponse.classList.toggle('visible');

    // Accessibilité : aria-expanded (une string, pas un booléen)
    const estOuvert = question.classList.contains('ouvert');
    question.setAttribute('aria-expanded', String(estOuvert));

    // Fermée, la réponse sort du parcours clavier et des lecteurs d'écran
    reponse.inert = !estOuvert;
  });
});`
};

/** Combien de <li> dans le conteneur après ces 3 opérations ? */
export const quiz1 = `const conteneur = document.querySelector<HTMLUListElement>('#liste')!;
conteneur.appendChild(document.createElement('li'));
conteneur.appendChild(document.createElement('li'));
conteneur.innerHTML = '<li>Reset</li>';`;


/** Modale accessible avec <dialog> et showModal() */
export const playground3: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <main>
    <h1>Projets</h1>
    <p>Testez à la souris, puis au clavier : Tab, Entrée, Échap.</p>
    <button type="button" class="bouton-ouvrir">Voir le détail du projet</button>
    <p><a href="#contact">Un lien derrière la modale</a></p>
  </main>

  <dialog id="detail" aria-labelledby="detail-titre">
    <div class="modale-contenu">
      <h2 id="detail-titre">Portfolio MMI</h2>
      <p>Site vitrine réalisé en TP : grille CSS, menu burger, modale.</p>
      <button type="button" class="bouton-fermer">Fermer</button>
    </div>
  </dialog>

  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 40rem;
  margin: 0 auto;
  padding: 1.5rem;
  background: #f8fafc;
}
button {
  padding: 0.6rem 1rem;
  border: none;
  border-radius: 6px;
  background: #2563eb;
  color: white;
  font-size: 1rem;
  cursor: pointer;
}
button:focus-visible,
a:focus-visible {
  outline: 3px solid #f59e0b;
  outline-offset: 2px;
}
/* padding: 0 sur le dialog : un clic sur la boîte touche toujours .modale-contenu */
dialog {
  padding: 0;
  border: none;
  border-radius: 8px;
  max-width: 28rem;
}
.modale-contenu {
  padding: 1.5rem;
}
/* Le fond assombri, propre aux modales ouvertes avec showModal() */
dialog::backdrop {
  background: rgb(15 23 42 / 0.6);
}`,
  '/script.ts': `const ouvrir = document.querySelector<HTMLButtonElement>('.bouton-ouvrir');
const modale = document.querySelector<HTMLDialogElement>('#detail');
const fermer = document.querySelector<HTMLButtonElement>('.bouton-fermer');

function initModale(): void {
  // Garde : sans ces trois éléments, il n'y a rien à brancher
  if (!ouvrir || !modale || !fermer) return;

  ouvrir.addEventListener('click', () => {
    // Couche supérieure, fond inerte, Échap géré, focus placé dans la modale
    modale.showModal();
  });

  fermer.addEventListener('click', () => modale.close());

  // Clic sur le fond : la cible est le <dialog> lui-même, pas son contenu
  modale.addEventListener('click', (event) => {
    if (event.target === modale) modale.close();
  });

  // Bouton, Échap ou fond : toutes les fermetures passent par 'close'
  modale.addEventListener('close', () => {
    ouvrir.focus(); // rendre le focus au bouton qui a ouvert la modale
  });
}

initModale();`
};

/** Que s'affiche-t-il dans la console ? */
export const quiz2 = `// <ul id="taches">
//   <li>Réviser Grid
//     <button data-id="7"><span class="icone">×</span> Supprimer</button>
//   </li>
// </ul>
const liste = document.querySelector<HTMLUListElement>('#taches');

liste?.addEventListener('click', (event) => {
  if (!(event.target instanceof HTMLElement)) return;
  console.log(event.target.dataset.id);
});

// L'utilisateur clique exactement sur le « × »`;
