// src/controllers/projets.ts : CONTRÔLEUR, relie la requête, le modèle et la vue
import type { Request, Response } from 'express';
import * as modele from '../models/projets.ts';
import { validerCommentaire, validerProjet } from '../validation.ts';
import { pageProjet, pageProjets } from '../views/pages.ts';

export function liste(req: Request, res: Response): void {
  res.json(modele.listerProjets());
}

export function detail(req: Request, res: Response): void {
  const projet = modele.trouverProjet(Number(req.params.id));
  if (!projet) {
    res.status(404).json({ erreur: 'Projet introuvable' });
    return;
  }
  res.json({
    ...projet,
    tags: modele.tagsDuProjet(projet.id),
    commentaires: modele.listerCommentaires(projet.id),
  });
}

export function commenter(req: Request, res: Response): void {
  const projet = modele.trouverProjet(Number(req.params.id));
  if (!projet) {
    res.status(404).json({ erreur: 'Projet introuvable' });
    return;
  }
  const resultat = validerCommentaire(req.body);
  if (!resultat.ok) {
    res.status(400).json({ erreurs: resultat.erreurs });
    return;
  }
  const { auteur, texte } = resultat.valeur;
  res.status(201).json(modele.ajouterCommentaire(projet.id, auteur, texte));
}

// Exercice « Ajouter des projets par l'API »
export function creer(req: Request, res: Response): void {
  const resultat = validerProjet(req.body);
  if (!resultat.ok) {
    res.status(400).json({ erreurs: resultat.erreurs });
    return;
  }
  res.status(201).json(modele.ajouterProjet(resultat.valeur.titre, resultat.valeur.annee));
}

export function pageListe(req: Request, res: Response): void {
  res.send(pageProjets(modele.listerProjets()));
}

// La page de détail vers laquelle pointent les liens de pageProjets : générée à partir de trois tables
export function pageDetail(req: Request, res: Response): void {
  const projet = modele.trouverProjet(Number(req.params.id));
  if (!projet) {
    res.status(404).send('Projet introuvable');
    return;
  }
  res.send(pageProjet({
    ...projet,
    tags: modele.tagsDuProjet(projet.id),
    commentaires: modele.listerCommentaires(projet.id),
  }));
}
