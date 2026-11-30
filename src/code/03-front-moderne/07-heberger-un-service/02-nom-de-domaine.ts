// Code des exemples interactifs de la page `03-front-moderne/07-heberger-un-service/02-nom-de-domaine.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quiz : suivre une chaîne de CNAME et en déduire la durée de validité de la réponse. */
export const quizCname = `type Enregistrement = { nom: string; type: 'A' | 'CNAME'; valeur: string; ttl: number };

const zone: Enregistrement[] = [
  { nom: 'www.asso-lune.example', type: 'CNAME', valeur: 'asso-lune.example', ttl: 3600 },
  { nom: 'asso-lune.example', type: 'A', valeur: '203.0.113.10', ttl: 300 },
  { nom: 'boutique.asso-lune.example', type: 'CNAME', valeur: 'www.asso-lune.example', ttl: 86400 },
];

// Renvoie [adresse IP, durée en secondes pendant laquelle toute la réponse reste valable]
function resoudre(nom: string, ttlMin = Infinity): [string, number] {
  const e = zone.find((r) => r.nom === nom);
  if (!e) throw new Error('NXDOMAIN : ' + nom);
  const ttl = Math.min(ttlMin, e.ttl);
  return e.type === 'A' ? [e.valeur, ttl] : resoudre(e.valeur, ttl);
}

console.log(resoudre('boutique.asso-lune.example'));`;

/** Playground : un résolveur simulé, avec zone éditable, cache et horloge. */
export const playgroundResolveur: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Simulateur de résolution DNS</h1>
  <p class="note">Aucune requête réseau : la zone ci-dessous joue le rôle du serveur faisant
  autorité, et le simulateur celui du résolveur de votre fournisseur d'accès, avec son cache.</p>

  <label for="zone">Zone (une ligne par enregistrement : nom, TTL, type, valeur)</label>
  <textarea id="zone" rows="12" spellcheck="false"></textarea>
  <ul id="alertes" class="alertes"></ul>

  <form id="requete">
    <label>Nom <input id="nom" value="boutique.asso-lune.example" autocomplete="off"></label>
    <label>Type
      <select id="type">
        <option>A</option>
        <option>AAAA</option>
        <option>MX</option>
        <option>TXT</option>
        <option>CNAME</option>
      </select>
    </label>
    <button type="submit">Résoudre</button>
  </form>

  <div class="horloge">
    <p>Horloge du résolveur : <output id="horloge">0 s</output></p>
    <button type="button" id="plus5min">Avancer de 5 min</button>
    <button type="button" id="plus1h">Avancer d'1 h</button>
    <button type="button" id="vider">Vider le cache</button>
  </div>

  <h2>Trace de la dernière résolution</h2>
  <ol id="trace" aria-live="polite"></ol>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 46rem;
  margin: 0 auto;
  padding: 1rem;
  color: #1f2937;
  background: #ffffff;
}
h1 { font-size: 1.3rem; margin: 0 0 0.5rem; }
h2 { font-size: 1.05rem; margin: 1rem 0 0.5rem; }
.note { font-size: 0.85rem; color: #475569; }
textarea {
  display: block; width: 100%; box-sizing: border-box; margin: 0.3rem 0;
  font: 0.85rem/1.4 ui-monospace, monospace; border: 1px solid #64748b; border-radius: 4px; padding: 0.4rem;
}
form, .horloge { display: flex; flex-wrap: wrap; gap: 0.5rem 1rem; align-items: center; margin: 0.75rem 0; }
.horloge p { margin: 0; }
input, select, button { font: inherit; padding: 0.25rem 0.5rem; }
input, select { border: 1px solid #64748b; border-radius: 4px; }
button { border: 1px solid #1e3a8a; background: #1e40af; color: #ffffff; border-radius: 4px; cursor: pointer; }
button:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible { outline: 3px solid #f59e0b; outline-offset: 2px; }
.alertes { margin: 0.25rem 0; padding-left: 1.2rem; color: #92400e; font-size: 0.9rem; }
#trace { font: 0.9rem/1.5 ui-monospace, monospace; padding-left: 1.5rem; }
.cache { color: #166534; }
.zone { color: #1e40af; }
.erreur { color: #991b1b; font-weight: 600; }`,
  '/script.ts': `// Une zone écrite comme dans un fichier de zone : $ORIGIN, puis « nom TTL type valeur ».
// Un nom sans point final est relatif : on lui ajoute l'origine. « @ » désigne l'origine elle-même.
const zoneInitiale = \`$ORIGIN asso-lune.example.
; nom      TTL    type   valeur
@          300    A      203.0.113.10
@          300    AAAA   2001:db8::10
www        3600   CNAME  asso-lune.example.
boutique   86400  CNAME  www
@          3600   MX     10 mail.asso-lune.example.
mail       3600   A      203.0.113.25
@          3600   TXT    "v=spf1 mx -all"
blog       3600   CNAME  asso-lune.example\`;

type Enregistrement = { nom: string; ttl: number; type: string; valeur: string };
type EntreeCache = { valeurs: string[]; expire: number };

const champZone = document.querySelector<HTMLTextAreaElement>('#zone')!;
const listeAlertes = document.querySelector<HTMLUListElement>('#alertes')!;
const trace = document.querySelector<HTMLOListElement>('#trace')!;
const sortieHorloge = document.querySelector<HTMLOutputElement>('#horloge')!;

let maintenant = 0; // secondes écoulées depuis le début de la simulation
const cache = new Map<string, EntreeCache>();

function absolu(nom: string, origine: string): string {
  if (nom === '@') return origine;
  return nom.endsWith('.') ? nom.toLowerCase() : (nom + '.' + origine).toLowerCase();
}

function lireZone(texte: string): { enregistrements: Enregistrement[]; alertes: string[] } {
  let origine = '.';
  const enregistrements: Enregistrement[] = [];
  const alertes: string[] = [];
  texte.split('\\n').forEach((ligne, i) => {
    const propre = ligne.trim();
    if (!propre || propre.startsWith(';')) return;
    const morceaux = propre.split(/\\s+/);
    if (morceaux[0] === '$ORIGIN') {
      origine = absolu(morceaux[1] ?? '.', '');
      return;
    }
    const [nom, ttlTexte, type, ...reste] = morceaux;
    const ttl = Number(ttlTexte);
    if (!type || !reste.length || !Number.isInteger(ttl) || ttl < 0) {
      alertes.push('Ligne ' + (i + 1) + ' ignorée : format attendu « nom TTL type valeur ».');
      return;
    }
    let valeur = reste.join(' ');
    const typeMaj = type.toUpperCase();
    // Les valeurs qui sont des noms se complètent comme les noms
    if (typeMaj === 'CNAME') valeur = absolu(valeur, origine);
    if (typeMaj === 'MX' && reste.length === 2) valeur = reste[0] + ' ' + absolu(reste[1], origine);
    enregistrements.push({ nom: absolu(nom, origine), ttl, type: typeMaj, valeur });
  });

  // Règles qu'un éditeur de zone sérieux vérifie
  for (const c of enregistrements.filter((e) => e.type === 'CNAME')) {
    if (enregistrements.some((e) => e.nom === c.nom && e.type !== 'CNAME')) {
      alertes.push(c.nom + ' a un CNAME et d\\'autres enregistrements : interdit.');
    }
    if (c.nom === origine) {
      alertes.push('CNAME sur le domaine nu (' + c.nom + ') : interdit, il porte déjà SOA et NS.');
    }
  }
  return { enregistrements, alertes };
}

function afficherAlertes(alertes: string[]): void {
  listeAlertes.replaceChildren(...alertes.map((texte) => {
    const li = document.createElement('li');
    li.textContent = texte;
    return li;
  }));
}

function ajouterTrace(texte: string, classe: string): void {
  const li = document.createElement('li');
  li.textContent = texte;
  li.className = classe;
  trace.append(li);
}

// Interroge le cache, sinon la zone ; mémorise la réponse pour sa durée de vie (TTL).
function interroger(zone: Enregistrement[], nom: string, type: string): EntreeCache | null {
  const cle = nom + ' ' + type;
  const enCache = cache.get(cle);
  if (enCache && enCache.expire > maintenant) {
    if (enCache.valeurs.length) {
      ajouterTrace(nom + ' ' + type + ' → ' + enCache.valeurs.join(', ')
        + '  (cache, encore ' + (enCache.expire - maintenant) + ' s)', 'cache');
    }
    return enCache;
  }
  const trouves = zone.filter((e) => e.nom === nom && e.type === type);
  if (!trouves.length) return null;
  const entree = {
    valeurs: trouves.map((e) => e.valeur),
    expire: maintenant + Math.min(...trouves.map((e) => e.ttl)),
  };
  cache.set(cle, entree);
  ajouterTrace(nom + ' ' + type + ' → ' + entree.valeurs.join(', ')
    + '  (zone, gardé ' + (entree.expire - maintenant) + ' s)', 'zone');
  return entree;
}

function resoudre(zone: Enregistrement[], nom: string, type: string, profondeur = 0): void {
  if (profondeur > 8) {
    ajouterTrace('Arrêt : trop de CNAME à la suite (boucle ?)', 'erreur');
    return;
  }
  if (type !== 'CNAME') {
    const alias = interroger(zone, nom, 'CNAME');
    if (alias && alias.valeurs.length) {
      resoudre(zone, alias.valeurs[0], type, profondeur + 1);
      return;
    }
  }
  const reponse = interroger(zone, nom, type);
  if (reponse) return;
  const existe = zone.some((e) => e.nom === nom);
  ajouterTrace(existe
    ? nom + ' existe, mais n\\'a pas d\\'enregistrement ' + type + ' (réponse vide)'
    : 'NXDOMAIN : ' + nom + ' n\\'existe pas dans la zone', 'erreur');
}

function majHorloge(): void {
  const minutes = Math.floor(maintenant / 60);
  sortieHorloge.value = minutes >= 60
    ? Math.floor(minutes / 60) + ' h ' + (minutes % 60) + ' min'
    : minutes + ' min';
}

champZone.value = zoneInitiale;
afficherAlertes(lireZone(champZone.value).alertes);
champZone.addEventListener('input', () => afficherAlertes(lireZone(champZone.value).alertes));

document.querySelector<HTMLFormElement>('#requete')!.addEventListener('submit', (evenement) => {
  evenement.preventDefault();
  const saisi = document.querySelector<HTMLInputElement>('#nom')!.value.trim().toLowerCase();
  const type = document.querySelector<HTMLSelectElement>('#type')!.value;
  const nom = saisi.endsWith('.') ? saisi : saisi + '.';
  trace.replaceChildren();
  resoudre(lireZone(champZone.value).enregistrements, nom, type);
});

const avancer = (secondes: number) => () => { maintenant += secondes; majHorloge(); };
document.querySelector('#plus5min')!.addEventListener('click', avancer(300));
document.querySelector('#plus1h')!.addEventListener('click', avancer(3600));
document.querySelector('#vider')!.addEventListener('click', () => {
  cache.clear();
  trace.replaceChildren();
  ajouterTrace('Cache vidé', 'cache');
});
majHorloge();`,
};
