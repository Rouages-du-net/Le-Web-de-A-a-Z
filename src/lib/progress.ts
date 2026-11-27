// Progression de l'étudiant, stockée uniquement dans son navigateur (localStorage).
// Rien n'est envoyé à un serveur.

export interface QuizResult {
  correct: boolean;
  /** index de l'option choisie */
  choice: number;
  at: string;
}

export interface Progress {
  /** chemin de page ("/01-fondations/.../") → date de lecture */
  pages: Record<string, string>;
  /** identifiant de quiz ("chemin#hash") → résultat de la première réponse */
  quizzes: Record<string, QuizResult>;
}

const KEY = 'web-a-z:progress:v1';
export const PROGRESS_EVENT = 'web-a-z:progress';

const empty = (): Progress => ({ pages: {}, quizzes: {} });

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty();
    const data = JSON.parse(raw);
    return { pages: data.pages ?? {}, quizzes: data.quizzes ?? {} };
  } catch {
    return empty();
  }
}

function save(progress: Progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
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
  save(empty());
}

/** Identifiant stable d'un quiz : page + empreinte de la question. */
export function quizId(path: string, question: string) {
  let h = 0;
  for (const c of question) h = (Math.imul(31, h) + c.charCodeAt(0)) | 0;
  return `${normalizePath(path)}#${(h >>> 0).toString(36)}`;
}
