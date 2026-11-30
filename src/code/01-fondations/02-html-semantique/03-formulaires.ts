// Code des exemples interactifs de la page `01-fondations/02-html-semantique/03-formulaires.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Formulaire de contact — accessible */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Contact</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Contact</h1>
  <form>
    <div class="champ">
      <label for="nom">Nom complet</label>
      <input type="text" id="nom" name="nom" required>
    </div>
    <div class="champ">
      <label for="email">Adresse email</label>
      <input type="email" id="email" name="email" required>
    </div>
    <div class="champ">
      <label for="message">Votre message</label>
      <textarea id="message" name="message" rows="4" required></textarea>
    </div>
    <button type="submit">Envoyer</button>
  </form>
</body>
</html>`,
    '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 30rem;
  margin: 2rem auto;
  padding: 0 1.5rem;
  background: #f8fafc;
}
.champ {
  margin-bottom: 1rem;
}
label {
  display: block;
  margin-bottom: 0.3rem;
  font-weight: 600;
  color: #374151;
}
input, textarea {
  width: 100%;
  padding: 0.6rem;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 1rem;
  box-sizing: border-box;
}
input:focus, textarea:focus {
  border-color: #3b82f6;
  outline: 2px solid #3b82f6;
  outline-offset: 1px;
}
button {
  padding: 0.7rem 1.5rem;
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  cursor: pointer;
}
button:hover { background: #2563eb; }`
};

/** Champ email vide sans required */
export const quiz1 = `<form action="/newsletter" method="post">
  <label for="courriel">Adresse email</label>
  <input type="email" id="courriel" name="courriel">
  <button type="submit">S'abonner</button>
</form>`;

/** Deux boutons sans type dans un formulaire */
export const quiz2 = `<form action="/panier" method="post">
  <label for="code">Code promo</label>
  <input type="text" id="code" name="code">
  <button>Appliquer</button>
  <button>Annuler</button>
</form>`;

/** Inscription à la journée portes ouvertes */
export const playground2: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Inscription</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Journée portes ouvertes MMI</h1>
  <form id="inscription" action="/inscription" method="post">
    <div class="champ">
      <label for="prenom">Prénom</label>
      <input type="text" id="prenom" name="prenom" autocomplete="given-name" required>
    </div>
    <div class="champ">
      <label for="nom">Nom</label>
      <input type="text" id="nom" name="nom" autocomplete="family-name" required>
    </div>
    <div class="champ">
      <label for="email">Adresse email</label>
      <input type="email" id="email" name="email" autocomplete="email" required>
    </div>
    <div class="champ">
      <label for="tel">Téléphone (facultatif)</label>
      <input type="tel" id="tel" name="tel" autocomplete="tel">
    </div>

    <fieldset>
      <legend>Créneau de visite</legend>
      <input type="radio" id="matin" name="creneau" value="matin" required>
      <label for="matin">Matin (9 h - 12 h)</label>
      <input type="radio" id="apres-midi" name="creneau" value="apres-midi">
      <label for="apres-midi">Après-midi (14 h - 17 h)</label>
    </fieldset>

    <div class="champ">
      <label for="profil">Vous êtes</label>
      <select id="profil" name="profil">
        <option value="lyceen">Lycéen ou lycéenne</option>
        <option value="parent">Parent</option>
        <option value="autre">Autre</option>
      </select>
    </div>

    <div class="case">
      <input type="checkbox" id="rappel" name="rappel" value="oui">
      <label for="rappel">Recevoir un rappel la veille</label>
    </div>

    <button type="submit">S'inscrire</button>
  </form>

  <h2>Données envoyées</h2>
  <ul id="donnees"><li>Rien pour l'instant.</li></ul>
  <script src="script.js"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 32rem;
  margin: 2rem auto;
  padding: 0 1.5rem;
  background: #f8fafc;
  color: #1f2937;
}
.champ, .case { margin-bottom: 1rem; }
.champ > label {
  display: block;
  margin-bottom: 0.3rem;
  font-weight: 600;
}
input[type="text"], input[type="email"], input[type="tel"], select {
  width: 100%;
  padding: 0.6rem;
  border: 1px solid #94a3b8;
  border-radius: 6px;
  font: inherit;
  box-sizing: border-box;
}
fieldset {
  margin: 0 0 1rem;
  border: 1px solid #94a3b8;
  border-radius: 6px;
}
legend { font-weight: 600; padding: 0 0.3rem; }
fieldset label { margin-right: 1rem; }
input:focus-visible, select:focus-visible, button:focus-visible {
  outline: 3px solid #f59e0b;
  outline-offset: 2px;
}
button {
  padding: 0.7rem 1.5rem;
  background: #1d4ed8;
  color: white;
  border: none;
  border-radius: 6px;
  font: inherit;
  cursor: pointer;
}`,
  '/script.js': `// Sans serveur, on intercepte l'envoi pour afficher ce que le navigateur
// aurait transmis. Les événements seront vus au chapitre « Premiers événements ».
const formulaire = document.querySelector('#inscription');
const liste = document.querySelector('#donnees');

formulaire.addEventListener('submit', (evenement) => {
  evenement.preventDefault(); // empêche l'envoi réel vers /inscription
  liste.innerHTML = '';

  // Seuls les champs qui ont un attribut name (et, pour les cases, qui sont cochés) sont envoyés
  // Chaque paire est un tableau [nom du champ, valeur saisie]
  for (const paire of new FormData(formulaire)) {
    const ligne = document.createElement('li');
    ligne.textContent = paire[0] + ' = ' + paire[1];
    liste.append(ligne);
  }
});`,
};
