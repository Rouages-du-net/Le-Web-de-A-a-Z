// Code des exemples interactifs de la page `04-specialisation/03-deploiement/05-authentification-et-sessions.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Combien de problèmes de sécurité ce code contient-il ? */
export const quiz1 = `// Route de connexion
app.post('/api/connexion', async (req: Request, res: Response) => {
  const utilisateur = await db.trouverParEmail(req.body.email);
  if (utilisateur && req.body.motDePasse === utilisateur.motDePasse) {
    const jeton = jwt.sign({ id: utilisateur.id }, 'secret123');
    res.json({ jeton });
  }
});`;

/** Quel statut reçoit une cliente connectée qui tente de supprimer un produit ? */
export const quiz2 = `function exigerConnexion(req: Request, res: Response, next: NextFunction) {
  try {
    const charge = jwt.verify(req.cookies.jeton, process.env.JWT_SECRET!) as Charge;
    req.utilisateur = { id: Number(charge.sub), role: charge.role };
    next();
  } catch {
    res.status(401).json({ erreur: 'Connexion requise' });
  }
}

function exigerRole(role: Role) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (req.utilisateur?.role !== role) {
      return res.status(403).json({ erreur: 'Accès refusé' });
    }
    next();
  };
}

app.delete('/api/produits/:id', exigerConnexion, exigerRole('admin'), supprimerProduit);

// Requête : DELETE /api/produits/12
// Cookie « jeton » valide et non expiré, contenant { sub: '7', role: 'client' }`;
