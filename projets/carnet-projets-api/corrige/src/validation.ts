// src/validation.ts : vérifier ce qui arrive du client
export type Resultat<T> =
  | { ok: true; valeur: T }
  | { ok: false; erreurs: string[] };

export interface NouveauCommentaire {
  auteur: string;
  texte: string;
}

export function validerCommentaire(corps: unknown): Resultat<NouveauCommentaire> {
  if (typeof corps !== 'object' || corps === null) {
    return { ok: false, erreurs: ['corps JSON attendu'] };
  }
  const erreurs: string[] = [];
  const auteur = 'auteur' in corps && typeof corps.auteur === 'string' ? corps.auteur.trim() : '';
  const texte = 'texte' in corps && typeof corps.texte === 'string' ? corps.texte.trim() : '';
  if (auteur === '') erreurs.push('auteur : obligatoire');
  if (auteur.length > 40) erreurs.push('auteur : 40 caractères au plus');
  if (texte.length < 3) erreurs.push('texte : 3 caractères au moins');
  if (texte.length > 500) erreurs.push('texte : 500 caractères au plus');
  if (erreurs.length > 0) return { ok: false, erreurs };
  return { ok: true, valeur: { auteur, texte } }; // seuls les champs attendus, nettoyés
}

// Exercice « Ajouter des projets par l'API » (chapitre « Un premier serveur »)
export interface NouveauProjet {
  titre: string;
  annee: number;
}

export function validerProjet(corps: unknown): Resultat<NouveauProjet> {
  if (typeof corps !== 'object' || corps === null) {
    return { ok: false, erreurs: ['corps JSON attendu'] };
  }
  const erreurs: string[] = [];
  const titre = 'titre' in corps && typeof corps.titre === 'string' ? corps.titre.trim() : '';
  const annee = 'annee' in corps ? corps.annee : undefined;
  if (titre === '' || titre.length > 80) erreurs.push('titre : de 1 à 80 caractères');
  if (typeof annee !== 'number' || !Number.isInteger(annee) || annee < 2000 || annee > 2100) {
    erreurs.push('annee : entier entre 2000 et 2100');
  }
  if (erreurs.length > 0 || typeof annee !== 'number') return { ok: false, erreurs };
  return { ok: true, valeur: { titre, annee } };
}
