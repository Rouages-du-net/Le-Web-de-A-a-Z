// Calculs du « Tableau de classe » (page Espace enseignant), en fonctions pures.
// Tout se passe dans le navigateur de l'enseignant : aucune donnée n'est envoyée ni stockée.
//
// Règles de comptage identiques à « Ma progression » (ProgressView.tsx) :
// - seules les pages des parties du programme (catalogue construit au build) comptent ; celles des
//   parties facultatives (7. Au-delà du programme) sont comptées à part (splitPages) ;
// - les réponses d'une page sont celles dont l'identifiant commence par « chemin# », plafonnées
//   au nombre de quiz de la page (une page dont on a retiré des quiz peut garder des réponses orphelines) ;
// - une réponse est juste si sa dernière tentative l'est ; « à revoir » = boîte de Leitner 0.
//
// Revues de diff : chaque étudiant a le dernier résultat de chaque revue (src/lib/resultats-revues.ts) ;
// seules comptent les revues encore présentes dans le livre (catalogue construit au build).
import { mergeProgress, type Progress, type QuizResult } from './progress';
import { fusionnerResultats, resumerRevues, type ResultatRevue, type ResumeRevues } from './resultats-revues';

export interface CataloguePage {
  path: string;
  title: string;
  quizzes: number;
}

/**
 * Pages qui entrent dans les totaux et les pourcentages : celles des parties du programme. Les
 * parties facultatives (`optional`) sont comptées à part : ne pas les lire ne fait baisser
 * l'avancement de personne, et les lire ne le gonfle pas.
 */
export const splitPages = <P extends CataloguePage>(parts: { optional?: boolean; pages: P[] }[]) => ({
  core: parts.filter((p) => !p.optional).flatMap((p) => p.pages),
  optional: parts.filter((p) => p.optional).flatMap((p) => p.pages),
});

/** Réponses comptées pour une page (même règle que « Ma progression »). */
export function pageAnswers(progress: Progress, page: CataloguePage): [string, QuizResult][] {
  return Object.entries(progress.quizzes)
    .filter(([id]) => id.startsWith(`${page.path}#`))
    .slice(0, page.quizzes);
}

export interface StudentStats {
  read: number;
  attempted: number;
  correct: number;
  /** quiz en boîte 0 (ratés à la dernière tentative) */
  toReview: number;
  /** date ISO de la dernière activité enregistrée (page cochée ou tentative de quiz) */
  last?: string;
}

export function studentStats(progress: Progress, pages: CataloguePage[]): StudentStats {
  let read = 0;
  let attempted = 0;
  let correct = 0;
  let toReview = 0;
  for (const page of pages) {
    if (progress.pages[page.path]) read++;
    for (const [, q] of pageAnswers(progress, page)) {
      attempted++;
      if (q.correct) correct++;
      if ((q.box ?? (q.correct ? 1 : 0)) === 0) toReview++;
    }
  }
  return { read, attempted, correct, toReview, last: lastActivity(progress) };
}

/** Revues de diff d'un étudiant, limitées à celles du livre (`cles`). */
export const studentReviews = (revuesDiff: Record<string, ResultatRevue>, cles: Set<string>): ResumeRevues =>
  resumerRevues(revuesDiff, cles);

export interface ReviewClassStats {
  /** étudiants qui ont fait la revue */
  faitePar: number;
  trouves: number;
  total: number;
  fausses: number;
  decisionsJustes: number;
  tentatives: number;
  /** étudiants dont le résultat dit quels écarts ont été manqués (champ `manques`) */
  detailPar: number;
  /** index de l'écart → nombre d'étudiants qui l'ont manqué (parmi `detailPar`) */
  manques: Map<number, number>;
}

/** Agrège une revue sur la classe. */
export function reviewClassStats(key: string, groups: { revuesDiff: Record<string, ResultatRevue> }[]): ReviewClassStats {
  const stats: ReviewClassStats = { faitePar: 0, trouves: 0, total: 0, fausses: 0, decisionsJustes: 0, tentatives: 0, detailPar: 0, manques: new Map() };
  for (const g of groups) {
    const r = g.revuesDiff[key];
    if (!r) continue;
    stats.faitePar++;
    stats.trouves += r.trouves;
    stats.total += r.total;
    stats.fausses += r.fausses;
    stats.tentatives += r.tentatives;
    if (r.decisionJuste) stats.decisionsJustes++;
    if (r.manques) {
      stats.detailPar++;
      for (const i of r.manques) stats.manques.set(i, (stats.manques.get(i) ?? 0) + 1);
    }
  }
  return stats;
}

/** Date la plus récente parmi les pages cochées et les tentatives de quiz. */
export function lastActivity(progress: Progress): string | undefined {
  let best: string | undefined;
  let bestT = -Infinity;
  const see = (iso: string | undefined) => {
    const t = iso ? Date.parse(iso) : NaN;
    if (!Number.isNaN(t) && t > bestT) {
      bestT = t;
      best = iso;
    }
  };
  Object.values(progress.pages).forEach(see);
  for (const q of Object.values(progress.quizzes)) {
    see(q.at);
    q.history?.forEach((h) => see(h.at));
  }
  return best;
}

export const median = (values: number[]) => {
  if (!values.length) return 0;
  const s = [...values].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

// ── Identité d'un fichier ramassé ─────────────────────────────────────────────────

export interface FileIdentity {
  /** « Nom Prénom » ou « Participant_123456 » tiré du dossier Moodle */
  moodleName?: string;
  /** identifiant numérique du dossier Moodle */
  moodleId?: string;
  /** nom du fichier sans extension */
  fileLabel: string;
}

// « Nom Prénom_123456_assignsubmission_file_ » (dossier), ou le même préfixe collé au nom de
// fichier quand le téléchargement n'est pas rangé en dossiers.
const MOODLE = /^(.+?)_(\d+)_assignsubmission_[a-z0-9]+_?/i;

export function identityFromPath(path: string): FileIdentity {
  const segments = path.split(/[\\/]/).filter(Boolean);
  const base = segments[segments.length - 1] ?? path;
  const fileLabel = base.replace(/\.json$/i, '') || base;
  for (const seg of segments) {
    const m = MOODLE.exec(seg);
    if (m) {
      const name = m[1].trim();
      return {
        moodleName: /^participant$/i.test(name) ? `${name}_${m[2]}` : name,
        moodleId: m[2],
        fileLabel,
      };
    }
  }
  return { fileLabel };
}

// ── Regroupement par étudiant ───────────────────────────────────────────────────────

export interface LoadedFile {
  /** chemin affiché (nom du fichier, ou « archive.zip › dossier/fichier.json ») */
  source: string;
  /** chemin du fichier dans l'archive ou nom du fichier (sert à l'identité Moodle) */
  path: string;
  student?: string;
  exportedAt?: string;
  progress: Progress;
  /** résultats des revues de diff (absent ou vide pour un fichier antérieur) */
  revuesDiff?: Record<string, ResultatRevue>;
}

export interface StudentGroup {
  key: string;
  label: string;
  moodleId?: string;
  sources: string[];
  progress: Progress;
  revuesDiff: Record<string, ResultatRevue>;
}

const normName = (s: string) => s.normalize('NFC').toLocaleLowerCase('fr').replace(/\s+/g, ' ').trim();

/**
 * Regroupe les fichiers par étudiant. Identité : champ `student` du fichier, sinon le dossier
 * Moodle, sinon le nom du fichier. Deux fichiers sont du même étudiant s'ils partagent
 * l'identifiant Moodle ou le même champ `student` (casse et espaces ignorés) ; leurs progressions
 * sont alors fusionnées comme à la restauration (mergeProgress).
 */
export function groupByStudent(files: LoadedFile[]): StudentGroup[] {
  const groups: (StudentGroup & { keys: Set<string>; named: boolean })[] = [];
  for (const f of files) {
    const id = identityFromPath(f.path);
    const keys: string[] = [];
    if (id.moodleId) keys.push(`m:${id.moodleId}`);
    if (f.student) keys.push(`s:${normName(f.student)}`);
    if (!keys.length) keys.push(`f:${f.source}`);
    const found = groups.find((g) => keys.some((k) => g.keys.has(k)));
    if (found) {
      found.progress = mergeProgress(found.progress, f.progress);
      found.revuesDiff = fusionnerResultats(found.revuesDiff, f.revuesDiff ?? {});
      found.sources.push(f.source);
      keys.forEach((k) => found.keys.add(k));
      if (!found.moodleId && id.moodleId) found.moodleId = id.moodleId;
      // une identité saisie par l'étudiant l'emporte sur le nom de dossier ou de fichier
      if (f.student && !found.named) {
        found.label = f.student;
        found.named = true;
      }
    } else {
      groups.push({
        key: keys[0],
        keys: new Set(keys),
        named: !!f.student,
        label: f.student ?? id.moodleName ?? id.fileLabel,
        moodleId: id.moodleId,
        sources: [f.source],
        progress: f.progress,
        revuesDiff: f.revuesDiff ?? {},
      });
    }
  }
  return groups.map(({ keys: _k, named: _n, ...g }) => g);
}

/** Empreinte FNV-1a (32 bits) : ordre des pseudonymes stable et sans rapport avec l'ordre alphabétique. */
export function hash32(s: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Numéro de pseudonyme (1, 2…) de chaque groupe, stable pour un même ensemble d'étudiants. */
export function pseudonyms(groups: { key: string }[]): Map<string, number> {
  const order = [...groups].sort((a, b) => hash32(a.key) - hash32(b.key) || a.key.localeCompare(b.key));
  return new Map(order.map((g, i) => [g.key, i + 1]));
}

// ── CSV pour Excel en français ──────────────────────────────────────────────────────

/** Cellule CSV : guillemets si besoin ; une valeur qui commence par = + - @ est neutralisée (injection de formule). */
export function csvCell(v: string | number | undefined | null): string {
  if (v === undefined || v === null) return '';
  let s = typeof v === 'number' ? String(v).replace('.', ',') : v;
  if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[;"\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Fichier CSV : BOM UTF-8, séparateur point-virgule, fins de ligne CRLF. */
export const toCsv = (rows: (string | number | undefined | null)[][]) =>
  '﻿' + rows.map((r) => r.map(csvCell).join(';')).join('\r\n') + '\r\n';

/** Pourcentage arrondi à une décimale, ou null si le dénominateur est nul. */
export const percent = (n: number, d: number) => (d ? Math.round((n / d) * 1000) / 10 : null);
