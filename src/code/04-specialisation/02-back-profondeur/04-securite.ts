// Code des exemples interactifs de la page `04-specialisation/02-back-profondeur/04-securite.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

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
