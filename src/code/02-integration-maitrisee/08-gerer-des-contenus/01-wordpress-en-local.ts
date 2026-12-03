// Code des exemples interactifs de la page `02-integration-maitrisee/08-gerer-des-contenus/01-wordpress-en-local.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quiz : ce qu'un Contributeur peut faire d'un article illustré. */
export const quizContributeur = `Compte de Malik : rôle Contributeur

1. Il rédige le compte rendu de la sortie au lac de Paladru.
2. Il veut y insérer trois photos qui sont sur son ordinateur.
3. Il clique sur le bouton principal, en haut à droite de l'éditeur.`;

/** Playground : qui peut faire quoi, selon son rôle. */
export const playgroundRoles: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Rôles de WordPress</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Qui peut faire quoi ?</h1>
  <p class="discret">Les cinq rôles d'un site WordPress simple, et les capacités qu'ils donnent.</p>
  <label for="role">Rôle du compte</label>
  <select id="role"></select>
  <table>
    <caption id="legende"></caption>
    <thead>
      <tr><th scope="col">Tâche</th><th scope="col">Possible ?</th><th scope="col">Capacité vérifiée</th></tr>
    </thead>
    <tbody id="taches"></tbody>
  </table>
  <p id="bilan" role="status"></p>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 44rem;
  margin: 0 auto;
  padding: 1.25rem;
  color: #1f2937;
  background: #ffffff;
}
h1 { font-size: 1.4rem; margin: 0 0 0.5rem; }
.discret { color: #4b5563; }
label { font-weight: 600; margin-right: 0.5rem; }
select { font: inherit; padding: 0.35rem; border: 1px solid #6b7280; border-radius: 6px; }
select:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
table { border-collapse: collapse; width: 100%; margin-top: 1rem; }
caption { text-align: left; color: #4b5563; padding-bottom: 0.25rem; }
th, td { border: 1px solid #d1d5db; padding: 0.35rem 0.5rem; text-align: left; }
th { background: #f3f4f6; }
code { font-size: 0.85rem; }
.oui { color: #166534; font-weight: 600; }
.non { color: #b91c1c; font-weight: 600; }`,
  '/script.ts': `// Chaque rôle est une liste de capacités (« capabilities »). WordPress ne vérifie
// jamais le rôle lui-même : il vérifie la capacité qu'exige chaque action.
type Role = 'abonne' | 'contributeur' | 'auteur' | 'editeur' | 'administrateur';

const NOMS: Record<Role, string> = {
  abonne: 'Abonné',
  contributeur: 'Contributeur',
  auteur: 'Auteur',
  editeur: 'Éditeur',
  administrateur: 'Administrateur',
};

// Extrait des capacités par défaut (liste complète : page « Roles and Capabilities »
// de la documentation de WordPress). Chaque rôle reprend celles du précédent.
const abonne = ['read'];
const contributeur = [...abonne, 'edit_posts', 'delete_posts'];
const auteur = [...contributeur, 'upload_files', 'publish_posts', 'edit_published_posts', 'delete_published_posts'];
const editeur = [...auteur, 'edit_others_posts', 'delete_others_posts', 'edit_pages', 'edit_others_pages',
  'publish_pages', 'moderate_comments', 'manage_categories'];
const administrateur = [...editeur, 'switch_themes', 'edit_theme_options', 'install_plugins',
  'activate_plugins', 'update_core', 'manage_options', 'list_users', 'create_users'];

const CAPACITES: Record<Role, string[]> = { abonne, contributeur, auteur, editeur, administrateur };

interface Tache {
  libelle: string;
  capacite: string;
}

const TACHES: Tache[] = [
  { libelle: 'Lire le site et modifier son profil', capacite: 'read' },
  { libelle: "Rédiger un brouillon d'article", capacite: 'edit_posts' },
  { libelle: 'Publier son propre article', capacite: 'publish_posts' },
  { libelle: 'Téléverser une photo dans la médiathèque', capacite: 'upload_files' },
  { libelle: "Corriger l'article d'un autre membre", capacite: 'edit_others_posts' },
  { libelle: 'Modifier la page « Adhésion »', capacite: 'edit_others_pages' },
  { libelle: 'Approuver un commentaire', capacite: 'moderate_comments' },
  { libelle: 'Créer la catégorie « Raquettes »', capacite: 'manage_categories' },
  { libelle: 'Installer une extension', capacite: 'install_plugins' },
  { libelle: 'Changer de thème', capacite: 'switch_themes' },
  { libelle: 'Créer un compte pour un bénévole', capacite: 'create_users' },
];

function peut(role: Role, tache: Tache): boolean {
  return CAPACITES[role].includes(tache.capacite);
}

// ===== Rendu =====
const choix = document.querySelector<HTMLSelectElement>('#role')!;
const corps = document.querySelector<HTMLTableSectionElement>('#taches')!;
const legende = document.querySelector<HTMLTableCaptionElement>('#legende')!;
const bilan = document.querySelector<HTMLParagraphElement>('#bilan')!;

for (const role of Object.keys(NOMS) as Role[]) {
  choix.append(new Option(NOMS[role], role));
}
choix.value = 'contributeur';

function rendre(): void {
  const role = choix.value as Role;
  legende.textContent = 'Tâches pour un compte ' + NOMS[role];
  corps.replaceChildren(
    ...TACHES.map((tache) => {
      const ligne = document.createElement('tr');
      const ok = peut(role, tache);
      const cellules = [tache.libelle, ok ? 'oui' : 'non', tache.capacite];
      cellules.forEach((texte, i) => {
        const td = document.createElement('td');
        if (i === 2) {
          const c = document.createElement('code');
          c.textContent = texte;
          td.append(c);
        } else {
          td.textContent = texte;
        }
        if (i === 1) td.className = ok ? 'oui' : 'non';
        ligne.append(td);
      });
      return ligne;
    }),
  );
  const nb = TACHES.filter((t) => peut(role, t)).length;
  bilan.textContent = NOMS[role] + ' : ' + nb + ' tâche(s) sur ' + TACHES.length + '.';
}

choix.addEventListener('change', rendre);
rendre();`,
};
