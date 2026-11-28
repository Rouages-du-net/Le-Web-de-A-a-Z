// Code des exemples interactifs de la page `05-autonomie-professionnelle/02-back-avance/03-taches-asynchrones.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quel est le problème de cette approche ? */
export const quiz1 = `// L'utilisateur uploade un CSV de 50 000 lignes
// Le serveur doit : valider, parser, insérer en BDD
// Temps estimé : 45 secondes

app.post('/api/import', async (req, res) => {
  const data = parseCSV(req.file);       // 5s
  await validateAll(data);                // 10s
  await db.insertMany(data);             // 30s
  res.json({ message: 'Import terminé' });
});`;

/** Que vaut points à la fin ? */
export const quiz2 = `let points = 0;
let essaisEnvoi = 0;

async function traiterPaiement(): Promise<void> {
  points += 10;                  // 1. crédite les points fidélité
  essaisEnvoi++;
  if (essaisEnvoi < 3) {         // 2. envoie le reçu : le SMTP échoue deux fois
    throw new Error('SMTP indisponible');
  }
}

// Comme le ferait une file : jusqu'à 3 tentatives
for (let tentative = 1; tentative <= 3; tentative++) {
  try {
    await traiterPaiement();
    break;
  } catch {
    console.log('échec, tentative', tentative);
  }
}
console.log('points :', points);`;

/** File de tâches simulée : reprises, backoff et idempotence */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>File de tâches simulée</h1>
  <p class="note">Ni Redis ni Node ici : un tableau joue la file, un setTimeout joue le worker.
  Une fois sur trois, le worker « plante » juste <strong>après</strong> avoir envoyé l'email,
  avant d'avoir marqué la tâche comme terminée.</p>
  <div class="actions">
    <button id="ajouter" type="button">Ajouter 5 commandes</button>
    <label><input type="checkbox" id="idempotent"> Clé d'idempotence</label>
  </div>
  <div class="colonnes">
    <section>
      <h2>Journal du worker</h2>
      <ol id="journal"></ol>
    </section>
    <section>
      <h2>Emails reçus par les clients</h2>
      <ul id="boite"></ul>
    </section>
  </div>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body { font-family: system-ui, sans-serif; max-width: 48rem; margin: 0 auto; padding: 1rem; color: #1f2937; }
h1 { font-size: 1.2rem; margin: 0 0 0.5rem; }
h2 { font-size: 0.95rem; margin: 0.75rem 0 0.25rem; }
.note { font-size: 0.85rem; color: #475569; }
.actions { display: flex; flex-wrap: wrap; gap: 1rem; align-items: center; }
button { font: inherit; padding: 0.4rem 0.8rem; cursor: pointer; }
.colonnes { display: grid; grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr)); gap: 1rem; }
ol, ul { font-family: ui-monospace, monospace; font-size: 0.8rem; max-height: 18rem; overflow-y: auto; background: #f8fafc; border: 1px solid #e2e8f0; padding: 0.5rem 0.5rem 0.5rem 2rem; margin: 0; }
.erreur { color: #b91c1c; }
.ok { color: #15803d; }
.doublon { color: #b91c1c; font-weight: 600; }`,
  '/script.ts': `interface Tache {
  id: number;
  commandeId: number;
  tentatives: number;
}

const TENTATIVES_MAX = 4;
const DELAI_BASE = 400; // ms : 400, 800, 1600…

const file: Tache[] = [];
let prochainId = 1;
let prochaineCommande = 100;
let occupe = false;

// Chez le prestataire d'emails : les clés d'idempotence déjà vues
const clesVues = new Set<string>();
const recus = new Map<number, number>(); // commandeId → nombre d'emails reçus

const journal = document.querySelector<HTMLOListElement>('#journal')!;
const boite = document.querySelector<HTMLUListElement>('#boite')!;
const caseIdempotence = document.querySelector<HTMLInputElement>('#idempotent')!;

function log(texte: string, classe = ''): void {
  const li = document.createElement('li');
  li.textContent = texte;
  if (classe) li.className = classe;
  journal.appendChild(li);
  journal.scrollTop = journal.scrollHeight;
}

function afficherBoite(): void {
  boite.replaceChildren();
  for (const [commandeId, n] of recus) {
    const li = document.createElement('li');
    li.textContent = 'commande ' + commandeId + ' : ' + n + ' email(s)';
    if (n > 1) li.className = 'doublon';
    boite.appendChild(li);
  }
}

// Le prestataire : un email parti ne se reprend pas.
// S'il reçoit une clé déjà vue, il ignore la demande (et répond « OK »).
function envoyerEmail(commandeId: number, cle?: string): void {
  if (cle !== undefined) {
    if (clesVues.has(cle)) {
      log('  prestataire : clé ' + cle + ' déjà vue, doublon ignoré', 'ok');
      return;
    }
    clesVues.add(cle);
  }
  recus.set(commandeId, (recus.get(commandeId) ?? 0) + 1);
  afficherBoite();
}

function executer(tache: Tache): void {
  tache.tentatives++;
  // La clé dépend de l'intention (le reçu de CETTE commande), pas de la tentative
  const cle = caseIdempotence.checked ? 'recu-' + tache.commandeId : undefined;
  envoyerEmail(tache.commandeId, cle);
  if (Math.random() < 1 / 3) {
    // Le processus tombe ici : l'email est parti, mais la tâche n'est pas marquée terminée
    throw new Error('worker interrompu après l\\'envoi');
  }
  log('tâche ' + tache.id + ' (commande ' + tache.commandeId + ') : terminée', 'ok');
}

function traiterSuivante(): void {
  if (occupe) return;
  const tache = file.shift();
  if (!tache) return;
  occupe = true;
  setTimeout(() => {
    try {
      executer(tache);
    } catch (err) {
      const message = (err as Error).message;
      if (tache.tentatives < TENTATIVES_MAX) {
        const delai = DELAI_BASE * 2 ** (tache.tentatives - 1);
        log('tâche ' + tache.id + ' : ' + message + ', reprise dans ' + delai + ' ms', 'erreur');
        setTimeout(() => { file.push(tache); traiterSuivante(); }, delai);
      } else {
        log('tâche ' + tache.id + ' : abandon après ' + tache.tentatives + ' tentatives', 'erreur');
      }
    }
    occupe = false;
    traiterSuivante();
  }, 250);
}

document.querySelector('#ajouter')!.addEventListener('click', () => {
  for (let i = 0; i < 5; i++) {
    file.push({ id: prochainId++, commandeId: prochaineCommande++, tentatives: 0 });
  }
  log('5 tâches ajoutées (la route a déjà répondu 202)');
  traiterSuivante();
});`,
};
