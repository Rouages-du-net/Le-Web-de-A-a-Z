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
