import type { ReactNode } from 'react';

type ActivityType = 'verify' | 'debug' | 'prompt' | 'audit' | 'compare' | 'workflow';
type ActivityLevel = 'discovery' | 'guided' | 'collaborative' | 'professional' | 'expert';

interface LLMActivityProps {
  type: ActivityType;
  level: ActivityLevel;
  title: string;
  children: ReactNode;
}

const typeIcons: Record<ActivityType, string> = {
  verify: '🔍',
  debug: '🐛',
  prompt: '✍️',
  audit: '🔒',
  compare: '⚖️',
  workflow: '🔄',
};

const typeLabels: Record<ActivityType, string> = {
  verify: 'Vérification',
  debug: 'Debug assisté',
  prompt: 'Prompt Engineering',
  audit: 'Audit de code IA',
  compare: 'Comparaison',
  workflow: 'Workflow complet',
};

const levelLabels: Record<ActivityLevel, string> = {
  discovery: '🔴 Usage découverte',
  guided: '🟡 Usage guidé',
  collaborative: '🟢 Usage collaboratif',
  professional: '🔵 Usage professionnel',
  expert: '🟣 Usage expert',
};

export default function LLMActivity({ type, level, title, children }: LLMActivityProps) {
  return (
    <div className="llm-activity">
      <div className="llm-activity-header" data-level={level}>
        <span>{typeIcons[type]}</span>
        <span>{typeLabels[type]}</span>
        <span style={{ marginLeft: 'auto', fontSize: '0.75rem', opacity: 0.9 }}>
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
