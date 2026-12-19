import { useEffect, useRef, useState } from 'react';
import { legacyQuizId, migrateQuiz, quizAnchor, quizId, recordQuiz } from '@/lib/progress';
import { sansBase, withBase } from '@/lib/base';

interface Option {
  text: string;
  correct: boolean;
}

interface PredictionQuizProps {
  code: string;
  question: string;
  options: Option[];
  explanation: string;
  /** non utilisé pour l'instant (coloration syntaxique à venir) */
  language?: string;
  /**
   * Identifiant explicite (unique dans la page, non numérique, ex. "union-statut").
   * Prioritaire sur le rang : fige l'identité du quiz même si on en insère d'autres avant.
   */
  id?: string;
  /** Rang du quiz dans la page (0, 1, 2…), injecté au build par src/lib/quiz-index.mjs. */
  quizIndex?: number;
}

/** Vrai si un quiz placé plus haut dans la page pose exactement la même question. */
function hasEarlierTwin(root: HTMLElement | null) {
  if (!root) return false;
  const text = root.querySelector('.prediction-quiz-question')?.textContent;
  for (const other of document.querySelectorAll<HTMLElement>('.prediction-quiz')) {
    if (other === root) return false;
    if (other.querySelector('.prediction-quiz-question')?.textContent === text) return true;
  }
  return false;
}

export default function PredictionQuiz({
  code,
  question,
  options,
  explanation,
  id: explicitId,
  quizIndex,
}: PredictionQuizProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [id, setId] = useState<string | null>(null);
  // arrivé par l'ancre du quiz (lien « À revoir » de Ma progression) : on rejoue sans montrer l'ancienne réponse
  const [reviewing, setReviewing] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  // ancre stable, dérivée de l'identifiant (« quiz-<id> » ou « quiz-<rang> »), rendue dès le HTML statique
  const anchor = quizAnchor({ id: explicitId, index: quizIndex });

  // Retrouver une réponse déjà donnée lors d'une visite précédente
  useEffect(() => {
    // chemin sans le sous-chemin de l'édition : mêmes identifiants dans les deux éditions
    const path = sansBase(window.location.pathname);
    if (explicitId && /^\d+$/.test(explicitId)) {
      console.warn(`PredictionQuiz : id "${explicitId}" numérique, risque de collision avec un rang.`);
    }
    const legacy = legacyQuizId(path, question);
    // sans id ni rang (rendu hors MDX), on retombe sur l'ancien identifiant
    const quiz = quizId(path, { id: explicitId, index: quizIndex }) ?? legacy;
    setId(quiz);
    const rankId = explicitId ? quizId(path, { index: quizIndex }) : null;
    // Migration v1 : réponse enregistrée sous l'empreinte de la question. Si plusieurs quiz de la
    // page ont la même question, elles partageaient une seule entrée : elle revient au premier.
    const previous = migrateQuiz(quiz, {
      fromIds: rankId ? [rankId] : [],
      legacyId: quiz !== legacy && !hasEarlierTwin(rootRef.current) ? legacy : undefined,
    });
    const replay = !!anchor && decodeURIComponent(window.location.hash) === `#${anchor}`;
    setReviewing(replay);
    if (previous && previous.choice < options.length && !replay) {
      setSelected(previous.choice);
      setRevealed(true);
    }
  }, [question, options.length, explicitId, quizIndex, anchor]);

  const handleSelect = (index: number) => {
    if (revealed) return;
    setSelected(index);
    setRevealed(true);
    if (id) recordQuiz(id, { correct: options[index].correct, choice: index });
  };

  // L'historique est conservé : la prochaine réponse est enregistrée comme une nouvelle tentative.
  const retry = () => {
    setSelected(null);
    setRevealed(false);
  };

  return (
    <div className="prediction-quiz" ref={rootRef} id={anchor} style={{ scrollMarginTop: '5rem' }}>
      {reviewing && !revealed && (
        <p className="prediction-quiz-review" style={{ margin: '0 0 0.5rem', fontSize: '0.9em' }}>
          🔁 Révision : répondez sans regarder votre réponse précédente.
        </p>
      )}
      <pre className="prediction-quiz-code" tabIndex={0}>
        <code>{code.trim()}</code>
      </pre>

      <div className="prediction-quiz-question">
        🤔 {question}
      </div>

      <div className="prediction-quiz-options">
        {options.map((opt, i) => {
          let className = 'prediction-quiz-option';
          if (revealed) {
            if (opt.correct) className += ' correct';
            else if (i === selected) className += ' incorrect';
          }

          return (
            <button
              key={i}
              className={className}
              onClick={() => handleSelect(i)}
              disabled={revealed}
              data-umami-event="quiz-answer"
              data-umami-event-result={opt.correct ? 'correct' : 'incorrect'}
              data-umami-event-question={question.slice(0, 80)}
              style={{
                textAlign: 'left',
                background: 'transparent',
                fontFamily: 'inherit',
              }}
            >
              <span style={{ marginRight: '0.5rem', fontWeight: 600 }}>
                {String.fromCharCode(65 + i)}.
              </span>
              <code style={{ fontSize: '0.9em' }}>{opt.text}</code>
              {revealed && opt.correct && ' ✅'}
              {revealed && i === selected && !opt.correct && ' ❌'}
            </button>
          );
        })}
      </div>

      {revealed && (
        <div className="prediction-quiz-explanation">
          <strong>
            {selected !== null && options[selected].correct
              ? '🎉 Bonne réponse !'
              : '💡 Explication :'}
          </strong>
          <p style={{ margin: '0.5rem 0 0' }}>{explanation}</p>
          <button type="button" className="prediction-quiz-retry" onClick={retry}>
            ↺ Réessayer
          </button>
          {reviewing && (
            <a href={withBase('/progression/#a-revoir')} style={{ marginLeft: '1rem' }}>
              Retour à « À revoir »
            </a>
          )}
        </div>
      )}
    </div>
  );
}
