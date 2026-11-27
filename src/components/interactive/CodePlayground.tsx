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
import { useEffect, useRef, useState } from 'react';

interface CodePlaygroundProps {
  title?: string;
  template?: 'vanilla' | 'react' | 'vue' | 'static';
  /** Fichiers du playground. Les définir dans `src/code/…` (voir README) :
   *  MDX retire l'indentation des chaînes écrites directement dans la page. */
  files: Record<string, string>;
  difficulty?: 1 | 2 | 3;
  showConsole?: boolean;
  activeFile?: string;
}

const TEMPLATES = {
  vanilla: 'vanilla',
  static: 'static',
  react: 'react',
  vue: 'vue',
} as const;

function DifficultyStars({ level }: { level: 1 | 2 | 3 }) {
  return (
    <span
      style={{ fontSize: '0.75rem', display: 'flex', gap: '2px' }}
      aria-label={`Difficulté ${level} sur 3`}
      role="img"
    >
      {[1, 2, 3].map((i) => (
        <span key={i} aria-hidden="true" style={{ opacity: i <= level ? 1 : 0.2 }}>⭐</span>
      ))}
    </span>
  );
}

function ResetButton() {
  const { sandpack } = useSandpack();
  return (
    <button
      type="button"
      className="playground-btn"
      onClick={() => sandpack.resetAllFiles()}
      data-umami-event="playground-reset"
      title="Réinitialiser le code"
      aria-label="Réinitialiser le code"
    >
      ↺ <span className="pg-label">Réinitialiser</span>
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
  const [fullscreen, setFullscreen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Plein écran natif (top layer : passe au-dessus des barres de Starlight).
  // Repli CSS (position: fixed) si l'API n'est pas disponible (iPhone).
  useEffect(() => {
    const sync = () => setFullscreen(document.fullscreenElement === wrapperRef.current);
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);

  useEffect(() => {
    if (!fullscreen || document.fullscreenElement) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fullscreen]);

  const toggleFullscreen = () => {
    const el = wrapperRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => setFullscreen(true));
    } else {
      setFullscreen(!fullscreen);
    }
  };

  // HTML/CSS seuls → template "static" (pas de bundler à démarrer)
  const hasScriptFile = Object.keys(files).some((f) => /\.(js|ts|jsx|tsx|vue)$/.test(f));
  const resolved = template === 'vanilla' && !hasScriptFile ? 'static' : template;

  return (
    <div
      ref={wrapperRef}
      className={`playground-wrapper not-content${fullscreen ? ' is-fullscreen' : ''}`}
    >
      <SandpackProvider
        template={TEMPLATES[resolved]}
        files={files}
        theme={atomDark}
        options={{
          activeFile,
          visibleFiles: Object.keys(files),
        }}
      >
        <div className="playground-header">
          <span>⚡ {title}</span>
          <div className="playground-actions">
            {difficulty && <DifficultyStars level={difficulty} />}
            <ResetButton />
            <button
              type="button"
              className="playground-btn"
              aria-pressed={consoleVisible}
              aria-label="Console"
              title="Afficher la console"
              onClick={() => setConsoleVisible(!consoleVisible)}
              data-umami-event="playground-console"
            >
              {consoleVisible ? '▼' : '▶'} <span className="pg-label">Console</span>
            </button>
            <button
              type="button"
              className="playground-btn"
              aria-pressed={fullscreen}
              aria-label="Plein écran"
              onClick={toggleFullscreen}
              data-umami-event="playground-fullscreen"
              title={fullscreen ? 'Quitter le plein écran (Échap)' : 'Plein écran'}
            >
              {fullscreen ? '⤡' : '⤢'}{' '}
              <span className="pg-label">{fullscreen ? 'Réduire' : 'Plein écran'}</span>
            </button>
            <UnstyledOpenInCodeSandboxButton
              className="playground-btn"
              title="Ouvrir dans CodeSandbox"
              data-umami-event="playground-codesandbox"
            >
              ↗ <span className="pg-label">CodeSandbox</span>
            </UnstyledOpenInCodeSandboxButton>
          </div>
        </div>
        <SandpackLayout>
          <SandpackCodeEditor showLineNumbers showInlineErrors wrapContent />
          <SandpackPreview showOpenInCodeSandbox={false} showRefreshButton />
        </SandpackLayout>
        {consoleVisible && <SandpackConsole style={{ height: '160px' }} showHeader={false} />}
      </SandpackProvider>
    </div>
  );
}
