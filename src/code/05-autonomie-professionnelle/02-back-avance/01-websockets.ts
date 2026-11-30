// Code des exemples interactifs de la page `05-autonomie-professionnelle/02-back-avance/01-websockets.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Simulation de chat — pattern message (sans serveur) */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>💬 Chat simulé</h1>
  <p class="note">Simulation locale — en vrai, les messages transiteraient par un serveur WebSocket.</p>
  <div id="messages" role="log" aria-label="Messages du chat"></div>
  <form id="form">
    <label for="input" class="visuellement-cache">Votre message</label>
    <input type="text" id="input" placeholder="Votre message…" autocomplete="off" required>
    <button type="submit">Envoyer</button>
  </form>
  <script src="script.ts"></script>
</body>
</html>`,
    '/styles.css': `body { font-family: system-ui, sans-serif; max-width: 30rem; margin: 2rem auto; padding: 0 1rem; background: #f8fafc; }
.note { font-size: 0.8rem; color: #475569; font-style: italic; }
.visuellement-cache { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
#messages { height: 250px; overflow-y: auto; border: 1px solid #e2e8f0; border-radius: 8px; padding: 0.75rem; background: white; margin-bottom: 0.75rem; }
.msg { padding: 0.4rem 0.75rem; margin-bottom: 0.4rem; border-radius: 12px; max-width: 80%; }
.msg.user { background: #2563eb; color: white; margin-left: auto; text-align: right; }
.msg.bot { background: #e2e8f0; }
.msg .author { font-size: 0.75rem; opacity: 0.9; }
form { display: flex; gap: 0.5rem; }
input { flex: 1; padding: 0.6rem; border: 1px solid #cbd5e1; border-radius: 8px; }
button { padding: 0.6rem 1rem; background: #2563eb; color: white; border: none; border-radius: 8px; cursor: pointer; }`,
    '/script.ts': `const messagesDiv = document.querySelector<HTMLDivElement>('#messages')!;
const form = document.querySelector<HTMLFormElement>('#form')!;
const input = document.querySelector<HTMLInputElement>('#input')!;

interface Bot {
  name: string;
  messages: string[];
}

// Simulation de messages d'autres utilisateurs
const bots: Bot[] = [
  { name: 'Alice', messages: ['Salut !', 'Ça va ?', 'Cool le chat !', 'JS c\\'est top'] },
  { name: 'Bob', messages: ['Hello', 'Qui est là ?', 'Bien joué', '👍'] },
];

function addMessage(text: string, author: string, isUser = false): void {
  const div = document.createElement('div');
  div.className = 'msg ' + (isUser ? 'user' : 'bot');
  // textContent et non innerHTML : un message ne doit jamais pouvoir injecter du HTML (XSS)
  const authorDiv = document.createElement('div');
  authorDiv.className = 'author';
  authorDiv.textContent = author;
  div.append(authorDiv, text);
  messagesDiv.appendChild(div);
  messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;

  // Mon message
  addMessage(text, 'Moi', true);
  input.value = '';

  // Simulation : un bot répond après 0,5 à 2 s
  const bot = bots[Math.floor(Math.random() * bots.length)];
  const delay = 500 + Math.random() * 1500;
  setTimeout(() => {
    const msg = bot.messages[Math.floor(Math.random() * bot.messages.length)];
    addMessage(msg, bot.name);
  }, delay);
});

addMessage('Bienvenue dans le chat !', 'Système');`
};

/** Combien d'utilisateurs reçoivent le message ? */
export const quiz1 = `// 50 utilisateurs sont connectés au chat
// Alice envoie un message
// Le serveur fait : io.emit('chat:message', msg)`;

/** Que se passe-t-il à la deuxième ligne ? */
export const quiz2 = `const ws = new WebSocket('wss://exemple.fr/chat');
ws.send(JSON.stringify({ type: 'bonjour' }));

ws.onopen = () => {
  console.log('connecté, readyState =', ws.readyState);
};`;

/** Reconnexion avec backoff exponentiel — serveur simulé */
export const playground2: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Connexion temps réel simulée</h1>
  <p class="note">FauxWebSocket imite l'API du navigateur (readyState, onopen, onmessage, onclose).
  Aucun vrai serveur : des setTimeout jouent son rôle.</p>
  <p>État : <strong id="etat">…</strong></p>
  <div class="actions">
    <button id="couper" type="button">Couper le réseau</button>
    <button id="panne" type="button">Serveur en panne : non</button>
    <button id="fermer" type="button">Fermer proprement</button>
  </div>
  <ol id="journal"></ol>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body { font-family: system-ui, sans-serif; max-width: 40rem; margin: 0 auto; padding: 1rem; color: #1f2937; }
h1 { font-size: 1.2rem; margin: 0 0 0.5rem; }
.note { font-size: 0.85rem; color: #475569; }
.actions { display: flex; flex-wrap: wrap; gap: 0.5rem; }
button { font: inherit; padding: 0.4rem 0.8rem; cursor: pointer; }
#journal { font-family: ui-monospace, monospace; font-size: 0.8rem; max-height: 16rem; overflow-y: auto; background: #f8fafc; border: 1px solid #e2e8f0; padding: 0.5rem 0.5rem 0.5rem 2.5rem; }
.erreur { color: #b91c1c; }
.ok { color: #15803d; }`,
  '/script.ts': `// --- Le « serveur » simulé ---------------------------------------------
let serveurEnPanne = false;

type Fermeture = { code: number; wasClean: boolean };

class FauxWebSocket {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSED = 3;

  readyState = FauxWebSocket.CONNECTING;
  onopen: (() => void) | null = null;
  onmessage: ((e: { data: string }) => void) | null = null;
  onclose: ((e: Fermeture) => void) | null = null;
  private minuteur: number | undefined;

  constructor(public url: string) {
    setTimeout(() => {
      if (this.readyState !== FauxWebSocket.CONNECTING) return; // coupée entre-temps
      if (serveurEnPanne) return this.terminer({ code: 1006, wasClean: false });
      this.readyState = FauxWebSocket.OPEN;
      this.onopen?.();
      let n = 0;
      this.minuteur = setInterval(() => {
        n++;
        this.onmessage?.({ data: JSON.stringify({ type: 'cours', valeur: 100 + n }) });
      }, 1500);
    }, 400);
  }

  send(data: string): void {
    if (this.readyState !== FauxWebSocket.OPEN) {
      throw new Error('InvalidStateError : la connexion n\\'est pas ouverte');
    }
    console.log('envoyé :', data);
  }

  close(): void { this.terminer({ code: 1000, wasClean: true }); }

  // Simule une coupure réseau (Wi-Fi perdu, proxy qui coupe…)
  couper(): void { this.terminer({ code: 1006, wasClean: false }); }

  private terminer(e: Fermeture): void {
    if (this.readyState === FauxWebSocket.CLOSED) return;
    clearInterval(this.minuteur);
    this.readyState = FauxWebSocket.CLOSED;
    this.onclose?.(e);
  }
}

// --- Le client : c'est cette partie qui compte ----------------------------
const journal = document.querySelector<HTMLOListElement>('#journal')!;
const etat = document.querySelector<HTMLElement>('#etat')!;

function log(texte: string, classe = ''): void {
  const li = document.createElement('li');
  li.textContent = texte; // textContent : jamais de HTML venu du réseau
  if (classe) li.className = classe;
  journal.appendChild(li);
  journal.scrollTop = journal.scrollHeight;
}

const DELAI_BASE = 500;   // ms
const DELAI_MAX = 8000;   // plafond (souvent 30 s en production)
let tentative = 0;
let socket: FauxWebSocket;

function connecter(): void {
  etat.textContent = 'connexion…';
  socket = new FauxWebSocket('wss://exemple.fr/live');

  socket.onopen = () => {
    tentative = 0; // la connexion a réussi : on repart du délai de base
    etat.textContent = 'ouverte';
    log('connecté', 'ok');
  };

  socket.onmessage = (e) => {
    const msg = JSON.parse(e.data) as { type: string; valeur: number };
    log('message ' + msg.type + ' : ' + msg.valeur);
  };

  socket.onclose = (e) => {
    if (e.wasClean) {
      etat.textContent = 'fermée';
      log('fermeture volontaire (code ' + e.code + ') : pas de reconnexion');
      return;
    }
    const delai = Math.min(DELAI_MAX, DELAI_BASE * 2 ** tentative);
    tentative++;
    etat.textContent = 'perdue';
    log('connexion perdue (code ' + e.code + '), essai n° ' + tentative + ' dans ' + delai + ' ms', 'erreur');
    setTimeout(connecter, delai);
  };
}

document.querySelector('#couper')!.addEventListener('click', () => socket.couper());
document.querySelector('#fermer')!.addEventListener('click', () => socket.close());
const boutonPanne = document.querySelector<HTMLButtonElement>('#panne')!;
boutonPanne.addEventListener('click', () => {
  serveurEnPanne = !serveurEnPanne;
  boutonPanne.textContent = 'Serveur en panne : ' + (serveurEnPanne ? 'oui' : 'non');
});

connecter();`,
};
