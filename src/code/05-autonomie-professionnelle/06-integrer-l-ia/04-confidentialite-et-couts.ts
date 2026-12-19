// Code des exemples interactifs de la page `05-autonomie-professionnelle/06-integrer-l-ia/04-confidentialite-et-couts.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.
//
// TOUS LES TARIFS DE CETTE PAGE SONT FICTIFS : choisis pour des calculs simples, ils ne sont
// ceux d'aucun fournisseur. Aucun appel réseau, aucune clé.

/** Quiz `pseudonymiser-le-texte-libre` : des champs retirés, un texte libre intact. */
export const quizPseudonymisation = `// Avant d'envoyer une demande d'adhérent au modèle distant
const demande = await db.demande.findUnique({ where: { id }, include: { adherent: true } });

const pourLeModele = {
  adherent: 'ADHERENT_' + demande.adherent.id,  // ni nom, ni courriel, ni téléphone
  texte: demande.texte,                          // le message tel qu'il a été écrit
};

// demande.texte :
// « Bonjour, c'est Léa Martin (06 12 34 56 78). Suite à mon opération du genou,
//   je ne pourrai pas venir aux sorties de mars. Mon fils Paul me remplace. »`;

/** Quiz `cout-par-jour` : un calcul en jetons, avec des tarifs fictifs. */
export const quizCout = `Fonctionnalité : résumer les comptes rendus d'une association.
TARIFS FICTIFS (pour l'exercice) :
  jetons d'entrée : 2,00 € par million
  jetons de sortie : 8,00 € par million

Pour chaque requête :
  consigne et exemples : 1 500 jetons
  compte rendu         : 2 500 jetons
  résumé produit       :   300 jetons

Volume : 2 000 résumés par jour.`;

/** Quiz `ai-act-assistant-municipal` : une obligation de transparence. */
export const quizAiAct = `Une agence web développe, pour une commune, un assistant conversationnel
placé sur le site municipal. Il répond aux habitants sur les horaires,
les démarches et les inscriptions à la cantine, à partir des pages du site (RAG).
Il est mis en service en janvier 2027.

Dans la fenêtre de discussion, rien n'indique que les réponses
viennent d'un système d'IA : l'assistant s'appelle « Camille ».`;

/** Playground : calculateur de coût mensuel, avec des tarifs fictifs. */
export const playgroundCouts: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Combien coûte une fonctionnalité ?</h1>
  <p class="alerte"><strong>Tarifs fictifs</strong>, choisis pour l'exercice : ils ne sont ceux d'aucun fournisseur.</p>

  <form id="parametres">
    <label for="requetes">Requêtes par jour</label>
    <input id="requetes" type="number" min="0" step="100" value="2000">

    <label for="consigne">Jetons fixes par requête (consigne, exemples)</label>
    <input id="consigne" type="number" min="0" step="100" value="1500">

    <label for="contexte">Jetons variables par requête (texte, extraits, historique)</label>
    <input id="contexte" type="number" min="0" step="100" value="2500">

    <label for="sortie">Jetons de sortie par requête</label>
    <input id="sortie" type="number" min="0" step="50" value="300">

    <label class="case"><input id="cache" type="checkbox"> Les jetons fixes sont lus depuis le cache du fournisseur</label>
  </form>

  <div class="defile" tabindex="0" role="region" aria-labelledby="legende-resultats">
  <table id="resultats">
    <caption id="legende-resultats">Coût estimé (30 jours par mois)</caption>
    <thead>
      <tr><th scope="col">Modèle (fictif)</th><th scope="col">Par requête</th><th scope="col">Par jour</th><th scope="col">Par mois</th></tr>
    </thead>
    <tbody></tbody>
  </table>
  </div>
  <p id="detail" class="note"></p>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 44rem;
  margin: 1rem auto;
  padding: 0 1rem;
  color: #0f172a;
  background: #ffffff;
}
h1 { font-size: 1.2rem; }
.alerte { border-left: 4px solid #b45309; background: #fffbeb; padding: 0.4rem 0.6rem; }
.note { font-size: 0.9rem; }
form { display: grid; grid-template-columns: 1fr 6.5rem; gap: 0.4rem 0.8rem; align-items: center; }
label.case { grid-column: 1 / -1; }
input[type="number"] { font: inherit; padding: 0.2rem 0.4rem; width: 100%; box-sizing: border-box; }
input:focus-visible { outline: 3px solid #1e3a8a; outline-offset: 2px; }
.defile { overflow-x: auto; }
.defile:focus-visible { outline: 3px solid #1e3a8a; outline-offset: 2px; }
table { border-collapse: collapse; width: 100%; margin-top: 1rem; font-size: 0.8rem; }
caption { text-align: left; font-weight: 600; margin-bottom: 0.3rem; }
th, td { border: 1px solid #94a3b8; padding: 0.3rem 0.5rem; text-align: left; }
td:not(:first-child) { text-align: right; font-variant-numeric: tabular-nums; }
th { background: #e2e8f0; }`,
  '/script.ts': `// Le coût d'un appel = jetons d'entrée × tarif d'entrée + jetons de sortie × tarif de sortie.
// TARIFS FICTIFS, en euros par million de jetons.
interface Tarif { nom: string; entree: number; entreeCache: number; sortie: number; }
const TARIFS: Tarif[] = [
  { nom: 'Grand modèle (fictif)', entree: 2.0, entreeCache: 0.2, sortie: 8.0 },
  { nom: 'Petit modèle (fictif)', entree: 0.2, entreeCache: 0.02, sortie: 0.8 },
];
const JOURS_PAR_MOIS = 30;

interface Usage { requetes: number; fixes: number; variables: number; sortie: number; cache: boolean; }

function coutRequete(t: Tarif, u: Usage): number {
  const entreeFixe = u.fixes * (u.cache ? t.entreeCache : t.entree);
  const entreeVariable = u.variables * t.entree;
  return (entreeFixe + entreeVariable + u.sortie * t.sortie) / 1_000_000;
}

// --- Vérifier le calcul avec l'exemple du chapitre (quiz « cout-par-jour ») ---
const exemple: Usage = { requetes: 2000, fixes: 1500, variables: 2500, sortie: 300, cache: false };
const parJour = coutRequete(TARIFS[0], exemple) * exemple.requetes;
console.assert(Math.abs(parJour - 20.8) < 1e-9, 'Exemple du chapitre : 20,80 € par jour', parJour);

// --- Interface ---
const euros = (x: number, chiffres = 2) => x.toLocaleString('fr-FR',
  { style: 'currency', currency: 'EUR', minimumFractionDigits: chiffres, maximumFractionDigits: chiffres });
const champ = (id: string) => document.querySelector<HTMLInputElement>('#' + id)!;
const corps = document.querySelector('#resultats tbody')!;
const detail = document.querySelector<HTMLElement>('#detail')!;

function lireUsage(): Usage {
  const n = (id: string) => Math.max(0, Number(champ(id).value) || 0);
  return { requetes: n('requetes'), fixes: n('consigne'), variables: n('contexte'),
    sortie: n('sortie'), cache: champ('cache').checked };
}

function afficher(): void {
  const u = lireUsage();
  corps.replaceChildren();
  for (const t of TARIFS) {
    const parRequete = coutRequete(t, u);
    const ligne = document.createElement('tr');
    for (const valeur of [t.nom, euros(parRequete, 5), euros(parRequete * u.requetes),
      euros(parRequete * u.requetes * JOURS_PAR_MOIS)]) {
      const cellule = document.createElement('td');
      cellule.textContent = valeur;
      ligne.append(cellule);
    }
    corps.append(ligne);
  }
  const entreeJour = (u.fixes + u.variables) * u.requetes;
  const sortieJour = u.sortie * u.requetes;
  detail.textContent = 'Par jour : ' + entreeJour.toLocaleString('fr-FR') + " jetons d'entrée et "
    + sortieJour.toLocaleString('fr-FR') + ' jetons de sortie.';
}

document.querySelector('#parametres')!.addEventListener('input', afficher);
afficher();
console.log('Exemple du chapitre, grand modèle sans cache : ' + euros(parJour) + ' par jour.');
`,
};
