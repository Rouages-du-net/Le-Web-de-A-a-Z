// serveur/salle.ts : la logique du tableau partagé, sans réseau (donc testable)
import type { Carte, Evenement, MessageClient, MessageServeur, Personne, Proposition } from '../src/protocole.ts';

/** À qui envoyer un message : l'émetteur seul, ou tout le monde. */
export interface Sortie {
  a: 'emetteur' | 'tous';
  message: MessageServeur;
}

export interface Sauvegarde {
  revision: number;
  cartes: Carte[];
}

const CARTES_MAX = 200;

export class Salle {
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

  /** Un message valide (voir validation.ts) arrive du client `client`. */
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

  /** Le client `client` s'est déconnecté. */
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
