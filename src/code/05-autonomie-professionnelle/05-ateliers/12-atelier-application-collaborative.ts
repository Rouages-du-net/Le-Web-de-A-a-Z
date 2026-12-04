// Code des exemples interactifs de la page `05-autonomie-professionnelle/05-ateliers/12-atelier-application-collaborative.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quiz (séance 2) : un client qui lit la version dans l'état confirmé, deux clics rapides. */
export const quizVersion = `// Un premier client, plus simple que celui de l'atelier : il lit la version
// dans l'état CONFIRMÉ par le serveur, sans tenir compte de ce qui est en attente.
function avancer(carte: Carte): void {
  const confirmee = etatConfirme.get(carte.id)!; // version 1 tant que rien n'est confirmé
  envoyer({ type: 'modifier', requete: nouvelId(), id: carte.id, version: confirmee.version,
    changements: { colonne: suivante(carte.colonne) } });
}

// La carte « Buvette » est en « À faire », version 1. Alice clique deux fois sur « Avancer »
// en 50 ms ; le serveur, à 300 ms de là, n'a encore rien confirmé au second clic.
avancer(buvette); // affichée tout de suite en « En cours »
avancer(buvette); // affichée tout de suite en « Fait »`;

/** Playground (séances 2 à 4) : deux clients, le code du projet et un serveur simulé. */
export const playgroundBanc: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Banc d'essai : deux bénévoles, un serveur simulé</h1>
  <p>
    <label for="latence">Latence du réseau</label>
    <select id="latence">
      <option value="0">aucune</option>
      <option value="300" selected>300 ms</option>
      <option value="1500">1,5 s</option>
    </select>
    Le détail des messages s'affiche dans la console.
  </p>
  <div class="clients">
    <section id="alice" aria-labelledby="titre-alice"></section>
    <section id="bob" aria-labelledby="titre-bob"></section>
  </div>
  <script type="module" src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 56rem;
  margin: 1rem auto;
  padding: 0 1rem;
  color: #0f172a;
  background: #f8fafc;
}
h1 { font-size: 1.3rem; }
h2 { font-size: 1.1rem; margin: 0; }
.clients { display: grid; grid-template-columns: repeat(auto-fit, minmax(20rem, 1fr)); gap: 1rem; }
section { background: #fff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 0.75rem; }
.entete { display: flex; justify-content: space-between; align-items: baseline; gap: 0.5rem; }
.etat { font-size: 0.875rem; padding: 0.1rem 0.5rem; border-radius: 999px; background: #e2e8f0; }
.etat[data-etat='en-ligne'] { background: #dcfce7; color: #14532d; }
.etat[data-etat='hors-ligne'] { background: #fee2e2; color: #7f1d1d; }
form { display: flex; flex-wrap: wrap; gap: 0.4rem; align-items: center; margin: 0.5rem 0; }
input, select, button { font: inherit; }
ul.cartes { list-style: none; padding: 0; margin: 0.5rem 0; display: grid; gap: 0.4rem; }
ul.cartes li { border: 1px solid #94a3b8; border-radius: 6px; padding: 0.4rem 0.5rem; }
ul.cartes li.en-attente { border-style: dashed; background: #fffbeb; }
.details { font-size: 0.875rem; color: #475569; }
button { padding: 0.2rem 0.6rem; border: 1px solid #1e3a8a; border-radius: 6px; background: #1e3a8a; color: #fff; cursor: pointer; }
li button { background: #fff; color: #1e3a8a; }
button:focus-visible, input:focus-visible, select:focus-visible { outline: 3px solid #b45309; outline-offset: 2px; }
.annonce { min-height: 1.4em; font-size: 0.9rem; color: #334155; margin: 0.25rem 0 0; }`,
  '/script.ts': `// Banc d'essai de l'atelier : le code client du projet « tableau-collaboratif » (src/etat.ts,
// src/connexion.ts), le serveur (serveur/salle.ts) et un réseau simulé qui remplace WebSocket.
// Dans le projet, ces parties sont des modules séparés ; ici, un seul fichier.

// src/protocole.ts : le contrat des messages, partagé par le navigateur et le serveur
type Colonne = 'a-faire' | 'en-cours' | 'fait';

interface Carte {
  id: string;
  titre: string;
  colonne: Colonne;
  version: number; // augmente de 1 à chaque modification acceptée par le serveur
}

interface Personne {
  id: string;
  nom: string;
  edite: string | null; // identifiant de la carte en cours de modification
}

/** Ce qui change le tableau : c'est ce que le client propose et ce que le serveur confirme. */
type Proposition =
  | { type: 'creer'; requete: string; carte: { id: string; titre: string; colonne: Colonne } }
  | { type: 'modifier'; requete: string; id: string; version: number; changements: { titre?: string; colonne?: Colonne } }
  | { type: 'supprimer'; requete: string; id: string; version: number };

/** Client → serveur */
type MessageClient =
  | { type: 'bonjour'; nom: string; depuis: number | null } // depuis : dernière révision connue
  | { type: 'edition'; id: string | null }
  | Proposition;

/** Un changement accepté, numéroté par le serveur */
interface Evenement {
  revision: number;
  requete: string; // la requête du client qui l'a provoqué : sert d'accusé de réception
  auteur: string;
  operation:
    | { type: 'creee'; carte: Carte }
    | { type: 'modifiee'; carte: Carte }
    | { type: 'supprimee'; id: string };
}

/** Serveur → client */
type MessageServeur =
  | { type: 'bienvenue'; vous: string }
  | { type: 'instantane'; revision: number; cartes: Carte[] }
  | { type: 'rattrapage'; evenements: Evenement[] }
  | { type: 'evenement'; evenement: Evenement }
  | { type: 'refus'; requete: string; raison: 'conflit' | 'introuvable' | 'invalide'; carte: Carte | null }
  | { type: 'presence'; personnes: Personne[] };

const COLONNES: Record<Colonne, string> = {
  'a-faire': 'À faire',
  'en-cours': 'En cours',
  fait: 'Fait',
};

// src/identifiant.ts : crypto.randomUUID n'existe que dans un contexte sécurisé (HTTPS ou localhost).
// Depuis une autre machine de la salle, en http://192.168…, il faut une solution de repli.
function nouvelId(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (o) => o.toString(16).padStart(2, '0')).join('');
}

// serveur/salle.ts : la logique du tableau partagé, sans réseau (donc testable)

/** À qui envoyer un message : l'émetteur seul, ou tout le monde. */
interface Sortie {
  a: 'emetteur' | 'tous';
  message: MessageServeur;
}

interface Sauvegarde {
  revision: number;
  cartes: Carte[];
}

const CARTES_MAX = 200;

class Salle {
  #cartes = new Map<string, Carte>();
  #revision = 0;
  #journal: Evenement[] = []; // les derniers événements, pour le rattrapage
  #tailleJournal: number;
  #personnes = new Map<string, Personne>();

  constructor(sauvegarde: Sauvegarde | null = null, tailleJournal = 500) {
    this.#tailleJournal = tailleJournal;
    if (sauvegarde) {
      this.#revision = sauvegarde.revision;
      for (const carte of sauvegarde.cartes) this.#cartes.set(carte.id, carte);
    }
  }

  exporter(): Sauvegarde {
    return { revision: this.#revision, cartes: [...this.#cartes.values()] };
  }

  /** Un message valide (voir validation.ts) arrive du client \`client\`. */
  traiter(client: string, message: MessageClient): Sortie[] {
    if (message.type === 'bonjour') return this.#bonjour(client, message.nom, message.depuis);
    const personne = this.#personnes.get(client);
    if (!personne) return []; // pas de bonjour, pas de travail
    if (message.type === 'edition') {
      personne.edite = message.id !== null && this.#cartes.has(message.id) ? message.id : null;
      return [this.#presence()];
    }
    // Idempotence : une requête déjà appliquée (renvoyée après une reconnexion) est ignorée
    if (this.#journal.some((e) => e.requete === message.requete)) return [];
    return this.#appliquer(personne, message);
  }

  /** Le client \`client\` s'est déconnecté. */
  depart(client: string): Sortie[] {
    return this.#personnes.delete(client) ? [this.#presence()] : [];
  }

  #bonjour(client: string, nom: string, depuis: number | null): Sortie[] {
    this.#personnes.set(client, { id: client, nom, edite: null });
    const sorties: Sortie[] = [{ a: 'emetteur', message: { type: 'bienvenue', vous: client } }];
    const premiere = this.#journal[0]?.revision ?? this.#revision + 1;
    const couvert = depuis !== null && depuis <= this.#revision && depuis >= premiere - 1;
    if (couvert) {
      const evenements = this.#journal.filter((e) => e.revision > depuis);
      sorties.push({ a: 'emetteur', message: { type: 'rattrapage', evenements } });
    } else {
      sorties.push({ a: 'emetteur', message: { type: 'instantane', revision: this.#revision, cartes: [...this.#cartes.values()] } });
    }
    sorties.push(this.#presence());
    return sorties;
  }

  #appliquer(personne: Personne, p: Proposition): Sortie[] {
    const refus = (raison: 'conflit' | 'introuvable' | 'invalide', carte: Carte | null): Sortie[] => [
      { a: 'emetteur', message: { type: 'refus', requete: p.requete, raison, carte } },
    ];

    if (p.type === 'creer') {
      if (this.#cartes.has(p.carte.id) || this.#cartes.size >= CARTES_MAX) return refus('invalide', null);
      const carte: Carte = { ...p.carte, version: 1 };
      this.#cartes.set(carte.id, carte);
      return [this.#diffuser(personne, p.requete, { type: 'creee', carte })];
    }

    const actuelle = this.#cartes.get(p.id);
    if (!actuelle) return refus('introuvable', null);
    // Verrou optimiste : la proposition doit partir de la version actuelle
    if (p.version !== actuelle.version) return refus('conflit', actuelle);

    if (p.type === 'supprimer') {
      this.#cartes.delete(p.id);
      for (const autre of this.#personnes.values()) if (autre.edite === p.id) autre.edite = null;
      return [this.#diffuser(personne, p.requete, { type: 'supprimee', id: p.id })];
    }
    const carte: Carte = { ...actuelle, ...p.changements, version: actuelle.version + 1 };
    this.#cartes.set(carte.id, carte);
    return [this.#diffuser(personne, p.requete, { type: 'modifiee', carte })];
  }

  #diffuser(personne: Personne, requete: string, operation: Evenement['operation']): Sortie {
    const evenement: Evenement = { revision: ++this.#revision, requete, auteur: personne.nom, operation };
    this.#journal.push(evenement);
    if (this.#journal.length > this.#tailleJournal) this.#journal.shift();
    return { a: 'tous', message: { type: 'evenement', evenement } };
  }

  #presence(): Sortie {
    return { a: 'tous', message: { type: 'presence', personnes: [...this.#personnes.values()].map((p) => ({ ...p })) } };
  }
}

// src/etat.ts : l'état partagé vu du navigateur = état confirmé + propositions en attente

interface CarteAffichee extends Carte {
  enAttente: boolean; // modifiée localement, pas encore confirmée par le serveur
}

class Tableau {
  #confirme = new Map<string, Carte>(); // ce que le serveur a accepté
  #revision: number | null = null; // null : jamais synchronisé
  #enAttente: Proposition[] = []; // envoyé (ou à envoyer), sans réponse
  #ecouteurs = new Set<() => void>();
  #recus = 0; // changements des autres reçus pendant un rattrapage
  #enRattrapage = false;
  moi: string | null = null;
  personnes: Personne[] = [];
  /** Appelée pour chaque nouvelle à annoncer (refus, changement fait par quelqu'un d'autre). */
  annoncer: (texte: string) => void = () => {};

  get revision(): number | null {
    return this.#revision;
  }

  get enAttente(): readonly Proposition[] {
    return this.#enAttente;
  }

  abonner(ecouteur: () => void): () => void {
    this.#ecouteurs.add(ecouteur);
    return () => this.#ecouteurs.delete(ecouteur);
  }

  /** Ce que l'utilisateur doit voir : l'état confirmé, puis chaque proposition rejouée par-dessus. */
  cartes(): CarteAffichee[] {
    const vues = new Map<string, CarteAffichee>();
    for (const carte of this.#confirme.values()) vues.set(carte.id, { ...carte, enAttente: false });
    for (const p of this.#enAttente) {
      if (p.type === 'creer') {
        vues.set(p.carte.id, { ...p.carte, version: 1, enAttente: true });
      } else if (p.type === 'supprimer') {
        vues.delete(p.id);
      } else {
        const carte = vues.get(p.id);
        // version + 1 : la version que le serveur donnera à la carte s'il accepte
        if (carte) vues.set(p.id, { ...carte, ...p.changements, version: carte.version + 1, enAttente: true });
      }
    }
    return [...vues.values()];
  }

  carte(id: string): CarteAffichee | undefined {
    return this.cartes().find((c) => c.id === id);
  }

  /** L'utilisateur agit : on affiche tout de suite (mise à jour optimiste). */
  proposer(p: Proposition): void {
    this.#enAttente.push(p);
    this.#notifier();
  }

  /** Un message du serveur arrive. */
  recevoir(message: MessageServeur): void {
    switch (message.type) {
      case 'bienvenue':
        this.moi = message.vous;
        break;
      case 'instantane':
        this.#confirme = new Map(message.cartes.map((c) => [c.id, c]));
        this.#revision = message.revision;
        break;
      case 'rattrapage':
        // Une seule annonce pour tout ce qui a changé pendant la coupure, pas une par événement
        this.#enRattrapage = true;
        this.#recus = 0;
        for (const evenement of message.evenements) this.#appliquer(evenement);
        this.#enRattrapage = false;
        if (this.#recus > 0) this.annoncer(\`\${this.#recus} changement(s) reçu(s) pendant la coupure.\`);
        break;
      case 'evenement':
        this.#appliquer(message.evenement);
        break;
      case 'refus':
        this.#retirer(message.requete);
        if (message.carte) this.#confirme.set(message.carte.id, message.carte);
        this.annoncer(
          message.raison === 'conflit'
            ? \`Modification annulée : « \${message.carte?.titre} » a été modifiée par quelqu'un d'autre entre-temps.\`
            : message.raison === 'introuvable'
              ? 'Modification annulée : la carte a été supprimée entre-temps.'
              : 'Modification refusée par le serveur.',
        );
        break;
      case 'presence':
        this.personnes = message.personnes;
        break;
    }
    this.#notifier();
  }

  #appliquer(e: Evenement): void {
    if (this.#revision !== null && e.revision <= this.#revision) return; // déjà vu
    this.#revision = e.revision;
    const op = e.operation;
    if (op.type === 'supprimee') this.#confirme.delete(op.id);
    else this.#confirme.set(op.carte.id, op.carte);
    // Accusé de réception : notre proposition est confirmée, elle n'est plus en attente
    const etaitANous = this.#retirer(e.requete);
    if (etaitANous) return;
    if (this.#enRattrapage) this.#recus++;
    else this.annoncer(decrire(e));
  }

  #retirer(requete: string): boolean {
    const avant = this.#enAttente.length;
    this.#enAttente = this.#enAttente.filter((p) => p.requete !== requete);
    return this.#enAttente.length < avant;
  }

  #notifier(): void {
    for (const ecouteur of this.#ecouteurs) ecouteur();
  }
}

const NOMS_COLONNES = { 'a-faire': 'À faire', 'en-cours': 'En cours', fait: 'Fait' } as const;

function decrire({ auteur, operation: op }: Evenement): string {
  if (op.type === 'creee') return \`\${auteur} a ajouté « \${op.carte.titre} ».\`;
  if (op.type === 'supprimee') return \`\${auteur} a supprimé une carte.\`;
  return \`\${auteur} a modifié « \${op.carte.titre} » (\${NOMS_COLONNES[op.carte.colonne]}).\`;
}

// src/connexion.ts : ouvrir, synchroniser, renvoyer ce qui attend, se reconnecter

type EtatConnexion = 'connexion' | 'synchronisation' | 'en-ligne' | 'hors-ligne';

interface OptionsConnexion {
  delaiBase?: number;
  delaiMax?: number;
  creerSocket?: (url: string) => WebSocket; // remplaçable dans les tests et le playground
}

class Connexion {
  #url: string;
  #nom: string;
  #tableau: Tableau;
  #socket: WebSocket | null = null;
  #synchronise = false; // vrai après l'instantané ou le rattrapage
  #tentative = 0;
  #minuteur: ReturnType<typeof setTimeout> | undefined;
  #arrete = false;
  #edition: string | null = null;
  #delaiBase: number;
  #delaiMax: number;
  #creerSocket: (url: string) => WebSocket;
  etat: EtatConnexion = 'hors-ligne';
  surEtat: (etat: EtatConnexion) => void = () => {};

  constructor(url: string, nom: string, tableau: Tableau, options: OptionsConnexion = {}) {
    this.#url = url;
    this.#nom = nom;
    this.#tableau = tableau;
    this.#delaiBase = options.delaiBase ?? 500;
    this.#delaiMax = options.delaiMax ?? 10_000;
    this.#creerSocket = options.creerSocket ?? ((u) => new WebSocket(u));
  }

  demarrer(): void {
    this.#arrete = false;
    this.#changerEtat('connexion');
    const socket = this.#creerSocket(this.#url);
    this.#socket = socket;

    socket.onopen = () => {
      this.#changerEtat('synchronisation');
      this.#envoyer({ type: 'bonjour', nom: this.#nom, depuis: this.#tableau.revision });
    };

    socket.onmessage = (e: MessageEvent<string>) => {
      const message = JSON.parse(e.data) as MessageServeur; // serveur de confiance : pas de validation ici
      this.#tableau.recevoir(message);
      if (message.type === 'instantane' || message.type === 'rattrapage') {
        // Maintenant seulement, on renvoie ce qui attend : le rattrapage a pu en confirmer une partie
        this.#synchronise = true;
        this.#tentative = 0;
        for (const p of this.#tableau.enAttente) this.#envoyer(p);
        if (this.#edition) this.#envoyer({ type: 'edition', id: this.#edition });
        this.#changerEtat('en-ligne');
      }
    };

    socket.onclose = () => {
      this.#synchronise = false;
      this.#socket = null;
      this.#tableau.recevoir({ type: 'presence', personnes: [] });
      if (this.#arrete) {
        this.#changerEtat('hors-ligne');
        return;
      }
      // Backoff exponentiel plafonné, avec aléa (« full jitter »)
      const plafond = Math.min(this.#delaiMax, this.#delaiBase * 2 ** this.#tentative);
      this.#tentative++;
      this.#changerEtat('hors-ligne');
      this.#minuteur = setTimeout(() => this.demarrer(), Math.random() * plafond);
    };
  }

  arreter(): void {
    this.#arrete = true;
    clearTimeout(this.#minuteur);
    this.#socket?.close(1000);
  }

  /** Reconnexion immédiate (bouton « Réessayer », événement online). */
  reessayer(): void {
    if (this.#socket || this.#arrete) return;
    clearTimeout(this.#minuteur);
    this.#tentative = 0;
    this.demarrer();
  }

  proposer(p: Proposition): void {
    this.#tableau.proposer(p); // affichée tout de suite
    if (this.#synchronise) this.#envoyer(p); // sinon, partira après la synchronisation
  }

  signalerEdition(id: string | null): void {
    this.#edition = id;
    if (this.#synchronise) this.#envoyer({ type: 'edition', id });
  }

  #envoyer(message: MessageClient): void {
    if (this.#socket?.readyState === WebSocket.OPEN) this.#socket.send(JSON.stringify(message));
  }

  #changerEtat(etat: EtatConnexion): void {
    this.etat = etat;
    this.surEtat(etat);
  }
}

// ===== Le réseau simulé : remplace le vrai WebSocket et le serveur ws =====
let latence = 300;
const salle = new Salle();
const coupes = new Set<string>(); // prénoms dont le réseau est coupé

class FausseSocket {
  readyState = 0; // CONNECTING
  onopen: (() => void) | null = null;
  onmessage: ((e: { data: string }) => void) | null = null;
  onclose: ((e: { code: number; wasClean: boolean }) => void) | null = null;
  #id = nouvelId();
  #nom: string;
  #prochaineLivraison = 0;

  constructor(nom: string) {
    this.#nom = nom;
    setTimeout(() => {
      if (coupes.has(nom)) return this.#fermer(1006); // pas de réseau : échec de l'ouverture
      this.readyState = 1; // OPEN
      sockets.add(this);
      this.onopen?.();
    }, latence);
  }

  get nom(): string {
    return this.#nom;
  }

  send(texte: string): void {
    if (this.readyState !== 1) throw new DOMException('Socket non ouverte', 'InvalidStateError');
    const message = JSON.parse(texte) as MessageClient; // le vrai serveur valide (serveur/validation.ts)
    console.log(\`\${this.#nom} → serveur :\`, resumer(message));
    this.#livrer(() => {
      for (const { a, message: reponse } of salle.traiter(this.#id, message)) {
        for (const socket of a === 'emetteur' ? [this] : [...sockets]) socket.recevoir(reponse);
      }
    });
  }

  recevoir(message: MessageServeur): void {
    this.#livrer(() => {
      console.log(\`serveur → \${this.#nom} :\`, resumer(message));
      this.onmessage?.({ data: JSON.stringify(message) });
    });
  }

  close(code = 1000): void {
    this.#fermer(code);
  }

  /** Livre dans l'ordre d'envoi, après la latence ; rien n'arrive si la socket est fermée entre-temps. */
  #livrer(action: () => void): void {
    this.#prochaineLivraison = Math.max(Date.now() + latence, this.#prochaineLivraison);
    setTimeout(() => {
      if (this.readyState === 1) action();
    }, this.#prochaineLivraison - Date.now());
  }

  #fermer(code: number): void {
    if (this.readyState === 3) return;
    this.readyState = 3; // CLOSED
    if (sockets.delete(this)) {
      for (const { message } of salle.depart(this.#id)) for (const s of sockets) s.recevoir(message);
    }
    this.onclose?.({ code, wasClean: code === 1000 });
  }
}

const sockets = new Set<FausseSocket>();

function resumer(m: MessageClient | MessageServeur): string {
  switch (m.type) {
    case 'evenement':
      return \`evenement n° \${m.evenement.revision} (\${m.evenement.operation.type}, par \${m.evenement.auteur})\`;
    case 'instantane':
      return \`instantane (révision \${m.revision}, \${m.cartes.length} cartes)\`;
    case 'rattrapage':
      return \`rattrapage (\${m.evenements.length} événements)\`;
    case 'presence':
      return \`presence (\${m.personnes.map((p) => p.nom).join(', ') || 'personne'})\`;
    case 'refus':
      return \`refus (\${m.raison})\`;
    case 'modifier':
      return \`modifier \${JSON.stringify(m.changements)} depuis la version \${m.version}\`;
    default:
      return m.type;
  }
}

document.querySelector<HTMLSelectElement>('#latence')!.addEventListener('change', (e) => {
  latence = Number((e.target as HTMLSelectElement).value);
});

// ===== Une interface minimale par bénévole =====
const SUIVANTE: Record<Colonne, Colonne> = { 'a-faire': 'en-cours', 'en-cours': 'fait', fait: 'a-faire' };

function monterClient(racine: HTMLElement, nom: string, cartesDeDepart: boolean): void {
  const tableau = new Tableau();
  const connexion = new Connexion('ws://simule', nom, tableau, {
    delaiBase: 500,
    delaiMax: 4000,
    creerSocket: () => new FausseSocket(nom) as unknown as WebSocket,
  });
  const id = racine.id;
  racine.innerHTML = \`
    <div class="entete">
      <h2 id="titre-\${id}">\${nom}</h2>
      <span class="etat" role="status"></span>
    </div>
    <label><input type="checkbox" class="coupure"> Couper le réseau de \${nom}</label>
    <form>
      <label for="texte-\${id}">Texte de la carte</label>
      <input id="texte-\${id}" required maxlength="120">
      <button type="submit">Ajouter</button>
    </form>
    <ul class="cartes" aria-label="Cartes vues par \${nom}"></ul>
    <p class="details presents"></p>
    <p class="annonce" role="status"></p>\`;
  const etat = racine.querySelector<HTMLElement>('.etat')!;
  const champ = racine.querySelector<HTMLInputElement>('input:not([type])')!;
  const liste = racine.querySelector<HTMLUListElement>('.cartes')!;
  const presents = racine.querySelector<HTMLElement>('.presents')!;
  const annonce = racine.querySelector<HTMLElement>('.annonce')!;

  connexion.surEtat = (e) => {
    etat.textContent = e;
    etat.dataset.etat = e;
  };
  tableau.annoncer = (texte) => {
    annonce.textContent = texte;
  };

  racine.querySelector('.coupure')!.addEventListener('change', (e) => {
    if ((e.target as HTMLInputElement).checked) {
      coupes.add(nom);
      for (const s of [...sockets]) if (s.nom === nom) s.close(1006); // coupure brutale
    } else {
      coupes.delete(nom);
      connexion.reessayer();
    }
  });

  racine.querySelector('form')!.addEventListener('submit', (e) => {
    e.preventDefault();
    const carte = { id: nouvelId(), titre: champ.value.trim(), colonne: 'a-faire' as Colonne };
    if (carte.titre) connexion.proposer({ type: 'creer', requete: nouvelId(), carte });
  });

  liste.addEventListener('click', (e) => {
    const bouton = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-action]');
    const carte = tableau.carte(bouton?.closest('li')?.dataset.id ?? '');
    if (!bouton || !carte) return;
    const changements =
      bouton.dataset.action === 'avancer' ? { colonne: SUIVANTE[carte.colonne] } : { titre: champ.value.trim() || carte.titre };
    connexion.proposer({ type: 'modifier', requete: nouvelId(), id: carte.id, version: carte.version, changements });
  });

  tableau.abonner(() => {
    const actif = document.activeElement as HTMLElement | null;
    const focus = liste.contains(actif) ? [actif!.closest('li')!.dataset.id, actif!.dataset.action] : null;
    liste.replaceChildren(
      ...tableau.cartes().map((carte) => {
        const li = document.createElement('li');
        li.dataset.id = carte.id;
        li.classList.toggle('en-attente', carte.enAttente);
        const titre = document.createElement('strong');
        titre.textContent = carte.titre; // textContent : jamais de HTML venu du réseau
        const details = document.createElement('span');
        details.className = 'details';
        details.textContent = \` — \${COLONNES[carte.colonne]}, version \${carte.version}\${carte.enAttente ? ', en attente' : ''} \`;
        const avancer = document.createElement('button');
        avancer.type = 'button';
        avancer.dataset.action = 'avancer';
        avancer.textContent = 'Avancer';
        const renommer = document.createElement('button');
        renommer.type = 'button';
        renommer.dataset.action = 'renommer';
        renommer.textContent = 'Renommer';
        li.append(titre, details, avancer, ' ', renommer);
        return li;
      }),
    );
    if (focus) liste.querySelector<HTMLElement>(\`li[data-id="\${focus[0]}"] [data-action="\${focus[1]}"]\`)?.focus();
    presents.textContent = \`Connectés : \${tableau.personnes.map((p) => p.nom).join(', ') || '?'}\`;
  });

  connexion.demarrer();
  if (cartesDeDepart) {
    connexion.proposer({ type: 'creer', requete: 'depart-1', carte: { id: 'c-buvette', titre: 'Tenir la buvette', colonne: 'a-faire' } });
  }
}

monterClient(document.querySelector('#alice')!, 'Alice', true);
monterClient(document.querySelector('#bob')!, 'Bob', false);`,
};

/** Quiz (séance 4) : un rendu complet pendant que l'utilisateur a le focus. */
export const quizFocus = `// La liste est redessinée à chaque événement reçu du serveur
tableau.abonner(() => {
  liste.replaceChildren(...tableau.cartes().map(creerLigne)); // de nouveaux <li> à chaque fois
});

// Bob a placé le focus clavier sur le bouton « Renommer » de la carte « Badges ».
// Pendant ce temps, Alice déplace une AUTRE carte : un événement arrive chez Bob.`;
