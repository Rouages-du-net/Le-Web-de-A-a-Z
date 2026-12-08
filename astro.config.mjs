import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import { quizIndexPlugin } from './src/lib/quiz-index.mjs';

// Mesure d'audience Umami (auto-hébergé, sans cookie).
// Activée seulement si les deux variables sont définies au moment du build.
const umamiScript = process.env.PUBLIC_UMAMI_SRC; // adresse du script de l'instance Umami
const umamiWebsiteId = process.env.PUBLIC_UMAMI_WEBSITE_ID;
const siteUrl = process.env.SITE_URL || 'https://web-a-z.rouages.net';

const head = [];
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
const part = (dir, label, badge, chapters, collapsed = true) => ({
  label,
  badge,
  collapsed,
  items: [
    { slug: dir },
    ...Object.entries(chapters).map(([sub, chapterLabel]) => ({
      label: chapterLabel,
      items: [{ autogenerate: { directory: `${dir}/${sub}` } }],
    })),
  ],
});

const sidebar = [
  { label: 'Ma progression', link: '/progression/' },
  { label: 'Prologue', items: [{ autogenerate: { directory: '00-prologue' } }] },
  part('01-fondations', '1. Les fondations', { text: 'S1', variant: 'note' }, {
    '01-comment-fonctionne-le-web': 'Comment fonctionne le web',
    '02-html-semantique': 'HTML sémantique',
    '03-css-les-bases': 'CSS : les bases',
    '04-javascript-premiers-pas': 'JavaScript : premiers pas',
    '05-heberger-son-site': 'Héberger son site',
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
    '03-serveur-et-donnees': 'Serveur et données',
    '04-structures-et-complexite': 'Structures de données et complexité',
    '05-patterns-de-conception': 'Patterns de conception',
    '06-visualiser-des-donnees': 'Visualiser des données',
    '07-heberger-un-service': 'Héberger un service',
    '09-projets-du-semestre': 'Projets du semestre (SAÉ)',
  }),
  part('04-specialisation', '4. Spécialisation', { text: 'S4', variant: 'danger' }, {
    '01-front-profondeur': 'Front en profondeur',
    '02-back-profondeur': 'Back en profondeur',
    '03-deploiement': 'Serveurs et déploiement',
    '04-dispositifs-interactifs': 'Dispositifs interactifs',
    '05-vers-le-stage': 'Vers le stage',
    '09-projets-du-semestre': 'Projets du semestre (SAÉ)',
  }),
  part('05-autonomie-professionnelle', '5. Autonomie professionnelle', { text: 'S5', variant: 'success' }, {
    '01-front-avance': 'Front avancé',
    '02-back-avance': 'Back avancé',
    '03-cybersecurite': 'Hébergement et cybersécurité',
    '04-projet-integrateur': 'Projet intégrateur',
    '05-ateliers': 'Ateliers (R5.05, R5.06, R5.07)',
  }),
  part('06-vers-le-metier', '6. Vers le métier', { text: 'S6', variant: 'default' }, {
    '01-qualite-et-tests': 'Qualité et tests de bout en bout',
    '02-realite-augmentee': 'Réalité augmentée',
    '03-livrer-en-pro': 'Livrer en professionnel',
  }),
  { label: 'Annexes', collapsed: true, items: [{ autogenerate: { directory: 'annexes' } }] },
  // Notes, plans de séances, programme, tableau de classe (src/content/docs/enseignant/)
  { label: 'Espace enseignant', collapsed: true, items: [{ autogenerate: { directory: 'enseignant' } }] },
];

export default defineConfig({
  site: siteUrl,
  // Pages déplacées : les anciennes adresses (favoris, liens de cours) restent valables.
  redirects: {
    '/04-specialisation/03-deploiement/01-ci-cd/': '/05-autonomie-professionnelle/03-cybersecurite/04-ci-cd/',
    '/04-specialisation/03-deploiement/02-docker/': '/05-autonomie-professionnelle/03-cybersecurite/05-docker/',
    '/04-specialisation/03-deploiement/03-deploiement/': '/04-specialisation/03-deploiement/02-deploiement/',
  },
  vite: {
    // quizIndexPlugin : numérote les <PredictionQuiz> de chaque page (identifiant des réponses enregistrées)
    plugins: [quizIndexPlugin(), tailwindcss()],
  },
  integrations: [
    starlight({
      title: 'Le Web de A à Z',
      description: 'Parcours interactif du développement web — BUT MMI',
      head,
      components: {
        Head: './src/components/overrides/Head.astro',
        ThemeSelect: './src/components/overrides/ThemeSelect.astro',
        Footer: './src/components/overrides/Footer.astro',
      },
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
      editLink: {
        baseUrl: 'https://github.com/Rouages-du-net/Le-Web-de-A-a-Z/edit/main/',
      },
      lastUpdated: true,
      // page 404 personnalisée dans src/pages/404.astro
      disable404Route: true,
      pagination: true,
      tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 3 },
    }),
    react(),
  ],
});
