// Code des exemples interactifs de la page `03-front-moderne/03-serveur-et-donnees/05-sessions-et-droits.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quiz : l'ordre de déclaration des routes et des middlewares. */
export const quizOrdre = `const app = express();
app.use(sessions);

// Ajoutée en fin de projet, collée en haut du fichier « pour la retrouver »
app.get('/admin/sauvegarde', exporter);

app.use('/admin', exigerConnexion); // redirige vers /connexion si personne n'est connecté
app.get('/admin/concerts', lister);`;

/** Playground : un serveur et un navigateur simulés, cookie de session contre cookie naïf. */
export const playgroundSessions: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Un back office, deux façons de se souvenir</h1>

  <fieldset>
    <legend>Ce que le serveur range dans le cookie</legend>
    <label><input type="radio" name="mode" value="session" checked> Un identifiant de session (le reste est sur le serveur)</label>
    <label><input type="radio" name="mode" value="naif"> L'email et le rôle (version naïve)</label>
  </fieldset>

  <h2>Le navigateur</h2>
  <label for="cookie">Cookies enregistrés (modifiables, comme dans l'onglet Application des DevTools)</label>
  <input id="cookie" type="text" spellcheck="false" autocomplete="off">
  <div class="actions">
    <button type="button" id="connexion">Se connecter (Alice, éditrice)</button>
    <button type="button" id="liste">GET /admin/concerts</button>
    <button type="button" id="supprimer">POST /admin/concerts/1/supprimer</button>
    <button type="button" id="deconnexion">Se déconnecter</button>
  </div>

  <h2>Le serveur : sessions en mémoire</h2>
  <ul id="sessions"></ul>

  <h2>Les échanges (le plus récent en haut)</h2>
  <ol id="journal" aria-live="polite"></ol>
  <script src="script.ts"></script>
</body>
</html>
`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 44rem;
  margin: 0 auto;
  padding: 1rem 1.5rem;
  color: #1f2937;
}
fieldset { border: 1px solid #9ca3af; border-radius: 6px; }
fieldset label { display: block; margin: 0.25rem 0; }
#cookie {
  display: block;
  width: 100%;
  box-sizing: border-box;
  margin: 0.25rem 0 0.75rem;
  padding: 0.4rem;
  font-family: ui-monospace, monospace;
}
.actions { display: flex; flex-wrap: wrap; gap: 0.5rem; }
button {
  padding: 0.4rem 0.8rem;
  border: none;
  border-radius: 6px;
  background: #1d4ed8;
  color: #ffffff;
  cursor: pointer;
}
#sessions, #journal { font-family: ui-monospace, monospace; font-size: 0.85rem; }
#journal li { margin-bottom: 0.6rem; white-space: pre-wrap; }
.ok { color: #166534; }
.refus { color: #b91c1c; }
`,
  '/script.ts': `// Un serveur et un navigateur simulés : aucune requête ne quitte la page.

type Role = 'editeur' | 'admin';
interface Utilisateur { email: string; role: Role }
interface Requete { methode: 'GET' | 'POST'; chemin: string; cookie: string }
interface Reponse { statut: number; texte: string; setCookie: string[] }

const ALICE: Utilisateur = { email: 'alice@festival.test', role: 'editeur' };

// ---------- Le serveur ----------

const sessions = new Map<string, Utilisateur>(); // identifiant → utilisateur

function nouvelIdentifiant(): string {
  const octets = crypto.getRandomValues(new Uint8Array(16)); // aléatoire, impossible à deviner
  return Array.from(octets, (o) => o.toString(16).padStart(2, '0')).join('');
}

function lireCookie(entete: string, nom: string): string | undefined {
  for (const morceau of entete.split(';')) {
    const [cle, ...reste] = morceau.trim().split('=');
    if (cle === nom) return reste.join('=');
  }
  return undefined;
}

// Qui envoie cette requête ? Tout dépend de ce que contient le cookie.
function identifier(req: Requete): Utilisateur | undefined {
  if (mode() === 'session') {
    const id = lireCookie(req.cookie, 'sid');
    return id ? sessions.get(id) : undefined;     // on cherche dans NOTRE mémoire
  }
  const email = lireCookie(req.cookie, 'email');
  const role = lireCookie(req.cookie, 'role');
  return email && role ? { email, role: role as Role } : undefined; // on croit le navigateur
}

function serveur(req: Requete): Reponse {
  const utilisateur = identifier(req);
  const route = \`\${req.methode} \${req.chemin}\`;

  if (route === 'POST /connexion') {
    // (le mot de passe est supposé vérifié)
    if (mode() === 'session') {
      const id = nouvelIdentifiant();
      sessions.set(id, ALICE);
      return { statut: 303, texte: 'Redirection vers /admin/concerts', setCookie: [\`sid=\${id}; HttpOnly; SameSite=Lax\`] };
    }
    return {
      statut: 303,
      texte: 'Redirection vers /admin/concerts',
      setCookie: [\`email=\${ALICE.email}; SameSite=Lax\`, \`role=\${ALICE.role}; SameSite=Lax\`],
    };
  }
  if (route === 'POST /deconnexion') {
    const id = lireCookie(req.cookie, 'sid');
    if (id) sessions.delete(id);                  // la session n'existe plus côté serveur
    return { statut: 303, texte: 'Redirection vers /', setCookie: ['sid=; Max-Age=0', 'email=; Max-Age=0', 'role=; Max-Age=0'] };
  }
  if (!utilisateur) return { statut: 302, texte: 'Redirection vers /connexion', setCookie: [] };
  if (route === 'GET /admin/concerts') {
    return { statut: 200, texte: \`Liste des concerts (connecté : \${utilisateur.email}, \${utilisateur.role})\`, setCookie: [] };
  }
  if (route === 'POST /admin/concerts/1/supprimer') {
    if (utilisateur.role !== 'admin') return { statut: 403, texte: 'Accès refusé', setCookie: [] };
    return { statut: 200, texte: 'Concert 1 supprimé', setCookie: [] };
  }
  return { statut: 404, texte: 'Introuvable', setCookie: [] };
}

// ---------- Le navigateur ----------

const champCookie = document.querySelector<HTMLInputElement>('#cookie')!;
const journal = document.querySelector<HTMLOListElement>('#journal')!;
const listeSessions = document.querySelector<HTMLUListElement>('#sessions')!;

function mode(): 'session' | 'naif' {
  return document.querySelector<HTMLInputElement>('input[name="mode"]:checked')!.value as 'session' | 'naif';
}

// Le navigateur range chaque Set-Cookie, et efface ceux qui expirent (Max-Age=0)
function rangerCookies(setCookie: string[]): void {
  const boite = new Map<string, string>();
  for (const morceau of champCookie.value.split(';')) {
    const [cle, ...reste] = morceau.trim().split('=');
    if (cle) boite.set(cle, reste.join('='));
  }
  for (const entete of setCookie) {
    const [paire, ...attributs] = entete.split(';').map((s) => s.trim());
    const [cle, ...reste] = paire.split('=');
    if (attributs.includes('Max-Age=0')) boite.delete(cle);
    else boite.set(cle, reste.join('='));
  }
  champCookie.value = [...boite].map(([cle, valeur]) => \`\${cle}=\${valeur}\`).join('; ');
}

function envoyer(methode: Requete['methode'], chemin: string): void {
  const requete: Requete = { methode, chemin, cookie: champCookie.value };
  const reponse = serveur(requete);
  rangerCookies(reponse.setCookie);

  const li = document.createElement('li');
  const lignes = [\`\${methode} \${chemin}\`, \`Cookie: \${requete.cookie || '(aucun)'}\`];
  for (const c of reponse.setCookie) lignes.push(\`← Set-Cookie: \${c}\`);
  lignes.push(\`← \${reponse.statut} \${reponse.texte}\`);
  li.textContent = lignes.join('\\n');
  li.className = reponse.statut < 400 ? 'ok' : 'refus';
  journal.prepend(li);
  afficherSessions();
}

function afficherSessions(): void {
  listeSessions.replaceChildren(
    ...[...sessions].map(([id, u]) => {
      const li = document.createElement('li');
      li.textContent = \`\${id.slice(0, 8)}… → \${u.email} (\${u.role})\`;
      return li;
    }),
  );
  if (sessions.size === 0) {
    const vide = document.createElement('li');
    vide.textContent = '(aucune session)';
    listeSessions.append(vide);
  }
}

document.querySelector('#connexion')!.addEventListener('click', () => envoyer('POST', '/connexion'));
document.querySelector('#liste')!.addEventListener('click', () => envoyer('GET', '/admin/concerts'));
document.querySelector('#supprimer')!.addEventListener('click', () => envoyer('POST', '/admin/concerts/1/supprimer'));
document.querySelector('#deconnexion')!.addEventListener('click', () => envoyer('POST', '/deconnexion'));
for (const radio of document.querySelectorAll<HTMLInputElement>('input[name="mode"]')) {
  radio.addEventListener('change', () => {
    sessions.clear();
    champCookie.value = '';
    journal.replaceChildren();
    afficherSessions();
  });
}
afficherSessions();
`,
};
