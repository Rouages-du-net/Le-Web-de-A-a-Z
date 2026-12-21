// Les étapes du parcours. Valmont est une ville imaginaire : remplacez ces textes par ceux de votre client.
export interface Etape {
  id: string;
  titre: string;
  lieu: string;
  texte: string;
  /** Révélé à la demande (séance 2 : en secouant le téléphone, ou par un bouton). */
  indice: string;
}

export const ETAPES: readonly Etape[] = [
  {
    id: 'porte',
    titre: 'La porte de l’Horloge',
    lieu: 'Place du Marché',
    texte: 'Seule porte conservée des remparts du XIVe siècle. Son horloge ne compte qu’une aiguille : on ne lisait que l’heure.',
    indice: 'Comptez les écus sculptés au-dessus de l’arche.',
  },
  {
    id: 'halle',
    titre: 'La halle aux grains',
    lieu: 'Rue des Tanneurs',
    texte: 'Charpente de chêne de 1642, posée sur trente-deux piliers de pierre. Le marché du samedi s’y tient toujours.',
    indice: 'Une mesure à grains en pierre est restée contre le troisième pilier.',
  },
  {
    id: 'lavoir',
    titre: 'Le lavoir de la Lys',
    lieu: 'Quai Saint-Jean',
    texte: 'Les lavandières y venaient jusqu’en 1960. Le niveau de la rivière se lit sur l’échelle peinte du mur.',
    indice: 'Cherchez la date de la grande crue, gravée sur l’échelle.',
  },
  {
    id: 'maison',
    titre: 'La maison à pans de bois',
    lieu: 'Rue Haute',
    texte: 'Chaque étage avance sur la rue : on payait l’impôt sur la surface au sol, pas sur celle des étages.',
    indice: 'Le poteau d’angle porte un saint sculpté : lequel ?',
  },
  {
    id: 'cloitre',
    titre: 'Le cloître des Carmes',
    lieu: 'Impasse des Carmes',
    texte: 'Le jardin du cloître a été replanté d’après un plan de 1710 retrouvé aux archives.',
    indice: 'Combien de plantes aromatiques le panneau du jardin nomme-t-il ?',
  },
];
