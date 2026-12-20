// Programme national « LP-BUT Métiers du multimédia et de l'Internet », 2027 (annexe 19),
// parcours Développement web et dispositifs interactifs (DWeb-DI) : données de référence de
// l'édition courante du livre.
//
// Tout intitulé est recopié du PDF, caractère pour caractère, apostrophes comprises (le PN
// mélange « ' » et « ’ », et écrit « Connaitre », « maitriser », « Evaluer » sans accent) :
// ne pas « corriger » la typographie. `page` est le numéro imprimé en pied de page, qui est
// aussi le numéro de page du PDF.
// Contrôle : node <scratchpad>/lot0/verifier-intitules.mjs (voir docs/pn-2027/README.md).
//
// Module sans dépendance, lisible par Node (scripts/check-ac.mjs) comme par Astro.
// Correspondance avec le PN 2022 : src/data/correspondance-pn.ts.

export type CompetenceId = 'C1' | 'C2' | 'C3' | 'C4';
export type Niveau = 1 | 2 | 3;
export type Semestre = 1 | 2 | 3 | 4 | 5 | 6;

export interface NiveauCompetence {
  niveau: Niveau;
  libelle: string;
}

export interface Competence {
  id: CompetenceId;
  /** nom court du référentiel (« Concevoir ») */
  nom: string;
  /** intitulé complet de la compétence */
  intitule: string;
  /** niveaux ouverts dans le parcours DWeb-DI (le niveau 3 n'existe que pour C1 et C4) */
  niveaux: NiveauCompetence[];
  /** page de la fiche de la compétence */
  page: number;
}

export interface ApprentissageCritique {
  /** « AC14.01 » : niveau (1er chiffre), compétence (2e chiffre), rang */
  code: string;
  intitule: string;
  competence: CompetenceId;
  niveau: Niveau;
  page: number;
}

/**
 * Place d'une ressource dans le livre :
 * - coeur : la ressource a ses chapitres et un plan de séances ;
 * - abord : le livre en couvre une partie (accessibilité), sans plan de séances ;
 * - interface : ressource hors périmètre, mais mobilisée par les SAÉ du livre et liée à ses AC.
 */
export type Perimetre = 'coeur' | 'abord' | 'interface';

export interface Ressource {
  code: string;
  intitule: string;
  semestre: Semestre;
  /** volume horaire défini nationalement */
  heures: number;
  /** dont heures de TP (0 si la fiche n'en mentionne pas) */
  heuresTP: number;
  /** apprentissages critiques ciblés par la fiche */
  acs: string[];
  page: number;
  perimetre: Perimetre;
}

export interface Sae {
  /** identifiant unique (les deux stages ont le même code) */
  id: string;
  /** code tel que le PN l'écrit */
  code: string;
  intitule: string;
  semestre: Semestre;
  competences: CompetenceId[];
  acs: string[];
  /** ressources mobilisées et combinées */
  ressources: string[];
  page: number;
  /** ce que le livre en porte */
  perimetre: Perimetre;
}

export const PN_2027 = {
  /** nom court employé dans le livre */
  nom: 'PN 2027',
  /** intitulé du document (page de titre et en-tête du PDF) */
  titre: 'Licence professionnelle « Bachelor Universitaire de Technologie » Métiers du multimédia et de l’Internet, programme national',
  entete: 'PN LP-BUT MMI 2027',
  annexe: 'annexe 19',
  editeur: 'Ministère de l’Enseignement supérieur, de la Recherche et de l’Espace',
  collection: 'Programmes nationaux 2027',
  pages: 316,
  parcours: 'Développement web et dispositifs interactifs',
  /**
   * Version du texte sur laquelle s'appuie le livre (pages, intitulés d'AC, volumes horaires).
   * Le PDF utilisé est une version de travail reçue en décembre 2026, avant toute publication
   * officielle : il n'est PAS rediffusé (ni dans public/, ni dans le dépôt).
   */
  versionUtilisee: 'version disponible en décembre 2026, avant sa publication officielle',
  /**
   * Publication officielle (Bulletin officiel de l'enseignement supérieur, Légifrance) : aucune
   * trouvée au 20/12/2026 (recherche sur enseignementsup-recherche.gouv.fr et education.gouv.fr).
   * À la publication : renseigner `publication` et `url` (ne jamais inventer de lien), puis comparer
   * le texte publié à la version utilisée (intitulés d'AC : src/data/pn-2027.ts ; volumes : plans de
   * séances des index ; pages citées). Tant que `publication` est vide, <SourcePn2027 /> affiche
   * l'avertissement de version.
   */
  publication: null as string | null,
  url: null as string | null,
} as const;

/** Le livre s'appuie-t-il encore sur une version non publiée du PN 2027 ? */
export const PN_2027_NON_PUBLIE = PN_2027.publication === null;

export const COMPETENCES: Competence[] = [
  {
    id: 'C1',
    nom: 'Concevoir',
    intitule: 'Concevoir des expériences utilisateurs',
    niveaux: [
      { niveau: 1, libelle: "Evaluer et améliorer l'ergonomie de sites web" },
      { niveau: 2, libelle: 'Concevoir et mettre en place des parcours utilisateur' },
      { niveau: 3, libelle: 'Construire, optimiser et déployer des expériences utilisateur' },
    ],
    page: 32,
  },
  {
    id: 'C2',
    nom: 'Communiquer',
    intitule: 'Communiquer en professionnel du multimédia',
    niveaux: [
      { niveau: 1, libelle: 'Communiquer avec des contenus adaptés et structurés' },
      { niveau: 2, libelle: 'Communiquer avec des contenus plurimédia' },
    ],
    page: 33,
  },
  {
    id: 'C3',
    nom: 'Créer',
    intitule: 'Créer des contenus graphiques et audiovisuels pour informer et communiquer',
    niveaux: [
      { niveau: 1, libelle: 'Créer des contenus graphiques et audiovisuels simples' },
      { niveau: 2, libelle: 'Créer des contenus graphiques et audiovisuels pour une communication multimédia' },
    ],
    page: 34,
  },
  {
    id: 'C4',
    nom: 'Développer',
    intitule: 'Développer pour le web et les médias numériques',
    niveaux: [
      { niveau: 1, libelle: 'Développer un site web simple et le mettre en ligne' },
      { niveau: 2, libelle: 'Développer une application web interactive' },
      { niveau: 3, libelle: 'Développer une application riche dans un écosystème adapté' },
    ],
    page: 35,
  },
];

// Tous les AC du parcours DWeb-DI (référentiel de compétences, p. 32 à 35).
export const APPRENTISSAGES_CRITIQUES: ApprentissageCritique[] = [
  // C1 Concevoir (p. 32)
  { code: 'AC11.01', intitule: 'Évaluer l’ergonomie d’un site web à l’aide de référentiels et de critères reconnus', competence: 'C1', niveau: 1, page: 32 },
  { code: 'AC11.02', intitule: 'Identifier les utilisateurs, leurs usages et leurs besoins', competence: 'C1', niveau: 1, page: 32 },
  { code: 'AC11.03', intitule: "Concevoir l'architecture de l'information et la navigation d'un site web", competence: 'C1', niveau: 1, page: 32 },
  { code: 'AC11.04', intitule: 'Analyser et présenter une organisation et son environnement économique et juridique', competence: 'C1', niveau: 1, page: 32 },
  { code: 'AC11.05', intitule: 'Gérer un projet et documenter les travaux des parties prenantes', competence: 'C1', niveau: 1, page: 32 },
  { code: 'AC11.06', intitule: "Découvrir un secteur professionnel et s'y insérer", competence: 'C1', niveau: 1, page: 32 },
  { code: 'AC21.01', intitule: 'Concevoir, réaliser et exploiter des enquêtes utilisateurs', competence: 'C1', niveau: 2, page: 32 },
  { code: 'AC21.02', intitule: 'Présenter, justifier et défendre un cahier des charges UX (personas, parcours types, maquettes...)', competence: 'C1', niveau: 2, page: 32 },
  { code: 'AC21.03', intitule: 'Prototyper et tester des parcours utilisateur', competence: 'C1', niveau: 2, page: 32 },
  { code: 'AC21.04', intitule: 'Gérer un projet et organiser la collaboration entre les parties prenantes', competence: 'C1', niveau: 2, page: 32 },
  { code: 'AC21.05', intitule: 'Connaitre, prendre en compte et respecter les contraintes juridiques et légales', competence: 'C1', niveau: 2, page: 32 },
  { code: 'AC21.06', intitule: 'Comprendre un secteur économique et maitriser les codes des réseaux professionnels', competence: 'C1', niveau: 2, page: 32 },
  { code: 'AC31.01', intitule: 'Produire une recommandation ergonomique pour des applications multimédia', competence: 'C1', niveau: 3, page: 32 },
  { code: 'AC31.02', intitule: 'Construire et optimiser de manière itérative une expérience utilisateur', competence: 'C1', niveau: 3, page: 32 },
  { code: 'AC31.03', intitule: 'Traduire les préconisations UX en contraintes fonctionnelles pour les autres parties prenantes', competence: 'C1', niveau: 3, page: 32 },
  { code: 'AC31.04', intitule: 'Concevoir, présenter et défendre un projet entrepreneurial', competence: 'C1', niveau: 3, page: 32 },
  { code: 'AC31.05', intitule: 'Piloter un produit, un service ou une équipe', competence: 'C1', niveau: 3, page: 32 },
  { code: 'AC31.06', intitule: "Maîtriser la qualité d'un projet web ou multimédia", competence: 'C1', niveau: 3, page: 32 },
  // C2 Communiquer (p. 33)
  { code: 'AC12.01', intitule: 'Prendre en compte et appliquer les fondements théoriques de la communication', competence: 'C2', niveau: 1, page: 33 },
  { code: 'AC12.02', intitule: 'Adapter une communication à un contexte interculturel en français et en langue étrangère', competence: 'C2', niveau: 1, page: 33 },
  { code: 'AC12.03', intitule: 'Comprendre les bénéfices et limites des IA en termes de production de contenus', competence: 'C2', niveau: 1, page: 33 },
  { code: 'AC12.04', intitule: "Identifier et appliquer les éléments d'une stratégie marketing ou de communication", competence: 'C2', niveau: 1, page: 33 },
  { code: 'AC12.05', intitule: 'Construire la proposition de valeur d’un produit ou d’un service', competence: 'C2', niveau: 1, page: 33 },
  { code: 'AC12.06', intitule: 'Concevoir et produire un contenu éditorial', competence: 'C2', niveau: 1, page: 33 },
  { code: 'AC22.01', intitule: "Construire un plan de communication adapté à un contexte, à partir d'un cahier des charges", competence: 'C2', niveau: 2, page: 33 },
  { code: 'AC22.02', intitule: 'Appliquer les principes du storytelling à une production de contenus', competence: 'C2', niveau: 2, page: 33 },
  { code: 'AC22.03', intitule: 'Optimiser le référencement et le positionnement d’un site web', competence: 'C2', niveau: 2, page: 33 },
  { code: 'AC22.04', intitule: 'Déployer une communication sur les réseaux sociaux', competence: 'C2', niveau: 2, page: 33 },
  { code: 'AC22.05', intitule: 'Exploiter une IA pour explorer différentes pistes et enrichir la production de contenus', competence: 'C2', niveau: 2, page: 33 },
  { code: 'AC22.06', intitule: 'Présenter et défendre un projet en français et langue étrangère', competence: 'C2', niveau: 2, page: 33 },
  // C3 Créer (p. 34)
  { code: 'AC13.01', intitule: 'Élaborer un processus créatif en proposant des pistes graphiques', competence: 'C3', niveau: 1, page: 34 },
  { code: 'AC13.02', intitule: 'Créer, composer, éditer ou générer par IA des visuels', competence: 'C3', niveau: 1, page: 34 },
  { code: 'AC13.03', intitule: 'Tourner et monter une vidéo', competence: 'C3', niveau: 1, page: 34 },
  { code: 'AC13.04', intitule: 'Designer une interface web', competence: 'C3', niveau: 1, page: 34 },
  { code: 'AC13.05', intitule: 'Optimiser les médias en fonction de leurs usages et supports de diffusion', competence: 'C3', niveau: 1, page: 34 },
  { code: 'AC13.06', intitule: 'Comprendre les bénéfices et limites des IA en termes de création', competence: 'C3', niveau: 1, page: 34 },
  { code: 'AC23.01', intitule: 'Créer et décliner une identité visuelle', competence: 'C3', niveau: 2, page: 34 },
  { code: 'AC23.02', intitule: 'Imaginer, écrire et scénariser en vue d’une communication multimédia ou transmédia', competence: 'C3', niveau: 2, page: 34 },
  { code: 'AC23.03', intitule: 'Prototyper et décliner une interface web multisupports', competence: 'C3', niveau: 2, page: 34 },
  { code: 'AC23.04', intitule: 'Réaliser ou générer par IA des éléments multimédia (vidéos, animations, sons, 2D, 3D...)', competence: 'C3', niveau: 2, page: 34 },
  { code: 'AC23.05', intitule: 'Mettre en forme des données complexes pour informer et communiquer', competence: 'C3', niveau: 2, page: 34 },
  { code: 'AC23.06', intitule: 'Exploiter une IA pour explorer différentes pistes et enrichir les processus créatifs', competence: 'C3', niveau: 2, page: 34 },
  // C4 Développer (p. 35)
  { code: 'AC14.01', intitule: 'Produire des pages web fluides à partir de maquettes graphiques et de recommandations ergonomiques', competence: 'C4', niveau: 1, page: 35 },
  { code: 'AC14.02', intitule: 'Comprendre les bénéfices et limites des IA en termes de génération de code', competence: 'C4', niveau: 1, page: 35 },
  { code: 'AC14.03', intitule: 'Générer des vues à partir de données structurées', competence: 'C4', niveau: 1, page: 35 },
  { code: 'AC14.04', intitule: 'Déployer un site web en utilisant une solution d’hébergement standard', competence: 'C4', niveau: 1, page: 35 },
  { code: 'AC14.05', intitule: "Modéliser les données d'un site web", competence: 'C4', niveau: 1, page: 35 },
  { code: 'AC14.06', intitule: 'Construire un site web en utilisant des outils métiers (IA, CMS, low code, no code...)', competence: 'C4', niveau: 1, page: 35 },
  { code: 'AC24.01', intitule: 'Produire et optimiser des pages et applications web responsives', competence: 'C4', niveau: 2, page: 35 },
  { code: 'AC24.02', intitule: 'Modéliser les traitements et parcours utilisateurs au sein d’une application web', competence: 'C4', niveau: 2, page: 35 },
  { code: 'AC24.03', intitule: 'Mettre en place un back office', competence: 'C4', niveau: 2, page: 35 },
  { code: 'AC24.04', intitule: 'Intégrer, produire ou développer des interactions riches ou des dispositifs interactifs', competence: 'C4', niveau: 2, page: 35 },
  { code: 'AC24.05', intitule: 'Exploiter une IA pour accélérer, optimiser et contrôler ses développements', competence: 'C4', niveau: 2, page: 35 },
  { code: 'AC24.06', intitule: 'Configurer une solution d’hébergement adaptée aux besoins', competence: 'C4', niveau: 2, page: 35 },
  { code: 'AC34.01', intitule: 'Développer à l’aide d’un framework de développement côté client', competence: 'C4', niveau: 3, page: 35 },
  { code: 'AC34.02', intitule: 'Développer à l’aide d’un framework de développement côté serveur', competence: 'C4', niveau: 3, page: 35 },
  { code: 'AC34.03', intitule: 'Développer des dispositifs interactifs sophistiqués', competence: 'C4', niveau: 3, page: 35 },
  { code: 'AC34.04', intitule: 'Piloter et combiner des outils IA pour le développement et le déploiement en continu', competence: 'C4', niveau: 3, page: 35 },
  { code: 'AC34.05', intitule: "Intégrer des fonctionnalités enrichies par l'IA", competence: 'C4', niveau: 3, page: 35 },
  { code: 'AC34.06', intitule: "Optimiser l'expérience utilisateur d'une application", competence: 'C4', niveau: 3, page: 35 },
];

// Les 24 AC de première année (cibles de R1.18 Intelligence Artificielle, p. 70-71).
const AC_ANNEE_1 = APPRENTISSAGES_CRITIQUES.filter((a) => a.niveau === 1).map((a) => a.code);

// Ressources du périmètre du livre (fiches ressources ; heures « définies nationalement »).
export const RESSOURCES: Ressource[] = [
  // S1 (p. 52-71)
  { code: 'R1.03', intitule: 'Ergonomie et Accessibilité', semestre: 1, heures: 15, heuresTP: 10, acs: ['AC11.01'], page: 54, perimetre: 'abord' },
  { code: 'R1.10', intitule: 'Intégration', semestre: 1, heures: 25, heuresTP: 20, acs: ['AC14.01', 'AC14.02', 'AC14.06'], page: 61, perimetre: 'coeur' },
  { code: 'R1.11', intitule: 'Développement Web', semestre: 1, heures: 20, heuresTP: 15, acs: ['AC14.03', 'AC14.06'], page: 62, perimetre: 'coeur' },
  { code: 'R1.12', intitule: 'Hébergement', semestre: 1, heures: 15, heuresTP: 10, acs: ['AC14.04'], page: 63, perimetre: 'coeur' },
  { code: 'R1.17', intitule: 'Transition écologique et numérique responsable', semestre: 1, heures: 10, heuresTP: 0, acs: ['AC11.06', 'AC12.02', 'AC12.05', 'AC13.05', 'AC14.06'], page: 69, perimetre: 'interface' },
  { code: 'R1.18', intitule: 'Intelligence Artificielle', semestre: 1, heures: 10, heuresTP: 0, acs: AC_ANNEE_1, page: 70, perimetre: 'interface' },
  // S2 (p. 84-102)
  { code: 'R2.03', intitule: 'Ergonomie et Accessibilité', semestre: 2, heures: 15, heuresTP: 10, acs: ['AC11.02', 'AC11.03'], page: 86, perimetre: 'abord' },
  { code: 'R2.10', intitule: 'Gestion de contenus', semestre: 2, heures: 10, heuresTP: 5, acs: ['AC14.06'], page: 93, perimetre: 'coeur' },
  { code: 'R2.11', intitule: 'Intégration', semestre: 2, heures: 20, heuresTP: 15, acs: ['AC14.01', 'AC14.02'], page: 94, perimetre: 'coeur' },
  { code: 'R2.12', intitule: 'Développement Web', semestre: 2, heures: 20, heuresTP: 15, acs: ['AC14.03'], page: 95, perimetre: 'coeur' },
  { code: 'R2.13', intitule: 'Système d’information', semestre: 2, heures: 15, heuresTP: 5, acs: ['AC14.05'], page: 96, perimetre: 'coeur' },
  { code: 'R2.14', intitule: 'Hébergement', semestre: 2, heures: 15, heuresTP: 10, acs: ['AC14.04'], page: 97, perimetre: 'coeur' },
  // S3 (p. 257-275)
  { code: 'R3.11', intitule: 'Intégration avancée', semestre: 3, heures: 15, heuresTP: 10, acs: ['AC24.01', 'AC24.05'], page: 267, perimetre: 'coeur' },
  { code: 'R3.DWeb-DI.12', intitule: 'Développement front et événementiel', semestre: 3, heures: 20, heuresTP: 10, acs: ['AC24.04', 'AC24.05'], page: 268, perimetre: 'coeur' },
  { code: 'R3.DWeb-DI.13', intitule: 'Développement Back', semestre: 3, heures: 20, heuresTP: 10, acs: ['AC24.02', 'AC24.03'], page: 269, perimetre: 'coeur' },
  { code: 'R3.14', intitule: 'Déploiement de services', semestre: 3, heures: 20, heuresTP: 10, acs: ['AC24.03', 'AC24.06'], page: 270, perimetre: 'coeur' },
  // S4 (p. 285-292)
  { code: 'R4.DWeb-DI.05', intitule: 'Dispositifs interactifs "créatifs"', semestre: 4, heures: 15, heuresTP: 5, acs: ['AC23.02', 'AC23.03', 'AC23.04', 'AC23.06'], page: 289, perimetre: 'abord' },
  { code: 'R4.DWeb-DI.06', intitule: 'Déploiement de services', semestre: 4, heures: 10, heuresTP: 5, acs: ['AC24.06'], page: 290, perimetre: 'coeur' },
  { code: 'R4.DWeb-DI.07', intitule: 'Développement front', semestre: 4, heures: 15, heuresTP: 10, acs: ['AC24.01', 'AC24.04', 'AC24.05'], page: 291, perimetre: 'coeur' },
  { code: 'R4.DWeb-DI.08', intitule: 'Développement back', semestre: 4, heures: 15, heuresTP: 10, acs: ['AC24.02', 'AC24.03'], page: 292, perimetre: 'coeur' },
  // S5 (p. 299-308)
  { code: 'R5.DWeb-DI.07', intitule: 'Architecture de développement full stack', semestre: 5, heures: 60, heuresTP: 30, acs: ['AC34.01', 'AC34.02', 'AC34.04', 'AC34.06'], page: 305, perimetre: 'coeur' },
  { code: 'R5.DWeb-DI.08', intitule: 'Exploitation de modèles IA', semestre: 5, heures: 20, heuresTP: 10, acs: ['AC34.05'], page: 306, perimetre: 'coeur' },
  { code: 'R5.DWeb-DI.09', intitule: 'Dispositifs interactifs', semestre: 5, heures: 30, heuresTP: 15, acs: ['AC31.04', 'AC34.03', 'AC34.06'], page: 307, perimetre: 'coeur' },
  { code: 'R5.DWeb-DI.10', intitule: 'Déploiement continu', semestre: 5, heures: 20, heuresTP: 10, acs: ['AC34.04', 'AC34.05', 'AC34.06'], page: 308, perimetre: 'coeur' },
  // S6 (p. 314-316)
  { code: 'R6.DWeb-DI.03', intitule: 'Développement Web et dispositif interactif', semestre: 6, heures: 20, heuresTP: 0, acs: ['AC34.01', 'AC34.02', 'AC34.03', 'AC34.04', 'AC34.05', 'AC34.06'], page: 316, perimetre: 'coeur' },
];

// SAÉ et stages du périmètre (fiches SAÉ ; le volume des SAÉ est défini localement).
export const SAES: Sae[] = [
  {
    id: 'SAÉ 1.05', code: 'SAÉ 1.05', intitule: 'Produire un site Web', semestre: 1, competences: ['C4'],
    acs: ['AC14.01', 'AC14.02', 'AC14.03', 'AC14.04', 'AC14.06'],
    ressources: ['R1.10', 'R1.11', 'R1.12', 'R1.17', 'R1.18'], page: 47, perimetre: 'coeur',
  },
  {
    id: 'SAÉ 2.01', code: 'SAÉ 2.01', intitule: 'Conception et production d’un site ergonomique et visuellement efficace', semestre: 2,
    competences: ['C1', 'C3', 'C4'],
    acs: ['AC11.02', 'AC11.03', 'AC13.01', 'AC13.02', 'AC13.04', 'AC13.05', 'AC14.01', 'AC14.02', 'AC14.03', 'AC14.04', 'AC14.05', 'AC14.06'],
    ressources: ['R2.03', 'R2.04', 'R2.07', 'R2.08', 'R2.10', 'R2.11', 'R2.12', 'R2.13', 'R2.14', 'R2.15'], page: 74, perimetre: 'coeur',
  },
  {
    id: 'SAÉ 2.03', code: 'SAÉ 2.03', intitule: 'Construire sa présence en ligne', semestre: 2, competences: ['C1', 'C2', 'C3', 'C4'],
    acs: ['AC11.06', 'AC12.03', 'AC12.06', 'AC13.01', 'AC14.06'],
    ressources: ['R2.06', 'R2.07', 'R2.10', 'R2.13', 'R2.17', 'R2.18'], page: 78, perimetre: 'abord',
  },
  {
    id: 'SAÉ 3.01', code: 'SAÉ 3.01', intitule: 'Développer des parcours utilisateur au sein d’un système d’information', semestre: 3,
    competences: ['C1', 'C4'],
    acs: ['AC21.02', 'AC21.03', 'AC21.04', 'AC21.05', 'AC21.06', 'AC24.02', 'AC24.03', 'AC24.05', 'AC24.06'],
    ressources: ['R3.03', 'R3.08', 'R3.11', 'R3.DWeb-DI.12', 'R3.DWeb-DI.13', 'R3.14', 'R3.16', 'R3.17'], page: 247, perimetre: 'coeur',
  },
  {
    id: 'SAÉ 3.03', code: 'SAÉ 3.03', intitule: 'Concevoir des visualisations de données pour le web et une application interactive', semestre: 3,
    competences: ['C3', 'C4'],
    acs: ['AC23.01', 'AC23.03', 'AC23.04', 'AC23.05', 'AC23.06', 'AC24.01', 'AC24.04'],
    ressources: ['R3.08', 'R3.09', 'R3.10', 'R3.11', 'R3.DWeb-DI.12', 'R3.DWeb-DI.13', 'R3.15'], page: 251, perimetre: 'coeur',
  },
  {
    id: 'SAÉ 4.DWeb-DI.01', code: 'SAÉ 4.DWeb-DI.01', intitule: 'Développer pour le Web', semestre: 4, competences: ['C1', 'C3', 'C4'],
    acs: ['AC21.01', 'AC21.02', 'AC21.03', 'AC23.01', 'AC23.02', 'AC23.04', 'AC24.01', 'AC24.02', 'AC24.03', 'AC24.05'],
    ressources: ['R4.01', 'R4.02', 'R4.03', 'R4.DWeb-DI.06', 'R4.DWeb-DI.07', 'R4.DWeb-DI.08'], page: 278, perimetre: 'coeur',
  },
  {
    id: 'SAÉ 4.DWeb-DI.02', code: 'SAÉ 4.DWeb-DI.02', intitule: 'Concevoir un dispositif interactif', semestre: 4, competences: ['C2', 'C3', 'C4'],
    acs: ['AC22.02', 'AC22.05', 'AC22.06', 'AC23.02', 'AC23.04', 'AC23.05', 'AC24.02', 'AC24.04', 'AC24.05'],
    ressources: ['R4.01', 'R4.04', 'R4.DWeb-DI.05', 'R4.DWeb-DI.07'], page: 279, perimetre: 'coeur',
  },
  {
    id: 'STAGE.DWeb-DI S4', code: 'STAGE.DWeb-DI', intitule: 'Stage-Parcours Développement Web et Dispositifs interactifs', semestre: 4,
    competences: ['C1', 'C2', 'C3', 'C4'],
    acs: APPRENTISSAGES_CRITIQUES.filter((a) => a.niveau === 2).map((a) => a.code),
    ressources: ['R4.02'], page: 284, perimetre: 'abord',
  },
  {
    id: 'SAÉ 5.DWeb-DI.01', code: 'SAÉ 5.DWeb-DI.01', intitule: 'Développer pour le web ou Concevoir un dispositif interactif', semestre: 5,
    competences: ['C1', 'C4'],
    acs: APPRENTISSAGES_CRITIQUES.filter((a) => a.niveau === 3).map((a) => a.code),
    ressources: ['R5.01', 'R5.02', 'R5.03', 'R5.04', 'R5.05', 'R5.06', 'R5.DWeb-DI.07', 'R5.DWeb-DI.08', 'R5.DWeb-DI.09', 'R5.DWeb-DI.10'],
    page: 295, perimetre: 'coeur',
  },
  {
    id: 'STAGE.DWeb-DI S6', code: 'STAGE.DWeb-DI', intitule: 'Stage-Parcours Développement Web et Dispositifs interactifs', semestre: 6,
    competences: ['C1', 'C4'],
    acs: APPRENTISSAGES_CRITIQUES.filter((a) => a.niveau === 3).map((a) => a.code),
    ressources: ['R6.01', 'R6.02', 'R6.DWeb-DI.03'], page: 313, perimetre: 'abord',
  },
];

// ── Accès ──────────────────────────────────────────────────────────────────────────────

const AC_PAR_CODE = new Map(APPRENTISSAGES_CRITIQUES.map((a) => [a.code, a]));

/** AC 2027 désigné par `code` (« AC34.05 »), ou undefined s'il n'existe pas. */
export const acPn2027 = (code: string): ApprentissageCritique | undefined => AC_PAR_CODE.get(code.trim());

export const competencePn2027 = (id: CompetenceId): Competence => COMPETENCES.find((c) => c.id === id)!;

/** Libellé du niveau d'un AC (« Développer une application web interactive »). */
export const libelleNiveau = (ac: ApprentissageCritique): string =>
  competencePn2027(ac.competence).niveaux.find((n) => n.niveau === ac.niveau)?.libelle ?? '';

/** Ressources du périmètre qui ciblent `code`. */
export const ressourcesCiblant = (code: string): Ressource[] => RESSOURCES.filter((r) => r.acs.includes(code));
