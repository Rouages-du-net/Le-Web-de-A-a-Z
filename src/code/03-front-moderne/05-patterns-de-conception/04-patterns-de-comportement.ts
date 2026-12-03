// Code des exemples interactifs de la page `03-front-moderne/05-patterns-de-conception/04-patterns-de-comportement.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Machine à états — formulaire d'inscription */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <ol class="etats" aria-label="États possibles">
    <li data-etat="edition">edition</li>
    <li data-etat="envoi">envoi</li>
    <li data-etat="succes">succes</li>
    <li data-etat="echec">echec</li>
  </ol>

  <form id="inscription" novalidate>
    <h1>Créer un compte</h1>
    <label>E-mail <input name="email" type="email" autocomplete="email"></label>
    <label>Mot de passe <input name="motDePasse" type="password" autocomplete="new-password"></label>
    <p id="message" role="status"></p>
    <button id="envoyer" type="submit">S'inscrire</button>
    <button id="reessayer" type="button">Réessayer</button>
  </form>

  <p class="aide">Astuce : une adresse contenant « pris » simule une adresse déjà utilisée.
  Cliquez plusieurs fois très vite sur « S'inscrire » : un seul envoi part.</p>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 28rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  background: #f8fafc;
  color: #1e293b;
}
.etats {
  display: flex;
  gap: 0.5rem;
  list-style: none;
  padding: 0;
  font-family: ui-monospace, monospace;
  font-size: 0.8rem;
}
.etats li {
  padding: 0.25rem 0.6rem;
  border: 1px solid #cbd5e1;
  border-radius: 999px;
  color: #64748b;
}
.etats li.actif { background: #7c3aed; border-color: #7c3aed; color: white; font-weight: 700; }
form {
  display: grid;
  gap: 0.75rem;
  background: white;
  padding: 1.25rem;
  border-radius: 0.75rem;
  border: 1px solid #e2e8f0;
}
h1 { font-size: 1.2rem; margin: 0; }
label { display: grid; gap: 0.25rem; font-size: 0.9rem; }
input { padding: 0.5rem; border: 1px solid #cbd5e1; border-radius: 0.4rem; font: inherit; }
button { padding: 0.6rem; border: none; border-radius: 0.4rem; font: inherit; cursor: pointer; }
#envoyer { background: #7c3aed; color: white; }
#envoyer:disabled { opacity: 0.6; cursor: wait; }
#reessayer { background: #e2e8f0; }
#message { margin: 0; min-height: 1.4em; font-size: 0.9rem; }
.erreur { color: #b91c1c; }
.ok { color: #15803d; }
.aide { font-size: 0.8rem; color: #64748b; }`,
  '/script.ts': `// 1. Les états possibles : UNE union discriminée, pas 4 booléens
type Etat =
  | { statut: 'edition'; erreur: string | null }
  | { statut: 'envoi' }
  | { statut: 'succes'; email: string }
  | { statut: 'echec'; message: string };

// 2. Les événements qui peuvent survenir
type Evenement =
  | { type: 'SOUMETTRE'; email: string; motDePasse: string }
  | { type: 'REPONSE_OK'; email: string }
  | { type: 'REPONSE_KO'; message: string }
  | { type: 'REESSAYER' };

// Chaîne de validateurs (chain of responsibility simplifiée)
type Validateur = (email: string, motDePasse: string) => string | null;
const validateurs: Validateur[] = [
  (email) => (email.includes('@') ? null : 'Adresse e-mail invalide'),
  (_, mdp) => (mdp.length >= 8 ? null : 'Mot de passe : 8 caractères minimum'),
  (_, mdp) => (/\\d/.test(mdp) ? null : 'Mot de passe : au moins un chiffre'),
];

// 3. La fonction de transition : (état, événement) → nouvel état
function transition(etat: Etat, evt: Evenement): Etat {
  switch (etat.statut) {
    case 'edition':
      if (evt.type === 'SOUMETTRE') {
        for (const valider of validateurs) {
          const erreur = valider(evt.email, evt.motDePasse);
          if (erreur) return { statut: 'edition', erreur };
        }
        return { statut: 'envoi' };
      }
      return etat;
    case 'envoi':
      if (evt.type === 'REPONSE_OK') return { statut: 'succes', email: evt.email };
      if (evt.type === 'REPONSE_KO') return { statut: 'echec', message: evt.message };
      return etat; // SOUMETTRE pendant l'envoi : ignoré
    case 'echec':
      return evt.type === 'REESSAYER' ? { statut: 'edition', erreur: null } : etat;
    case 'succes':
      return etat; // état final
  }
}

// --- Le reste du code ne fait que brancher la machine au DOM ---
const form = document.querySelector<HTMLFormElement>('#inscription')!;
const message = document.querySelector<HTMLParagraphElement>('#message')!;
const envoyer = document.querySelector<HTMLButtonElement>('#envoyer')!;
const reessayer = document.querySelector<HTMLButtonElement>('#reessayer')!;
const pastilles = document.querySelectorAll<HTMLLIElement>('.etats li');

let etat: Etat = { statut: 'edition', erreur: null };

function envoyerEvenement(evt: Evenement): Etat {
  const avant = etat.statut;
  etat = transition(etat, evt);
  console.log(\`\${evt.type} : \${avant} → \${etat.statut}\`);
  render();
  return etat;
}

function render(): void {
  pastilles.forEach((li) => {
    const actif = li.dataset.etat === etat.statut;
    li.classList.toggle('actif', actif);
    if (actif) li.setAttribute('aria-current', 'step');
    else li.removeAttribute('aria-current');
  });
  envoyer.disabled = etat.statut === 'envoi';
  envoyer.hidden = etat.statut === 'succes' || etat.statut === 'echec';
  reessayer.hidden = etat.statut !== 'echec';
  message.className = etat.statut === 'succes' ? 'ok' : 'erreur';
  switch (etat.statut) {
    case 'edition': message.textContent = etat.erreur ?? ''; break;
    case 'envoi': message.textContent = 'Envoi en cours…'; break;
    case 'succes': message.textContent = \`Bienvenue ! Un e-mail a été envoyé à \${etat.email}.\`; break;
    case 'echec': message.textContent = etat.message; break;
  }
}

// Faux serveur : répond après 1 seconde
function fauxServeur(email: string): void {
  setTimeout(() => {
    if (email.includes('pris')) {
      envoyerEvenement({ type: 'REPONSE_KO', message: 'Cette adresse est déjà utilisée.' });
    } else {
      envoyerEvenement({ type: 'REPONSE_OK', email });
    }
  }, 1000);
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const donnees = new FormData(form);
  const email = String(donnees.get('email') ?? '');
  const motDePasse = String(donnees.get('motDePasse') ?? '');
  const avant = etat.statut;
  const apres = envoyerEvenement({ type: 'SOUMETTRE', email, motDePasse });
  // L'appel réseau n'a lieu QUE si la transition edition → envoi a eu lieu
  if (avant === 'edition' && apres.statut === 'envoi') fauxServeur(email);
});

reessayer.addEventListener('click', () => envoyerEvenement({ type: 'REESSAYER' }));

render();`,
};

/** Command — liste de tâches avec annuler / rétablir */
export const playground2: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Mes tâches</h1>
  <form id="ajout">
    <input id="texte" placeholder="Nouvelle tâche" aria-label="Nouvelle tâche" required>
    <button>Ajouter</button>
  </form>
  <div class="barre">
    <button id="annuler">↶ Annuler</button>
    <button id="retablir">↷ Rétablir</button>
    <span>(ou Ctrl+Z / Ctrl+Y)</span>
  </div>
  <ul id="liste"></ul>
  <h2>Historique</h2>
  <ol id="historique"></ol>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 30rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  color: #1e293b;
}
h1 { font-size: 1.3rem; }
h2 { font-size: 0.95rem; color: #64748b; margin-top: 1.5rem; }
form, .barre { display: flex; gap: 0.5rem; margin-bottom: 0.75rem; align-items: center; }
input { flex: 1; padding: 0.5rem; font: inherit; border: 1px solid #cbd5e1; border-radius: 0.4rem; }
button { padding: 0.45rem 0.8rem; font: inherit; border: 1px solid #cbd5e1; border-radius: 0.4rem; background: white; cursor: pointer; }
button:disabled { opacity: 0.4; cursor: not-allowed; }
.barre span { font-size: 0.8rem; color: #64748b; }
ul { list-style: none; padding: 0; }
li { display: flex; align-items: center; gap: 0.5rem; padding: 0.4rem 0; border-bottom: 1px solid #f1f5f9; }
li.faite span { text-decoration: line-through; color: #64748b; }
li span { flex: 1; }
#historique { font-size: 0.85rem; color: #475569; }`,
  '/script.ts': `type Tache = { id: number; texte: string; faite: boolean };

// Chaque action de l'utilisateur devient un OBJET qui sait se faire et se défaire
interface Commande {
  libelle: string;
  executer(): void;
  annuler(): void;
}

let taches: Tache[] = [
  { id: 1, texte: 'Lire le chapitre sur les patterns', faite: false },
];
let prochainId = 2;

function ajouterTache(texte: string): Commande {
  const tache: Tache = { id: prochainId++, texte, faite: false };
  return {
    libelle: \`Ajouter « \${texte} »\`,
    executer: () => { taches = [...taches, tache]; },
    annuler: () => { taches = taches.filter((t) => t.id !== tache.id); },
  };
}

function supprimerTache(id: number): Commande {
  const index = taches.findIndex((t) => t.id === id);
  const tache = taches[index];
  return {
    libelle: \`Supprimer « \${tache.texte} »\`,
    executer: () => { taches = taches.filter((t) => t.id !== id); },
    // On mémorise la position pour remettre la tâche au même endroit
    annuler: () => { taches = [...taches.slice(0, index), tache, ...taches.slice(index)]; },
  };
}

function basculerTache(id: number): Commande {
  const basculer = (): void => {
    taches = taches.map((t) => (t.id === id ? { ...t, faite: !t.faite } : t));
  };
  const tache = taches.find((t) => t.id === id)!;
  return { libelle: \`Cocher/décocher « \${tache.texte} »\`, executer: basculer, annuler: basculer };
}

// Deux piles (LIFO) : le passé et le futur
const historique: Commande[] = [];
const aRefaire: Commande[] = [];

function executer(commande: Commande): void {
  commande.executer();
  historique.push(commande);
  aRefaire.length = 0; // une nouvelle action efface le « futur »
  render();
}

function annuler(): void {
  const commande = historique.pop();
  if (!commande) return;
  commande.annuler();
  aRefaire.push(commande);
  render();
}

function retablir(): void {
  const commande = aRefaire.pop();
  if (!commande) return;
  commande.executer();
  historique.push(commande);
  render();
}

// --- Branchement au DOM ---
const liste = document.querySelector<HTMLUListElement>('#liste')!;
const journal = document.querySelector<HTMLOListElement>('#historique')!;
const boutonAnnuler = document.querySelector<HTMLButtonElement>('#annuler')!;
const boutonRetablir = document.querySelector<HTMLButtonElement>('#retablir')!;
const form = document.querySelector<HTMLFormElement>('#ajout')!;
const champ = document.querySelector<HTMLInputElement>('#texte')!;

function render(): void {
  liste.innerHTML = '';
  for (const tache of taches) {
    const li = document.createElement('li');
    li.classList.toggle('faite', tache.faite);
    const coche = document.createElement('input');
    coche.type = 'checkbox';
    coche.checked = tache.faite;
    coche.addEventListener('change', () => executer(basculerTache(tache.id)));
    const texte = document.createElement('span');
    texte.textContent = tache.texte;
    const suppr = document.createElement('button');
    suppr.textContent = '✕';
    suppr.setAttribute('aria-label', \`Supprimer \${tache.texte}\`);
    suppr.addEventListener('click', () => executer(supprimerTache(tache.id)));
    li.append(coche, texte, suppr);
    liste.append(li);
  }
  // textContent, pas innerHTML : le libellé contient du texte saisi par l'utilisateur
  journal.replaceChildren(...historique.map((c) => {
    const item = document.createElement('li');
    item.textContent = c.libelle;
    return item;
  }));
  boutonAnnuler.disabled = historique.length === 0;
  boutonRetablir.disabled = aRefaire.length === 0;
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const texte = champ.value.trim();
  if (texte) executer(ajouterTache(texte));
  champ.value = '';
});
boutonAnnuler.addEventListener('click', annuler);
boutonRetablir.addEventListener('click', retablir);
document.addEventListener('keydown', (e) => {
  if (!(e.ctrlKey || e.metaKey)) return;
  if (e.key === 'z') { e.preventDefault(); annuler(); }
  if (e.key === 'y') { e.preventDefault(); retablir(); }
});

render();`,
};

/** Quiz — removeEventListener avec une nouvelle fonction */
export const quiz1 = `const panier = new EventTarget();

panier.addEventListener('ajout', () => console.log('badge'));
panier.addEventListener('ajout', () => console.log('total'));

// On veut retirer la mise à jour du badge…
panier.removeEventListener('ajout', () => console.log('badge'));

panier.dispatchEvent(new Event('ajout'));`;

/** Quiz — les deux piles de l'undo/redo */
export const quiz2 = `const historique: string[] = [];
const aRefaire: string[] = [];

function executer(commande: string): void {
  historique.push(commande);
  aRefaire.length = 0; // une nouvelle action efface le « futur »
}
function annuler(): void {
  const commande = historique.pop();
  if (commande) aRefaire.push(commande);
}
function retablir(): void {
  const commande = aRefaire.pop();
  if (commande) historique.push(commande);
}

executer('A');
executer('B');
executer('C');
annuler();
annuler();
executer('D');
retablir();

console.log(historique, aRefaire);`;

/** Quiz — un générateur est paresseux */
export const quiz3 = `function* pages(): Generator<number> {
  for (let n = 1; n <= 3; n++) {
    console.log(\`chargement page \${n}\`);
    yield n;
  }
}

for (const page of pages()) {
  console.log(\`affichage page \${page}\`);
  if (page === 2) break;
}`;

/** Template Method : une étape appelée depuis le constructeur du parent */
export const quizTemplateMethod = `abstract class Rapport {
  readonly texte: string;

  constructor() {
    this.texte = \`\${this.titre()} : \${this.corps()}\`;
  }

  protected abstract titre(): string;
  protected abstract corps(): string;
}

class RapportAdherents extends Rapport {
  private adherents = ['Inès', 'Marc'];

  protected titre(): string {
    return 'Adhérents';
  }
  protected corps(): string {
    return this.adherents.join(', ');
  }
}

console.log(new RapportAdherents().texte);`;
