import { useEffect, useState } from 'react';
import {
  PROGRESS_EVENT,
  loadProgress,
  resetProgress,
  type Progress,
} from '@/lib/progress';

export interface PageInfo {
  path: string;
  title: string;
  quizzes: number;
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

export default function ProgressView({ parts }: { parts: PartInfo[] }) {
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
