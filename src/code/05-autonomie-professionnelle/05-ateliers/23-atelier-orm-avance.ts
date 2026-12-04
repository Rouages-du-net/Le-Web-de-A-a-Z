// Code des exemples interactifs de la page `05-autonomie-professionnelle/05-ateliers/23-atelier-orm-avance.mdx`.

export const quizEvery = `// Données de l'AMAP (seed) :
//   Léna Garnier : Légumes 2027 à 15 €, Légumes 2026 à 14 €
//   Paul Leroy   : Œufs 2027 à 4,50 €
//   Sami Haddad  : aucun contrat pour l'instant

// « Les producteurs dont tous les contrats coûtent moins de 10 € »
const resultat = await prisma.producteur.findMany({
  where: { contrats: { every: { prixPanierCentimes: { lt: 1000 } } } },
  select: { nom: true },
  orderBy: { nom: 'asc' },
});
console.log(resultat.map((p) => p.nom));`;

export const quizVersion = `// Sur PostgreSQL. Il reste 1 panier d'œufs (3 au plus, 2 déjà souscrits).
// Une transaction, mais SANS le contrôle de version :
async function souscrireSansVersion(adherentId: number, contratId: number) {
  return prisma.$transaction(async (tx) => {
    const contrat = await tx.contrat.findUniqueOrThrow({ where: { id: contratId } });
    const { _sum } = await tx.souscription.aggregate({ where: { contratId }, _sum: { nbPaniers: true } });
    if ((_sum.nbPaniers ?? 0) + 1 > contrat.paniersMax) throw new ContratComplet();
    await pause(50); // le temps de traiter la requête : l'autre arrive pendant ce temps
    return tx.souscription.create({ data: { adherentId, contratId, nbPaniers: 1 } });
  });
}

// Théo et Malik cliquent au même moment :
await Promise.allSettled([souscrireSansVersion(theo.id, oeufs.id), souscrireSansVersion(malik.id, oeufs.id)]);
// Combien de paniers d'œufs sont souscrits ?`;

// Playground : some, every, none, sur des tableaux, pour voir le cas de l'ensemble vide
export const playgroundRelations: Record<string, string> = {
  '/index.html': `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <title>Filtres de relation</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <main>
    <h1>some, every, none</h1>
    <p>Les trois filtres de relation de Prisma, refaits sur des tableaux. Changez le seuil ou les
      contrats dans <code>script.ts</code>, puis relancez.</p>
    <table>
      <caption>Producteurs retenus pour un prix de panier inférieur à 10 €</caption>
      <thead><tr><th scope="col">Producteur</th><th scope="col">some</th><th scope="col">every</th><th scope="col">none</th></tr></thead>
      <tbody id="lignes"></tbody>
    </table>
  </main>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body { font-family: system-ui, sans-serif; margin: 1rem; color: #1a1a1a; background: #fff; }
table { border-collapse: collapse; }
th, td { border: 1px solid #6b7280; padding: 0.3rem 0.7rem; text-align: left; }
caption { font-weight: 600; margin-bottom: 0.5rem; text-align: left; }`,
  '/script.ts': `interface Contrat { intitule: string; prixPanierCentimes: number; }
interface Producteur { nom: string; contrats: Contrat[]; }

const producteurs: Producteur[] = [
  { nom: 'Léna Garnier', contrats: [{ intitule: 'Légumes 2027', prixPanierCentimes: 1500 }, { intitule: 'Légumes 2026', prixPanierCentimes: 1400 }] },
  { nom: 'Paul Leroy', contrats: [{ intitule: 'Œufs 2027', prixPanierCentimes: 450 }] },
  { nom: 'Sami Haddad', contrats: [] },
];

const petitPrix = (c: Contrat) => c.prixPanierCentimes < 1000;

// some : au moins un ; every : tous (vrai si aucun !) ; none : aucun (vrai si aucun !)
const filtres = {
  some: (p: Producteur) => p.contrats.some(petitPrix),
  every: (p: Producteur) => p.contrats.every(petitPrix),
  none: (p: Producteur) => !p.contrats.some(petitPrix),
};

const corps = document.querySelector('#lignes')!;
for (const p of producteurs) {
  const tr = document.createElement('tr');
  const th = document.createElement('th');
  th.scope = 'row';
  th.textContent = p.nom;
  tr.append(th);
  for (const filtre of Object.values(filtres)) {
    const td = document.createElement('td');
    td.textContent = filtre(p) ? 'oui' : 'non';
    tr.append(td);
  }
  corps.append(tr);
}

console.log('every sur Sami :', [].every(() => false)); // true : « tous » est vrai pour un ensemble vide
// Pour « tous ses contrats ET au moins un » : combinez every et some
console.log('every + some :', producteurs.filter((p) => filtres.every(p) && filtres.some(p)).map((p) => p.nom));`,
};
