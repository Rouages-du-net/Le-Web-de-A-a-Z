// Code des exemples interactifs de la page `04-specialisation/02-back-profondeur/03-orm-bdd.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

import { rangsDe, type RevueDiff } from '@/lib/revue-diff';

/** Combien de requêtes SQL chaque version génère-t-elle ? */
export const quiz1 = `// Vous affichez 100 avis, chacun avec le nom de son auteur
// Version A :
const avis = await prisma.avis.findMany();
for (const un of avis) {
  const auteur = await prisma.client.findUnique({ where: { id: un.clientId } });
}

// Version B :
const avisAvecAuteur = await prisma.avis.findMany({
  include: { client: true }
});`;

/** Après l'erreur, quel est le stock du produit 7 ? */
export const quiz2 = `// Avant : le produit 7 a un stock de 5. Aucun client n'a l'id 999.
async function passerCommande(clientId: number, produitId: number, quantite: number) {
  await prisma.produit.update({
    where: { id: produitId },
    data: { stock: { decrement: quantite } },
  });
  await prisma.commande.create({
    data: {
      clientId, // clé étrangère vers Client
      lignes: { create: [{ produitId, quantite, prixCentimes: 1990 }] },
    },
  });
}

try {
  await passerCommande(999, 7, 2); // create échoue : le client 999 n'existe pas
} catch {
  console.log('Commande refusée');
}

const produit = await prisma.produit.findUnique({ where: { id: 7 } });
console.log(produit?.stock);`;

// ── Revue de diff (AICodeReview, format « diff ») ─────────────────────────────────────

const diffCommune = `diff --git a/prisma/schema.prisma b/prisma/schema.prisma
@@ -10,7 +10,7 @@ model Client {
   id        Int        @id @default(autoincrement())
   nom       String
   email     String     @unique
-  ville     String
+  commune   String     @default("")
   avis      Avis[]
   commandes Commande[]
 }
diff --git a/prisma/migrations/20261208093000_commune/migration.sql b/prisma/migrations/20261208093000_commune/migration.sql
new file mode 100644
--- /dev/null
+++ b/prisma/migrations/20261208093000_commune/migration.sql
@@ -0,0 +1,9 @@
+/*
+  Warnings:
+
+  - You are about to drop the column \`ville\` on the \`Client\` table. All the data in the column will be lost.
+
+*/
+-- AlterTable
+ALTER TABLE "Client" DROP COLUMN "ville",
+ADD COLUMN     "commune" TEXT NOT NULL DEFAULT '';
diff --git a/src/routes/admin.ts b/src/routes/admin.ts
@@ -4,8 +4,13 @@ const routeur = Router();
 
 routeur.get('/clients', exigerAdmin, async (req, res) => {
   const clients = await prisma.client.findMany({ orderBy: { nom: 'asc' } });
-  res.json(clients);
+  const lignes = [];
+  for (const client of clients) {
+    const nbCommandes = await prisma.commande.count({ where: { clientId: client.id } });
+    lignes.push({ ...client, nbCommandes });
+  }
+  res.json(lignes);
 });
 
 export default routeur;
diff --git a/prisma/seed.ts b/prisma/seed.ts
@@ -5,8 +5,8 @@ async function main() {
   await prisma.client.deleteMany();
   await prisma.client.createMany({
     data: [
-      { nom: 'Inès Morel', email: 'ines@example.org', ville: 'Lyon' },
-      { nom: 'Paul Girard', email: 'paul@example.org', ville: 'Rennes' },
+      { nom: 'Inès Morel', email: 'ines@example.org', commune: 'Lyon' },
+      { nom: 'Paul Girard', email: 'paul@example.org', commune: 'Rennes' },
     ],
   });`;

/** Revue de diff (S4) : un renommage qui efface des données, et une boucle de requêtes */
export const revueCommune: RevueDiff = {
  title: 'Revue de diff : renommer « ville » en « commune »',
  request:
    "Dans le modèle Client, renommez le champ ville en commune (c'est le mot des nouvelles maquettes). Puis, dans GET /admin/clients, ajoutez à chaque client son nombre de commandes. La base de production contient 3 200 clients.",
  agentSummary:
    "Champ renommé, migration générée avec prisma migrate dev. La première version échouait (« Added the required column commune without a default value ») : j'ai ajouté une valeur par défaut, la migration passe. Nombre de commandes ajouté à la liste.",
  code: diffCommune,
  criteria: [
    {
      category: 'data',
      severity: 'high',
      issue: 'La migration efface la commune de 3 200 clients.',
      explanation:
        "Pour Prisma, un champ renommé est un champ supprimé suivi d'un champ ajouté : DROP COLUMN « ville » détruit les données, l'avertissement en tête du fichier le dit. La valeur par défaut ajoutée par l'agent n'a rien réparé : elle a seulement fait taire l'erreur, et chaque client se retrouverait avec une commune vide. La migration n'a encore tourné nulle part : on la corrige avant de la commiter, avec ALTER TABLE \"Client\" RENAME COLUMN \"ville\" TO \"commune\"; et sans @default(\"\"). (Autre solution : garder la colonne et écrire commune String @map(\"ville\").)",
      lines: rangsDe(diffCommune, '+  commune   String     @default("")', '+  - You are about to drop the column', '+ALTER TABLE "Client" DROP COLUMN "ville",', '+ADD COLUMN     "commune"'),
      learnedIn: { href: '/04-specialisation/02-back-profondeur/03-orm-bdd/#migrations', label: 'ORM et bases relationnelles, « Migrations » (4.2.3)' },
    },
    {
      category: 'performance',
      severity: 'medium',
      issue: 'Une requête par client : le problème N+1.',
      explanation:
        "La boucle lance un count pour chacun des 3 200 clients, soit 3 201 requêtes à chaque affichage de la liste. Invisible avec les deux clients du seed, coûteux en production. Prisma compte les relations dans la même requête : findMany({ orderBy: { nom: 'asc' }, include: { _count: { select: { commandes: true } } } }).",
      lines: rangsDe(diffCommune, '+  for (const client of clients) {', '+    const nbCommandes = await prisma.commande.count'),
      learnedIn: { href: '/04-specialisation/02-back-profondeur/03-orm-bdd/#le-problème-n1', label: 'ORM et bases relationnelles, « Le problème N+1 » (4.2.3)' },
    },
  ],
  decision: ['modifier', 'rejeter'],
  decisionExplanation:
    "Les deux écarts sont précis et se corrigent dans cette branche : réécrire migration.sql en RENAME COLUMN (et retirer la valeur par défaut), remplacer la boucle par _count. Rejeter se défend aussi, l'agent ayant contourné un avertissement au lieu de le signaler. Dans les deux cas, ne fusionnez pas avant d'avoir relu le SQL corrigé et de l'avoir appliqué sur une copie de la base qui contient des données.",
  falseAlarms: [
    {
      lines: rangsDe(diffCommune, "+      { nom: 'Inès Morel'", "+      { nom: 'Paul Girard'"),
      explanation:
        "Correct : le seed suit le nouveau nom du champ. Le deleteMany() qui le précède était déjà là : un seed remet la base de développement à zéro, il ne tourne pas en production.",
    },
    {
      lines: rangsDe(diffCommune, '-  ville     String'),
      explanation:
        "Correct en soi : c'est le renommage demandé. Le problème n'est pas dans le schéma, mais dans le SQL que Prisma en a déduit.",
    },
  ],
};
