// Code des exemples interactifs de la page `06-vers-le-metier/03-livrer-en-pro/01-microservices-et-livraison.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quiz : quelle évolution de l'API respecte le contrat du front ? */
export const quizVersion = `// Le contrat du front (consommateur) : ce qu'il lit dans GET /v1/trajets
const Trajet = z.object({
  id: z.string(),
  depart: z.string(),
  arrivee: z.string(),
  placesLibres: z.number().int().nonnegative(),
});
const ReponseTrajets = z.object({ trajets: z.array(Trajet) });

// Réponse actuelle de l'API (fournisseur)
// { "trajets": [{ "id": "t1", "depart": "Gare", "arrivee": "Campus", "placesLibres": 2 }] }`;

/** Playground : un lecteur tolérant face à quatre évolutions de l'API. */
export const playgroundContrat: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Le contrat du front de covoiturage</h1>
  <p>
    Le front lit la réponse de <code>GET /v1/trajets</code>. Choisissez une évolution
    de l'API et regardez si le contrat du front tient toujours.
  </p>
  <fieldset>
    <legend>Réponse de l'API</legend>
    <label><input type="radio" name="version" value="actuelle" checked> Version actuelle</label>
    <label><input type="radio" name="version" value="ajout"> Ajout d'un champ <code>conducteur</code></label>
    <label><input type="radio" name="version" value="renommage"> <code>placesLibres</code> renommé en <code>places</code></label>
    <label><input type="radio" name="version" value="type"> <code>placesLibres</code> envoyé en texte</label>
  </fieldset>
  <h2>Verdict</h2>
  <p id="verdict" role="status"></p>
  <ul id="details"></ul>
  <script type="module" src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body { font-family: system-ui, sans-serif; max-width: 34rem; margin: 1.5rem auto; padding: 0 1rem; color: #0f172a; background: #f8fafc; }
h1 { font-size: 1.4rem; }
h2 { font-size: 1.1rem; }
fieldset { display: grid; gap: 0.4rem; border: 1px solid #94a3b8; border-radius: 8px; }
input:focus-visible { outline: 3px solid #b45309; outline-offset: 2px; }
.ok { color: #166534; font-weight: 600; }
.casse { color: #9f1239; font-weight: 600; }`,
  '/script.ts': `// Le contrat : ce que le front LIT réellement dans la réponse, rien de plus.
interface Trajet { id: string; depart: string; arrivee: string; placesLibres: number }

type Champ = { nom: keyof Trajet; type: 'string' | 'number' };
const contrat: Champ[] = [
  { nom: 'id', type: 'string' },
  { nom: 'depart', type: 'string' },
  { nom: 'arrivee', type: 'string' },
  { nom: 'placesLibres', type: 'number' },
];

// Lecteur tolérant : on vérifie les champs utilisés, on ignore les autres
function verifier(reponse: unknown): string[] {
  const erreurs: string[] = [];
  const trajets = (reponse as { trajets?: unknown }).trajets;
  if (!Array.isArray(trajets)) return ['« trajets » doit être un tableau'];
  trajets.forEach((trajet: Record<string, unknown>, i: number) => {
    for (const champ of contrat) {
      const valeur = trajet[champ.nom];
      if (valeur === undefined) erreurs.push('trajets[' + i + '].' + champ.nom + ' : absent');
      else if (typeof valeur !== champ.type) erreurs.push('trajets[' + i + '].' + champ.nom + ' : ' + typeof valeur + ' au lieu de ' + champ.type);
    }
  });
  return erreurs;
}

// Quatre évolutions possibles de l'API
const base = { id: 't1', depart: 'Gare', arrivee: 'Campus' };
const reponses: Record<string, unknown> = {
  actuelle: { trajets: [{ ...base, placesLibres: 2 }] },
  ajout: { trajets: [{ ...base, placesLibres: 2, conducteur: 'Sam' }] },
  renommage: { trajets: [{ ...base, places: 2 }] },
  type: { trajets: [{ ...base, placesLibres: '2' }] },
};

const verdict = document.querySelector('#verdict')!;
const details = document.querySelector('#details')!;

function afficher(version: string): void {
  const erreurs = verifier(reponses[version]);
  verdict.className = erreurs.length === 0 ? 'ok' : 'casse';
  verdict.textContent = erreurs.length === 0
    ? 'Compatible : le front continue de fonctionner.'
    : 'Changement cassant : il faut une nouvelle version majeure (/v2) ou une transition.';
  details.replaceChildren(...erreurs.map((e) => Object.assign(document.createElement('li'), { textContent: e })));
  console.log(version, erreurs.length === 0 ? 'compatible' : erreurs);
}

document.querySelectorAll<HTMLInputElement>('input[name="version"]').forEach((radio) => {
  radio.addEventListener('change', () => afficher(radio.value));
});
afficher('actuelle');`,
};
