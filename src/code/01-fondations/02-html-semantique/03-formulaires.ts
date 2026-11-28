// Code des exemples interactifs de la page `01-fondations/02-html-semantique/03-formulaires.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Formulaire de contact — accessible */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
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
