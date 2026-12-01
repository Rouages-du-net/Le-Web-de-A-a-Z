import type { ReactNode } from 'react';

// predict, prove, specify, explain : les quatre gestes de supervision (voir le prologue,
// « Apprendre avec l'IA »). Les autres types restent pour les activités qui s'y prêtent encore.
type ActivityType =
  | 'predict' | 'prove' | 'specify' | 'explain'
  | 'verify' | 'debug' | 'prompt' | 'audit' | 'compare' | 'workflow';
type ActivityLevel = 'discovery' | 'guided' | 'collaborative' | 'professional' | 'expert';

interface LLMActivityProps {
  type: ActivityType;
  level: ActivityLevel;
  title: string;
  children: ReactNode;
}

const typeIcons: Record<ActivityType, string> = {
  predict: '🎯',
  prove: '🧪',
  specify: '📋',
  explain: '🗣️',
  verify: '🔍',
  debug: '🐛',
  prompt: '✍️',
  audit: '🔒',
  compare: '⚖️',
  workflow: '🔄',
};

const typeLabels: Record<ActivityType, string> = {
  predict: 'Prédire puis comparer',
  prove: 'Prouver',
  specify: 'Spécifier',
  explain: 'Expliquer sans IA',
  verify: 'Vérification',
  debug: 'Debug assisté',
  prompt: 'Formuler une demande',
  audit: 'Audit de code IA',
  compare: 'Comparaison',
  workflow: 'Workflow complet',
};

const levelLabels: Record<ActivityLevel, string> = {
  // Progression de supervision : ce que vous devez savoir vérifier seul à chaque semestre.
  discovery: '🔴 Niveau 1 · Comprendre avant de demander',
  guided: '🟡 Niveau 2 · Vérifier en exécutant',
  collaborative: '🟢 Niveau 3 · Prouver par les tests',
  professional: '🔵 Niveau 4 · Spécifier et superviser un agent',
  expert: '🟣 Niveau 5 · Décider et répondre du résultat',
};

export default function LLMActivity({ type, level, title, children }: LLMActivityProps) {
  return (
    <div className="llm-activity">
      <div className="llm-activity-header" data-level={level}>
        <span>{typeIcons[type]}</span>
        <span>{typeLabels[type]}</span>
        <span style={{ marginLeft: 'auto', fontSize: '0.75rem' }}>
          {levelLabels[level]}
        </span>
      </div>
      <div className="llm-activity-body">
        <h4 style={{ margin: '0 0 0.75rem', fontSize: '1rem' }}>{title}</h4>
        <div>{children}</div>
      </div>
    </div>
  );
}
