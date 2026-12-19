// Code des exemples interactifs de la page `04-specialisation/03-deploiement/03-conteneurs-introduction.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quiz `cache-des-couches` : pourquoi deux COPY ? (venu de 5.3.5, ancien rang 0) */
export const quizCache = `# Dockerfile
COPY package*.json ./
RUN npm ci
COPY . .

# Pourquoi copier package.json AVANT le reste du code ?`;

/** Quiz `port-hote-conteneur` : quelle adresse ouvrir ? (venu de 5.3.5, ancien rang 1) */
export const quizPort = `// src/server.ts, dans l'image (aucune variable PORT n'est passée)
const port = Number(process.env.PORT ?? 3000);
app.listen(port, '0.0.0.0');

// Commande lancée sur votre machine :
// docker run -p 8080:3000 mon-api`;

/** Quiz `conteneur-jetable` : que deviennent les données sans volume ? */
export const quizVolume = `# Une base de développement, lancée SANS volume
docker run -d --name db -e POSTGRES_PASSWORD=dev postgres:18-alpine
docker exec db psql -U postgres -c "CREATE TABLE salles (nom text)"

# Le lendemain, pour repartir d'un conteneur propre :
docker rm -f db
docker run -d --name db -e POSTGRES_PASSWORD=dev postgres:18-alpine
docker exec db psql -U postgres -c "SELECT * FROM salles"`;

/** Dockerfile fautif : 5 défauts. (venu de 5.3.5) */
export const bugHunt1 = `FROM node:latest
WORKDIR /app
COPY . .
RUN npm install
ENV JWT_SECRET=s3cr3t-de-prod
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "dev"]`;
