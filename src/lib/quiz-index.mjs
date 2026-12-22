// Numérotation des <PredictionQuiz> d'une page MDX (au build).
//
// Chaque quiz reçoit la prop `quizIndex` = son rang dans le fichier (0, 1, 2…), dans l'ordre
// du document. Le composant s'en sert pour identifier la réponse enregistrée (chemin de page
// + rang), indépendamment du texte de la question. Une prop `id` explicite reste prioritaire.
// Compromis : insérer un quiz avant un autre décale les rangs suivants ; pour figer un quiz,
// lui donner un `id`.
//
// Pourquoi une transformation du source plutôt qu'un plugin remark : Astro 7 compile le MDX
// avec Sätteri, qui n'exécute pas les plugins remark (il faudrait installer et configurer
// @astrojs/markdown-remark). Le même découpage sert à compter les quiz d'une page
// (ProgressDashboard.astro) : rang et total sont donc toujours cohérents.
//
// Règle : une balise `<PredictionQuiz` compte si elle ouvre une ligne (espaces permis),
// hors bloc de code délimité (``` ou ~~~). C'est ainsi que les quiz sont écrits dans le livre ;
// une mention dans un bloc de code ou du code en ligne n'est pas comptée.

const TAG = /^([ \t]*)<PredictionQuiz(?=[\s/>]|$)/;
const FENCE = /^ {0,3}(`{3,}|~{3,})/;

/** Positions (index dans `source`) juste après chaque `<PredictionQuiz` retenu. */
export function positionsQuiz(source) {
  const positions = [];
  let fence = null;
  let offset = 0;
  for (const line of source.split('\n')) {
    const f = FENCE.exec(line);
    if (fence) {
      if (f && f[1][0] === fence[0] && f[1].length >= fence.length && !line.slice(f[0].length).trim()) {
        fence = null;
      }
    } else if (f) {
      fence = f[1];
    } else {
      const m = TAG.exec(line);
      if (m) positions.push(offset + m[0].length);
    }
    offset += line.length + 1;
  }
  return positions;
}

/** Nombre de quiz dans un source MDX. */
export function countQuizzes(source = '') {
  return positionsQuiz(source).length;
}

const ENTITIES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'", '&nbsp;': '\u00a0' };
const decode = (s) => s.replace(/&(?:amp|lt|gt|quot|apos|nbsp);/g, (e) => ENTITIES[e]);

/**
 * Métadonnées de chaque quiz d'un source MDX, dans l'ordre (même découpage que la numérotation) :
 * `{ index, id, question }`. `id` est la prop explicite si elle est écrite `id="…"`, `question`
 * le texte de la prop `question="…"` (chaîne vide si elle n'est pas une chaîne littérale).
 * Seules les props qui ouvrent une ligne de la balise (ou suivent `<PredictionQuiz`) sont lues,
 * jusqu'à la ligne qui ferme la balise : le texte des options n'est pas confondu avec une prop.
 */
export function extractQuizzes(source = '') {
  return positionsQuiz(source).map((pos, index) => {
    const rest = source.slice(pos);
    const end = rest.search(/\n[ \t]*\/?>[ \t]*(\n|$)/);
    const tag = end === -1 ? rest.slice(0, 4000) : rest.slice(0, end);
    const prop = (name) => {
      const m = new RegExp(`(?:^|\\n)[ \\t]*${name}="([^"]*)"|^[ \\t]+${name}="([^"]*)"`).exec(tag);
      return m ? decode(m[1] ?? m[2]) : '';
    };
    const id = prop('id');
    return { index, id: id || undefined, question: prop('question') };
  });
}

/** Injecte `quizIndex={n}` dans chaque `<PredictionQuiz` du source MDX. */
export function injectQuizIndex(source) {
  const positions = positionsQuiz(source);
  if (!positions.length) return source;
  let out = '';
  let last = 0;
  positions.forEach((pos, i) => {
    out += `${source.slice(last, pos)} quizIndex={${i}}`;
    last = pos;
  });
  return out + source.slice(last);
}

/** Plugin Vite (avant la compilation MDX) qui applique injectQuizIndex aux fichiers .mdx. */
export function quizIndexPlugin() {
  return {
    name: 'web-a-z:quiz-index',
    enforce: 'pre',
    transform(code, id) {
      if (!/\.mdx($|\?)/.test(id) || !code.includes('<PredictionQuiz')) return null;
      const next = injectQuizIndex(code);
      return next === code ? null : { code: next, map: null };
    },
  };
}
