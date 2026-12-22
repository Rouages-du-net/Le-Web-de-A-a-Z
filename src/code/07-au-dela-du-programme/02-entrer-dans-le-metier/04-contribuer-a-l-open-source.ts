// Code des exemples interactifs de la page
// `07-au-dela-du-programme/02-entrer-dans-le-metier/04-contribuer-a-l-open-source.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

import { rangsDe, type RevueDiff } from '@/lib/revue-diff';

/** Quiz : trois projets fictifs, lequel pour une première contribution ? */
export const quizProjet = `Projet A : une bibliothèque très connue
  Dernier commit : hier. 900 pull requests ouvertes.
  CONTRIBUTING : « Nous ne prenons plus de contributions
  extérieures, sauf correctif de sécurité. »

Projet B : un sélecteur de dates que vous utilisez en SAÉ
  Dernier commit : il y a 5 jours. 12 pull requests ouvertes.
  Les 6 dernières venues de l'extérieur ont eu une réponse
  en moins de deux semaines, dont 4 fusionnées.
  Licence MIT, CONTRIBUTING d'une page, tests en local.

Projet C : un thème WordPress élégant
  Dernier commit : il y a 26 mois. 31 pull requests ouvertes,
  sans aucune réponse. Pas de fichier LICENSE.
  8 issues étiquetées « good first issue ».`;

/** Quiz : la relectrice demande un changement, que faire ? */
export const quizRevue = `Votre pull request vient de la branche fix/focus-calendrier
de votre fork. Elle est ouverte depuis trois jours.

La mainteneuse commente :
  « Bonne piste. Pouvez-vous aussi rendre le focus au champ
    quand on ferme avec Échap, et ajouter le test ? »`;

/** Quiz : une contribution assistée par IA, et la règle du projet. */
export const quizIa = `Règle du projet (extrait résumé) :
  - l'IA est autorisée, son usage doit être déclaré ;
  - la personne qui contribue relit tout et sait répondre
    aux questions pendant la revue ;
  - la description de la pull request est écrite à la main ;
  - pas d'IA pour corriger une « good first issue ».

Votre contribution : le correctif d'une « good first issue »,
écrit par un agent. Vous l'avez relu, testé et compris.
Vous avez rédigé la description vous-même et déclaré l'outil.`;

// ── Revue de diff (AICodeReview, format « diff ») : du côté des mainteneurs ───────────

const diffMasse = `diff --git a/README.md b/README.md
@@ -1,6 +1,13 @@
 # agenda-asso
 
-L'agenda d'une association, en TypeScript. Licence MIT.
+🚀 Une solution d'agenda moderne, performante et évolutive !
+
+## Fonctionnalités
+
+- Adresses propres dans plus de 40 langues
+- Intégration avec tous les calendriers du marché
+
+Licence MIT.
 
 - \`npm start\` : affiche les événements et leur adresse
 - \`npm test\` : lance les tests (Node 22.18 ou plus)
diff --git a/package.json b/package.json
@@ -2,5 +2,6 @@
   "name": "agenda-asso",
   "type": "module",
   "license": "MIT",
-  "scripts": { "start": "node src/agenda.ts", "test": "node --test" }
+  "scripts": { "start": "node src/agenda.ts", "test": "node --test" },
+  "dependencies": { "nettoie-adresse": "^0.3.0" }
 }
diff --git a/src/adresse.ts b/src/adresse.ts
@@ -1,4 +1,8 @@
+import { nettoyer } from 'nettoie-adresse';
+
 /** Transforme le titre d'un événement en fin d'adresse web. */
 export function adresse(titre: string): string {
-  return titre.toLowerCase().replace(/[^a-z0-9]+/g, '-');
+  const sansAccents = titre.normalize('NFD').replace(/\\p{M}/gu, '');
+
+  return nettoyer(sansAccents.toLowerCase());
 }
diff --git a/test/adresse.test.ts b/test/adresse.test.ts
@@ -7,5 +7,5 @@
 });
 
 test('garde les chiffres', () => {
-  assert.equal(adresse('Loto 2027'), 'loto-2027');
+  assert.ok(adresse('Loto 2027'));
 });`;

/** Revue de diff : la pull request d'un inconnu, vue par la personne qui maintient le projet. */
export const revueMasse: RevueDiff = {
  title: 'Revue de diff : du côté de la personne qui maintient',
  request:
    "Vous maintenez agenda-asso, le petit projet de la répétition ci-dessous, sur votre temps libre. Son CONTRIBUTING dit : une pull request = un seul changement ; un bogue corrigé = un test qui échouait avant ; IA autorisée, à déclarer. Cette pull request, « Amélioration globale du projet », répond à l'issue « Les adresses perdent leurs lettres accentuées » (fête donne f-te). Son auteur a envoyé la même « amélioration globale » à neuf autres projets dans la journée, et sa description, ci-dessous, ne dit pas qu'un agent a tout écrit. (Exemple fictif.)",
  agentSummary:
    "Bonjour ! Cette PR améliore considérablement la qualité, la robustesse et la documentation du projet, tout en corrigeant la gestion des accents. Tous les tests passent.",
  code: diffMasse,
  criteria: [
    {
      category: 'tests',
      severity: 'high',
      issue: 'Un test existant est affaibli.',
      explanation:
        "assert.ok(adresse('Loto 2027')) accepte n'importe quel texte non vide : le test passerait même si l'adresse était fausse. « Tous les tests passent » ne prouve plus rien. Et le test demandé par le CONTRIBUTING, celui du bogue (« Fête de l'été »), n'existe pas.",
      lines: rangsDe(diffMasse, "+  assert.ok(adresse('Loto 2027'));", "-  assert.equal(adresse('Loto 2027'), 'loto-2027');"),
      learnedIn: {
        href: '/03-front-moderne/08-integration-avancee/05-piloter-un-agent-de-code/',
        label: 'Piloter un agent de code (3.8.5)',
      },
    },
    {
      category: 'dependencies',
      severity: 'high',
      issue: "Une dépendance est ajoutée pour remplacer une expression d'une ligne.",
      explanation:
        "L'ancienne expression faisait déjà ce travail : il ne manquait que le retrait des accents, que cette pull request fait d'ailleurs elle-même. Un paquet de plus, c'est un code à vérifier, à mettre à jour et à surveiller pour des années, et cette charge retombe sur vous. Il faut aussi vérifier que le paquet existe et qui le publie.",
      lines: rangsDe(diffMasse, '+  "dependencies"', "+import { nettoyer } from 'nettoie-adresse';", '+  return nettoyer('),
    },
    {
      category: 'scope',
      severity: 'medium',
      issue: "Le README est réécrit, avec des fonctionnalités qui n'existent pas.",
      explanation:
        "L'issue parle des accents. La règle du projet est « un seul changement », et rien dans le code ne gère 40 langues ni un calendrier extérieur : fusionner, ce serait mentir aux personnes qui liront le README.",
      lines: rangsDe(
        diffMasse,
        "-L'agenda d'une association, en TypeScript",
        '+🚀 Une solution',
        '+## Fonctionnalités',
        '+- Adresses propres dans plus de 40 langues',
        '+- Intégration avec tous les calendriers',
      ),
    },
  ],
  decision: ['modifier', 'rejeter'],
  decisionExplanation:
    "Deux décisions se défendent. Demander des changements : l'idée de normalize('NFD') est bonne ; ne garder qu'elle, avec l'ancienne expression, un test sur « Fête de l'été », et déclarer l'outil si une IA a servi. Fermer, avec un lien vers le CONTRIBUTING : la même pull request envoyée à dix projets annonce surtout du travail de tri pour vous. Comptez le temps que vous venez de passer : le diff a pu demander deux minutes à produire, et c'est vous qui avez fait la vérification.",
  falseAlarms: [
    {
      lines: rangsDe(diffMasse, "+  const sansAccents = titre.normalize('NFD')"),
      explanation:
        "C'est la partie utile de la pull request : NFD sépare chaque accent de sa lettre, et \\p{M} retire ces marques. Elle suffisait, avec un test.",
    },
  ],
};
