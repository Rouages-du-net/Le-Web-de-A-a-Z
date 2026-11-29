// Code des exemples interactifs de la page `02-integration-maitrisee/05-outils-workflow/01-git.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quelle commande permet de voir les changements du dernier commit ? */
export const quiz1 = `# Historique Git :
# abc1234 — "initial commit"
# def5678 — "ajout du CSS"
# ghi9012 — "fix: correction du responsive sur mobile"
# jkl3456 — "feat: menu burger avec Escape"

# Vous avez cassé quelque chose dans le dernier commit.`;

/** Que se passe-t-il ? */
export const quiz2 = `# Vous faites git add . puis git commit
# dans un projet contenant :
#
# index.html      (2 Ko)
# src/style.css   (1 Ko)
# src/main.ts     (3 Ko)
# node_modules/   (150 Mo, 30 000 fichiers)
# .env            (contient votre clé API secrète)
#
# Pas de .gitignore.`;

/** Que voit le visiteur ? */
export const quiz3 = `// vite.config.ts : aucun réglage de base
// Le dépôt s'appelle « boutique », publié sur GitHub Pages :
//   https://alice.github.io/boutique/
//
// dist/index.html, produit par npm run build, contient :
//   <script type="module" src="/assets/index-abc123.js"></script>
//   <link rel="stylesheet" href="/assets/index-def456.css">`;

/** Annuler un commit déjà poussé */
export const quiz4 = `$ git log --oneline
a1b2c3d (HEAD -> main, origin/main) feat: menu déroulant au survol
9f8e7d6 fix: contraste du bouton d'envoi
4c5d6e7 feat: page projets

$ git status
On branch main
Your branch is up to date with 'origin/main'.
nothing to commit, working tree clean

# Le dernier commit, déjà poussé, casse le menu au clavier.`;
