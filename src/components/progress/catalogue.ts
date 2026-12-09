// Catalogue du livre construit au build à partir du contenu : chapitres par partie (avec leur
// nombre de quiz) et liste des quiz. Partagé par « Ma progression » (ProgressDashboard.astro)
// et le « Tableau de classe » (TableauDeClasse.astro), pour qu'ils comptent de la même façon.
import { getCollection } from 'astro:content';
import { countQuizzes, extractQuizzes } from '@/lib/quiz-index.mjs';
import { quizAnchor, quizId } from '@/lib/progress';
import type { PartInfo, QuizInfo } from './ProgressView';

const PARTS: Record<string, string> = {
  '01-fondations': '1. Les fondations (S1)',
  '02-integration-maitrisee': "2. L'intégration maîtrisée (S2)",
  '03-front-moderne': '3. Vers le front moderne (S3)',
  '04-specialisation': '4. Spécialisation (S4)',
  '05-autonomie-professionnelle': '5. Autonomie professionnelle (S5)',
  '06-vers-le-metier': '6. Vers le métier (S6)',
};

export async function buildCatalogue(): Promise<{ parts: PartInfo[]; quizzes: QuizInfo[] }> {
  const docs = (await getCollection('docs')).sort((a, b) => a.id.localeCompare(b.id));
  const parts: PartInfo[] = Object.entries(PARTS)
    .map(([dir, label]) => ({
      label,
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
  // Prologue = semestre 0 ; « 0N-… » = semestre N.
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
  return { parts, quizzes };
}
