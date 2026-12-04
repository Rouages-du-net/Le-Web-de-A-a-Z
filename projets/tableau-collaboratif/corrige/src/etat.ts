// src/etat.ts : l'état partagé vu du navigateur = état confirmé + propositions en attente
import type { Carte, Evenement, MessageServeur, Personne, Proposition } from './protocole.ts';

export interface CarteAffichee extends Carte {
  enAttente: boolean; // modifiée localement, pas encore confirmée par le serveur
}

export class Tableau {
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
        if (this.#recus > 0) this.annoncer(`${this.#recus} changement(s) reçu(s) pendant la coupure.`);
        break;
      case 'evenement':
        this.#appliquer(message.evenement);
        break;
      case 'refus':
        this.#retirer(message.requete);
        if (message.carte) this.#confirme.set(message.carte.id, message.carte);
        this.annoncer(
          message.raison === 'conflit'
            ? `Modification annulée : « ${message.carte?.titre} » a été modifiée par quelqu'un d'autre entre-temps.`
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
  if (op.type === 'creee') return `${auteur} a ajouté « ${op.carte.titre} ».`;
  if (op.type === 'supprimee') return `${auteur} a supprimé une carte.`;
  return `${auteur} a modifié « ${op.carte.titre} » (${NOMS_COLONNES[op.carte.colonne]}).`;
}
