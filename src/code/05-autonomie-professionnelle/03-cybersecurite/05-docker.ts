// Code des exemples interactifs de la page `05-autonomie-professionnelle/03-cybersecurite/05-docker.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Pourquoi cette séparation en 2 COPY ? */
export const quiz1 = `# Dockerfile
COPY package*.json ./
RUN npm ci
COPY . .

# Pourquoi copier package.json AVANT le reste du code ?`;

/** Quelle adresse ouvrir ? */
export const quiz2 = `// src/server.ts, dans l'image (aucune variable PORT n'est passée)
const port = Number(process.env.PORT ?? 3000);
app.listen(port, '0.0.0.0');

// Commande lancée sur votre machine :
// docker run -p 8080:3000 mon-api`;

/** Dockerfile fautif : 5 défauts. */
export const bugHunt1 = `FROM node:latest
WORKDIR /app
COPY . .
RUN npm install
ENV JWT_SECRET=s3cr3t-de-prod
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "dev"]`;


/** Compose : l'API joint-elle la base ? */
export const quiz3 = `# compose.yaml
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
