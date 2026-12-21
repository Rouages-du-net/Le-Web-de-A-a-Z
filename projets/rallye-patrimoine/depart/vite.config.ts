// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import basicSsl from '@vitejs/plugin-basic-ssl';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    // npm run dev -- --mode reseau : HTTPS avec un certificat de développement, pour un téléphone du réseau local
    ...(mode === 'reseau' ? [basicSsl()] : []),
    VitePWA({
      registerType: 'prompt', // l'utilisateur choisit quand passer à la nouvelle version (voir 5.7.1)
      manifest: {
        name: 'Rallye du patrimoine de Valmont',
        short_name: 'Rallye',
        description: 'Un parcours à pied dans la vieille ville, même sans réseau',
        lang: 'fr',
        start_url: '/',
        display: 'standalone',
        background_color: '#fffbeb',
        theme_color: '#7c2d12',
        icons: [
          { src: 'icone-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icone-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icone-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // tout ce que produit le build est mis en cache à l'installation : le parcours marche sans réseau
        globPatterns: ['**/*.{html,js,css,png,svg,webp}'],
      },
    }),
  ],
  server: { host: true }, // écoute aussi sur l'adresse du réseau local, affichée par npm run dev
}));
