// Code des exemples interactifs de la page `04-specialisation/02-back-profondeur/01-architecture.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quel est le problème principal de ce code ? */
export const quiz1 = `// Route Express
app.post('/api/users', async (req: Request, res: Response) => {
  // Validation
  if (!req.body.email) return res.status(400).json({ error: 'Email requis' });
  // Vérification unicité
  const existing = await db.query('SELECT id FROM users WHERE email = ?', [req.body.email]);
  if (existing.length) return res.status(409).json({ error: 'Email déjà pris' });
  // Hashage mot de passe
  const hash = await bcrypt.hash(req.body.password, 10);
  // Insertion
  const result = await db.query('INSERT INTO users (email, password) VALUES (?, ?)', [req.body.email, hash]);
  // Réponse
  res.status(201).json({ id: result.insertId, email: req.body.email });
});`;

/** Avec Express 5, que reçoit le client si l'email existe déjà ? */
export const quiz2 = `class ErreurMetier extends Error {
  constructor(public statut: number, message: string) {
    super(message);
  }
}

// services/comptes.ts
async function creerCompte(repo: CompteRepository, email: string): Promise<Compte> {
  if (await repo.trouverParEmail(email)) {
    throw new ErreurMetier(409, 'Email déjà utilisé');
  }
  return repo.creer(email);
}

// routes/comptes.ts
app.post('/api/comptes', async (req: Request, res: Response) => {
  const compte = await creerCompte(repo, req.body.email);
  res.status(201).json(compte);
});

// middleware/erreurs.ts (déclaré après les routes)
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof ErreurMetier) {
    return res.status(err.statut).json({ erreur: err.message });
  }
  res.status(500).json({ erreur: 'Erreur interne' });
});

// Requête : POST /api/comptes { "email": "alice@exemple.fr" }
// alice@exemple.fr existe déjà en base.`;
