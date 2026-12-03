// Code des exemples interactifs de la page `05-autonomie-professionnelle/05-ateliers/11-atelier-composants-natifs.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quiz (séance 1) : minuteurs lancés par connectedCallback quand un élément est déplacé. */
export const quizMinuteurs = `class HorlogeLive extends HTMLElement {
  connectedCallback(): void {
    setInterval(() => {
      this.textContent = new Date().toLocaleTimeString('fr-FR');
    }, 1000);
  }
}
customElements.define('horloge-live', HorlogeLive);

const horloge = document.createElement('horloge-live');
const listeA = document.querySelector('#a')!;
const listeB = document.querySelector('#b')!;
listeA.append(horloge);
listeB.append(horloge); // un élément déjà dans la page est déplacé, pas copié
listeA.append(horloge);
listeB.append(horloge);`;

/** Playground (séance 1) : <delai-retour>, cycle de vie, propriété reflétée, mise à niveau tardive. */
export const playgroundDelai: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Mes emprunts</h1>
  <ul id="emprunts">
    <li>
      <span class="titre">Le Petit Prince</span>
      <delai-retour data-dans="2"></delai-retour>
    </li>
    <li>
      <span class="titre">Persepolis, tome 1</span>
      <delai-retour data-dans="-4"></delai-retour>
    </li>
    <li>
      <span class="titre">Dune</span>
      <delai-retour id="dune" data-dans="12"></delai-retour>
    </li>
  </ul>
  <p class="actions">
    <button type="button" id="prolonger">Prolonger « Dune » de 7 jours</button>
    <button type="button" id="deplacer">Déplacer « Dune » en tête de liste</button>
    <button type="button" id="retirer">Retirer « Dune »</button>
  </p>
  <p>Minuteurs actifs : <output id="actifs">0</output></p>
  <script type="module" src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 34rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  color: #0f172a;
  background: #f8fafc;
}
h1 { font-size: 1.4rem; }
ul { padding: 0; list-style: none; }
li {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.5rem 0;
  border-bottom: 1px solid #cbd5e1;
}
.titre { font-weight: 600; }
delai-retour[data-etat="retard"] { color: #b91c1c; font-weight: 600; }
.actions { display: flex; flex-wrap: wrap; gap: 0.5rem; }
button {
  font: inherit;
  padding: 0.35rem 0.8rem;
  border: none;
  border-radius: 6px;
  background: #1e3a8a;
  color: white;
  cursor: pointer;
}
button:focus-visible { outline: 3px solid #b45309; outline-offset: 2px; }`,
  '/script.ts': `// <delai-retour date="AAAA-MM-JJ"> : « à rendre dans 3 jours », mis à jour chaque minute.
const relatif = new Intl.RelativeTimeFormat('fr', { numeric: 'auto' });
const JOUR = 86_400_000;
let minuteursActifs = 0; // pour l'expérience seulement : un composant réel ne compte rien
const affichageActifs = document.querySelector<HTMLOutputElement>('#actifs')!;

/** Date locale au format AAAA-MM-JJ (toISOString donnerait la date en UTC). */
function versTexte(d: Date): string {
  const deux = (n: number) => String(n).padStart(2, '0');
  return \`\${d.getFullYear()}-\${deux(d.getMonth() + 1)}-\${deux(d.getDate())}\`;
}

/** Nombre de jours entre aujourd'hui et la date (négatif si elle est passée). */
function joursAvant(date: Date, maintenant = new Date()): number {
  const minuit = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  return Math.round((minuit(date) - minuit(maintenant)) / JOUR);
}

class DelaiRetour extends HTMLElement {
  static observedAttributes = ['date'];
  #minuteur: number | undefined;

  // Propriété reflétée : el.date = '2027-01-10' écrit l'attribut, qui déclenche l'affichage
  get date(): string {
    return this.getAttribute('date') ?? '';
  }
  set date(valeur: string) {
    this.setAttribute('date', valeur);
  }

  connectedCallback(): void {
    this.#adopter('date');
    this.#afficher();
    this.#minuteur = window.setInterval(() => this.#afficher(), 60_000);
    affichageActifs.value = String(++minuteursActifs);
    console.log('connecté :', this.date);
  }

  disconnectedCallback(): void {
    window.clearInterval(this.#minuteur); // sans cette ligne, chaque déplacement ajoute un minuteur
    affichageActifs.value = String(--minuteursActifs);
    console.log('déconnecté :', this.date);
  }

  attributeChangedCallback(nom: string, avant: string | null, apres: string | null): void {
    console.log(\`attribut \${nom} : \${avant} → \${apres}\`);
    this.#afficher();
  }

  // Une valeur posée sur la propriété AVANT customElements.define masque le setter : on la rejoue
  #adopter(propriete: 'date'): void {
    if (Object.hasOwn(this, propriete)) {
      const valeur = this[propriete];
      delete (this as Partial<this>)[propriete];
      this[propriete] = valeur;
    }
  }

  #afficher(): void {
    const date = new Date(\`\${this.date}T12:00:00\`);
    if (Number.isNaN(date.getTime())) {
      this.textContent = 'date de retour inconnue';
      delete this.dataset.etat;
      return;
    }
    const jours = joursAvant(date);
    if (jours < 0) {
      this.textContent = \`en retard de \${-jours} jour\${jours < -1 ? 's' : ''}\`;
      this.dataset.etat = 'retard';
    } else {
      this.textContent = \`à rendre \${relatif.format(jours, 'day')}\`;
      this.dataset.etat = 'en-cours';
    }
  }
}

// Les dates de l'exemple sont calculées à partir d'aujourd'hui (attribut data-dans)
for (const el of document.querySelectorAll<HTMLElement>('delai-retour[data-dans]')) {
  const date = new Date();
  date.setDate(date.getDate() + Number(el.dataset.dans));
  el.setAttribute('date', versTexte(date));
}

// Expérience : un élément créé et renseigné AVANT la définition de la classe
const tardif = document.createElement('delai-retour') as DelaiRetour;
tardif.date = versTexte(new Date(Date.now() + 20 * JOUR)); // pas encore de setter : propriété ordinaire posée sur l'objet
const ligne = document.createElement('li');
ligne.innerHTML = '<span class="titre">Maus</span>';
ligne.append(tardif);
document.querySelector('#emprunts')!.append(ligne);

customElements.define('delai-retour', DelaiRetour);

const dune = document.querySelector<DelaiRetour>('#dune')!;
const liste = document.querySelector<HTMLUListElement>('#emprunts')!;

document.querySelector('#prolonger')!.addEventListener('click', () => {
  const date = new Date(\`\${dune.date}T12:00:00\`);
  date.setDate(date.getDate() + 7);
  dune.date = versTexte(date);
});

document.querySelector('#deplacer')!.addEventListener('click', () => {
  liste.prepend(dune.closest('li')!); // un déplacement = déconnexion puis connexion
});

const boutonRetirer = document.querySelector<HTMLButtonElement>('#retirer')!;
let ligneDune: HTMLLIElement | null = null;
boutonRetirer.addEventListener('click', () => {
  if (ligneDune) {
    liste.append(ligneDune);
    ligneDune = null;
    boutonRetirer.textContent = 'Retirer « Dune »';
  } else {
    ligneDune = dune.closest('li');
    ligneDune!.remove();
    boutonRetirer.textContent = 'Remettre « Dune »';
  }
});`,
};

/** Quiz (séance 2) : cascade entre la page, ::slotted et le Shadow DOM. */
export const quizSlotted = `<style>
  p { color: red; } /* feuille de style de la page */
</style>

<fiche-livre>
  <p>Résumé</p>
</fiche-livre>

<script type="module">
  class FicheLivre extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: 'open' }).innerHTML = \`
        <style>
          ::slotted(p) { color: blue; }
          p { color: green; }
        </style>
        <p>Interne</p>
        <slot></slot>\`;
    }
  }
  customElements.define('fiche-livre', FicheLivre);
</script>`;

/** Playground (séance 2) : <carte-document>, template, slots nommés, slotchange, ::part, variables CSS. */
export const playgroundCarte: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Nouveautés de la médiathèque</h1>
  <h2>Romans</h2>
  <div class="grille">
    <carte-document disponible>
      <span slot="titre">L'Anomalie</span>
      <span slot="auteur">Hervé Le Tellier</span>
      <p>Un avion atterrit deux fois, à trois mois d'intervalle, avec les mêmes passagers.</p>
      <button slot="actions" type="button">Réserver</button>
    </carte-document>
    <carte-document>
      <span slot="titre">Les Furtifs</span>
      <span slot="auteur">Alain Damasio</span>
      <p>Des créatures qui vivent dans les angles morts de la vision humaine.</p>
    </carte-document>
  </div>
  <h2>Bandes dessinées</h2>
  <div class="grille">
    <carte-document disponible>
      <span slot="titre">Blacksad</span>
      <p>Un détective privé dans l'Amérique des années 1950.</p>
      <button slot="actions" type="button">Réserver</button>
      <button slot="actions" type="button">Ajouter à ma liste</button>
    </carte-document>
  </div>
  <p>
    <button type="button" id="basculer">Rendre « Les Furtifs » disponible</button>
    <button type="button" id="actions">Ajouter un bouton à « Les Furtifs »</button>
  </p>
  <script type="module" src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 40rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  color: #0f172a;
  background: #f8fafc;
}
h1 { font-size: 1.4rem; }
h2 { font-size: 1.15rem; }
.grille { display: grid; grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr)); gap: 1rem; }

/* Thème de la page : variables CSS (elles traversent le Shadow DOM) */
carte-document { --carte-accent: #1e3a8a; --carte-rayon: 10px; }

/* Parties exposées par le composant */
carte-document::part(badge) { text-transform: uppercase; letter-spacing: 0.05em; }
carte-document::part(titre) { font-family: Georgia, serif; }

/* Le contenu distribué reste dans le DOM de la page : ces règles s'appliquent */
carte-document p { margin: 0.5rem 0 0; }

button {
  font: inherit;
  padding: 0.35rem 0.8rem;
  border: none;
  border-radius: 6px;
  background: #1e3a8a;
  color: white;
  cursor: pointer;
}
button:focus-visible { outline: 3px solid #b45309; outline-offset: 2px; }`,
  '/script.ts': `// <carte-document> : Shadow DOM, <template>, slots nommés, parties et variables CSS.
const modele = document.createElement('template');
modele.innerHTML = \`
  <style>
    :host {
      display: block;
      padding: 1rem;
      border: 1px solid #cbd5e1;
      border-left: 6px solid var(--carte-accent, #334155);
      border-radius: var(--carte-rayon, 6px);
      background: var(--carte-fond, #ffffff);
    }
    :host([hidden]) { display: none; }
    [part='titre'] { margin: 0; font-size: 1.1rem; font-weight: 700; }
    .auteur { margin: 0.15rem 0 0; color: #334155; }
    [part='badge'] {
      display: inline-block;
      margin-top: 0.5rem;
      padding: 0.1rem 0.5rem;
      border-radius: 999px;
      font-size: 0.8rem;
      background: #e2e8f0;
      color: #1e293b;
    }
    :host([disponible]) [part='badge'] { background: #dcfce7; color: #14532d; }
    ::slotted(p) { color: #334155; }
    [part='actions'] { display: flex; gap: 0.5rem; margin-top: 0.75rem; }
    [part='actions'][hidden] { display: none; }
  </style>
  <p part="titre" role="heading" aria-level="3"><slot name="titre">Sans titre</slot></p>
  <p class="auteur"><slot name="auteur"></slot></p>
  <span part="badge"></span>
  <slot></slot>
  <div part="actions"><slot name="actions"></slot></div>
\`;

class CarteDocument extends HTMLElement {
  static observedAttributes = ['disponible', 'niveau'];
  #racine: ShadowRoot;

  constructor() {
    super();
    this.#racine = this.attachShadow({ mode: 'open' });
    this.#racine.append(modele.content.cloneNode(true));

    // slotchange : le contenu distribué a changé ; on cache le pied s'il n'a aucun bouton
    const slotActions = this.#racine.querySelector<HTMLSlotElement>('slot[name="actions"]')!;
    slotActions.addEventListener('slotchange', () => this.#afficherActions(slotActions));
    this.#afficherActions(slotActions);
  }

  get disponible(): boolean {
    return this.hasAttribute('disponible');
  }
  set disponible(valeur: boolean) {
    this.toggleAttribute('disponible', valeur);
  }

  attributeChangedCallback(): void {
    this.#racine.querySelector('[part="badge"]')!.textContent = this.disponible ? 'Disponible' : 'Emprunté';
    // Le niveau de titre dépend de la page qui utilise la carte : on le laisse choisir
    const niveau = Number(this.getAttribute('niveau'));
    const titre = this.#racine.querySelector('[part="titre"]')!;
    titre.setAttribute('aria-level', String(niveau >= 2 && niveau <= 6 ? niveau : 3));
  }

  connectedCallback(): void {
    this.attributeChangedCallback(); // aucun attribut observé présent : afficher quand même
  }

  #afficherActions(slot: HTMLSlotElement): void {
    const vide = slot.assignedElements().length === 0;
    (slot.parentElement as HTMLElement).hidden = vide;
  }
}

customElements.define('carte-document', CarteDocument);

const furtifs = document.querySelectorAll<CarteDocument>('carte-document')[1];
const basculer = document.querySelector<HTMLButtonElement>('#basculer')!;
basculer.addEventListener('click', () => {
  furtifs.disponible = !furtifs.disponible;
  basculer.textContent = furtifs.disponible ? 'Rendre « Les Furtifs » emprunté' : 'Rendre « Les Furtifs » disponible';
});

document.querySelector('#actions')!.addEventListener('click', () => {
  const bouton = document.createElement('button');
  bouton.type = 'button';
  bouton.slot = 'actions';
  bouton.textContent = 'Réserver';
  furtifs.append(bouton);
});`,
};

/** Quiz (séance 3) : un élément personnalisé non associé aux formulaires et FormData. */
export const quizFormData = `<form id="profil">
  <input name="pseudo" value="lea">
  <choix-couleur name="couleur"></choix-couleur>
</form>

<script type="module">
  class ChoixCouleur extends HTMLElement {
    get value() {
      return 'bleu';
    }
    connectedCallback() {
      this.textContent = 'Couleur : bleu';
    }
  }
  customElements.define('choix-couleur', ChoixCouleur);

  const donnees = new FormData(document.querySelector('#profil'));
  console.log([...donnees.entries()]);
</script>`;

/** Playground (séance 3) : <note-etoiles>, champ de formulaire associé (ElementInternals). */
export const playgroundNote: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Votre avis sur « L'Anomalie »</h1>
  <form id="avis">
    <fieldset id="champs">
      <legend>Avis de lecture</legend>
      <p>
        <label for="note">Note (obligatoire)</label>
        <note-etoiles id="note" name="note" required></note-etoiles>
      </p>
      <p>
        <label for="commentaire">Commentaire</label>
        <textarea id="commentaire" name="commentaire" rows="3"></textarea>
      </p>
    </fieldset>
    <p class="actions">
      <button type="submit">Envoyer</button>
      <button type="reset">Effacer</button>
      <label><input type="checkbox" id="desactiver"> Désactiver le formulaire</label>
    </p>
  </form>
  <h2>Données envoyées</h2>
  <output id="resultat" for="note commentaire">Rien pour l'instant.</output>
  <script type="module" src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 34rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  color: #0f172a;
  background: #f8fafc;
}
h1 { font-size: 1.3rem; }
h2 { font-size: 1.1rem; }
fieldset { border: 1px solid #94a3b8; border-radius: 8px; }
label { display: block; font-weight: 600; margin-bottom: 0.25rem; }
.actions label { display: inline; font-weight: 400; }
textarea { width: 100%; font: inherit; box-sizing: border-box; }
/* État personnalisé exposé par le composant après un envoi refusé */
note-etoiles:state(signale) { outline: 2px dashed #b91c1c; outline-offset: 4px; }
.actions { display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: center; }
button {
  font: inherit;
  padding: 0.35rem 0.8rem;
  border: none;
  border-radius: 6px;
  background: #1e3a8a;
  color: white;
  cursor: pointer;
}
button:focus-visible { outline: 3px solid #b45309; outline-offset: 2px; }
#resultat { display: block; white-space: pre-wrap; font-family: ui-monospace, monospace; }`,
  '/script.ts': `// <note-etoiles> : un champ de formulaire sur mesure (form-associated custom element).
const modele = document.createElement('template');
modele.innerHTML = \`
  <style>
    :host {
      display: inline-flex;
      gap: 0.15rem;
      font-size: var(--note-taille, 1.75rem);
      line-height: 1;
      cursor: pointer;
      border-radius: 6px;
    }
    :host(:focus-visible) { outline: 3px solid var(--note-focus, #1d4ed8); outline-offset: 2px; }
    :host(:state(desactive)) { cursor: not-allowed; opacity: 0.6; }
    span { color: var(--note-vide, #475569); }
    span.pleine { color: var(--note-pleine, #b45309); }
  </style>
  <div part="etoiles"></div>
\`;

class NoteEtoiles extends HTMLElement {
  static formAssociated = true; // le navigateur traite l'élément comme un champ de formulaire
  static observedAttributes = ['valeur', 'max', 'required'];

  #internes: ElementInternals;
  #etoiles: HTMLDivElement;
  #valeurInitiale = 0;
  #desactive = false;

  constructor() {
    super();
    this.#internes = this.attachInternals();
    this.#internes.role = 'slider'; // sémantique par défaut, qu'un attribut role de la page peut remplacer
    this.#internes.ariaValueMin = '0';
    const racine = this.attachShadow({ mode: 'open' });
    racine.append(modele.content.cloneNode(true));
    this.#etoiles = racine.querySelector('div')!;
    this.#etoiles.addEventListener('click', (e) => {
      const etoile = (e.target as HTMLElement).closest('span');
      if (etoile) this.#choisir(Number(etoile.dataset.rang));
    });
    this.addEventListener('keydown', (e) => this.#clavier(e));
    // Envoi refusé pour cause d'invalidité : on expose un état stylable, note-etoiles:state(signale)
    this.addEventListener('invalid', () => this.#internes.states.add('signale'));
  }

  // --- API publique : propriétés reflétées et API de formulaire ---
  get max(): number {
    const n = Number(this.getAttribute('max'));
    return Number.isInteger(n) && n >= 1 && n <= 10 ? n : 5;
  }
  set max(n: number) {
    this.setAttribute('max', String(n));
  }
  get valeur(): number {
    const n = Number(this.getAttribute('valeur'));
    return Number.isInteger(n) ? Math.min(Math.max(n, 0), this.max) : 0;
  }
  set valeur(n: number) {
    this.setAttribute('valeur', String(n));
  }
  get required(): boolean {
    return this.hasAttribute('required');
  }
  set required(oui: boolean) {
    this.toggleAttribute('required', oui);
  }
  get name(): string {
    return this.getAttribute('name') ?? '';
  }
  set name(nom: string) {
    this.setAttribute('name', nom); // un framework peut écrire la propriété : il faut un setter
  }
  get form(): HTMLFormElement | null {
    return this.#internes.form;
  }
  get validity(): ValidityState {
    return this.#internes.validity;
  }
  get validationMessage(): string {
    return this.#internes.validationMessage;
  }
  checkValidity(): boolean {
    return this.#internes.checkValidity();
  }
  reportValidity(): boolean {
    return this.#internes.reportValidity();
  }

  // --- Cycle de vie ---
  connectedCallback(): void {
    this.#valeurInitiale = this.valeur;
    if (!this.hasAttribute('tabindex')) this.tabIndex = this.#desactive ? -1 : 0;
    this.#mettreAJour();
  }

  attributeChangedCallback(): void {
    this.#mettreAJour();
  }

  // --- Rappels de formulaire, appelés par le navigateur ---
  formResetCallback(): void {
    this.valeur = this.#valeurInitiale;
    this.#internes.states.delete('signale');
  }

  formDisabledCallback(desactive: boolean): void {
    this.#desactive = desactive; // un <fieldset disabled> parent compte aussi
    this.tabIndex = desactive ? -1 : 0;
    this.#internes.ariaDisabled = String(desactive);
    if (desactive) this.#internes.states.add('desactive');
    else this.#internes.states.delete('desactive');
  }

  formStateRestoreCallback(etat: string | File | FormData | null): void {
    // retour arrière, restauration de session : le navigateur rend la valeur mémorisée
    if (typeof etat === 'string') this.valeur = Number(etat);
  }

  // --- Interne ---
  #choisir(n: number): void {
    if (this.#desactive || n === this.valeur) return;
    this.valeur = n;
    this.#internes.states.delete('signale');
    this.dispatchEvent(new Event('input', { bubbles: true }));
    this.dispatchEvent(new Event('change', { bubbles: true }));
  }

  #clavier(e: KeyboardEvent): void {
    const pas: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 };
    let cible: number | undefined;
    if (e.key in pas) cible = this.valeur + pas[e.key];
    else if (e.key === 'Home') cible = 0;
    else if (e.key === 'End') cible = this.max;
    else if (/^[0-9]$/.test(e.key)) cible = Number(e.key);
    if (cible === undefined) return;
    e.preventDefault(); // pas de défilement de la page avec les flèches
    this.#choisir(Math.min(Math.max(cible, 0), this.max));
  }

  #mettreAJour(): void {
    const { valeur, max } = this;
    // Les étoiles sont décoratives : la valeur est annoncée par le rôle slider
    this.#etoiles.replaceChildren(
      ...Array.from({ length: max }, (_, i) => {
        const etoile = document.createElement('span');
        etoile.dataset.rang = String(i + 1);
        etoile.textContent = i < valeur ? '★' : '☆';
        etoile.className = i < valeur ? 'pleine' : '';
        etoile.setAttribute('aria-hidden', 'true');
        return etoile;
      }),
    );
    this.#internes.ariaValueMax = String(max);
    this.#internes.ariaValueNow = String(valeur);
    this.#internes.ariaValueText = valeur === 0 ? 'aucune note' : \`\${valeur} sur \${max}\`;

    // La valeur envoyée avec le formulaire, et sa validité
    this.#internes.setFormValue(valeur === 0 ? null : String(valeur), String(valeur));
    if (this.required && valeur === 0) {
      this.#internes.setValidity({ valueMissing: true }, 'Choisissez une note.', this.#etoiles);
    } else {
      this.#internes.setValidity({});
    }
  }
}

customElements.define('note-etoiles', NoteEtoiles);

// --- La page : un formulaire ordinaire, qui ignore tout du composant ---
const formulaire = document.querySelector<HTMLFormElement>('#avis')!;
const resultat = document.querySelector<HTMLOutputElement>('#resultat')!;

formulaire.addEventListener('submit', (e) => {
  e.preventDefault();
  const donnees = new FormData(formulaire);
  resultat.value = [...donnees].map(([cle, valeur]) => \`\${cle} = \${String(valeur)}\`).join('\\n');
});

formulaire.addEventListener('reset', () => {
  resultat.value = 'Formulaire effacé.';
});

document.querySelector<HTMLInputElement>('#desactiver')!.addEventListener('change', (e) => {
  document.querySelector<HTMLFieldSetElement>('#champs')!.disabled = (e.target as HTMLInputElement).checked;
});`,
};

/** Playground (séance 4) : le composant natif dans React, non contrôlé et piloté, comparé à un composant React. */
export const playgroundReact: Record<string, string> = {
  '/App.tsx': `import { useEffect, useRef, useState, type FormEvent } from 'react';

// --- Le composant natif de la séance 3, inchangé ---
const modele = document.createElement('template');
modele.innerHTML = \`
  <style>
    :host {
      display: inline-flex;
      gap: 0.15rem;
      font-size: var(--note-taille, 1.75rem);
      line-height: 1;
      cursor: pointer;
      border-radius: 6px;
    }
    :host(:focus-visible) { outline: 3px solid var(--note-focus, #1d4ed8); outline-offset: 2px; }
    :host(:state(desactive)) { cursor: not-allowed; opacity: 0.6; }
    span { color: var(--note-vide, #475569); }
    span.pleine { color: var(--note-pleine, #b45309); }
  </style>
  <div part="etoiles"></div>
\`;

class NoteEtoiles extends HTMLElement {
  static formAssociated = true; // le navigateur traite l'élément comme un champ de formulaire
  static observedAttributes = ['valeur', 'max', 'required'];

  #internes: ElementInternals;
  #etoiles: HTMLDivElement;
  #valeurInitiale = 0;
  #desactive = false;

  constructor() {
    super();
    this.#internes = this.attachInternals();
    this.#internes.role = 'slider'; // sémantique par défaut, qu'un attribut role de la page peut remplacer
    this.#internes.ariaValueMin = '0';
    const racine = this.attachShadow({ mode: 'open' });
    racine.append(modele.content.cloneNode(true));
    this.#etoiles = racine.querySelector('div')!;
    this.#etoiles.addEventListener('click', (e) => {
      const etoile = (e.target as HTMLElement).closest('span');
      if (etoile) this.#choisir(Number(etoile.dataset.rang));
    });
    this.addEventListener('keydown', (e) => this.#clavier(e));
    // Envoi refusé pour cause d'invalidité : on expose un état stylable, note-etoiles:state(signale)
    this.addEventListener('invalid', () => this.#internes.states.add('signale'));
  }

  // --- API publique : propriétés reflétées et API de formulaire ---
  get max(): number {
    const n = Number(this.getAttribute('max'));
    return Number.isInteger(n) && n >= 1 && n <= 10 ? n : 5;
  }
  set max(n: number) {
    this.setAttribute('max', String(n));
  }
  get valeur(): number {
    const n = Number(this.getAttribute('valeur'));
    return Number.isInteger(n) ? Math.min(Math.max(n, 0), this.max) : 0;
  }
  set valeur(n: number) {
    this.setAttribute('valeur', String(n));
  }
  get required(): boolean {
    return this.hasAttribute('required');
  }
  set required(oui: boolean) {
    this.toggleAttribute('required', oui);
  }
  get name(): string {
    return this.getAttribute('name') ?? '';
  }
  set name(nom: string) {
    this.setAttribute('name', nom); // un framework peut écrire la propriété : il faut un setter
  }
  get form(): HTMLFormElement | null {
    return this.#internes.form;
  }
  get validity(): ValidityState {
    return this.#internes.validity;
  }
  get validationMessage(): string {
    return this.#internes.validationMessage;
  }
  checkValidity(): boolean {
    return this.#internes.checkValidity();
  }
  reportValidity(): boolean {
    return this.#internes.reportValidity();
  }

  // --- Cycle de vie ---
  connectedCallback(): void {
    this.#valeurInitiale = this.valeur;
    if (!this.hasAttribute('tabindex')) this.tabIndex = this.#desactive ? -1 : 0;
    this.#mettreAJour();
  }

  attributeChangedCallback(): void {
    this.#mettreAJour();
  }

  // --- Rappels de formulaire, appelés par le navigateur ---
  formResetCallback(): void {
    this.valeur = this.#valeurInitiale;
    this.#internes.states.delete('signale');
  }

  formDisabledCallback(desactive: boolean): void {
    this.#desactive = desactive; // un <fieldset disabled> parent compte aussi
    this.tabIndex = desactive ? -1 : 0;
    this.#internes.ariaDisabled = String(desactive);
    if (desactive) this.#internes.states.add('desactive');
    else this.#internes.states.delete('desactive');
  }

  formStateRestoreCallback(etat: string | File | FormData | null): void {
    // retour arrière, restauration de session : le navigateur rend la valeur mémorisée
    if (typeof etat === 'string') this.valeur = Number(etat);
  }

  // --- Interne ---
  #choisir(n: number): void {
    if (this.#desactive || n === this.valeur) return;
    this.valeur = n;
    this.#internes.states.delete('signale');
    this.dispatchEvent(new Event('input', { bubbles: true }));
    this.dispatchEvent(new Event('change', { bubbles: true }));
  }

  #clavier(e: KeyboardEvent): void {
    const pas: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 };
    let cible: number | undefined;
    if (e.key in pas) cible = this.valeur + pas[e.key];
    else if (e.key === 'Home') cible = 0;
    else if (e.key === 'End') cible = this.max;
    else if (/^[0-9]$/.test(e.key)) cible = Number(e.key);
    if (cible === undefined) return;
    e.preventDefault(); // pas de défilement de la page avec les flèches
    this.#choisir(Math.min(Math.max(cible, 0), this.max));
  }

  #mettreAJour(): void {
    const { valeur, max } = this;
    // Les étoiles sont décoratives : la valeur est annoncée par le rôle slider
    this.#etoiles.replaceChildren(
      ...Array.from({ length: max }, (_, i) => {
        const etoile = document.createElement('span');
        etoile.dataset.rang = String(i + 1);
        etoile.textContent = i < valeur ? '★' : '☆';
        etoile.className = i < valeur ? 'pleine' : '';
        etoile.setAttribute('aria-hidden', 'true');
        return etoile;
      }),
    );
    this.#internes.ariaValueMax = String(max);
    this.#internes.ariaValueNow = String(valeur);
    this.#internes.ariaValueText = valeur === 0 ? 'aucune note' : \`\${valeur} sur \${max}\`;

    // La valeur envoyée avec le formulaire, et sa validité
    this.#internes.setFormValue(valeur === 0 ? null : String(valeur), String(valeur));
    if (this.required && valeur === 0) {
      this.#internes.setValidity({ valueMissing: true }, 'Choisissez une note.', this.#etoiles);
    } else {
      this.#internes.setValidity({});
    }
  }
}

if (!customElements.get('note-etoiles')) customElements.define('note-etoiles', NoteEtoiles);

// Pour TypeScript : la balise et ses propriétés (dans un projet, dans un fichier .d.ts)
declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'note-etoiles': React.DetailedHTMLProps<React.HTMLAttributes<NoteEtoiles>, NoteEtoiles> & {
        valeur?: number;
        max?: number;
        name?: string;
        required?: boolean;
      };
    }
  }
}

// --- Le même besoin écrit « à la React » : des boutons radio natifs, stylés en étoiles ---
interface PropsNote {
  name: string;
  legende: string;
  max?: number;
}

function NoteReact({ name, legende, max = 5 }: PropsNote) {
  const [valeur, setValeur] = useState(0);
  return (
    <fieldset className="note-react">
      <legend>{legende}</legend>
      {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
        <label key={n} className={n <= valeur ? 'pleine' : ''}>
          <input
            type="radio"
            name={name}
            value={n}
            required
            checked={valeur === n}
            onChange={() => setValeur(n)}
          />
          <span aria-hidden="true">{n <= valeur ? '★' : '☆'}</span>
          <span className="visually-hidden">{n} sur {max}</span>
        </label>
      ))}
    </fieldset>
  );
}

// --- La page ---
export default function App() {
  const [noteSuivie, setNoteSuivie] = useState(3);
  const [envoi, setEnvoi] = useState('Rien pour l’instant.');
  const ref = useRef<NoteEtoiles>(null);

  // Piloter le composant natif : écouter son événement « change » (il ne connaît pas React)
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const suivre = () => setNoteSuivie(element.valeur);
    element.addEventListener('change', suivre);
    return () => element.removeEventListener('change', suivre);
  }, []);

  function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const donnees = new FormData(e.currentTarget);
    setEnvoi([...donnees].map(([cle, valeur]) => \`\${cle} = \${String(valeur)}\`).join('\\n'));
  }

  return (
    <main>
      <h1>Un composant natif dans React</h1>
      <form onSubmit={envoyer}>
        <p>
          <label htmlFor="accueil">Accueil (composant natif, non contrôlé)</label>
          <note-etoiles id="accueil" name="accueil" required />
        </p>
        <p>
          <label htmlFor="choix">Choix des documents (composant natif, piloté par React)</label>
          <note-etoiles id="choix" name="choix" ref={ref} valeur={noteSuivie} />
          <span className="suivi">React connaît la valeur : {noteSuivie}</span>
        </p>
        <button type="button" onClick={() => setNoteSuivie(5)}>Mettre 5 depuis React</button>
        <NoteReact name="horaires" legende="Horaires (composant React)" />
        <p>
          <button type="submit">Envoyer</button>
        </p>
      </form>
      <h2>Données envoyées</h2>
      <output>{envoi}</output>
    </main>
  );
}`,
  '/styles.css': `main { max-width: 34rem; margin: 0 auto; color: #0f172a; }
h1 { font-size: 1.3rem; }
h2 { font-size: 1.1rem; }
label { display: block; font-weight: 600; margin-bottom: 0.25rem; }
.suivi { display: block; margin-top: 0.25rem; color: #334155; }
output { display: block; white-space: pre-wrap; font-family: ui-monospace, monospace; }
button {
  font: inherit;
  padding: 0.35rem 0.8rem;
  border: none;
  border-radius: 6px;
  background: #1e3a8a;
  color: white;
  cursor: pointer;
}
button:focus-visible { outline: 3px solid #b45309; outline-offset: 2px; }
.note-react { border: none; padding: 0; margin: 1rem 0; display: flex; gap: 0.15rem; }
.note-react legend { font-weight: 600; margin-bottom: 0.25rem; padding: 0; }
.note-react label { display: inline; font-size: 1.75rem; line-height: 1; cursor: pointer; color: #475569; margin: 0; }
.note-react label.pleine { color: #b45309; }
.note-react input { position: absolute; opacity: 0; width: 1px; height: 1px; }
.note-react label:has(input:focus-visible) { outline: 3px solid #1d4ed8; outline-offset: 2px; border-radius: 4px; }
.visually-hidden {
  position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
  overflow: hidden; clip-path: inset(50%); white-space: nowrap; border: 0;
}`,
};
