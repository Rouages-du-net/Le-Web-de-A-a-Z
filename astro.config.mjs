import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: process.env.SITE_URL || 'https://le-web-de-a-a-z.vercel.app',
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [
    starlight({
      title: 'Le Web de A à Z',
      description: 'Parcours interactif du développement web — BUT MMI',
      locales: {
        root: { label: 'Français', lang: 'fr' },
      },
      logo: {
        src: './src/assets/logo.svg',
        replacesTitle: false,
      },
      social: {
        github: 'https://github.com/FF-enseignement/Le-Web-de-A-a-Z',
      },
      sidebar: [
        {
          label: 'Prologue',
          autogenerate: { directory: '00-prologue' },
        },
        {
          label: '1. Les fondations',
          badge: { text: 'S1', variant: 'note' },
          collapsed: false,
          autogenerate: { directory: '01-fondations' },
        },
        {
          label: '2. L\'intégration maîtrisée',
          badge: { text: 'S2', variant: 'tip' },
          collapsed: true,
          autogenerate: { directory: '02-integration-maitrisee' },
        },
        {
          label: '3. Vers le front moderne',
          badge: { text: 'S3', variant: 'caution' },
          collapsed: true,
          autogenerate: { directory: '03-front-moderne' },
        },
        {
          label: '4. Spécialisation',
          badge: { text: 'S4', variant: 'danger' },
          collapsed: true,
          autogenerate: { directory: '04-specialisation' },
        },
        {
          label: '5. Autonomie professionnelle',
          badge: { text: 'S5', variant: 'success' },
          collapsed: true,
          autogenerate: { directory: '05-autonomie-professionnelle' },
        },
        {
          label: 'Annexes',
          collapsed: true,
          autogenerate: { directory: 'annexes' },
        },
      ],
      customCss: ['./src/assets/styles/custom.css'],
      editLink: {
        baseUrl: 'https://github.com/FF-enseignement/Le-Web-de-A-a-Z/edit/main/',
      },
      lastUpdated: true,
      pagination: true,
      tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 3 },
    }),
    react(),
  ],
});
