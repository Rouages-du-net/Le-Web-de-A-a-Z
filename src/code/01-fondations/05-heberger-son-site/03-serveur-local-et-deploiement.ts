// Code des exemples interactifs de la page `01-fondations/05-heberger-son-site/03-serveur-local-et-deploiement.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Que voit le visiteur ? */
export const quizJournal = `# /var/log/apache2/error.log
[core:error] (13)Permission denied: [client 127.0.0.1:34852] AH00132:
  file permissions deny server access: /home/lea/sites/festival/programme.html

$ ls -l /home/lea/sites/festival
-rw-r--r-- 1 lea lea 412 nov. 18 09:02 index.html
-rw------- 1 lea lea 655 nov. 18 09:40 programme.html`;

/** Pourquoi rien ne change ? */
export const quizReload = `# Caddy tourne depuis ce matin, lancé par : caddy start
# 14 h 00 : vous ajoutez au Caddyfile un alias /archives/* vers un autre dossier
#           et vous enregistrez le fichier.
# 14 h 01 : vous ouvrez http://localhost:8080/archives/ dans le navigateur.
#           Réponse : 404, la page « archives » est introuvable.`;

/** Quel fichier le serveur envoie-t-il ? */
export const playgroundServeur: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"><link rel="stylesheet" href="styles.css"></head>
<body>
  <h1>Que répond le serveur ?</h1>
  <p>Racine : <code>/home/lea/sites/festival</code> ;
    alias : <code>/archives</code> → <code>/home/lea/sites/archives-2025</code>.</p>
  <form id="formulaire">
    <label for="chemin">Chemin demandé</label>
    <input id="chemin" value="/programme.html" spellcheck="false" autocapitalize="off">
    <button type="submit">Envoyer la requête</button>
  </form>
  <p id="reponse" aria-live="polite"></p>
  <h2>access.log</h2>
  <pre id="acces"></pre>
  <h2>error.log</h2>
  <pre id="erreurs"></pre>
  <script src="script.js"></script>
</body>
</html>`,
  '/styles.css': `body { font-family: system-ui, sans-serif; padding: 1rem; background: #f8fafc; color: #1f2937; }
form { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center; }
input { font: inherit; padding: 0.3rem; min-width: 14rem; }
button { font: inherit; padding: 0.3rem 0.8rem; background: #1d4ed8; color: #fff; border: 0; border-radius: 4px; cursor: pointer; }
h2 { font-size: 1rem; margin: 1rem 0 0.25rem; }
pre { background: #111827; color: #e5e7eb; padding: 0.5rem; min-height: 1.5rem; overflow-x: auto; font-size: 0.8rem; }
#reponse { font-weight: 600; }`,
  '/script.js': `// La configuration du serveur
const racine = '/home/lea/sites/festival';
const alias = { '/archives': '/home/lea/sites/archives-2025' };

// Le disque : chemin → droits (les dossiers finissent par /)
const disque = {
  '/home/lea/sites/festival/': 'rwxr-xr-x',
  '/home/lea/sites/festival/index.html': 'rw-r--r--',
  '/home/lea/sites/festival/programme.html': 'rw-------',
  '/home/lea/sites/festival/images/': 'rwxr-xr-x',
  '/home/lea/sites/festival/images/affiche.jpg': 'rw-r--r--',
  '/home/lea/sites/archives-2025/': 'rwxr-xr-x',
  '/home/lea/sites/archives-2025/index.html': 'rw-r--r--',
};

// Le serveur tourne sous un autre compte : il n'a que les droits des « autres ».
const lisibleParLesAutres = (droits) => droits[6] === 'r';

function traiter(chemin) {
  // 1. Traduire l'URL en chemin sur le disque
  let fichier = racine + chemin;
  for (const [prefixe, dossier] of Object.entries(alias)) {
    if (chemin === prefixe) return { code: 301, detail: 'redirection vers ' + prefixe + '/' };
    if (chemin.startsWith(prefixe + '/')) fichier = dossier + chemin.slice(prefixe.length);
  }
  // 2. Un dossier : rediriger s'il manque la barre finale, sinon chercher index.html
  if (!chemin.endsWith('/') && disque[fichier + '/']) return { code: 301, detail: 'redirection vers ' + chemin + '/' };
  if (fichier.endsWith('/')) fichier += 'index.html';
  // 3. Le fichier existe-t-il ? Le serveur a-t-il le droit de le lire ?
  const droits = disque[fichier];
  // (Apache ne note pas les 404 dans error.log avec son niveau de journalisation par défaut.)
  if (!droits) return { code: 404, detail: fichier };
  if (!lisibleParLesAutres(droits)) {
    return { code: 403, detail: fichier, erreur: 'Permission denied: file permissions deny server access: ' + fichier };
  }
  return { code: 200, detail: fichier };
}

const acces = document.querySelector('#acces');
const erreurs = document.querySelector('#erreurs');
document.querySelector('#formulaire').addEventListener('submit', (evenement) => {
  evenement.preventDefault();
  let chemin = document.querySelector('#chemin').value.trim();
  if (!chemin.startsWith('/')) chemin = '/' + chemin;
  const resultat = traiter(chemin);
  document.querySelector('#reponse').textContent = resultat.code + ' : ' + resultat.detail;
  const heure = new Date().toTimeString().slice(0, 8);
  acces.textContent += '127.0.0.1 - - [' + heure + '] "GET ' + chemin + ' HTTP/1.1" ' + resultat.code + '\\n';
  if (resultat.erreur) erreurs.textContent += '[' + heure + '] [client 127.0.0.1] ' + resultat.erreur + '\\n';
});`,
};
