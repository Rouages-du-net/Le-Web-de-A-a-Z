// Code des exemples interactifs de la page `03-front-moderne/08-integration-avancee/02-accessibilite-rgaa.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Petit plan d'accès en SVG, servi en data URI (l'image « porteuse d'information » de la page). */
const planAcces =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="160" viewBox="0 0 320 160">` +
      `<rect width="320" height="160" fill="#f4f1ea"/>` +
      `<path d="M0 110 H320 M200 0 V160" stroke="#d6d1c4" stroke-width="14"/>` +
      `<circle cx="236" cy="78" r="10" fill="#1d6b4f"/>` +
      `<text x="252" y="70" font-family="sans-serif" font-size="13" fill="#1f2933">La Rustine</text>` +
      `<text x="16" y="134" font-family="sans-serif" font-size="12" fill="#1f2933">rue des Ateliers</text>` +
      `<text x="208" y="24" font-family="sans-serif" font-size="12" fill="#1f2933">quai</text>` +
      `</svg>`,
  );

const iconeVelo =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1d6b4f" stroke-width="2">` +
      `<circle cx="6" cy="16" r="4"/><circle cx="18" cy="16" r="4"/><path d="M6 16 L10 8 H16 L18 16 M10 8 L12 16 H6"/>` +
      `</svg>`,
  );

/**
 * Page « Réserver un atelier » de La Rustine, avec des défauts volontaires.
 * Les défauts sont listés dans la solution de l'exercice, dans la page MDX.
 * NE PAS les corriger ici : c'est la matière de l'exercice d'audit.
 */
export const pageAAuditer: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Page</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <div class="entete">
    <span class="logo"><img src="${iconeVelo}" alt="icône vélo" width="24" height="24"> La Rustine</span>
    <a href="#ateliers">Ateliers</a>
    <a href="#contact">Contact</a>
  </div>

  <div class="contenu">
    <p class="titre">Réserver un atelier</p>
    <p>
      Les ateliers durent deux heures et accueillent six personnes au plus.
      Pour connaître le déroulé, <a href="#deroule">cliquez ici</a>.
    </p>

    <form id="reservation">
      <h3>Choisissez un créneau</h3>
      <div class="creneaux">
        <label><input type="radio" name="creneau" value="sam-10"> Samedi, 10 h</label>
        <label><input type="radio" name="creneau" value="sam-14"> Samedi, 14 h</label>
        <label><input type="radio" name="creneau" value="mer-18"> Mercredi, 18 h</label>
      </div>

      <h3>Vos coordonnées</h3>
      <label class="obligatoire" for="nom">Nom</label>
      <input id="nom" name="nom" autocomplete="name">

      <span class="obligatoire">E-mail</span>
      <input name="email" type="email" placeholder="E-mail">
      <p class="aide">Nous vous écrirons la veille de l'atelier.</p>

      <div class="bouton" id="reserver">Réserver</div>
      <div id="message"></div>
    </form>

    <h3>Venir à l'atelier</h3>
    <img src="${planAcces}" width="320" height="160">
  </div>

  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  margin: 0;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  color: #1f2933;
  background: #ffffff;
}

*:focus {
  outline: none;
}

.entete {
  display: flex;
  gap: 1.5rem;
  align-items: center;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #d6d1c4;
}

.logo {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  margin-right: auto;
  font-weight: 700;
}

a {
  color: #1d6b4f;
}

.contenu {
  max-width: 36rem;
  margin: 0 auto;
  padding: 1.5rem;
}

.titre {
  margin: 0 0 1rem;
  font-size: 2rem;
  font-weight: 700;
}

form {
  display: grid;
  gap: 0.5rem;
}

.creneaux {
  display: grid;
  gap: 0.25rem;
}

input {
  padding: 0.5rem;
  font: inherit;
  border: 1px solid #d6d1c4;
  border-radius: 0.5rem;
}

.obligatoire {
  color: #c0392b;
}

.aide {
  margin: 0;
  font-size: 0.875rem;
  color: #a3a3a3;
}

.bouton {
  justify-self: start;
  margin-top: 0.5rem;
  padding: 0.625rem 1.5rem;
  border-radius: 0.5rem;
  background: #1d6b4f;
  color: #ffffff;
  font-weight: 700;
  cursor: pointer;
}

#message {
  min-height: 1.5em;
  font-weight: 700;
}`,
  '/script.ts': `// Le « bouton » est un div : il réagit au clic, pas au clavier.
const bouton = document.querySelector<HTMLDivElement>('#reserver')!;
const message = document.querySelector<HTMLDivElement>('#message')!;

bouton.addEventListener('click', () => {
  const choix = document.querySelector('input[name="creneau"]:checked');
  // Le message apparaît à l'écran, mais rien ne le signale aux lecteurs d'écran.
  message.textContent = choix
    ? 'Votre place est réservée.'
    : 'Choisissez un créneau.';
});`,
};

/** Quiz : du tableau d'audit au taux de conformité */
export const quizTaux = `Échantillon : 4 pages. C = conforme, NC = non conforme, NA = non applicable.

Critère   Accueil   Contact   Ateliers   Réserver
1.1       C         C         C          NC
3.2       C         C         C          C
4.1       NA        NA        NA         NA
6.1       C         NA        C          C
10.7      C         C         C          C
11.1      NA        C         NA         C`;

/** Quiz : ce qu'axe ne signale pas */
export const quizPlaceholder = `<label for="nom">Nom</label>
<input id="nom" name="nom">

<input name="email" type="email" placeholder="E-mail">`;
