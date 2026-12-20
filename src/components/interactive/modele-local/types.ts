// Types partagés par le composant <ModeleLocal>, son moteur (chargé à la demande) et les réponses
// enregistrées (src/code/modele-local/reponses-enregistrees.ts, générées par le vrai modèle).

export interface TokenAffiche {
  id: number;
  /** Texte du token ; un morceau de caractère UTF-8 est noté en octets (« <0xC3> ») */
  piece: string;
}

export interface Candidat {
  token: string;
  /** Probabilité entre 0 et 1 */
  p: number;
}

export interface Generation {
  texte: string;
  /** Tokens générés */
  tokens: number;
  /** Vitesse de génération mesurée par le moteur (tokens par seconde) */
  tokParSeconde: number | null;
  /** fin : le modèle a terminé ; longueur : limite de tokens atteinte ; interrompu : bouton Arrêter */
  arret: 'fin' | 'longueur' | 'interrompu';
}

export interface ReglagesGeneration {
  temperature: number;
  maxTokens: number;
  graine: number;
}

/** Réponses produites par le vrai modèle pendant le développement, pour le mode dégradé. */
export interface ReponsesEnregistrees {
  /** Date de l'enregistrement (AAAA-MM-JJ) */
  date: string;
  modele: { nom: string; fichier: string; sha256: string };
  /** Navigateur, nombre de fils d'exécution et vitesse mesurée pendant l'enregistrement */
  conditions: string;
  generer: Record<string, ReglagesGeneration & Generation>;
  tokens: Record<string, TokenAffiche[]>;
  suivant: Record<string, Candidat[]>;
  comparer: Record<
    string,
    { maxTokens: number; graine: number; basse: { temperature: number; textes: string[] }; haute: { temperature: number; textes: string[] } }
  >;
}
