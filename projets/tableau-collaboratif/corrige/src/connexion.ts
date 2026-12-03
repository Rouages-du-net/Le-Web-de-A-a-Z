// src/connexion.ts : ouvrir, synchroniser, renvoyer ce qui attend, se reconnecter
import type { MessageClient, MessageServeur, Proposition } from './protocole.ts';
import type { Tableau } from './etat.ts';

export type EtatConnexion = 'connexion' | 'synchronisation' | 'en-ligne' | 'hors-ligne';

export interface OptionsConnexion {
  delaiBase?: number;
  delaiMax?: number;
  creerSocket?: (url: string) => WebSocket; // remplaçable dans les tests et le playground
}

export class Connexion {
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
