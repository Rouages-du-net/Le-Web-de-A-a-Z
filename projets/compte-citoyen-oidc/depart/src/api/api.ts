// src/api/api.ts : l'API des créneaux (état de départ : aucune protection).
// Séance 3 : vérifier le jeton d'accès et sa portée avant chaque route.
import express from 'express';

interface Creneau {
  id: number;
  debut: string;
  bassin: string;
  places: number;
  inscrits: string[]; // identifiants « sub » des usagers
}

export function creerApi() {
  const creneaux: Creneau[] = [
    { id: 1, debut: 'lundi 12 h', bassin: 'Bassin sportif', places: 2, inscrits: [] },
    { id: 2, debut: 'mercredi 18 h', bassin: 'Bassin ludique', places: 1, inscrits: [] },
  ];

  const app = express();

  app.get('/creneaux', (_req, res) => {
    res.json(creneaux.map((c) => ({
      id: c.id,
      debut: c.debut,
      bassin: c.bassin,
      placesRestantes: c.places - c.inscrits.length,
      reserveParMoi: false,
    })));
  });

  return app;
}
