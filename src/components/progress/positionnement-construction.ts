// Assemble les tests de positionnement à partir de la table et des pages du livre, et contrôle la
// table. Sans dépendance à Astro : le build (positionnement.ts) et les tests Node
// (scripts/test-progression.mjs) passent par le même code.
import { seancesParChapitre, type PageRef, type Question, type Test } from '@/lib/positionnement';
import type { TestPositionnement } from './positionnement-table';

export interface QuizPage {
  index: number;
  id?: string;
  code: string;
  question: string;
  options: { text: string; correct: boolean }[];
  explanation: string;
  ancre: string;
}

export interface PageLivre {
  titre: string;
  source: string;
  quiz: () => Promise<QuizPage[]>;
}

export const QUESTIONS_MIN = 10;
export const QUESTIONS_MAX = 15;

const semestreDe = (chemin: string) => Number(/^\/0(\d)-/.exec(chemin)?.[1] ?? NaN);

/** « /02-…/03-…/04-…/ » → « 2.3.4 » */
const numeroDe = (chemin: string) =>
  chemin
    .split('/')
    .filter(Boolean)
    .map((s) => Number.parseInt(s, 10))
    .join('.');

export async function construireTests(
  table: TestPositionnement[],
  lirePage: (chemin: string) => Promise<PageLivre | undefined>,
): Promise<Test[]> {
  const erreurs: string[] = [];
  const pages = new Map<string, Promise<PageLivre | undefined>>();
  const page = (chemin: string) => {
    if (!pages.has(chemin)) pages.set(chemin, lirePage(chemin));
    return pages.get(chemin)!;
  };
  const partieDe = (chemin: string) => `/${chemin.split('/')[1]}/`;

  const ref = async (chemin: string, ou: string): Promise<PageRef> => {
    const p = await page(chemin);
    if (!p) erreurs.push(`${ou} : page inconnue ${chemin}`);
    return { page: chemin, numero: numeroDe(chemin), titre: p?.titre ?? '' };
  };

  const tests: Test[] = [];
  for (const { entree, aussi, lignes } of table) {
    const test = `test S${entree}`;
    if (lignes.length < QUESTIONS_MIN || lignes.length > QUESTIONS_MAX) {
      erreurs.push(`${test} : ${lignes.length} questions (de ${QUESTIONS_MIN} à ${QUESTIONS_MAX} attendues)`);
    }
    const questions: Question[] = [];
    for (const l of lignes) {
      const ou = `${test}, « ${l.notion} »`;
      const [chemin, cle] = l.quiz.split('#');
      if (questions.some((q) => q.id === l.quiz)) erreurs.push(`${ou} : quiz ${l.quiz} déjà utilisé dans ce test`);
      if (!(semestreDe(chemin) >= 1 && semestreDe(chemin) < entree)) erreurs.push(`${ou} : le quiz ${l.quiz} n'est pas d'un semestre antérieur`);
      if (semestreDe(l.utilise.page) !== entree) erreurs.push(`${ou} : ${l.utilise.page} n'est pas une page du S${entree}`);

      const source = await page(chemin);
      const quiz = (await source?.quiz())?.find((q) => (q.id ?? String(q.index)) === cle);
      if (!quiz) {
        erreurs.push(`${ou} : quiz inconnu ${l.quiz}`);
        continue;
      }
      const juste = quiz.options.find((o) => o.correct)!.text;
      if (!juste.startsWith(l.reponse)) {
        erreurs.push(`${ou} : la bonne réponse de ${l.quiz} est « ${juste} », la table attend « ${l.reponse} » (quiz inséré avant lui, ou modifié ?)`);
      }
      const cheminRattrapage = l.rattrapage ?? chemin;
      const rattrapage = await ref(cheminRattrapage, ou);
      const partie = await page(partieDe(cheminRattrapage));
      const seances = partie && seancesParChapitre(partie.source).get(rattrapage.numero);
      questions.push({
        id: l.quiz,
        notion: l.notion,
        ...(l.note ? { note: l.note } : {}),
        code: quiz.code.trim(),
        question: quiz.question,
        options: quiz.options.map(({ text, correct }) => ({ text, correct })),
        explanation: quiz.explanation,
        lienQuiz: `${chemin}#${quiz.ancre}`,
        rattrapage: { ...rattrapage, ...(seances ? { seances } : {}) },
        utilise: { ...(await ref(l.utilise.page, ou)), pour: l.utilise.pour },
      });
    }
    tests.push({ entree, aussi, partie: lignes[0] ? partieDe(lignes[0].utilise.page) : '/', questions });
  }
  if (erreurs.length) throw new Error(`Table du test de positionnement (positionnement-table.ts) :\n- ${erreurs.join('\n- ')}`);
  return tests;
}
