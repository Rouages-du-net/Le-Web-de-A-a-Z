// Contenu complet des <PredictionQuiz> d'une page MDX : code, question, options, explication.
// Sert au test de positionnement (src/components/progress/positionnement.ts), qui réutilise les
// quiz des chapitres sans les recopier. Le découpage (quelles balises comptent, dans quel ordre)
// est celui de quiz-index.mjs : rang et identifiant sont donc toujours les mêmes.
//
// Les props sont lues dans le source du livre, au build : chaînes "…" (entités HTML décodées comme
// en JSX) ou expressions {…}, évaluées avec les modules `import * as nom from '@/code/…'` de la page.

import { extractQuizzes, positionsQuiz } from './quiz-index.mjs';

const ENTITES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0' };
const decoder = (s) => s.replace(/&(amp|lt|gt|quot|apos|nbsp);/g, (_, e) => ENTITES[e]);

/** Index juste après l'accolade fermante de l'expression ouverte en `debut` (source[debut] === '{'). */
function finExpression(source, debut) {
  let profondeur = 0;
  for (let i = debut; i < source.length; i++) {
    const c = source[i];
    if (c === '"' || c === "'" || c === '`') {
      // chaîne : on saute jusqu'au même délimiteur (un `${…}` imbriqué dans un gabarit n'est pas géré)
      for (i++; i < source.length && source[i] !== c; i++) if (source[i] === '\\') i++;
    } else if (c === '{') profondeur++;
    else if (c === '}' && --profondeur === 0) return i + 1;
  }
  throw new Error('expression non fermée');
}

/** Props d'une balise dont le nom se termine en `position` : { nom: { chaine } | { expression } }. */
function lireProps(source, position) {
  const props = {};
  let i = position;
  for (;;) {
    while (/\s/.test(source[i])) i++;
    if (i >= source.length) throw new Error('balise non fermée');
    if (source[i] === '>' || source.startsWith('/>', i)) return props;
    const nom = /^[\w:-]+/.exec(source.slice(i, i + 80))?.[0];
    if (!nom) throw new Error(`prop illisible : « ${source.slice(i, i + 30)} »`);
    i += nom.length;
    if (source[i] !== '=') {
      props[nom] = { expression: 'true' };
      continue;
    }
    i++;
    if (source[i] === '{') {
      const fin = finExpression(source, i);
      props[nom] = { expression: source.slice(i + 1, fin - 1) };
      i = fin;
    } else {
      const fin = source.indexOf(source[i], i + 1);
      props[nom] = { chaine: decoder(source.slice(i + 1, fin)) };
      i = fin + 1;
    }
  }
}

/** Modules `import * as nom from '@/code/…'` d'une page : { nom: 'code/…' } (sans extension). */
export function modulesCode(source) {
  return Object.fromEntries(
    [...source.matchAll(/^import \* as (\w+) from ['"]@\/(code\/[^'"]+?)(?:\.ts)?['"]/gm)].map((m) => [m[1], m[2]]),
  );
}

/**
 * Tous les quiz d'une page : `{ index, id, code, question, options, explanation }`, dans l'ordre.
 * `modules` : { nom local: module chargé }, pour les `code={nom.export}`. Lève une erreur si un quiz
 * n'a pas la forme attendue (au moins deux options, une seule bonne réponse).
 */
export function lireQuiz(source, modules = {}) {
  const positions = positionsQuiz(source);
  return extractQuizzes(source).map(({ index, id }) => {
    try {
      const props = lireProps(source, positions[index]);
      const valeur = (nom) => {
        const p = props[nom];
        if (!p) return undefined;
        if ('chaine' in p) return p.chaine;
        // source du livre, évalué au build seulement (jamais dans le navigateur)
        return new Function(...Object.keys(modules), `return (${p.expression});`)(...Object.values(modules));
      };
      const quiz = {
        index,
        id,
        code: valeur('code'),
        question: valeur('question'),
        options: valeur('options'),
        explanation: valeur('explanation'),
      };
      for (const nom of ['code', 'question', 'explanation']) {
        if (typeof quiz[nom] !== 'string' || !quiz[nom].trim()) throw new Error(`prop « ${nom} » absente ou vide`);
      }
      if (!Array.isArray(quiz.options) || quiz.options.length < 2) throw new Error('moins de deux options');
      const justes = quiz.options.filter((o) => o.correct).length;
      if (justes !== 1) throw new Error(`${justes} bonne(s) réponse(s) au lieu d'une`);
      return quiz;
    } catch (e) {
      throw new Error(`quiz ${id ?? `n° ${index}`} : ${e.message}`);
    }
  });
}
