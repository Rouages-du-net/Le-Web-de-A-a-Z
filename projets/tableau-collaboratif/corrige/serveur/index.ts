// serveur/index.ts : npm run serveur (ou npm run serveur:lent pour 800 ms de latence)
import { demarrerServeur } from './serveur.ts';

const argument = (nom: string) => {
  const i = process.argv.indexOf(`--${nom}`);
  return i === -1 ? undefined : process.argv[i + 1];
};

const port = Number(argument('port') ?? 3001);
const latence = Number(argument('latence') ?? 0);
const origines = process.env.ORIGINES ? process.env.ORIGINES.split(',') : null;

demarrerServeur({ port, latence, fichier: 'tableau.json', exemple: 'exemple.json', origines });
console.log(`Serveur WebSocket sur ws://localhost:${port}/ws` + (latence ? ` (latence ${latence} ms)` : ''));
if (!origines) console.log('Toutes les origines sont acceptées : définissez ORIGINES en production.');
