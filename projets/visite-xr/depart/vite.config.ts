// vite.config.ts
import { defineConfig } from 'vite';
import basicSsl from '@vitejs/plugin-basic-ssl';

export default defineConfig({
  plugins: [basicSsl()], // certificat de développement, non reconnu : le casque vous le fera accepter
  server: { host: true }, // écoute aussi sur l'adresse du réseau local, affichée par npm run dev
});
