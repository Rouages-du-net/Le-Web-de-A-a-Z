// Couverture des apprentissages critiques du PN 2027 par le livre, dans son état actuel.
// Les chapitres sont ceux de l'arborescence actuelle (numéros partie.groupe.chapitre) ; les
// rattachements viennent des analyses de docs/pn-2027/ (01-competences-et-cadre.md § 2.4 à 2.6,
// 02-s1-s2.md, 03-dwebdi-s3-s6.md), vérifiés sur les pages.
//
// État :
// - couvert : le livre enseigne ce que l'AC demande (le rattachement explicite dans les pages,
//   par le composant <AC>, se fait lot par lot) ;
// - partiel : une partie de l'AC est enseignée, le reste est prévu par le lot indiqué ;
// - a-venir : rien encore, le lot indiqué l'écrira ;
// - hors-perimetre : l'AC relève d'autres ressources (design d'expérience, communication,
//   droit, économie, PPP) ; le livre peut y toucher sans le porter.
//
// Lots : voir « Passage au PN 2027 » dans README.md (1 = S1-S2, 2 = S3, 3 = S4, 4 = S5,
// 5 = S6 et PAÉ, 6 = finitions).

export type Etat = 'couvert' | 'partiel' | 'a-venir' | 'hors-perimetre';
export type Lot = 1 | 2 | 3 | 4 | 5 | 6;

export interface Couverture {
  code: string;
  etat: Etat;
  /** chapitres actuels qui travaillent l'AC */
  chapitres: string;
  /** lot qui complète ou rattache explicitement l'AC */
  lot?: Lot;
  /** ce qui manque ou ce que fera le lot */
  aFaire?: string;
}

export const LOTS: Record<Lot, string> = {
  1: 'S1-S2',
  2: 'S3',
  3: 'S4',
  4: 'S5',
  5: 'S6 et PAÉ',
  6: 'finitions',
};

export const ETATS: Record<Etat, string> = {
  couvert: 'couvert',
  partiel: 'partiel',
  'a-venir': 'à venir',
  'hors-perimetre': 'hors périmètre',
};

export const COUVERTURE: Couverture[] = [
  // ── C4 Développer, niveau 1 ──
  {
    code: 'AC14.01', etat: 'couvert',
    chapitres: '1.1.2 HTML, structure du web · 1.2 HTML sémantique · 1.3 CSS : les bases · 1.3 atelier « Intégrer une maquette » · 2.1 CSS avancé · 2.5.3 Accessibilité WCAG · SAÉ 2.01 (conception, test utilisateur) · 3.1.1 Décomposer une interface (à partir d’une maquette)',
  },
  {
    code: 'AC14.02', etat: 'couvert',
    chapitres: '0.4 Apprendre avec l’IA (« Comment un modèle de langage produit une réponse », « Où les modèles se trompent encore ») · 0.5 Installer son poste (« Configurer un assistant IA dans l’éditeur ») · 2.6.1 Un premier serveur (« Documenter son code avec l’IA, puis vérifier ») · activités IA des parties 1 et 2 (1.1.3, 1.2.2, 1.2.5, 1.4.5, 2.3.4, 2.6.1) · séances IN12 (R1.10), I5 (R2.11) et SV5 (R2.12) · prolongé au S3 par 3.8.4 De la maquette au composant (code généré relu de façon critique)',
  },
  {
    code: 'AC14.03', etat: 'couvert',
    chapitres: '1.4.1 à 1.4.5 Variables, conditions, boucles, fonctions, algorithmes · 2.2.4 TypeScript dans le navigateur · 2.3.3 Tableaux et objets · 2.3.4 API et fetch · 2.6.1 Un premier serveur · 2.6.2 Modéliser et stocker',
  },
  {
    code: 'AC14.04', etat: 'couvert',
    chapitres: '1.1.4 Git, premiers pas (GitHub Pages) · 1.5.3 Serveur local et déploiement · 2.5.1 Git au quotidien et mise en ligne · 2.7.1 à 2.7.3 Hébergement et réseaux (2.7.2 : « Le panneau d’hébergement ») · 2.8.1 WordPress en local (« Migrer vers un hébergement »)',
  },
  {
    code: 'AC14.05', etat: 'couvert',
    chapitres: '2.2.2 Objets et unions · 2.6.2 Modéliser et stocker · 2.6.3 De la conception à la base',
  },
  {
    code: 'AC14.06', etat: 'couvert',
    chapitres: '2.8 Construire avec des outils métiers : CMS, no-code, low-code · 2.8.1 WordPress en local (migration comprise) · 2.8.2 Personnaliser un thème · SAÉ 2.03 Construire sa présence en ligne · SAÉ 1.05 (encadré « Et un outil métier ? »)',
  },
  // ── C4 Développer, niveau 2 ──
  {
    code: 'AC24.01', etat: 'couvert',
    chapitres: '2.1.3 Responsive design · 3.8 Intégration avancée (3.8.1 Sass et frameworks CSS · 3.8.2 Auditer et corriger avec le RGAA · 3.8.3 Écoconcevoir une interface · 3.8.4 De la maquette au composant) · 3.6.2 Graphiques interactifs · 4.1.2 Performance front-end · 4.1.4 Design systems · 3.7.1 Installer un service web · SAÉ 3.01 et 3.03',
  },
  {
    code: 'AC24.02', etat: 'couvert',
    chapitres: '3.1.4 Objets et classes · 3.3.7 Modéliser une interface : automates, états et transitions, UML · 3.4 Structures de données et complexité · 3.5 Patterns de conception · 3.3.6 Un back office · 4.2.1 Architecture serveur · SAÉ 3.01 (diagramme d’états et choix d’architecture)',
  },
  {
    code: 'AC24.03', etat: 'couvert',
    chapitres: '3.3.1 Comprendre le back-end (contrôleur et route) · 3.3.5 Sessions, cookies et droits d’accès (rôles) · 3.3.6 Un back office · 3.7.3 Configurer un serveur web (cookies et sessions côté serveur) · SAÉ 3.01 · 4.2.1 à 4.2.3 Architecture, authentification, ORM · 4.2.6 XML et services web',
  },
  {
    code: 'AC24.04', etat: 'couvert',
    chapitres: '3.1.3 Communication entre composants · 3.2.4 État global · 3.2.6 Audio et vidéo sur mesure · 3.5.4 Patterns de comportement · 3.6 Visualiser des données · SAÉ 3.03 · 4.1.1 State management avancé · 4.4 Dispositifs interactifs',
  },
  {
    code: 'AC24.05', etat: 'couvert', lot: 3,
    chapitres: '3.8.4 De la maquette au composant · activités IA de 3.8.2, 3.8.3 et 3.3.7 · activités IA des parties 3 et 4 (niveaux de supervision « Prouver par les tests » et « Spécifier et superviser un agent ») · SAÉ 3.01 (journal des usages de l’IA) · 4.1.3 Tests front-end (« Générer des tests avec l’IA »)',
    aFaire: 'volets « accélérer » et « optimiser » explicites au S3 (3.8) ; rattacher les activités du S4 à l’AC (lot 3)',
  },
  {
    code: 'AC24.06', etat: 'couvert',
    chapitres: '3.7.1 Installer un service web · 3.7.2 Nom de domaine et DNS · 3.7.3 Configurer un serveur web (ancien 4.3.1) · 4.3.2 Déployer une application',
  },
  // ── C4 Développer, niveau 3 ──
  {
    code: 'AC34.01', etat: 'couvert',
    chapitres: '5.1.1 SSR, SSG, ISR · 5.1.2 PWA · 5.1.4 Optimisation bundle · 5.1.7 Web Workers et cartographie · 5.1.8 Publier un composant · 6.1.1 Tests de bout en bout · atelier 11 Composants natifs',
  },
  {
    code: 'AC34.02', etat: 'couvert',
    chapitres: '4.2.5 Un framework serveur complet · 5.2.1 à 5.2.3 WebSockets, microservices, tâches asynchrones · 6.3.1 Microservices et livraison · ateliers 21 à 23',
  },
  {
    code: 'AC34.03', etat: 'couvert',
    chapitres: '4.4 Dispositifs interactifs · 5.1.5 Graphismes interactifs · 5.1.6 TP réalité virtuelle · 6.2.1 Réalité augmentée avec WebXR · ateliers 12, 13, 31 à 34',
  },
  {
    code: 'AC34.04', etat: 'partiel', lot: 4,
    chapitres: '5.3.4 Intégration et déploiement continus · 5.4.1 De l’idée au déploiement (agents dans le projet) · 6.3.1 Microservices et livraison',
    aFaire: 'l’IA dans la chaîne de livraison (agent sur une branche, revue assistée en CI, garde-fous) ; tests et documentation générés par l’IA',
  },
  {
    code: 'AC34.05', etat: 'a-venir', lot: 4,
    chapitres: 'atelier 34 Captation du mouvement (modèle de vision embarqué), seul point de contact',
    aFaire: 'section « Intégrer l’IA » (R5.DWeb-DI.08) : choisir un modèle, distant ou local, enrichir le contexte, agents, confidentialité et coûts',
  },
  {
    code: 'AC34.06', etat: 'partiel', lot: 4,
    chapitres: '4.1.2 Performance front-end · 5.1.2 PWA · 5.1.3 Accessibilité avancée · 5.1.6 TP réalité virtuelle (test utilisateur)',
    aFaire: 'boucle UX du projet intégrateur : mesurer, tester, itérer',
  },
  // ── C1 Concevoir ──
  {
    code: 'AC11.01', etat: 'partiel',
    chapitres: '1.2.2 Accessibilité dès le départ (grille d’audit) · 2.5.3 Accessibilité WCAG (dont l’obligation légale) · 1.1.3 DevTools (Lighthouse)',
    aFaire: 'une grille de critères ergonomiques reconnus à côté de l’audit d’accessibilité ; l’ergonomie relève de R1.03 et R2.03',
  },
  { code: 'AC11.02', etat: 'hors-perimetre', chapitres: 'SAÉ 2.01 (« Concevoir avant de coder » : personas, interface avec l’équipe d’ergonomie) · personas dans les sujets de SAÉ des parties 3 et 4' },
  {
    code: 'AC11.03', etat: 'partiel',
    chapitres: '1.2.1 Balises et sens (repères, navigation) · 1.3.4 Premiers layouts · SAÉ 2.01 (arborescence, zoning, wireframes, test utilisateur)',
    aFaire: 'côté balisage et projet seulement ; la méthode d’architecture de l’information relève de R2.03',
  },
  { code: 'AC11.04', etat: 'hors-perimetre', chapitres: '—' },
  { code: 'AC11.05', etat: 'partiel', chapitres: '2.5.2 Travail collaboratif · SAÉ 1.05, SAÉ 2.01 et SAÉ 2.03 (livrables, jalons, journal de décisions, traces pour les PAÉ 1.14 et 2.14)', aFaire: 'la gestion de projet proprement dite relève des ressources de Concevoir' },
  { code: 'AC11.06', etat: 'hors-perimetre', chapitres: '— (PPP)' },
  { code: 'AC21.01', etat: 'partiel', lot: 3, chapitres: 'sujet de SAÉ 4.DWeb-DI.01 (enquête de terrain)' },
  { code: 'AC21.02', etat: 'partiel', lot: 3, chapitres: 'sujets de SAÉ 3.01 et 4.DWeb-DI.01' },
  { code: 'AC21.03', etat: 'partiel', lot: 3, chapitres: 'sujet de SAÉ 3.01 (maquette interactive et premier test) · 3.3.7 Modéliser une interface · 4.4.2 Entrées et capteurs · 5.1.6 TP réalité virtuelle' },
  { code: 'AC21.04', etat: 'couvert', chapitres: '4.5.1 Travailler en agile · 4.5.2 Arriver sur un projet · 2.5.2 Travail collaboratif · 5.3.4 Intégration et déploiement continus' },
  { code: 'AC21.05', etat: 'partiel', lot: 3, chapitres: '5.3.3 RGPD et données personnelles · 4.5.2 Arriver sur un projet', aFaire: 'droit du numérique côté données seulement ; droit d’auteur et contrats hors périmètre' },
  { code: 'AC21.06', etat: 'partiel', lot: 3, chapitres: '4.5.2 Arriver sur un projet (réseau, codes écrits)' },
  { code: 'AC31.01', etat: 'partiel', lot: 4, chapitres: 'sujets de SAÉ 3.01 et 4.DWeb-DI.01 (recommandations)', aFaire: 'boucle UX du projet intégrateur' },
  { code: 'AC31.02', etat: 'partiel', lot: 4, chapitres: '4.5.1 Travailler en agile (itérations) · sujets de SAÉ', aFaire: 'boucle UX du projet intégrateur' },
  { code: 'AC31.03', etat: 'partiel', lot: 4, chapitres: '4.5.1 Travailler en agile (récits, critères d’acceptation) · 6.3.1 Microservices et livraison (contrats)', aFaire: 'boucle UX du projet intégrateur' },
  { code: 'AC31.04', etat: 'partiel', lot: 5, chapitres: '5.4.4 Présenter et défendre son projet · 6.3.2 Réussir le stage de fin de cursus', aFaire: 'le volet entrepreneurial relève de R5.03 et R6.01' },
  { code: 'AC31.05', etat: 'couvert', lot: 5, chapitres: '5.4.1 De l’idée au déploiement · 4.5.1 Travailler en agile · 6.3.2 Réussir le stage de fin de cursus', aFaire: 'rattachement explicite (ancien AC35.01)' },
  { code: 'AC31.06', etat: 'couvert', lot: 5, chapitres: '2.5.3 Accessibilité WCAG · 4.1.2 Performance · 4.1.3 Tests · 4.2.4 Sécurité · 5.3.6 Surveiller en production · 5.4.2 Documentation · 6.1.1 et 6.1.2 Tests · 6.3.1 · 6.3.2', aFaire: 'rattachement explicite (ancien AC35.02)' },
  // ── C2 Communiquer et C3 Créer : seuls les AC auxquels le livre touche ──
  { code: 'AC22.03', etat: 'couvert', lot: 3, chapitres: '4.1.5 SEO pour développeurs · 3.7.1 Installer un service web · SAÉ 3.01 (référencement, avec R3.06) · 5.1.1 SSR, SSG, ISR', aFaire: 'au S3, le SEO est rattaché à Communiquer (R3.06) ; 4.1.5 le sera au lot 3 (ancien AC24.05)' },
  { code: 'AC13.05', etat: 'couvert', chapitres: '1.2.5 Images, audio et vidéo · 3.8.1 Sass et frameworks CSS (srcset, LCP)' },
  { code: 'AC23.01', etat: 'hors-perimetre', chapitres: 'sujet de SAÉ 3.03 (iconographie, déclinaison de la charte)' },
  { code: 'AC23.03', etat: 'partiel', lot: 3, chapitres: 'sujet de SAÉ 3.03 (déclinaison multisupport) · 4.1.4 Design systems' },
  { code: 'AC23.04', etat: 'hors-perimetre', chapitres: 'sujet de SAÉ 3.03 (animation réalisée ou générée par IA)' },
  { code: 'AC23.05', etat: 'couvert', chapitres: '3.6.1 Des données aux indicateurs · 3.6.2 Graphiques interactifs · SAÉ 3.03' },
  { code: 'AC23.06', etat: 'hors-perimetre', chapitres: 'sujet de SAÉ 3.03 (pistes graphiques explorées avec une IA)' },
];

export const couvertureDe = (code: string) => COUVERTURE.find((c) => c.code === code);

// ── Plan de passage au PN 2027, par lot (une pull request par lot) ──
// Repris de docs/pn-2027/00-synthese.md ; README.md (« Passage au PN 2027 ») suit l'avancement.
export interface PlanLot {
  lot: 0 | Lot;
  titre: string;
  fait: boolean;
  contenu: string[];
}

export const PLAN_LOTS: PlanLot[] = [
  {
    lot: 0, titre: 'Fondations', fait: true,
    contenu: [
      'données du PN 2027 et correspondance 2022 → 2027 (ressources, AC, SAÉ)',
      'composant de citation des AC, contrôle des codes cités en texte brut',
      'annexes « Mapping AC ↔ chapitres » et « Du PN 2022 au PN 2027 »',
      'quatre compétences dans la carte du parcours et les introductions de partie',
      'table des pages déplacées pour la progression et les redirections',
    ],
  },
  {
    lot: 1, titre: 'S1-S2', fait: true,
    contenu: [
      'codes des ressources et plans de séances (R1.10 à R1.12, R2.10 à R2.14), heures et TP du PN',
      'chapitre « Construire avec des outils métiers : CMS, no-code, low-code » (AC14.06)',
      'atelier « Intégrer une maquette » (AC14.01)',
      'IA en génération de code et en documentation (AC14.02), panneaux d’hébergement, migration WordPress',
      'projet du S2 renuméroté en SAÉ 2.01 (conception, test utilisateur), fiche SAÉ 2.03 « Construire sa présence en ligne », encarts PAÉ 1.14 et 2.14',
      'AC des parties 0 à 2 cités par le composant <AC> ; sujets d’épreuve renommés',
    ],
  },
  {
    lot: 2, titre: 'S3', fait: true,
    contenu: [
      'codes des ressources et plans de séances (R3.11, R3.DWeb-DI.12, R3.DWeb-DI.13, R3.14), heures et TP du PN',
      'section R3.11 « Intégration avancée » : Sass et frameworks CSS (déplacé de 3.2), RGAA, écoconception, de la maquette au code',
      'chapitre « Modéliser une interface : automates, états et transitions, UML » (AC24.02)',
      'configuration des serveurs web remontée du S4 en R3.14 (3.7.3), travail à plusieurs sur un serveur, cookies et sessions',
      'MVC, téléversement et sessions signalés comme options au-delà du PN 2027',
      'SAÉ 3.01 et 3.03 renommées et recodées, encarts PAÉ 3.13 et 3.14',
      'AC de la partie 3 cités par le composant <AC> ; sujets d’épreuve du S3 renommés ou annotés',
    ],
  },
  {
    lot: 3, titre: 'S4', fait: false,
    contenu: [
      'section « Déployer et sécuriser » : DICP, cryptographie, introduction aux conteneurs (R4.DWeb-DI.06)',
      'chapitres « Codage créatif » (R4.DWeb-DI.05) et « Outillage front » : npm, yarn, PostCSS',
      'ORM en R4.DWeb-DI.08, SAÉ et stage du S4',
    ],
  },
  {
    lot: 4, titre: 'S5', fait: false,
    contenu: [
      'section « Intégrer l’IA » (R5.DWeb-DI.08, AC34.05)',
      'architecture full stack (R5.DWeb-DI.07), tests et documentation générés par l’IA',
      'IA dans la chaîne de déploiement (AC34.04), boucle UX du projet intégrateur (AC34.06)',
      'compléments : ce qui n’a plus de ressource (OWASP, CSP, RGPD, PWA, Web Workers) est gardé',
    ],
  },
  {
    lot: 5, titre: 'S6 et PAÉ', fait: false,
    contenu: [
      'R6.DWeb-DI.03 en 20 h',
      'stage final et veille passés à la démarche PAÉ (AC35 → AC31)',
    ],
  },
  {
    lot: 6, titre: 'Finitions', fait: false,
    contenu: [
      'spirales, glossaire, encadrés « Réactiver », aide-mémoire PDF, chiffres du README',
      'relecture croisée de bout en bout',
    ],
  },
];
