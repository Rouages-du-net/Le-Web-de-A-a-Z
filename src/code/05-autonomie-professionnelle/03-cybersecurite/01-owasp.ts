// Code des exemples interactifs de la page `05-autonomie-professionnelle/03-cybersecurite/01-owasp.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quel problème de sécurité ? */
export const quiz1 = `// API endpoint
app.get('/api/utilisateurs/:id/documents', async (req, res) => {
  const documents = await db.query(
    'SELECT * FROM documents WHERE utilisateur_id = ?',
    [req.params.id]
  );
  res.json(documents);
});

// L'utilisateur connecté est Alice (id: 42)
// Elle appelle GET /api/utilisateurs/99/documents`;

/** Quel est le problème de ce journal ? */
export const quiz2 = `app.post('/api/connexion', async (req, res) => {
  logger.info('Tentative de connexion', { body: req.body, ip: req.ip });
  const ok = await verifierIdentifiants(req.body.email, req.body.motDePasse);
  if (!ok) {
    logger.warn('Échec de connexion', { email: req.body.email, ip: req.ip });
    return res.status(401).json({ erreur: 'Identifiants invalides' });
  }
  // ...
});`;

/** Audit : un petit back-end Express écrit trop vite */
export const codeReview1 = `import express from 'express';
import crypto from 'node:crypto';

const app = express();
app.use(express.json());

app.post('/api/connexion', async (req, res) => {
  const utilisateur = await db.utilisateurs.trouverParEmail(req.body.email);
  const empreinte = crypto.createHash('md5').update(req.body.motDePasse).digest('hex');
  if (!utilisateur || utilisateur.empreinteMotDePasse !== empreinte) {
    return res.status(401).json({ erreur: 'Identifiants invalides' });
  }
  req.session.utilisateurId = utilisateur.id;
  res.json(utilisateur);
});

app.get('/api/factures/:id', exigerConnexion, async (req, res) => {
  const facture = await db.factures.trouverParId(req.params.id);
  res.json(facture);
});

app.post('/api/avatar', exigerConnexion, async (req, res) => {
  const image = await fetch(req.body.url);
  await stockerAvatar(req.session.utilisateurId, await image.arrayBuffer());
  res.json({ ok: true });
});

app.use((err, req, res, next) => {
  res.status(500).json({ erreur: err.message, pile: err.stack });
});`;

/** Que se passe-t-il si le service de facturation est en panne ? */
export const quiz3 = `// Middleware placé devant les routes réservées aux abonnés
async function exigerAbonnement(req, res, next) {
  try {
    const abonnement = await serviceFacturation.verifier(req.user.id);
    if (!abonnement.actif) {
      return res.status(402).json({ erreur: 'Abonnement requis' });
    }
    next();
  } catch (err) {
    // Le service ne répond pas : on ne bloque pas le client
    console.error(err);
    next();
  }
}

app.get('/api/cours-premium', exigerConnexion, exigerAbonnement, envoyerCours);`;
