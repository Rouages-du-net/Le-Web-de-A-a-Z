// Progression de l'étudiant, stockée uniquement dans son navigateur (localStorage).
// Rien n'est envoyé à un serveur.
//
// Format v2 (clé 'web-a-z:progress:v2') :
// - les quiz sont identifiés par « chemin#id » (prop `id` explicite) ou « chemin#rang »
//   (rang du quiz dans la page, 0, 1, 2…, injecté au build par src/lib/quiz-index.mjs),
//   et non plus par une empreinte du texte de la question : reformuler une question ne perd
//   plus la réponse. Insérer un quiz avant un autre décale les rangs : donner un `id` pour figer.
// - les réponses v1 (« chemin#empreinte ») sont rangées dans `legacyQuizzes` à la première
//   lecture ; chaque quiz, en montant, recalcule son ancienne empreinte et récupère sa réponse.
// - les champs inconnus du stockage sont conservés tels quels ; la clé v1 n'est pas effacée
//   (sauvegarde), sauf par « Réinitialiser ma progression ».
//
// Éditions (src/edition.ts) : l'édition PN 2022, servie sous /2022-2026/ sur le même domaine,
// range sa progression et l'identité sous des clés à elle (« web-a-z:2022-2026:progress:v2 »,
// « web-a-z:2022-2026:identite ») ; les clés de l'édition courante ne changent pas. Les
// identifiants de pages et de quiz, eux, ne contiennent pas le sous-chemin (« /01-fondations/… ») :
// une sauvegarde exportée d'une édition se restaure dans l'autre.
//
// Révision espacée (ajout compatible au format v2, même clé) :
// - chaque réponse garde `correct`, `choice` et `at` (dernière tentative), plus deux champs
//   facultatifs : `history` (tentatives successives, les 20 dernières) et `box` (boîte de Leitner,
//   0 = à revoir tout de suite, 1 à 5 = intervalles croissants REVIEW_INTERVALS_DAYS).
//   Une réponse sans ces champs (enregistrée avant la révision) est complétée à la lecture :
//   history = [la réponse], box = 1 si juste, 0 sinon ; le résultat est réécrit une fois.
// - `review` garde la sélection « À revoir » de la semaine (semaine ISO + identifiants), pour
//   qu'elle reste la même d'une visite à l'autre jusqu'au lundi suivant.
//
// Pages déplacées (src/data/chemins-deplaces.ts, la table qui produit aussi les redirections) :
// au chargement et à la lecture d'une sauvegarde, les pages lues et les réponses enregistrées sous
// un ancien chemin passent sous le nouveau (src/lib/chemins-deplaces.ts). Les clés de stockage ne
// changent pas ; une table vide ne change rien.
//
// Revues de diff (AICodeReview format="diff") : leurs résultats restent sous leur propre clé
// (src/lib/resultats-revues.ts) ; le fichier de sauvegarde les porte dans le champ facultatif
// `revuesDiff`, que la restauration réécrit dans cette clé.
//
// Test de positionnement : ses réponses restent sous leur propre clé et n'entrent ni dans la
// progression ni dans le fichier de sauvegarde (raisons dans src/lib/positionnement.ts).

import { edition } from '@/edition';
import { CHEMINS_DEPLACES, QUIZ_DEPLACES } from '@/data/chemins-deplaces';
import { deplacerProgression, type TablesDeplacement } from '@/lib/chemins-deplaces';
import {
  effacerResultats,
  ecrireResultats,
  fusionnerResultats,
  lireResultats,
  nettoyerResultats,
  deplacerResultats,
  type ResultatRevue,
} from '@/lib/resultats-revues';
import { effacerPositionnement } from '@/lib/positionnement';

const DEPLACEMENTS: TablesDeplacement = { chemins: CHEMINS_DEPLACES, quiz: QUIZ_DEPLACES };

export interface QuizAttempt {
  at: string;
  correct: boolean;
  choice: number;
}

export interface QuizResult {
  /** résultat de la dernière tentative */
  correct: boolean;
  /** index de l'option choisie à la dernière tentative */
  choice: number;
  /** date de la dernière tentative */
  at: string;
  /** tentatives successives, de la plus ancienne à la plus récente (20 au plus) */
  history?: QuizAttempt[];
  /** boîte de Leitner : 0 = à revoir tout de suite ; n ≥ 1 = revoir après REVIEW_INTERVALS_DAYS[n] jours */
  box?: number;
}

export interface ReviewSelection {
  /** semaine ISO de la sélection, ex. "2026-W49" */
  week: string;
  /** date de constitution de la sélection */
  at: string;
  ids: string[];
}

export interface Progress {
  /** chemin de page ("/01-fondations/.../") → date de lecture */
  pages: Record<string, string>;
  /** identifiant de quiz ("chemin#rang" ou "chemin#id") → résultat de la première réponse */
  quizzes: Record<string, QuizResult>;
  /** réponses v1 (« chemin#empreinte de la question ») pas encore rattachées à un quiz */
  legacyQuizzes: Record<string, QuizResult>;
  /** sélection « À revoir » de la semaine (facultatif) */
  review?: ReviewSelection;
}

/** Préfixe des clés de stockage : « web-a-z: » (édition courante) ou « web-a-z:2022-2026: ». */
const STORE = `web-a-z:${edition.prefixeStockage}`;
const KEY = `${STORE}progress:v2`;
const KEY_V1 = `${STORE}progress:v1`;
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
  const quizzes = obj<QuizResult>(data.quizzes);
  let migrated = false;
  for (const [id, q] of Object.entries(quizzes)) {
    const n = normalizeResult(q);
    // entrée illisible : laissée telle quelle
    if (n && n !== q) {
      migrated = true;
      quizzes[id] = n;
    }
  }
  const review = data.review as ReviewSelection | undefined;
  const lu: Progress = {
    pages: obj<string>(data.pages),
    quizzes,
    legacyQuizzes: obj<QuizResult>(data.legacyQuizzes),
    ...(review && typeof review.week === 'string' && Array.isArray(review.ids) ? { review } : {}),
  };
  // pages déplacées : même référence si rien ne bouge
  const progress = deplacerProgression(lu, DEPLACEMENTS, mergeResult);
  if (migrated || progress !== lu) {
    try {
      localStorage.setItem(KEY, JSON.stringify({ ...data, ...progress, version: 2 }));
    } catch {
      /* stockage indisponible : la migration sera refaite au prochain chargement */
    }
  }
  return progress;
}

/**
 * Complète une réponse enregistrée sans les champs de révision (history, box).
 * Renvoie la même référence si rien ne manque, null si l'entrée est inutilisable.
 */
function normalizeResult(q: QuizResult): QuizResult | null {
  if (!q || typeof q !== 'object' || typeof q.correct !== 'boolean') return null;
  const okHistory = Array.isArray(q.history) && q.history.length > 0;
  const okBox = typeof q.box === 'number' && Number.isInteger(q.box) && q.box >= 0;
  if (okHistory && okBox) return q;
  return {
    ...q,
    history: okHistory ? q.history : [{ at: q.at, correct: q.correct, choice: q.choice }],
    box: okBox ? q.box : q.correct ? 1 : 0,
  };
}

function save(progress: Progress) {
  try {
    // on garde les champs inconnus déjà présents (versions futures, autres outils)
    const previous = readRaw(KEY) ?? {};
    const merged: Raw = { ...previous, ...progress, version: 2 };
    if (!progress.review) delete merged.review;
    localStorage.setItem(KEY, JSON.stringify(merged));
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

/**
 * Enregistre une tentative : met à jour le dernier résultat, ajoute la tentative à l'historique
 * et fait avancer la boîte de Leitner (juste et arrivé à échéance : boîte suivante ; juste avant
 * l'échéance : boîte inchangée, pour qu'un « Réessayer » immédiat ne saute pas les intervalles ;
 * faux : retour en boîte 0).
 */
export function recordQuiz(id: string, result: { correct: boolean; choice: number }, now = new Date()) {
  const progress = loadProgress();
  const at = now.toISOString();
  const previous = progress.quizzes[id];
  const attempt: QuizAttempt = { at, correct: result.correct, choice: result.choice };
  let box: number;
  if (!previous) box = result.correct ? 1 : 0;
  else if (!result.correct) box = 0;
  else if (isDue(previous, now)) box = Math.min((previous.box ?? 0) + 1, REVIEW_INTERVALS_DAYS.length - 1);
  else box = previous.box ?? 1;
  progress.quizzes[id] = {
    ...result,
    at,
    history: [...(previous?.history ?? []), attempt].slice(-MAX_HISTORY),
    box,
  };
  save(progress);
}

export function forgetQuiz(id: string) {
  const progress = loadProgress();
  delete progress.quizzes[id];
  save(progress);
}

// ── Révision espacée ────────────────────────────────────────────────────────────────

/** Intervalle avant la prochaine révision, en jours, selon la boîte (index). */
export const REVIEW_INTERVALS_DAYS = [0, 7, 14, 30, 60, 120] as const;
const MAX_HISTORY = 20;
const DAY = 86_400_000;
export const REVIEW_MIN = 5;
export const REVIEW_MAX = 10;

/** Date à partir de laquelle un quiz est à revoir. */
export function dueDate(q: QuizResult): Date {
  const box = Math.min(q.box ?? (q.correct ? 1 : 0), REVIEW_INTERVALS_DAYS.length - 1);
  return new Date(new Date(q.at).getTime() + REVIEW_INTERVALS_DAYS[box] * DAY);
}

export function isDue(q: QuizResult, now = new Date()) {
  return !q.correct || (q.box ?? 1) === 0 || dueDate(q).getTime() <= now.getTime();
}

/** Semaine ISO 8601 (heure locale), ex. "2026-W49". */
export function isoWeek(date = new Date()) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7)); // jeudi de la même semaine
  const yearStart = Date.UTC(d.getUTCFullYear(), 0, 1);
  const week = Math.ceil(((d.getTime() - yearStart) / DAY + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

/** Ancre d'un quiz dans sa page (attribut id), dérivée de son identifiant « chemin#rang » ou « chemin#id ». */
export function quizAnchor(opts: { id?: string; index?: number }): string | undefined {
  if (opts.id) return `quiz-${opts.id}`;
  if (typeof opts.index === 'number' && Number.isInteger(opts.index)) return `quiz-${opts.index}`;
  return undefined;
}

/** Ancre correspondant à un identifiant complet « chemin#… ». */
export const anchorOfQuizId = (id: string) => `quiz-${id.slice(id.lastIndexOf('#') + 1)}`;

/** Ce que la sélection a besoin de savoir d'un quiz du livre (catalogue construit au build). */
export interface ReviewCandidate {
  id: string;
  /** chemin de la page */
  path: string;
  /** 0 = prologue, 1 à 6 = semestre, 7 = partie facultative « Au-delà du programme » */
  semester: number;
}

/** Partie facultative : hors semestre, elle peut se lire à tout moment du parcours. */
export const SEMESTRE_FACULTATIF = 7;

/** « Prologue », « S3 », « Facultatif ». */
export const semesterLabel = (s: number) =>
  s === 0 ? 'Prologue' : s >= SEMESTRE_FACULTATIF ? 'Facultatif' : `S${s}`;

/**
 * Choisit les quiz à revoir parmi ceux déjà tentés et encore présents dans le livre :
 * 1. ratés (boîte 0), les plus anciens d'abord ;
 * 2. réussis arrivés à échéance, les plus en retard (relativement à leur intervalle) d'abord ;
 * 3. pour atteindre REVIEW_MIN, des réussis pas encore échus, non tentés depuis 7 jours,
 *    les plus proches de l'échéance d'abord.
 * Au moins deux quiz (s'il y en a) viennent d'un semestre antérieur au plus récent des quiz tentés,
 * et pas plus de deux par page tant que d'autres pages ont des candidats. Les quiz de la partie
 * facultative se révisent comme les autres, mais ne disent rien du semestre en cours : une étudiante
 * du S1 qui en a fait un n'est pas « au semestre 7 ».
 */
export function selectReview(
  quizzes: Record<string, QuizResult>,
  catalogue: ReviewCandidate[],
  now = new Date(),
): string[] {
  const t = now.getTime();
  const known = catalogue.filter((c) => quizzes[c.id]);
  if (!known.length) return [];
  const due: { c: ReviewCandidate; key: number; failed: boolean }[] = [];
  const fillers: { c: ReviewCandidate; key: number }[] = [];
  for (const c of known) {
    const q = quizzes[c.id];
    const last = new Date(q.at).getTime();
    if (isDue(q, now)) {
      const failed = !q.correct || (q.box ?? 1) === 0;
      const interval = REVIEW_INTERVALS_DAYS[Math.min(q.box ?? 1, REVIEW_INTERVALS_DAYS.length - 1)] * DAY || DAY;
      // ratés : plus ancien d'abord ; échus : plus grand retard relatif d'abord
      due.push({ c, failed, key: failed ? last : -((t - last) / interval) });
    } else if (t - last >= 7 * DAY) {
      fillers.push({ c, key: dueDate(q).getTime() });
    }
  }
  due.sort((a, b) => Number(b.failed) - Number(a.failed) || a.key - b.key);
  fillers.sort((a, b) => a.key - b.key);
  const ordered = [...due.map((d) => d.c), ...fillers.map((f) => f.c)];
  const rank = new Map(ordered.map((c, i) => [c.id, i]));

  const current = Math.max(...known.map((c) => c.semester).filter((s) => s < SEMESTRE_FACULTATIF)); // -Infinity si aucun
  const picked: ReviewCandidate[] = [];
  const perPage = new Map<string, number>();
  const take = (c: ReviewCandidate) => {
    picked.push(c);
    perPage.set(c.path, (perPage.get(c.path) ?? 0) + 1);
  };
  // semestres antérieurs : deux places réservées ; si ce sont des quiz non échus, elles s'ajoutent
  let extra = 0;
  for (const c of ordered) {
    if (picked.length >= 2) break;
    if (c.semester < current && (perPage.get(c.path) ?? 0) < 2) {
      take(c);
      if (rank.get(c.id)! >= due.length) extra++;
    }
  }
  const target = Math.min(REVIEW_MAX, Math.max(REVIEW_MIN, due.length + extra), ordered.length);
  for (const capped of [true, false]) {
    for (const c of ordered) {
      if (picked.length >= target) break;
      if (picked.includes(c)) continue;
      if (capped && (perPage.get(c.path) ?? 0) >= 2) continue;
      take(c);
    }
  }
  return picked.sort((a, b) => rank.get(a.id)! - rank.get(b.id)!).map((c) => c.id);
}

/**
 * Sélection « À revoir » de la semaine : celle qui est enregistrée si elle date de cette semaine
 * (sans les quiz disparus du livre), sinon une nouvelle, enregistrée. `renew` force le renouvellement.
 */
export function weeklyReview(catalogue: ReviewCandidate[], { now = new Date(), renew = false } = {}): ReviewSelection {
  const progress = loadProgress();
  const week = isoWeek(now);
  const inBook = new Set(catalogue.map((c) => c.id));
  const stored = progress.review;
  if (!renew && stored && stored.week === week) {
    const ids = stored.ids.filter((id) => inBook.has(id) && progress.quizzes[id]);
    // une sélection vide (aucun quiz tenté en début de semaine) est refaite dès qu'il y a des candidats
    if (ids.length || !Object.keys(progress.quizzes).some((id) => inBook.has(id))) return { ...stored, ids };
  }
  const review: ReviewSelection = { week, at: now.toISOString(), ids: selectReview(progress.quizzes, catalogue, now) };
  progress.review = review;
  save(progress);
  return review;
}

// ── Sauvegarde dans un fichier et restauration ───────────────────────────────────────
// Les étudiants changent de poste : la progression reste dans le navigateur, mais on peut
// l'exporter dans un fichier JSON (espace personnel, clé USB) et la restaurer ailleurs.
// La restauration FUSIONNE par défaut : rien de ce qui est déjà dans ce navigateur n'est perdu.

export const BACKUP_FORMAT = 'web-a-z-progression';
/** Taille maximale acceptée pour un fichier de sauvegarde (octets). */
export const BACKUP_MAX_BYTES = 5_000_000;

export interface BackupFile {
  format: typeof BACKUP_FORMAT;
  version: 2;
  exportedAt: string;
  /** hôte du site d'où vient le fichier (information : n'est pas vérifié à la restauration) */
  site: string;
  /**
   * édition d'où vient le fichier (« courante », « archive-2022-2026 ») ; absent des fichiers
   * antérieurs. Information seulement : une sauvegarde se restaure dans l'une ou l'autre édition.
   */
  edition?: string;
  /** identité saisie par l'étudiant (facultative), pour l'enseignant qui ramasse les fichiers */
  student?: string;
  progress: Raw;
  /**
   * résultats des revues de diff (« chemin#id » → dernier résultat, voir src/lib/resultats-revues.ts) ;
   * absent des fichiers antérieurs et quand aucune revue n'a été faite. Une version plus ancienne
   * du site ignore ce champ.
   */
  revuesDiff?: Record<string, ResultatRevue>;
}

// ── Identité facultative de l'étudiant ──
// Saisie dans « Ma progression » (section « Changer de poste ») et écrite dans le fichier de
// sauvegarde (champ `student`) : utile seulement si l'enseignant ramasse les fichiers
// (page « Tableau de classe »). Clé séparée : la progression elle-même n'en dépend pas.

const IDENTITY_KEY = `${STORE}identite`;
export const STUDENT_MAX_LENGTH = 200;

/** Nettoie une identité : chaîne, sans caractères de contrôle, espaces réduits, 200 caractères au plus. */
export function cleanStudent(v: unknown): string | undefined {
  if (typeof v !== 'string') return undefined;
  const s = v
    .normalize('NFC')
    .replace(/[\p{Cc}\p{Cf}\u2028\u2029]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return s ? [...s].slice(0, STUDENT_MAX_LENGTH).join('').trim() : undefined;
}

export function loadIdentity(): string {
  try {
    return cleanStudent(localStorage.getItem(IDENTITY_KEY)) ?? '';
  } catch {
    return '';
  }
}

export function saveIdentity(value: string) {
  try {
    const clean = cleanStudent(value);
    if (clean) localStorage.setItem(IDENTITY_KEY, clean);
    else localStorage.removeItem(IDENTITY_KEY);
  } catch {
    /* stockage indisponible : l'identité ne sera pas retenue */
  }
}

/** Contenu du fichier de sauvegarde (JSON lisible). `student` : identité à écrire (par défaut, celle mémorisée). */
export function exportProgress(now = new Date(), student: string | undefined = loadIdentity()): string {
  loadProgress(); // migre au besoin (v1 → v2, champs de révision) avant d'exporter
  const stored = readRaw(KEY) ?? {};
  const who = cleanStudent(student);
  const revuesDiff = lireResultats();
  const backup: BackupFile = {
    format: BACKUP_FORMAT,
    version: 2,
    exportedAt: now.toISOString(),
    site: typeof location !== 'undefined' ? location.host : '',
    edition: edition.id,
    ...(who ? { student: who } : {}),
    progress: { ...stored, version: 2 },
    ...(Object.keys(revuesDiff).length ? { revuesDiff } : {}),
  };
  return JSON.stringify(backup, null, 2);
}

/** Nom de fichier proposé : web-a-z-progression-AAAA-MM-JJ.json */
export const backupFileName = (now = new Date()) =>
  `${BACKUP_FORMAT}-${now.toISOString().slice(0, 10)}.json`;

const isDateString = (v: unknown): v is string => typeof v === 'string' && !Number.isNaN(Date.parse(v));

function cleanAttempt(a: unknown): QuizAttempt | null {
  if (!a || typeof a !== 'object') return null;
  const t = a as Raw;
  return typeof t.correct === 'boolean' && typeof t.choice === 'number' && isDateString(t.at)
    ? { at: t.at, correct: t.correct, choice: t.choice }
    : null;
}

function cleanResult(q: unknown): QuizResult | null {
  const last = cleanAttempt(q);
  if (!last) return null;
  const r = q as Raw;
  const history = Array.isArray(r.history) ? r.history.map(cleanAttempt).filter((x): x is QuizAttempt => !!x) : [];
  const box = typeof r.box === 'number' && Number.isInteger(r.box) && r.box >= 0 ? Math.min(r.box, REVIEW_INTERVALS_DAYS.length - 1) : undefined;
  return normalizeResult({ ...last, ...(history.length ? { history } : {}), ...(box !== undefined ? { box } : {}) });
}

function cleanResults(v: unknown): Record<string, QuizResult> {
  const out: Record<string, QuizResult> = {};
  for (const [id, q] of Object.entries(obj<unknown>(v))) {
    const c = cleanResult(q);
    if (c) out[id] = c;
  }
  return out;
}

/** Fusionne deux réponses au même quiz : historiques réunis, dernier état = tentative la plus récente. */
function mergeResult(a: QuizResult, b: QuizResult): QuizResult {
  const seen = new Set<string>();
  const history = [...(a.history ?? []), ...(b.history ?? [])]
    .filter((t) => {
      const k = `${t.at}|${t.correct}|${t.choice}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .sort((x, y) => Date.parse(x.at) - Date.parse(y.at))
    .slice(-MAX_HISTORY);
  const latest = Date.parse(a.at) >= Date.parse(b.at) ? a : b;
  return { correct: latest.correct, choice: latest.choice, at: latest.at, history, box: latest.box };
}

/**
 * Réunit deux progressions (fonction pure, sans la sélection « À revoir ») : pages lues des deux
 * côtés (date la plus ancienne), quiz fusionnés (historiques réunis, dernier état = tentative la
 * plus récente), réponses v1 de `base` prioritaires. Sert à la restauration et au tableau de classe.
 */
export function mergeProgress(base: Progress, added: Progress): Progress {
  const result: Progress = {
    pages: { ...base.pages },
    quizzes: { ...base.quizzes },
    legacyQuizzes: { ...base.legacyQuizzes },
  };
  for (const [p, date] of Object.entries(added.pages)) {
    const mine = result.pages[p];
    // garder la date de lecture la plus ancienne
    if (!mine || Date.parse(date) < Date.parse(mine)) result.pages[p] = date;
  }
  for (const [id, q] of Object.entries(added.quizzes)) {
    result.quizzes[id] = result.quizzes[id] ? mergeResult(result.quizzes[id], q) : q;
  }
  for (const [id, q] of Object.entries(added.legacyQuizzes)) {
    if (!result.legacyQuizzes[id]) result.legacyQuizzes[id] = q;
  }
  return result;
}

export interface ParsedBackup {
  /** identité saisie par l'étudiant, nettoyée (absente si vide ou invalide) */
  student?: string;
  exportedAt?: string;
  progress: Progress;
  /** résultats des revues de diff, validés (objet vide si le fichier n'en a pas) */
  revuesDiff: Record<string, ResultatRevue>;
}

/**
 * Lit et valide le texte d'un fichier de sauvegarde (fonction pure : ne touche pas au stockage).
 * Accepte un fichier `web-a-z-progression` ou, à défaut, le contenu brut du stockage (v2, ou v1
 * à convertir). Ne garde que les entrées valides. Lève une Error au message lisible si le fichier
 * est inutilisable.
 */
export function parseBackup(text: string): ParsedBackup {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("Ce fichier n'est pas une sauvegarde lisible (JSON invalide).");
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error("Ce fichier n'est pas une sauvegarde de progression.");
  }
  const d = data as Raw;
  let raw: Raw;
  if (d.format === BACKUP_FORMAT) {
    if (!d.progress || typeof d.progress !== 'object' || Array.isArray(d.progress)) throw new Error('La sauvegarde est incomplète.');
    raw = d.progress as Raw;
  } else if ('pages' in d || 'quizzes' in d) {
    raw = 'legacyQuizzes' in d || d.version === 2 ? d : fromV1(d);
  } else {
    throw new Error("Ce fichier n'est pas une sauvegarde de progression du livre.");
  }
  const pages: Record<string, string> = {};
  for (const [p, date] of Object.entries(obj<unknown>(raw.pages))) {
    if (p.startsWith('/') && isDateString(date)) pages[normalizePath(p)] = date;
  }
  const quizzes = cleanResults(raw.quizzes);
  const legacyQuizzes = cleanResults(raw.legacyQuizzes);
  // revues de diff : champ du fichier de sauvegarde seulement (pas du contenu brut du stockage)
  const revuesDiff = d.format === BACKUP_FORMAT ? deplacerResultats(nettoyerResultats(d.revuesDiff)) : {};
  if (
    !Object.keys(pages).length &&
    !Object.keys(quizzes).length &&
    !Object.keys(legacyQuizzes).length &&
    !Object.keys(revuesDiff).length
  ) {
    throw new Error('Cette sauvegarde ne contient aucune progression.');
  }
  const student = d.format === BACKUP_FORMAT ? cleanStudent(d.student) : undefined;
  return {
    ...(student ? { student } : {}),
    ...(isDateString(d.exportedAt) ? { exportedAt: d.exportedAt } : {}),
    // une sauvegarde ancienne (ou de l'édition PN 2022) suit les pages déplacées depuis
    progress: deplacerProgression({ pages, quizzes, legacyQuizzes }, DEPLACEMENTS, mergeResult),
    revuesDiff,
  };
}

export interface ImportSummary {
  pages: number;
  quizzes: number;
  /** revues de diff présentes dans le fichier */
  revuesDiff: number;
  exportedAt?: string;
}

/**
 * Lit un fichier de sauvegarde et l'applique. mode « fusionner » (par défaut) : réunit la
 * progression du fichier et celle du navigateur ; « remplacer » : la progression du fichier
 * remplace celle du navigateur. Lève une Error au message lisible si le fichier est inutilisable.
 * Le champ `student` du fichier est ignoré (l'identité mémorisée sur ce poste ne change pas).
 * Revues de diff (clé à part, src/lib/resultats-revues.ts) : en fusion, le résultat le plus récent
 * de chaque revue est gardé ; en remplacement, ceux du fichier remplacent ceux du navigateur
 * (un fichier sans le champ `revuesDiff` les efface donc, comme le reste de la progression).
 */
export function importProgress(text: string, mode: 'fusionner' | 'remplacer' = 'fusionner'): ImportSummary {
  const { progress: fromFile, exportedAt, revuesDiff } = parseBackup(text);
  const result: Progress = mode === 'remplacer' ? fromFile : mergeProgress(loadProgress(), fromFile);
  delete result.review; // la sélection « À revoir » sera refaite avec les réponses réunies
  ecrireResultats(mode === 'remplacer' ? revuesDiff : fusionnerResultats(lireResultats(), revuesDiff));
  save(result);
  return {
    pages: Object.keys(fromFile.pages).length,
    quizzes: Object.keys(fromFile.quizzes).length,
    revuesDiff: Object.keys(revuesDiff).length,
    ...(exportedAt ? { exportedAt } : {}),
  };
}

export function resetProgress() {
  try {
    localStorage.removeItem(KEY_V1);
  } catch {
    /* rien à faire */
  }
  effacerResultats(); // revues de diff : clé à part, effacée aussi (poste partagé)
  effacerPositionnement(); // test de positionnement : idem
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
