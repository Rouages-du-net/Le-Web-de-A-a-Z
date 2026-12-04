// Code des exemples interactifs de la page `05-autonomie-professionnelle/05-ateliers/24-atelier-deploiement-cloud.mdx`.

export const quizMigration = `# Première mise en ligne : la base PostgreSQL est neuve et vide.
$ docker compose up -d base
$ docker compose up -d api        # on a oublié : docker compose run --rm migrations

$ curl -s localhost:8080/sante/pret
$ curl -s localhost:8080/v1/outils`;

export const quizEcoute = `// src/main.ts : « par sécurité », on n'écoute que sur la machine elle-même
await app.listen(config.PORT, '127.0.0.1');

// Dans le conteneur :      wget -qO- localhost:8080/sante   →  {"statut":"ok"}
// Depuis l'hôte :          docker run -p 8080:8080 …
//                          curl localhost:8080/sante         →  ?`;

// Playground : valider la configuration au démarrage, et nommer les variables sans montrer leur valeur
export const playgroundConfig: Record<string, string> = {
  '/index.html': `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <title>Configuration au démarrage</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <main>
    <h1>Démarrer, ou refuser de démarrer</h1>
    <p>Trois environnements possibles pour la même image. La fonction <code>lireConfig</code>
      de l'atelier décide si l'API peut démarrer. Ajoutez vos propres cas dans <code>script.ts</code>.</p>
    <button type="button" id="essayer">Essayer les trois environnements</button>
    <div id="sortie" aria-live="polite"></div>
  </main>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body { font-family: system-ui, sans-serif; margin: 1rem; color: #1a1a1a; background: #fff; }
button { font: inherit; padding: 0.4rem 0.9rem; border: 2px solid #1d4ed8; background: #1d4ed8; color: #fff; border-radius: 6px; cursor: pointer; }
button:focus-visible { outline: 3px solid #92400e; outline-offset: 2px; }
h2 { font-size: 1.05rem; margin-top: 1.25rem; }
pre { background: #f3f4f6; padding: 0.75rem; white-space: pre-wrap; }`,
  '/script.ts': `type Env = Record<string, string | undefined>;

interface Config {
  PORT: number;
  DATABASE_URL: string;
  JWT_SECRET: string;
  NODE_ENV: 'development' | 'production' | 'test';
}

// La même logique que src/config.ts, sans le cache, pour pouvoir l'essayer plusieurs fois
function lireConfig(env: Env): Config {
  const erreurs: string[] = [];
  if (!/^postgres(ql)?:\\/\\//.test(env.DATABASE_URL ?? '')) erreurs.push('DATABASE_URL doit être une adresse postgresql://');
  if (!env.JWT_SECRET || env.JWT_SECRET.length < 32) erreurs.push('JWT_SECRET doit faire au moins 32 caractères');
  const port = Number(env.PORT ?? 3000);
  if (!Number.isInteger(port) || port <= 0) erreurs.push('PORT doit être un entier positif');
  if (erreurs.length) throw new Error(\`Configuration invalide :\\n- \${erreurs.join('\\n- ')}\`);
  return {
    PORT: port,
    DATABASE_URL: env.DATABASE_URL!,
    JWT_SECRET: env.JWT_SECRET!,
    NODE_ENV: env.NODE_ENV === 'production' || env.NODE_ENV === 'test' ? env.NODE_ENV : 'development',
  };
}

const environnements: [string, Env][] = [
  ['Développement (.env complet)', {
    DATABASE_URL: 'postgresql://outiltheque:outiltheque@localhost:5432/outiltheque',
    JWT_SECRET: 'remplacez-moi-par-32-caracteres-aleatoires-au-moins',
  }],
  ['Production, secret oublié, PORT fourni par la plateforme', {
    NODE_ENV: 'production', PORT: '8080',
    DATABASE_URL: 'postgresql://api:mot-de-passe-de-prod@10.0.0.5:5432/outiltheque',
  }],
  ['Copié-collé du S4 (SQLite) et port mal saisi', {
    DATABASE_URL: 'file:./dev.db', JWT_SECRET: 'court', PORT: '80 80',
  }],
];

document.querySelector('#essayer')!.addEventListener('click', () => {
  const sortie = document.querySelector('#sortie')!;
  sortie.replaceChildren();
  for (const [nom, env] of environnements) {
    const titre = document.createElement('h2');
    titre.textContent = nom;
    const pre = document.createElement('pre');
    try {
      const config = lireConfig(env);
      pre.textContent = \`Démarre : port \${config.PORT}, mode \${config.NODE_ENV}\`;
    } catch (erreur) {
      pre.textContent = (erreur as Error).message; // aucune valeur secrète dans le message
    }
    sortie.append(titre, pre);
    console.log(nom, '→', pre.textContent);
  }
});`,
};
