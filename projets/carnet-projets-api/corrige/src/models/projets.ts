// src/models/projets.ts : MODÈLE, mêmes fonctions qu'avant, mais les données sont dans SQLite
import { db } from '../db.ts';

export interface Commentaire {
  id: number;
  projetId: number;
  auteur: string;
  texte: string;
}

export interface Projet {
  id: number;
  titre: string;
  annee: number;
}

// Ce que l'API renvoie pour un projet : une composition de plusieurs tables
export interface ProjetDetail extends Projet {
  tags: string[];
  commentaires: Commentaire[];
}

export function listerProjets(): Projet[] {
  return db
    .prepare<[], Projet>('SELECT id, titre, annee FROM projets ORDER BY annee DESC, titre')
    .all();
}

export function trouverProjet(id: number): Projet | undefined {
  return db
    .prepare<[number], Projet>('SELECT id, titre, annee FROM projets WHERE id = ?')
    .get(id);
}

export function listerCommentaires(projetId: number): Commentaire[] {
  return db
    .prepare<[number], Commentaire>(
      'SELECT id, projet_id AS projetId, auteur, texte FROM commentaires WHERE projet_id = ? ORDER BY id',
    )
    .all(projetId);
}

export function ajouterCommentaire(projetId: number, auteur: string, texte: string): Commentaire {
  const resultat = db
    .prepare('INSERT INTO commentaires (projet_id, auteur, texte) VALUES (?, ?, ?)')
    .run(projetId, auteur, texte);
  return { id: Number(resultat.lastInsertRowid), projetId, auteur, texte };
}

// Relation n-n : les tags d'un projet, à travers la table d'association
export function tagsDuProjet(projetId: number): string[] {
  return db
    .prepare<[number], { nom: string }>(
      `SELECT t.nom
       FROM tags t
       JOIN projets_tags pt ON pt.tag_id = t.id
       WHERE pt.projet_id = ?
       ORDER BY t.nom`,
    )
    .all(projetId)
    .map((ligne) => ligne.nom);
}

// Exercice « Ajouter des projets par l'API », version SQLite : la base attribue l'identifiant
export function ajouterProjet(titre: string, annee: number): Projet {
  const resultat = db
    .prepare('INSERT INTO projets (titre, annee) VALUES (?, ?)')
    .run(titre, annee);
  return { id: Number(resultat.lastInsertRowid), titre, annee };
}
