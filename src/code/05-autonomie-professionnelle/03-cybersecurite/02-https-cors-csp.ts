// Code des exemples interactifs de la page `05-autonomie-professionnelle/03-cybersecurite/02-https-cors-csp.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Que se passe-t-il si CORS est bien configuré ? */
export const quiz1 = `// Votre site est sur https://monsite.com
// Votre API est sur https://api.monsite.com
// Un script malveillant tente de faire :
fetch('https://api.monsite.com/api/utilisateurs', {
  credentials: 'include'
});
// Depuis https://site-pirate.com`;

/** Combien de requêtes HTTP ? */
export const quiz2 = `// Page servie par https://monsite.com
// L'API est sur https://api.monsite.com
await fetch('https://api.monsite.com/api/commentaires', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ texte: 'Bonjour' }),
});`;

/** Trouvez les failles de configuration */
export const bugHunt1 = `import express from 'express';
import cors from 'cors';
import helmet from 'helmet';

const app = express();

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
    },
  },
}));

app.use(cors({
  origin: (origin, callback) => callback(null, true),
  credentials: true,
}));

app.post('/api/session', async (req, res) => {
  const jeton = await creerSession(req.body);
  res.cookie('session', jeton, { httpOnly: true });
  res.json({ ok: true });
});

app.listen(3000); // derrière un proxy qui termine TLS`;
