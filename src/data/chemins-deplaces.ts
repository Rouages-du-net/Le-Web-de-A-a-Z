// Pages déplacées de l'édition courante : une seule table pour les redirections du site
// (astro.config.mjs) et pour la progression des étudiants (src/lib/progress.ts).
//
// Quand une page change d'adresse (passage au PN 2027, lots 1 à 5), ajoutez une ligne à
// CHEMINS_DEPLACES, « ancien chemin » → « nouveau chemin » :
// - l'ancienne adresse redirige vers la nouvelle (redirections générées au build) ;
// - la page lue et les réponses aux quiz enregistrées sous l'ancien chemin (« chemin#rang »,
//   « chemin#id ») passent sous le nouveau, au chargement de la progression et à la restauration
//   d'une sauvegarde (y compris une sauvegarde de l'édition PN 2022).
//
// Règles :
// - chemins sans le sous-chemin de l'édition, avec la barre oblique finale (« /03-front-moderne/…/ ») ;
// - une page déplacée DEUX fois : ajoutez la nouvelle ligne et laissez l'ancienne (A → B, B → C) ;
//   les chaînes sont suivies, une boucle est refusée par le contrôle de la table ;
// - si le déplacement change l'ordre des quiz dans la page, ou en ajoute avant les autres, les rangs
//   ne correspondent plus : donnez un `id` aux quiz, ou ajoutez une ligne à QUIZ_DEPLACES pour un
//   identifiant précis (« ancien chemin#rang » → « nouveau chemin#id »).
// Rien n'est jamais effacé : une table vide ne change rien, et appliquer la table deux fois donne
// le même résultat qu'une seule.

/** Pages déplacées : ancien chemin → nouveau chemin. */
export const CHEMINS_DEPLACES: Record<string, string> = {
  // Lot 1 : le projet du S2 devient la SAÉ 2.01 du PN 2027 ; « SAÉ 2.03 » y désigne désormais
  // « Construire sa présence en ligne » (nouvelle page 02-sae-2-03). Même page, même quiz.
  '/02-integration-maitrisee/09-projets-du-semestre/01-sae-2-03/': '/02-integration-maitrisee/09-projets-du-semestre/01-sae-2-01/',
  // Lot 2 (S3). Pages entières déplacées, quiz dans le même ordre : les rangs restent valables.
  // - Sass et frameworks CSS ouvre la section R3.11 « Intégration avancée ».
  '/03-front-moderne/02-du-vanilla-aux-frameworks/05-sass-et-frameworks-css/': '/03-front-moderne/08-integration-avancee/01-sass-et-frameworks-css/',
  // - La configuration des serveurs web passe du S4 (R4.DWeb-DI.08 en 2022) au S3 (R3.14 en 2027).
  '/04-specialisation/03-deploiement/01-serveur-web/': '/03-front-moderne/07-heberger-un-service/03-configurer-un-serveur-web/',
  // - Les SAÉ 3.DWeb-DI.01 et 3.DWeb-DI.03 deviennent les SAÉ communes 3.01 et 3.03.
  '/03-front-moderne/09-projets-du-semestre/01-sae-3-dweb-di-01/': '/03-front-moderne/09-projets-du-semestre/01-sae-3-01/',
  '/03-front-moderne/09-projets-du-semestre/02-sae-3-dweb-di-03/': '/03-front-moderne/09-projets-du-semestre/02-sae-3-03/',
  // Lot 3 (S4). Pages entières déplacées, quiz dans le même ordre : les rangs restent valables.
  // - Authentification et sécurité web passent du back (R4.DWeb-DI.07 en 2022) à la section 4.3
  //   « Déployer et sécuriser » (R4.DWeb-DI.06 en 2027 : DICP, cryptographie, authentification).
  '/04-specialisation/02-back-profondeur/02-authentification/': '/04-specialisation/03-deploiement/05-authentification-et-sessions/',
  '/04-specialisation/02-back-profondeur/04-securite/': '/04-specialisation/03-deploiement/06-securite-web/',
  // - Les services web au-delà de REST quittent le back du S3 (R3.DWeb-DI.13 2027 n'en parle plus)
  //   pour le back du S4 (R4.DWeb-DI.08 2027 : « services web : objectifs, normes, API REST »).
  '/03-front-moderne/03-serveur-et-donnees/03-au-dela-rest/': '/04-specialisation/02-back-profondeur/07-au-dela-rest/',
  // Lot 4 (S5). Pages entières déplacées, quiz dans le même ordre : les rangs restent valables.
  // - Sans ressource au PN 2027 (ni R5.DWeb-DI.07 à 10, ni R4.DWeb-DI.06) : section 5.7 « Compléments ».
  '/05-autonomie-professionnelle/01-front-avance/02-pwa/': '/05-autonomie-professionnelle/07-complements/01-pwa/',
  '/05-autonomie-professionnelle/01-front-avance/03-accessibilite-avancee/': '/05-autonomie-professionnelle/07-complements/02-accessibilite-avancee/',
  '/05-autonomie-professionnelle/01-front-avance/04-optimisation-bundle/': '/05-autonomie-professionnelle/07-complements/03-optimisation-bundle/',
  '/05-autonomie-professionnelle/01-front-avance/07-web-workers-et-cartes/': '/05-autonomie-professionnelle/07-complements/04-web-workers-et-cartes/',
  '/05-autonomie-professionnelle/01-front-avance/08-publier-un-composant/': '/05-autonomie-professionnelle/07-complements/05-publier-un-composant/',
  '/05-autonomie-professionnelle/03-cybersecurite/01-owasp/': '/05-autonomie-professionnelle/07-complements/06-owasp/',
  '/05-autonomie-professionnelle/03-cybersecurite/02-https-cors-csp/': '/05-autonomie-professionnelle/07-complements/07-https-cors-csp/',
  '/05-autonomie-professionnelle/03-cybersecurite/03-rgpd/': '/05-autonomie-professionnelle/07-complements/08-rgpd/',
  // - Les dispositifs interactifs quittent le front avancé de 2022 pour leur section (R5.DWeb-DI.09).
  '/05-autonomie-professionnelle/01-front-avance/05-graphismes-interactifs/': '/05-autonomie-professionnelle/08-dispositifs-interactifs/01-graphismes-interactifs/',
  '/05-autonomie-professionnelle/01-front-avance/06-tp-realite-virtuelle/': '/05-autonomie-professionnelle/08-dispositifs-interactifs/02-tp-realite-virtuelle/',
  // - La double authentification (« 2FA ») est un item de R5.DWeb-DI.07, l'architecture full stack.
  //   Le quiz du HMAC, descendu au S4 au lot 3, garde sa ligne dans QUIZ_DEPLACES ; `totp-relais` suit la page.
  '/05-autonomie-professionnelle/03-cybersecurite/07-cryptographie-et-authentification/': '/05-autonomie-professionnelle/02-back-avance/06-authentification-forte/',
  // - Les tests de bout en bout passent du S6 au S5 : R5.DWeb-DI.10 « Automatisation de l'exécution des
  //   tests backend et frontend (E2E) » (décision D5 de docs/pn-2027/00-synthese.md).
  '/06-vers-le-metier/01-qualite-et-tests/01-tests-de-bout-en-bout/': '/05-autonomie-professionnelle/03-cybersecurite/10-tests-de-bout-en-bout/',
};

/** Quiz dont l'identifiant change autrement que par le chemin de sa page : ancien id → nouvel id. */
export const QUIZ_DEPLACES: Record<string, string> = {
  // Lot 3 (S4) : l'introduction aux conteneurs et la cryptographie descendent du S5 au S4
  // (R4.DWeb-DI.06 2027) avec les quiz qui les illustrent ; les quiz restés au S5 reçoivent un id.
  '/05-autonomie-professionnelle/03-cybersecurite/05-docker/#0': '/04-specialisation/03-deploiement/03-conteneurs-introduction/#cache-des-couches',
  '/05-autonomie-professionnelle/03-cybersecurite/05-docker/#1': '/04-specialisation/03-deploiement/03-conteneurs-introduction/#port-hote-conteneur',
  '/05-autonomie-professionnelle/03-cybersecurite/05-docker/#2': '/05-autonomie-professionnelle/03-cybersecurite/05-docker/#compose-localhost',
  '/05-autonomie-professionnelle/03-cybersecurite/07-cryptographie-et-authentification/#hmac-corps-reserialise': '/04-specialisation/03-deploiement/04-dicp-et-cryptographie/#hmac-corps-reserialise',
};

/**
 * Redirections antérieures au passage au PN 2027 (pages déplacées en 2026). Elles restent des
 * redirections du site, mais ne sont pas appliquées à la progression : les quiz de ces pages ont
 * changé de rang lors du déplacement, et les réponses de l'époque ont été rattachées autrement.
 */
export const REDIRECTIONS_HISTORIQUES: Record<string, string> = {
  '/04-specialisation/03-deploiement/01-ci-cd/': '/05-autonomie-professionnelle/03-cybersecurite/04-ci-cd/',
  '/04-specialisation/03-deploiement/02-docker/': '/05-autonomie-professionnelle/03-cybersecurite/05-docker/',
  '/04-specialisation/03-deploiement/03-deploiement/': '/04-specialisation/03-deploiement/02-deploiement/',
};
