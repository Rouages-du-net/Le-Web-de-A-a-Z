// Vérification rapide de pages MDX, sans build complet.
// Usage : node scripts/check-mdx.mjs src/content/docs/chemin/page.mdx [...]
// - compile chaque page avec MDX (syntaxe) ;
// - vérifie que les imports '@/…' existent ;
// - vérifie que chaque `code.xxx` utilisé est exporté par le module src/code correspondant ;
// - signale le code multiligne écrit directement dans un attribut (indentation perdue par MDX).
import fs from 'node:fs';
import path from 'node:path';
import { compile } from '@mdx-js/mdx';

const files = process.argv.slice(2);
let failures = 0;
const fail = (file, msg) => {
  failures++;
  console.error(`✗ ${file} : ${msg}`);
};

const resolveAlias = (spec) => {
  const base = path.join('src', spec.slice(2));
  return ['', '.ts', '.tsx', '.astro', '.mdx', '.js'].map((e) => base + e).find((p) => fs.existsSync(p));
};

for (const file of files) {
  const src = fs.readFileSync(file, 'utf8');
  try {
    await compile(src);
  } catch (err) {
    fail(file, `MDX invalide — ${err.message}`);
    continue;
  }

  const imports = [...src.matchAll(/^import\s+(.+?)\s+from\s+'(@\/[^']+)';/gm)];
  let codeModule = null;
  for (const [, what, spec] of imports) {
    const resolved = resolveAlias(spec);
    if (!resolved) fail(file, `import introuvable : ${spec}`);
    if (/\*\s+as\s+code/.test(what)) codeModule = resolved;
  }

  const used = [...new Set([...src.matchAll(/\bcode\.(\w+)/g)].map((m) => m[1]))];
  if (used.length && !codeModule) fail(file, "utilise code.xxx sans `import * as code from '@/code/…'`");
  if (codeModule) {
    const mod = fs.readFileSync(codeModule, 'utf8');
    const exported = new Set([...mod.matchAll(/export const (\w+)/g)].map((m) => m[1]));
    for (const name of used) if (!exported.has(name)) fail(file, `code.${name} n'est pas exporté par ${codeModule}`);
  }

  if (/=\{\s*`[^`]*\n/.test(src) || /=\{\{\s*\n\s*'\/[^']+':\s*`/.test(src)) {
    fail(file, 'code multiligne dans un attribut JSX : le déplacer dans src/code/');
  }
  if (!/^---\n(?:[\s\S]*?\n)?title:/.test(src)) fail(file, 'frontmatter sans title');
}

if (failures) {
  console.error(`\n${failures} problème(s).`);
  process.exit(1);
}
console.log(`✓ ${files.length} page(s) OK`);
