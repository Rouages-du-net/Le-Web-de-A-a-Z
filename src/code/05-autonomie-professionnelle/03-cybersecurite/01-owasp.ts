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
