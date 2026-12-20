// Code des exemples interactifs de la page `05-autonomie-professionnelle/06-integrer-l-ia/04-confidentialite-et-couts.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.
//
// TOUS LES TARIFS DE CETTE PAGE SONT FICTIFS : choisis pour des calculs simples, ils ne sont
// ceux d'aucun fournisseur. Aucun appel réseau, aucune clé.

import { rangsDe, type RevueDiff } from '@/lib/revue-diff';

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

// ── Revue de diff (AICodeReview, format « diff ») ─────────────────────────────────────

const diffAssistant = `diff --git a/serveur.ts b/serveur.ts
@@ -12,6 +12,10 @@ const modele: ModeleTexte = process.env.MODELE_LOCAL
 const CONSIGNE = 'Tu résumes en trois phrases, en français, le compte rendu fourni. '
   + "N'ajoute aucune information absente du texte.";
 
+const CONSIGNE_ASSISTANT = "Tu es l'assistant de la Maison de quartier des Tilleuls. "
+  + 'Tu réponds en français, en trois phrases au plus, à partir des extraits fournis. '
+  + "Si la réponse n'y est pas, dis-le et renvoie vers l'accueil.";
+
 const app = express();
 // Chaque appel coûte : on limite par client (ici 30 résumés par heure et par adresse IP)
 const limiteurIA = rateLimit({ windowMs: 60 * 60 * 1000, limit: 30 });
@@ -30,6 +34,24 @@ app.post('/api/resume', limiteurIA, express.json({ limit: '20kb' }), async (req,
   }
 });
 
+app.post('/api/assistant', express.json({ limit: '2mb' }), async (req, res) => {
+  const { historique, question } = req.body;
+  console.info(JSON.stringify({ route: 'assistant', question }));
+  try {
+    const extraits = await rechercherExtraits(question, { k: 4 });
+    const { texte, jetonsEntree, jetonsSortie } = await avecReessais((signal) =>
+      modele.generer(
+        [{ role: 'system', content: CONSIGNE_ASSISTANT + extraits }, ...historique, { role: 'user', content: question }],
+        { temperature: 0.2, signal },
+      ));
+    console.info(JSON.stringify({ route: 'assistant', modele: modele.nom, jetonsEntree, jetonsSortie }));
+    res.json({ reponse: texte, genereParIA: true });
+  } catch (erreur) {
+    res.status(500).json({ erreur: String(erreur) });
+  }
+});
+
 app.post('/api/resume/flux', limiteurIA, express.json({ limit: '20kb' }), async (req, res) => {
   const texte: unknown = req.body?.texte;
   if (typeof texte !== 'string' || texte.trim().length === 0 || texte.length > 8000) {`;

/** Revue de diff (S5) : une route d'assistant sans limite de coût */
export const revueAssistant: RevueDiff = {
  title: "Revue de diff : la route de l'assistant",
  request:
    "Ajoutez POST /api/assistant pour l'assistant de la maison de quartier : le front envoie la question et l'historique de la conversation, la route cherche 4 extraits des pages du site (rechercherExtraits, déjà écrite) et renvoie la réponse du modèle. Mêmes règles que /api/resume.",
  agentSummary:
    "Route ajoutée, avec les réessais de avecReessais et le journal des jetons. J'ai porté la limite du corps à 2 Mo pour accepter les longues conversations.",
  code: diffAssistant,
  criteria: [
    {
      category: 'cost',
      severity: 'high',
      issue: 'La route échappe au limiteur de débit.',
      explanation:
        "/api/resume passe par limiteurIA ; /api/assistant, non. N'importe qui peut l'appeler en boucle, et chaque appel se paie. Les « mêmes règles » commencent par là : ajoutez limiteurIA (ou un limiteur à part, réglé pour des conversations).",
      lines: rangsDe(diffAssistant, "+app.post('/api/assistant', express.json({ limit: '2mb' })"),
      learnedIn: { href: '/05-autonomie-professionnelle/06-integrer-l-ia/02-modele-distant-ou-local/', label: 'Modèle distant ou local, la route relais (5.6.2)' },
    },
    {
      category: 'cost',
      severity: 'high',
      issue: "L'entrée et la sortie ne sont plus bornées.",
      explanation:
        "L'historique vient du navigateur, sans validation ni troncature : jusqu'à 2 Mo de texte, payés en jetons d'entrée à chaque échange, et dans une conversation l'historique grandit à chaque tour. Pas de maxJetons non plus : la sortie n'a pas de plafond. Validez question et historique (types, rôles « user » et « assistant » seulement, longueur), gardez les derniers échanges, remettez maxJetons et une limite de corps de l'ordre de celle de /api/resume.",
      lines: rangsDe(diffAssistant, '...historique, { role:', '+        { temperature: 0.2, signal },'),
      learnedIn: { href: '/05-autonomie-professionnelle/06-integrer-l-ia/04-confidentialite-et-couts/#le-calcul-en-jetons', label: 'Confidentialité et coûts d\'un modèle d\'IA, « Le calcul en jetons » et « Les leviers » (5.6.4)' },
    },
    {
      category: 'security',
      severity: 'medium',
      issue: "Le front peut écrire à la place de l'opérateur.",
      explanation:
        "req.body est pris tel quel, sans validation, et ...historique insère ce qu'envoie le navigateur : un message de rôle « system » fabriqué par l'utilisateur s'ajoute à la consigne, et peut la contredire. L'historique est une donnée de l'utilisateur : ne gardez que les rôles « user » et « assistant », ou mieux, conservez l'historique côté serveur, dans la session.",
      lines: rangsDe(diffAssistant, "+  const { historique, question } = req.body;"),
      learnedIn: { href: '/05-autonomie-professionnelle/06-integrer-l-ia/03-enrichir-le-contexte-et-agents/#linjection-de-prompt', label: "Enrichir le contexte : documents, outils et agents, « L'injection de prompt » (5.6.3)" },
    },
    {
      category: 'privacy',
      severity: 'medium',
      issue: 'Les questions des habitants partent dans les journaux.',
      explanation:
        "Le premier console.info écrit chaque question en clair : noms, adresses, situations personnelles finissent dans les journaux du serveur, conservés et lus par d'autres personnes. Journalisez les jetons et la route, comme le second console.info, jamais le contenu.",
      lines: rangsDe(diffAssistant, "+  console.info(JSON.stringify({ route: 'assistant', question }));"),
      learnedIn: { href: '/05-autonomie-professionnelle/06-integrer-l-ia/04-confidentialite-et-couts/#minimiser-puis-pseudonymiser', label: 'Confidentialité et coûts d\'un modèle d\'IA, « Minimiser, puis pseudonymiser » (5.6.4)' },
    },
    {
      category: 'security',
      severity: 'low',
      issue: "Le détail de l'erreur part chez l'utilisateur.",
      explanation:
        "String(erreur) peut contenir l'adresse du fournisseur, un message de quota ou une trace. /api/resume journalise le détail et répond un message générique avec 503 : faites de même.",
      lines: rangsDe(diffAssistant, '+    res.status(500).json({ erreur: String(erreur) });'),
      learnedIn: { href: '/05-autonomie-professionnelle/06-integrer-l-ia/02-modele-distant-ou-local/#erreurs-quotas-et-délais', label: 'Modèle distant ou local, « Erreurs, quotas et délais » (5.6.2)' },
    },
  ],
  decision: ['modifier', 'rejeter'],
  decisionExplanation:
    "L'architecture est la bonne (la clé reste sur le serveur, réessais bornés, extraits du site, réponse marquée genereParIA), mais « mêmes règles que /api/resume » n'a pas été suivi. Chaque écart se corrige par un commentaire précis : limiteur, validation et troncature de l'historique, maxJetons, journal sans contenu, erreur générique. Demandez ces changements, puis relisez. Rejeter se défend si l'équipe préfère relancer avec une demande qui énumère ces règles.",
  falseAlarms: [
    {
      lines: rangsDe(diffAssistant, "+    console.info(JSON.stringify({ route: 'assistant', modele: modele.nom, jetonsEntree, jetonsSortie }));"),
      explanation:
        "Correct : ce journal-là ne contient que des nombres et le nom du modèle. C'est lui qui permet de mesurer le coût par fonctionnalité et par jour.",
    },
    {
      lines: rangsDe(diffAssistant, '+    const extraits = await rechercherExtraits(question, { k: 4 });'),
      explanation: 'Correct : quatre extraits, comme demandé ; un K fixe et petit borne aussi le coût de l\'entrée.',
    },
    {
      lines: rangsDe(diffAssistant, "+    res.json({ reponse: texte, genereParIA: true });"),
      explanation:
        "Correct : la réponse est marquée comme générée, ce qui permet à l'interface d'informer l'utilisateur qu'il échange avec un système d'IA.",
    },
  ],
};
