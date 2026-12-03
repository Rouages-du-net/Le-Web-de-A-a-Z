# carnet-api — corrigé

État final des chapitres « Un premier serveur » et « Modéliser et stocker »
(*Le Web de A à Z*, 2.6.1 et 2.6.2) : Express 5 en TypeScript, découpage MVC, validation côté
serveur, base SQLite avec better-sqlite3 (projets, commentaires, tags), plus l'exercice
`POST /api/projets` et une page HTML de détail (`/projets/:id`).

```bash
npm ci            # installe les versions exactes de package-lock.json
npm run db:init   # crée carnet.db à partir de schema.sql (depuis ce dossier)
npm run dev       # http://localhost:3000/api/projets et http://localhost:3000/projets
npm run check     # vérifie les types
npm test          # tests de la validation et de l'API (arrêtez d'abord npm run dev : port 3000)
```

| Méthode et chemin | Réponse |
|---|---|
| `GET /api/projets` | la liste des projets |
| `GET /api/projets/:id` | un projet, ses tags et ses commentaires, ou `404` |
| `POST /api/projets/:id/commentaires` | `201` et le commentaire, `400` et les erreurs, ou `404` |
| `POST /api/projets` | `201` et le projet, ou `400` et les erreurs |
| `GET /projets`, `GET /projets/:id` | les mêmes données en pages HTML |
