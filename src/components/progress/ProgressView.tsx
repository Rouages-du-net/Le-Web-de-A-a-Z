import { useEffect, useState } from 'react';
import {
  PROGRESS_EVENT,
  loadProgress,
  resetProgress,
  weeklyReview,
  type Progress,
  type ReviewSelection,
} from '@/lib/progress';

export interface PageInfo {
  path: string;
  title: string;
  quizzes: number;
}
/** Un quiz du livre (catalogue construit au build par ProgressDashboard.astro). */
export interface QuizInfo {
  /** identifiant de la réponse enregistrée, « chemin#rang » ou « chemin#id » */
  id: string;
  path: string;
  /** ancre du quiz dans sa page (attribut id rendu par PredictionQuiz) */
  anchor: string;
  /** titre de la page */
  title: string;
  question: string;
  /** 0 = prologue, 1 à 6 = semestre */
  semester: number;
}
export interface PartInfo {
  label: string;
  pages: PageInfo[];
}

function Bar({ value, max, label }: { value: number; max: number; label: string }) {
  const pct = max ? Math.round((value / max) * 100) : 0;
  return (
    <div className="progress-bar" role="progressbar" aria-label={label} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
    </div>
  );
}

const semesterLabel = (s: number) => (s === 0 ? 'Prologue' : `S${s}`);

const dateFr = (iso: string) =>
  new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

function ReviewSection({ quizzes, progress }: { quizzes: QuizInfo[]; progress: Progress }) {
  const [review, setReview] = useState<ReviewSelection | null>(null);
  const byId = new Map(quizzes.map((q) => [q.id, q]));

  // La sélection est figée pour la semaine (enregistrée avec la progression) ; elle est recalculée
  // le lundi suivant, ou plus tôt sur demande quand tout est fait.
  useEffect(() => {
    setReview(weeklyReview(quizzes));
  }, [quizzes, progress]);

  if (!review) return null;
  const items = review.ids.map((id) => byId.get(id)).filter((q): q is QuizInfo => !!q);
  const doneThisRound = (id: string) => {
    const q = progress.quizzes[id];
    return q && q.at >= review.at ? q : undefined;
  };
  const done = items.filter((q) => doneThisRound(q.id)).length;

  return (
    <section className="progress-review" aria-labelledby="a-revoir">
      <h2 id="a-revoir">À revoir cette semaine</h2>
      {items.length === 0 ? (
        <p>
          Rien à revoir pour l'instant : les quiz auxquels vous répondez dans les chapitres
          reviendront ici, les ratés d'abord, puis les réussis à intervalles croissants.
        </p>
      ) : (
        <>
          <p>
            Une courte sélection parmi les quiz déjà rencontrés : ceux que vous avez ratés,
            puis ceux réussis il y a longtemps, en mêlant les semestres précédents. Chaque lien
            ouvre le quiz dans sa page, sans votre ancienne réponse.{' '}
            <strong>
              {done} / {items.length} refait{done > 1 ? 's' : ''}
            </strong>
            .
          </p>
          <ol className="progress-review-list">
            {items.map((q) => {
              const r = progress.quizzes[q.id];
              const redone = doneThisRound(q.id);
              const status = redone
                ? redone.correct
                  ? '✅ refait, juste'
                  : '❌ refait, à revoir encore'
                : r && (!r.correct || r.box === 0)
                  ? `raté le ${dateFr(r.at)}`
                  : r
                    ? `réussi le ${dateFr(r.at)}`
                    : '';
              return (
                <li key={q.id} data-quiz-id={q.id} data-done={redone ? '' : undefined}>
                  <a href={`${q.path}#${q.anchor}`}>{q.question || 'Quiz'}</a>
                  <span className="progress-review-meta">
                    {semesterLabel(q.semester)} · {q.title} · <span className="progress-review-status">{status}</span>
                  </span>
                </li>
              );
            })}
          </ol>
          {done === items.length && (
            <button type="button" className="progress-review-renew" onClick={() => setReview(weeklyReview(quizzes, { renew: true }))}>
              Proposer une nouvelle sélection
            </button>
          )}
        </>
      )}
    </section>
  );
}

export default function ProgressView({ parts, quizzes: catalogue = [] }: { parts: PartInfo[]; quizzes?: QuizInfo[] }) {
  const [progress, setProgress] = useState<Progress>(() => loadProgress());

  useEffect(() => {
    const update = () => setProgress(loadProgress());
    window.addEventListener(PROGRESS_EVENT, update);
    window.addEventListener('storage', update);
    return () => {
      window.removeEventListener(PROGRESS_EVENT, update);
      window.removeEventListener('storage', update);
    };
  }, []);

  const allPages = parts.flatMap((p) => p.pages);
  const read = allPages.filter((p) => progress.pages[p.path]).length;
  // Réponses par page : les identifiants sont « chemin#rang » ou « chemin#id ».
  // Les réponses v1 pas encore rattachées (legacyQuizzes) ne sont pas comptées : elles le seront
  // quand l'étudiant rouvrira la page du quiz, qui les migre.
  const quizzesOn = (path: string) =>
    Object.entries(progress.quizzes).filter(([id]) => id.startsWith(`${path}#`)).map(([, q]) => q);
  // une page dont on a retiré des quiz peut garder des réponses orphelines : on plafonne au total
  const perPage = allPages.map((p) => quizzesOn(p.path).slice(0, p.quizzes));
  const quizzes = perPage.flat();
  const correct = quizzes.filter((q) => q.correct).length;
  const totalQuizzes = allPages.reduce((n, p) => n + p.quizzes, 0);
  const next = allPages.find((p) => !progress.pages[p.path]);

  return (
    <div className="progress-view not-content">
      <div className="progress-summary">
        <div className="progress-stat">
          <strong>{read}</strong> / {allPages.length}
          <span>chapitres terminés</span>
        </div>
        <div className="progress-stat">
          <strong>{correct}</strong> / {quizzes.length}
          <span>
            bonnes réponses · {quizzes.length} quiz tenté{quizzes.length > 1 ? 's' : ''} sur {totalQuizzes}
          </span>
        </div>
        {next && (
          <a className="progress-next" href={next.path}>
            Continuer : <strong>{next.title}</strong> →
          </a>
        )}
      </div>

      <ReviewSection quizzes={catalogue} progress={progress} />

      <h2 className="progress-parts-title">Chapitres</h2>
      {parts.map((part) => {
        const partRead = part.pages.filter((p) => progress.pages[p.path]).length;
        return (
          <details key={part.label} className="progress-part" open={partRead > 0 && partRead < part.pages.length}>
            <summary>
              <span>{part.label}</span>
              <span className="progress-count">
                {partRead}/{part.pages.length}
              </span>
              <Bar value={partRead} max={part.pages.length} label={`Progression : ${part.label}`} />
            </summary>
            <ul>
              {part.pages.map((page) => {
                const qs = quizzesOn(page.path).slice(0, page.quizzes);
                return (
                  <li key={page.path} data-read={progress.pages[page.path] ? '' : undefined}>
                    <span aria-hidden="true">{progress.pages[page.path] ? '✅' : '⬜'}</span>
                    <a href={page.path}>{page.title}</a>
                    {page.quizzes > 0 && (
                      <span className="progress-quiz">
                        quiz {qs.filter((q) => q.correct).length}/{page.quizzes}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </details>
        );
      })}

      <p className="progress-note">
        Votre progression est enregistrée uniquement dans ce navigateur : elle n'est
        envoyée nulle part et ne suit pas d'un appareil à l'autre.
      </p>
      <button
        type="button"
        className="progress-reset"
        onClick={() => {
          if (confirm('Effacer toute votre progression (chapitres et quiz) ?')) resetProgress();
        }}
      >
        Réinitialiser ma progression
      </button>
    </div>
  );
}
