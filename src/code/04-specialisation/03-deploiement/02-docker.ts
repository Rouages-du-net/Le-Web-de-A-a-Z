// Code des exemples interactifs de la page `04-specialisation/03-deploiement/02-docker.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Pourquoi cette séparation en 2 COPY ? */
export const quiz1 = `# Dockerfile
COPY package*.json ./
RUN npm ci
COPY . .

# Pourquoi copier package.json AVANT le reste du code ?`;
