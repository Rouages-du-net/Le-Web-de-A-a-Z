// Code des exemples interactifs de la page `04-specialisation/02-back-profondeur/01-architecture.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quel est le problème principal de ce code ? */
export const quiz1 = `// Route Express
app.post('/api/comptes', async (req: Request, res: Response) => {
  // Validation
  if (!req.body.email) return res.status(400).json({ erreur: 'Email requis' });
  // Vérification unicité
  const existant = await db.query('SELECT id FROM comptes WHERE email = ?', [req.body.email]);
  if (existant.length) return res.status(409).json({ erreur: 'Email déjà pris' });
  // Hashage mot de passe
  const empreinte = await bcrypt.hash(req.body.motDePasse, 10);
  // Insertion
  const resultat = await db.query('INSERT INTO comptes (email, empreinte) VALUES (?, ?)', [req.body.email, empreinte]);
  // Réponse
  res.status(201).json({ id: resultat.insertId, email: req.body.email });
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
