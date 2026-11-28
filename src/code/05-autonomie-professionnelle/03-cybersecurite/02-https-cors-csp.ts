// Code des exemples interactifs de la page `05-autonomie-professionnelle/03-cybersecurite/02-https-cors-csp.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Que se passe-t-il si CORS est bien configuré ? */
export const quiz1 = `// Votre site est sur https://monsite.com
// Votre API est sur https://api.monsite.com
// Un script malveillant tente de faire :
fetch('https://api.monsite.com/api/users', {
  credentials: 'include'
});
// Depuis https://site-pirate.com`;
