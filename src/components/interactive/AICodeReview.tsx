import { useState } from 'react';

interface ReviewCriterion {
  /** Category: accessibility, performance, security, semantics, maintainability */
  category: string;
  /** What the student should find */
  issue: string;
  /** Line number(s) concerned, if applicable */
  line?: number;
  /** Mode « llm » : un LLM typique repère-t-il ce problème ? (ignoré en mode « reference ») */
  llmCatches?: boolean;
  /** Mode « reference » : la revue type mentionne-t-elle ce problème ? */
  inReview?: boolean;
  /** Severity: low, medium, high */
  severity: 'low' | 'medium' | 'high';
}

interface AICodeReviewProps {
  /** The code to audit */
  code: string;
  /** Title */
  title?: string;
  /** Language for display */
  language?: string;
  /** The review criteria (issues to find) */
  criteria: ReviewCriterion[];
  /** La revue affichée à l'étape 2 (revue d'un LLM en mode « llm », revue type en mode « reference ») */
  llmReview: string;
  /**
   * « llm » (par défaut) : l'étape 2 présente la revue comme celle d'un LLM typique et le débrief
   * sépare ce que l'IA trouve de ce qu'elle rate (drapeau `llmCatches`).
   * « reference » : l'étape 2 présente une revue type, fixe, à comparer avec celle qu'obtient
   * l'étudiant d'un modèle actuel ; le débrief liste tous les problèmes, en signalant ceux
   * que la revue type ne mentionne pas (drapeau `inReview`).
   */
  reviewSource?: 'llm' | 'reference';
}

const categoryIcons: Record<string, string> = {
  accessibility: '♿',
  performance: '⚡',
  security: '🔒',
  semantics: '🏗️',
  maintainability: '🔧',
  other: '📋',
};

const severityColors: Record<string, string> = {
  high: '#dc2626',
  medium: '#f59e0b',
  low: '#6b7280',
};

export default function AICodeReview({
  code,
  title = 'Audit de code — vous contre l\'IA',
  language = 'html',
  criteria,
  llmReview,
  reviewSource = 'llm',
}: AICodeReviewProps) {
  const isReference = reviewSource === 'reference';
  const [studentNotes, setStudentNotes] = useState('');
  const [phase, setPhase] = useState<'audit' | 'compare' | 'debrief'>('audit');
  const [checkedCriteria, setCheckedCriteria] = useState<boolean[]>(
    new Array(criteria.length).fill(false)
  );

  const llmFinds = criteria.filter((c) => c.llmCatches);
  const llmMisses = criteria.filter((c) => !c.llmCatches);
  const studentFound = checkedCriteria.filter(Boolean).length;

  const toggleCriterion = (i: number) => {
    const next = [...checkedCriteria];
    next[i] = !next[i];
    setCheckedCriteria(next);
  };

  return (
    <div
      style={{
        margin: '1.5rem 0',
        border: '2px solid #6d28d9',
        borderRadius: '8px',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '0.6rem 1rem',
          background: '#6d28d9',
          color: 'white',
          fontWeight: 600,
          fontSize: '0.85rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
        }}
      >
        <span>🔍</span>
        <span>{title}</span>
        <div
          style={{
            marginLeft: 'auto',
            display: 'flex',
            gap: '0.25rem',
            fontSize: '0.7rem',
          }}
        >
          {['audit', 'compare', 'debrief'].map((p, i) => (
            <span
              key={p}
              style={{
                padding: '0.15rem 0.5rem',
                borderRadius: '3px',
                background:
                  phase === p ? 'rgba(0,0,0,0.25)' : 'transparent',
                color: phase === p ? '#ffffff' : '#ddd6fe',
              }}
            >
              {i + 1}. {p === 'audit' ? 'Votre audit' : p === 'compare' ? (isReference ? 'Revue type' : 'L\'IA dit...') : 'Comparaison'}
            </span>
          ))}
        </div>
      </div>

      {/* Code display */}
      <pre
        tabIndex={0}
        style={{
          background: '#1e1e2e',
          padding: '1rem',
          margin: 0,
          fontFamily: "'Fira Code', 'Cascadia Code', monospace",
          fontSize: '0.82rem',
          color: '#cdd6f4',
          overflowX: 'auto',
          maxHeight: '300px',
        }}
      >
        <code className={`language-${language}`}>{code.trim()}</code>
      </pre>

      {/* Phase 1: Student audit */}
      {phase === 'audit' && (
        <div style={{ padding: '1rem' }}>
          <p style={{ fontWeight: 600, margin: '0 0 0.75rem', fontSize: '0.95rem' }}>
            Étape 1 — Faites d'abord votre propre audit
          </p>
          <p style={{ fontSize: '0.85rem', color: 'var(--sl-color-gray-3)', margin: '0 0 0.75rem' }}>
            Examinez le code ci-dessus. Notez tous les problèmes que vous trouvez
            (accessibilité, performance, sécurité, sémantique, maintenabilité).
          </p>
          <textarea
            value={studentNotes}
            onChange={(e) => setStudentNotes(e.target.value)}
            placeholder="Listez vos observations ici...&#10;&#10;Exemple :&#10;- Ligne 3 : pas d'attribut alt sur l'image&#10;- Ligne 7 : innerHTML utilisé sans sanitization"
            style={{
              width: '100%',
              minHeight: '120px',
              padding: '0.75rem',
              border: '1px solid #d1d5db',
              borderRadius: '6px',
              fontFamily: 'inherit',
              fontSize: '0.85rem',
              resize: 'vertical',
              boxSizing: 'border-box',
            }}
          />
          <div style={{ marginTop: '0.75rem', textAlign: 'right' }}>
            <button
              onClick={() => setPhase('compare')}
              disabled={studentNotes.trim().length < 10}
              style={{
                padding: '0.5rem 1.5rem',
                background: studentNotes.trim().length >= 10 ? '#6d28d9' : '#94a3b8',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: studentNotes.trim().length >= 10 ? 'pointer' : 'not-allowed',
                fontWeight: 600,
                fontSize: '0.85rem',
              }}
            >
              {isReference ? 'Voir la revue type →' : 'Voir ce que l\'IA dit →'}
            </button>
          </div>
        </div>
      )}

      {/* Phase 2: Show LLM review */}
      {phase === 'compare' && (
        <div style={{ padding: '1rem' }}>
          <p style={{ fontWeight: 600, margin: '0 0 0.75rem', fontSize: '0.95rem' }}>
            {isReference
              ? 'Étape 2 — Une revue type, à comparer avec la vôtre'
              : 'Étape 2 — Voici ce qu\'un LLM typique dirait'}
          </p>
          {isReference && (
            <p style={{ fontSize: '0.85rem', color: 'var(--sl-color-gray-3)', margin: '0 0 0.75rem' }}>
              Cette revue est fixe, écrite pour l'exercice : elle ne représente pas un modèle
              actuel. Soumettez le même code à un LLM et notez ce qu'il trouve, puis comparez
              les trois : votre audit, cette revue et celle du modèle.
            </p>
          )}
          <div
            style={{
              padding: '0.75rem 1rem',
              background: '#f5f3ff', color: '#1f2937',
              borderRadius: '6px',
              border: '1px solid #ddd6fe',
              fontSize: '0.85rem',
              lineHeight: 1.6,
              marginBottom: '1rem',
              whiteSpace: 'pre-wrap',
            }}
          >
            {isReference ? '📝' : '🤖'} {llmReview}
          </div>

          <p style={{ fontWeight: 600, margin: '0 0 0.5rem', fontSize: '0.9rem' }}>
            Comparez avec votre audit. Aviez-vous trouvé ces problèmes ?
          </p>

          {/* Show your notes for reference */}
          <details style={{ marginBottom: '1rem' }}>
            <summary
              style={{
                cursor: 'pointer',
                fontSize: '0.85rem',
                color: '#6d28d9',
                fontWeight: 500,
              }}
            >
              📝 Revoir votre audit
            </summary>
            <div
              style={{
                padding: '0.5rem 0.75rem',
                background: '#f8fafc', color: '#1f2937',
                borderRadius: '4px',
                fontSize: '0.85rem',
                marginTop: '0.5rem',
                whiteSpace: 'pre-wrap',
              }}
            >
              {studentNotes}
            </div>
          </details>

          <div style={{ textAlign: 'right' }}>
            <button
              onClick={() => setPhase('debrief')}
              style={{
                padding: '0.5rem 1.5rem',
                background: '#6d28d9',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '0.85rem',
              }}
            >
              Voir le débrief complet →
            </button>
          </div>
        </div>
      )}

      {/* Phase 3: Full debrief */}
      {phase === 'debrief' && (
        <div style={{ padding: '1rem' }}>
          <p style={{ fontWeight: 600, margin: '0 0 0.5rem', fontSize: '0.95rem' }}>
            {isReference
              ? 'Étape 3 — Débrief : la liste complète des problèmes'
              : 'Étape 3 — Débrief : ce que l\'IA trouve… et ce qu\'elle rate'}
          </p>
          <p style={{ fontSize: '0.85rem', color: 'var(--sl-color-gray-3)', margin: '0 0 1rem' }}>
            Cochez les problèmes que vous aviez identifiés dans votre audit.
          </p>

          {/* Mode « reference » : une seule liste */}
          {isReference && (
            <div style={{ marginBottom: '1rem' }}>
              <h4 style={{ fontSize: '0.85rem', margin: '0 0 0.5rem' }}>
                Problèmes de ce code ({criteria.length})
              </h4>
              {criteria.map((c, i) => (
                <label
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.5rem',
                    padding: '0.4rem 0.5rem',
                    borderRadius: '4px',
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    background: checkedCriteria[i] ? 'rgba(34,197,94,0.08)' : 'transparent',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={checkedCriteria[i]}
                    onChange={() => toggleCriterion(i)}
                    style={{ marginTop: '0.2rem' }}
                  />
                  <span>
                    <span style={{ color: severityColors[c.severity], fontWeight: 600 }}>
                      {categoryIcons[c.category] || '📋'}{' '}
                    </span>
                    {c.issue}
                    {c.line && (
                      <span style={{ color: '#9ca3af', fontSize: '0.8rem' }}>
                        {' '}(ligne {c.line})
                      </span>
                    )}
                    {c.inReview === false && (
                      <em style={{ fontSize: '0.8rem' }}> — absent de la revue type</em>
                    )}
                  </span>
                </label>
              ))}
            </div>
          )}

          {/* Issues the LLM catches */}
          {!isReference && llmFinds.length > 0 && (
            <div style={{ marginBottom: '1rem' }}>
              <h4 style={{ fontSize: '0.85rem', color: '#22c55e', margin: '0 0 0.5rem' }}>
                ✅ Ce que l'IA trouve généralement ({llmFinds.length})
              </h4>
              {criteria.map((c, i) =>
                c.llmCatches ? (
                  <label
                    key={i}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.5rem',
                      padding: '0.4rem 0.5rem',
                      borderRadius: '4px',
                      fontSize: '0.85rem',
                      cursor: 'pointer',
                      background: checkedCriteria[i] ? 'rgba(34,197,94,0.08)' : 'transparent',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={checkedCriteria[i]}
                      onChange={() => toggleCriterion(i)}
                      style={{ marginTop: '0.2rem' }}
                    />
                    <span>
                      <span style={{ color: severityColors[c.severity], fontWeight: 600 }}>
                        {categoryIcons[c.category] || '📋'}{' '}
                      </span>
                      {c.issue}
                      {c.line && (
                        <span style={{ color: '#9ca3af', fontSize: '0.8rem' }}>
                          {' '}(ligne {c.line})
                        </span>
                      )}
                    </span>
                  </label>
                ) : null
              )}
            </div>
          )}

          {/* Issues the LLM misses */}
          {!isReference && llmMisses.length > 0 && (
            <div style={{ marginBottom: '1rem' }}>
              <h4 style={{ fontSize: '0.85rem', color: '#dc2626', margin: '0 0 0.5rem' }}>
                ❌ Ce que l'IA rate souvent ({llmMisses.length})
              </h4>
              {criteria.map((c, i) =>
                !c.llmCatches ? (
                  <label
                    key={i}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.5rem',
                      padding: '0.4rem 0.5rem',
                      borderRadius: '4px',
                      fontSize: '0.85rem',
                      cursor: 'pointer',
                      background: checkedCriteria[i] ? 'rgba(34,197,94,0.08)' : 'transparent',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={checkedCriteria[i]}
                      onChange={() => toggleCriterion(i)}
                      style={{ marginTop: '0.2rem' }}
                    />
                    <span>
                      <span style={{ color: severityColors[c.severity], fontWeight: 600 }}>
                        {categoryIcons[c.category] || '📋'}{' '}
                      </span>
                      {c.issue}
                      {c.line && (
                        <span style={{ color: '#9ca3af', fontSize: '0.8rem' }}>
                          {' '}(ligne {c.line})
                        </span>
                      )}
                    </span>
                  </label>
                ) : null
              )}
            </div>
          )}

          {/* Score */}
          <div
            style={{
              padding: '0.75rem 1rem',
              borderRadius: '6px',
              background:
                studentFound >= criteria.length * 0.8
                  ? '#f0fdf4'
                  : studentFound >= criteria.length * 0.5
                    ? '#fffbeb'
                    : '#fef2f2',
              fontSize: '0.9rem',
              marginTop: '0.5rem',
            }}
          >
            <strong>
              {studentFound >= criteria.length * 0.8
                ? `🎉 Impressionnant ! Vous aviez trouvé ${studentFound}/${criteria.length} problèmes.`
                : studentFound >= criteria.length * 0.5
                  ? `👍 Bien joué ! ${studentFound}/${criteria.length} problèmes identifiés.`
                  : `🤔 ${studentFound}/${criteria.length} — mais vous savez maintenant quoi chercher !`}
            </strong>
            {isReference && (
              <p style={{ margin: '0.5rem 0 0', fontSize: '0.85rem', color: '#4b5563' }}>
                Pour chaque problème retenu, demandez-vous quelle vérification le prouverait :
                une exécution, un onglet des DevTools, un test au clavier.
              </p>
            )}
            {!isReference && llmMisses.length > 0 && (
              <p style={{ margin: '0.5rem 0 0', fontSize: '0.85rem', color: '#4b5563' }}>
                L'IA ne trouve que {llmFinds.length}/{criteria.length} problèmes.
                {' '}Les {llmMisses.length} qu'elle rate sont exactement la raison pour laquelle
                votre expertise humaine reste indispensable.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
