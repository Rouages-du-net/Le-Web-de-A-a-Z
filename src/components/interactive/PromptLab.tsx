import { useState } from 'react';

interface PromptLabProps {
  objective: string;
  criteria: string[];
  children?: React.ReactNode;
}

export default function PromptLab({ objective, criteria, children }: PromptLabProps) {
  const [prompt, setPrompt] = useState('');
  const [checked, setChecked] = useState<boolean[]>(new Array(criteria.length).fill(false));
  const [submitted, setSubmitted] = useState(false);

  const score = checked.filter(Boolean).length;
  const total = criteria.length;

  const toggle = (index: number) => {
    const next = [...checked];
    next[index] = !next[index];
    setChecked(next);
  };

  const handleSubmit = () => {
    setSubmitted(true);
  };

  return (
    <div className="prompt-lab">
      <div className="prompt-lab-header">
        📋 Atelier : spécifier une demande
      </div>

      <div className="prompt-lab-objective">
        <strong>Objectif :</strong> {objective}
      </div>

      {children && (
        <div style={{ padding: '1rem', borderBottom: '1px solid #e5e7eb', fontSize: '0.9rem' }}>
          {children}
        </div>
      )}

      <textarea
        className="prompt-lab-textarea"
        placeholder="Rédigez votre demande ici : le besoin, puis des critères que vous pourrez vérifier sur le résultat."
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        style={{
          width: '100%',
          minHeight: '120px',
          padding: '1rem',
          border: 'none',
          borderBottom: '1px solid #e5e7eb',
          fontFamily: 'inherit',
          fontSize: '0.9rem',
          resize: 'vertical',
          boxSizing: 'border-box',
        }}
      />

      <div className="prompt-lab-criteria" style={{ padding: '1rem' }}>
        <p style={{ fontWeight: 600, fontSize: '0.9rem', margin: '0 0 0.75rem' }}>
          Votre demande couvre-t-elle ces critères d'acceptation ?
        </p>
        {criteria.map((criterion, i) => (
          <label
            key={i}
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.5rem',
              padding: '0.3rem 0',
              fontSize: '0.85rem',
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={checked[i]}
              onChange={() => toggle(i)}
              style={{ marginTop: '0.15rem' }}
            />
            <span>{criterion}</span>
          </label>
        ))}
      </div>

      {!submitted ? (
        <div style={{ padding: '0 1rem 1rem' }}>
          <button
            onClick={handleSubmit}
            disabled={prompt.trim().length < 20}
            style={{
              padding: '0.5rem 1.5rem',
              background: prompt.trim().length >= 20 ? '#3b82f6' : '#94a3b8',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: prompt.trim().length >= 20 ? 'pointer' : 'not-allowed',
              fontWeight: 600,
              fontSize: '0.85rem',
            }}
          >
            Évaluer ma demande
          </button>
        </div>
      ) : (
        <div
          style={{
            padding: '1rem',
            background: score >= total * 0.8 ? '#f0fdf4' : score >= total * 0.5 ? '#fffbeb' : '#fef2f2',
            borderTop: '1px solid #e5e7eb',
          }}
        >
          <p style={{ fontWeight: 600, margin: '0 0 0.5rem' }}>
            {score >= total * 0.8
              ? `🎉 Excellent ! ${score}/${total} critères couverts.`
              : score >= total * 0.5
                ? `👍 Pas mal ! ${score}/${total} critères couverts. Pouvez-vous préciser les autres ?`
                : `🤔 ${score}/${total} critères couverts. Reprenez votre demande en pensant aux critères manquants.`}
          </p>
          <p style={{ fontSize: '0.85rem', margin: 0, color: '#6b7280' }}>
            Une demande précise montre que le besoin est compris. Chaque critère manquant est
            un point que vous ne pourrez pas vérifier sur le résultat. Étape suivante : jugez ce que
            vous obtenez, critère par critère.
          </p>
        </div>
      )}
    </div>
  );
}
