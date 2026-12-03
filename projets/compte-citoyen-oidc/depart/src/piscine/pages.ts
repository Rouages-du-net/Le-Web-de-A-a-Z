// src/piscine/pages.ts : les vues HTML de l'application « Piscine » (données échappées).
export interface Creneau {
  id: number;
  debut: string;
  bassin: string;
  placesRestantes: number;
  reserveParMoi: boolean;
}

const echapper = (texte: string) =>
  texte.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function gabarit(titre: string, contenu: string): string {
  return `<!doctype html>
<html lang="fr">
<head><meta charset="utf-8"><title>${echapper(titre)} · Piscine</title></head>
<body><main>${contenu}</main></body>
</html>`;
}

export function pageAccueil(utilisateur?: { nom: string; email: string }): string {
  if (!utilisateur) {
    return gabarit('Accueil', `<h1>Piscine intercommunale</h1>
<p><a href="/connexion">Se connecter avec mon compte citoyen</a></p>`);
  }
  return gabarit('Accueil', `<h1>Piscine intercommunale</h1>
<p>Bonjour ${echapper(utilisateur.nom)} (${echapper(utilisateur.email)}).</p>
<p><a href="/creneaux">Réserver un créneau</a></p>
<form method="post" action="/deconnexion"><button type="submit">Se déconnecter</button></form>`);
}

export function pageCreneaux(creneaux: Creneau[]): string {
  const lignes = creneaux
    .map((c) => `<li>${echapper(c.debut)}, ${echapper(c.bassin)} : ${c.placesRestantes} place(s)
${c.reserveParMoi ? ' (réservé)' : `<form method="post" action="/creneaux/${c.id}/reservation"><button type="submit">Réserver</button></form>`}</li>`)
    .join('\n');
  return gabarit('Créneaux', `<h1>Créneaux de la semaine</h1>
<ul>${lignes}</ul>
<p><a href="/">Retour à l'accueil</a></p>`);
}

export function pageErreur(message: string): string {
  return gabarit('Erreur', `<h1>Connexion</h1><p role="alert">${echapper(message)}</p><p><a href="/">Accueil</a></p>`);
}
