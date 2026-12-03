// src/views/pages.ts : VUE, du HTML fabriqué à partir des données
import type { Projet, ProjetDetail } from '../models/projets.ts';

// Neutralise les caractères spéciaux du HTML : un titre « <script> » s'affiche comme du texte
function echapper(texte: string): string {
  return texte
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function pageProjets(projets: Projet[]): string {
  const items = projets
    .map((p) => `<li><a href="/projets/${p.id}">${echapper(p.titre)}</a> (${p.annee})</li>`)
    .join('\n');
  return `<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"><title>Projets</title></head>
<body>
  <h1>Projets</h1>
  <ul>
${items}
  </ul>
</body>
</html>`;
}

export function pageProjet(projet: ProjetDetail): string {
  const tags = projet.tags.map((t) => `<li>${echapper(t)}</li>`).join('\n');
  const commentaires = projet.commentaires
    .map((c) => `<li><strong>${echapper(c.auteur)}</strong> : ${echapper(c.texte)}</li>`)
    .join('\n');
  return `<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"><title>${echapper(projet.titre)}</title></head>
<body>
  <p><a href="/projets">Tous les projets</a></p>
  <h1>${echapper(projet.titre)} (${projet.annee})</h1>
  <h2>Tags</h2>
  <ul>
${tags}
  </ul>
  <h2>Commentaires</h2>
  <ul>
${commentaires}
  </ul>
</body>
</html>`;
}
