// Code des exemples interactifs de la page `00-prologue/05-installer-son-poste.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Que voyez-vous à l'adresse http://localhost:3000 ? */
export const quizServe = `# Votre site est dans Documents/festival/ (index.html, styles.css, images/).
# Vous ouvrez un terminal : il démarre dans votre dossier personnel.

npx serve

#  INFO  Accepting connections at http://localhost:3000

# Vous ouvrez http://localhost:3000 dans le navigateur.`;

/** Pourquoi « node » est-il inconnu ? */
export const quizPath = `# 9 h 00 : vous ouvrez VS Code et son terminal intégré.
# 9 h 05 : vous installez Node.js (installateur officiel, options par défaut).
# 9 h 10 : dans le terminal de VS Code, toujours ouvert :

node -v
# node : Le terme « node » n'est pas reconnu comme nom d'applet de commande,
# fonction, fichier de script ou programme exécutable.`;
