import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import { satteri } from '@astrojs/markdown-satteri';
import { quizIndexPlugin } from './src/lib/quiz-index.mjs';
import { liensBasePlugin } from './src/lib/liens-base.mjs';
import { baseDepuis, editionDepuis, prefixerLien } from './src/edition.ts';
import { htaccessEdition } from './src/lib/htaccess-edition.mjs';
import { horsLigne } from './src/hors-ligne/integration.mjs';
import { HORS_LIGNE } from './src/hors-ligne/etat.mjs';
import { CHEMINS_DEPLACES, QUIZ_DEPLACES, REDIRECTIONS_HISTORIQUES } from './src/data/chemins-deplaces.ts';
import { redirectionsDepuis } from './src/lib/chemins-deplaces.ts';

// Édition et sous-chemin (voir src/edition.ts et « Éditions » dans README.md).
// Sans variable : édition courante, à la racine du site.
const edition = editionDepuis(process.env.EDITION);
const base = baseDepuis(process.env.SITE_BASE);
const avecBase = (href) => prefixerLien(href, base);

// Mesure d'audience Umami (auto-hébergé, sans cookie).
// Activée seulement si les deux variables sont définies au moment du build.
const umamiScript = process.env.PUBLIC_UMAMI_SRC; // adresse du script de l'instance Umami
const umamiWebsiteId = process.env.PUBLIC_UMAMI_WEBSITE_ID;
const siteUrl = process.env.SITE_URL || 'https://web-a-z.rouages.net';

const head = [];
if (edition.archive) {
  // Contenu dupliqué de l'édition courante : pas d'indexation par les moteurs de recherche.
  head.push({ tag: 'meta', attrs: { name: 'robots', content: 'noindex' } });
} else {
  // Site installable sur l'écran d'accueil (voir « Lire hors ligne » dans README.md)
  head.push(
    { tag: 'link', attrs: { rel: 'manifest', href: avecBase('/manifest.webmanifest') } },
    { tag: 'link', attrs: { rel: 'apple-touch-icon', href: avecBase('/icones/icone-180.png') } },
  );
}
if (umamiScript && umamiWebsiteId) {
  head.push({
    tag: 'script',
    attrs: {
      defer: true,
      src: umamiScript,
      'data-website-id': umamiWebsiteId,
      // ne compte que le site en production (pas localhost ni les préversions)
      'data-domains': new URL(siteUrl).hostname,
    },
  });
}

// Barre latérale : une partie par semestre, un groupe par chapitre.
// (autogenerate seul afficherait les noms de dossiers bruts, ex. « 01-css-avance ».)
// Un groupe peut réunir plusieurs dossiers : { label, avec: ['autre-dossier'] } (les pages de chaque
// dossier suivent leur propre `sidebar.order`, dossier après dossier).
const part = (dir, label, badge, chapters, collapsed = true) => ({
  label,
  badge,
  collapsed,
  items: [
    { slug: dir },
    ...Object.entries(chapters).map(([sub, chapitre]) => {
      const { label: chapterLabel, avec = [] } = typeof chapitre === 'string' ? { label: chapitre } : chapitre;
      return {
        label: chapterLabel,
        items: [sub, ...avec].map((d) => ({ autogenerate: { directory: `${dir}/${d}` } })),
      };
    }),
  ],
});

const sidebar = [
  { label: 'Ma progression', link: '/progression/' },
  { label: 'Suis-je prêt pour ce semestre ?', link: '/positionnement/' },
  { label: 'Lire hors ligne', link: '/lire-hors-ligne/' },
  { label: 'Prologue', items: [{ autogenerate: { directory: '00-prologue' } }] },
  part('01-fondations', '1. Les fondations', { text: 'S1', variant: 'note' }, {
    '01-comment-fonctionne-le-web': 'Comment fonctionne le web',
    '02-html-semantique': 'HTML sémantique',
    '03-css-les-bases': 'CSS : les bases',
    '04-javascript-premiers-pas': 'JavaScript : premiers pas',
    '05-heberger-son-site': 'Héberger son site',
    '06-numerique-responsable': 'Numérique responsable',
    '07-comprendre-l-ia': 'Comprendre l\'IA',
    '09-projets-du-semestre': 'Projets du semestre (SAÉ)',
  }, false),
  part('02-integration-maitrisee', "2. L'intégration maîtrisée", { text: 'S2', variant: 'tip' }, {
    '01-css-avance': 'CSS avancé (Grid, animations, responsive, positionnement, frameworks)',
    '02-typescript': 'TypeScript',
    '03-js-evenementiel': 'JavaScript événementiel (en TypeScript)',
    '04-algorithmique': 'Algorithmique',
    '05-outils-workflow': 'Outils et workflow',
    '06-cote-serveur': 'Côté serveur : modèles et données',
    '07-heberger-et-reseaux': 'Hébergement et réseaux',
    '08-gerer-des-contenus': 'Gérer des contenus (CMS)',
    '09-projets-du-semestre': 'Projets du semestre (SAÉ)',
  }),
  part('03-front-moderne', '3. Vers le front moderne', { text: 'S3', variant: 'caution' }, {
    '01-penser-en-composants': 'Penser en composants',
    '02-du-vanilla-aux-frameworks': 'Du vanilla aux frameworks',
    // R3.11 (PN 2027) : après les frameworks, dont son premier chapitre reprend le projet React,
    // et avant le serveur, pour servir dès le début aux deux SAÉ du semestre.
    '08-integration-avancee': 'Intégration avancée (accessibilité, écoconception, maquette, agents)',
    '03-serveur-et-donnees': 'Serveur et données',
    '04-structures-et-complexite': 'Structures de données et complexité',
    '05-patterns-de-conception': 'Patterns de conception',
    '06-visualiser-des-donnees': 'Visualiser des données',
    '07-heberger-un-service': 'Héberger un service, configurer un serveur web',
    '09-projets-du-semestre': 'Projets du semestre (SAÉ)',
  }),
  part('04-specialisation', '4. Spécialisation', { text: 'S4', variant: 'danger' }, {
    // PN 2027 : 4.1 = R4.DWeb-DI.07, 4.2 = R4.DWeb-DI.08, 4.3 = R4.DWeb-DI.06, 4.4 = R4.DWeb-DI.05.
    // Dossiers gardés (adresses stables) ; seuls les libellés suivent les ressources.
    '01-front-profondeur': 'Développement front (performance, outillage)',
    '02-back-profondeur': 'Développement back (services web, ORM, framework)',
    '03-deploiement': 'Déployer et sécuriser (conteneurs, DICP, authentification)',
    '04-dispositifs-interactifs': 'Dispositifs interactifs créatifs (codage créatif, 3D)',
    '05-vers-le-stage': 'Vers le stage',
    '09-projets-du-semestre': 'Projets du semestre (SAÉ)',
  }),
  part('05-autonomie-professionnelle', '5. Autonomie professionnelle', { text: 'S5', variant: 'success' }, {
    // PN 2027 : 5.1 + 5.2 = R5.DWeb-DI.07, 5.6 = R5.DWeb-DI.08, 5.8 = R5.DWeb-DI.09, 5.3 = R5.DWeb-DI.10 ;
    // 5.7 = compléments, sans ressource. Dossiers gardés (adresses stables) ; les libellés suivent
    // les ressources, et les sections suivent l'ordre des fiches du PN.
    '01-front-avance': { label: 'Architecture full stack (rendu, MVC, temps réel, authentification)', avec: ['02-back-avance'] },
    '06-integrer-l-ia': "Intégrer l'IA (modèles, contexte, agents, coûts)",
    '08-dispositifs-interactifs': 'Dispositifs interactifs (WebXR, réalité virtuelle)',
    '03-cybersecurite': 'Déploiement continu (CI/CD, tests, conteneurs, supervision)',
    '04-projet-integrateur': 'Projet intégrateur (SAÉ 5.DWeb-DI.01)',
    '05-ateliers': 'Ateliers au choix (R5.DWeb-DI.07, R5.DWeb-DI.09, R5.DWeb-DI.10)',
    '07-complements': 'Compléments (hors ressource du PN 2027)',
  }),
  part('06-vers-le-metier', '6. Vers le métier', { text: 'S6', variant: 'default' }, {
    '01-qualite-et-tests': 'Qualité et stratégie de test',
    '02-realite-augmentee': 'Réalité augmentée',
    '03-livrer-en-pro': 'Livrer en professionnel',
  }),
  // Hors programme : ni AC, ni volume horaire, ni plan de séances
  part('07-au-dela-du-programme', '7. Au-delà du programme', { text: 'Libre', variant: 'default' }, {
    '01-apprendre-et-chercher': 'Déboguer, chercher, durer',
    '02-entrer-dans-le-metier': 'Entrer dans le métier',
  }),
  { label: 'Annexes', collapsed: true, items: [{ autogenerate: { directory: 'annexes' } }] },
  // Notes, plans de séances, programme, tableau de classe (src/content/docs/enseignant/)
  { label: 'Espace enseignant', collapsed: true, items: [{ autogenerate: { directory: 'enseignant' } }] },
];

// Pages déplacées : les anciennes adresses (favoris, liens de cours) restent valables.
// Une seule table, src/data/chemins-deplaces.ts, pour ces redirections et pour la progression des
// étudiants (src/lib/progress.ts) : ajouter une page déplacée là-bas suffit.
// (clé : adresse sans le sous-chemin ; cible : adresse complète, sous-chemin compris)
const redirects = redirectionsDepuis(
  { chemins: CHEMINS_DEPLACES, quiz: QUIZ_DEPLACES },
  REDIRECTIONS_HISTORIQUES,
  avecBase,
);

export default defineConfig({
  site: siteUrl,
  base,
  redirects,
  // Sous un sous-chemin, les liens « /… » des pages MDX reçoivent le préfixe (src/lib/liens-base.mjs).
  // À la racine, le compilateur Markdown garde sa configuration par défaut.
  ...(base !== '/' && {
    markdown: { processor: satteri({ hastPlugins: [liensBasePlugin(avecBase)] }) },
  }),
  vite: {
    // quizIndexPlugin : numérote les <PredictionQuiz> de chaque page (identifiant des réponses enregistrées)
    plugins: [quizIndexPlugin(), tailwindcss()],
    // édition lue par les pages (src/edition.ts)
    // et état de la lecture hors ligne, lu par src/lib/hors-ligne.ts (« arret » : bouton d'urgence)
    define: {
      __WEB_A_Z_EDITION__: JSON.stringify(edition.id),
      __WEB_A_Z_HORS_LIGNE__: JSON.stringify(HORS_LIGNE),
    },
  },
  integrations: [
    starlight({
      title: edition.titre,
      description: 'Parcours interactif du développement web — LP-BUT MMI',
      head,
      components: {
        Head: './src/components/overrides/Head.astro',
        ThemeSelect: './src/components/overrides/ThemeSelect.astro',
        Footer: './src/components/overrides/Footer.astro',
        Banner: './src/components/overrides/Banner.astro',
      },
      // Liens des boutons d'accueil (hero) préfixés par le sous-chemin
      routeMiddleware: './src/route-middleware.ts',
      locales: {
        root: { label: 'Français', lang: 'fr' },
      },
      logo: {
        src: './src/assets/logo.svg',
        replacesTitle: false,
      },
      social: [
        { icon: 'github', label: 'GitHub', href: 'https://github.com/Rouages-du-net/Le-Web-de-A-a-Z' },
      ],
      sidebar,
      customCss: ['./src/assets/styles/custom.css'],
      // Pas de lien « Modifier cette page » dans l'édition figée : main ne contient plus son texte.
      ...(!edition.archive && {
        editLink: {
          baseUrl: 'https://github.com/Rouages-du-net/Le-Web-de-A-a-Z/edit/main/',
        },
      }),
      lastUpdated: true,
      // page 404 personnalisée dans src/pages/404.astro
      disable404Route: true,
      pagination: true,
      tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 3 },
    }),
    react(),
    // .htaccess de l'édition servie sous un sous-chemin (page 404, noindex)
    htaccessEdition({ base, archive: edition.archive }),
    // Lecture hors ligne : service worker, page de repli, liste des parties à télécharger.
    // Après starlight(), dont l'index de recherche doit déjà être écrit.
    horsLigne({ base, archive: edition.archive, sidebar }),
  ],
});
