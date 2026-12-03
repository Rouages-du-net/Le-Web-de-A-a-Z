// Construction de l'aperçu d'un playground, entièrement dans le navigateur.
// Le résultat est un document HTML complet affiché dans une iframe `srcdoc`
// sandboxée (origine opaque : le code de l'étudiant ne peut pas toucher au livre).

export type Files = Record<string, string>;

import sfcRuntime from './sfc-runtime.js?raw';

/** Versions de React chargées depuis esm.sh pour les playgrounds React. */
const REACT_VERSION = '19.1.0';
/** Vue et Svelte : runtime et compilateur, chargés depuis esm.sh par l'aperçu (iframe). */
const VUE_VERSION = '3.5.45';
const SVELTE_VERSION = '5.57.3';
/** sucrase dans l'iframe (TypeScript des fichiers Vue/Svelte), même version que le livre. */
const SUCRASE_VERSION = '3.35.1';

export type SfcFramework = 'vue' | 'svelte';

/**
 * Importmap des playgrounds Vue et Svelte. Une entrée ne coûte rien tant qu'aucun module
 * ne l'importe : le compilateur Vue n'est téléchargé que s'il y a un fichier .vue, etc.
 */
function sfcImportMap(framework: SfcFramework) {
  const imports: Record<string, string> =
    framework === 'vue'
      ? {
          // build « navigateur » autonome, en mode développement : avertissements utiles
          vue: `https://esm.sh/vue@${VUE_VERSION}/dist/vue.runtime.esm-browser.js`,
          // build navigateur du compilateur (celui du Vue SFC Playground officiel)
          '@vue/compiler-sfc': `https://esm.sh/@vue/compiler-sfc@${VUE_VERSION}/dist/compiler-sfc.esm-browser.js`,
        }
      : {
          // runtime non regroupé : svelte et svelte/internal/client partagent les mêmes modules
          svelte: `https://esm.sh/svelte@${SVELTE_VERSION}`,
          'svelte/compiler': `https://esm.sh/svelte@${SVELTE_VERSION}/compiler?bundle`,
          'svelte/': `https://esm.sh/svelte@${SVELTE_VERSION}/`,
        };
  imports.sucrase = `https://esm.sh/sucrase@${SUCRASE_VERSION}?bundle`;
  return { imports };
}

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
 * - fournit un localStorage en mémoire (absent dans une iframe à origine opaque) ;
 * - garde les liens « #ancre » dans l'aperçu (voir plus bas).
 */
function prelude(id: string) {
  return `<script>
(() => {
  const ID = ${JSON.stringify(id)};
  // Affichage lisible des valeurs, y compris Map et Set (que JSON.stringify montre comme {})
  const show = (v, depth = 0) => {
    if (typeof v === 'string') return depth ? JSON.stringify(v) : v;
    if (v === null || typeof v !== 'object') return typeof v === 'function' ? 'ƒ ' + (v.name || 'anonyme') + '()' : String(v);
    if (v instanceof Error) return v.name + ': ' + v.message;
    if (typeof Element !== 'undefined' && v instanceof Element) return v.outerHTML.slice(0, 300);
    if (depth > 3) return '…';
    if (v instanceof Map) return 'Map(' + v.size + ') {' + [...v].map(([k, x]) => ' ' + show(k, depth + 1) + ' => ' + show(x, depth + 1)).join(',') + ' }';
    if (v instanceof Set) return 'Set(' + v.size + ') {' + [...v].map((x) => ' ' + show(x, depth + 1)).join(',') + ' }';
    if (Array.isArray(v)) return '[' + v.map((x) => show(x, depth + 1)).join(', ') + ']';
    try {
      const entries = Object.entries(v).map(([k, x]) => k + ': ' + show(x, depth + 1));
      const flat = '{ ' + entries.join(', ') + ' }';
      return flat.length <= 80 || depth ? flat : '{\\n  ' + entries.join(',\\n  ') + '\\n}';
    } catch { return String(v); }
  };
  const fmt = (v) => show(v);
  const send = (level, args) => {
    try {
      parent.postMessage({ source: ${JSON.stringify(CONSOLE_SOURCE)}, id: ID, level, args: args.map(fmt) }, '*');
    } catch {}
  };
  for (const level of ['log', 'info', 'warn', 'error']) {
    const original = console[level].bind(console);
    console[level] = (...args) => { send(level, args); original(...args); };
  }
  // console.assert : n'affiche rien si la condition est vraie, une erreur sinon
  const originalAssert = console.assert.bind(console);
  console.assert = (condition, ...args) => {
    if (!condition) send('error', ['Assertion échouée' + (args.length ? ' : ' : ''), ...args]);
    originalAssert(condition, ...args);
  };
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
  // Dans une iframe srcdoc, href="#x" se résout par rapport à l'adresse de la page du livre :
  // un clic ferait naviguer l'aperçu hors du playground. On change plutôt location.hash
  // (about:srcdoc#x), ce qui fait défiler vers l'ancre et déclenche hashchange.
  addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const lien = e.target instanceof Element ? e.target.closest('a[href^="#"]') : null;
    if (!lien || lien.target) return;
    e.preventDefault();
    location.hash = lien.getAttribute('href');
  });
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

const isTypeScript = (path: string) => /\.tsx?$/.test(path);

/** Fichier d'entrée d'un playground React (TypeScript accepté). */
export const reactEntry = (files: Files) =>
  ['/App.tsx', '/App.ts', '/App.jsx', '/App.js'].find((f) => f in files) ?? '/App.js';

/** Retire les types TypeScript (et compile le JSX si demandé), sans vérifier les types. */
async function compile(source: string, path: string, jsx: boolean) {
  const { transform } = await import('sucrase');
  const transforms: ('jsx' | 'typescript')[] = [];
  if (isTypeScript(path)) transforms.push('typescript');
  if (jsx) transforms.push('jsx');
  return transform(source, {
    transforms,
    jsxRuntime: 'automatic',
    production: true,
    // garder ?., ??, champs de classe… tels quels (navigateurs actuels) : code lisible à l'export
    disableESTransforms: true,
    filePath: path,
  }).code;
}

/**
 * Playground HTML/CSS/JS : on intègre les fichiers locaux directement dans index.html.
 * Un <script src="script.ts"> est accepté : les types sont retirés avant exécution.
 */
export async function buildStaticPreview(files: Files, id: string): Promise<string> {
  let doc = files['/index.html'] ?? '<!DOCTYPE html><html><head></head><body></body></html>';

  // <link rel="stylesheet" href="styles.css"> → <style>…</style>
  doc = doc.replace(/<link\b[^>]*\bhref=["']([^"']+)["'][^>]*>/gi, (tag, href) => {
    if (!/stylesheet/i.test(tag)) return tag;
    const css = fileFor(files, href);
    return css === undefined ? tag : `<style>\n${escapeTag(css, 'style')}\n</style>`;
  });

  // <script src="script.js"></script> → <script>…</script>
  const scriptTag = /<script\b([^>]*)\bsrc=["']([^"']+)["']([^>]*)>\s*<\/script>/gi;
  const replacements = new Map<string, string>();
  for (const [tag, before, src, after] of doc.matchAll(scriptTag)) {
    let js = fileFor(files, src);
    if (js === undefined) continue;
    const name = src.replace(/^\.?\//, '');
    if (isTypeScript(name)) {
      try {
        js = await compile(js, name, false);
      } catch (err) {
        const message = (err instanceof Error ? err.message : String(err)).replace(/^Error transforming \S+: /, '');
        js = `console.error(${JSON.stringify(`SyntaxError: ${name} : ${message}`)});`;
      }
    }
    // sourceURL : les erreurs indiquent « script.js, ligne N » et non la ligne du document assemblé
    replacements.set(tag, `<script${before}${after}>${escapeTag(js, 'script')}\n//# sourceURL=${name}\n</script>`);
  }
  doc = doc.replace(scriptTag, (tag) => replacements.get(tag) ?? tag);

  return injectInHead(doc, prelude(id));
}

/**
 * Playground React : App.js / App.jsx / App.tsx compilé dans la page
 * (JSX → JS, types TypeScript retirés sans vérification), React chargé depuis esm.sh.
 */
export async function buildReactPreview(files: Files, id: string): Promise<string> {
  const entry = reactEntry(files);
  const name = entry.slice(1);
  const source = files[entry] ?? '';
  const css = files['/styles.css'] ?? '';

  let code: string;
  try {
    code = await compile(source, entry, true);
  } catch (err) {
    const message = (err instanceof Error ? err.message : String(err)).replace(/^Error transforming \S+: /, '');
    code = `throw new SyntaxError(${JSON.stringify(`${name} : ${message}`)});`;
  }
  code += `\n//# sourceURL=${name}`;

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
    if (typeof App !== 'function') throw new Error(${JSON.stringify(name)} + ' doit exporter un composant par défaut (export default function App…)');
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

/** Fichier d'entrée d'un playground Vue ou Svelte. */
export const sfcEntry = (framework: SfcFramework) => (framework === 'vue' ? '/App.vue' : '/App.svelte');

/**
 * Playground Vue (App.vue) ou Svelte (App.svelte) : la compilation a lieu dans l'iframe,
 * par sfc-runtime.js, avec le compilateur officiel chargé depuis esm.sh.
 */
export function buildSfcPreview(files: Files, id: string, framework: SfcFramework): string {
  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
${prelude(id)}
<style>
  body { font-family: system-ui, sans-serif; margin: 1rem; color: #1f2937; }
</style>
<script type="importmap">${JSON.stringify(sfcImportMap(framework))}</script>
</head>
<body>
<div id="app"></div>
<script type="module">
${escapeTag(sfcRuntime, 'script')}
runPlayground({
  framework: ${JSON.stringify(framework)},
  files: ${escapeTag(JSON.stringify(files), 'script')},
  root: document.getElementById('app'),
});
//# sourceURL=compilation-${framework}.js
</script>
</body>
</html>`;
}

/**
 * Ouvre le code dans CodeSandbox (choix volontaire de l'étudiant) :
 * envoi d'un formulaire à l'API publique « define ».
 */
export async function openInCodeSandbox(files: Files, template: 'static' | 'react' | SfcFramework) {
  const { compressToBase64 } = await import('lz-string');
  const sandboxFiles: Record<string, { content: string }> = {};
  for (const [path, content] of Object.entries(files)) {
    sandboxFiles[path.replace(/^\//, '')] = { content };
  }
  const entry =
    template === 'react' ? reactEntry(files) : template === 'vue' || template === 'svelte' ? sfcEntry(template) : '/index.html';
  if (template === 'static') {
    // Le modèle « static » de CodeSandbox sert les fichiers tels quels : un navigateur
    // n'exécute pas script.ts. On ajoute la version JavaScript (types retirés, comme dans
    // l'aperçu) et index.html la charge ; le .ts reste là pour la lecture.
    let html = files['/index.html'] ?? '';
    for (const [tag, src] of html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+\.tsx?)["'][^>]*>/gi)) {
      const source = fileFor(files, src);
      if (source === undefined) continue;
      const nom = src.replace(/^\.?\//, '');
      const nomJs = nom.replace(/\.tsx?$/, '.js');
      let js: string;
      try {
        js = await compile(source, nom, false);
      } catch {
        continue; // code invalide : on laisse le .ts, CodeSandbox montrera le fichier
      }
      sandboxFiles[nomJs] = { content: `// Généré depuis ${nom} : types TypeScript retirés, rien d'autre ne change.\n${js}` };
      html = html.replace(tag, tag.replace(src, src.replace(/\.tsx?$/, '.js')));
    }
    if (files['/index.html'] !== undefined) sandboxFiles['index.html'] = { content: html };
  }
  if (template === 'react') {
    // Même principe que l'aperçu : page statique, React depuis esm.sh (importmap),
    // App compilé par sucrase (JSX + types retirés). Pas de Create React App (déprécié).
    const nom = entry.slice(1);
    let app: string;
    try {
      app = await compile(files[entry] ?? '', entry, true);
    } catch (err) {
      const message = (err instanceof Error ? err.message : String(err)).replace(/^Error transforming \S+: /, '');
      app = `throw new SyntaxError(${JSON.stringify(`${nom} : ${message}`)});`;
    }
    sandboxFiles['App.js'] = {
      content: `// Généré depuis ${nom} : JSX compilé et types retirés, rien d'autre ne change.\n${app}`,
    };
    sandboxFiles['main.js'] = {
      content: `import { createElement } from 'react';\nimport { createRoot } from 'react-dom/client';\nimport App from './App.js';\n\ncreateRoot(document.getElementById('root')).render(createElement(App));\n`,
    };
    const importMap = {
      imports: {
        react: `https://esm.sh/react@${REACT_VERSION}`,
        'react/jsx-runtime': `https://esm.sh/react@${REACT_VERSION}/jsx-runtime`,
        'react-dom': `https://esm.sh/react-dom@${REACT_VERSION}?deps=react@${REACT_VERSION}`,
        'react-dom/client': `https://esm.sh/react-dom@${REACT_VERSION}/client?deps=react@${REACT_VERSION}`,
      },
    };
    sandboxFiles['index.html'] = {
      content: `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${nom}</title>
  <style>body { font-family: system-ui, sans-serif; margin: 1rem; color: #1f2937; }</style>
${files['/styles.css'] !== undefined ? '  <link rel="stylesheet" href="styles.css">\n' : ''}  <script type="importmap">${JSON.stringify(importMap, null, 2)}</script>
</head>
<body>
  <div id="root"></div>
  <script type="module" src="main.js"></script>
</body>
</html>
`,
    };
  }

  if (template === 'vue' || template === 'svelte') {
    // Comme l'aperçu : page statique qui compile les fichiers .vue / .svelte dans le navigateur
    // (loader.js = sfc-runtime.js). Les fichiers restent modifiables : il suffit de recharger.
    const nom = template === 'vue' ? 'Vue' : 'Svelte';
    sandboxFiles['loader.js'] = {
      content: `// Compile et monte ${entry.slice(1)} dans le navigateur (${nom}, compilateur officiel depuis esm.sh).
// Généré par « Le Web de A à Z » : ne modifiez que vos propres fichiers, puis rechargez l'aperçu.
${sfcRuntime}
const fichiers = ${JSON.stringify(Object.keys(files))};
const files = Object.fromEntries(
  await Promise.all(fichiers.map(async (f) => [f, await (await fetch('.' + f)).text()])),
);
runPlayground({ framework: ${JSON.stringify(template)}, files, root: document.getElementById('app') });
`,
    };
    sandboxFiles['index.html'] = {
      content: `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${entry.slice(1)}</title>
  <style>body { font-family: system-ui, sans-serif; margin: 1rem; color: #1f2937; }</style>
  <script type="importmap">${JSON.stringify(sfcImportMap(template), null, 2)}</script>
</head>
<body>
  <div id="app"></div>
  <script type="module" src="loader.js"></script>
</body>
</html>
`,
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
    JSON.stringify({ files: sandboxFiles, template: 'static' }),
  )
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  add('parameters', parameters);
  add('query', `file=${template === 'static' ? '/index.html' : entry}`);
  document.body.appendChild(form);
  form.submit();
  form.remove();
}
