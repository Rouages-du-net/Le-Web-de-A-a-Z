// Code des exemples interactifs de la page `01-fondations/05-heberger-son-site/01-terminal-et-systeme.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Où êtes-vous ? */
export const quizChemins = `# Le terminal est dans /home/lea/sites/festival
$ cd ../portfolio/images
$ cd ..
$ pwd`;

/** Que peut faire Tom ? */
export const quizDroits = `$ ls -l
-rw-r--r-- 1 lea etudiants 2048 nov.  4 10:12 index.html
-rwx------ 1 lea etudiants  512 nov.  4 10:15 sauvegarde.sh
drwxr-x--- 2 lea etudiants 4096 nov.  4 10:20 notes

# Tom n'est pas lea, mais il fait partie du groupe etudiants.`;

/** Un terminal simulé : naviguer dans une arborescence */
export const playgroundTerminal: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"><link rel="stylesheet" href="styles.css"></head>
<body>
  <h1>Terminal d'entraînement</h1>
  <p>Commandes : <code>pwd</code>, <code>ls</code>, <code>cd</code>, <code>mkdir</code>,
    <code>touch</code>, <code>cat</code>, <code>clear</code>. Aucune ne touche à votre disque.</p>
  <div id="sortie" class="sortie" role="log" aria-live="polite" aria-label="Sortie du terminal"></div>
  <form id="formulaire" class="ligne">
    <label for="commande" id="invite">lea@portable:~$</label>
    <input id="commande" autocomplete="off" spellcheck="false" autocapitalize="off">
    <button type="submit">Exécuter</button>
  </form>
  <script src="script.js"></script>
</body>
</html>`,
  '/styles.css': `body { font-family: system-ui, sans-serif; padding: 1rem; background: #f8fafc; color: #1f2937; }
.sortie {
  background: #111827; color: #e5e7eb; font-family: ui-monospace, monospace;
  padding: 0.75rem; min-height: 8rem; max-height: 16rem; overflow-y: auto;
  white-space: pre-wrap; border-radius: 6px 6px 0 0;
}
.sortie .erreur { color: #fca5a5; }
.ligne { display: flex; gap: 0.5rem; align-items: center; background: #111827; padding: 0.5rem 0.75rem; border-radius: 0 0 6px 6px; }
.ligne label { color: #86efac; font-family: ui-monospace, monospace; white-space: nowrap; }
.ligne input { flex: 1; font: inherit; font-family: ui-monospace, monospace; padding: 0.25rem; }
.ligne button { font: inherit; padding: 0.25rem 0.75rem; }`,
  '/script.js': `// Une arborescence en mémoire : un dossier est un objet, un fichier une chaîne.
const racine = {
  home: {
    lea: {
      sites: {
        festival: { 'index.html': '<h1>Festival</h1>', images: { 'affiche.jpg': '(image)' } },
        portfolio: { 'index.html': '<h1>Léa Martin</h1>', images: {} },
      },
      'notes.txt': 'Penser à sauvegarder le site.',
    },
  },
  etc: { hostname: 'portable' },
};
const accueil = '/home/lea';
let courant = accueil;

// Transforme un chemin (absolu, relatif ou commençant par ~) en liste de noms.
function resoudre(chemin) {
  let depart = chemin.startsWith('/') ? [] : courant.split('/').filter(Boolean);
  if (chemin === '~' || chemin.startsWith('~/')) {
    depart = accueil.split('/').filter(Boolean);
    chemin = chemin.slice(1);
  }
  for (const nom of chemin.split('/')) {
    if (nom === '' || nom === '.') continue;
    if (nom === '..') depart.pop();
    else depart.push(nom);
  }
  return depart;
}

function trouver(noms) {
  let noeud = racine;
  for (const nom of noms) {
    if (typeof noeud !== 'object' || !(nom in noeud)) return undefined;
    noeud = noeud[nom];
  }
  return noeud;
}

const commandes = {
  pwd: () => courant,
  ls: (chemin = '.') => {
    const noeud = trouver(resoudre(chemin));
    if (noeud === undefined) throw new Error('ls: ' + chemin + ' : aucun fichier ou dossier de ce nom');
    if (typeof noeud === 'string') return chemin;
    return Object.keys(noeud).map((n) => (typeof noeud[n] === 'object' ? n + '/' : n)).join('  ');
  },
  cd: (chemin = '~') => {
    const noms = resoudre(chemin);
    const noeud = trouver(noms);
    if (noeud === undefined) throw new Error('cd: ' + chemin + ' : aucun fichier ou dossier de ce nom');
    if (typeof noeud === 'string') throw new Error('cd: ' + chemin + " : n'est pas un dossier");
    courant = '/' + noms.join('/');
    return '';
  },
  mkdir: (chemin) => creer(chemin, {}),
  touch: (chemin) => creer(chemin, ''),
  cat: (chemin) => {
    const noeud = trouver(resoudre(chemin ?? ''));
    if (typeof noeud !== 'string') throw new Error('cat: ' + chemin + " : n'est pas un fichier");
    return noeud;
  },
};

function creer(chemin, contenu) {
  if (!chemin) throw new Error('nom manquant');
  const noms = resoudre(chemin);
  const nom = noms.pop();
  const parent = trouver(noms);
  if (typeof parent !== 'object') throw new Error(chemin + ' : dossier parent introuvable');
  if (!(nom in parent)) parent[nom] = contenu;
  return '';
}

const sortie = document.querySelector('#sortie');
const invite = document.querySelector('#invite');
const champ = document.querySelector('#commande');

function afficher(texte, classe) {
  const ligne = document.createElement('div');
  ligne.textContent = texte;
  if (classe) ligne.className = classe;
  sortie.append(ligne);
  sortie.scrollTop = sortie.scrollHeight;
}

function majInvite() {
  const court = courant.startsWith(accueil) ? '~' + courant.slice(accueil.length) : courant;
  invite.textContent = 'lea@portable:' + court + '$';
}

document.querySelector('#formulaire').addEventListener('submit', (evenement) => {
  evenement.preventDefault();
  const saisie = champ.value.trim();
  champ.value = '';
  if (!saisie) return;
  afficher(invite.textContent + ' ' + saisie);
  const [nom, ...args] = saisie.split(/\\s+/);
  if (nom === 'clear') { sortie.textContent = ''; return; }
  try {
    if (!(nom in commandes)) throw new Error(nom + ' : commande introuvable');
    const resultat = commandes[nom](...args);
    if (resultat) afficher(resultat);
  } catch (erreur) {
    afficher(erreur.message, 'erreur');
  }
  majInvite();
});

majInvite();
afficher('Essayez : pwd, puis ls, puis cd sites/festival, puis ls images');`,
};
