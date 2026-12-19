// Application de la table des pages déplacées (src/data/chemins-deplaces.ts).
// Fonctions pures, sans accès au stockage ni au DOM : progress.ts les appelle au chargement de la
// progression et à la lecture d'une sauvegarde ; astro.config.mjs en tire les redirections.
// Importable depuis Node (imports relatifs, syntaxe effaçable) pour les tests.

export interface TablesDeplacement {
  /** ancien chemin de page → nouveau chemin */
  chemins: Record<string, string>;
  /** ancien identifiant de quiz complet → nouvel identifiant */
  quiz?: Record<string, string>;
}

const avecBarre = (p: string) => (p.endsWith('/') ? p : `${p}/`);

/** Suit une chaîne a → b → c dans `table` ; renvoie `cle` elle-même si elle n'y est pas ou s'il y a une boucle. */
function suivre(cle: string, table: Record<string, string>, normaliser: (s: string) => string = (s) => s): string {
  let courant = normaliser(cle);
  const vus = new Set<string>([courant]);
  while (Object.hasOwn(table, courant)) {
    const suivant = normaliser(table[courant]);
    if (vus.has(suivant)) return normaliser(cle); // boucle : on ne touche à rien
    vus.add(suivant);
    courant = suivant;
  }
  return courant;
}

/** Nouveau chemin d'une page (inchangé si elle n'a pas bougé). */
export function cheminActuel(chemin: string, tables: TablesDeplacement): string {
  return suivre(avecBarre(chemin), normaliserTable(tables.chemins));
}

/**
 * Nouvel identifiant d'un quiz « chemin#suffixe » : d'abord la table des quiz (identifiant exact),
 * puis le déplacement de sa page (le suffixe, rang ou id, est gardé).
 */
export function quizActuel(id: string, tables: TablesDeplacement): string {
  const pageDeplacee = (q: string) => {
    const diese = q.indexOf('#');
    if (diese < 0) return q;
    const page = q.slice(0, diese);
    const nouvelle = cheminActuel(page, tables);
    return nouvelle === avecBarre(page) ? q : `${nouvelle}${q.slice(diese)}`;
  };
  // jusqu'au point fixe : un quiz renommé peut ensuite suivre le déplacement de sa nouvelle page
  let courant = id;
  const vus = new Set<string>([id]);
  for (;;) {
    const suivant = pageDeplacee(tables.quiz ? suivre(courant, tables.quiz) : courant);
    if (suivant === courant) return courant;
    if (vus.has(suivant)) return id; // boucle : on ne touche à rien
    vus.add(suivant);
    courant = suivant;
  }
}

const cacheNormalise = new WeakMap<Record<string, string>, Record<string, string>>();
function normaliserTable(t: Record<string, string>): Record<string, string> {
  let n = cacheNormalise.get(t);
  if (!n) {
    n = Object.fromEntries(Object.entries(t).map(([a, b]) => [avecBarre(a), avecBarre(b)]));
    cacheNormalise.set(t, n);
  }
  return n;
}

export const tablesVides = (t: TablesDeplacement) =>
  !Object.keys(t.chemins).length && !Object.keys(t.quiz ?? {}).length;

interface ProgressionMinimale<Q> {
  pages: Record<string, string>;
  quizzes: Record<string, Q>;
  legacyQuizzes: Record<string, Q>;
  review?: { ids: string[] };
}

/** Renomme les clés d'un objet ; deux clés qui arrivent au même endroit sont réunies par `fusion`. */
function renommer<V>(
  source: Record<string, V>,
  nouveau: (cle: string) => string,
  fusion: (deja: V, arrivant: V) => V,
): { resultat: Record<string, V>; change: boolean } {
  let change = false;
  const resultat: Record<string, V> = {};
  // les entrées déjà à leur place d'abord, pour que la fusion parte de l'existant
  const entrees = Object.entries(source);
  const ordre = [...entrees.filter(([k]) => nouveau(k) === k), ...entrees.filter(([k]) => nouveau(k) !== k)];
  for (const [cle, valeur] of ordre) {
    const cible = nouveau(cle);
    if (cible !== cle) change = true;
    resultat[cible] = Object.hasOwn(resultat, cible) ? fusion(resultat[cible], valeur) : valeur;
  }
  return { resultat, change };
}

const plusAncienne = (a: string, b: string) => (Date.parse(b) < Date.parse(a) ? b : a);

/**
 * Applique la table à une progression. Renvoie la MÊME référence si rien ne change (table vide ou
 * aucune page concernée), sinon une nouvelle progression où :
 * - les pages lues passent sous leur nouveau chemin (date la plus ancienne en cas de doublon) ;
 * - les quiz passent sous leur nouvel identifiant (`fusionQuiz` réunit deux réponses au même quiz) ;
 * - les réponses v1 en attente et la sélection « À revoir » suivent aussi (premier arrivé gardé).
 * Les autres champs sont recopiés tels quels.
 */
export function deplacerProgression<Q, P extends ProgressionMinimale<Q>>(
  progression: P,
  tables: TablesDeplacement,
  fusionQuiz: (deja: Q, arrivant: Q) => Q,
): P {
  if (tablesVides(tables)) return progression;
  const pages = renommer(progression.pages, (p) => cheminActuel(p, tables), plusAncienne);
  const quizzes = renommer(progression.quizzes, (id) => quizActuel(id, tables), fusionQuiz);
  const legacy = renommer(progression.legacyQuizzes, (id) => quizActuel(id, tables), (deja) => deja);
  let review = progression.review;
  if (review) {
    const ids = [...new Set(review.ids.map((id) => quizActuel(id, tables)))];
    if (ids.length !== review.ids.length || ids.some((id, i) => id !== review!.ids[i])) review = { ...review, ids };
  }
  if (!pages.change && !quizzes.change && !legacy.change && review === progression.review) return progression;
  return {
    ...progression,
    pages: pages.resultat,
    quizzes: quizzes.resultat,
    legacyQuizzes: legacy.resultat,
    ...(review ? { review } : {}),
  };
}

/**
 * Vérifie une table : chemins internes avec barre finale, pas de boucle, pas de page déplacée
 * sur elle-même. Renvoie la liste des problèmes (vide si tout va bien).
 */
export function problemesTable(tables: TablesDeplacement): string[] {
  const problemes: string[] = [];
  for (const [de, vers] of Object.entries(tables.chemins)) {
    for (const c of [de, vers]) {
      if (!c.startsWith('/') || !c.endsWith('/') || c.includes('#') || c.includes('?')) {
        problemes.push(`chemin invalide « ${c} » (attendu : « /partie/…/page/ »)`);
      }
    }
    if (de === vers) problemes.push(`« ${de} » est déplacée sur elle-même`);
    else if (cheminActuel(de, tables) === de) problemes.push(`boucle dans la chaîne qui part de « ${de} »`);
  }
  for (const [de, vers] of Object.entries(tables.quiz ?? {})) {
    if (!de.includes('#') || !vers.includes('#')) problemes.push(`identifiant de quiz invalide : « ${de} » → « ${vers} »`);
    else if (de === vers || suivre(de, tables.quiz!) === de) problemes.push(`boucle dans la chaîne de quiz qui part de « ${de} »`);
  }
  return problemes;
}

/**
 * Redirections du site : pages déplacées (chaînes résolues vers la page finale) et redirections
 * historiques. `prefixer` ajoute le sous-chemin de l'édition à la cible. Lève une Error si la table
 * est incohérente ou si une même adresse est redirigée deux fois vers des pages différentes.
 */
export function redirectionsDepuis(
  tables: TablesDeplacement,
  historiques: Record<string, string>,
  prefixer: (chemin: string) => string = (c) => c,
): Record<string, string> {
  const problemes = problemesTable(tables);
  if (problemes.length) throw new Error(`src/data/chemins-deplaces.ts : ${problemes.join(' ; ')}`);
  const cibles: Record<string, string> = { ...historiques };
  for (const de of Object.keys(tables.chemins)) {
    const vers = cheminActuel(de, tables);
    if (Object.hasOwn(cibles, de) && cibles[de] !== vers) {
      throw new Error(`src/data/chemins-deplaces.ts : « ${de} » est redirigée vers deux pages différentes.`);
    }
    cibles[de] = vers;
  }
  return Object.fromEntries(Object.entries(cibles).map(([de, vers]) => [de, prefixer(vers)]));
}
