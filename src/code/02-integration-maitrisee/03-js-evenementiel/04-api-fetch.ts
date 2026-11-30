// Code des exemples interactifs de la page `02-integration-maitrisee/03-js-evenementiel/04-api-fetch.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** fetch + 3 états (loading / success / error) */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Utilisateurs</h1>
  <div id="liste"></div>
  <script src="script.ts"></script>
</body>
</html>`,
    '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 40rem;
  margin: 0 auto;
  padding: 1.5rem;
  background: #f8fafc;
}
.chargement { color: #6b7280; font-style: italic; }
.erreur { color: #dc2626; background: #fef2f2; padding: 1rem; border-radius: 8px; }
.utilisateur {
  background: white;
  padding: 1rem;
  margin-bottom: 0.5rem;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}
.utilisateur strong { color: #1e40af; }`,
    '/script.ts': `// TYPE — on ne décrit que les champs qu'on utilise
interface Utilisateur {
  name: string;
  email: string;
  company: { name: string };
}

const conteneur = document.querySelector<HTMLDivElement>('#liste')!;

async function chargerUtilisateurs(): Promise<void> {
  // État 1 : CHARGEMENT
  conteneur.innerHTML = '<p class="chargement">Chargement...</p>';

  try {
    const reponse = await fetch(
      'https://jsonplaceholder.typicode.com/users'
    );

    // Vérifier que la réponse est OK
    if (!reponse.ok) {
      throw new Error(\`Erreur HTTP \${reponse.status}\`);
    }

    // json() renvoie any : on annonce la forme attendue
    const utilisateurs: Utilisateur[] = await reponse.json();

    // État 2 : SUCCÈS
    conteneur.innerHTML = '';
    utilisateurs.forEach((utilisateur) => {
      const div = document.createElement('div');
      div.classList.add('utilisateur');
      div.innerHTML = \`
        <strong>\${utilisateur.name}</strong>
        <br><small>\${utilisateur.email} · \${utilisateur.company.name}</small>
      \`;
      conteneur.append(div);
    });

  } catch (erreur) {
    // État 3 : ERREUR — erreur est de type unknown : on vérifie
    const message = erreur instanceof Error ? erreur.message : String(erreur);
    conteneur.innerHTML = \`
      <p class="erreur">
        Impossible de charger les données : \${message}
      </p>
    \`;
  }
}

chargerUtilisateurs();`
};

/** Fetch + recherche en temps réel */
export const playground2: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Annuaire</h1>
  <label for="recherche">Rechercher un utilisateur</label>
  <input type="search" id="recherche" placeholder="Nom ou e-mail">
  <div id="liste"></div>
  <script src="script.ts"></script>
</body>
</html>`,
    '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 40rem;
  margin: 0 auto;
  padding: 1.5rem;
  background: #f8fafc;
}
label { display: block; margin-bottom: 0.3rem; }
input {
  width: 100%;
  padding: 0.75rem;
  border: 2px solid #cbd5e1;
  border-radius: 8px;
  font-size: 1rem;
  margin-bottom: 1rem;
  box-sizing: border-box;
}
input:focus {
  border-color: #3b82f6;
  outline: none;
}
.utilisateur {
  background: white;
  padding: 0.75rem 1rem;
  margin-bottom: 0.5rem;
  border-radius: 6px;
  border: 1px solid #e2e8f0;
}
.utilisateur strong { color: #1e40af; }
.utilisateur small { color: #6b7280; }
.chargement { color: #6b7280; font-style: italic; }
.erreur { color: #dc2626; }
.vide { color: #9ca3af; }`,
    '/script.ts': `// TYPE
interface Utilisateur {
  name: string;
  email: string;
  company: { name: string };
}

// ÉTAT
let utilisateurs: Utilisateur[] = [];

// SÉLECTION
const liste = document.querySelector<HTMLDivElement>('#liste')!;
const recherche = document.querySelector<HTMLInputElement>('#recherche')!;

// RENDU
function render(filtre = ''): void {
  const filtres = filtre
    ? utilisateurs.filter((u) =>
        u.name.toLowerCase().includes(filtre.toLowerCase()) ||
        u.email.toLowerCase().includes(filtre.toLowerCase())
      )
    : utilisateurs;

  if (filtres.length === 0 && filtre) {
    liste.innerHTML = '<p class="vide">Aucun résultat</p>';
    return;
  }

  liste.innerHTML = '';
  filtres.forEach((u) => {
    const div = document.createElement('div');
    div.classList.add('utilisateur');
    div.innerHTML = \`<strong>\${u.name}</strong><br><small>\${u.email} · \${u.company.name}</small>\`;
    liste.append(div);
  });
}

// ÉVÉNEMENT — recherche en temps réel
// (e.target n'est qu'un EventTarget pour TS : on lit la constante typée)
recherche.addEventListener('input', () => {
  render(recherche.value);
});

// FETCH — chargement initial
async function charger(): Promise<void> {
  liste.innerHTML = '<p class="chargement">Chargement...</p>';

  try {
    const r = await fetch('https://jsonplaceholder.typicode.com/users');
    if (!r.ok) throw new Error(\`HTTP \${r.status}\`);
    utilisateurs = await r.json();
    render();
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    liste.innerHTML = \`<p class="erreur">Erreur : \${message}</p>\`;
  }
}

charger();`
};

/** Qu'affiche la console ? */
export const quiz1 = `fetch('https://api.example.com/produits')
  .then(reponse => reponse.json())
  .then(donnees => console.log(donnees.length))
  .catch(erreur => console.log('Erreur !'));

// Le serveur répond avec un code HTTP 404 et une page d'erreur en HTML.`;
