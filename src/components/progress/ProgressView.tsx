import { useEffect, useRef, useState } from 'react';
import { withBase } from '@/lib/base';
import {
  BACKUP_MAX_BYTES,
  PROGRESS_EVENT,
  backupFileName,
  exportProgress,
  STUDENT_MAX_LENGTH,
  importProgress,
  SEMESTRE_FACULTATIF,
  semesterLabel,
  loadIdentity,
  loadProgress,
  saveIdentity,
  resetProgress,
  weeklyReview,
  type Progress,
  type ReviewSelection,
} from '@/lib/progress';
import { splitPages, studentStats } from '@/lib/class-stats';
import { lireResultats, resumerRevues, REVUES_EVENT, type ResultatRevue } from '@/lib/resultats-revues';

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
  /** 0 = prologue, 1 à 6 = semestre, 7 = partie facultative */
  semester: number;
}
/** Une revue de diff du livre (AICodeReview format="diff", catalogue construit au build). */
export interface RevueInfo {
  /** identifiant du résultat enregistré, « chemin#id » */
  key: string;
  path: string;
  /** ancre de la revue dans sa page (attribut id rendu par AICodeReview) */
  anchor: string;
  /** titre de la page */
  pageTitle: string;
  /** titre de la revue */
  title: string;
  /** 0 = prologue, 1 à 6 = semestre, 7 = partie facultative */
  semester: number;
  /** intitulé de chaque écart, dans l'ordre de `criteria` ; null pour une remarque facultative */
  ecarts: (string | null)[];
}
export interface PartInfo {
  label: string;
  /** partie facultative : montrée à part, hors des totaux */
  optional?: boolean;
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
                  <a href={withBase(`${q.path}#${q.anchor}`)}>{q.question || 'Quiz'}</a>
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


/** Sauvegarder la progression dans un fichier et la restaurer sur un autre poste. */
function BackupSection() {
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [remplacer, setRemplacer] = useState(false);
  // identité facultative, mémorisée à part (web-a-z:identite) et écrite dans le fichier
  const [identite, setIdentite] = useState('');
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => setIdentite(loadIdentity()), []);

  const sauvegarder = () => {
    const blob = new Blob([exportProgress()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = backupFileName();
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage({ ok: true, text: `Fichier « ${a.download} » créé. Rangez-le dans votre espace personnel ou sur une clé USB.` });
  };

  const restaurer = async (file: File | undefined) => {
    if (!file) return;
    try {
      if (file.size > BACKUP_MAX_BYTES) throw new Error('Ce fichier est trop volumineux pour être une sauvegarde de progression.');
      const bilan = importProgress(await file.text(), remplacer ? 'remplacer' : 'fusionner');
      const date = bilan.exportedAt ? ` du ${new Date(bilan.exportedAt).toLocaleString('fr-FR')}` : '';
      const revues = bilan.revuesDiff ? `, ${bilan.revuesDiff} revue${bilan.revuesDiff > 1 ? 's' : ''} de diff` : '';
      setMessage({
        ok: true,
        text: `Sauvegarde${date} restaurée (${remplacer ? 'remplacement' : 'fusion'}) : ${bilan.pages} chapitre${bilan.pages > 1 ? 's' : ''} lu${bilan.pages > 1 ? 's' : ''}, ${bilan.quizzes} quiz${revues}.`,
      });
    } catch (e) {
      setMessage({ ok: false, text: e instanceof Error ? e.message : 'Restauration impossible.' });
    } finally {
      if (input.current) input.current.value = '';
    }
  };

  return (
    <section className="progress-backup" aria-labelledby="progress-backup-title">
      <h2 id="progress-backup-title">Changer de poste : sauvegarder et restaurer</h2>
      <p>
        Votre progression est enregistrée dans ce navigateur, sur ce poste. Avant de partir,
        sauvegardez-la dans un fichier (espace personnel sur le réseau, clé USB) ; sur le poste
        suivant, restaurez ce fichier pour reprendre là où vous en étiez.
      </p>
      <div className="progress-backup-identity">
        <label htmlFor="progress-identite">Nom, numéro ou e-mail étudiant (facultatif)</label>
        <input
          id="progress-identite"
          type="text"
          autoComplete="off"
          spellCheck={false}
          maxLength={STUDENT_MAX_LENGTH}
          value={identite}
          aria-describedby="progress-identite-aide"
          onChange={(e) => {
            setIdentite(e.currentTarget.value);
            saveIdentity(e.currentTarget.value);
          }}
        />
        <p id="progress-identite-aide">
          Écrit dans le fichier de sauvegarde : utile si votre enseignant ramasse les fichiers ; laissez vide sinon.
          Un numéro étudiant suffit en général.
        </p>
      </div>
      <div className="progress-backup-actions">
        <button type="button" onClick={sauvegarder}>
          💾 Sauvegarder ma progression
        </button>
        <label className="progress-backup-file">
          📂 Restaurer depuis un fichier
          <input
            ref={input}
            type="file"
            accept="application/json,.json"
            onChange={(e) => restaurer(e.currentTarget.files?.[0])}
          />
        </label>
      </div>
      <label className="progress-backup-mode">
        <input type="checkbox" checked={remplacer} onChange={(e) => setRemplacer(e.currentTarget.checked)} />
        Remplacer la progression de ce navigateur au lieu de la fusionner
      </label>
      <p role="status" className="progress-backup-status" data-ok={message ? String(message.ok) : undefined}>
        {message?.text}
      </p>
      <p className="progress-backup-hint">
        Par défaut, la restauration fusionne : ce qui est déjà enregistré ici n'est pas perdu. Le fichier ne
        contient que votre progression dans le livre (chapitres, quiz, résultats des revues de diff, et l'identité ci-dessus si vous l'avez remplie). Sur un poste partagé, pensez à réinitialiser en partant.
      </p>
    </section>
  );
}

/** Une partie : ses chapitres, lus ou non, avec les quiz réussis. */
function PartSection({ part, progress }: { part: PartInfo; progress: Progress }) {
  const partRead = part.pages.filter((p) => progress.pages[p.path]).length;
  return (
    <details className="progress-part" open={partRead > 0 && partRead < part.pages.length}>
      <summary>
        <span>{part.label}</span>
        <span className="progress-count">
          {partRead}/{part.pages.length}
        </span>
        <Bar value={partRead} max={part.pages.length} label={`Progression : ${part.label}`} />
      </summary>
      <ul>
        {part.pages.map((page) => (
          <li key={page.path} data-read={progress.pages[page.path] ? '' : undefined}>
            <span aria-hidden="true">{progress.pages[page.path] ? '✅' : '⬜'}</span>
            <a href={withBase(page.path)}>{page.title}</a>
            {page.quizzes > 0 && (
              <span className="progress-quiz">
                quiz {studentStats(progress, [page]).correct}/{page.quizzes}
              </span>
            )}
          </li>
        ))}
      </ul>
    </details>
  );
}

export default function ProgressView({
  parts,
  quizzes: catalogue = [],
  revues: catalogueRevues = [],
}: {
  parts: PartInfo[];
  quizzes?: QuizInfo[];
  revues?: RevueInfo[];
}) {
  const [progress, setProgress] = useState<Progress>(() => loadProgress());
  const [resultatsRevues, setResultatsRevues] = useState<Record<string, ResultatRevue>>(() => lireResultats());

  useEffect(() => {
    const update = () => {
      setProgress(loadProgress());
      setResultatsRevues(lireResultats());
    };
    for (const ev of [PROGRESS_EVENT, REVUES_EVENT, 'storage']) window.addEventListener(ev, update);
    return () => {
      for (const ev of [PROGRESS_EVENT, REVUES_EVENT, 'storage']) window.removeEventListener(ev, update);
    };
  }, []);

  // Réponses par page : les identifiants sont « chemin#rang » ou « chemin#id ».
  // Les réponses v1 pas encore rattachées (legacyQuizzes) ne sont pas comptées : elles le seront
  // quand l'étudiant rouvrira la page du quiz, qui les migre.
  // Totaux : parties du programme seulement ; les chapitres facultatifs sont comptés à part.
  const { core, optional } = splitPages(parts);
  const stats = studentStats(progress, core);
  const optionalStats = studentStats(progress, optional);
  const totalQuizzes = core.reduce((n, p) => n + p.quizzes, 0);
  const next = core.find((p) => !progress.pages[p.path]);
  // revues de diff encore présentes dans le livre, hors partie facultative
  const revuesProgramme = catalogueRevues.filter((r) => r.semester < SEMESTRE_FACULTATIF);
  const revues = resumerRevues(resultatsRevues, new Set(revuesProgramme.map((r) => r.key)));
  const tauxEcarts = revues.total ? Math.round((revues.trouves / revues.total) * 100) : null;

  return (
    <div className="progress-view not-content">
      <div className="progress-summary">
        <div className="progress-stat">
          <strong>{stats.read}</strong> / {core.length}
          <span>chapitres terminés</span>
        </div>
        <div className="progress-stat">
          <strong>{stats.correct}</strong> / {stats.attempted}
          <span>
            bonnes réponses · {stats.attempted} quiz tenté{stats.attempted > 1 ? 's' : ''} sur {totalQuizzes}
          </span>
        </div>
        {revuesProgramme.length > 0 && (
          <div className="progress-stat" data-stat="revues-diff">
            <strong>{revues.faites}</strong> / {revuesProgramme.length}
            <span>
              revues de diff faites
              {revues.faites > 0 &&
                ` · ${revues.trouves} écart${revues.trouves > 1 ? 's' : ''} trouvé${revues.trouves > 1 ? 's' : ''} sur ${revues.total}` +
                  (tauxEcarts !== null ? ` (${tauxEcarts} %)` : '') +
                  ` · ${revues.decisionsJustes} décision${revues.decisionsJustes > 1 ? 's' : ''} défendable${revues.decisionsJustes > 1 ? 's' : ''}`}
            </span>
          </div>
        )}
        {next && (
          <a className="progress-next" href={withBase(next.path)}>
            Continuer : <strong>{next.title}</strong> →
          </a>
        )}
      </div>

      <ReviewSection quizzes={catalogue} progress={progress} />

      <h2 className="progress-parts-title">Chapitres</h2>
      {parts.filter((p) => !p.optional).map((part) => (
        <PartSection key={part.label} part={part} progress={progress} />
      ))}

      {optional.length > 0 && (
        <section data-section="facultatif" aria-labelledby="progress-facultatif">
          <h2 id="progress-facultatif">Chapitres facultatifs</h2>
          <p className="progress-note">
            À lire quand vous en avez envie ou besoin. Ils n'entrent pas dans les totaux du haut de la page.
            {optionalStats.read > 0 && ` Vous en avez lu ${optionalStats.read}.`}
          </p>
          {parts.filter((p) => p.optional).map((part) => (
            <PartSection key={part.label} part={part} progress={progress} />
          ))}
        </section>
      )}

      <BackupSection />

      <p className="progress-note">
        Votre progression est enregistrée uniquement dans ce navigateur : elle n'est envoyée nulle
        part. Pour la retrouver sur un autre poste, utilisez la sauvegarde ci-dessus.
      </p>
      <button
        type="button"
        className="progress-reset"
        onClick={() => {
          if (confirm('Effacer toute votre progression (chapitres, quiz, revues de diff et test de positionnement) ?')) resetProgress();
        }}
      >
        Réinitialiser ma progression
      </button>
    </div>
  );
}
