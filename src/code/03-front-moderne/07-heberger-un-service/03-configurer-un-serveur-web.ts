// Code des exemples interactifs de la page `03-front-moderne/07-heberger-un-service/03-configurer-un-serveur-web.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Combien de redirections avant la page ? */
export const quizRedirections = `# .htaccess à la racine du site (dossier blog/ contenant index.html)
RewriteEngine On

RewriteCond %{HTTPS} off
RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]

RewriteCond %{HTTP_HOST} ^www\\.(.+)$ [NC]
RewriteRule ^ https://%1%{REQUEST_URI} [L,R=301]

# DirectorySlash On (réglage par défaut d'Apache) : /blog → /blog/

# Le navigateur demande : http://www.exemple.fr/blog`;

/** Que peut faire le serveur web ? */
export const quizDroits = `$ ls -l /var/www/boutique
drwxr-x---  2 alice www-data 4096 nov. 30 10:12 uploads
-rw-r-----  1 alice www-data  220 nov. 30 10:12 .env
-rw-r--r--  1 alice alice     512 nov. 30 10:12 index.html

# Le serveur web tourne sous l'utilisateur www-data,
# membre du groupe www-data (et d'aucun autre).`;

/** Simulateur de réécriture et de redirections */
export const playgroundReecriture: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Simulateur de réécriture</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Où arrive cette requête ?</h1>
  <form id="formulaire">
    <label for="url">URL demandée par le navigateur</label>
    <input id="url" type="url" list="exemples" value="http://www.exemple.fr/blog" required>
    <datalist id="exemples">
      <option value="http://www.exemple.fr/blog"></option>
      <option value="https://exemple.fr/blog/"></option>
      <option value="https://exemple.fr/contact"></option>
      <option value="https://exemple.fr/_astro/app.3f9c2e1.js"></option>
      <option value="https://exemple.fr/_astro/"></option>
    </datalist>
    <div class="case">
      <input id="proxy" type="checkbox">
      <label for="proxy">Un proxy (un CDN, par exemple) reçoit le HTTPS et contacte le serveur en HTTP</label>
    </div>
    <button type="submit">Suivre la requête</button>
  </form>
  <h2>Parcours de la requête</h2>
  <ol id="etapes" aria-live="polite"></ol>
  <h2>Fichiers présents sur le serveur</h2>
  <ul id="fichiers"></ul>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body { font-family: system-ui, sans-serif; max-width: 44rem; margin: 1.5rem auto; padding: 0 1rem; background: #f8fafc; color: #0f172a; line-height: 1.5; }
h1 { font-size: 1.4rem; }
h2 { font-size: 1.1rem; margin-top: 1.5rem; }
form { display: grid; gap: 0.6rem; }
label { font-weight: 600; }
input[type="url"] { padding: 0.5rem; border: 1px solid #64748b; border-radius: 6px; font: inherit; }
.case { display: flex; gap: 0.5rem; align-items: flex-start; }
.case label { font-weight: 400; }
button { justify-self: start; padding: 0.5rem 1rem; background: #1d4ed8; color: #fff; border: none; border-radius: 6px; font: inherit; cursor: pointer; }
button:focus-visible, input:focus-visible { outline: 3px solid #f59e0b; outline-offset: 2px; }
ol { padding-left: 1.5rem; }
li { margin-bottom: 0.5rem; }
code { background: #e2e8f0; padding: 0.1rem 0.3rem; border-radius: 4px; word-break: break-all; }
.statut { font-weight: 700; padding: 0.05rem 0.4rem; border-radius: 4px; }
.s2 { background: #dcfce7; color: #14532d; }
.s3 { background: #fef3c7; color: #78350f; }
.s4, .s0 { background: #fee2e2; color: #7f1d1d; }`,
  '/script.ts': `// Simulateur SIMPLIFIÉ d'un Apache avec un .htaccess.
// Chaque règle imite un couple RewriteCond (si) / RewriteRule (alors).
// Les paramètres d'URL (?…) sont ignorés.

interface Requete {
  https: boolean;                    // %{HTTPS} : ce que voit le serveur
  protoTransmis?: 'http' | 'https';  // en-tête X-Forwarded-Proto ajouté par un proxy
  hote: string;                      // %{HTTP_HOST}
  chemin: string;                    // %{REQUEST_URI}
}

type Action =
  | { type: 'rediriger'; code: 301 | 302; vers: string }
  | { type: 'reecrire'; fichier: string };

interface Regle {
  nom: string;
  si: (r: Requete) => boolean;
  alors: (r: Requete) => Action;
}

interface Reponse {
  statut: number;
  detail: string;
  redirection?: string;
}

// Le contenu du dossier envoyé sur le serveur
const fichiers = new Set([
  '/index.html',
  '/404.html',
  '/blog/index.html',
  '/blog/premier-article/index.html',
  '/_astro/app.3f9c2e1.js',
]);

const existe = (chemin: string): boolean => fichiers.has(chemin);
const estDossier = (chemin: string): boolean => {
  const prefixe = chemin.endsWith('/') ? chemin : chemin + '/';
  return [...fichiers].some((f) => f.startsWith(prefixe));
};

// ✏️ Le .htaccess : modifiez, réordonnez, commentez ces règles.
// La première règle dont la condition est vraie s'applique ([L]).
const regles: Regle[] = [
  {
    nom: 'Forcer HTTPS',
    // RewriteCond %{HTTPS} off
    // RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
    si: (r) => !r.https,
    alors: (r) => ({ type: 'rediriger', code: 301, vers: 'https://' + r.hote + r.chemin }),
  },
  {
    nom: 'Retirer www',
    // RewriteCond %{HTTP_HOST} ^www\\.(.+)$ [NC]
    // RewriteRule ^ https://%1%{REQUEST_URI} [L,R=301]
    si: (r) => r.hote.startsWith('www.'),
    alors: (r) => ({ type: 'rediriger', code: 301, vers: 'https://' + r.hote.slice(4) + r.chemin }),
  },
  // Application monopage (React Router…) : tout chemin inconnu sert index.html.
  // {
  //   nom: 'Repli vers index.html',
  //   // RewriteCond %{REQUEST_FILENAME} !-f
  //   // RewriteCond %{REQUEST_FILENAME} !-d
  //   // RewriteRule ^ index.html [L]
  //   si: (r) => !existe(r.chemin) && !estDossier(r.chemin),
  //   alors: () => ({ type: 'reecrire', fichier: '/index.html' }),
  // },
];

// Ce que fait Apache quand aucune règle ne s'applique
function servirFichier(r: Requete, chemin: string, origine: string): Reponse {
  if (chemin.endsWith('/')) {
    if (existe(chemin + 'index.html')) return { statut: 200, detail: 'sert ' + chemin + 'index.html' + origine };
    if (estDossier(chemin)) return { statut: 403, detail: 'dossier sans index.html, listage interdit (Options -Indexes)' };
  } else if (existe(chemin)) {
    return { statut: 200, detail: 'sert ' + chemin + origine };
  } else if (estDossier(chemin)) {
    const schema = r.https || r.protoTransmis === 'https' ? 'https://' : 'http://';
    return { statut: 301, detail: 'DirectorySlash : un dossier, il manque la barre oblique finale', redirection: schema + r.hote + chemin + '/' };
  }
  return { statut: 404, detail: 'introuvable, sert /404.html (ErrorDocument 404)' };
}

function servir(r: Requete): Reponse {
  for (const regle of regles) {
    if (!regle.si(r)) continue;
    const action = regle.alors(r);
    if (action.type === 'rediriger') {
      return { statut: action.code, detail: 'règle « ' + regle.nom + ' »', redirection: action.vers };
    }
    // Réécriture interne : le navigateur ne voit pas le changement
    return servirFichier(r, action.fichier, ' (réécriture interne par « ' + regle.nom + ' »)');
  }
  return servirFichier(r, r.chemin, '');
}

interface Etape extends Reponse {
  url: string;
}

function suivre(urlDepart: string, derriereProxy: boolean): Etape[] {
  const etapes: Etape[] = [];
  let url = urlDepart;
  for (let saut = 0; saut < 10; saut++) {
    const u = new URL(url);
    const enHttps = u.protocol === 'https:';
    const requete: Requete = {
      https: derriereProxy ? false : enHttps,
      protoTransmis: derriereProxy ? (enHttps ? 'https' : 'http') : undefined,
      hote: u.host,
      chemin: u.pathname,
    };
    const reponse = servir(requete);
    etapes.push({ url, ...reponse });
    if (!reponse.redirection) return etapes;
    url = reponse.redirection;
  }
  etapes.push({ url, statut: 0, detail: 'ERR_TOO_MANY_REDIRECTS : le navigateur abandonne' });
  return etapes;
}

// --- Affichage ---
const formulaire = document.querySelector<HTMLFormElement>('#formulaire')!;
const champUrl = document.querySelector<HTMLInputElement>('#url')!;
const caseProxy = document.querySelector<HTMLInputElement>('#proxy')!;
const liste = document.querySelector<HTMLOListElement>('#etapes')!;
const listeFichiers = document.querySelector<HTMLUListElement>('#fichiers')!;

for (const f of fichiers) {
  const li = document.createElement('li');
  const code = document.createElement('code');
  code.textContent = f;
  li.append(code);
  listeFichiers.append(li);
}

function afficher(): void {
  liste.replaceChildren();
  const etapes = suivre(champUrl.value, caseProxy.checked);
  for (const e of etapes) {
    const li = document.createElement('li');
    const code = document.createElement('code');
    code.textContent = e.url;
    const statut = document.createElement('span');
    statut.className = 'statut s' + String(e.statut).charAt(0);
    statut.textContent = e.statut === 0 ? 'abandon' : String(e.statut);
    li.append(code, ' → ', statut, ' ' + e.detail);
    if (e.redirection) li.append(', vers ' + e.redirection);
    liste.append(li);
  }
  const redirections = etapes.filter((e) => e.redirection).length;
  console.log(champUrl.value + ' : ' + redirections + ' redirection(s), statut final ' + etapes[etapes.length - 1].statut);
}

formulaire.addEventListener('submit', (evenement) => {
  evenement.preventDefault();
  afficher();
});

afficher();`,
};
