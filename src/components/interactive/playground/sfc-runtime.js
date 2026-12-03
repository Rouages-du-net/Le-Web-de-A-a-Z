// Compilation et exécution de composants Vue (.vue) et Svelte (.svelte), dans le navigateur.
//
// Ce fichier est injecté tel quel (import « ?raw ») dans l'aperçu du playground, et exporté
// sous le nom loader.js vers CodeSandbox. Il s'exécute donc dans l'iframe (ou la sandbox),
// jamais dans la page du livre. Les compilateurs et les runtimes sont résolus par l'importmap
// de la page qui l'inclut (versions figées dans preview.ts) :
//   vue, @vue/compiler-sfc, svelte, svelte/…, sucrase (types TypeScript retirés).
// Un compilateur n'est téléchargé que si un fichier en a besoin.
//
// Pas de dépendance, pas d'export : la page appelle runPlayground({ framework, files, root }).

/* eslint-disable */
async function runPlayground({ framework, files, root }) {
  const entry = framework === 'vue' ? '/App.vue' : '/App.svelte';
  const modules = new Map(); // chemin → Promise<URL blob du module compilé>
  let vueCompiler;
  let svelteCompiler;
  let sucrase;

  /** Erreur de compilation lisible : « App.vue, ligne 4 : message » + extrait. */
  class CompileError extends Error {
    constructor(file, message, line, frame) {
      super(`Erreur de compilation : ${file}${line ? `, ligne ${line}` : ''}\n${message}${frame ? `\n${frame}` : ''}`);
      this.name = 'CompileError';
    }
  }

  const hash = (s) => {
    let h = 5381;
    for (let i = 0; i < s.length; i++) h = (h * 33) ^ s.charCodeAt(i);
    return (h >>> 0).toString(16).padStart(8, '0');
  };

  const addStyle = (css, file) => {
    const style = document.createElement('style');
    style.dataset.fichier = file;
    style.textContent = css;
    document.head.appendChild(style);
  };

  /** Retire les types TypeScript (sans les vérifier), comme le reste des playgrounds. */
  const stripTypes = async (code, file) => {
    sucrase ??= await import('sucrase');
    try {
      return sucrase.transform(code, { transforms: ['typescript'], disableESTransforms: true, filePath: file }).code;
    } catch (err) {
      const message = String(err?.message ?? err).replace(/^Error transforming \S+: /, '');
      throw new CompileError(file, message);
    }
  };

  /** Chemin d'un import relatif (« ./Header.vue », « ./theme ») parmi les fichiers du playground. */
  const resolve = (from, spec) => {
    const parts = (from.slice(0, from.lastIndexOf('/') + 1) + spec).split('/');
    const out = [];
    for (const p of parts) {
      if (p === '' || p === '.') continue;
      if (p === '..') out.pop();
      else out.push(p);
    }
    const base = '/' + out.join('/');
    for (const ext of ['', '.ts', '.js', '.svelte.ts', '.svelte.js', '/index.ts', '/index.js']) {
      if (base + ext in files) return base + ext;
    }
    throw new Error(`${from.slice(1)} : fichier introuvable pour l'import « ${spec} »`);
  };

  /** Remplace les imports relatifs par l'URL du module compilé correspondant. */
  const linkImports = async (code, from, chain) => {
    const re = /(\bfrom\s*|\bimport\s*\(?\s*)(['"])(\.\.?\/[^'"]*)\2/g;
    const urls = new Map();
    for (const [, , , spec] of code.matchAll(re)) {
      if (!urls.has(spec)) urls.set(spec, await load(resolve(from, spec), chain));
    }
    return code.replace(re, (_, before, quote, spec) => `${before}${quote}${urls.get(spec)}${quote}`);
  };

  async function compileVue(source, path) {
    vueCompiler ??= await import('@vue/compiler-sfc');
    const { parse, compileScript, compileTemplate, compileStyle } = vueCompiler;
    const file = path.slice(1);
    const { descriptor, errors } = parse(source, { filename: file });
    if (errors.length) {
      const e = errors[0];
      throw new CompileError(file, e.message, e.loc?.start.line);
    }
    const id = hash(path);
    const scoped = descriptor.styles.some((s) => s.scoped);
    const script = descriptor.scriptSetup ?? descriptor.script;
    const lang = script?.lang;
    if (lang && lang !== 'ts' && lang !== 'js') throw new CompileError(file, `<script lang="${lang}"> n'est pas pris en charge (js ou ts).`);
    // Fichiers lus par compileScript pour résoudre les types importés (defineProps<Props>())
    const fs = {
      fileExists: (f) => ('/' + f.replace(/^\.?\//, '')) in files,
      readFile: (f) => files['/' + f.replace(/^\.?\//, '')],
    };

    let code = '';
    let bindings;
    try {
      if (script) {
        const compiled = compileScript(descriptor, { id, inlineTemplate: true, genDefaultAs: '__sfc__', fs });
        code += compiled.content;
        bindings = compiled.bindings;
      } else {
        code += 'const __sfc__ = {};';
      }
      // Template compilé à part quand il n'est pas intégré au <script setup>
      if (descriptor.template && !descriptor.scriptSetup) {
        const t = compileTemplate({
          source: descriptor.template.content,
          filename: file,
          id,
          scoped,
          compilerOptions: { bindingMetadata: bindings, expressionPlugins: lang === 'ts' ? ['typescript'] : undefined },
        });
        if (t.errors.length) {
          const e = t.errors[0];
          throw typeof e === 'string' ? new CompileError(file, e) : new CompileError(file, e.message, e.loc && descriptor.template.loc.start.line + e.loc.start.line - 1);
        }
        code += `\n${t.code.replace(/\nexport (function|const) (render|ssrRender)/, '\n$1 render')}\n__sfc__.render = render;`;
      }
    } catch (err) {
      if (err instanceof CompileError) throw err;
      const line = err?.loc?.start?.line;
      // compileScript ajoute un extrait du code au message : on le garde tel quel
      throw new CompileError(file, String(err?.message ?? err), line);
    }
    if (scoped) code += `\n__sfc__.__scopeId = ${JSON.stringify(`data-v-${id}`)};`;
    code += `\n__sfc__.__file = ${JSON.stringify(file)};\nexport default __sfc__;`;
    if (lang === 'ts') code = await stripTypes(code, `${file}.ts`);

    for (const style of descriptor.styles) {
      if (style.lang && style.lang !== 'css') {
        console.warn(`${file} : <style lang="${style.lang}"> n'est pas pris en charge dans le playground (CSS seulement).`);
        continue;
      }
      if (style.module) console.warn(`${file} : <style module> n'est pas pris en charge dans le playground.`);
      const css = compileStyle({ source: style.content, filename: file, id, scoped: style.scoped });
      if (css.errors.length) throw new CompileError(file, String(css.errors[0]?.message ?? css.errors[0]), style.loc.start.line);
      addStyle(css.code, file);
    }
    return code;
  }

  const svelteError = (file, err) => {
    if (err?.name !== 'CompileError' && !err?.start) return err;
    // Le message de Svelte se termine par un lien vers la documentation de l'erreur
    return new CompileError(file, String(err.message).replace(/\s+$/, ''), err.start?.line, err.frame);
  };

  async function compileSvelte(source, path) {
    svelteCompiler ??= await import('svelte/compiler');
    const file = path.slice(1);
    try {
      const result = svelteCompiler.compile(source, { filename: file, generate: 'client', dev: true, css: 'injected' });
      for (const w of result.warnings) {
        console.warn(`${file}${w.start ? `, ligne ${w.start.line}` : ''} : ${w.message}`);
      }
      return result.js.code;
    } catch (err) {
      throw svelteError(file, err);
    }
  }

  /** Module .svelte.ts / .svelte.js : runes ($state…) en dehors d'un composant. */
  async function compileSvelteModule(source, path) {
    svelteCompiler ??= await import('svelte/compiler');
    const file = path.slice(1);
    const js = path.endsWith('.ts') ? await stripTypes(source, file) : source;
    try {
      return svelteCompiler.compileModule(js, { filename: file, generate: 'client', dev: true }).js.code;
    } catch (err) {
      throw svelteError(file, err);
    }
  }

  async function build(path, chain) {
    const source = files[path];
    let code;
    if (path.endsWith('.vue')) code = await compileVue(source, path);
    else if (path.endsWith('.svelte')) code = await compileSvelte(source, path);
    else if (/\.svelte\.(ts|js)$/.test(path)) code = await compileSvelteModule(source, path);
    else if (path.endsWith('.ts')) code = await stripTypes(source, path.slice(1));
    else if (path.endsWith('.css')) {
      if (path !== '/styles.css') addStyle(source, path.slice(1)); // styles.css : déjà ajouté
      code = '';
    } else if (path.endsWith('.json')) code = `export default ${source};`;
    else code = source;
    code = await linkImports(code, path, chain);
    // Les numéros de ligne d'une erreur d'exécution désignent le code compilé (App.vue.js)
    code += `\n//# sourceURL=${path.slice(1)}${/\.(vue|svelte|ts)$/.test(path) ? '.js' : ''}`;
    return URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
  }

  function load(path, chain = []) {
    if (chain.includes(path)) {
      throw new Error(`Import circulaire : ${[...chain, path].map((p) => p.slice(1)).join(' → ')}`);
    }
    if (!modules.has(path)) modules.set(path, build(path, [...chain, path]));
    return modules.get(path);
  }

  try {
    if (!(entry in files)) throw new Error(`Le playground doit contenir ${entry.slice(1)}.`);
    if ('/styles.css' in files) addStyle(files['/styles.css'], 'styles.css');
    if (framework === 'vue') {
      // La build de développement de Vue (avertissements utiles) annonce qu'elle l'est :
      // message sans intérêt dans la console du playground.
      const info = console.info;
      console.info = (...args) => /development build of Vue/.test(String(args[0])) || info(...args);
      await import('vue').finally(() => (console.info = info));
    }
    const { default: App } = await import(await load(entry));
    if (framework === 'vue') {
      const { createApp } = await import('vue');
      createApp(App).mount(root);
    } else {
      const { mount } = await import('svelte');
      mount(App, { target: root });
    }
  } catch (err) {
    console.error(err instanceof CompileError ? err.message : err);
    const pre = document.createElement('pre');
    pre.style.cssText = 'color:#b91c1c;white-space:pre-wrap;font-size:14px';
    pre.textContent = String(err?.message ?? err);
    root.replaceChildren(pre);
  }
}
