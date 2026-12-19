// Code des exemples interactifs de la page `05-autonomie-professionnelle/03-cybersecurite/05-docker.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.
// Les quiz du premier Dockerfile (cache des couches, port hôte:conteneur) et la chasse aux
// erreurs sont passés au S4 : src/code/04-specialisation/03-deploiement/03-conteneurs-introduction.ts.

/** Quiz `compose-localhost` : l'API joint-elle la base ? (ancien rang 2 de cette page) */
export const quizCompose = `# compose.yaml
services:
  api:
    build: .
    ports:
      - "8080:3000"
    environment:
      DATABASE_URL: postgres://app:secret@localhost:5432/app
    depends_on:
      db:
        condition: service_healthy
  db:
    image: postgres:18-alpine
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: secret
      POSTGRES_DB: app
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app -d app"]`;

/** Quiz `sessions-en-memoire` : trois instances d'une API qui garde ses sessions en mémoire. */
export const quizSansEtat = `// server.ts : sessions express-session, stockage par défaut (MemoryStore)
app.use(session({ secret: process.env.SESSION_SECRET!, resave: false, saveUninitialized: false }));

// Déploiement : 3 instances identiques de cette image,
// derrière un répartiteur de charge qui envoie chaque requête à l'une d'elles.
// Léa se connecte, puis ouvre « Mes réservations ».`;
