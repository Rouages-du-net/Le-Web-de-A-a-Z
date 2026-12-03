// Progression de l'étudiant, stockée uniquement dans son navigateur (localStorage).
// Rien n'est envoyé à un serveur.
//
// Format v2 (clé 'web-a-z:progress:v2') :
// - les quiz sont identifiés par « chemin#id » (prop `id` explicite) ou « chemin#rang »
//   (rang du quiz dans la page, 0, 1, 2…, injecté au build par src/lib/remark-quiz-index.mjs),
//   et non plus par une empreinte du texte de la question : reformuler une question ne perd
//   plus la réponse. Insérer un quiz avant un autre décale les rangs : donner un `id` pour figer.
// - les réponses v1 (« chemin#empreinte ») sont rangées dans `legacyQuizzes` à la première
//   lecture ; chaque quiz, en montant, recalcule son ancienne empreinte et récupère sa réponse.
// - les champs inconnus du stockage sont conservés tels quels ; la clé v1 n'est pas effacée
//   (sauvegarde), sauf par « Réinitialiser ma progression ».

export interface QuizResult {
  correct: boolean;
  /** index de l'option choisie */
  choice: number;
  at: string;
}

export interface Progress {
  /** chemin de page ("/01-fondations/.../") → date de lecture */
  pages: Record<string, string>;
  /** identifiant de quiz ("chemin#rang" ou "chemin#id") → résultat de la première réponse */
  quizzes: Record<string, QuizResult>;
  /** réponses v1 (« chemin#empreinte de la question ») pas encore rattachées à un quiz */
  legacyQuizzes: Record<string, QuizResult>;
}

const KEY = 'web-a-z:progress:v2';
const KEY_V1 = 'web-a-z:progress:v1';
export const PROGRESS_EVENT = 'web-a-z:progress';

const empty = (): Progress => ({ pages: {}, quizzes: {}, legacyQuizzes: {} });

type Raw = Record<string, unknown>;

function readRaw(key: string): Raw | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const data = JSON.parse(raw);
    return data && typeof data === 'object' && !Array.isArray(data) ? data : null;
  } catch {
    return null;
  }
}

const obj = <T>(v: unknown): Record<string, T> =>
  v && typeof v === 'object' && !Array.isArray(v) ? { ...(v as Record<string, T>) } : {};

/** Convertit un contenu v1 en v2 (les quiz v1 deviennent des réponses « legacy »). */
function fromV1(v1: Raw): Raw {
  const { quizzes, ...rest } = v1;
  return { ...rest, version: 2, legacyQuizzes: obj<QuizResult>(quizzes), quizzes: {} };
}

export function loadProgress(): Progress {
  let data = readRaw(KEY);
  if (!data) {
    const v1 = readRaw(KEY_V1);
    if (!v1) return empty();
    data = fromV1(v1);
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      /* stockage indisponible : la conversion sera refaite au prochain chargement */
    }
  }
  return {
    pages: obj<string>(data.pages),
    quizzes: obj<QuizResult>(data.quizzes),
    legacyQuizzes: obj<QuizResult>(data.legacyQuizzes),
  };
}

function save(progress: Progress) {
  try {
    // on garde les champs inconnus déjà présents (versions futures, autres outils)
    const previous = readRaw(KEY) ?? {};
    localStorage.setItem(KEY, JSON.stringify({ ...previous, ...progress, version: 2 }));
  } catch {
    /* navigation privée ou stockage plein : la progression n'est pas gardée */
  }
  window.dispatchEvent(new CustomEvent(PROGRESS_EVENT));
}

/** Normalise un chemin de page : "/a/b" et "/a/b/" donnent "/a/b/". */
export const normalizePath = (p: string) => (p.endsWith('/') ? p : `${p}/`);

export function setPageRead(path: string, read: boolean) {
  const progress = loadProgress();
  const key = normalizePath(path);
  if (read) progress.pages[key] = new Date().toISOString();
  else delete progress.pages[key];
  save(progress);
}

export function recordQuiz(id: string, result: Omit<QuizResult, 'at'>) {
  const progress = loadProgress();
  progress.quizzes[id] = { ...result, at: new Date().toISOString() };
  save(progress);
}

export function forgetQuiz(id: string) {
  const progress = loadProgress();
  delete progress.quizzes[id];
  save(progress);
}

export function resetProgress() {
  try {
    localStorage.removeItem(KEY_V1);
  } catch {
    /* rien à faire */
  }
  save(empty());
}

/**
 * Identifiant d'un quiz : page + `id` explicite s'il est donné, sinon page + rang
 * du quiz dans la page (0, 1, 2…). Renvoie null si aucun des deux n'est connu.
 */
export function quizId(path: string, opts: { id?: string; index?: number }): string | null {
  const page = normalizePath(path);
  if (opts.id) return `${page}#${opts.id}`;
  if (typeof opts.index === 'number' && Number.isInteger(opts.index)) return `${page}#${opts.index}`;
  return null;
}

/** Ancien identifiant (v1) : page + empreinte du texte de la question. Sert à la migration. */
export function legacyQuizId(path: string, question: string) {
  let h = 0;
  for (const c of question) h = (Math.imul(31, h) + c.charCodeAt(0)) | 0;
  return `${normalizePath(path)}#${(h >>> 0).toString(36)}`;
}

/**
 * Rattache à `id` une réponse enregistrée sous un ancien identifiant, si `id` n'a encore
 * rien : d'abord `fromIds` (ex. le rang, quand un `id` explicite vient d'être ajouté),
 * puis l'empreinte v1 `legacyId`. La réponse est déplacée (pas copiée). Renvoie le résultat
 * trouvé sous `id` après migration.
 */
export function migrateQuiz(
  id: string,
  { fromIds = [], legacyId }: { fromIds?: string[]; legacyId?: string },
): QuizResult | undefined {
  const progress = loadProgress();
  if (progress.quizzes[id]) return progress.quizzes[id];
  for (const old of fromIds) {
    if (old !== id && progress.quizzes[old]) {
      progress.quizzes[id] = progress.quizzes[old];
      delete progress.quizzes[old];
      save(progress);
      return progress.quizzes[id];
    }
  }
  if (legacyId && progress.legacyQuizzes[legacyId]) {
    progress.quizzes[id] = progress.legacyQuizzes[legacyId];
    delete progress.legacyQuizzes[legacyId];
    save(progress);
    return progress.quizzes[id];
  }
  return undefined;
}
