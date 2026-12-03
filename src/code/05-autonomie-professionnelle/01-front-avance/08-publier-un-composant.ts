// Code des exemples interactifs de la page `05-autonomie-professionnelle/01-front-avance/08-publier-un-composant.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quiz : une rupture publiée comme version mineure. */
export const quizSemver = `// Votre paquet, version 1.4.2 : l'événement s'appelle « compteur-change ».
// Vous le renommez en « compteur-saisie » et publiez la version 1.5.0.

// package.json de l'application du club, qui utilise votre composant :
"dependencies": {
  "@club-rando-exemple/compteur-caracteres": "^1.4.2"
}
// Son code écoute : document.addEventListener('compteur-change', …)

// Le lendemain, un nouveau bénévole clone le dépôt de l'application.
// Le fichier package-lock.json n'a jamais été commité. Il lance : npm install`;

/** Playground : le composant à publier, utilisé et personnalisé dans une page. */
export const playgroundComposant: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Compte rendu de sortie</h1>
  <form>
    <label for="resume">Résumé pour la lettre du club (140 caractères au plus)</label>
    <textarea id="resume" rows="4"></textarea>
    <compteur-caracteres for="resume" max="140" seuil-alerte="20"></compteur-caracteres>

    <label for="titre">Titre</label>
    <input id="titre" type="text">
    <compteur-caracteres class="discret" for="titre" max="40" seuil-alerte="5"></compteur-caracteres>

    <button type="button" id="publier">Publier</button>
  </form>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 32rem;
  margin: 1rem auto;
  padding: 0 1rem;
  color: #1c1917;
  background: #ffffff;
}
h1 { font-size: 1.25rem; }
form { display: grid; gap: 0.4rem; }
label { font-weight: 600; margin-top: 0.75rem; }
textarea, input { font: inherit; padding: 0.4rem; border: 1px solid #78716c; border-radius: 0.3rem; }
textarea:focus-visible, input:focus-visible, button:focus-visible { outline: 3px solid #1c1917; outline-offset: 2px; }

/* Personnaliser le composant de l'extérieur : variables CSS et ::part */
compteur-caracteres.discret {
  --compteur-couleur: #57534e;
  --compteur-couleur-alerte: #9a3412;
}
compteur-caracteres::part(texte) { font-variant-numeric: tabular-nums; }

button {
  justify-self: start;
  margin-top: 1rem;
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 0.4rem;
  background: #7c2d12;
  color: #ffffff;
  font: inherit;
}
button:disabled { background: #a8a29e; color: #1c1917; }`,
  '/script.ts': `// Le composant tel qu'il sera publié (src/compteur-caracteres.ts), sans les « export »
const gabarit = document.createElement('template');
gabarit.innerHTML = \`
  <style>
    :host { display: block; font-size: 0.875rem; color: var(--compteur-couleur, #44403c); }
    :host([etat='alerte']) { color: var(--compteur-couleur-alerte, #b45309); }
    :host([etat='depasse']) { color: var(--compteur-couleur-depasse, #b91c1c); font-weight: 700; }
    .annonce { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  </style>
  <span part="texte" aria-hidden="true"></span>
  <span class="annonce" role="status"></span>
\`;

type Etat = 'normal' | 'alerte' | 'depasse';

interface DetailCompteur {
  longueur: number;
  max: number;
  restant: number;
}

/**
 * Affiche le nombre de caractères restants d'un champ de saisie.
 * @attr for - identifiant du champ (input ou textarea) à suivre
 * @attr max - nombre maximal de caractères (280 par défaut)
 * @attr seuil-alerte - à partir de combien de caractères restants l'alerte s'affiche (20 par défaut)
 * @fires compteur-change - à chaque saisie ; detail : { longueur, max, restant }
 * @csspart texte - le texte visible du compteur
 * @cssprop --compteur-couleur - couleur du texte
 * @cssprop --compteur-couleur-alerte - couleur près de la limite
 * @cssprop --compteur-couleur-depasse - couleur au-delà de la limite
 */
class CompteurCaracteres extends HTMLElement {
  static observedAttributes = ['for', 'max', 'seuil-alerte'];

  #champ: HTMLInputElement | HTMLTextAreaElement | null = null;
  #texte: HTMLElement;
  #annonce: HTMLElement;
  #etat: Etat = 'normal';

  constructor() {
    super();
    const racine = this.attachShadow({ mode: 'open' });
    racine.append(gabarit.content.cloneNode(true));
    this.#texte = racine.querySelector('[part="texte"]')!;
    this.#annonce = racine.querySelector('.annonce')!;
  }

  get max(): number {
    const valeur = Number(this.getAttribute('max'));
    return Number.isInteger(valeur) && valeur > 0 ? valeur : 280;
  }

  get seuilAlerte(): number {
    const valeur = Number(this.getAttribute('seuil-alerte'));
    return Number.isInteger(valeur) && valeur >= 0 ? valeur : 20;
  }

  connectedCallback(): void {
    this.#brancher();
  }

  disconnectedCallback(): void {
    this.#champ?.removeEventListener('input', this.#mettreAJour);
    this.#champ = null;
  }

  attributeChangedCallback(): void {
    if (this.isConnected) this.#brancher();
  }

  #brancher(): void {
    this.#champ?.removeEventListener('input', this.#mettreAJour);
    const racine = this.getRootNode() as Document | ShadowRoot;
    const cible = racine.getElementById(this.getAttribute('for') ?? '');
    this.#champ = cible instanceof HTMLInputElement || cible instanceof HTMLTextAreaElement ? cible : null;
    this.#champ?.addEventListener('input', this.#mettreAJour);
    this.#mettreAJour();
  }

  // Fonction fléchée : \`this\` reste le composant quand elle sert d'écouteur
  #mettreAJour = (): void => {
    const longueur = this.#champ?.value.length ?? 0;
    const restant = this.max - longueur;
    this.#texte.textContent =
      restant >= 0 ? \`\${restant} caractère\${restant > 1 ? 's' : ''} restant\${restant > 1 ? 's' : ''}\` : \`\${-restant} caractère\${restant < -1 ? 's' : ''} en trop\`;

    const etat: Etat = restant < 0 ? 'depasse' : restant <= this.seuilAlerte ? 'alerte' : 'normal';
    if (etat !== this.#etat) {
      // On n'annonce qu'un changement d'état, pas chaque frappe
      if (etat !== 'normal') this.#annonce.textContent = this.#texte.textContent;
      this.#etat = etat;
      this.setAttribute('etat', etat);
    }
    this.dispatchEvent(
      new CustomEvent<DetailCompteur>('compteur-change', {
        detail: { longueur, max: this.max, restant },
        bubbles: true,
        composed: true,
      }),
    );
  };
}

// src/define.ts
if (!customElements.get('compteur-caracteres')) {
  customElements.define('compteur-caracteres', CompteurCaracteres);
}

// --- Utilisation dans la page : écouter l'événement du composant ---
const bouton = document.querySelector<HTMLButtonElement>('#publier')!;
document.addEventListener('compteur-change', (e) => {
  const { restant } = (e as CustomEvent<DetailCompteur>).detail;
  bouton.disabled = restant < 0;
});
`,
};
