// Code des exemples interactifs de la page `05-autonomie-professionnelle/03-cybersecurite/04-ci-cd.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Que se passe-t-il ? */
export const quiz1 = `# Situation :
# Le workflow du dépôt (on: push) teste, construit, puis déploie
# Alice pousse directement sur main (pas de PR)
# Ses tests passent en local
# Mais elle a oublié de commiter un fichier (utils.ts)
# Le build échoue sur GitHub Actions`;

/** La CI est rouge : le merge est-il possible ? */
export const quiz2 = `# Le dépôt a un workflow CI (test + build) déclenché sur pull_request.
# Aucune règle de protection n'est configurée sur la branche main.
# Bob ouvre une pull request : la CI échoue (croix rouge).
# Bob clique sur « Merge pull request ».`;

/** Workflow fautif : 4 défauts. */
export const bugHunt1 = `name: CI
on:
  push:
    branches: [master]
  pull_request:

jobs:
  test:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/setup-node@v7
        with:
          node-version: 26
      - run: npm ci
      - run: npm run deploy
        env:
          FTP_PASSWORD: Vichy2026!
      - run: npm test`;
