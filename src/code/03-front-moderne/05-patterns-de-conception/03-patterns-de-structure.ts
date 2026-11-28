// Code des exemples interactifs de la page `03-front-moderne/05-patterns-de-conception/03-patterns-de-structure.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Decorator — avecLog, avecRetry, avecCache */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <main>
    <h1>Météo</h1>
    <div class="actions">
      <button data-ville="Lyon">Lyon</button>
      <button data-ville="Brest">Brest</button>
      <button id="vider">Vider le cache</button>
    </div>
    <p id="resultat" aria-live="polite">Choisissez une ville.</p>
    <h2>Journal</h2>
    <pre id="journal"></pre>
  </main>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body { font-family: system-ui, sans-serif; background: #f8fafc; margin: 0; padding: 1.25rem; }
main { max-width: 30rem; margin: 0 auto; }
.actions { display: flex; gap: 0.5rem; flex-wrap: wrap; }
button { padding: 0.45rem 0.9rem; border-radius: 6px; border: 1px solid #94a3b8; background: white; cursor: pointer; }
#resultat { font-size: 1.2rem; font-weight: 600; }
h2 { font-size: 1rem; margin-bottom: 0.25rem; }
pre {
  background: #0f172a;
  color: #e2e8f0;
  padding: 0.75rem;
  border-radius: 8px;
  min-height: 8rem;
  font-size: 0.8rem;
  white-space: pre-wrap;
}`,
  '/script.ts': `const journalEl = document.querySelector<HTMLPreElement>('#journal')!;
function journal(ligne: string): void {
  journalEl.textContent += ligne + '\\n';
  console.log(ligne);
}

type FonctionAsync<A extends unknown[], R> = (...args: A) => Promise<R>;

// --- Trois décorateurs indépendants --------------------------------

function avecLog<A extends unknown[], R>(nom: string, fn: FonctionAsync<A, R>): FonctionAsync<A, R> {
  return async (...args) => {
    journal(\`→ \${nom}(\${args.join(', ')})\`);
    try {
      const resultat = await fn(...args);
      journal(\`← \${nom} OK\`);
      return resultat;
    } catch (err) {
      journal(\`✗ \${nom} : \${(err as Error).message}\`);
      throw err;
    }
  };
}

function avecRetry<A extends unknown[], R>(fn: FonctionAsync<A, R>, tentatives = 3): FonctionAsync<A, R> {
  return async (...args) => {
    let derniere: unknown;
    for (let essai = 1; essai <= tentatives; essai++) {
      try {
        return await fn(...args);
      } catch (err) {
        derniere = err;
        journal(\`   essai \${essai}/\${tentatives} raté\`);
        if (essai < tentatives) await new Promise((r) => setTimeout(r, 200 * essai)); // attente croissante
      }
    }
    throw derniere;
  };
}

function avecCache<A extends unknown[], R>(fn: FonctionAsync<A, R>): FonctionAsync<A, R> & { vider: () => void } {
  const cache = new Map<string, Promise<R>>();
  const decoree = (...args: A): Promise<R> => {
    const cle = JSON.stringify(args);
    const enCache = cache.get(cle);
    if (enCache) {
      journal(\`⚡ cache : \${cle}\`);
      return enCache;
    }
    // On met la PROMESSE en cache, et on l'oublie si elle échoue
    const promesse = fn(...args).catch((err: unknown) => {
      cache.delete(cle);
      throw err;
    });
    cache.set(cle, promesse);
    return promesse;
  };
  return Object.assign(decoree, { vider: () => cache.clear() });
}

// --- La fonction « métier », qui ne sait rien de tout ça ------------

let appelsReseau = 0;
async function chargerMeteoBrut(ville: string): Promise<string> {
  appelsReseau++;
  await new Promise((r) => setTimeout(r, 300)); // faux délai réseau
  if (appelsReseau % 2 === 1) throw new Error('réseau instable'); // un appel sur deux échoue
  const temperatures: Record<string, number> = { Lyon: 21, Brest: 14 };
  return \`\${ville} : \${temperatures[ville] ?? '?'} °C\`;
}

// --- Assemblage : l'ordre compte ! ----------------------------------
// cache( log( retry( fonction ) ) )
const chargerMeteo = avecCache(avecLog('chargerMeteo', avecRetry(chargerMeteoBrut)));

const resultat = document.querySelector<HTMLParagraphElement>('#resultat')!;

document.querySelector('.actions')!.addEventListener('click', async (e) => {
  const cible = e.target as HTMLElement;
  if (cible.id === 'vider') {
    chargerMeteo.vider();
    journal('🗑 cache vidé');
    return;
  }
  const ville = cible.dataset.ville;
  if (!ville) return;
  resultat.textContent = 'Chargement…';
  try {
    resultat.textContent = await chargerMeteo(ville);
  } catch {
    resultat.textContent = 'Météo indisponible.';
  }
  journal(\`   (appels réseau au total : \${appelsReseau})\`);
});

// 👉 Inversez l'ordre : avecRetry(avecLog(...)). Que devient le journal ?
`,
};

/** Proxy — un état de formulaire qui se trace et se valide */
export const playground2: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <form id="profil" novalidate>
    <label>Pseudo <input name="pseudo" value="lea"></label>
    <label>Âge <input name="age" type="number" value="19"></label>
    <p id="erreur" role="alert"></p>
  </form>
  <article id="apercu"></article>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body { font-family: system-ui, sans-serif; padding: 1.25rem; color: #1e293b; }
form { display: grid; gap: 0.5rem; max-width: 18rem; }
#erreur { color: #b91c1c; min-height: 1.2em; margin: 0; }
#apercu {
  margin-top: 1rem;
  padding: 1rem;
  border-radius: 10px;
  background: #ecfeff;
  border: 1px solid #a5f3fc;
  max-width: 18rem;
}`,
  '/script.ts': `interface Profil {
  pseudo: string;
  age: number;
}

// Un mini « reactive() » : chaque écriture valide, trace, puis re-rend.
function reactif<T extends object>(cible: T, valider: (cle: keyof T, valeur: unknown) => void, surChangement: () => void): T {
  return new Proxy(cible, {
    set(obj, cle, valeur) {
      valider(cle as keyof T, valeur);              // peut lever une erreur
      console.log(\`set \${String(cle)} :\`, Reflect.get(obj, cle), '→', valeur);
      const ok = Reflect.set(obj, cle, valeur);     // l'écriture réelle
      surChangement();
      return ok;
    },
  });
}

const apercu = document.querySelector<HTMLElement>('#apercu')!;
const erreur = document.querySelector<HTMLParagraphElement>('#erreur')!;

function rendre(): void {
  apercu.innerHTML = '';
  const titre = document.createElement('strong');
  titre.textContent = '@' + etat.pseudo;
  apercu.append(titre, \` — \${etat.age} ans\`);
}

const etat: Profil = reactif<Profil>(
  { pseudo: 'lea', age: 19 },
  (cle, valeur) => {
    if (cle === 'age' && (typeof valeur !== 'number' || Number.isNaN(valeur) || valeur < 13)) {
      throw new RangeError('Âge refusé : 13 ans minimum');
    }
    if (cle === 'pseudo' && (typeof valeur !== 'string' || valeur.trim() === '')) {
      throw new RangeError('Le pseudo ne peut pas être vide');
    }
  },
  rendre,
);

// Le formulaire se contente d'ÉCRIRE dans l'état : il n'appelle jamais rendre()
document.querySelector<HTMLFormElement>('#profil')!.addEventListener('input', (e) => {
  const champ = e.target as HTMLInputElement;
  try {
    if (champ.name === 'age') etat.age = champ.valueAsNumber;
    if (champ.name === 'pseudo') etat.pseudo = champ.value;
    erreur.textContent = '';
  } catch (err) {
    erreur.textContent = (err as Error).message;
  }
});

rendre();
`,
};

/** Quiz — l'Adapter PokéAPI */
export const quiz1 = `// Extrait de la réponse de l'API pour « pikachu »
const brut = {
  id: 25,
  name: 'pikachu',
  height: 4,     // en décimètres
  weight: 60,    // en hectogrammes
  sprites: { front_default: 'https://…/25.png' },
  types: [{ slot: 1, type: { name: 'electric', url: '…' } }],
};

function adapterPokemon(api: typeof brut): Pokemon {
  return {
    id: api.id,
    nom: api.name.charAt(0).toUpperCase() + api.name.slice(1),
    image: api.sprites.front_default,
    types: api.types.map((t) => t.type.name),
    tailleM: api.height / 10,
    poidsKg: api.weight / 10,
  };
}

const p = adapterPokemon(brut);
console.log(\`\${p.nom} : \${p.tailleM} m, \${p.poidsKg} kg\`);`;

/** Quiz — combien d'appels avec avecCache ? */
export const quiz2 = `// avecCache : celui de la section précédente (met la promesse en cache)
let appels = 0;
async function chercherMeteo(ville: string): Promise<string> {
  appels++;
  return \`Météo de \${ville}\`;
}

const chercher = avecCache(chercherMeteo);

await Promise.all([chercher('Lyon'), chercher('Lyon'), chercher('Brest')]);
await chercher('Lyon');

console.log(appels);`;

/** Quiz — Proxy de validation */
export const quiz3 = `interface Profil { pseudo: string; age: number; }

function avecValidation(profil: Profil): Profil {
  return new Proxy(profil, {
    set(cible, cle, valeur) {
      if (cle === 'age' && valeur < 13) {
        throw new RangeError(\`Âge refusé : \${valeur}\`);
      }
      return Reflect.set(cible, cle, valeur);
    },
  });
}

const profil = avecValidation({ pseudo: 'lea', age: 19 });
profil.pseudo = 'lea_dev';
try {
  profil.age = 11;
} catch (err) {
  console.log((err as Error).message);
}
console.log(profil.pseudo, profil.age);`;
