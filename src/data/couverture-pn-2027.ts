// Couverture des apprentissages critiques du PN 2027 par le livre, dans son état actuel.
// Les chapitres sont ceux de l'arborescence actuelle (numéros partie.groupe.chapitre) ; les
// rattachements viennent des analyses de docs/pn-2027/ (01-competences-et-cadre.md § 2.4 à 2.6,
// 02-s1-s2.md, 03-dwebdi-s3-s6.md), vérifiés sur les pages.
//
// État :
// - couvert : le livre enseigne ce que l'AC demande (le rattachement explicite dans les pages,
//   par le composant <AC>, se fait lot par lot) ;
// - partiel : une partie de l'AC est enseignée ; `aFaire` dit ce qui manque et qui le porte
//   (une autre ressource du PN, ou un lot s'il en restait un) ;
// - a-venir : rien encore, le lot indiqué l'écrira (plus aucun AC dans cet état depuis le lot 6) ;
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
    chapitres: '0.4 Apprendre avec l’IA (« Comment un modèle de langage produit une réponse », « Où les modèles se trompent encore ») · 0.5 Installer son poste (« Configurer un assistant IA dans l’éditeur », tableau daté « Les familles d’outils IA du développeur ») · 2.6.1 Un premier serveur (« Documenter son code avec l’IA, puis vérifier ») · activités IA des parties 1 et 2 (1.1.3, 1.2.2, 1.2.5, 1.4.5, 2.3.4, 2.6.1) · séances IN12 (R1.10), I5 (R2.11) et SV5 (R2.12) · 0.6 Le PAÉ (« L’IA et le PAÉ » : le journal de décisions comme trace) · prolongé au S3 par 3.8.4 De la maquette au composant (code généré relu de façon critique) et 3.8.5 Piloter un agent de code · grilles des SAÉ 1.05 et 2.01 (déclaration d’usage et journal notés) · revues de diff d’agent en 2.5.2 et 2.5.3',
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
    chapitres: '2.8 Construire avec des outils métiers : CMS, no-code, low-code · 2.8.1 WordPress en local (migration comprise) · 2.8.2 Personnaliser un thème · SAÉ 2.03 Construire sa présence en ligne · SAÉ 1.05 (encadré « Et un outil métier ? ») · SAÉ 2.03 (IA comparée comme outil métier, critère de la grille)',
  },
  // ── C4 Développer, niveau 2 ──
  {
    code: 'AC24.01', etat: 'couvert',
    chapitres: '2.1.3 Responsive design · 3.8 Intégration avancée (3.8.1 Sass et frameworks CSS · 3.8.2 Auditer et corriger avec le RGAA · 3.8.3 Écoconcevoir une interface · 3.8.4 De la maquette au composant) · 3.6.2 Graphiques interactifs · 3.7.1 Installer un service web · SAÉ 3.01 et 3.03 · 4.1.2 Performance front-end (mesure, requêtes, chargement différé) · 4.1.6 Outillage front (npm, PostCSS, Sass en rappel) · SAÉ 4.DWeb-DI.01 (budget de performance)',
  },
  {
    code: 'AC24.02', etat: 'couvert',
    chapitres: '3.1.4 Objets et classes · 3.3.7 Modéliser une interface : automates, états et transitions, UML · 3.4 Structures de données et complexité · 3.5 Patterns de conception · 3.3.6 Un back office · SAÉ 3.01 (diagramme d’états et choix d’architecture) · 4.2.1 Architecture serveur (découverte des patrons) · 4.2.5 Un framework serveur complet · 4.2.6 XML et services web (adaptateur) · SAÉ 4.DWeb-DI.01 et 4.DWeb-DI.02',
  },
  {
    code: 'AC24.03', etat: 'couvert',
    chapitres: '3.3.1 Comprendre le back-end (contrôleur et route) · 3.3.5 Sessions, cookies et droits d’accès (rôles) · 3.3.6 Un back office · 3.7.3 Configurer un serveur web (cookies et sessions côté serveur) · SAÉ 3.01 · 4.2.1 Architecture serveur · 4.2.3 ORM et bases relationnelles · 4.2.5 Un framework serveur complet · 4.2.6 XML et services web · 4.2.7 Au-delà de REST · SAÉ 4.DWeb-DI.01 (back office producteurs)',
  },
  {
    code: 'AC24.04', etat: 'couvert',
    chapitres: '3.1.3 Communication entre composants · 3.2.4 État global · 3.2.6 Audio et vidéo sur mesure · 3.5.4 Patterns de comportement · 3.6 Visualiser des données · SAÉ 3.03 · 4.1.1 State management avancé · 4.4 Dispositifs interactifs créatifs (pour la SAÉ 4.DWeb-DI.02)',
  },
  {
    code: 'AC24.05', etat: 'couvert',
    chapitres: '3.8.4 De la maquette au composant · 3.8.5 Piloter un agent de code (tâches à confier, spécification, AGENTS.md, relecture du diff, garde-fous, mesure) · activités IA de 3.8.2, 3.8.3 et 3.3.7 · activités IA des parties 3 et 4 (niveaux de supervision « Prouver par les tests » et « Spécifier et superviser un agent ») · SAÉ 3.01 (journal des usages de l’IA) · 4.1.3 Tests front-end (« Générer des tests avec l’IA ») · 4.1.6 Outiller un projet front (dépendances proposées par l’IA, vérifiées) · SAÉ 4.DWeb-DI.01 et 4.DWeb-DI.02 (agent supervisé sur une branche, charte AGENTS.md, journal ; grilles et traces pour le PAÉ 4.14) · 0.6 Le PAÉ (« L’IA et le PAÉ ») · revues de diff d’agent en 3.8.4, 3.8.5, 4.2.3 et 4.3.6 · grilles des SAÉ 3.01 (AGENTS.md, diff relu et tracé), 4.DWeb-DI.01 et 4.DWeb-DI.02 (oral et modification en direct sur une partie générée)',
  },
  {
    code: 'AC24.06', etat: 'couvert',
    chapitres: '3.7.1 Installer un service web · 3.7.2 Nom de domaine et DNS · 3.7.3 Configurer un serveur web (ancien 4.3.1) · 4.3 Déployer et sécuriser (4.3.2 Déployer une application · 4.3.3 Conteneurs · 4.3.4 DICP et cryptographie · 4.3.5 Authentification et sessions · 4.3.6 Sécurité web fondamentale)',
  },
  // ── C4 Développer, niveau 3 ──
  {
    code: 'AC34.01', etat: 'couvert',
    chapitres: '5.1.1 SSR, SSG, ISR · 5.2.1 WebSockets · 5.2.4 MVC et patrons · 5.3.10 Tests de bout en bout · 6.1.2 Stratégie de test (tests du front, repris sur le projet de l’étudiant) · ateliers 11 Composants natifs et 12 Application collaborative · compléments 5.7.1 PWA, 5.7.3 Optimisation bundle, 5.7.4 Web Workers et cartographie, 5.7.5 Publier un composant',
  },
  {
    code: 'AC34.02', etat: 'couvert',
    chapitres: '4.2.5 Un framework serveur complet · 5.2.1 à 5.2.4 WebSockets, microservices, tâches asynchrones, MVC et patrons · 5.2.6 Authentification forte · 6.3.1 Microservices et livraison · ateliers 21 et 22 (23 en complément)',
  },
  {
    code: 'AC34.03', etat: 'couvert',
    chapitres: '4.4 Dispositifs interactifs · 5.8.1 Graphismes interactifs · 5.8.2 TP réalité virtuelle · 6.2.1 Réalité augmentée avec WebXR · « 3D, jeux vidéo » de R6.DWeb-DI.03 par renvoi à 4.4.3, 5.8.1 et à l’atelier 31 (séance R4 du plan du S6) · ateliers 12, 31 à 35 (35 : application mobile, « applications pour mobile » de R5.DWeb-DI.09) (13 en complément)',
  },
  {
    code: 'AC34.04', etat: 'couvert',
    chapitres: '5.2.5 Tests et documentation générés par l’IA · 5.3.4 Intégration et déploiement continus · 5.3.8 L’IA dans la chaîne de livraison (dont MCP : outils combinés à un agent) · 5.3.10 Tests de bout en bout (tests générés, mis à l’épreuve) · 5.4.1 De l’idée au déploiement (agents dans le projet) · 0.6 Le PAÉ (« L’IA et le PAÉ ») · 6.1.2 Stratégie de test (tests spécifiés avant d’être générés) · 6.3.1 Microservices et livraison (livraison continue, contrat spécifié avant le code) · revue de diff d’un workflow en 5.3.8 · barème du projet intégrateur 5.4.1 (2 points de l’oral : combinaison d’outils et ce qui n’est pas délégué)',
  },
  {
    code: 'AC34.05', etat: 'couvert',
    chapitres: '5.6.1 Choisir un modèle d’IA · 5.6.2 Modèle distant ou local · 5.6.3 Enrichir le contexte : documents, outils et agents · 5.6.4 Confidentialité et coûts d’un modèle d’IA · atelier 34 Captation du mouvement (modèle de vision embarqué) · 6.3.2 Réussir le stage (traces pour le PAÉ 6.14 si la mission intègre un modèle) · revue de diff d’une route d’assistant en 5.6.4 ; pas de chapitre au S6, R6.DWeb-DI.03 renvoie à 5.6',
  },
  {
    code: 'AC34.06', etat: 'couvert',
    chapitres: '4.1.2 Performance front-end · 5.1.1 SSR, SSG, ISR · 5.4.0 La boucle UX du projet (mesurer, tester, itérer) · 5.8.2 TP réalité virtuelle (test utilisateur) · 5.3.6 Surveiller en production · 5.3.9 Médias lourds et SaaS · 6.1.2 Stratégie de test (tests d’accessibilité et visuels) · 6.2.1 Réalité augmentée (support et repli) · 6.3.1 Microservices et livraison (objectifs de service) · atelier 35 Application mobile (hors ligne, batterie, accessibilité mobile, mesurés sur téléphone) · compléments 5.7.1 PWA, 5.7.2 Accessibilité avancée',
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
  { code: 'AC11.05', etat: 'partiel', chapitres: '2.5.2 Travail collaboratif · SAÉ 1.05, SAÉ 2.01 et SAÉ 2.03 (livrables, jalons, journal de décisions, traces pour les PAÉ 1.14, 2.14 et 2.11)', aFaire: 'la gestion de projet proprement dite relève des ressources de Concevoir' },
  { code: 'AC11.06', etat: 'hors-perimetre', chapitres: '— (PPP)' },
  { code: 'AC21.01', etat: 'partiel', chapitres: 'sujet de SAÉ 4.DWeb-DI.01 (enquête de terrain)', aFaire: 'la méthode d’enquête relève de R4.03 Design d’expérience' },
  { code: 'AC21.02', etat: 'partiel', chapitres: 'sujets de SAÉ 3.01 et 4.DWeb-DI.01 (parcours, maquettes, ADR)', aFaire: 'le cahier des charges UX relève de R3.03 et R4.03' },
  { code: 'AC21.03', etat: 'partiel', chapitres: 'sujet de SAÉ 3.01 (maquette interactive et premier test) · 3.3.7 Modéliser une interface · 4.4.2 Entrées et capteurs · SAÉ 4.DWeb-DI.01 (test utilisateurs sur le système fonctionnel) · SAÉ 4.DWeb-DI.02 (prototype papier, test) · 5.4.0 La boucle UX du projet (protocole de test à cinq personnes) · 5.8.2 TP réalité virtuelle', aFaire: 'la méthode de prototypage et de test relève de R3.03 et R4.03 (Design d’expérience) ; le livre en donne la pratique dans les projets' },
  { code: 'AC21.04', etat: 'couvert', chapitres: '4.5.1 Travailler en agile · 4.5.2 Arriver sur un projet · 2.5.2 Travail collaboratif · 5.3.4 Intégration et déploiement continus' },
  { code: 'AC21.05', etat: 'partiel', chapitres: '5.7.8 RGPD et données personnelles (complément) · 5.6.4 Confidentialité et coûts (RGPD et règlement européen sur l’IA) · 4.5.2 Arriver sur un projet · SAÉ 4.DWeb-DI.01 (pages juridiques, allergènes)', aFaire: 'droit du numérique côté données seulement ; droit d’auteur et contrats hors périmètre' },
  { code: 'AC21.06', etat: 'partiel', chapitres: '4.5.2 Arriver sur un projet (réseau, codes écrits)', aFaire: 'la connaissance d’un secteur économique relève de R4.02 et du PPP' },
  { code: 'AC31.01', etat: 'partiel', chapitres: 'sujets de SAÉ 3.01 et 4.DWeb-DI.01 (recommandations) · 5.4.0 La boucle UX du projet (recherche légère, test à cinq personnes, problèmes classés)', aFaire: 'la recommandation ergonomique elle-même relève de R5.05 et R5.06 (Design d’expérience) ; le livre en fait la pratique dans le projet intégrateur' },
  { code: 'AC31.02', etat: 'couvert', chapitres: '5.4.0 La boucle UX du projet (prototyper, mesurer avant et après, itérer) · 5.4.1 De l’idée au déploiement · 4.5.1 Travailler en agile (itérations)' },
  { code: 'AC31.03', etat: 'couvert', chapitres: '5.4.0 La boucle UX du projet (user flows traduits en critères d’acceptation et en tickets) · 4.5.1 Travailler en agile (récits, critères d’acceptation) · 6.3.1 Microservices et livraison (contrats)' },
  { code: 'AC31.04', etat: 'partiel', chapitres: '5.4.4 Présenter et défendre son projet · R5.DWeb-DI.09 (séance DI10 : présenter le dispositif comme une offre ; atelier 35 : fiche d’offre et coût des magasins d’applications) · 6.3.2 Réussir le stage de fin de cursus (proposition argumentée et défendue, traces pour le PAÉ 6.11)', aFaire: 'le volet entrepreneurial relève de R5.03 et R6.01' },
  { code: 'AC31.05', etat: 'couvert', chapitres: '5.4.1 De l’idée au déploiement · 4.5.1 Travailler en agile · 6.1.2 Stratégie de test (le plan de test comme outil de pilotage) · 6.3.2 Réussir le stage de fin de cursus (cadrage, point hebdomadaire, arbitrages)' },
  { code: 'AC31.06', etat: 'couvert', chapitres: '2.5.3 Accessibilité WCAG · 4.1.2 Performance · 4.1.3 Tests · 4.3.6 Sécurité · 5.2.6 Authentification forte · 5.3.6 Surveiller en production · 5.3.10 Tests de bout en bout · 5.4.2 Documentation · 6.1.2 Stratégie de test · 6.3.1 Microservices et livraison (contrats, observabilité) · 6.3.2 Réussir le stage de fin de cursus (définition de terminé, preuves de qualité)' },
  // ── C2 Communiquer et C3 Créer : seuls les AC auxquels le livre touche ──
  { code: 'AC22.03', etat: 'couvert', chapitres: '4.1.5 SEO pour développeurs (rattaché à Communiquer : la part technique du référencement) · 3.7.1 Installer un service web · SAÉ 3.01 (référencement, avec R3.06) · SAÉ 4.DWeb-DI.01 (pages référençables) · 5.1.1 SSR, SSG, ISR' },
  { code: 'AC22.02', etat: 'hors-perimetre', chapitres: 'sujet de SAÉ 4.DWeb-DI.02 (légende, scénario et story-board, avec R4.04)' },
  { code: 'AC22.06', etat: 'hors-perimetre', chapitres: 'sujets de SAÉ 4.DWeb-DI.01 et 4.DWeb-DI.02 (revue de sprint et pitch en anglais, avec R4.01)' },
  { code: 'AC12.03', etat: 'couvert', chapitres: '1.7.2 Apprendre à partir de données (biais, hallucinations) · 1.7.3 Créer avec l’IA (critiquer un texte généré, déclarer)' },
  { code: 'AC12.05', etat: 'partiel', chapitres: '1.6.2 Mesurer et réduire l’empreinte d’un projet (une proposition de valeur honnête)', aFaire: 'la proposition de valeur elle-même relève des ressources de communication et de marketing' },
  { code: 'AC12.06', etat: 'partiel', chapitres: '1.7.3 Créer avec l’IA (corriger et réécrire un communiqué)', aFaire: 'l’écriture et la production éditoriales relèvent des ressources de communication' },
  { code: 'AC13.06', etat: 'couvert', chapitres: '1.7.3 Créer avec l’IA (critiquer une image, un son, une vidéo ; mentions)' },
  { code: 'AC13.05', etat: 'couvert', chapitres: '1.2.5 Images, audio et vidéo · 1.6.2 Mesurer et réduire l’empreinte d’un projet (une vidéo, quatre supports) · 3.8.1 Sass et frameworks CSS (srcset, LCP)' },
  { code: 'AC23.01', etat: 'hors-perimetre', chapitres: 'sujet de SAÉ 3.03 (iconographie, déclinaison de la charte)' },
  { code: 'AC23.02', etat: 'partiel', chapitres: '4.4.1 Un mini-jeu en Canvas (la machine à états comme scénario) · 4.4.4 Codage créatif · sujet de SAÉ 4.DWeb-DI.02 (scénario, story-board)', aFaire: 'l’écriture et la scénarisation relèvent de l’équipe de création et de R4.04' },
  { code: 'AC23.03', etat: 'partiel', chapitres: 'sujet de SAÉ 3.03 (déclinaison multisupport) · 4.4.2 Entrées et capteurs (interface déclinée selon le support) · 4.4.4 Codage créatif · 4.1.4 Design systems (complément)', aFaire: 'le prototypage d’interface relève de R3.08 et de l’équipe de création' },
  { code: 'AC23.04', etat: 'partiel', chapitres: '4.4.1 Un mini-jeu en Canvas (sons, animations) · 4.4.3 Premiers pas en 3D · 4.4.4 Codage créatif · sujets de SAÉ 3.03 et 4.DWeb-DI.02 (éléments réalisés ou générés par IA, déclarés)', aFaire: 'la production graphique et sonore relève de l’équipe de création' },
  { code: 'AC23.05', etat: 'couvert', chapitres: '3.6.1 Des données aux indicateurs · 3.6.2 Graphiques interactifs · SAÉ 3.03' },
  { code: 'AC23.06', etat: 'partiel', chapitres: '4.4.4 Codage créatif · sujets de SAÉ 3.03 (pistes graphiques explorées avec une IA) et 4.DWeb-DI.02 (charte IA)', aFaire: 'la démarche artistique avec l’IA relève de l’équipe de création' },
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
      'projet du S2 renuméroté en SAÉ 2.01 (conception, test utilisateur), fiche SAÉ 2.03 « Construire sa présence en ligne », encarts PAÉ 1.14, 2.14 et 2.11',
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
      'SAÉ 3.01 et 3.03 renommées et recodées, encarts PAÉ 3.14, 3.11 et 3.13',
      'AC de la partie 3 cités par le composant <AC> ; sujets d’épreuve du S3 renommés ou annotés',
    ],
  },
  {
    lot: 3, titre: 'S4', fait: true,
    contenu: [
      'codes des ressources et plans de séances (R4.DWeb-DI.05 à R4.DWeb-DI.08), heures et TP du PN',
      'section « Déployer et sécuriser » (R4.DWeb-DI.06) : conteneurs, DICP et cryptographie ; authentification et sécurité web déplacées du back',
      'chapitres « Codage créatif » (R4.DWeb-DI.05) et « Outillage front » : npm, yarn, PostCSS (R4.DWeb-DI.07)',
      'services web au-delà de REST déplacés du S3 en R4.DWeb-DI.08 ; patrons en découverte, ORM et gestionnaire de paquets',
      'écoconception allégée (renvoi au S3), tests, design systems et SEO rattachés à la SAÉ, en compléments ou à Communiquer',
      'SAÉ 4.DWeb-DI.01 et 4.DWeb-DI.02 recodées, encarts PAÉ 4.14, 4.11 et 4.13',
      'AC de la partie 4 cités par le composant <AC> ; sujets d’épreuve du S4 renommés ou annotés',
    ],
  },
  {
    lot: 4, titre: 'S5', fait: true,
    contenu: [
      'codes des ressources et plans de séances (R5.DWeb-DI.07 à R5.DWeb-DI.10), heures et TP du PN',
      'section « Intégrer l’IA » (R5.DWeb-DI.08, AC34.05) : choisir un modèle, distant ou local, contexte et agents, confidentialité et coûts',
      'architecture full stack (R5.DWeb-DI.07) : MVC et patrons, tests et documentation générés par l’IA, authentification forte déplacée de la cybersécurité',
      'déploiement continu (R5.DWeb-DI.10) : IA dans la chaîne de livraison (AC34.04), médias lourds et SaaS, tests de bout en bout venus du S6',
      'dispositifs interactifs (R5.DWeb-DI.09) en section propre, TP de réalité virtuelle resserré',
      'compléments : ce qui n’a plus de ressource (PWA, accessibilité avancée, bundle, Web Workers, publier un composant, OWASP, CSP, RGPD) est gardé',
      'SAÉ 5.DWeb-DI.01 recodée, boucle UX du projet intégrateur (AC31.01 à AC31.03, AC34.06), encarts PAÉ 5.11 et 5.14',
      'AC de la partie 5 cités par le composant <AC> ; sujets d’épreuve du S5 renommés ou annotés',
    ],
  },
  {
    lot: 5, titre: 'S6 et PAÉ', fait: true,
    contenu: [
      'code de la ressource et plan de séances (R6.DWeb-DI.03, 20 h sans TP) ; préparation du stage et atelier PAÉ décrits à part, sur les heures de la SAÉ et du PAÉ',
      '« 3D, jeux vidéo » couvert par renvoi (4.4.3, 5.8.1, atelier 31)',
      'stage final : PAÉ 6.11 et 6.14, cinq critères, qui/quand/quoi/où puis pourquoi/comment, distinction avec le portfolio de présentation ; AC d’Entreprendre du PN 2022 remplacés par AC31.04 à AC31.06',
      'page de prologue « Le PAÉ : des traces aux preuves », renvois depuis les encarts PAÉ des SAÉ, les introductions de partie et la veille',
      'AC de la partie 6 cités par le composant <AC> ; carte du parcours, spirales, glossaire',
    ],
  },
  {
    lot: 6, titre: 'Finitions', fait: true,
    contenu: [
      'spirales et glossaire complétés des chapitres des lots 2 à 5 ; encadrés « Réactiver » des groupes 3.8, 5.6 et 5.8',
      'aide-mémoire PDF (boîte à outils) recalés sur la structure 2027 ; chiffres du README et des cartes de l’accueil, comptés par script',
      'contrôle des codes d’AC dans la CI (`check:ac --strict`) ; codes du PN 2022 cités à dessein balisés comme tels',
      'contrôle des numéros de chapitre cités en texte (`check:numeros`), lui aussi dans la CI',
      'sujets d’épreuve refaits au PN 2027 (R3.11, nouveau ; R3.DWeb-DI.12, R3.DWeb-DI.13, R3.14 ; R4.DWeb-DI.06 à 08 ; R5.DWeb-DI.07 et 10) et grilles de production (R5.DWeb-DI.08, R6.DWeb-DI.03) ; restent le projet court de R5.DWeb-DI.07 à recentrer, R4.DWeb-DI.05 sans sujet, les sujets S1-S2 non revus',
      'relecture croisée de bout en bout ; encarts PAÉ de Concevoir ajoutés aux SAÉ (2.11, 3.11, 4.11)',
    ],
  },
];
