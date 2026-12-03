// src/config.ts : les adresses des trois serveurs et l'enregistrement du client « piscine ».
// En production, ces valeurs viennent de variables d'environnement et le secret n'est pas commité.
export const ADRESSES = {
  fournisseur: process.env.FOURNISSEUR_URL ?? 'http://localhost:4000', // le fournisseur d'identité
  piscine: process.env.PISCINE_URL ?? 'http://localhost:3000',         // l'application cliente
  api: process.env.API_URL ?? 'http://localhost:3500',                 // l'API des créneaux
};

export const CLIENT_PISCINE = {
  id: 'piscine',
  secret: process.env.PISCINE_SECRET ?? 'secret-de-developpement-piscine',
};

// Les droits que l'API des créneaux sait vérifier
export const PORTEES_API = ['creneaux:lecture', 'creneaux:reservation'] as const;
