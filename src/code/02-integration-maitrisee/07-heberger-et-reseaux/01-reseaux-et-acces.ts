// Code des exemples interactifs de la page `02-integration-maitrisee/07-heberger-et-reseaux/01-reseaux-et-acces.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Même réseau ? */
export const quizMemeReseau = `Ordinateur de la billetterie : 192.168.1.20/25
Imprimante des badges       : 192.168.1.130/25

L'ordinateur envoie un document à l'imprimante.`;

/** Combien de requêtes ? */
export const quizCache = `# Réponse du serveur pour l'image du festival, à 10 h 00 :
HTTP/1.1 200 OK
Content-Type: image/webp
Cache-Control: max-age=3600

# 10 h 30 : le même visiteur, même navigateur, revient sur la page
#           (en cliquant sur un lien, pas en forçant le rechargement).`;

/** Calculateur de sous-réseau IPv4 */
export const playgroundSousReseau: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"><link rel="stylesheet" href="styles.css"></head>
<body>
  <h1>Calculateur de sous-réseau IPv4</h1>
  <form id="formulaire">
    <p>
      <label for="ip">Adresse IPv4</label>
      <input id="ip" value="192.168.1.20" spellcheck="false">
    </p>
    <p>
      <label for="prefixe">Longueur du préfixe (/n)</label>
      <input id="prefixe" type="number" min="0" max="32" value="25">
    </p>
    <p>
      <label for="autre">Autre adresse (même réseau ?)</label>
      <input id="autre" value="192.168.1.130" spellcheck="false">
    </p>
    <button type="submit">Calculer</button>
  </form>
  <div id="resultat" aria-live="polite"></div>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body { font-family: system-ui, sans-serif; padding: 1rem; background: #f8fafc; color: #1f2937; }
form p { display: flex; gap: 0.5rem; align-items: center; margin: 0.4rem 0; }
label { min-width: 15rem; }
input { font: inherit; padding: 0.3rem; width: 10rem; }
button { font: inherit; padding: 0.3rem 0.8rem; background: #1d4ed8; color: #fff; border: 0; border-radius: 4px; cursor: pointer; }
table { border-collapse: collapse; margin-top: 1rem; }
th, td { border: 1px solid #cbd5e1; padding: 0.3rem 0.6rem; text-align: left; }
td code { font-size: 0.85rem; }
.erreur { color: #b91c1c; font-weight: 600; }`,
  '/script.ts': `// Une adresse IPv4 est un entier de 32 bits ; >>> 0 le garde positif (non signé).
function versEntier(adresse: string): number {
  const octets = adresse.trim().split('.').map(Number);
  if (octets.length !== 4 || octets.some((o) => !Number.isInteger(o) || o < 0 || o > 255)) {
    throw new Error('Adresse invalide : ' + adresse);
  }
  return octets.reduce((acc, o) => acc * 256 + o, 0) >>> 0;
}

function versTexte(n: number): string {
  return [24, 16, 8, 0].map((decalage) => (n >>> decalage) & 255).join('.');
}

function versBinaire(n: number): string {
  return [24, 16, 8, 0].map((d) => ((n >>> d) & 255).toString(2).padStart(8, '0')).join('.');
}

function masque(prefixe: number): number {
  return prefixe === 0 ? 0 : (0xffffffff << (32 - prefixe)) >>> 0;
}

interface SousReseau {
  reseau: number;
  diffusion: number;
  masque: number;
  hotes: number;
}

function calculer(adresse: string, prefixe: number): SousReseau {
  const ip = versEntier(adresse);
  const m = masque(prefixe);
  const reseau = (ip & m) >>> 0;              // ET bit à bit : on garde la partie réseau
  const diffusion = (reseau | ~m) >>> 0;      // OU avec l'inverse du masque : tous les bits hôte à 1
  const hotes = prefixe >= 31 ? 2 ** (32 - prefixe) : 2 ** (32 - prefixe) - 2;
  return { reseau, diffusion, masque: m, hotes };
}

function memeReseau(a: string, b: string, prefixe: number): boolean {
  return calculer(a, prefixe).reseau === calculer(b, prefixe).reseau;
}

// Quelques vérifications : une ligne rouge dans la console signale une erreur de calcul.
console.assert(versTexte(calculer('192.168.1.23', 24).reseau) === '192.168.1.0', 'réseau /24');
console.assert(calculer('192.168.1.23', 24).hotes === 254, 'hôtes /24');
console.assert(versTexte(calculer('10.12.40.77', 20).diffusion) === '10.12.47.255', 'diffusion /20');

const sortie = document.querySelector<HTMLDivElement>('#resultat')!;

// Construit une ligne du tableau avec textContent : aucune saisie ne devient du HTML.
function ligne(titre: string, valeur: number | string, binaire?: number): HTMLTableRowElement {
  const tr = document.createElement('tr');
  const th = document.createElement('th');
  th.scope = 'row';
  th.textContent = titre;
  const td = document.createElement('td');
  td.textContent = String(valeur);
  const tdBits = document.createElement('td');
  if (binaire !== undefined) {
    const code = document.createElement('code');
    code.textContent = versBinaire(binaire);
    tdBits.append(code);
  }
  tr.append(th, td, tdBits);
  return tr;
}

function afficher(): void {
  const ip = document.querySelector<HTMLInputElement>('#ip')!.value.trim();
  const prefixe = Number(document.querySelector<HTMLInputElement>('#prefixe')!.value);
  const autre = document.querySelector<HTMLInputElement>('#autre')!.value.trim();
  sortie.textContent = '';
  try {
    if (!Number.isInteger(prefixe) || prefixe < 0 || prefixe > 32) throw new Error('Préfixe entre 0 et 32');
    const r = calculer(ip, prefixe);
    const meme = memeReseau(ip, autre, prefixe);
    const table = document.createElement('table');
    table.createCaption().textContent = ip + '/' + prefixe;
    const entete = document.createElement('tr');
    for (const titre of ['Élément', 'Valeur', 'Binaire']) {
      const th = document.createElement('th');
      th.scope = 'col';
      th.textContent = titre;
      entete.append(th);
    }
    table.append(
      entete,
      ligne('Adresse', ip, versEntier(ip)),
      ligne('Masque', versTexte(r.masque), r.masque),
      ligne('Adresse du réseau', versTexte(r.reseau), r.reseau),
      ligne('Adresse de diffusion', versTexte(r.diffusion), r.diffusion),
      ligne('Adresses de machines', r.hotes),
    );
    const phrase = document.createElement('p');
    phrase.textContent = autre + (meme ? ' est dans le même réseau : échange direct.'
      : ' est dans un autre réseau : il faut passer par la passerelle.');
    sortie.append(table, phrase);
  } catch (erreur) {
    const p = document.createElement('p');
    p.className = 'erreur';
    p.textContent = (erreur as Error).message;
    sortie.append(p);
  }
}

document.querySelector('#formulaire')!.addEventListener('submit', (evenement) => {
  evenement.preventDefault();
  afficher();
});
afficher();`,
};
