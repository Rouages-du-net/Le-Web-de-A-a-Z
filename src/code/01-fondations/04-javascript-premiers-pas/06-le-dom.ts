// Code des exemples interactifs de la page `01-fondations/04-javascript-premiers-pas/06-le-dom.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Modifier le DOM — texte, classes, styles */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"><link rel="stylesheet" href="styles.css"></head>
<body>
  <h1 id="titre">Titre original</h1>
  <p id="description">Description originale</p>
  <div id="boite" class="boite">Je suis une boîte</div>
  <script src="script.js"></script>
</body>
</html>`,
    '/styles.css': `body {
  font-family: system-ui, sans-serif;
  padding: 2rem;
  background: #f8fafc;
}
.boite {
  padding: 1.5rem;
  border: 2px solid #cbd5e1;
  border-radius: 8px;
  margin-top: 1rem;
  transition: all 0.3s;
}
/* Cette classe sera ajoutée par JS */
.boite.highlight {
  background: #dbeafe;
  border-color: #3b82f6;
  transform: scale(1.02);
}`,
    '/script.js': `// Modifier le texte
const titre = document.querySelector('#titre');
titre.textContent = 'Titre modifié par JavaScript !';

// Modifier le HTML (attention à XSS avec du contenu utilisateur)
const desc = document.querySelector('#description');
desc.innerHTML = 'Description avec du <strong>gras</strong>';

// Modifier les classes
const boite = document.querySelector('#boite');
boite.classList.add('highlight');

// Essayez :
// boite.classList.remove('highlight');
// boite.classList.toggle('highlight');`
};

/** Que vont afficher les deux console.log ? (en supposant 0 <p> au départ) */
export const quiz1 = `const p = document.createElement('p');
p.textContent = 'Hello';
console.log(document.querySelectorAll('p').length);
document.body.append(p);
console.log(document.querySelectorAll('p').length);`;
