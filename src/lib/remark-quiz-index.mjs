// Plugin remark (au build) : numérote les <PredictionQuiz> de chaque fichier MDX
// dans l'ordre du document (0, 1, 2…) et injecte la prop `quizIndex`.
// Le composant s'en sert pour identifier sa réponse enregistrée (chemin de page + rang),
// indépendamment du texte de la question. Un quiz qui porte une prop `id` explicite
// garde cet id en priorité (le rang est injecté quand même, pour la migration).
// Compromis : insérer un quiz avant un autre décale les rangs suivants ; pour figer
// un quiz, lui donner un `id`.

const NAME = 'PredictionQuiz';

const literalAttr = (name, value) => ({
  type: 'mdxJsxAttribute',
  name,
  value: {
    type: 'mdxJsxAttributeValueExpression',
    value: String(value),
    data: {
      estree: {
        type: 'Program',
        sourceType: 'module',
        body: [
          {
            type: 'ExpressionStatement',
            expression: { type: 'Literal', value, raw: String(value) },
          },
        ],
      },
    },
  },
});

export default function remarkQuizIndex() {
  return (tree) => {
    let index = 0;
    const walk = (node) => {
      if (
        (node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement') &&
        node.name === NAME
      ) {
        node.attributes = (node.attributes ?? []).filter(
          (a) => !(a.type === 'mdxJsxAttribute' && a.name === 'quizIndex'),
        );
        node.attributes.push(literalAttr('quizIndex', index++));
      }
      for (const child of node.children ?? []) walk(child);
    };
    walk(tree);
  };
}
