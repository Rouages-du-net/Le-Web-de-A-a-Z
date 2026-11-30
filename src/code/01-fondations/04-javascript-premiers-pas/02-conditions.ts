// Code des exemples interactifs de la page `01-fondations/04-javascript-premiers-pas/02-conditions.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Un message selon l'heure */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"><link rel="stylesheet" href="styles.css"></head>
<body>
  <label for="heure">Heure : <output id="valeur">9</output> h</label>
  <input type="range" id="heure" min="0" max="23" value="9">
  <p id="message" class="message"></p>
  <script src="script.js"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  padding: 2rem;
  background: #f8fafc;
}
input { width: 100%; max-width: 320px; display: block; margin: 0.5rem 0 1rem; }
.message {
  padding: 1rem 1.5rem;
  border-radius: 8px;
  font-size: 1.2rem;
  border: 1px solid #e2e8f0;
}
.matin { background: #fef9c3; }
.apres-midi { background: #ffedd5; }
.soir { background: #e0e7ff; }
.nuit { background: #1e293b; color: #f8fafc; }`,
  '/script.js': `const curseur = document.querySelector('#heure');
const valeur = document.querySelector('#valeur');
const message = document.querySelector('#message');

function afficherMessage() {
  // input.value est TOUJOURS une chaîne : on convertit en nombre
  const heure = Number(curseur.value);
  valeur.textContent = heure;

  // Une seule branche s'exécute : la première condition vraie
  if (heure >= 6 && heure < 12) {
    message.textContent = 'Bonjour ! Le café est prêt.';
    message.className = 'message matin';
  } else if (heure >= 12 && heure < 18) {
    message.textContent = 'Bon après-midi !';
    message.className = 'message apres-midi';
  } else if (heure >= 18 && heure < 23) {
    message.textContent = 'Bonsoir !';
    message.className = 'message soir';
  } else {
    message.textContent = 'Il est tard... allez dormir.';
    message.className = 'message nuit';
  }
}

// addEventListener sera vu au chapitre « Premiers événements » :
// ici, il relance simplement afficherMessage quand le curseur bouge.
curseur.addEventListener('input', afficherMessage);
afficherMessage();

// À essayer : remplacez le curseur par l'heure réelle
// const heure = new Date().getHours();`,
};

/** Valider un formulaire d'inscription */
export const playground2: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"><link rel="stylesheet" href="styles.css"></head>
<body>
  <form id="inscription" novalidate>
    <label>Pseudo <input id="pseudo" type="text"></label>
    <label>Âge <input id="age" type="number"></label>
    <label class="case"><input id="cgu" type="checkbox"> J'accepte les conditions</label>
    <button type="submit">S'inscrire</button>
  </form>
  <p id="retour"></p>
  <script src="script.js"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  padding: 2rem;
  background: #f8fafc;
}
form { display: grid; gap: 0.75rem; max-width: 320px; }
label { display: grid; gap: 0.25rem; }
.case { display: flex; gap: 0.5rem; align-items: center; }
input[type="text"], input[type="number"] { padding: 0.4rem; }
button { padding: 0.5rem; cursor: pointer; }
.erreur { color: #b91c1c; }
.succes { color: #15803d; }`,
  '/script.js': `const formulaire = document.querySelector('#inscription');
const retour = document.querySelector('#retour');

formulaire.addEventListener('submit', function (event) {
  event.preventDefault(); // on reste sur la page

  const pseudo = document.querySelector('#pseudo').value.trim();
  const age = Number(document.querySelector('#age').value);
  const cguCochees = document.querySelector('#cgu').checked;

  // Des booléens nommés : la condition finale se lit comme une phrase
  const pseudoValide = pseudo.length >= 3 && pseudo.length <= 20;
  const ageValide = age >= 13 && age <= 120;

  if (!pseudoValide) {
    retour.textContent = 'Le pseudo doit faire entre 3 et 20 caractères.';
    retour.className = 'erreur';
  } else if (!ageValide) {
    retour.textContent = 'Indiquez un âge valide (13 ans minimum).';
    retour.className = 'erreur';
  } else if (!cguCochees) {
    retour.textContent = 'Merci d\\'accepter les conditions.';
    retour.className = 'erreur';
  } else {
    retour.textContent = \`Bienvenue \${pseudo} !\`;
    retour.className = 'succes';
  }
});

// À essayer : acceptez aussi les pseudos de 2 caractères
// si l'utilisateur a plus de 18 ans (combinez && et ||).`,
};

/** Comparer des valeurs venant d'un input */
export const quiz1 = `const saisie = '10'; // valeur lue dans un <input>
console.log(saisie > '9');
console.log(Number(saisie) > 9);
console.log(saisie === 10);`;

/** L'ordre des else if */
export const quiz2 = `const totalPanier = 80;
let livraison;

if (totalPanier >= 30) {
  livraison = 4.9;
} else if (totalPanier >= 60) {
  livraison = 0;
} else {
  livraison = 6.9;
}

console.log(livraison);`;

/** switch sans break */
export const quiz3 = `const statut = 'expediee';
let message = '';

switch (statut) {
  case 'en-preparation':
    message += 'Préparation. ';
  case 'expediee':
    message += 'Expédiée. ';
  case 'livree':
    message += 'Livrée. ';
    break;
  default:
    message += 'Inconnu. ';
}

console.log(message);`;
