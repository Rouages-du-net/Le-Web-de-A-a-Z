// Code des exemples interactifs de la page `05-autonomie-professionnelle/03-cybersecurite/01-owasp.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quel problème de sécurité ? */
export const quiz1 = `// API endpoint
app.get('/api/users/:id/documents', async (req, res) => {
  const docs = await db.query(
    'SELECT * FROM documents WHERE user_id = ?',
    [req.params.id]
  );
  res.json(docs);
});

// L'utilisateur connecté est Alice (id: 42)
// Elle appelle GET /api/users/99/documents`;

/** Quel est le problème de ce journal ? */
export const quiz2 = `app.post('/api/login', async (req, res) => {
  logger.info('Tentative de connexion', { body: req.body, ip: req.ip });
  const ok = await verifierIdentifiants(req.body.email, req.body.password);
  if (!ok) {
    logger.warn('Échec de connexion', { email: req.body.email, ip: req.ip });
    return res.status(401).json({ error: 'Identifiants invalides' });
  }
  // ...
});`;

/** Audit : un petit back-end Express écrit trop vite */
export const codeReview1 = `import express from 'express';
import crypto from 'node:crypto';

const app = express();
app.use(express.json());

app.post('/api/login', async (req, res) => {
  const user = await db.users.findByEmail(req.body.email);
  const hash = crypto.createHash('md5').update(req.body.password).digest('hex');
  if (!user || user.passwordHash !== hash) {
    return res.status(401).json({ error: 'Identifiants invalides' });
  }
  req.session.userId = user.id;
  res.json(user);
});

app.get('/api/factures/:id', exigerConnexion, async (req, res) => {
  const facture = await db.factures.findById(req.params.id);
  res.json(facture);
});

app.post('/api/avatar', exigerConnexion, async (req, res) => {
  const image = await fetch(req.body.url);
  await stockerAvatar(req.session.userId, await image.arrayBuffer());
  res.json({ ok: true });
});

app.use((err, req, res, next) => {
  res.status(500).json({ error: err.message, stack: err.stack });
});`;
