// Code des exemples interactifs de la page `02-integration-maitrisee/05-outils-workflow/03-accessibilite.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Bouton : version inaccessible vs accessible */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Deux boutons « Envoyer »</h1>
  <h2>❌ Version inaccessible</h2>
  <div class="fake-button" onclick="alert('Cliqué !')">
    Envoyer
  </div>
  <p class="note">
    • Pas accessible au clavier (Tab ne fonctionne pas)<br>
    • Non annoncé comme bouton aux lecteurs d'écran<br>
    • Pas de focus visible<br>
    • onclick inline = mauvaise pratique
  </p>

  <h2>✅ Version accessible</h2>
  <button type="button" id="bon-bouton">
    Envoyer
  </button>
  <p class="note">
    • Navigation clavier native (Tab, puis Entrée ou Espace)<br>
    • Annoncé comme « bouton » par le lecteur d'écran<br>
    • Focus visible par défaut<br>
    • Code propre et séparé
  </p>

  <script src="script.ts"></script>
</body>
</html>`,
    '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 40rem;
  margin: 2rem auto;
  padding: 0 1.5rem;
}

.fake-button {
  display: inline-block;
  padding: 0.6rem 1.2rem;
  background: #dc2626;
  color: white;
  border-radius: 6px;
  cursor: pointer;
}

button {
  padding: 0.6rem 1.2rem;
  background: #15803d; /* blanc sur ce vert : 5,02:1 (#16a34a ne donnait que 3,30:1) */
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 1rem;
}

button:focus-visible {
  outline: 3px solid #3b82f6;
  outline-offset: 2px;
}

.note {
  font-size: 0.85rem;
  color: #6b7280;
  margin-top: 0.5rem;
}`,
  '/script.ts': `const bonBouton = document.querySelector<HTMLButtonElement>('#bon-bouton');

// Un vrai <button> : Tab l'atteint, Entrée et Espace l'activent, sans code en plus
bonBouton?.addEventListener('click', () => alert('Cliqué !'));`
};

/** Quel problème d'accessibilité ce code contient-il ? */
export const quiz1 = `<nav>
  <a href="/accueil">Accueil</a>
  <a href="/projets">Projets</a>
  <a href="/blog">
    <img src="blog-icon.png">
  </a>
  <a href="/contact">Contact</a>
</nav>`;


/** Lesquels respectent le critère 1.4.3 ? */
export const quiz2 = `/* Trois textes courants (16 px, graisse normale) */
.a { color: #9ca3af; background: #ffffff; } /* contraste 2,54:1 */
.b { color: #767676; background: #ffffff; } /* contraste 4,54:1 */
.c { color: #ffffff; background: #3b82f6; } /* contraste 3,68:1 */`;

/** 5 problèmes d'accessibilité dans un formulaire d'inscription */
export const bugHunt1 = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Newsletter du BDE</title>
</head>
<body>
  <h1>Inscription à la newsletter</h1>
  <h3>Vos informations</h3>
  <input type="email" placeholder="Votre e-mail">
  <div class="btn" onclick="inscrire()">S'inscrire</div>
  <p>Vos données : <a href="/rgpd">cliquez ici</a>.</p>
</body>
</html>`;

/** Page d'ateliers à auditer et corriger */
export const playground2: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Ateliers MMI</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <header class="entete">
    <span class="logo">Ateliers MMI</span>
    <button type="button" class="recherche">🔍</button>
  </header>
  <main>
    <h1>Nos ateliers</h1>
    <article class="carte">
      <h2>CSS Grid</h2>
      <p>Construire une mise en page en deux heures.</p>
      <a href="#grid">En savoir plus</a>
    </article>
    <article class="carte">
      <h2>Modales accessibles</h2>
      <p>dialog, showModal() et gestion du focus.</p>
      <a href="#modales">En savoir plus</a>
    </article>
    <div class="inscrire">S'inscrire aux ateliers</div>
    <p id="message"></p>
  </main>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  margin: 0;
  background: #ffffff;
}
.entete {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1.5rem;
  background: #1e293b;
  color: white;
}
.recherche {
  background: none;
  border: 1px solid #94a3b8;
  border-radius: 4px;
  padding: 0.4rem 0.6rem;
}
button:focus,
a:focus {
  outline: none;
}
main {
  max-width: 40rem;
  margin: 0 auto;
  padding: 1.5rem;
}
.carte {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 1rem;
}
.carte p {
  color: #9ca3af;
}
.inscrire {
  display: inline-block;
  padding: 0.6rem 1rem;
  background: #2563eb;
  color: white;
  border-radius: 6px;
  cursor: pointer;
}`,
  '/script.ts': `const inscrire = document.querySelector<HTMLElement>('.inscrire');
const message = document.querySelector<HTMLParagraphElement>('#message');

function initInscription(): void {
  if (!inscrire || !message) return;

  inscrire.addEventListener('click', () => {
    message.textContent = 'Inscription enregistrée. À bientôt !';
  });
}

initInscription();`
};
