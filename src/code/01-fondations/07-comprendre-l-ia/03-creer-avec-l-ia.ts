// Code des exemples interactifs de la page `01-fondations/07-comprendre-l-ia/03-creer-avec-l-ia.mdx`.

/** Trois contenus produits avec une IA (fiction), à étiqueter dans le HTML */
export const mentions: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Les Nuits du parvis</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Les Nuits du parvis</h1>

  <!-- 1. Imaginez ici une image photoréaliste de foule, générée par une IA.
          Le dessin gris en tient la place. -->
  <figure>
    <div class="media">
      <svg viewBox="0 0 320 160" role="img" aria-label="Une foule devant une scène éclairée, la nuit">
        <rect width="320" height="160" fill="#334155"/>
        <rect x="90" y="30" width="140" height="60" fill="#fbbf24"/>
        <g fill="#0f172a">
          <circle cx="40" cy="130" r="18"/><circle cx="90" cy="138" r="18"/><circle cx="140" cy="130" r="18"/>
          <circle cx="190" cy="138" r="18"/><circle cx="240" cy="130" r="18"/><circle cx="290" cy="138" r="18"/>
        </g>
      </svg>
      <!-- La mention de l'image vient ici -->
    </div>
    <figcaption>Le concert sur le parvis de la médiathèque.</figcaption>
  </figure>

  <!-- 2. Voix de synthèse, réaliste. Le fichier n'existe pas : lisez la transcription. -->
  <section>
    <h2>L'annonce audio</h2>
    <!-- La mention du son vient ici -->
    <details>
      <summary>Transcription</summary>
      <p>« Bonjour ! Samedi 12 juin, à 19 h, rejoignez-nous sur le parvis… »</p>
    </details>
  </section>

  <!-- 3. Texte rédigé avec une IA, puis relu et corrigé par Lou, de l'association. -->
  <article>
    <h2>Trois groupes, un parvis</h2>
    <p>Samedi 12 juin 2027, trois groupes étudiants jouent devant la médiathèque.
       L'entrée est libre, sans réservation.</p>
    <!-- La mention du texte vient ici -->
  </article>
</body>
</html>`,
  '/styles.css': `body { font-family: system-ui, sans-serif; padding: 1rem; color: #1f2937; background: #fff; }
figure { margin: 0; max-width: 32rem; }
.media { position: relative; }
.media svg { display: block; width: 100%; height: auto; }

/* Une mention lisible posée sur l'image : <p class="mention">…</p> */
.mention {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  margin: 0;
  padding: 0.25rem 0.5rem;
  background: #fff;
  color: #111827;
  border-radius: 4px;
  font-weight: 600;
}

/* Une mention sous un titre ou un texte : <p class="credit">…</p> */
.credit { border-left: 4px solid #1d4ed8; padding-left: 0.5rem; }`,
};

export const quizPhotoProduit = `Une créatrice vend des sacs en ligne.
Une IA produit une image photoréaliste de son sac :
  - cuir plus épais que le vrai,
  - une poche qui n'existe pas.
Elle la publie sur la fiche produit, sans rien préciser.
Elle n'a « pas l'intention de tromper ».`;

export const quizRelecture = `Le site d'une commune publie un résumé du conseil municipal.
  1. Une IA rédige le résumé à partir du compte rendu.
  2. Un agent corrige l'orthographe, sans relire le compte rendu.
  3. La page est mise en ligne, sans mention.`;
