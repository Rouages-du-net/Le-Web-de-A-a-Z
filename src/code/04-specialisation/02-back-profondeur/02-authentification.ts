// Code des exemples interactifs de la page `04-specialisation/02-back-profondeur/02-authentification.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Combien de problèmes de sécurité ce code contient-il ? */
export const quiz1 = `// Login endpoint
app.post('/api/login', async (req: Request, res: Response) => {
  const user = await db.findByEmail(req.body.email);
  if (user && req.body.password === user.password) {
    const token = jwt.sign({ id: user.id }, 'secret123');
    res.json({ token });
  }
});`;
