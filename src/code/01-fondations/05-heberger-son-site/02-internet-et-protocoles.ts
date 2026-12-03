// Code des exemples interactifs de la page `01-fondations/05-heberger-son-site/02-internet-et-protocoles.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quel port ? */
export const quizPorts = `https://festival-lumiere.example/programme

# L'adresse ne contient aucun numéro de port.
# Sur quel port du serveur le navigateur se connecte-t-il ?`;

/** Quelle adresse obtenez-vous ? */
export const quizCache = `# Enregistrement publié par l'hébergeur de l'association :
asso-lune.example.   3600   IN   A   203.0.113.25      (TTL : 3600 s = 1 h)

# 10 h 00 : vous visitez asso-lune.example ; votre résolveur interroge
#           les serveurs DNS et garde la réponse en cache.
# 10 h 10 : l'association déménage chez un autre hébergeur et remplace
#           l'adresse par 198.51.100.40 dans sa zone DNS.
# 10 h 20 : vous rechargez la page, avec le même résolveur.`;

/** Simulateur de résolution DNS, avec cache et TTL */
export const playgroundDns: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"><link rel="stylesheet" href="styles.css"></head>
<body>
  <h1>Simulateur de résolution DNS</h1>
  <form id="formulaire">
    <label for="nom">Nom de domaine</label>
    <input id="nom" value="festival-lumiere.example" spellcheck="false" autocapitalize="off">
    <button type="submit">Résoudre</button>
  </form>
  <p>
    <button type="button" id="avancer">Avancer l'horloge de 10 minutes</button>
    <button type="button" id="vider">Vider le cache du résolveur</button>
  </p>
  <p id="horloge"></p>
  <h2>Étapes</h2>
  <ol id="etapes" aria-live="polite"></ol>
  <h2>Cache du résolveur</h2>
  <ul id="cache"></ul>
  <script src="script.js"></script>
</body>
</html>`,
  '/styles.css': `body { font-family: system-ui, sans-serif; padding: 1rem; background: #f8fafc; color: #1f2937; }
form, p { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center; }
input { font: inherit; padding: 0.3rem; min-width: 16rem; }
button { font: inherit; padding: 0.3rem 0.8rem; background: #1d4ed8; color: #fff; border: 0; border-radius: 4px; cursor: pointer; }
button[type="button"] { background: #e2e8f0; color: #1f2937; }
h2 { font-size: 1.1rem; margin-bottom: 0.25rem; }
li { margin: 0.2rem 0; }
.cache { color: #166534; font-weight: 600; }
.erreur { color: #b91c1c; font-weight: 600; }`,
  '/script.js': `// Les serveurs DNS simulés. Chacun ne connaît que sa part de l'annuaire.
const racine = { example: 'serveur du .example' };                 // délégations des TLD
const serveursTld = {
  'serveur du .example': {
    'festival-lumiere.example': 'ns1.hebergeur-a.example',
    'asso-lune.example': 'ns1.hebergeur-b.example',
  },
};
const serveursFaisantAutorite = {
  'ns1.hebergeur-a.example': { 'festival-lumiere.example': { ip: '203.0.113.10', ttl: 3600 } },
  'ns1.hebergeur-b.example': { 'asso-lune.example': { ip: '203.0.113.25', ttl: 300 } },
};

let maintenant = 0;          // horloge simulée, en secondes
const cache = new Map();     // nom → { valeur, expire }

function lireCache(cle) {
  const entree = cache.get(cle);
  if (!entree) return undefined;
  if (entree.expire <= maintenant) { cache.delete(cle); return undefined; }
  return entree.valeur;
}

function resoudre(nom) {
  const etapes = [];
  const enCache = lireCache('A ' + nom);
  if (enCache) {
    etapes.push({ texte: 'Le résolveur a la réponse en cache : ' + enCache, classe: 'cache' });
    return etapes;
  }
  const tld = nom.split('.').pop();

  // 1. Qui gère le TLD ? (la délégation se garde en cache, elle aussi)
  let serveurTld = lireCache('NS ' + tld);
  if (serveurTld) {
    etapes.push({ texte: 'Délégation du .' + tld + ' en cache : ' + serveurTld, classe: 'cache' });
  } else {
    serveurTld = racine[tld];
    if (!serveurTld) {
      etapes.push({ texte: 'Serveur racine : le TLD .' + tld + " n'existe pas (NXDOMAIN)", classe: 'erreur' });
      return etapes;
    }
    etapes.push({ texte: 'Serveur racine : « pour .' + tld + ', demandez à ' + serveurTld + ' »' });
    cache.set('NS ' + tld, { valeur: serveurTld, expire: maintenant + 172800 });
  }

  // 2. Qui gère le domaine ?
  const serveurDomaine = serveursTld[serveurTld][nom];
  if (!serveurDomaine) {
    etapes.push({ texte: serveurTld + ' : ' + nom + " n'existe pas (NXDOMAIN)", classe: 'erreur' });
    return etapes;
  }
  etapes.push({ texte: serveurTld + ' : « pour ' + nom + ', demandez à ' + serveurDomaine + ' »' });

  // 3. La réponse faisant autorité
  const enregistrement = serveursFaisantAutorite[serveurDomaine][nom];
  etapes.push({ texte: serveurDomaine + ' : ' + nom + ' → ' + enregistrement.ip + ' (TTL ' + enregistrement.ttl + ' s)' });
  cache.set('A ' + nom, { valeur: enregistrement.ip, expire: maintenant + enregistrement.ttl });
  return etapes;
}

const liste = document.querySelector('#etapes');
function afficher() {
  document.querySelector('#horloge').textContent = 'Horloge simulée : ' + maintenant / 60 + ' min';
  const ul = document.querySelector('#cache');
  ul.textContent = '';
  for (const [cle, entree] of cache) {
    if (entree.expire <= maintenant) continue;
    const li = document.createElement('li');
    li.textContent = cle + ' → ' + entree.valeur + ' (encore ' + (entree.expire - maintenant) + ' s)';
    ul.append(li);
  }
}

document.querySelector('#formulaire').addEventListener('submit', (evenement) => {
  evenement.preventDefault();
  const nom = document.querySelector('#nom').value.trim().toLowerCase();
  liste.textContent = '';
  for (const etape of resoudre(nom)) {
    const li = document.createElement('li');
    li.textContent = etape.texte;
    if (etape.classe) li.className = etape.classe;
    liste.append(li);
  }
  afficher();
});
document.querySelector('#avancer').addEventListener('click', () => { maintenant += 600; afficher(); });
document.querySelector('#vider').addEventListener('click', () => { cache.clear(); afficher(); });
afficher();`,
};
