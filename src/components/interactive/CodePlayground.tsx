import {
  SandpackProvider,
  SandpackLayout,
  SandpackCodeEditor,
  SandpackPreview,
  SandpackConsole,
  UnstyledOpenInCodeSandboxButton,
  useSandpack,
} from '@codesandbox/sandpack-react';
import { atomDark } from '@codesandbox/sandpack-themes';
import { useState } from 'react';

interface CodePlaygroundProps {
  title?: string;
  template?: 'vanilla' | 'react' | 'vue' | 'static';
  files: Record<string, string>;
  difficulty?: 1 | 2 | 3;
  showConsole?: boolean;
  activeFile?: string;
}

function DifficultyStars({ level }: { level: 1 | 2 | 3 }) {
  return (
    <span style={{ fontSize: '0.75rem', display: 'flex', gap: '2px' }}>
      {[1, 2, 3].map((i) => (
        <span key={i} style={{ opacity: i <= level ? 1 : 0.2 }}>⭐</span>
      ))}
    </span>
  );
}

function ResetButton() {
  const { sandpack } = useSandpack();
  return (
    <button
      onClick={() => sandpack.resetAllFiles()}
      style={{
        background: 'transparent',
        border: '1px solid rgba(255,255,255,0.2)',
        color: '#cdd6f4',
        padding: '0.25rem 0.5rem',
        borderRadius: '4px',
        fontSize: '0.75rem',
        cursor: 'pointer',
      }}
      title="Réinitialiser le code"
    >
      ↺ Réinitialiser
    </button>
  );
}

export default function CodePlayground({
  title = 'Playground',
  template = 'vanilla',
  files,
  difficulty,
  showConsole = false,
  activeFile,
}: CodePlaygroundProps) {
  const [consoleVisible, setConsoleVisible] = useState(showConsole);

  // Auto-detect a better Sandpack template when files contain only HTML/CSS
  const hasScriptFile = Object.keys(files).some((f) => /\.(js|ts|jsx|tsx|vue)$/.test(f));
  const resolvedTemplate = template === 'static' || (!hasScriptFile && template === 'vanilla') ? 'static' : template;
  const sandpackTemplate = resolvedTemplate === 'vanilla' ? 'vanilla' :
    resolvedTemplate === 'static' ? 'static' :
    resolvedTemplate === 'react' ? 'react' :
    resolvedTemplate === 'vue' ? 'vue3' : 'vanilla';

  return (
    <div className="playground-wrapper">
      <SandpackProvider
        template={sandpackTemplate}
        files={files}
        theme={atomDark}
        options={{
          activeFile,
          visibleFiles: Object.keys(files),
          showLineNumbers: true,
          showInlineErrors: true,
          editorHeight: 300,
        }}
      >
        <div className="playground-header">
          <span>⚡ {title}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {difficulty && <DifficultyStars level={difficulty} />}
            <ResetButton />
            <button
              onClick={() => setConsoleVisible(!consoleVisible)}
              style={{
                background: 'transparent',
                border: '1px solid rgba(255,255,255,0.2)',
                color: '#cdd6f4',
                padding: '0.25rem 0.5rem',
                borderRadius: '4px',
                fontSize: '0.75rem',
                cursor: 'pointer',
              }}
            >
              {consoleVisible ? '▼ Console' : '▶ Console'}
            </button>
            <UnstyledOpenInCodeSandboxButton
              style={{
                background: 'transparent',
                border: '1px solid rgba(255,255,255,0.2)',
                color: '#cdd6f4',
                padding: '0.25rem 0.5rem',
                borderRadius: '4px',
                fontSize: '0.75rem',
                cursor: 'pointer',
              }}
            >
              ↗ CodeSandbox
            </UnstyledOpenInCodeSandboxButton>
          </div>
        </div>
        <SandpackLayout>
          <SandpackCodeEditor
            showLineNumbers
            showInlineErrors
            wrapContent
            style={{ minHeight: '250px' }}
          />
          <SandpackPreview
            showOpenInCodeSandbox={false}
            showRefreshButton
            style={{ minHeight: '250px' }}
          />
        </SandpackLayout>
        {consoleVisible && (
          <SandpackConsole
            style={{ height: '150px' }}
            showHeader={false}
          />
        )}
      </SandpackProvider>
    </div>
  );
}
