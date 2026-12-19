// Code des exemples interactifs de la page `05-autonomie-professionnelle/03-cybersecurite/09-medias-lourds-et-saas.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quiz `video-sans-range` : une vidéo servie par une route Express qui lit le fichier. */
export const quizRange = `// routes/videos.ts — la page contient <video controls src="/videos/concert.mp4">
app.get('/videos/:nom', async (req, res) => {
  const chemin = path.join(DOSSIER_VIDEOS, path.basename(req.params.nom));
  const contenu = await readFile(chemin);   // les 180 Mo en mémoire
  res.type('video/mp4').send(contenu);      // 200 OK, tout le fichier
});

// Dans le navigateur, le visiteur clique au milieu de la barre de lecture.`;

/** Quiz `cdn-meme-adresse` : une vidéo remplacée sous la même adresse, derrière un CDN. */
export const quizCdn = `# Lundi : mise en ligne de la bande-annonce
PUT https://medias.festival.example/bande-annonce.mp4
Cache-Control: public, max-age=2592000        # 30 jours

# Mercredi : une faute dans le générique, on remplace le fichier
PUT https://medias.festival.example/bande-annonce.mp4   # même adresse
Cache-Control: public, max-age=2592000

# Jeudi : un visiteur de Lyon ouvre la page (le CDN a une copie à Lyon depuis lundi)`;

/** Playlist maîtresse HLS : une variante par débit. */
export const playlistMaitresse = `#EXTM3U
#EXT-X-STREAM-INF:BANDWIDTH=5300000,RESOLUTION=1920x1080
1080p/index.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=3200000,RESOLUTION=1280x720
720p/index.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=1400000,RESOLUTION=854x480
480p/index.m3u8`;
