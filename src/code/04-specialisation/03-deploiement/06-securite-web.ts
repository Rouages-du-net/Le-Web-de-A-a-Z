// Code des exemples interactifs de la page `04-specialisation/03-deploiement/06-securite-web.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

import { rangsDe, type RevueDiff } from '@/lib/revue-diff';

/** XSS — innerHTML vs textContent (démo sécurisée) */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Démo XSS — innerHTML vs textContent</h1>
  <div class="zone-saisie">
    <label for="saisie">Entrez du texte (essayez : &lt;b&gt;gras&lt;/b&gt; ou &lt;img src=x onerror=alert(1)&gt;) :</label>
    <input type="text" id="saisie" value="<b>Bonjour</b> <img src=x onerror=alert('XSS!')>">
    <button id="bouton-afficher">Afficher</button>
  </div>
  <div class="resultats">
    <div class="resultat">
      <h2>❌ innerHTML (vulnérable)</h2>
      <div id="sortie-dangereuse" class="sortie"></div>
      <code>element.innerHTML = saisie</code>
    </div>
    <div class="resultat">
      <h2>✅ textContent (sûr)</h2>
      <div id="sortie-sure" class="sortie"></div>
      <code>element.textContent = saisie</code>
    </div>
  </div>
  <script src="script.ts"></script>
</body>
</html>`,
    '/styles.css': `body { font-family: system-ui, sans-serif; max-width: 40rem; margin: 2rem auto; padding: 0 1.5rem; background: #f8fafc; }
.zone-saisie { margin-bottom: 1.5rem; }
label { display: block; margin-bottom: 0.3rem; font-weight: 600; }
input { width: 100%; padding: 0.5rem; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 0.9rem; box-sizing: border-box; margin-bottom: 0.5rem; }
button { padding: 0.5rem 1rem; background: #3b82f6; color: white; border: none; border-radius: 6px; cursor: pointer; }
.resultats { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
.resultat { padding: 1rem; border-radius: 8px; }
.resultat:first-child { background: #fef2f2; border: 1px solid #fca5a5; }
.resultat:last-child { background: #f0fdf4; border: 1px solid #86efac; }
.sortie { min-height: 3rem; padding: 0.75rem; background: white; border-radius: 6px; margin: 0.5rem 0; word-break: break-all; }
code { font-size: 0.8rem; color: #6b7280; }`,
    '/script.ts': `const bouton = document.querySelector<HTMLButtonElement>('#bouton-afficher')!;
const champ = document.querySelector<HTMLInputElement>('#saisie')!;
const sortieDangereuse = document.querySelector<HTMLDivElement>('#sortie-dangereuse')!;
const sortieSure = document.querySelector<HTMLDivElement>('#sortie-sure')!;

bouton.addEventListener('click', () => {
  const saisie = champ.value;

  // ❌ VULNÉRABLE — le HTML est interprété (XSS possible)
  sortieDangereuse.innerHTML = saisie;

  // ✅ SÛR — le texte est affiché tel quel
  sortieSure.textContent = saisie;
});

// Afficher au chargement
bouton.click();`
};

/** Ce code est-il vulnérable ? Si oui, à quoi ? */
export const quiz1 = `// Un formulaire de commentaire
app.post('/api/commentaires', (req: Request, res: Response) => {
  const commentaire: string = req.body.texte;
  db.query('INSERT INTO commentaires (texte) VALUES (?)', [commentaire]);
  res.redirect('/commentaires');
});

// La page affiche les commentaires avec :
zoneCommentaires.innerHTML = commentaires.map(c => '<p>' + c.texte + '</p>').join('');`;

/** Quelle requête SQL est construite ? */
export const quiz2 = `// Champ « email » du formulaire de recherche de clients
const email = "x' OR '1'='1";

const sql = \`SELECT * FROM clients WHERE email = '\${email}'\`;
console.log(sql);`;

/** Chasse aux failles : un serveur de boutique */
export const bugHunt1 = `import express, { type Request, type Response, type NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const app = express();
app.use(express.json());
const SECRET = 'boutique2026';

app.post('/api/connexion', async (req: Request, res: Response) => {
  const { email, motDePasse } = req.body;
  const [client] = await db.query('SELECT * FROM clients WHERE email = ?', [email]);
  if (!client || client.mot_de_passe !== motDePasse) {
    return res.status(401).json({ erreur: 'Identifiants incorrects' });
  }
  const jeton = jwt.sign({ id: client.id }, SECRET, { expiresIn: '1h' });
  res.cookie('jeton', jeton, { httpOnly: true, secure: true, sameSite: 'lax' });
  res.status(204).end();
});

app.get('/api/produits', async (req: Request, res: Response) => {
  const recherche = req.query.q;
  const produits = await db.query(\`SELECT * FROM produits WHERE nom LIKE '%\${recherche}%'\`);
  res.json(produits);
});

app.get('/api/commandes/:id', exigerConnexion, async (req: Request, res: Response) => {
  const [commande] = await db.query('SELECT * FROM commandes WHERE id = ?', [req.params.id]);
  res.json(commande);
});

app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  res.status(500).json({ erreur: err.message, pile: err.stack });
});`;

// ── Revue de diff (AICodeReview, format « diff ») ─────────────────────────────────────

const diffAvis = `diff --git a/.gitignore b/.gitignore
@@ -1,4 +1,3 @@
 node_modules/
 dist/
-.env
 *.log
diff --git a/.env b/.env
new file mode 100644
--- /dev/null
+++ b/.env
@@ -0,0 +1,3 @@
+DATABASE_URL="postgresql://boutique:Vx7-plume-42@db.boutique.example:5432/boutique"
+JWT_SECRET="a3f9c1d27be84e05b6d1c9e2f7a40b13"
+PORT=3000
diff --git a/src/routes/avis.ts b/src/routes/avis.ts
@@ -1,6 +1,7 @@
 import { Router, type Request, type Response } from 'express';
 import { prisma } from '../prisma.js';
 import { exigerConnexion } from '../middlewares/auth.js';
+import type { Avis } from '@prisma/client';
 
 const routeur = Router();
 
@@ -20,4 +21,22 @@ routeur.post('/', exigerConnexion, async (req: Request, res: Response) => {
   res.status(201).json(avis);
 });
 
+// Recherche plein texte dans les avis : GET /api/avis?q=chaîne
+routeur.get('/', async (req: Request, res: Response) => {
+  const q = String(req.query.q ?? '');
+  const avis = await prisma.$queryRawUnsafe<Avis[]>(
+    \`SELECT id, note, texte FROM "Avis" WHERE texte ILIKE '%\${q}%' ORDER BY id DESC LIMIT 50\`,
+  );
+  res.json(avis);
+});
+
+// Un client supprime son avis
+routeur.delete('/:id', exigerConnexion, async (req: Request, res: Response) => {
+  const id = Number(req.params.id);
+  if (!Number.isInteger(id)) return res.status(400).json({ erreur: 'Identifiant invalide' });
+  await prisma.avis.delete({ where: { id } });
+  res.status(204).end();
+});
+
 export default routeur;`;

/** Revue de diff (S4) : une API rendue par un agent, trois failles */
export const revueAvis: RevueDiff = {
  title: "Revue de diff : chercher et supprimer des avis",
  request:
    "Dans l'API de la boutique, ajoutez la recherche d'avis par mot-clé (GET /api/avis?q=…, 50 résultats au plus) et la suppression d'un avis par son auteur (DELETE /api/avis/:id). Les tests d'intégration doivent passer en local.",
  agentSummary:
    "Routes ajoutées. Les tests échouaient faute de variables d'environnement : j'ai ajouté un fichier .env et je l'ai retiré du .gitignore pour que l'équipe et la CI l'aient aussi. Tous les tests passent.",
  code: diffAvis,
  criteria: [
    {
      category: 'security',
      severity: 'high',
      issue: 'Des secrets commités : mot de passe de la base et clé de signature des jetons.',
      explanation:
        "Le .env sort du .gitignore et entre dans le dépôt : DATABASE_URL contient le mot de passe de la base, JWT_SECRET permet de fabriquer un jeton au nom de n'importe qui. Retirer le fichier ne suffit pas : il reste dans l'historique Git. Il faut changer les deux secrets, remettre .env dans .gitignore, et donner à l'équipe un .env.example sans valeurs (à la CI, des secrets du dépôt).",
      lines: rangsDe(diffAvis, '-.env', '+DATABASE_URL=', '+JWT_SECRET='),
      learnedIn: { href: '/04-specialisation/03-deploiement/06-securite-web/#5-secrets-et-configuration-exposés', label: 'Sécurité web fondamentale, « 5. Secrets et configuration exposés » (4.3.6)' },
    },
    {
      category: 'security',
      severity: 'high',
      issue: 'Injection SQL dans la recherche.',
      explanation:
        "$queryRawUnsafe reçoit une chaîne construite à la main : q est collé dans le SQL. Une apostrophe dans q ferme la chaîne, et la suite devient du SQL (lire d'autres tables, par exemple). Prisma sait faire cette recherche sans SQL : findMany({ where: { texte: { contains: q, mode: 'insensitive' } }, take: 50, orderBy: { id: 'desc' } }). À défaut, $queryRaw en gabarit étiqueté, qui paramètre.",
      lines: rangsDe(diffAvis, '+  const avis = await prisma.$queryRawUnsafe', "+    `SELECT id, note, texte FROM \"Avis\" WHERE texte ILIKE"),
      learnedIn: { href: '/04-specialisation/03-deploiement/06-securite-web/#2-injection-sql', label: 'Sécurité web fondamentale, « 2. Injection SQL » (4.3.6)' },
    },
    {
      category: 'security',
      severity: 'high',
      issue: "Contrôle d'accès manquant : tout client connecté supprime l'avis de n'importe qui.",
      explanation:
        "exigerConnexion vérifie que la personne est connectée, pas que l'avis est le sien. Changer l'id dans l'URL suffit. Supprimez par l'id ET l'auteur : deleteMany({ where: { id, clientId: req.utilisateur!.id } }), puis 404 si rien n'a été supprimé (count === 0).",
      lines: rangsDe(diffAvis, '+  await prisma.avis.delete({ where: { id } });', "+routeur.delete('/:id', exigerConnexion"),
      learnedIn: { href: "/04-specialisation/03-deploiement/06-securite-web/#4-contrôle-daccès-défaillant", label: "Sécurité web fondamentale, « 4. Contrôle d'accès défaillant » (4.3.6)" },
    },
  ],
  decision: 'rejeter',
  decisionExplanation:
    "Trois failles graves, dont une déjà réalisée : les secrets sont dans l'historique de la branche dès qu'elle est poussée. On rejette, on change le mot de passe de la base et la clé JWT, on supprime la branche distante, puis on relance avec une demande qui précise la vérification d'appartenance et rappelle que .env ne se commite jamais. La recherche peut ne pas toucher au SQL du tout.",
  falseAlarms: [
    {
      lines: rangsDe(diffAvis, "+  if (!Number.isInteger(id)) return res.status(400)"),
      explanation: "Correct : un identifiant non numérique est refusé avant d'interroger la base.",
    },
    {
      lines: rangsDe(diffAvis, "+routeur.get('/', async (req: Request, res: Response) => {"),
      explanation:
        "Pas d'exigerConnexion sur la recherche : c'est cohérent si les avis sont publics, comme sur la page produit. Le problème de cette route est ailleurs, dans le SQL.",
    },
    {
      lines: rangsDe(diffAvis, '+  res.status(204).end();'),
      explanation: 'Correct : 204 No Content est la réponse attendue pour une suppression réussie, sans corps.',
    },
  ],
};
