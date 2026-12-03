// src/vue.ts : afficher le tableau sans voler le focus ni la saisie en cours
import { COLONNES, type Colonne } from './protocole.ts';
import type { CarteAffichee, Tableau } from './etat.ts';
import type { Connexion } from './connexion.ts';
import { nouvelId } from './identifiant.ts';

const ORDRE = Object.keys(COLONNES) as Colonne[];

export function monterVue(racine: HTMLElement, tableau: Tableau, connexion: Connexion): () => void {
  const listes = new Map<Colonne, HTMLUListElement>();
  const elements = new Map<string, HTMLLIElement>(); // un élément par carte, réutilisé d'un rendu à l'autre
  let enEdition: { id: string; version: number } | null = null;

  racine.replaceChildren(
    ...ORDRE.map((colonne) => {
      const section = document.createElement('section');
      section.className = 'colonne';
      const titre = document.createElement('h2');
      titre.id = `titre-${colonne}`;
      titre.textContent = COLONNES[colonne];
      const liste = document.createElement('ul');
      liste.setAttribute('aria-labelledby', titre.id);
      listes.set(colonne, liste);
      section.append(titre, liste);
      return section;
    }),
  );

  // Un seul écouteur pour tous les boutons (délégation d'événements)
  racine.addEventListener('click', (e) => {
    const bouton = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-action]');
    const id = bouton?.closest<HTMLElement>('[data-id]')?.dataset.id;
    const carte = id ? tableau.carte(id) : undefined;
    if (!bouton || !carte) return;
    const rang = ORDRE.indexOf(carte.colonne);
    switch (bouton.dataset.action) {
      case 'gauche':
      case 'droite': {
        const colonne = ORDRE[rang + (bouton.dataset.action === 'gauche' ? -1 : 1)];
        connexion.proposer({ type: 'modifier', requete: nouvelId(), id: carte.id, version: carte.version, changements: { colonne } });
        break;
      }
      case 'renommer':
        enEdition = { id: carte.id, version: carte.version }; // la version au début de la saisie
        connexion.signalerEdition(carte.id);
        rendre();
        elements.get(carte.id)?.querySelector('input')?.focus();
        break;
      case 'supprimer':
        connexion.proposer({ type: 'supprimer', requete: nouvelId(), id: carte.id, version: carte.version });
        break;
      case 'annuler':
        terminerEdition(carte.id);
        break;
    }
  });

  racine.addEventListener('submit', (e) => {
    e.preventDefault();
    const formulaire = e.target as HTMLFormElement;
    const id = formulaire.closest<HTMLElement>('[data-id]')?.dataset.id;
    const titre = new FormData(formulaire).get('titre')?.toString().trim() ?? '';
    if (!id || !enEdition || titre === '') return;
    const carte = tableau.carte(id);
    if (carte && titre !== carte.titre) {
      // La version du DÉBUT de la saisie : si quelqu'un a modifié la carte entre-temps, le serveur refusera
      connexion.proposer({ type: 'modifier', requete: nouvelId(), id, version: enEdition.version, changements: { titre } });
    }
    terminerEdition(id);
  });

  racine.addEventListener('keydown', (e) => {
    const id = (e.target as HTMLElement).closest<HTMLElement>('[data-id]')?.dataset.id;
    if (e.key === 'Escape' && enEdition && id === enEdition.id) terminerEdition(id);
  });

  function terminerEdition(id: string): void {
    enEdition = null;
    connexion.signalerEdition(null);
    const element = elements.get(id);
    element?.querySelector('form')?.remove();
    rendre();
    elements.get(id)?.querySelector<HTMLButtonElement>('[data-action="renommer"]')?.focus();
  }

  function rendre(): void {
    // 1. Retenir l'élément qui a le focus : sa carte, et le bouton ou le champ concerné
    const actif = document.activeElement as HTMLElement | null;
    const carteActive = actif?.closest<HTMLElement>('[data-id]');
    const focus = carteActive
      ? {
          id: carteActive.dataset.id!,
          selecteur: actif instanceof HTMLInputElement ? 'input' : `[data-action="${actif!.dataset.action}"]`,
          selection: actif instanceof HTMLInputElement ? [actif.selectionStart, actif.selectionEnd] : null,
        }
      : null;

    const cartes = tableau.cartes();
    const presentes = new Set(cartes.map((c) => c.id));
    if (enEdition && !presentes.has(enEdition.id)) enEdition = null; // carte supprimée par un autre

    // 2. Mettre à jour chaque colonne en déplaçant le moins d'éléments possible
    for (const colonne of ORDRE) {
      const liste = listes.get(colonne)!;
      let precedent: Element | null = null;
      for (const carte of cartes.filter((c) => c.colonne === colonne)) {
        const element = elements.get(carte.id) ?? creerElement(carte.id);
        mettreAJour(element, carte);
        const attendu: Element | null = precedent ? precedent.nextElementSibling : liste.firstElementChild;
        if (attendu !== element) liste.insertBefore(element, attendu);
        precedent = element;
      }
      // Ce qui reste après le dernier élément attendu n'a plus sa place dans cette colonne
      while ((precedent ? precedent.nextElementSibling : liste.firstElementChild) !== null) {
        (precedent ? precedent.nextElementSibling : liste.firstElementChild)!.remove();
      }
    }
    for (const id of elements.keys()) if (!presentes.has(id)) elements.delete(id);

    // 3. Rendre le focus s'il a été perdu dans un déplacement
    if (focus && (document.activeElement === document.body || document.activeElement === null)) {
      const element = elements.get(focus.id);
      const cible =
        element?.querySelector<HTMLElement>(`${focus.selecteur}:not([hidden])`) ??
        element?.querySelector<HTMLElement>('button:not([hidden])');
      cible?.focus();
      if (cible instanceof HTMLInputElement && focus.selection) {
        cible.setSelectionRange(focus.selection[0], focus.selection[1]); // le curseur reste où il était
      }
    }
  }

  function creerElement(id: string): HTMLLIElement {
    const element = document.createElement('li');
    element.className = 'carte';
    element.dataset.id = id;
    element.innerHTML = `
      <p class="titre"></p>
      <p class="meta"></p>
      <div class="outils">
        <button type="button" data-action="gauche"><span aria-hidden="true">←</span></button>
        <button type="button" data-action="renommer">Renommer</button>
        <button type="button" data-action="supprimer">Supprimer</button>
        <button type="button" data-action="droite"><span aria-hidden="true">→</span></button>
      </div>`;
    elements.set(id, element);
    return element;
  }

  function mettreAJour(element: HTMLLIElement, carte: CarteAffichee): void {
    element.querySelector('.titre')!.textContent = carte.titre; // textContent : jamais de HTML venu du réseau
    element.classList.toggle('en-attente', carte.enAttente);

    const editeurs = tableau.personnes.filter((p) => p.edite === carte.id && p.id !== tableau.moi).map((p) => p.nom);
    const meta: string[] = [];
    if (carte.enAttente) meta.push('envoi en cours…');
    if (editeurs.length) meta.push(`${editeurs.join(', ')} modifie cette carte`);
    element.querySelector('.meta')!.textContent = meta.join(' · ');

    const rang = ORDRE.indexOf(carte.colonne);
    const gauche = element.querySelector<HTMLButtonElement>('[data-action="gauche"]')!;
    const droite = element.querySelector<HTMLButtonElement>('[data-action="droite"]')!;
    gauche.hidden = rang === 0;
    droite.hidden = rang === ORDRE.length - 1;
    if (rang > 0) gauche.setAttribute('aria-label', `Déplacer « ${carte.titre} » vers ${COLONNES[ORDRE[rang - 1]]}`);
    if (rang < ORDRE.length - 1) droite.setAttribute('aria-label', `Déplacer « ${carte.titre} » vers ${COLONNES[ORDRE[rang + 1]]}`);
    element.querySelector('[data-action="renommer"]')!.setAttribute('aria-label', `Renommer « ${carte.titre} »`);
    element.querySelector('[data-action="supprimer"]')!.setAttribute('aria-label', `Supprimer « ${carte.titre} »`);

    // Le formulaire de saisie n'est créé qu'une fois : un rendu ne doit pas effacer ce qu'on tape
    const edite = enEdition?.id === carte.id;
    let formulaire = element.querySelector('form');
    if (edite && !formulaire) {
      formulaire = document.createElement('form');
      formulaire.innerHTML = `
        <label>Nouveau titre <input name="titre" required maxlength="120"></label>
        <button type="submit">Enregistrer</button>
        <button type="button" data-action="annuler">Annuler</button>`;
      formulaire.querySelector('input')!.value = carte.titre;
      element.querySelector('.outils')!.before(formulaire);
    } else if (!edite && formulaire) {
      formulaire.remove();
    }
    element.querySelector<HTMLElement>('.outils')!.hidden = edite;
  }

  return tableau.abonner(rendre);
}
