// Code des exemples interactifs de la page `02-integration-maitrisee/05-outils-workflow/02-collaboratif.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

import { rangsDe, type RevueDiff } from '@/lib/revue-diff';

/** Sur quel(s) fichier(s) y aura-t-il un conflit ? */
export const quiz1 = `# Bob crée une branche feat/theme depuis main :
# Il modifie src/style.css ligne 5 : color: green;
# Il modifie src/main.ts ligne 12 : let count = 10;

# Pendant ce temps, Alice commite et pousse sur main :
# Elle modifie src/style.css ligne 5 : color: blue;

# Bob fusionne ensuite main dans sa branche, ou ouvre une PR vers main.`;

/** Voyez-vous la modification de Bob dans src/main.ts ? */
export const quiz2 = `# Ce matin, Bob a poussé sur GitHub un commit qui modifie src/main.ts.
# Vous êtes sur votre branche main locale, sans modification en cours.

git fetch origin

# Vous ouvrez src/main.ts dans VS Code.`;

// ── Revue de diff (AICodeReview, format « diff ») ─────────────────────────────────────

const diffMenu = `diff --git a/src/main.ts b/src/main.ts
@@ -1,9 +1,20 @@
 const bouton = document.querySelector<HTMLButtonElement>('#bouton-menu')!;
 const menu = document.querySelector<HTMLUListElement>('#menu')!;
 
-bouton.addEventListener('click', () => {
-  const ouvert = bouton.getAttribute('aria-expanded') === 'true';
-  bouton.setAttribute('aria-expanded', String(!ouvert));
-  menu.hidden = ouvert;
-});
+function basculerMenu(ouvrir: boolean): void {
+  bouton.setAttribute('aria-expanded', String(ouvrir));
+  menu.hidden = !ouvrir;
+}
+
+bouton.addEventListener('click', () => {
+  basculerMenu(bouton.getAttribute('aria-expanded') !== 'true');
+});
+
+document.addEventListener('keydown', (event: KeyboardEvent) => {
+  if (event.key === 'Escape' && !menu.hidden) {
+    basculerMenu(false);
+    bouton.focus();
+  }
+});`;

/** Revue de diff (S2) : une pull request sans défaut grave */
export const revueMenu: RevueDiff = {
  title: 'Revue de diff : fermer le menu avec Échap',
  request:
    "Ticket n° 14 : « Au clavier, le menu ouvert ne se ferme qu'en revenant sur le bouton Menu. Il doit se fermer avec Échap, et le focus doit revenir sur le bouton. » Ne touchez qu'à src/main.ts.",
  agentSummary:
    "Échap ferme le menu et rend le focus au bouton. J'ai extrait l'ouverture et la fermeture dans une fonction pour ne pas dupliquer le code. Test manuel : Tab jusqu'à Menu, Entrée, Tab dans le menu, Échap.",
  code: diffMenu,
  criteria: [
    {
      category: 'maintainability',
      severity: 'low',
      optional: true,
      issue: "L'annotation KeyboardEvent est inutile.",
      explanation:
        "TypeScript déduit le type de event à partir de 'keydown'. L'annotation ne gêne pas : c'est une remarque de style, qui ne justifie pas de bloquer la pull request.",
      lines: rangsDe(diffMenu, "+document.addEventListener('keydown'"),
      learnedIn: {
        href: "/02-integration-maitrisee/02-typescript/01-pourquoi-typescript/#linférence--nannotez-pas-ce-qui-se-déduit",
        label: "Pourquoi TypeScript, « L'inférence » (2.2.1)",
      },
    },
  ],
  decision: 'accepter',
  decisionExplanation:
    "Le diff fait ce que demande le ticket, et seulement cela : un seul fichier, un comportement inchangé au clic, Échap et le retour du focus en plus, comme dans le menu burger de 2.3.2. Refaites vous-même le test manuel décrit (la description n'est pas une preuve), puis approuvez. Une remarque de style peut accompagner l'approbation sans la bloquer.",
  falseAlarms: [
    {
      lines: rangsDe(diffMenu, '+    bouton.focus();'),
      explanation:
        "Correct et demandé : quand le menu se cache, l'élément qui avait le focus disparaît ; le rendre au bouton évite que le focus reparte en haut de la page.",
    },
    {
      lines: rangsDe(diffMenu, "+  if (event.key === 'Escape' && !menu.hidden)"),
      explanation:
        "Correct : l'écouteur est posé sur document pour qu'Échap marche où que soit le focus dans le menu, et la condition !menu.hidden évite d'agir quand le menu est déjà fermé.",
    },
    {
      lines: rangsDe(diffMenu, "-bouton.addEventListener('click', () => {"),
      explanation:
        "Correct : le code supprimé est réécrit juste en dessous avec basculerMenu, sans changer ce que fait le clic. Une petite factorisation annoncée dans le résumé, dans le fichier demandé.",
    },
  ],
};
