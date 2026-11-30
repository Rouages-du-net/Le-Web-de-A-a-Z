// Code des exemples interactifs de la page `04-specialisation/05-vers-le-stage/01-travailler-en-agile.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quiz : prévision à partir de la vélocité (points engagés ou terminés ?). */
export const quizVelocite = `type Sprint = { engages: number; termines: number };

// Les trois derniers sprints de l'équipe (en points d'estimation).
// Un récit « presque fini » en fin de sprint compte pour 0.
const historique: Sprint[] = [
  { engages: 24, termines: 18 },
  { engages: 22, termines: 13 },
  { engages: 20, termines: 17 },
];

const velocite =
  historique.reduce((total, s) => total + s.termines, 0) / historique.length;

const pointsRestants = 64;
console.log(Math.ceil(pointsRestants / velocite));`;

/** Playground : tableau Kanban avec limites de travail en cours et vélocité. */
export const playgroundKanban: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Sprint 4 de la boutique</h1>
  <p id="aide">
    Faites avancer les récits d'une colonne à l'autre. Les colonnes
    « En cours » et « En revue » ont une limite de travail en cours.
  </p>
  <div id="tableau" class="tableau"></div>
  <p id="bilan"></p>
  <p id="annonce" role="status"></p>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  margin: 1rem;
  background: #f8fafc;
  color: #0f172a;
}
h1 { font-size: 1.3rem; margin: 0 0 0.5rem; }
#aide { margin: 0 0 1rem; color: #334155; }
.tableau {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
  gap: 0.75rem;
}
.colonne {
  background: #e2e8f0;
  border: 2px solid transparent;
  border-radius: 8px;
  padding: 0.5rem;
}
.colonne.pleine { border-color: #b45309; }
.colonne h2 { font-size: 1rem; margin: 0 0 0.5rem; }
.compteur { font-weight: normal; color: #334155; }
.colonne.pleine .compteur { color: #92400e; font-weight: bold; }
ul { list-style: none; margin: 0; padding: 0; }
li {
  background: white;
  border-radius: 6px;
  padding: 0.5rem;
  margin-bottom: 0.5rem;
  box-shadow: 0 1px 2px rgb(0 0 0 / 0.15);
}
.titre { margin: 0 0 0.4rem; }
.points { color: #334155; font-size: 0.9rem; }
.actions { display: flex; gap: 0.4rem; }
button {
  font: inherit;
  font-size: 0.85rem;
  padding: 0.25rem 0.5rem;
  border: none;
  border-radius: 4px;
  background: #1e3a8a;
  color: white;
  cursor: pointer;
}
button:focus-visible { outline: 3px solid #b45309; outline-offset: 2px; }
#bilan { font-weight: bold; margin-top: 1rem; }
#annonce { min-height: 1.5em; color: #92400e; }`,
  '/script.ts': `type Colonne = 'afaire' | 'encours' | 'revue' | 'termine';

interface Recit {
  id: number;
  titre: string;
  points: number;
  colonne: Colonne;
}

interface DefColonne {
  id: Colonne;
  nom: string;
  limite: number | null; // null = pas de limite de travail en cours
}

// Essayez : passez la limite de « En cours » à 1, ou retirez-la (null).
const colonnes: DefColonne[] = [
  { id: 'afaire', nom: 'À faire', limite: null },
  { id: 'encours', nom: 'En cours', limite: 2 },
  { id: 'revue', nom: 'En revue', limite: 1 },
  { id: 'termine', nom: 'Terminé', limite: null },
];

const recits: Recit[] = [
  { id: 1, titre: 'Saisir un code promo au panier', points: 3, colonne: 'afaire' },
  { id: 2, titre: 'Refuser un code expiré', points: 2, colonne: 'afaire' },
  { id: 3, titre: 'Créer un code promo (admin)', points: 5, colonne: 'afaire' },
  { id: 4, titre: 'Afficher la remise sur la facture', points: 2, colonne: 'afaire' },
  { id: 5, titre: 'Limiter un code à une utilisation', points: 3, colonne: 'afaire' },
];

type Resultat = { ok: true } | { ok: false; raison: string };

// La règle du Kanban, sans aucune interface : facile à tester.
function deplacer(recit: Recit, sens: 1 | -1): Resultat {
  const index = colonnes.findIndex((c) => c.id === recit.colonne);
  const cible = colonnes[index + sens];
  if (!cible) return { ok: false, raison: 'Aucune colonne dans ce sens.' };

  const occupation = recits.filter((r) => r.colonne === cible.id).length;
  if (cible.limite !== null && occupation >= cible.limite) {
    return {
      ok: false,
      raison: 'Limite atteinte dans « ' + cible.nom + ' » (' + occupation + '/' + cible.limite +
        ') : terminez un récit avant d\\'en commencer un autre.',
    };
  }
  recit.colonne = cible.id;
  return { ok: true };
}

const tableau = document.querySelector<HTMLDivElement>('#tableau')!;
const bilan = document.querySelector<HTMLParagraphElement>('#bilan')!;
const annonce = document.querySelector<HTMLParagraphElement>('#annonce')!;

function bouton(texte: string, etiquette: string, action: () => void): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = texte;
  b.setAttribute('aria-label', etiquette);
  b.addEventListener('click', action);
  return b;
}

function afficher(): void {
  tableau.replaceChildren();
  for (const col of colonnes) {
    const contenu = recits.filter((r) => r.colonne === col.id);
    const section = document.createElement('section');
    section.className = 'colonne';
    const pleine = col.limite !== null && contenu.length >= col.limite;
    if (pleine) section.classList.add('pleine');

    const titre = document.createElement('h2');
    titre.textContent = col.nom + ' ';
    const compteur = document.createElement('span');
    compteur.className = 'compteur';
    compteur.textContent = col.limite === null
      ? '(' + contenu.length + ')'
      : '(' + contenu.length + '/' + col.limite + (pleine ? ', pleine)' : ')');
    titre.append(compteur);
    section.append(titre);

    const liste = document.createElement('ul');
    for (const recit of contenu) {
      const li = document.createElement('li');
      const p = document.createElement('p');
      p.className = 'titre';
      p.textContent = recit.titre + ' ';
      const pts = document.createElement('span');
      pts.className = 'points';
      pts.textContent = '· ' + recit.points + ' pts';
      p.append(pts);
      const actions = document.createElement('div');
      actions.className = 'actions';
      if (col.id !== 'afaire') {
        actions.append(bouton('← Reculer', 'Reculer « ' + recit.titre + ' »', () => agir(recit, -1)));
      }
      if (col.id !== 'termine') {
        actions.append(bouton('Avancer →', 'Avancer « ' + recit.titre + ' »', () => agir(recit, 1)));
      }
      li.append(p, actions);
      liste.append(li);
    }
    section.append(liste);
    tableau.append(section);
  }

  // Vélocité du sprint : seuls les récits TERMINÉS comptent.
  const faits = recits.filter((r) => r.colonne === 'termine');
  const points = faits.reduce((total, r) => total + r.points, 0);
  const engages = recits.reduce((total, r) => total + r.points, 0);
  bilan.textContent = 'Vélocité du sprint : ' + points + ' points terminés sur ' + engages + ' engagés.';
}

function agir(recit: Recit, sens: 1 | -1): void {
  const resultat = deplacer(recit, sens);
  if (resultat.ok) {
    const col = colonnes.find((c) => c.id === recit.colonne)!;
    annonce.textContent = '« ' + recit.titre + ' » est maintenant dans « ' + col.nom + ' ».';
  } else {
    annonce.textContent = resultat.raison;
    console.warn(resultat.raison);
  }
  afficher();
}

afficher();
console.log('Tableau prêt : ' + recits.length + ' récits, ' + colonnes.length + ' colonnes.');`,
};
