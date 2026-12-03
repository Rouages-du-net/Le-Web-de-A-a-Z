// serveur/serveur.ts : le réseau autour de la Salle (ws, battement de cœur, sauvegarde)
import { randomUUID } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { WebSocket, WebSocketServer } from 'ws';
import { Salle, type Sauvegarde, type Sortie } from './salle.ts';
import { lireMessage } from './validation.ts';

export interface Options {
  port: number;
  latence?: number; // délai artificiel avant chaque envoi, en millisecondes
  fichier?: string | null; // sauvegarde JSON du tableau ; null : rien n'est écrit
  exemple?: string | null; // tableau de départ, lu si la sauvegarde n'existe pas encore
  origines?: string[] | null; // origines autorisées ; null : toutes (développement)
}

export function demarrerServeur({ port, latence = 0, fichier = null, exemple = null, origines = null }: Options) {
  const source = [fichier, exemple].find((f) => f && existsSync(f));
  const sauvegarde: Sauvegarde | null = source ? (JSON.parse(readFileSync(source, 'utf8')) as Sauvegarde) : null;
  const salle = new Salle(sauvegarde);
  const clients = new Map<string, WebSocket>();
  const vivants = new WeakSet<WebSocket>();

  const wss = new WebSocketServer({
    port,
    path: '/ws',
    maxPayload: 4096, // un message plus gros ferme la connexion (code 1009)
    verifyClient: ({ origin }: { origin: string }) => origines === null || origines.includes(origin),
  });

  const envoyer = (socket: WebSocket, texte: string) => {
    const partir = () => socket.readyState === WebSocket.OPEN && socket.send(texte);
    if (latence > 0) setTimeout(partir, latence);
    else partir();
  };

  const distribuer = (emetteur: string, sorties: Sortie[]) => {
    for (const { a, message } of sorties) {
      const texte = JSON.stringify(message);
      if (a === 'emetteur') {
        const socket = clients.get(emetteur);
        if (socket) envoyer(socket, texte);
      } else {
        for (const socket of clients.values()) envoyer(socket, texte);
      }
      if (fichier && message.type === 'evenement') writeFileSync(fichier, JSON.stringify(salle.exporter()));
    }
  };

  wss.on('connection', (socket) => {
    const id = randomUUID();
    clients.set(id, socket);
    vivants.add(socket);
    socket.on('pong', () => vivants.add(socket));
    socket.on('message', (donnees, binaire) => {
      const message = binaire ? null : lireMessage(donnees.toString());
      if (!message) {
        socket.close(1008, 'message invalide'); // 1008 : violation de la politique du serveur
        return;
      }
      distribuer(id, salle.traiter(id, message));
    });
    socket.on('close', () => {
      clients.delete(id);
      distribuer(id, salle.depart(id));
    });
  });

  // Battement de cœur : une connexion qui ne répond plus au ping est fermée
  const battement = setInterval(() => {
    for (const socket of clients.values()) {
      if (!vivants.has(socket)) {
        socket.terminate();
        continue;
      }
      vivants.delete(socket);
      socket.ping();
    }
  }, 10_000);

  return {
    get port(): number {
      return (wss.address() as AddressInfo).port;
    },
    /** Coupe toutes les connexions sans fermer le serveur (pour tester la reconnexion). */
    couperTout(): void {
      for (const socket of clients.values()) socket.terminate();
    },
    fermer(): Promise<void> {
      clearInterval(battement);
      for (const socket of clients.values()) socket.terminate();
      return new Promise((ok) => wss.close(() => ok()));
    },
  };
}
