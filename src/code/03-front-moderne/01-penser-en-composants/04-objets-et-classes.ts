// Code des exemples interactifs de la page `03-front-moderne/01-penser-en-composants/04-objets-et-classes.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quiz : une méthode passée en callback perd son `this`. */
export const quizThis = `class Compteur {
  total = 0;

  ajouter(n: number): void {
    this.total += n;
  }
}

const c = new Compteur();
c.ajouter(1);
[2, 3].forEach(c.ajouter);
console.log(c.total);`;

/** Quiz : un aller-retour JSON ne rend pas une instance. */
export const quizJson = `class Livre {
  constructor(readonly titre: string) {}

  decrire(): string {
    return \`« \${this.titre} »\`;
  }
}

const original = new Livre('Dune');
const copie = JSON.parse(JSON.stringify(original)); // aller-retour, comme via une API
console.log(copie.titre, copie instanceof Livre, typeof copie.decrire);`;

/** Playground : les classes de la médiathèque branchées sur une page. */
export const playgroundMediatheque: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Médiathèque : le compte de Léa</h1>
  <p id="compteur" aria-live="polite"></p>
  <p id="erreur" role="alert"></p>
  <ul id="catalogue"></ul>
  <h2>Notifications envoyées</h2>
  <ul id="messages"></ul>
  <script src="script.ts"></script>
</body>
</html>
`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 36rem;
  margin: 0 auto;
  padding: 1rem 1.5rem;
  color: #1f2937;
}
#catalogue { list-style: none; padding: 0; }
#catalogue li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  padding: 0.5rem 0;
  border-bottom: 1px solid #e5e7eb;
}
#erreur { color: #b91c1c; font-weight: 600; min-height: 1.5em; }
#messages { font-size: 0.9rem; }
button {
  padding: 0.4rem 0.9rem;
  border: none;
  border-radius: 6px;
  background: #1d4ed8;
  color: #ffffff;
  cursor: pointer;
}
button.rendre { background: #374151; }
`,
  '/script.ts': `// ---------- Les classes du chapitre ----------

abstract class Media {
  constructor(
    readonly cote: string,
    readonly titre: string,
  ) {}

  abstract dureePret(): number; // en jours

  dateRetour(depuis: Date): Date {
    const retour = new Date(depuis);
    retour.setDate(retour.getDate() + this.dureePret());
    return retour;
  }

  decrire(): string {
    return \`\${this.titre} (\${this.cote})\`;
  }
}

class Livre extends Media {
  constructor(cote: string, titre: string, readonly auteur: string) {
    super(cote, titre);
  }

  dureePret(): number {
    return 21;
  }

  override decrire(): string {
    return \`\${super.decrire()}, de \${this.auteur}\`;
  }
}

class Dvd extends Media {
  dureePret(): number {
    return 7;
  }
}

class Adherent {
  static readonly MAX_EMPRUNTS = 5;
  readonly id: number;
  #nom: string;
  #emprunts: Media[] = [];

  constructor(id: number, nom: string) {
    this.id = id;
    this.#nom = nom.trim();
  }

  get nom(): string {
    return this.#nom;
  }

  get nbEmprunts(): number {
    return this.#emprunts.length;
  }

  aEmprunte(media: Media): boolean {
    return this.#emprunts.includes(media);
  }

  emprunter(media: Media): void {
    if (this.#emprunts.length >= Adherent.MAX_EMPRUNTS) {
      throw new Error(\`\${this.#nom} a déjà \${Adherent.MAX_EMPRUNTS} emprunts\`);
    }
    this.#emprunts.push(media);
  }

  rendre(media: Media): void {
    const i = this.#emprunts.indexOf(media);
    if (i === -1) throw new Error(\`\${media.titre} n'est pas emprunté par \${this.#nom}\`);
    this.#emprunts.splice(i, 1);
  }
}

interface Notifieur {
  envoyer(destinataire: string, message: string): void;
}

// Ici, la « notification » s'affiche dans la page ; ailleurs, ce serait un courriel
class NotifieurPage implements Notifieur {
  constructor(private readonly liste: HTMLUListElement) {}

  envoyer(destinataire: string, message: string): void {
    const li = document.createElement('li');
    li.textContent = \`À \${destinataire} : \${message}\`;
    this.liste.prepend(li);
  }
}

class ServicePrets {
  constructor(private readonly notifieur: Notifieur) {}

  preter(adherent: Adherent, media: Media, aujourdhui: Date): void {
    adherent.emprunter(media); // l'adhérent fait respecter sa limite
    const retour = media.dateRetour(aujourdhui).toLocaleDateString('fr-FR');
    this.notifieur.envoyer(adherent.nom, \`\${media.decrire()}, à rendre le \${retour}\`);
  }
}

// ---------- La page ----------

const catalogue: Media[] = [
  new Livre('R HER', 'Dune', 'Frank Herbert'),
  new Livre('BD SAT', 'Persepolis', 'Marjane Satrapi'),
  new Livre('N MAU', 'Le Horla', 'Guy de Maupassant'),
  new Dvd('F MIY', 'Le Voyage de Chihiro'),
  new Dvd('F VAR', 'Cléo de 5 à 7'),
  new Livre('BD OTO', 'Akira', 'Katsuhiro Otomo'),
];

const lea = new Adherent(1, 'Léa');
const service = new ServicePrets(new NotifieurPage(document.querySelector<HTMLUListElement>('#messages')!));
const listeCatalogue = document.querySelector<HTMLUListElement>('#catalogue')!;
const compteur = document.querySelector<HTMLElement>('#compteur')!;
const zoneErreur = document.querySelector<HTMLElement>('#erreur')!;

const boutons = new Map<Media, HTMLButtonElement>();

function basculer(media: Media): void {
  zoneErreur.textContent = '';
  try {
    if (lea.aEmprunte(media)) lea.rendre(media);
    else service.preter(lea, media, new Date());
  } catch (erreur) {
    zoneErreur.textContent = (erreur as Error).message;
  }
  afficher();
}

// Construit la liste une fois ; afficher() ne met à jour que les textes (le focus reste en place)
for (const media of catalogue) {
  const li = document.createElement('li');
  const texte = document.createElement('span');
  texte.textContent = \`\${media.decrire()} · \${media.dureePret()} j\`;
  const bouton = document.createElement('button');
  bouton.type = 'button';
  // Fonction fléchée : basculer reçoit le bon média, et aucun \`this\` n'est perdu
  bouton.addEventListener('click', () => basculer(media));
  boutons.set(media, bouton);
  li.append(texte, bouton);
  listeCatalogue.append(li);
}

function afficher(): void {
  compteur.textContent = \`\${lea.nom} : \${lea.nbEmprunts} emprunt(s) sur \${Adherent.MAX_EMPRUNTS}\`;
  for (const [media, bouton] of boutons) {
    const emprunte = lea.aEmprunte(media);
    bouton.textContent = emprunte ? 'Rendre' : 'Emprunter';
    bouton.className = emprunte ? 'rendre' : '';
    bouton.setAttribute('aria-label', \`\${bouton.textContent} \${media.titre}\`);
  }
}

afficher();

// À vous :
// 1. Ajoutez une classe Revue (prêtée 10 jours) et deux revues au catalogue.
// 2. Ajoutez console.log(JSON.stringify(lea)) : quels champs apparaissent, et pourquoi ?
// 3. Ajoutez new Media('X', 'Mystère') dans le tableau catalogue. L'éditeur refuserait
//    cette ligne ; le playground l'exécute (types retirés sans vérification). Où casse-t-il ?
`,
};
