// Code des exemples interactifs de la page `05-autonomie-professionnelle/04-projet-integrateur/04-soutenance.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quiz : la démo plante devant le jury. */
export const quizDemo = `Soutenance de Résa-Salles : 20 minutes, puis les questions.
Minute 9 : en pleine démonstration, le clic sur « Réserver »
affiche « Erreur serveur ». La veille, tout fonctionnait.

Vous avez préparé :
- une vidéo de 3 minutes du même scénario, ouverte dans un onglet ;
- une diapositive « Limites connues ».

Que faites-vous ?`;

/** Quiz : quatre réponses à la même question du jury. */
export const quizArgument = `Question du jury : « Pourquoi PostgreSQL plutôt que MongoDB ? »

A. « C'est la base la plus utilisée par les professionnels. »

B. « Nos données sont très liées : salles, créneaux, réservations,
   utilisateurs, et le planning se construit par jointures.
   Une contrainte d'unicité en base empêche les doubles réservations,
   même quand deux requêtes arrivent en même temps (ADR 003).
   MongoDB était envisageable, mais n'apportait rien à ces besoins,
   et l'équipe maîtrisait mieux SQL. En contrepartie, chaque
   évolution du schéma passe par une migration. »

C. « On l'avait vu en cours, donc c'était plus simple. »

D. « L'assistant IA nous l'a recommandé. »`;
