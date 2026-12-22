// Tests de positionnement, construits au build : la table (positionnement-table.ts) donne les
// identifiants des quiz ; leur contenu, les titres et les durées sont lus dans les pages du livre.
// Toute incohérence (page ou quiz inconnu, semestre faux, réponse qui a changé) fait échouer le build.
import { getCollection } from 'astro:content';
import { lireQuiz, modulesCode } from '@/lib/quiz-contenu.mjs';
import { quizAnchor } from '@/lib/progress';
import { construireTests, type PageLivre } from './positionnement-construction';
import { TESTS } from './positionnement-table';
import type { Test } from '@/lib/positionnement';

const MODULES_CODE = import.meta.glob<Record<string, unknown>>('/src/code/**/*.ts');

export async function testsPositionnement(): Promise<Test[]> {
  const docs = new Map((await getCollection('docs')).map((d) => [`/${d.id}/`, d]));
  const page = async (chemin: string): Promise<PageLivre | undefined> => {
    const d = docs.get(chemin);
    if (!d) return undefined;
    const source = d.body ?? '';
    return {
      titre: d.data.title,
      source,
      quiz: async () => {
        const modules: Record<string, Record<string, unknown>> = {};
        for (const [nom, fichier] of Object.entries(modulesCode(source))) {
          const charger = MODULES_CODE[`/src/${fichier}.ts`];
          if (charger) modules[nom] = await charger();
        }
        return lireQuiz(source, modules).map((q) => ({ ...q, ancre: quizAnchor({ id: q.id, index: q.index })! }));
      },
    };
  };
  return construireTests(TESTS, page);
}
