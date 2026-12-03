# Tableau des bénévoles — projet de départ

Projet de départ de l'atelier « Une application collaborative en temps réel » du livre
*Le Web de A à Z* (partie 5, ateliers R5.DWeb-DI.05). Le **serveur** est fourni et complet :
l'atelier porte sur le **client**.

## Lancer

```bash
npm ci
npm run serveur      # terminal 1 : serveur WebSocket sur le port 3001
npm run dev          # terminal 2 : Vite sur http://localhost:5173, qui relaie /ws vers le port 3001
```

`npm run serveur:lent` ajoute 800 ms avant chaque message du serveur (séance 2).

## Vérifier

```bash
npm run check        # types (tsc)
npm test             # tests du serveur ; ajoutez les vôtres dans tests/
```

## Ce qui est fourni

| Fichier | Rôle |
|---|---|
| `src/protocole.ts` | Contrat des messages, partagé par le client et le serveur : lisez-le en premier |
| `src/identifiant.ts` | `nouvelId()` : un identifiant unique, même hors contexte sécurisé |
| `serveur/` | Serveur `ws` : validation, salle (logique pure), battement de cœur, sauvegarde |
| `index.html`, `src/styles.css` | La page et ses styles |
| `exemple.json` | Tableau de départ ; `tableau.json` est créé au premier changement (supprimez-le pour repartir de l'exemple) |

## Ce que vous écrivez

| Séance | Fichiers |
|---|---|
| 1 | `src/main.ts` : se connecter, se présenter, afficher l'instantané |
| 2 | `src/etat.ts` et `tests/etat.test.ts` : état confirmé, propositions en attente, accusés et refus |
| 3 | `src/connexion.ts` : présence, reconnexion, rattrapage, renvoi |
| 4 | `src/vue.ts` : conflits, focus et saisie préservés, test à plusieurs |
