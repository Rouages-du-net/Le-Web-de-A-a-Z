// Code des exemples interactifs de la page `03-front-moderne/03-serveur-et-donnees/07-modeliser-une-interface.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** La machine de réservation : types, fonction de transition, tests. Partagée par le playground. */
const machineReservation = `// ===== 1. Les états : une union discriminée =====
type Etat =
  | { nom: 'choix'; creneau: string | null }
  | { nom: 'coordonnees'; creneau: string; erreur: string | null }
  | { nom: 'envoi'; creneau: string; email: string }
  | { nom: 'confirmee'; creneau: string; email: string }
  | { nom: 'echec'; creneau: string; email: string; message: string };

// ===== 2. Les événements =====
type Evenement =
  | { type: 'CHOISIR'; creneau: string }
  | { type: 'SUIVANT' }
  | { type: 'RETOUR' }
  | { type: 'VALIDER'; email: string }
  | { type: 'SUCCES' }
  | { type: 'ECHEC'; message: string }
  | { type: 'REESSAYER' }
  | { type: 'MODIFIER' };

const ETAT_INITIAL: Etat = { nom: 'choix', creneau: null };

// Garde de la transition VALIDER
const emailValide = (email: string): boolean => /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email);

// ===== 3. La fonction de transition : pure, (état, événement) → nouvel état =====
// Elle ne touche ni au DOM ni au réseau : elle DÉCIDE, le reste du code AGIT.
function transition(etat: Etat, evt: Evenement): Etat {
  switch (etat.nom) {
    case 'choix':
      if (evt.type === 'CHOISIR') return { nom: 'choix', creneau: evt.creneau };
      if (evt.type === 'SUIVANT' && etat.creneau !== null) {
        return { nom: 'coordonnees', creneau: etat.creneau, erreur: null };
      }
      return etat;
    case 'coordonnees':
      if (evt.type === 'RETOUR') return { nom: 'choix', creneau: etat.creneau };
      if (evt.type === 'VALIDER') {
        return emailValide(evt.email)
          ? { nom: 'envoi', creneau: etat.creneau, email: evt.email }
          : { ...etat, erreur: 'Saisissez une adresse e-mail complète, par exemple nom@exemple.fr.' };
      }
      return etat;
    case 'envoi':
      if (evt.type === 'SUCCES') return { nom: 'confirmee', creneau: etat.creneau, email: etat.email };
      if (evt.type === 'ECHEC') {
        return { nom: 'echec', creneau: etat.creneau, email: etat.email, message: evt.message };
      }
      return etat;
    case 'echec':
      if (evt.type === 'REESSAYER') return { nom: 'envoi', creneau: etat.creneau, email: etat.email };
      if (evt.type === 'MODIFIER') return { nom: 'coordonnees', creneau: etat.creneau, erreur: null };
      return etat;
    case 'confirmee':
      return etat; // état final : plus rien ne le fait changer
    default: {
      // Si l'on ajoute un état à Etat sans le traiter ici, TypeScript signale une erreur.
      const oubli: never = etat;
      return oubli;
    }
  }
}

// ===== 4. Les tests : une ligne par transition du diagramme =====
type CasDeTest = [description: string, depart: Etat, evt: Evenement, attendu: Etat['nom']];
const choisi: Etat = { nom: 'choix', creneau: 'sam-10' };
const saisie: Etat = { nom: 'coordonnees', creneau: 'sam-10', erreur: null };
const envoi: Etat = { nom: 'envoi', creneau: 'sam-10', email: 'ines@exemple.fr' };
const echec: Etat = { nom: 'echec', creneau: 'sam-10', email: 'ines@exemple.fr', message: 'Atelier complet' };
const cas: CasDeTest[] = [
  ['CHOISIR mémorise le créneau', ETAT_INITIAL, { type: 'CHOISIR', creneau: 'sam-10' }, 'choix'],
  ['SUIVANT sans créneau est ignoré (garde)', ETAT_INITIAL, { type: 'SUIVANT' }, 'choix'],
  ['SUIVANT avec un créneau passe aux coordonnées', choisi, { type: 'SUIVANT' }, 'coordonnees'],
  ['RETOUR revient au choix', saisie, { type: 'RETOUR' }, 'choix'],
  ['VALIDER une adresse invalide reste sur les coordonnées', saisie, { type: 'VALIDER', email: 'ines@' }, 'coordonnees'],
  ['VALIDER une adresse valide envoie', saisie, { type: 'VALIDER', email: 'ines@exemple.fr' }, 'envoi'],
  ['SUCCES confirme', envoi, { type: 'SUCCES' }, 'confirmee'],
  ['ECHEC mène à echec', envoi, { type: 'ECHEC', message: 'Atelier complet' }, 'echec'],
  ['VALIDER pendant l\\'envoi est ignoré (double clic)', envoi, { type: 'VALIDER', email: 'ines@exemple.fr' }, 'envoi'],
  ['REESSAYER renvoie', echec, { type: 'REESSAYER' }, 'envoi'],
  ['MODIFIER revient aux coordonnées', echec, { type: 'MODIFIER' }, 'coordonnees'],
];

function lancerLesTests(): { ok: number; lignes: string[] } {
  const lignes: string[] = [];
  let ok = 0;
  for (const [description, depart, evt, attendu] of cas) {
    const obtenu = transition(depart, evt).nom;
    const reussi = obtenu === attendu;
    if (reussi) ok++;
    lignes.push(\`\${reussi ? '✓' : '✗'} \${description}\${reussi ? '' : \` : attendu \${attendu}, obtenu \${obtenu}\`}\`);
  }
  // Un test de séquence : on rejoue un parcours entier
  const parcours: Evenement[] = [
    { type: 'CHOISIR', creneau: 'mer-18' },
    { type: 'SUIVANT' },
    { type: 'VALIDER', email: 'ines@exemple.fr' },
    { type: 'ECHEC', message: 'Atelier complet' },
    { type: 'MODIFIER' },
    { type: 'RETOUR' },
  ];
  const fin = parcours.reduce(transition, ETAT_INITIAL);
  const reussi = fin.nom === 'choix' && fin.creneau === 'mer-18';
  if (reussi) ok++;
  lignes.push(\`\${reussi ? '✓' : '✗'} un parcours complet revient au choix, créneau conservé\`);
  return { ok, lignes };
}`;

/** Playground : la machine de réservation, ses tests, et son branchement au DOM */
export const playgroundReservation: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Réserver un atelier · La Rustine</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <main>
    <h1>Réserver un atelier</h1>
    <p class="etat">État : <code id="nom-etat">choix</code></p>

    <form id="etape-choix" data-etape="choix">
      <fieldset>
        <legend>Choisissez un créneau</legend>
        <label><input type="radio" name="creneau" value="sam-10"> Samedi, 10 h</label>
        <label><input type="radio" name="creneau" value="sam-14"> Samedi, 14 h</label>
        <label><input type="radio" name="creneau" value="mer-18"> Mercredi, 18 h</label>
      </fieldset>
      <button type="submit">Suivant</button>
    </form>

    <form id="etape-coordonnees" data-etape="coordonnees" novalidate hidden>
      <h2 tabindex="-1">Vos coordonnées</h2>
      <label for="email">E-mail (obligatoire)</label>
      <input id="email" name="email" type="email" autocomplete="email" aria-describedby="erreur">
      <p id="erreur" class="erreur"></p>
      <p class="actions">
        <button type="button" id="retour">Retour</button>
        <button type="submit">Valider</button>
      </p>
      <p class="aide">Une adresse qui contient « complet » simule un atelier complet.</p>
    </form>

    <section data-etape="envoi" hidden>
      <h2 tabindex="-1">Envoi en cours…</h2>
    </section>

    <section data-etape="confirmee" hidden>
      <h2 tabindex="-1">Place réservée</h2>
      <p id="recapitulatif"></p>
    </section>

    <section data-etape="echec" hidden>
      <h2 tabindex="-1">La réservation a échoué</h2>
      <p id="raison"></p>
      <p class="actions">
        <button type="button" id="modifier">Modifier</button>
        <button type="button" id="reessayer">Réessayer</button>
      </p>
    </section>

    <h2>Tests de la machine</h2>
    <ul id="tests"></ul>
  </main>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  margin: 0;
  padding: 1.5rem;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  color: #1f2933;
  background: #f4f1ea;
}

main {
  max-width: 34rem;
  margin: 0 auto;
}

h1 {
  margin-top: 0;
  font-size: 1.5rem;
}

h2 {
  font-size: 1.125rem;
}

.etat code {
  padding: 0.125rem 0.5rem;
  border-radius: 999px;
  background: #1d6b4f;
  color: #ffffff;
}

form,
section {
  display: grid;
  gap: 0.5rem;
  padding: 1rem 1.25rem;
  border-radius: 0.75rem;
  background: #ffffff;
}

[hidden] {
  display: none;
}

fieldset {
  display: grid;
  gap: 0.25rem;
  margin: 0;
  border: 1px solid #d6d1c4;
  border-radius: 0.5rem;
}

input[type="email"] {
  padding: 0.5rem;
  font: inherit;
  border: 1px solid #5f6670;
  border-radius: 0.5rem;
}

button {
  justify-self: start;
  padding: 0.5rem 1rem;
  font: inherit;
  font-weight: 700;
  border: 2px solid #1d6b4f;
  border-radius: 0.5rem;
  background: #1d6b4f;
  color: #ffffff;
  cursor: pointer;
}

button[type="button"] {
  background: #ffffff;
  color: #1d6b4f;
}

:focus-visible {
  outline: 3px solid #b45309;
  outline-offset: 3px;
}

.actions {
  display: flex;
  gap: 0.5rem;
  margin: 0;
}

.erreur {
  margin: 0;
  color: #b42318;
}

.aide {
  margin: 0;
  font-size: 0.875rem;
  color: #5f6670;
}

#tests {
  padding: 0;
  list-style: none;
  font-family: ui-monospace, monospace;
  font-size: 0.8125rem;
}`,
  '/script.ts': `${machineReservation}

// ===== 5. Le branchement au DOM : il AFFICHE l'état et ENVOIE des événements =====
const libelles: Record<string, string> = { 'sam-10': 'samedi, 10 h', 'sam-14': 'samedi, 14 h', 'mer-18': 'mercredi, 18 h' };
let etat: Etat = ETAT_INITIAL;

function envoyer(evt: Evenement): void {
  const avant = etat;
  etat = transition(etat, evt);
  console.log(\`\${evt.type} : \${avant.nom} → \${etat.nom}\`);
  // Les actions du diagramme (« / envoyer la demande ») sont exécutées ICI, hors de transition()
  if (etat.nom === 'envoi' && avant.nom !== 'envoi') fauxServeur(etat.email);
  afficher(avant);
}

function afficher(avant: Etat): void {
  document.querySelector('#nom-etat')!.textContent = etat.nom;
  for (const bloc of document.querySelectorAll<HTMLElement>('[data-etape]')) {
    bloc.hidden = bloc.dataset.etape !== etat.nom;
  }
  if (etat.nom === 'coordonnees') {
    document.querySelector('#erreur')!.textContent = etat.erreur ?? '';
  }
  if (etat.nom === 'confirmee') {
    document.querySelector('#recapitulatif')!.textContent =
      \`Atelier du \${libelles[etat.creneau]}. Confirmation envoyée à \${etat.email}.\`;
  }
  if (etat.nom === 'echec') document.querySelector('#raison')!.textContent = etat.message;
  // Changement d'étape : le focus va au titre de la nouvelle étape
  if (avant.nom !== etat.nom) {
    document.querySelector<HTMLElement>(\`[data-etape="\${etat.nom}"] h2, [data-etape="\${etat.nom}"] input:checked\`)
      ?.focus?.();
  }
}

// Faux serveur : répond après 0,8 seconde
function fauxServeur(email: string): void {
  setTimeout(() => {
    if (email.includes('complet')) envoyer({ type: 'ECHEC', message: 'Cet atelier est complet. Choisissez un autre créneau ou réessayez plus tard.' });
    else envoyer({ type: 'SUCCES' });
  }, 800);
}

for (const radio of document.querySelectorAll<HTMLInputElement>('input[name="creneau"]')) {
  radio.addEventListener('change', () => envoyer({ type: 'CHOISIR', creneau: radio.value }));
}
document.querySelector('#etape-choix')!.addEventListener('submit', (e) => {
  e.preventDefault();
  envoyer({ type: 'SUIVANT' });
});
document.querySelector('#etape-coordonnees')!.addEventListener('submit', (e) => {
  e.preventDefault();
  envoyer({ type: 'VALIDER', email: document.querySelector<HTMLInputElement>('#email')!.value.trim() });
});
document.querySelector('#retour')!.addEventListener('click', () => envoyer({ type: 'RETOUR' }));
document.querySelector('#modifier')!.addEventListener('click', () => envoyer({ type: 'MODIFIER' }));
document.querySelector('#reessayer')!.addEventListener('click', () => envoyer({ type: 'REESSAYER' }));

// Les tests tournent au chargement
const { ok, lignes } = lancerLesTests();
const liste = document.querySelector('#tests')!;
for (const ligne of lignes) {
  const li = document.createElement('li');
  li.textContent = ligne;
  liste.append(li);
}
console.log(\`Tests : \${ok} sur \${lignes.length} réussis\`);`,
};

/** Quiz : rejouer une séquence d'événements */
export const quizSequence = `// Rappel de la table des transitions (voir le diagramme) :
//   choix        CHOISIR(c) → choix         SUIVANT [créneau choisi] → coordonnees
//   coordonnees  RETOUR → choix             VALIDER(e) [e valide] → envoi
//                                           VALIDER(e) [e invalide] → coordonnees (erreur)
//   envoi        SUCCES → confirmee         ECHEC(m) → echec
//   echec        REESSAYER → envoi          MODIFIER → coordonnees
//   Tout autre couple (état, événement) laisse l'état inchangé.

const fin = [
  { type: 'CHOISIR', creneau: 'sam-14' },
  { type: 'SUIVANT' },
  { type: 'VALIDER', email: 'ines@exemple' },
  { type: 'VALIDER', email: 'ines@exemple.fr' },
  { type: 'ECHEC', message: 'Atelier complet' },
  { type: 'SUIVANT' },
  { type: 'MODIFIER' },
].reduce(transition, { nom: 'choix', creneau: null });

console.log(fin.nom);`;

/** Quiz : une garde qui bloque */
export const quizGarde = `let etat = { nom: 'choix', creneau: null };

etat = transition(etat, { type: 'SUIVANT' });
etat = transition(etat, { type: 'CHOISIR', creneau: 'mer-18' });

console.log(etat);`;

/** Exercice : la machine d'un lecteur audio, à écrire. Les tests sont fournis. */
export const exerciceLecteur: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Machine du lecteur audio : tests</h1>
  <p id="bilan" role="status"></p>
  <ul id="tests"></ul>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  margin: 1.5rem;
  font-family: system-ui, sans-serif;
  color: #1f2933;
}

h1 {
  font-size: 1.25rem;
}

#bilan {
  font-weight: 700;
}

#tests {
  padding: 0;
  list-style: none;
  font-family: ui-monospace, monospace;
  font-size: 0.8125rem;
}`,
  '/script.ts': `// Le lecteur audio d'une page de podcast de La Rustine.
type Etat =
  | { nom: 'arrete' }
  | { nom: 'chargement' }
  | { nom: 'lecture' }
  | { nom: 'pause' }
  | { nom: 'erreur'; message: string };

type Evenement =
  | { type: 'LIRE' }
  | { type: 'PRET' }      // le fichier audio est prêt à être lu
  | { type: 'PAUSE' }
  | { type: 'STOP' }
  | { type: 'FIN' }       // la lecture est arrivée au bout
  | { type: 'ERREUR'; message: string };

// À ÉCRIRE : la fonction de transition, d'après la table de l'énoncé.
function transition(etat: Etat, evt: Evenement): Etat {
  return etat;
}

// ===== Tests (ne pas modifier) =====
const arrete: Etat = { nom: 'arrete' };
const chargement: Etat = { nom: 'chargement' };
const lecture: Etat = { nom: 'lecture' };
const pause: Etat = { nom: 'pause' };
const erreur: Etat = { nom: 'erreur', message: 'Fichier introuvable' };

const cas: [string, Etat, Evenement, Etat['nom']][] = [
  ['LIRE depuis arrete charge le fichier', arrete, { type: 'LIRE' }, 'chargement'],
  ['PRET lance la lecture', chargement, { type: 'PRET' }, 'lecture'],
  ['ERREUR pendant le chargement', chargement, { type: 'ERREUR', message: 'Fichier introuvable' }, 'erreur'],
  ['PAUSE met en pause', lecture, { type: 'PAUSE' }, 'pause'],
  ['LIRE reprend après une pause', pause, { type: 'LIRE' }, 'lecture'],
  ['FIN arrête le lecteur', lecture, { type: 'FIN' }, 'arrete'],
  ['STOP pendant la lecture', lecture, { type: 'STOP' }, 'arrete'],
  ['STOP pendant la pause', pause, { type: 'STOP' }, 'arrete'],
  ['LIRE après une erreur recharge', erreur, { type: 'LIRE' }, 'chargement'],
  ['PAUSE à l\\'arrêt est ignoré', arrete, { type: 'PAUSE' }, 'arrete'],
  ['LIRE pendant le chargement est ignoré (double clic)', chargement, { type: 'LIRE' }, 'chargement'],
  ['PRET hors chargement est ignoré', pause, { type: 'PRET' }, 'pause'],
];

const liste = document.querySelector('#tests')!;
let reussis = 0;
for (const [description, depart, evt, attendu] of cas) {
  const obtenu = transition(depart, evt);
  const ok = obtenu.nom === attendu;
  if (ok) reussis++;
  const li = document.createElement('li');
  li.textContent = \`\${ok ? '✓' : '✗'} \${description}\${ok ? '' : \` : attendu \${attendu}, obtenu \${obtenu.nom}\`}\`;
  liste.append(li);
}
// Message de l'erreur conservé ?
const e = transition(chargement, { type: 'ERREUR', message: 'Fichier introuvable' });
const messageOk = e.nom === 'erreur' && e.message === 'Fichier introuvable';
if (messageOk) reussis++;
const li = document.createElement('li');
li.textContent = \`\${messageOk ? '✓' : '✗'} l'état erreur garde le message\`;
liste.append(li);

const total = cas.length + 1;
document.querySelector('#bilan')!.textContent = \`\${reussis} test(s) réussi(s) sur \${total}\`;
console.log(\`Tests : \${reussis} sur \${total}\`);`,
};
