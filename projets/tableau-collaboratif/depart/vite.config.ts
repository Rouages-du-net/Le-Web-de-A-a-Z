// vite.config.ts : le navigateur parle à Vite, qui relaie /ws vers le serveur WebSocket
import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    host: true, // accessible depuis les autres machines de la salle (séance 4)
    proxy: {
      '/ws': { target: 'ws://localhost:3001', ws: true },
    },
  },
});
