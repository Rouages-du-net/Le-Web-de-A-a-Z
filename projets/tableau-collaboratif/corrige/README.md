# Tableau des bénévoles — corrigé

État final de l'atelier « Une application collaborative en temps réel » du livre
*Le Web de A à Z* (partie 5, ateliers R5.DWeb-DI.05) : un tableau de tâches partagé par
WebSocket, avec mises à jour optimistes, présence, reconnexion, rattrapage et conflits.

## Lancer

```bash
npm ci
npm run serveur      # terminal 1 : serveur WebSocket sur le port 3001
npm run dev          # terminal 2 : Vite sur http://localhost:5173, qui relaie /ws vers le port 3001
```

Ouvrez deux onglets (ou deux navigateurs) et rejoignez le tableau sous deux prénoms.
`npm run serveur:lent` ajoute 800 ms avant chaque message du serveur : les cartes « en attente »
deviennent visibles.

## Vérifier

```bash
npm run check        # types (tsc)
npm test             # logique du serveur, état du client, intégration avec un vrai serveur
```

## Fichiers

| Fichier | Rôle |
|---|---|
| `src/protocole.ts` | Contrat des messages, partagé par le client et le serveur |
| `src/etat.ts` | État confirmé + propositions en attente ; accusés, refus, rattrapage |
| `src/connexion.ts` | Ouverture, synchronisation, renvoi, reconnexion avec backoff et aléa |
| `src/vue.ts` | Affichage par colonne, sans voler le focus ni la saisie |
| `src/main.ts` | Branchement de l'ensemble |
| `serveur/` | Serveur `ws` : validation, salle (logique pure), battement de cœur, sauvegarde |
| `exemple.json` | Tableau de départ ; `tableau.json` est créé au premier changement |
