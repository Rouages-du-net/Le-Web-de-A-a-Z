// Catalogue du livre construit au build à partir du contenu : chapitres par partie (avec leur
// nombre de quiz) et liste des quiz. Partagé par « Ma progression » (ProgressDashboard.astro)
// et le « Tableau de classe » (TableauDeClasse.astro), pour qu'ils comptent de la même façon.
import { getCollection } from 'astro:content';
import { countQuizzes, extractQuizzes } from '@/lib/quiz-index.mjs';
import { quizAnchor, quizId } from '@/lib/progress';
import { cleRevue } from '@/lib/resultats-revues';
import type { RevueDiff } from '@/lib/revue-diff';
import type { PartInfo, QuizInfo, RevueInfo } from './ProgressView';

// Données des revues de diff (src/code/…), chargées seulement pour les modules cités par une page.
const MODULES_CODE = import.meta.glob<Record<string, unknown>>('/src/code/**/*.ts');

const BALISE_REVUE = /<AICodeReview\b[^>]*?\/>/gs;

/**
 * Revues de diff d'une page : balises `<AICodeReview … format="diff" id="…" {...module.export} />`,
 * dans l'ordre de la page. Le titre et les écarts viennent de l'objet RevueDiff exporté par le
 * module importé (`import * as code from '@/code/…'`). Une revue sans `id` n'est pas gardée par le
 * composant : elle est ignorée ici aussi.
 */
async function extraireRevues(body: string, path: string, title: string, semester: number): Promise<RevueInfo[]> {
  const revues: RevueInfo[] = [];
  for (const [balise] of body.matchAll(BALISE_REVUE)) {
    if (!/\bformat="diff"/.test(balise)) continue;
    const id = /\bid="([^"]+)"/.exec(balise)?.[1];
    if (!id) continue;
    const etalee = /\{\.\.\.(\w+)\.(\w+)\}/.exec(balise);
    let donnees: RevueDiff | undefined;
    if (etalee) {
      const source = new RegExp(`import \\* as ${etalee[1]} from '@/(code/[^']+)'`).exec(body)?.[1];
      const charger = source ? MODULES_CODE[`/src/${source.replace(/\.ts$/, '')}.ts`] : undefined;
      donnees = charger ? ((await charger())[etalee[2]] as RevueDiff | undefined) : undefined;
    }
    if (!donnees) console.warn(`[catalogue] revue de diff « ${id} » (${path}) : données introuvables, intitulés des écarts absents.`);
    revues.push({
      key: cleRevue(path, id),
      path,
      anchor: `revue-${id}`,
      pageTitle: title,
      title: donnees?.title ?? id,
      semester,
      ecarts: (donnees?.criteria ?? []).map((c) => (c.optional ? null : c.issue)),
    });
  }
  return revues;
}

const PARTS: Record<string, string> = {
  '01-fondations': '1. Les fondations (S1)',
  '02-integration-maitrisee': "2. L'intégration maîtrisée (S2)",
  '03-front-moderne': '3. Vers le front moderne (S3)',
  '04-specialisation': '4. Spécialisation (S4)',
  '05-autonomie-professionnelle': '5. Autonomie professionnelle (S5)',
  '06-vers-le-metier': '6. Vers le métier (S6)',
  '07-au-dela-du-programme': '7. Au-delà du programme (facultatif)',
};
/** Parties facultatives : montrées à part, hors des totaux et des pourcentages (splitPages). */
const FACULTATIVES = new Set(['07-au-dela-du-programme']);

export async function buildCatalogue(): Promise<{ parts: PartInfo[]; quizzes: QuizInfo[]; revues: RevueInfo[] }> {
  const docs = (await getCollection('docs')).sort((a, b) => a.id.localeCompare(b.id));
  const parts: PartInfo[] = Object.entries(PARTS)
    .map(([dir, label]) => ({
      label,
      ...(FACULTATIVES.has(dir) ? { optional: true } : {}),
      pages: docs
        .filter((d) => d.id.startsWith(`${dir}/`))
        .map((d) => ({
          path: `/${d.id}/`,
          title: d.data.title,
          // même règle que la numérotation des quiz au build (src/lib/quiz-index.mjs)
          quizzes: countQuizzes(d.body),
        })),
    }))
    .filter((p) => p.pages.length > 0); // partie en cours d'écriture : affichée dès qu'elle a des chapitres

  // Catalogue des quiz : identifiant (le même que celui sous lequel PredictionQuiz enregistre la
  // réponse), page, ancre, titre de la page, texte de la question.
  // Prologue = semestre 0 ; « 0N-… » = semestre N ; 7 = partie facultative (SEMESTRE_FACULTATIF).
  const quizzes: QuizInfo[] = docs.flatMap((d) => {
    const m = /^0(\d)-/.exec(d.id);
    if (!m) return [];
    const path = `/${d.id}/`;
    return extractQuizzes(d.body).map((q) => ({
      id: quizId(path, { id: q.id, index: q.index })!,
      path,
      anchor: quizAnchor({ id: q.id, index: q.index })!,
      title: d.data.title,
      question: q.question,
      semester: Number(m[1]),
    }));
  });
  // Catalogue des revues de diff (AICodeReview format="diff"), même découpage par page.
  const revues = (
    await Promise.all(
      docs.map((d) => {
        const m = /^0(\d)-/.exec(d.id);
        return m && d.body ? extraireRevues(d.body, `/${d.id}/`, d.data.title, Number(m[1])) : [];
      }),
    )
  ).flat();
  return { parts, quizzes, revues };
}
