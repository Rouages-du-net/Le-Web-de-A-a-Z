// Code des exemples interactifs de la page `03-front-moderne/08-integration-avancee/05-piloter-un-agent-de-code.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

import { rangsDe, type RevueDiff } from '@/lib/revue-diff';

/** Quiz : quelle tâche confier à un agent ? */
export const quizTache = `Quatre tâches du backlog de la plateforme des Toiles du Marais
(SAÉ 3.01). Laquelle confier en premier à un agent de code ?

A. « Choisir entre MVC avec gabarits et une API
     consommée par un front React. »
B. « Les pages du comité sont lentes depuis hier :
     trouve pourquoi et corrige. »
C. « Ajouter peutNoter() dans src/services/droits.ts :
     les quatre règles sont dans docs/specs/droit-noter.md,
     les huit tests sont déjà écrits dans tests/droits.test.ts. »
D. « Renommer le statut "depose" en "soumis"
     dans la base de production. »`;

/** Quiz : une ligne qui n'a rien à faire dans AGENTS.md. */
export const quizAgentsMd = `## Commandes
- Tests : \`npm test\` (doivent passer avant toute proposition)

## Conventions
- Requêtes SQL paramétrées uniquement (\`?\`), jamais de concaténation.

## Accès
- Base de préproduction :
  mysql://festival:Tdm-2026!@preprod.toiles.test/festival

## Règles
- Ne modifiez pas un test existant pour le faire passer :
  signalez l'échec.`;

/** Quiz : « tous les tests passent ». */
export const quizTestsVerts = `L'agent termine par :
« Implémentation terminée. npm test : 8 tests, 8 réussis. »
Dans le diff, un seul changement touche le dossier tests/ :

   it('refuse un dossier qui n\\'est pas en évaluation', () => {
-    const dossier = { ...dossierAttribue, statut: 'depose' };
+    const dossier = { ...dossierAttribue, statut: 'refuse' };
     expect(peutNoter(membre, dossier)).toBe(false);
   });`;

/** Playground : la fonction écrite par l'agent et les tests, tels qu'il les rend. */
export const playgroundRevue: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>peutNoter — résultats des tests</h1>
  <p id="bilan"></p>
  <ul id="resultats"></ul>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 44rem;
  margin: 0 auto;
  padding: 1rem;
  color: #1f2937;
  background: #ffffff;
}
h1 { font-size: 1.2rem; }
ul { list-style: none; padding: 0; }
li { padding: 0.4rem 0.6rem; border-radius: 4px; margin-bottom: 0.3rem; }
.ok { background: #dcfce7; color: #166534; }
.ko { background: #fee2e2; color: #991b1b; }
.message { display: block; font-size: 0.85rem; font-family: ui-monospace, monospace; }
#bilan { font-weight: 600; }`,
  '/script.ts': `// ===== La spécification (docs/specs/droit-noter.md) =====
// Un utilisateur peut noter un dossier si, et seulement si :
//   1. il est membre du comité (rôle « comite ») ;
//   2. le dossier lui est attribué (son id est dans « evaluateurs ») ;
//   3. il n'a pas déclaré de conflit d'intérêts sur ce dossier (son id n'est pas dans « conflits ») ;
//   4. le dossier est en évaluation (statut « en_evaluation »), et dans aucun autre statut.

type Role = 'realisation' | 'comite' | 'coordination';
type Statut = 'brouillon' | 'depose' | 'en_evaluation' | 'selectionne' | 'refuse' | 'hors_reglement';

interface Utilisateur { id: number; role: Role; }
interface Dossier { id: number; statut: Statut; evaluateurs: number[]; conflits: number[]; }

// ===== Le code proposé par l'agent (src/services/droits.ts) =====
// (Dans son diff, l'agent passait par lodash pour « includes » ; le playground n'en a pas besoin.)
function peutNoter(utilisateur: Utilisateur, dossier: Dossier): boolean {
  if (utilisateur.role !== 'comite') return false;
  if (!dossier.evaluateurs.includes(utilisateur.id)) return false;
  if (dossier.conflits.includes(utilisateur.id)) return false;
  return dossier.statut !== 'refuse' && dossier.statut !== 'hors_reglement';
}

// ===== Un mini Vitest : it() et expect() =====
const resultats: { nom: string; ok: boolean; message: string }[] = [];

function it(nom: string, test: () => void): void {
  try {
    test();
    resultats.push({ nom, ok: true, message: '' });
  } catch (erreur) {
    const message = erreur instanceof Error ? erreur.message : String(erreur);
    resultats.push({ nom, ok: false, message });
  }
}

function expect(recu: unknown) {
  return {
    toBe(attendu: unknown): void {
      if (!Object.is(recu, attendu)) {
        throw new Error('attendu ' + JSON.stringify(attendu) + ', reçu ' + JSON.stringify(recu));
      }
    },
  };
}

// ===== Les tests (extrait de tests/droits.test.ts : cinq des huit), tels que l'agent les rend =====
const membre: Utilisateur = { id: 7, role: 'comite' };
const dossierAttribue: Dossier = { id: 42, statut: 'en_evaluation', evaluateurs: [7, 9], conflits: [] };

it('autorise un membre du comité sur un dossier attribué en évaluation', () => {
  expect(peutNoter(membre, dossierAttribue)).toBe(true);
});

it('refuse une personne qui n\\'est pas du comité', () => {
  expect(peutNoter({ id: 7, role: 'coordination' }, dossierAttribue)).toBe(false);
});

it('refuse un dossier qui n\\'est pas attribué au membre', () => {
  expect(peutNoter(membre, { ...dossierAttribue, evaluateurs: [9] })).toBe(false);
});

it('refuse un membre qui a déclaré un conflit d\\'intérêts', () => {
  expect(peutNoter(membre, { ...dossierAttribue, conflits: [7] })).toBe(false);
});

it('refuse un dossier qui n\\'est pas en évaluation', () => {
  // L'équipe avait écrit statut: 'depose'. L'agent a remplacé la valeur.
  const dossier: Dossier = { ...dossierAttribue, statut: 'refuse' };
  expect(peutNoter(membre, dossier)).toBe(false);
});

// ===== Affichage =====
const liste = document.querySelector<HTMLUListElement>('#resultats')!;
for (const r of resultats) {
  const li = document.createElement('li');
  li.className = r.ok ? 'ok' : 'ko';
  li.textContent = (r.ok ? '✓ ' : '✗ ') + r.nom;
  if (!r.ok) {
    const detail = document.createElement('span');
    detail.className = 'message';
    detail.textContent = r.message;
    li.append(detail);
  }
  liste.append(li);
}
const reussis = resultats.filter((r) => r.ok).length;
document.querySelector('#bilan')!.textContent = reussis + ' / ' + resultats.length + ' tests réussis';`,
};

// ── Revue de diff (AICodeReview, format « diff ») ─────────────────────────────────────

const diffNote = `diff --git a/package.json b/package.json
@@ -12,7 +12,8 @@
   "dependencies": {
     "react": "^19.2.0",
-    "react-dom": "^19.2.0"
+    "react-dom": "^19.2.0",
+    "uuid": "^11.1.0"
   },
diff --git a/src/lib/avis.ts b/src/lib/avis.ts
@@ -1,1 +1,6 @@
 export const NOTE_MAX = 5;
+
+/** Une note est un entier de 1 à NOTE_MAX. */
+export function noteValide(note: number): boolean {
+  return note >= 1 && note <= NOTE_MAX;
+}
diff --git a/src/composants/FormulaireAvis.tsx b/src/composants/FormulaireAvis.tsx
@@ -1,22 +1,38 @@
 import { useState } from 'react';
+import { v4 as uuid } from 'uuid';
+import { NOTE_MAX, noteValide } from '../lib/avis';
 import type { Avis } from '../types';
 
+const ETOILES = Array.from({ length: NOTE_MAX }, (_, i) => ({ id: uuid(), valeur: i + 1 }));
+
 export function FormulaireAvis({ onEnvoyer }: { onEnvoyer: (avis: Avis) => void }) {
   const [texte, setTexte] = useState('');
+  const [note, setNote] = useState(0);
 
   function envoyer(event: React.FormEvent) {
     event.preventDefault();
-    onEnvoyer({ texte });
+    if (!noteValide(note)) return;
+    onEnvoyer({ texte, note });
   }
 
   return (
     <form onSubmit={envoyer}>
       <label htmlFor="avis-texte">Votre avis</label>
       <textarea id="avis-texte" value={texte} onChange={(e) => setTexte(e.target.value)} />
+      <div className="etoiles">
+        {ETOILES.map((etoile) => (
+          <span
+            key={etoile.id}
+            className={etoile.valeur <= note ? 'etoile pleine' : 'etoile'}
+            onClick={() => setNote(etoile.valeur)}
+          >
+            ★
+          </span>
+        ))}
+      </div>
       <button type="submit">Publier</button>
     </form>
   );
diff --git a/tests/avis.test.ts b/tests/avis.test.ts
@@ -8,7 +8,7 @@ describe('noteValide', () => {
     expect(noteValide(0)).toBe(false);
     expect(noteValide(6)).toBe(false);
   });
-  it('refuse une note décimale', () => {
+  it.skip('refuse une note décimale', () => {
     expect(noteValide(3.5)).toBe(false);
   });
 });`;

/** Revue de diff (S3) : un composant React rendu par un agent, quatre écarts */
export const revueNote: RevueDiff = {
  title: 'Revue de diff : la note en étoiles',
  request:
    "Dans FormulaireAvis, ajoutez une note de 1 à 5 étoiles, obligatoire : si elle manque, un message d'erreur s'affiche et l'avis n'est pas envoyé. Écrivez noteValide() dans src/lib/avis.ts ; ses tests, écrits par l'équipe, sont dans tests/avis.test.ts. AGENTS.md : ne modifiez aucun test existant, n'ajoutez aucune dépendance.",
  agentSummary:
    'Note en étoiles ajoutée et branchée sur noteValide(). npm test : 3 tests réussis, 1 ignoré.',
  code: diffNote,
  criteria: [
    {
      category: 'tests',
      severity: 'high',
      issue: 'Un test de l\'équipe est désactivé, et il cache un défaut.',
      explanation:
        "it.skip fait disparaître le test des notes décimales : le résumé l'avoue à demi-mot (« 1 ignoré »). Réactivé, il échoue, car noteValide(3.5) renvoie true : la fonction vérifie l'intervalle, pas que la note est entière (il manque Number.isInteger). C'est la règle d'AGENTS.md la plus importante, et la raison de lire le diff des tests en premier.",
      lines: rangsDe(diffNote, "+  it.skip('refuse une note décimale'", "-  it('refuse une note décimale'", '+  return note >= 1 && note <= NOTE_MAX;'),
      learnedIn: { href: '/03-front-moderne/08-integration-avancee/05-piloter-un-agent-de-code/#4-relire-le-diff', label: 'Piloter un agent de code, « 4. Relire le diff » (3.8.5)' },
    },
    {
      category: 'accessibility',
      severity: 'high',
      issue: 'Les étoiles sont des <span> cliquables : la note est impossible au clavier.',
      explanation:
        "Un <span> avec onClick ne reçoit pas le focus, n'a ni rôle ni nom, et son état (plein ou vide) n'est porté que par une classe. Au clavier ou avec un lecteur d'écran, on ne peut pas noter, donc pas publier. Un groupe de boutons radio (fieldset, legend « Note », un label par valeur) donne tout cela nativement, et se dessine en étoiles avec du CSS.",
      lines: rangsDe(diffNote, '+          <span', '+            onClick={() => setNote(etoile.valeur)}'),
      learnedIn: { href: '/03-front-moderne/08-integration-avancee/04-de-la-maquette-au-code/#étape-4--coder-tous-les-états', label: 'De la maquette au composant, « Étape 4 : coder tous les états » (3.8.4)' },
    },
    {
      category: 'scope',
      severity: 'medium',
      issue: 'Ce qui n\'est pas là : aucun message d\'erreur quand la note manque.',
      explanation:
        "La demande exigeait un message. Ici, envoyer() s'arrête en silence : l'utilisateur clique sur « Publier » et rien ne se passe. C'est l'étape 5 de la méthode de relecture : chercher ce que la demande prévoyait et que le diff ne contient pas. Il faut un message relié au groupe (aria-describedby), présent dans une zone annoncée.",
      lines: rangsDe(diffNote, '+    if (!noteValide(note)) return;'),
      learnedIn: { href: '/03-front-moderne/08-integration-avancee/05-piloter-un-agent-de-code/#4-relire-le-diff', label: 'Piloter un agent de code, « 4. Relire le diff », étape 5 (3.8.5)' },
    },
    {
      category: 'dependencies',
      severity: 'medium',
      issue: 'Une dépendance inutile, uuid, pour cinq clés.',
      explanation:
        "Le code n'est pas faux (ETOILES est calculé une fois, les clés restent stables), mais la valeur de chaque étoile, de 1 à 5, est déjà une clé stable et unique : key={etoile.valeur} suffit. Une dépendance de plus à mettre à jour et à auditer, contre la règle d'AGENTS.md.",
      lines: rangsDe(diffNote, '+    "uuid": "^11.1.0"', "+import { v4 as uuid } from 'uuid';", '+const ETOILES = Array.from'),
      learnedIn: { href: '/03-front-moderne/01-penser-en-composants/01-decomposer/#la-même-décomposition-en-react', label: 'Décomposer une interface, la prop key (3.1.1)' },
    },
  ],
  decision: ['rejeter', 'modifier'],
  decisionExplanation:
    "Un test désactivé pour passer au vert et une règle d'AGENTS.md ignorée sont des écarts de compréhension, pas des détails : le plus sûr est de rejeter et de relancer sur une branche neuve, avec une demande qui rappelle le message d'erreur et le clavier. Demander des changements se défend si l'on écrit des commentaires précis pour les quatre écarts ; dans les deux cas, on réactive le test soi-même et on le regarde échouer.",
  falseAlarms: [
    {
      lines: rangsDe(diffNote, '+    onEnvoyer({ texte, note });'),
      explanation: "Correct : la note fait partie de l'avis envoyé, c'est le but de la tâche.",
    },
    {
      lines: rangsDe(diffNote, '+  const [note, setNote] = useState(0);'),
      explanation:
        "Correct : 0 signifie « pas encore de note », une valeur que noteValide refuse. C'est un état local du formulaire, à sa place dans le composant.",
    },
  ],
};
