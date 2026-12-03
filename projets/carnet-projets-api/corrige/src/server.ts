// src/server.ts : démarre le serveur et associe chaque route à une fonction du contrôleur
import express from 'express';
import * as projets from './controllers/projets.ts';

const app = express();

// Journal : une ligne par requête, dans le terminal du serveur (en premier, pour tout voir)
app.use((req, res, next) => {
  console.log(new Date().toLocaleTimeString('fr-FR'), req.method, req.url);
  next();
});
app.use(express.json());

app.get('/api/projets', projets.liste);
app.get('/api/projets/:id', projets.detail);
app.post('/api/projets/:id/commentaires', projets.commenter);
app.post('/api/projets', projets.creer);
app.get('/projets', projets.pageListe); // les mêmes données, en page HTML
app.get('/projets/:id', projets.pageDetail);

app.listen(3000, () => console.log('Serveur sur http://localhost:3000'));
