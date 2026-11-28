// Code des exemples interactifs de la page `05-autonomie-professionnelle/02-back-avance/03-taches-asynchrones.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quel est le problème de cette approche ? */
export const quiz1 = `// L'utilisateur uploade un CSV de 50 000 lignes
// Le serveur doit : valider, parser, insérer en BDD
// Temps estimé : 45 secondes

app.post('/api/import', async (req, res) => {
  const data = parseCSV(req.file);       // 5s
  await validateAll(data);                // 10s
  await db.insertMany(data);             // 30s
  res.json({ message: 'Import terminé' });
});`;
