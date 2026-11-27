// Construction de l'aperçu d'un playground, entièrement dans le navigateur.
// Le résultat est un document HTML complet affiché dans une iframe `srcdoc`
// sandboxée (origine opaque : le code de l'étudiant ne peut pas toucher au livre).

export type Files = Record<string, string>;

/** Versions de React chargées depuis esm.sh pour les playgrounds React. */
const REACT_VERSION = '19.1.0';

export const CONSOLE_SOURCE = 'web-a-z-playground';

export interface ConsoleMessage {
  source: typeof CONSOLE_SOURCE;
  /** identifiant du playground (plusieurs par page) */
  id: string;
  level: 'log' | 'info' | 'warn' | 'error';
  args: string[];
}

/**
 * Script injecté en tête de chaque aperçu :
 * - renvoie console.* et les erreurs vers la page parente ;
 * - fournit un localStorage en mémoire (absent dans une iframe à origine opaque).
 */
function prelude(id: string) {
  return `<script>
(() => {
  const ID = ${JSON.stringify(id)};
  const fmt = (v) => {
    if (typeof v === 'string') return v;
    if (v instanceof Error) return v.name + ': ' + v.message;
    if (v instanceof Element) return v.outerHTML.slice(0, 300);
    try { return JSON.stringify(v, null, 2) ?? String(v); } catch { return String(v); }
  };
  const send = (level, args) => {
    try {
      parent.postMessage({ source: ${JSON.stringify(CONSOLE_SOURCE)}, id: ID, level, args: args.map(fmt) }, '*');
    } catch {}
  };
  for (const level of ['log', 'info', 'warn', 'error']) {
    const original = console[level].bind(console);
    console[level] = (...args) => { send(level, args); original(...args); };
  }
  addEventListener('error', (e) => {
    const file = (e.filename || '').split('/').pop();
    const where = e.lineno ? ' (' + (file && !file.startsWith('about:') ? file + ', ' : '') + 'ligne ' + e.lineno + ')' : '';
    send('error', [e.message + where]);
  });
  addEventListener('unhandledrejection', (e) => send('error', ['Promesse rejetée : ' + fmt(e.reason)]));
  try { localStorage.length; } catch {
    const store = new Map();
    const storage = {
      get length() { return store.size; },
      key: (i) => [...store.keys()][i] ?? null,
      getItem: (k) => (store.has(String(k)) ? store.get(String(k)) : null),
      setItem: (k, v) => { store.set(String(k), String(v)); },
      removeItem: (k) => { store.delete(String(k)); },
      clear: () => store.clear(),
    };
    Object.defineProperty(window, 'localStorage', { value: storage });
    Object.defineProperty(window, 'sessionStorage', { value: storage });
  }
})();
</script>`;
}

/** Empêche une chaîne de fermer prématurément la balise <script> ou <style> qui l'entoure. */
const escapeTag = (code: string, tag: 'script' | 'style') =>
  code.replace(new RegExp(`</${tag}`, 'gi'), `<\\/${tag}`);

const fileFor = (files: Files, ref: string) => {
  const name = ref.replace(/^\.?\//, '');
  return files[`/${name}`];
};

/** Insère `html` juste après <head> (ou en tête du document s'il n'y en a pas). */
function injectInHead(doc: string, html: string) {
  if (/<head[^>]*>/i.test(doc)) return doc.replace(/<head[^>]*>/i, (m) => `${m}\n${html}`);
  return html + doc;
}

/** Playground HTML/CSS/JS : on intègre les fichiers locaux directement dans index.html. */
export function buildStaticPreview(files: Files, id: string): string {
  let doc = files['/index.html'] ?? '<!DOCTYPE html><html><head></head><body></body></html>';

  // <link rel="stylesheet" href="styles.css"> → <style>…</style>
  doc = doc.replace(/<link\b[^>]*\bhref=["']([^"']+)["'][^>]*>/gi, (tag, href) => {
    if (!/stylesheet/i.test(tag)) return tag;
    const css = fileFor(files, href);
    return css === undefined ? tag : `<style>\n${escapeTag(css, 'style')}\n</style>`;
  });

  // <script src="script.js"></script> → <script>…</script>
  doc = doc.replace(
    /<script\b([^>]*)\bsrc=["']([^"']+)["']([^>]*)>\s*<\/script>/gi,
    (tag, before, src, after) => {
      const js = fileFor(files, src);
      if (js === undefined) return tag;
      // sourceURL : les erreurs indiquent « script.js, ligne N » et non la ligne du document assemblé
      const name = src.replace(/^\.?\//, '');
      return `<script${before}${after}>${escapeTag(js, 'script')}\n//# sourceURL=${name}\n</script>`;
    },
  );

  return injectInHead(doc, prelude(id));
}

/** Playground React : App.js compilé (JSX → JS) dans la page, React chargé depuis esm.sh. */
export async function buildReactPreview(files: Files, id: string): Promise<string> {
  const { transform } = await import('sucrase');
  const source = files['/App.js'] ?? files['/App.jsx'] ?? '';
  const css = files['/styles.css'] ?? '';

  let code: string;
  try {
    code = transform(source, {
      transforms: ['jsx'],
      jsxRuntime: 'automatic',
      production: true,
    }).code;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    code = `throw new SyntaxError(${JSON.stringify(`App.js : ${message}`)});`;
  }

  const importMap = {
    imports: {
      react: `https://esm.sh/react@${REACT_VERSION}`,
      'react/jsx-runtime': `https://esm.sh/react@${REACT_VERSION}/jsx-runtime`,
      'react-dom': `https://esm.sh/react-dom@${REACT_VERSION}?deps=react@${REACT_VERSION}`,
      'react-dom/client': `https://esm.sh/react-dom@${REACT_VERSION}/client?deps=react@${REACT_VERSION}`,
    },
  };

  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
${prelude(id)}
<style>
  body { font-family: system-ui, sans-serif; margin: 1rem; color: #1f2937; }
</style>
<style>${escapeTag(css, 'style')}</style>
<script type="importmap">${JSON.stringify(importMap)}</script>
</head>
<body>
<div id="root"></div>
<script type="module">
  const code = ${escapeTag(JSON.stringify(code), 'script')};
  try {
    const url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
    const [{ default: App }, { createRoot }, { createElement }] = await Promise.all([
      import(url),
      import('react-dom/client'),
      import('react'),
    ]);
    if (typeof App !== 'function') throw new Error('App.js doit exporter un composant par défaut (export default function App…)');
    createRoot(document.getElementById('root')).render(createElement(App));
  } catch (err) {
    console.error(err);
    document.getElementById('root').innerHTML =
      '<pre style="color:#b91c1c;white-space:pre-wrap">' + String(err?.message ?? err).replace(/</g, '&lt;') + '</pre>';
  }
</script>
</body>
</html>`;
}

/**
 * Ouvre le code dans CodeSandbox (choix volontaire de l'étudiant) :
 * envoi d'un formulaire à l'API publique « define ».
 */
export async function openInCodeSandbox(files: Files, template: 'static' | 'react') {
  const { compressToBase64 } = await import('lz-string');
  const sandboxFiles: Record<string, { content: string }> = {};
  for (const [path, content] of Object.entries(files)) {
    sandboxFiles[path.replace(/^\//, '')] = { content };
  }
  if (template === 'react') {
    sandboxFiles['index.js'] = {
      content: `import { createRoot } from 'react-dom/client';\nimport App from './App';\n\ncreateRoot(document.getElementById('root')).render(<App />);\n`,
    };
    sandboxFiles['public/index.html'] = { content: '<div id="root"></div>' };
    sandboxFiles['package.json'] = {
      content: JSON.stringify({
        main: 'index.js',
        dependencies: { react: REACT_VERSION, 'react-dom': REACT_VERSION, 'react-scripts': '5.0.1' },
      }),
    };
  }

  const form = document.createElement('form');
  form.method = 'POST';
  form.action = 'https://codesandbox.io/api/v1/sandboxes/define';
  form.target = '_blank';
  const add = (name: string, value: string) => {
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = name;
    input.value = value;
    form.appendChild(input);
  };
  const parameters = compressToBase64(
    JSON.stringify({ files: sandboxFiles, template: template === 'react' ? 'create-react-app' : 'static' }),
  )
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  add('parameters', parameters);
  add('query', `file=/${template === 'react' ? 'App.js' : 'index.html'}`);
  document.body.appendChild(form);
  form.submit();
  form.remove();
}
