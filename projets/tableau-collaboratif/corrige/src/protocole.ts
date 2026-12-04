// src/protocole.ts : le contrat des messages, partagé par le navigateur et le serveur
export type Colonne = 'a-faire' | 'en-cours' | 'fait';

export interface Carte {
  id: string;
  titre: string;
  colonne: Colonne;
  version: number; // augmente de 1 à chaque modification acceptée par le serveur
}

export interface Personne {
  id: string;
  nom: string;
  edite: string | null; // identifiant de la carte en cours de modification
}

/** Ce qui change le tableau : c'est ce que le client propose et ce que le serveur confirme. */
export type Proposition =
  | { type: 'creer'; requete: string; carte: { id: string; titre: string; colonne: Colonne } }
  | { type: 'modifier'; requete: string; id: string; version: number; changements: { titre?: string; colonne?: Colonne } }
  | { type: 'supprimer'; requete: string; id: string; version: number };

/** Client → serveur */
export type MessageClient =
  | { type: 'bonjour'; nom: string; depuis: number | null } // depuis : dernière révision connue
  | { type: 'edition'; id: string | null }
  | Proposition;

/** Un changement accepté, numéroté par le serveur */
export interface Evenement {
  revision: number;
  requete: string; // la requête du client qui l'a provoqué : sert d'accusé de réception
  auteur: string;
  operation:
    | { type: 'creee'; carte: Carte }
    | { type: 'modifiee'; carte: Carte }
    | { type: 'supprimee'; id: string };
}

/** Serveur → client */
export type MessageServeur =
  | { type: 'bienvenue'; vous: string }
  | { type: 'instantane'; revision: number; cartes: Carte[] }
  | { type: 'rattrapage'; evenements: Evenement[] }
  | { type: 'evenement'; evenement: Evenement }
  | { type: 'refus'; requete: string; raison: 'conflit' | 'introuvable' | 'invalide'; carte: Carte | null }
  | { type: 'presence'; personnes: Personne[] };

export const COLONNES: Record<Colonne, string> = {
  'a-faire': 'À faire',
  'en-cours': 'En cours',
  fait: 'Fait',
};
