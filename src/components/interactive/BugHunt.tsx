import { useState } from 'react';

interface Bug {
  /** Line number (1-indexed) where the bug is */
  line: number;
  /** Short description of the bug */
  description: string;
  /** Hint shown if student is stuck */
  hint?: string;
}

interface BugHuntProps {
  /** The code containing bugs */
  code: string;
  /** Language for syntax display */
  language?: string;
  /** List of bugs to find */
  bugs: Bug[];
  /** Title of the activity */
  title?: string;
}

export default function BugHunt({
  code,
  language = 'html',
  bugs,
  title = 'Chasse aux bugs',
}: BugHuntProps) {
  const [selectedLines, setSelectedLines] = useState<Set<number>>(new Set());
  const [revealed, setRevealed] = useState(false);
  const [showHints, setShowHints] = useState(false);

  const lines = code.trim().split('\n');
  const bugLines = new Set(bugs.map((b) => b.line));
  // bugs trouvés (plusieurs bugs peuvent partager une même ligne)
  const found = bugs.filter((b) => selectedLines.has(b.line));
  const wrongPicks = [...selectedLines].filter((l) => !bugLines.has(l));

  const toggleLine = (lineNum: number) => {
    if (revealed) return;
    const next = new Set(selectedLines);
    if (next.has(lineNum)) {
      next.delete(lineNum);
    } else {
      next.add(lineNum);
    }
    setSelectedLines(next);
  };

  const handleReveal = () => setRevealed(true);

  const allFound = found.length === bugs.length && wrongPicks.length === 0;

  return (
    <div
      style={{
        margin: '1.5rem 0',
        border: '1px solid #e5e7eb',
        borderRadius: '8px',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '0.6rem 1rem',
          background: '#dc2626',
          color: 'white',
          fontWeight: 600,
          fontSize: '0.85rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
        }}
      >
        <span>🐛</span>
        <span>{title}</span>
        <span
          style={{
            marginLeft: 'auto',
            fontSize: '0.75rem',
          }}
        >
          {bugs.length} bug{bugs.length > 1 ? 's' : ''} à trouver
        </span>
      </div>

      {/* Instructions */}
      <div
        style={{
          padding: '0.75rem 1rem',
          fontSize: '0.85rem',
          background: '#fef2f2', color: '#1f2937',
          borderBottom: '1px solid #e5e7eb',
        }}
      >
        Cliquez sur les lignes qui contiennent un bug. Trouvez les{' '}
        <strong>{bugs.length}</strong> erreurs cachées dans ce code.
      </div>

      {/* Code with clickable lines */}
      <div
        className={`language-${language}`}
        style={{
          background: '#1e1e2e',
          padding: '0.5rem 0',
          fontFamily: "'Fira Code', 'Cascadia Code', monospace",
          fontSize: '0.82rem',
          overflowX: 'auto',
        }}
      >
        {lines.map((line, i) => {
          const lineNum = i + 1;
          const isSelected = selectedLines.has(lineNum);
          const isBugLine = bugLines.has(lineNum);

          let bgColor = 'transparent';
          if (revealed && isBugLine) {
            bgColor = isSelected
              ? 'rgba(34, 197, 94, 0.2)' // found it — green
              : 'rgba(239, 68, 68, 0.25)'; // missed — red
          } else if (revealed && isSelected && !isBugLine) {
            bgColor = 'rgba(251, 191, 36, 0.15)'; // wrong pick — amber
          } else if (isSelected) {
            bgColor = 'rgba(59, 130, 246, 0.2)'; // selected — blue
          }

          return (
            <button
              type="button"
              key={i}
              className="bughunt-line"
              aria-pressed={isSelected}
              disabled={revealed}
              onClick={() => toggleLine(lineNum)}
              style={{
                display: 'flex',
                width: '100%',
                margin: 0,
                border: 0,
                font: 'inherit',
                textAlign: 'left',
                padding: '0.15rem 1rem 0.15rem 0',
                cursor: revealed ? 'default' : 'pointer',
                background: bgColor,
                transition: 'background 0.15s',
              }}
              onMouseEnter={(e) => {
                if (!revealed && !isSelected)
                  (e.currentTarget as HTMLElement).style.background =
                    'rgba(255,255,255,0.05)';
              }}
              onMouseLeave={(e) => {
                if (!revealed && !isSelected)
                  (e.currentTarget as HTMLElement).style.background =
                    'transparent';
              }}
            >
              <span
                style={{
                  display: 'inline-block',
                  width: '3rem',
                  textAlign: 'right',
                  paddingRight: '1rem',
                  color: '#9aa2b1',
                  userSelect: 'none',
                  flexShrink: 0,
                }}
              >
                {lineNum}
              </span>
              <span
                style={{
                  color: '#cdd6f4',
                  whiteSpace: 'pre',
                }}
              >
                {line}
              </span>
              {revealed && isBugLine && (
                <span style={{ marginLeft: 'auto', paddingLeft: '1rem' }}>
                  {isSelected ? '✅' : '❌'}
                </span>
              )}
              {revealed && isSelected && !isBugLine && (
                <span
                  style={{
                    marginLeft: 'auto',
                    paddingLeft: '1rem',
                    color: '#fbbf24',
                  }}
                >
                  ⚠️ pas un bug
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Status bar */}
      <div
        style={{
          padding: '0.75rem 1rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          borderTop: '1px solid #e5e7eb',
          flexWrap: 'wrap',
        }}
      >
        <span style={{ fontSize: '0.85rem' }}>
          {revealed
            ? `${found.length}/${bugs.length} bugs trouvés`
            : `${selectedLines.size} ligne${selectedLines.size > 1 ? 's' : ''} sélectionnée${selectedLines.size > 1 ? 's' : ''}`}
        </span>

        {!revealed && (
          <>
            <button
              onClick={() => setShowHints(!showHints)}
              style={{
                marginLeft: 'auto',
                background: 'transparent',
                border: '1px solid #d1d5db',
                padding: '0.3rem 0.75rem',
                borderRadius: '5px',
                fontSize: '0.8rem',
                cursor: 'pointer',
              }}
            >
              {showHints ? 'Cacher les indices' : '💡 Indices'}
            </button>
            <button
              onClick={handleReveal}
              style={{
                background: '#dc2626',
                color: 'white',
                border: 'none',
                padding: '0.3rem 0.75rem',
                borderRadius: '5px',
                fontSize: '0.8rem',
                cursor: 'pointer',
                fontWeight: 600,
              }}
            >
              Vérifier
            </button>
          </>
        )}
      </div>

      {/* Hints */}
      {showHints && !revealed && (
        <div
          style={{
            padding: '0.75rem 1rem',
            borderTop: '1px solid #e5e7eb',
            background: '#fffbeb', color: '#1f2937',
            fontSize: '0.85rem',
          }}
        >
          <strong>Indices :</strong>
          <ul style={{ margin: '0.5rem 0 0', paddingLeft: '1.25rem' }}>
            {bugs.map((bug, i) => (
              <li key={i} style={{ marginBottom: '0.25rem' }}>
                {bug.hint || `Bug ${i + 1} : regardez attentivement...`}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Explanations after reveal */}
      {revealed && (
        <div
          style={{
            padding: '1rem',
            borderTop: '1px solid #e5e7eb',
            background: allFound ? '#f0fdf4' : '#fef2f2',
            color: '#1f2937',
          }}
        >
          <p
            style={{
              fontWeight: 600,
              margin: '0 0 0.75rem',
              fontSize: '0.95rem',
            }}
          >
            {allFound
              ? '🎉 Bravo, tous les bugs trouvés sans faux positif !'
              : found.length === bugs.length
                ? `👍 Tous les bugs trouvés, mais ${wrongPicks.length} faux positif${wrongPicks.length > 1 ? 's' : ''}.`
                : `${found.length}/${bugs.length} trouvé${found.length > 1 ? 's' : ''}. Voici les explications :`}
          </p>
          {bugs.map((bug, i) => (
            <div
              key={i}
              style={{
                padding: '0.5rem 0',
                borderBottom:
                  i < bugs.length - 1 ? '1px solid #e5e7eb' : 'none',
                fontSize: '0.9rem',
              }}
            >
              <strong>
                Ligne {bug.line}{' '}
                {selectedLines.has(bug.line) ? '✅' : '❌ manqué'}
              </strong>{' '}
              — {bug.description}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
