// Code des exemples interactifs de la page `00-prologue/01-comment-utiliser.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Mon premier playground */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Bonjour le web !</h1>
  <p>Modifiez ce texte et regardez à droite →</p>
  <button id="btn">Cliquez-moi</button>
  <p id="resultat"></p>
  <script src="script.js"></script>
</body>
</html>`,
    '/styles.css': `body {
  font-family: system-ui, sans-serif;
  padding: 2rem;
  background: #f8fafc;
}

h1 { color: #1e40af; }

button {
  padding: 0.5rem 1rem;
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 1rem;
}

button:hover {
  background: #2563eb;
}`,
    '/script.js': `const btn = document.getElementById('btn');
const resultat = document.getElementById('resultat');

btn.addEventListener('click', () => {
  resultat.textContent = '🎉 Ça marche !';
  resultat.style.fontSize = '1.5rem';
});`
};

/** Trouvez les 3 bugs */
export const bugHunt1 = `<!DOCTYPE html>
<html>
<head>
  <title>Ma page</title>
</head>
<body>
  <div class="header">
    <h1>Bienvenue</h1>
  </div>
  <img src="photo.jpg">
  <a href="#">Cliquez ici</a>
  <p>Contenu de la page</p>
</body>
</html>`;

/** Audit : formulaire de contact */
export const codeReview1 = `<div class="form" onclick="submitForm()">
  <div class="label">Votre email</div>
  <input type="text" id="email" style="width:300px">
  <div class="label">Message</div>
  <textarea id="msg" style="width:300px;height:100px"></textarea>
  <div class="button" onclick="submitForm()">
    Envoyer
  </div>
</div>

<script>
function submitForm() {
  const email = document.getElementById('email').value;
  const msg = document.getElementById('msg').value;
  fetch('/api/contact', {
    method: 'POST',
    body: JSON.stringify({ email, msg })
  });
  alert('Envoyé !');
}
</script>`;

/** Que vont afficher ces deux console.log ? */
export const quiz1 = `const fruits = ['pomme', 'banane', 'cerise'];
console.log(fruits[1]);
console.log(fruits.length);`;
