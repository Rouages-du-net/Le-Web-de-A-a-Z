import { useEffect, useId, useRef, useState } from 'react';
import CodeEditor from './playground/CodeEditor';
import {
  CONSOLE_SOURCE,
  buildReactPreview,
  buildSfcPreview,
  buildStaticPreview,
  openInCodeSandbox,
  type ConsoleMessage,
  type Files,
} from './playground/preview';

interface CodePlaygroundProps {
  title?: string;
  /** 'static' / 'vanilla' : HTML, CSS et JS (script.ts accepté).
   *  'react' : un fichier App.js, App.jsx ou App.tsx.
   *  'vue' : App.vue (+ autres .vue, .ts) ; 'svelte' : App.svelte (+ .svelte, .svelte.ts, .ts). */
  template?: 'vanilla' | 'react' | 'static' | 'vue' | 'svelte';
  /** Fichiers du playground. Les définir dans `src/code/…` (voir README) :
   *  MDX retire l'indentation des chaînes écrites directement dans la page. */
  files: Files;
  difficulty?: 1 | 2 | 3;
  showConsole?: boolean;
  activeFile?: string;
}

/** Délai avant de rafraîchir l'aperçu pendant la frappe. */
const PREVIEW_DELAY = 400;

function DifficultyStars({ level }: { level: 1 | 2 | 3 }) {
  return (
    <span className="pg-stars" aria-label={`Difficulté ${level} sur 3`} role="img">
      {[1, 2, 3].map((i) => (
        <span key={i} aria-hidden="true" style={{ opacity: i <= level ? 1 : 0.2 }}>⭐</span>
      ))}
    </span>
  );
}

export default function CodePlayground({
  title = 'Playground',
  template = 'static',
  files: initialFiles,
  difficulty,
  showConsole = false,
  activeFile,
}: CodePlaygroundProps) {
  const kind = template === 'react' || template === 'vue' || template === 'svelte' ? template : 'static';
  const paths = Object.keys(initialFiles);
  const id = useId();

  const [files, setFiles] = useState<Files>(initialFiles);
  const [active, setActive] = useState(activeFile ?? paths[0]);
  const [srcDoc, setSrcDoc] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [consoleVisible, setConsoleVisible] = useState(showConsole);
  const [logs, setLogs] = useState<ConsoleMessage[]>([]);
  const [fullscreen, setFullscreen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const consoleEnd = useRef<HTMLDivElement>(null);

  // Reconstruire l'aperçu (avec un délai pendant la frappe)
  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      const doc =
        kind === 'react'
          ? await buildReactPreview(files, id)
          : kind === 'static'
            ? await buildStaticPreview(files, id)
            : buildSfcPreview(files, id, kind);
      if (!cancelled) {
        setLogs([]);
        setSrcDoc(doc);
      }
    }, srcDoc === null ? 0 : PREVIEW_DELAY);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [files, kind, id]);

  // Messages de console venant de l'iframe
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      const data = e.data as ConsoleMessage;
      if (data?.source !== CONSOLE_SOURCE || data.id !== id) return;
      setLogs((l) => [...l.slice(-199), data]);
      if (data.level === 'error') setConsoleVisible(true);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [id]);

  useEffect(() => {
    consoleEnd.current?.scrollIntoView({ block: 'nearest' });
  }, [logs]);

  // Plein écran natif (au-dessus des barres de Starlight), repli CSS sur iPhone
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

  const errors = logs.filter((l) => l.level === 'error').length;

  return (
    <div
      ref={wrapperRef}
      className={`playground-wrapper not-content${fullscreen ? ' is-fullscreen' : ''}`}
    >
      <div className="playground-header">
        <span>⚡ {title}</span>
        <div className="playground-actions">
          {difficulty && <DifficultyStars level={difficulty} />}
          <button
            type="button"
            className="playground-btn"
            onClick={() => setFiles(initialFiles)}
            title="Réinitialiser le code"
            aria-label="Réinitialiser le code"
            data-umami-event="playground-reset"
          >
            <span aria-hidden="true">↺</span> <span className="pg-label">Réinitialiser</span>
          </button>
          <button
            type="button"
            className="playground-btn"
            aria-pressed={consoleVisible}
            title="Afficher la console"
            onClick={() => setConsoleVisible(!consoleVisible)}
            data-umami-event="playground-console"
          >
            <span aria-hidden="true">{consoleVisible ? '▼' : '▶'}</span> <span className="pg-label">Console</span>
            {logs.length > 0 && (
              <span className={`pg-badge${errors ? ' is-error' : ''}`}>{logs.length}</span>
            )}
          </button>
          <button
            type="button"
            className="playground-btn"
            aria-pressed={fullscreen}
            onClick={toggleFullscreen}
            title={fullscreen ? 'Quitter le plein écran (Échap)' : 'Plein écran'}
            data-umami-event="playground-fullscreen"
          >
            <span aria-hidden="true">{fullscreen ? '⤡' : '⤢'}</span>{' '}
            <span className="pg-label">{fullscreen ? 'Réduire' : 'Plein écran'}</span>
          </button>
          <button
            type="button"
            className="playground-btn"
            title="Ouvrir une copie dans CodeSandbox (service externe)"
            aria-label="Ouvrir dans CodeSandbox"
            onClick={() => openInCodeSandbox(files, kind)}
            data-umami-event="playground-codesandbox"
          >
            <span aria-hidden="true">↗</span> <span className="pg-label">CodeSandbox</span>
          </button>
        </div>
      </div>

      <div className="pg-body">
        <div className="pg-code">
          <div className="pg-tabs" role="tablist" aria-label="Fichiers">
            {paths.map((p) => (
              <button
                key={p}
                type="button"
                role="tab"
                aria-selected={p === active}
                className="pg-tab"
                onClick={() => setActive(p)}
              >
                {p.replace(/^\//, '')}
              </button>
            ))}
          </div>
          <CodeEditor
            path={active}
            value={files[active] ?? ''}
            onChange={(v) => setFiles((f) => ({ ...f, [active]: v }))}
          />
        </div>

        <div className="pg-preview">
          <button
            type="button"
            className="pg-refresh"
            onClick={() => {
              setLogs([]);
              setReloadKey((k) => k + 1);
            }}
            title="Relancer l'aperçu"
            aria-label="Relancer l'aperçu"
          >
            ↻
          </button>
          {srcDoc !== null && (
            <iframe
              key={reloadKey}
              title={`Aperçu : ${title}`}
              srcDoc={srcDoc}
              sandbox="allow-scripts allow-modals allow-forms allow-popups"
              loading="lazy"
            />
          )}
        </div>
      </div>

      {consoleVisible && (
        <div className="pg-console" role="log" aria-label="Console" tabIndex={0}>
          {logs.length === 0 ? (
            <div className="pg-console-empty">Rien dans la console pour l'instant.</div>
          ) : (
            logs.map((l, i) => (
              <div key={i} className={`pg-console-line is-${l.level}`}>
                {l.args.join(' ')}
              </div>
            ))
          )}
          <div ref={consoleEnd} />
        </div>
      )}
    </div>
  );
}
