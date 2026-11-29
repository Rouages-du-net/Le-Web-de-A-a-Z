import { useEffect, useState } from 'react';
import { forgetQuiz, loadProgress, quizId, recordQuiz } from '@/lib/progress';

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
}

export default function PredictionQuiz({
  code,
  question,
  options,
  explanation,
}: PredictionQuizProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [id, setId] = useState<string | null>(null);

  // Retrouver une réponse déjà donnée lors d'une visite précédente
  useEffect(() => {
    const quiz = quizId(window.location.pathname, question);
    setId(quiz);
    const previous = loadProgress().quizzes[quiz];
    if (previous && previous.choice < options.length) {
      setSelected(previous.choice);
      setRevealed(true);
    }
  }, [question, options.length]);

  const handleSelect = (index: number) => {
    if (revealed) return;
    setSelected(index);
    setRevealed(true);
    if (id) recordQuiz(id, { correct: options[index].correct, choice: index });
  };

  const retry = () => {
    if (id) forgetQuiz(id);
    setSelected(null);
    setRevealed(false);
  };

  return (
    <div className="prediction-quiz">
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
        </div>
      )}
    </div>
  );
}
