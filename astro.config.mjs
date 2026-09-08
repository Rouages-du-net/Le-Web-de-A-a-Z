import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://le-web-de-a-a-z.vercel.app',
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [
    starlight({
      title: 'Le Web de A à Z',
      description: 'Parcours interactif du développement web — BUT MMI',
      defaultLocale: 'fr',
      locales: {
        fr: { label: 'Français', lang: 'fr' },
      },
      logo: {
        src: './src/assets/logo.svg',
        replacesTitle: false,
      },
      social: [
        { icon: 'github', label: 'GitHub', href: 'https://github.com/VOTRE-COMPTE/le-web-de-a-a-z' },
      ],
      sidebar: [
        {
          label: 'Prologue',
          items: [
            { label: 'Comment utiliser ce livre', slug: '00-prologue/01-comment-utiliser' },
            { label: 'Philosophie pédagogique', slug: '00-prologue/02-philosophie-pedagogique' },
            { label: 'Carte du parcours', slug: '00-prologue/03-carte-du-parcours' },
            { label: 'Apprendre avec l\'IA', slug: '00-prologue/04-apprendre-avec-ia' },
          ],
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
        baseUrl: 'https://github.com/VOTRE-COMPTE/le-web-de-a-a-z/edit/main/',
      },
      lastUpdated: true,
      pagination: true,
      tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 3 },
    }),
    react(),
  ],
});
