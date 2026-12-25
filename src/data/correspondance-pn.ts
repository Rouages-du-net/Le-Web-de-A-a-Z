// Correspondance PN 2022 (BUT MMI, annexe 19, BO spécial n° 4 du 26 mai 2022) → PN 2027
// (LP-BUT MMI, annexe 19), parcours DWeb-DI : ressources, apprentissages critiques (AC) et SAÉ
// du périmètre du livre.
//
// Le PN 2027 ne contient AUCUNE table de correspondance officielle. Chaque rapprochement est une
// lecture des deux textes (intitulés, contenus des fiches, AC ciblés), faite pour le livre :
// `interpretation: true` signale ceux qui ne vont pas de soi (fusion, scission, filiation
// incertaine). Analyses détaillées, page par page : docs/pn-2027/.
//
// Les intitulés 2022 sont recopiés du PN 2022 (référentiel p. 34-38 pour le parcours DWeb-DI,
// fiches ressources et SAÉ), caractère pour caractère, comme ceux de 2027 (src/data/pn-2027.ts).
//
// Sert à : l'annexe « Du PN 2022 au PN 2027 », la colonne d'origine de l'annexe de mapping,
// scripts/check-ac.mjs (codes cités dont le sens a changé). Module sans dépendance hors de
// src/data, lisible par Node.

import { acPn2027, RESSOURCES, SAES, type Semestre } from './pn-2027.ts';

export type Nature =
  | 'identique'
  | 'renuméroté'
  | 'renommé'
  | 'fusionné'
  | 'scindé'
  | 'nouveau'
  | 'supprimé'
  | 'déplacé';

export const NATURES: Record<Nature, string> = {
  identique: 'identique',
  renuméroté: 'renuméroté',
  renommé: 'renommé ou reformulé',
  fusionné: 'fusionné',
  scindé: 'scindé',
  nouveau: 'nouveau',
  supprimé: 'supprimé',
  déplacé: 'déplacé',
};

export interface Element2022 {
  code: string;
  intitule: string;
  page: number;
}

export interface AC2022 extends Element2022 {
  /** compétence du PN 2022 : C1 Comprendre, C2 Concevoir, C3 Exprimer, C4 Développer, C5 Entreprendre */
  competence: 'C1' | 'C2' | 'C3' | 'C4' | 'C5';
}

export interface Ressource2022 extends Element2022 {
  semestre: Semestre;
  heures: number;
  heuresTP: number;
}

export interface Sae2022 extends Element2022 {
  /** identifiant unique (les deux stages ont le même code) */
  id: string;
  semestre: Semestre;
}

export interface Correspondance {
  /** élément 2022 (code ou id) ; null pour un élément nouveau en 2027 */
  de: string | null;
  /** élément(s) 2027 (code ou id) ; vide si supprimé */
  vers: string[];
  nature: Nature;
  note: string;
  /** rapprochement qui relève de l'interprétation (pas de table officielle) */
  interpretation?: boolean;
}

export const PN_2022 = {
  nom: 'PN 2022',
  titre: 'Programme national du B.U.T. Métiers du multimédia et de l’Internet',
  annexe: 'annexe 19',
  bo: 'Bulletin officiel spécial n° 4 du 26 mai 2022',
  url: 'https://cache.media.education.gouv.fr/file/SP4-MESRI-26-5-2022/15/4/spe617_annexe19_1426154.pdf',
} as const;

export const COMPETENCES_2022 = [
  { id: 'C1', nom: 'Comprendre', devient: 'C1 Concevoir (en partie)' },
  { id: 'C2', nom: 'Concevoir', devient: 'C1 Concevoir et C2 Communiquer' },
  { id: 'C3', nom: 'Exprimer', devient: 'C3 Créer (et C2 Communiquer pour l’écrit)' },
  { id: 'C4', nom: 'Développer', devient: 'C4 Développer' },
  { id: 'C5', nom: 'Entreprendre', devient: 'C1 Concevoir (projet, pilotage, qualité, entrepreneuriat)' },
] as const;

// ── AC 2022 : toute la compétence Développer, Entreprendre, et les autres AC que le livre cite ──
export const AC_2022: AC2022[] = [
  // C1 Comprendre (p. 34) : codes cités par le livre
  { code: 'AC21.03', intitule: 'Traiter des données avec des outils statistiques pour faciliter leur analyse et leur exploitation', competence: 'C1', page: 34 },
  { code: 'AC21.04', intitule: 'Identifier et décrire les parcours client à partir d’enquêtes de terrain', competence: 'C1', page: 34 },
  { code: 'AC21.05', intitule: 'Cartographier les expériences utilisateur : points de contact, points de friction et de satisfaction, carte d’empathie.', competence: 'C1', page: 34 },
  // C2 Concevoir (p. 35)
  { code: 'AC22.01', intitule: 'Co-concevoir un produit ou un service (proposition de valeur, fonctionnalités...)', competence: 'C2', page: 35 },
  { code: 'AC22.02', intitule: 'Produire une recommandation ergonomique à partir des tests utilisateurs (sur système fonctionnel, prototype ou maquette interactive)', competence: 'C2', page: 35 },
  // C3 Exprimer (p. 36)
  { code: 'AC23.02', intitule: 'Définir une iconographie (illustrations, photographies, vidéos)', competence: 'C3', page: 36 },
  { code: 'AC23.04', intitule: 'Imaginer, écrire et scénariser en vue d’une communication multimédia ou transmédia', competence: 'C3', page: 36 },
  { code: 'AC23.05', intitule: 'Réaliser, composer et produire pour une communication plurimédia', competence: 'C3', page: 36 },
  { code: 'AC23.06', intitule: 'Élaborer et produire des animations, des designs sonores, des effets spéciaux, de la visualisation de données ou de la 3D', competence: 'C3', page: 36 },
  // C4 Développer (p. 37)
  { code: 'AC14.01', intitule: 'Exploiter de manière autonome un environnement de développement efficace et productif', competence: 'C4', page: 37 },
  { code: 'AC14.02', intitule: 'Produire des pages Web fluides incluant un balisage sémantique efficace et des interactions simples', competence: 'C4', page: 37 },
  { code: 'AC14.03', intitule: 'Générer des pages Web à partir de données structurées', competence: 'C4', page: 37 },
  { code: 'AC14.04', intitule: 'Mettre en ligne une application Web en utilisant une solution d’hébergement standard', competence: 'C4', page: 37 },
  { code: 'AC14.05', intitule: 'Modéliser les données d’une application Web', competence: 'C4', page: 37 },
  { code: 'AC14.06', intitule: 'Déployer et personnaliser une application Web en utilisant un CMS ou un framework MVC', competence: 'C4', page: 37 },
  { code: 'AC24.01', intitule: 'Produire des pages et applications Web responsives', competence: 'C4', page: 37 },
  { code: 'AC24.02', intitule: 'Mettre en place ou développer un back office', competence: 'C4', page: 37 },
  { code: 'AC24.03', intitule: 'Intégrer, produire ou développer des interactions riches ou des dispositifs interactifs', competence: 'C4', page: 37 },
  { code: 'AC24.04', intitule: 'Modéliser les traitements d’une application Web', competence: 'C4', page: 37 },
  { code: 'AC24.05', intitule: 'Optimiser une application web en termes de référencement et de temps de chargement', competence: 'C4', page: 37 },
  { code: 'AC24.06', intitule: 'Configurer une solution d’hébergement adaptée aux besoins', competence: 'C4', page: 37 },
  { code: 'AC34.01', intitule: 'Développer à l’aide d’un framework de développement côté client', competence: 'C4', page: 37 },
  { code: 'AC34.02', intitule: 'Développer à l’aide d’un framework de développement côté serveur', competence: 'C4', page: 37 },
  { code: 'AC34.03', intitule: 'Développer des dispositifs interactifs sophistiqués', competence: 'C4', page: 37 },
  { code: 'AC34.04', intitule: 'Concevoir et développer des composants logiciels, plugins ou extensions', competence: 'C4', page: 37 },
  { code: 'AC34.05', intitule: "Maitriser l'hébergement et le déploiement d'applications", competence: 'C4', page: 37 },
  // C5 Entreprendre (p. 38)
  { code: 'AC15.01', intitule: 'Gérer un projet avec une méthode classique', competence: 'C5', page: 38 },
  { code: 'AC15.02', intitule: 'Budgéter un projet et suivre sa rentabilité', competence: 'C5', page: 38 },
  { code: 'AC15.03', intitule: 'Découvrir les écosystèmes d’innovation numérique (fab labs, living labs, tiers-lieux, incubateurs…)', competence: 'C5', page: 38 },
  { code: 'AC15.04', intitule: 'Analyser un produit ou un service innovant en identifiant les propositions de valeurs et en évaluant les solutions proposées', competence: 'C5', page: 38 },
  { code: 'AC15.05', intitule: 'Construire une présence en ligne professionnelle (personal branding)', competence: 'C5', page: 38 },
  { code: 'AC15.06', intitule: 'Interagir au sein des organisations', competence: 'C5', page: 38 },
  { code: 'AC15.07', intitule: 'Produire un message écrit ou oral professionnel', competence: 'C5', page: 38 },
  { code: 'AC25.01', intitule: 'Gérer un projet avec une méthode d’amélioration continue par exemple une méthode agile', competence: 'C5', page: 38 },
  { code: 'AC25.02', intitule: 'Cartographier un écosystème (identification des acteurs, synthèse des propositions de valeur)', competence: 'C5', page: 38 },
  { code: 'AC25.03', intitule: 'Initier la constitution d’un réseau professionnel', competence: 'C5', page: 38 },
  { code: 'AC25.04', intitule: 'Collaborer au sein des organisations', competence: 'C5', page: 38 },
  { code: 'AC25.05', intitule: 'Maitriser les codes des productions écrites et orales professionnelles', competence: 'C5', page: 38 },
  { code: 'AC25.06', intitule: 'Prendre en compte les contraintes juridiques', competence: 'C5', page: 38 },
  { code: 'AC35.01', intitule: 'Piloter un produit, un service ou une équipe', competence: 'C5', page: 38 },
  { code: 'AC35.02', intitule: 'Maîtriser la qualité en projet Web ou multimédia', competence: 'C5', page: 38 },
  { code: 'AC35.03', intitule: 'Concevoir un projet d’entreprise innovante en définissant le nom, l’identité, la forme juridique et le ton de la marque', competence: 'C5', page: 38 },
  { code: 'AC35.04', intitule: 'Défendre un projet de manière convaincante', competence: 'C5', page: 38 },
];

export const CORRESPONDANCE_AC: Correspondance[] = [
  // Développer, niveau 1
  { de: 'AC14.01', vers: [], nature: 'supprimé', note: 'L’environnement de développement n’est plus un AC : il devient la composante essentielle CE4.04 (« outils, notamment les IA »). Le code AC14.01 désigne désormais les pages à partir de maquettes.' },
  { de: 'AC14.02', vers: ['AC14.01'], nature: 'renuméroté', note: 'Devient AC14.01 et change d’accent : maquettes graphiques et recommandations ergonomiques entrent, le balisage et les « interactions simples » sortent. Le code AC14.02 désigne désormais l’IA en génération de code.' },
  { de: 'AC14.03', vers: ['AC14.03'], nature: 'renommé', note: '« Pages Web » devient « vues ».' },
  { de: 'AC14.04', vers: ['AC14.04'], nature: 'renommé', note: '« Mettre en ligne une application » devient « Déployer un site web ».' },
  { de: 'AC14.05', vers: ['AC14.05'], nature: 'renommé', note: '« Application Web » devient « site web ».' },
  { de: 'AC14.06', vers: ['AC14.06'], nature: 'renommé', note: 'Élargi aux outils métiers (IA, CMS, low code, no code) ; le framework MVC disparaît.' },
  { de: null, vers: ['AC14.02'], nature: 'nouveau', note: 'Bénéfices et limites des IA en génération de code.' },
  // Développer, niveau 2
  { de: 'AC24.01', vers: ['AC24.01'], nature: 'renommé', note: '« Produire et optimiser » : absorbe le volet temps de chargement de l’ancien AC24.05.' },
  { de: 'AC24.02', vers: ['AC24.03'], nature: 'renuméroté', note: 'Devient AC24.03 « Mettre en place un back office » (« ou développer » disparaît).' },
  { de: 'AC24.03', vers: ['AC24.04'], nature: 'renuméroté', note: 'Même intitulé, sous le code AC24.04.' },
  { de: 'AC24.04', vers: ['AC24.02'], nature: 'renuméroté', note: 'Devient AC24.02 et s’élargit aux parcours utilisateurs.' },
  { de: 'AC24.05', vers: ['AC24.01', 'AC22.03'], nature: 'scindé', note: 'Le temps de chargement passe dans AC24.01 ; le référencement sort de Développer pour Communiquer (AC22.03). Le code AC24.05 désigne désormais l’IA pour développer.', interpretation: true },
  { de: 'AC24.06', vers: ['AC24.06'], nature: 'identique', note: '' },
  { de: null, vers: ['AC24.05'], nature: 'nouveau', note: 'Exploiter une IA pour accélérer, optimiser et contrôler ses développements.' },
  // Développer, niveau 3
  { de: 'AC34.01', vers: ['AC34.01'], nature: 'identique', note: '' },
  { de: 'AC34.02', vers: ['AC34.02'], nature: 'identique', note: '' },
  { de: 'AC34.03', vers: ['AC34.03'], nature: 'identique', note: '' },
  { de: 'AC34.04', vers: [], nature: 'supprimé', note: 'Composants, plugins et extensions n’ont plus d’AC (contenu rattachable à AC34.01 et à CE4.03). Le code AC34.04 désigne désormais l’IA dans le développement et le déploiement continus.' },
  { de: 'AC34.05', vers: ['AC34.04', 'AC24.06'], nature: 'supprimé', note: 'L’hébergement et le déploiement n’ont plus d’AC propre au niveau 3 : « déploiement en continu » dans AC34.04, hébergement dans AC24.06. Le code AC34.05 désigne désormais l’intégration de fonctionnalités d’IA.', interpretation: true },
  { de: null, vers: ['AC34.04'], nature: 'nouveau', note: 'Piloter et combiner des outils IA pour le développement et le déploiement en continu.' },
  { de: null, vers: ['AC34.05'], nature: 'nouveau', note: 'Intégrer des fonctionnalités enrichies par l’IA (ressource R5.DWeb-DI.08).' },
  { de: null, vers: ['AC34.06'], nature: 'nouveau', note: 'Optimiser l’expérience utilisateur d’une application.' },
  // Entreprendre (C5) : la compétence disparaît, ses AC de projet passent dans Concevoir (C1)
  { de: 'AC15.01', vers: ['AC11.05'], nature: 'renommé', note: 'Passe dans Concevoir : « Gérer un projet et documenter les travaux des parties prenantes ».', interpretation: true },
  { de: 'AC15.02', vers: [], nature: 'supprimé', note: 'Budget et rentabilité : plus d’AC.' },
  { de: 'AC15.03', vers: ['AC11.06'], nature: 'fusionné', note: 'Rapprochement incertain avec AC11.06 « Découvrir un secteur professionnel et s’y insérer ».', interpretation: true },
  { de: 'AC15.04', vers: [], nature: 'supprimé', note: 'La proposition de valeur relève de Communiquer (AC12.05).', interpretation: true },
  { de: 'AC15.05', vers: [], nature: 'supprimé', note: 'La présence en ligne devient la SAÉ 2.03 « Construire sa présence en ligne ».' },
  { de: 'AC15.06', vers: ['AC11.06'], nature: 'fusionné', note: 'Rapprochement incertain avec AC11.06.', interpretation: true },
  { de: 'AC15.07', vers: [], nature: 'supprimé', note: '' },
  { de: 'AC25.01', vers: ['AC21.04'], nature: 'fusionné', note: 'Avec AC25.04 dans AC21.04 « Gérer un projet et organiser la collaboration » ; le mot « agile » disparaît.' },
  { de: 'AC25.02', vers: ['AC21.06'], nature: 'fusionné', note: 'Avec AC25.03 et AC25.05 dans AC21.06.', interpretation: true },
  { de: 'AC25.03', vers: ['AC21.06'], nature: 'fusionné', note: 'Avec AC25.02 et AC25.05 dans AC21.06.', interpretation: true },
  { de: 'AC25.04', vers: ['AC21.04'], nature: 'fusionné', note: 'Avec AC25.01 dans AC21.04.' },
  { de: 'AC25.05', vers: ['AC21.06'], nature: 'fusionné', note: 'Avec AC25.02 et AC25.03 dans AC21.06.', interpretation: true },
  { de: 'AC25.06', vers: ['AC21.05'], nature: 'renuméroté', note: 'Devient AC21.05 (Concevoir), élargi aux contraintes légales.' },
  { de: 'AC35.01', vers: ['AC31.05'], nature: 'renuméroté', note: 'Même intitulé, sous le code AC31.05 (Concevoir).' },
  { de: 'AC35.02', vers: ['AC31.06'], nature: 'renuméroté', note: 'Devient AC31.06 (Concevoir), à un mot près.' },
  { de: 'AC35.03', vers: ['AC31.04'], nature: 'fusionné', note: 'Avec AC35.04 dans AC31.04 « Concevoir, présenter et défendre un projet entrepreneurial ».' },
  { de: 'AC35.04', vers: ['AC31.04'], nature: 'fusionné', note: 'Avec AC35.03 dans AC31.04.' },
  // Comprendre, Concevoir, Exprimer 2022 : seuls les codes cités par le livre
  { de: 'AC21.03', vers: [], nature: 'supprimé', note: 'Traitement statistique : plus d’AC. Le code AC21.03 désigne désormais « Prototyper et tester des parcours utilisateur ».', interpretation: true },
  { de: 'AC21.04', vers: ['AC21.01'], nature: 'renuméroté', note: 'Les parcours client à partir d’enquêtes deviennent AC21.01 « enquêtes utilisateurs ». Le code AC21.04 désigne désormais la gestion de projet.', interpretation: true },
  { de: 'AC21.05', vers: ['AC21.02'], nature: 'fusionné', note: 'Dans AC21.02 « cahier des charges UX », avec AC11.06 et AC22.01 de 2022.', interpretation: true },
  { de: 'AC22.01', vers: ['AC21.02'], nature: 'fusionné', note: 'Dans AC21.02 (Concevoir). Le code AC22.01 désigne désormais un plan de communication (Communiquer).', interpretation: true },
  { de: 'AC22.02', vers: ['AC21.03', 'AC31.01'], nature: 'scindé', note: 'Les tests utilisateurs passent dans AC21.03, la recommandation ergonomique au niveau 3 (AC31.01). Le code AC22.02 désigne désormais le storytelling.', interpretation: true },
  { de: 'AC23.02', vers: [], nature: 'supprimé', note: 'Iconographie : pas de successeur clair. Le code AC23.02 désigne désormais « Imaginer, écrire et scénariser… » (ancien AC23.04).', interpretation: true },
  { de: 'AC23.04', vers: ['AC23.02'], nature: 'renuméroté', note: 'Même intitulé, sous le code AC23.02 (Créer).' },
  { de: 'AC23.05', vers: ['AC23.04'], nature: 'renommé', note: 'Rapprochement incertain avec AC23.04 « Réaliser ou générer par IA des éléments multimédia ».', interpretation: true },
  { de: 'AC23.06', vers: ['AC23.04', 'AC23.05'], nature: 'scindé', note: 'Animations, sons et 3D dans AC23.04 ; visualisation de données dans AC23.05.', interpretation: true },
  // Concevoir 2027 : AC sans origine directe
  { de: null, vers: ['AC11.03'], nature: 'nouveau', note: 'Architecture de l’information et navigation (proche de l’ancien AC12.01, rapprochement incertain).', interpretation: true },
  { de: null, vers: ['AC31.02'], nature: 'nouveau', note: 'Optimisation itérative de l’expérience utilisateur.' },
  { de: null, vers: ['AC31.03'], nature: 'nouveau', note: 'Préconisations UX traduites en contraintes fonctionnelles.' },
];

// ── Ressources ──────────────────────────────────────────────────────────────────────────
export const RESSOURCES_2022: Ressource2022[] = [
  { code: 'R1.03', intitule: 'Ergonomie et Accessibilité', semestre: 1, heures: 15, heuresTP: 10, page: 56 },
  { code: 'R1.11', intitule: 'Intégration', semestre: 1, heures: 25, heuresTP: 15, page: 64 },
  { code: 'R1.12', intitule: 'Développement Web', semestre: 1, heures: 20, heuresTP: 15, page: 65 },
  { code: 'R1.13', intitule: 'Hébergement', semestre: 1, heures: 15, heuresTP: 10, page: 66 },
  { code: 'R2.03', intitule: 'Ergonomie et Accessibilité', semestre: 2, heures: 15, heuresTP: 10, page: 83 },
  { code: 'R2.11', intitule: 'Gestion de contenus', semestre: 2, heures: 10, heuresTP: 5, page: 91 },
  { code: 'R2.12', intitule: 'Intégration', semestre: 2, heures: 20, heuresTP: 15, page: 92 },
  { code: 'R2.13', intitule: 'Développement Web', semestre: 2, heures: 20, heuresTP: 15, page: 93 },
  { code: 'R2.14', intitule: 'Système d’information', semestre: 2, heures: 15, heuresTP: 5, page: 94 },
  { code: 'R2.15', intitule: 'Hébergement', semestre: 2, heures: 15, heuresTP: 10, page: 95 },
  { code: 'R3.12', intitule: 'Développement Front et intégration', semestre: 3, heures: 35, heuresTP: 20, page: 240 },
  { code: 'R3.DWeb-DI.13', intitule: 'Développement Back', semestre: 3, heures: 20, heuresTP: 10, page: 241 },
  { code: 'R3.14', intitule: 'Déploiement de services', semestre: 3, heures: 20, heuresTP: 10, page: 242 },
  { code: 'R4.DWeb-DI.05', intitule: 'Création et design interactif', semestre: 4, heures: 15, heuresTP: 5, page: 259 },
  { code: 'R4.DWeb-DI.06', intitule: 'Développement front', semestre: 4, heures: 15, heuresTP: 10, page: 260 },
  { code: 'R4.DWeb-DI.07', intitule: 'Développement back', semestre: 4, heures: 20, heuresTP: 10, page: 261 },
  { code: 'R4.DWeb-DI.08', intitule: 'Déploiement de services', semestre: 4, heures: 10, heuresTP: 5, page: 262 },
  { code: 'R5.DWeb-DI.05', intitule: 'Développement front avancé', semestre: 5, heures: 50, heuresTP: 20, page: 272 },
  { code: 'R5.DWeb-DI.06', intitule: 'Développement back avancé', semestre: 5, heures: 50, heuresTP: 20, page: 273 },
  { code: 'R5.DWeb-DI.07', intitule: 'Dispositifs interactifs', semestre: 5, heures: 50, heuresTP: 20, page: 274 },
  { code: 'R5.DWeb-DI.08', intitule: 'Hébergement et cybersécurité', semestre: 5, heures: 40, heuresTP: 20, page: 275 },
  { code: 'R6.DWeb-DI.02', intitule: 'Développement Web et dispositif interactif', semestre: 6, heures: 38, heuresTP: 0, page: 281 },
];

export const CORRESPONDANCE_RESSOURCES: Correspondance[] = [
  { de: 'R1.03', vers: ['R1.03'], nature: 'identique', note: 'Contenu enrichi (WCAG, RGAA). Le livre n’en couvre que l’accessibilité.' },
  { de: 'R1.11', vers: ['R1.10'], nature: 'renuméroté', note: '5 h de TP en plus (20 h au lieu de 15).' },
  { de: 'R1.12', vers: ['R1.11'], nature: 'renuméroté', note: 'Le MVC laisse place à la « séparation des vues, données et traitements ».' },
  { de: 'R1.13', vers: ['R1.12'], nature: 'renuméroté', note: 'Collision : R1.13 désigne désormais Culture scientifique.' },
  { de: null, vers: ['R1.17'], nature: 'nouveau', note: 'Transition écologique et numérique responsable (10 h), commune aux parcours : section 1.6.' },
  { de: null, vers: ['R1.18'], nature: 'nouveau', note: 'Intelligence Artificielle (10 h), commune aux parcours : section 1.7.' },
  { de: 'R2.03', vers: ['R2.03'], nature: 'identique', note: 'Contenu réécrit (RGAA, outils d’audit).' },
  { de: 'R2.11', vers: ['R2.10'], nature: 'renuméroté', note: 'No-code et low-code en plus du CMS.' },
  { de: 'R2.12', vers: ['R2.11'], nature: 'renuméroté', note: 'Collision : R2.12 désigne désormais Développement Web. La programmation événementielle devient facultative.' },
  { de: 'R2.13', vers: ['R2.12'], nature: 'renuméroté', note: 'Collision : R2.13 désigne désormais Système d’information. Versionnement et documentation générée par IA en plus.' },
  { de: 'R2.14', vers: ['R2.13'], nature: 'renuméroté', note: 'Collision : R2.14 désigne désormais Hébergement.' },
  { de: 'R2.15', vers: ['R2.14'], nature: 'renuméroté', note: 'Collision : R2.15 désigne désormais Culture scientifique. Panneaux d’hébergement en plus.' },
  { de: 'R3.12', vers: ['R3.11', 'R3.DWeb-DI.12'], nature: 'scindé', note: 'Intégration avancée (15 h) et Développement front et événementiel (20 h). Collision : R3.11 désignait Audiovisuel et Motion design.' },
  { de: 'R3.DWeb-DI.13', vers: ['R3.DWeb-DI.13'], nature: 'identique', note: 'Même code et même volume, contenu remanié : le MVC, les sessions et le téléversement sortent ; automates, états, transitions et UML entrent.' },
  { de: 'R3.14', vers: ['R3.14'], nature: 'identique', note: 'Contenu élargi : configuration des serveurs web, versionnement, cookies et sessions (venus du S3 back et du S4).' },
  { de: 'R4.DWeb-DI.05', vers: ['R4.DWeb-DI.05'], nature: 'renommé', note: 'Devient Dispositifs interactifs « créatifs » : codage créatif, IA, scénarisation.' },
  { de: 'R4.DWeb-DI.06', vers: ['R4.DWeb-DI.07'], nature: 'renuméroté', note: 'Collision : R4.DWeb-DI.06 désigne désormais le déploiement.' },
  { de: 'R4.DWeb-DI.07', vers: ['R4.DWeb-DI.08'], nature: 'renuméroté', note: '5 h de moins ; l’ORM arrive du S5. Collision : R4.DWeb-DI.07 désigne désormais le front.' },
  { de: 'R4.DWeb-DI.08', vers: ['R4.DWeb-DI.06'], nature: 'renuméroté', note: 'Recomposé : la configuration serveur part au S3 ; DICP, cryptographie, authentification et conteneurs arrivent du S5. Collision : R4.DWeb-DI.08 désigne désormais le back.' },
  { de: 'R5.DWeb-DI.05', vers: ['R5.DWeb-DI.07'], nature: 'fusionné', note: 'Avec le back avancé dans Architecture de développement full stack (60 h au lieu de 100 h).' },
  { de: 'R5.DWeb-DI.06', vers: ['R5.DWeb-DI.07'], nature: 'fusionné', note: 'Avec le front avancé dans Architecture de développement full stack.' },
  { de: 'R5.DWeb-DI.07', vers: ['R5.DWeb-DI.09'], nature: 'renuméroté', note: '30 h au lieu de 50 h. Collision : R5.DWeb-DI.07 désigne désormais l’architecture full stack.' },
  { de: 'R5.DWeb-DI.08', vers: ['R5.DWeb-DI.10', 'R4.DWeb-DI.06'], nature: 'scindé', note: 'Le déploiement devient Déploiement continu (20 h) ; la sécurité descend au S4. OWASP, CSP et RGPD n’ont plus de ressource. Collision : R5.DWeb-DI.08 désigne désormais l’IA.', interpretation: true },
  { de: null, vers: ['R5.DWeb-DI.08'], nature: 'nouveau', note: 'Exploitation de modèles IA (20 h).' },
  { de: 'R6.DWeb-DI.02', vers: ['R6.DWeb-DI.03'], nature: 'renuméroté', note: '20 h au lieu de 38 h ; « 3D, jeux vidéo » en plus.' },
];

// ── SAÉ et stages ───────────────────────────────────────────────────────────────────────
export const SAES_2022: Sae2022[] = [
  { id: 'SAÉ 1.05', code: 'SAÉ 1.05', intitule: 'Produire un site Web', semestre: 1, page: 51 },
  { id: 'SAÉ 2.01', code: 'SAÉ 2.01', intitule: 'Explorer les usages du numérique', semestre: 2, page: 74 },
  { id: 'SAÉ 2.03', code: 'SAÉ 2.03', intitule: 'Concevoir un site web avec une source de données', semestre: 2, page: 77 },
  { id: 'SAÉ 2.04', code: 'SAÉ 2.04', intitule: 'Construire sa présence en ligne', semestre: 2, page: 78 },
  { id: 'SAÉ 3.DWeb-DI.01', code: 'SAÉ 3.DWeb-DI.01', intitule: 'Développer des parcours utilisateur au sein d’un système d’information', semestre: 3, page: 223 },
  { id: 'SAÉ 3.DWeb-DI.03', code: 'SAÉ 3.DWeb-DI.03', intitule: 'Concevoir des visualisations de données pour le web et une application interactive', semestre: 3, page: 227 },
  { id: 'SAÉ 4.DWeb-DI.01', code: 'SAÉ 4.DWeb-DI.01', intitule: 'Développer pour le Web', semestre: 4, page: 250 },
  { id: 'SAÉ 4.DWeb-DI.02', code: 'SAÉ 4.DWeb-DI.02', intitule: 'Concevoir un dispositif interactif', semestre: 4, page: 252 },
  { id: 'STAGE.DWeb-DI S4', code: 'STAGE.DWeb-DI', intitule: 'Stage-Parcours Développement Web et Dispositifs interactifs', semestre: 4, page: 253 },
  { id: 'SAÉ 5.DWeb-DI.01', code: 'SAÉ 5.DWeb-DI.01', intitule: 'Développer pour le web ou Concevoir un dispositif interactif', semestre: 5, page: 265 },
  { id: 'STAGE.DWeb-DI S6', code: 'STAGE.DWeb-DI', intitule: 'Stage-Parcours Développement Web et Dispositifs interactifs', semestre: 6, page: 278 },
];

export const CORRESPONDANCE_SAES: Correspondance[] = [
  { de: 'SAÉ 1.05', vers: ['SAÉ 1.05'], nature: 'identique', note: 'Texte presque identique ; AC14.06 et l’explication du recours à l’IA en plus ; R1.17 et R1.18 mobilisées.' },
  { de: 'SAÉ 2.03', vers: ['SAÉ 2.01'], nature: 'fusionné', note: 'Avec une partie de l’ancienne SAÉ 2.01 : site relié à une base, conception (arborescence, wireframes) et test par les utilisateurs. Le PN donne en exemple un catalogue, le projet que le livre fait construire.', interpretation: true },
  { de: 'SAÉ 2.01', vers: ['SAÉ 2.01'], nature: 'fusionné', note: 'L’exploration des usages se retrouve en partie dans la nouvelle SAÉ 2.01 (identifier les utilisateurs).', interpretation: true },
  { de: 'SAÉ 2.04', vers: ['SAÉ 2.03'], nature: 'renuméroté', note: 'Gagne un volet Développer (AC14.06) : portfolio personnel en no-code, low-code, CMS ou intégré à la main.' },
  { de: 'SAÉ 3.DWeb-DI.01', vers: ['SAÉ 3.01'], nature: 'renuméroté', note: 'Commune aux trois parcours ; le MVC n’est plus imposé (CMS ou framework possibles) ; référencement et impact écologique en plus.' },
  { de: 'SAÉ 3.DWeb-DI.03', vers: ['SAÉ 3.03'], nature: 'renuméroté', note: 'Commune aux trois parcours ; données « éventuellement pré-analysées » ; déclinaison multisupport et IA en plus.' },
  { de: 'SAÉ 4.DWeb-DI.01', vers: ['SAÉ 4.DWeb-DI.01'], nature: 'identique', note: 'Tests utilisateurs en plus ; documentation en anglais et contraintes juridiques en moins.' },
  { de: 'SAÉ 4.DWeb-DI.02', vers: ['SAÉ 4.DWeb-DI.02'], nature: 'identique', note: '« Méthodes de création » ; une partie des contenus en anglais ; IA et storytelling en plus.' },
  { de: 'STAGE.DWeb-DI S4', vers: ['STAGE.DWeb-DI S4'], nature: 'identique', note: 'Toujours 10 semaines au minimum ; AC de niveau 2 renumérotés.' },
  { de: 'SAÉ 5.DWeb-DI.01', vers: ['SAÉ 5.DWeb-DI.01'], nature: 'identique', note: 'Même code et même intitulé, mais bascule vers l’UX : recherche utilisateur, user flows, tests, boucle d’amélioration ; IA autorisée si elle est explicitée.' },
  { de: 'STAGE.DWeb-DI S6', vers: ['STAGE.DWeb-DI S6'], nature: 'identique', note: '12 à 16 semaines ; AC31 (Concevoir) au lieu des AC35 (Entreprendre).' },
];

// ── Accès ──────────────────────────────────────────────────────────────────────────────

/**
 * Tous les codes d'AC du parcours DWeb-DI en 2022 (référentiel p. 34-38), y compris ceux dont
 * AC_2022 ne recopie pas l'intitulé : Comprendre 6/5, Concevoir 4/5, Exprimer 6/6, Développer
 * 6/6/5, Entreprendre 7/6/4 AC par niveau.
 */
const plage = (prefixe: string, n: number) => Array.from({ length: n }, (_, i) => `${prefixe}.0${i + 1}`);
export const CODES_AC_2022 = new Set([
  ...plage('AC11', 6), ...plage('AC21', 5),
  ...plage('AC12', 4), ...plage('AC22', 5),
  ...plage('AC13', 6), ...plage('AC23', 6),
  ...plage('AC14', 6), ...plage('AC24', 6), ...plage('AC34', 5),
  ...plage('AC15', 7), ...plage('AC25', 6), ...plage('AC35', 4),
]);

const AC22_PAR_CODE = new Map(AC_2022.map((a) => [a.code, a]));
export const ac2022 = (code: string): AC2022 | undefined => AC22_PAR_CODE.get(code.trim());

export const ressource2022 = (code: string) => RESSOURCES_2022.find((r) => r.code === code);
export const ressource2027 = (code: string) => RESSOURCES.find((r) => r.code === code);
export const sae2022 = (id: string) => SAES_2022.find((s) => s.id === id);
export const sae2027 = (id: string) => SAES.find((s) => s.id === id);

/** Correspondance d'un AC 2022 (par son code), si le livre la connaît. */
export const correspondanceAc2022 = (code: string) => CORRESPONDANCE_AC.find((c) => c.de === code);

/** Correspondances qui mènent à l'AC 2027 `code` (origines 2022, ou « nouveau »). */
export const originesAc2027 = (code: string) => CORRESPONDANCE_AC.filter((c) => c.vers.includes(code));

/**
 * Ce qu'un code d'AC cité tel quel dans une page veut dire d'une édition à l'autre :
 * - « inchange » : même code, même sens en 2022 et en 2027 (identique ou simple reformulation) ;
 * - « sens-change » : le code existe dans les deux PN, mais ne désigne plus la même chose ;
 * - « disparu » : le code n'existe plus en 2027 ;
 * - « nouveau » : le code n'existait pas en 2022 (dans le parcours DWeb-DI) ;
 * - « inconnu » : code absent des deux référentiels connus du livre.
 */
export type StatutCode = 'inchange' | 'sens-change' | 'disparu' | 'nouveau' | 'inconnu';

export function statutCode(code: string): StatutCode {
  const c22 = code.trim();
  const avant = CODES_AC_2022.has(c22);
  const apres = acPn2027(c22);
  if (!avant) return apres ? 'nouveau' : 'inconnu';
  if (!apres) return 'disparu';
  const c = correspondanceAc2022(code);
  return c && c.vers.includes(code) && (c.nature === 'identique' || c.nature === 'renommé') ? 'inchange' : 'sens-change';
}
