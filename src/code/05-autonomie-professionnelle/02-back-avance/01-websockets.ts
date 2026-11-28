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
  <div id="messages"></div>
  <form id="form">
    <input type="text" id="input" placeholder="Votre message..." autocomplete="off" required>
    <button type="submit">Envoyer</button>
  </form>
  <script src="script.ts"></script>
</body>
</html>`,
    '/styles.css': `body { font-family: system-ui, sans-serif; max-width: 30rem; margin: 2rem auto; padding: 0 1rem; background: #f8fafc; }
.note { font-size: 0.8rem; color: #9ca3af; font-style: italic; }
#messages { height: 250px; overflow-y: auto; border: 1px solid #e2e8f0; border-radius: 8px; padding: 0.75rem; background: white; margin-bottom: 0.75rem; }
.msg { padding: 0.4rem 0.75rem; margin-bottom: 0.4rem; border-radius: 12px; max-width: 80%; }
.msg.user { background: #3b82f6; color: white; margin-left: auto; text-align: right; }
.msg.bot { background: #e2e8f0; }
.msg .author { font-size: 0.7rem; opacity: 0.7; }
form { display: flex; gap: 0.5rem; }
input { flex: 1; padding: 0.6rem; border: 1px solid #cbd5e1; border-radius: 8px; }
button { padding: 0.6rem 1rem; background: #3b82f6; color: white; border: none; border-radius: 8px; cursor: pointer; }`,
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

  // Simulation : un bot répond après 0.5-2s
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
