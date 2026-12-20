// Code des exemples interactifs de la page `02-integration-maitrisee/05-outils-workflow/03-accessibilite.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

import { rangsDe, type RevueDiff } from '@/lib/revue-diff';

/** Bouton : version inaccessible vs accessible */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Deux boutons « Envoyer »</h1>
  <h2>❌ Version inaccessible</h2>
  <div class="fake-button" onclick="alert('Cliqué !')">
    Envoyer
  </div>
  <p class="note">
    • Pas accessible au clavier (Tab ne fonctionne pas)<br>
    • Non annoncé comme bouton aux lecteurs d'écran<br>
    • Pas de focus visible<br>
    • onclick inline = mauvaise pratique
  </p>

  <h2>✅ Version accessible</h2>
  <button type="button" id="bon-bouton">
    Envoyer
  </button>
  <p class="note">
    • Navigation clavier native (Tab, puis Entrée ou Espace)<br>
    • Annoncé comme « bouton » par le lecteur d'écran<br>
    • Focus visible par défaut<br>
    • Code propre et séparé
  </p>

  <script src="script.ts"></script>
</body>
</html>`,
    '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 40rem;
  margin: 2rem auto;
  padding: 0 1.5rem;
}

.fake-button {
  display: inline-block;
  padding: 0.6rem 1.2rem;
  background: #dc2626;
  color: white;
  border-radius: 6px;
  cursor: pointer;
}

button {
  padding: 0.6rem 1.2rem;
  background: #15803d; /* blanc sur ce vert : 5,02:1 (#16a34a ne donnait que 3,30:1) */
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 1rem;
}

button:focus-visible {
  outline: 3px solid #3b82f6;
  outline-offset: 2px;
}

.note {
  font-size: 0.85rem;
  color: #6b7280;
  margin-top: 0.5rem;
}`,
  '/script.ts': `const bonBouton = document.querySelector<HTMLButtonElement>('#bon-bouton');

// Un vrai <button> : Tab l'atteint, Entrée et Espace l'activent, sans code en plus
bonBouton?.addEventListener('click', () => alert('Cliqué !'));`
};

/** Quel problème d'accessibilité ce code contient-il ? */
export const quiz1 = `<nav>
  <a href="/accueil">Accueil</a>
  <a href="/projets">Projets</a>
  <a href="/blog">
    <img src="blog-icon.png">
  </a>
  <a href="/contact">Contact</a>
</nav>`;


/** Lesquels respectent le critère 1.4.3 ? */
export const quiz2 = `/* Trois textes courants (16 px, graisse normale) */
.a { color: #9ca3af; background: #ffffff; } /* contraste 2,54:1 */
.b { color: #767676; background: #ffffff; } /* contraste 4,54:1 */
.c { color: #ffffff; background: #3b82f6; } /* contraste 3,68:1 */`;

/** 5 problèmes d'accessibilité dans un formulaire d'inscription */
export const bugHunt1 = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Newsletter du BDE</title>
</head>
<body>
  <h1>Inscription à la newsletter</h1>
  <h3>Vos informations</h3>
  <input type="email" placeholder="Votre e-mail">
  <div class="btn" onclick="inscrire()">S'inscrire</div>
  <p>Vos données : <a href="/rgpd">cliquez ici</a>.</p>
</body>
</html>`;

/** Page d'ateliers à auditer et corriger */
export const playground2: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Ateliers MMI</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <header class="entete">
    <span class="logo">Ateliers MMI</span>
    <button type="button" class="recherche">🔍</button>
  </header>
  <main>
    <h1>Nos ateliers</h1>
    <article class="carte">
      <h2>CSS Grid</h2>
      <p>Construire une mise en page en deux heures.</p>
      <a href="#grid">En savoir plus</a>
    </article>
    <article class="carte">
      <h2>Modales accessibles</h2>
      <p>dialog, showModal() et gestion du focus.</p>
      <a href="#modales">En savoir plus</a>
    </article>
    <div class="inscrire">S'inscrire aux ateliers</div>
    <p id="message"></p>
  </main>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  margin: 0;
  background: #ffffff;
}
.entete {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1.5rem;
  background: #1e293b;
  color: white;
}
.recherche {
  background: none;
  border: 1px solid #94a3b8;
  border-radius: 4px;
  padding: 0.4rem 0.6rem;
}
button:focus,
a:focus {
  outline: none;
}
main {
  max-width: 40rem;
  margin: 0 auto;
  padding: 1.5rem;
}
.carte {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 1rem;
}
.carte p {
  color: #9ca3af;
}
.inscrire {
  display: inline-block;
  padding: 0.6rem 1rem;
  background: #2563eb;
  color: white;
  border-radius: 6px;
  cursor: pointer;
}`,
  '/script.ts': `const inscrire = document.querySelector<HTMLElement>('.inscrire');
const message = document.querySelector<HTMLParagraphElement>('#message');

function initInscription(): void {
  if (!inscrire || !message) return;

  inscrire.addEventListener('click', () => {
    message.textContent = 'Inscription enregistrée. À bientôt !';
  });
}

initInscription();`
};

// ── Revue de diff (AICodeReview, format « diff ») ─────────────────────────────────────

const diffFiltres = `diff --git a/index.html b/index.html
@@ -12,6 +12,11 @@
   <main>
     <h1>Les ateliers du semestre</h1>
+    <div class="filtres" role="group" aria-label="Filtrer par niveau">
+      <button type="button" data-niveau="tous" aria-pressed="true">Tous</button>
+      <button type="button" data-niveau="debutant" aria-pressed="false">Débutant</button>
+      <button type="button" data-niveau="confirme" aria-pressed="false">Confirmé</button>
+    </div>
     <ul id="liste-ateliers"></ul>
     <p id="message" role="status"></p>
   </main>
diff --git a/styles.css b/styles.css
@@ -38,3 +38,20 @@ footer {
   padding: 1rem;
   text-align: center;
 }
+
+button {
+  padding: 0.4rem 0.9rem;
+  border: 0;
+  border-radius: 999px;
+  background: #e5e7eb;
+  color: #1f2937;
+}
+
+button:focus {
+  outline: none;
+}
+
+button[aria-pressed="true"] {
+  background: #1f2937;
+  color: #ffffff;
+}
diff --git a/script.ts b/script.ts
@@ -6,27 +6,36 @@ interface Atelier {
 
 const liste = document.querySelector<HTMLUListElement>('#liste-ateliers')!;
+const boutons = document.querySelectorAll<HTMLButtonElement>('.filtres button');
+let ateliers: Atelier[] = [];
 
-async function charger(): Promise<Atelier[]> {
+async function charger(): Promise<any> {
   const reponse = await fetch('ateliers.json');
-  const donnees: unknown = await reponse.json();
-  if (!Array.isArray(donnees)) throw new Error('Format inattendu');
-  return donnees.filter(estAtelier);
+  return reponse.json();
 }
 
-function afficher(ateliers: Atelier[]): void {
+function afficher(niveau: string): void {
   liste.replaceChildren();
-  for (const atelier of ateliers) {
+  for (const atelier of ateliers.filter((a) => niveau === 'tous' || a.niveau === niveau)) {
     const li = document.createElement('li');
     li.textContent = \`\${atelier.titre} (\${atelier.places} places)\`;
     liste.append(li);
   }
 }
 
-charger().then(afficher);
+boutons.forEach((bouton) => {
+  bouton.addEventListener('click', () => {
+    boutons.forEach((b) => b.setAttribute('aria-pressed', String(b === bouton)));
+    afficher(bouton.dataset.niveau ?? 'tous');
+  });
+});
+
+charger().then((donnees) => {
+  ateliers = donnees;
+  afficher('tous');
+});`;

/** Revue de diff (S2) : des filtres ajoutés par un agent, trois écarts */
export const revueFiltres: RevueDiff = {
  title: 'Revue de diff : les filtres de la page des ateliers',
  request:
    "Sur la page des ateliers, ajoutez trois boutons pour filtrer la liste par niveau (Tous, Débutant, Confirmé). Les ateliers viennent toujours de ateliers.json. Ne changez rien d'autre.",
  agentSummary:
    "Filtres ajoutés, avec aria-pressed pour l'état actif. J'ai harmonisé le style des boutons et simplifié le chargement des données.",
  code: diffFiltres,
  criteria: [
    {
      category: 'accessibility',
      severity: 'high',
      issue: 'Le focus clavier est supprimé.',
      explanation:
        "button:focus { outline: none; } retire l'indicateur de focus de tous les boutons, sans style de remplacement : au clavier, on ne sait plus où l'on est (critère WCAG 2.4.7). Demandez de supprimer la règle, ou de la remplacer par un style :focus-visible bien contrasté.",
      lines: rangsDe(diffFiltres, '+button:focus {', '+  outline: none;'),
      learnedIn: { href: '/02-integration-maitrisee/05-outils-workflow/03-accessibilite/#les-10-quick-wins', label: 'Accessibilité WCAG, « Les 10 quick wins » (2.5.3)' },
    },
    {
      category: 'maintainability',
      severity: 'medium',
      issue: 'Un sélecteur trop large restyle tous les boutons du site.',
      explanation:
        "button { … } et button:focus s'appliquent à chaque bouton de chaque page qui charge styles.css (« S'inscrire », la recherche…), pas seulement aux filtres. C'est l'« harmonisation » annoncée dans le résumé : un changement que personne n'a demandé. Limitez les règles au composant : .filtres button.",
      lines: rangsDe(diffFiltres, '+button {', '+button[aria-pressed="true"] {'),
      learnedIn: { href: '/01-fondations/03-css-les-bases/01-selecteurs-cascade/#les-sélecteurs-de-base', label: 'Sélecteurs et cascade, « Les sélecteurs de base » (1.3.1)' },
    },
    {
      category: 'maintainability',
      severity: 'medium',
      issue: 'La validation des données a disparu, remplacée par any.',
      explanation:
        "L'ancienne version recevait le JSON en unknown et ne gardait que les objets reconnus par estAtelier. Promise<any> fait taire TypeScript : si ateliers.json change de forme, l'erreur apparaîtra loin de sa cause, ou pas du tout. « Simplifier » ne faisait pas partie de la demande : demandez de restaurer la garde.",
      lines: rangsDe(diffFiltres, '+async function charger(): Promise<any>', "-  const donnees: unknown", '-  return donnees.filter(estAtelier);', '+  return reponse.json();'),
      learnedIn: { href: '/02-integration-maitrisee/02-typescript/04-typescript-dans-le-navigateur/', label: 'TypeScript dans le navigateur, « Les données reçues : le piège de as » (2.2.4)' },
    },
  ],
  decision: 'modifier',
  decisionExplanation:
    "La fonctionnalité demandée est là et bien faite (groupe nommé, aria-pressed tenu à jour). Les trois écarts se corrigent en quelques lignes, chacun par un commentaire précis : supprimer outline: none, préfixer les règles par .filtres, restaurer unknown et estAtelier. Avant d'approuver la version corrigée, refaites le test du clavier.",
  falseAlarms: [
    {
      lines: rangsDe(diffFiltres, '+    <div class="filtres" role="group"'),
      explanation:
        'Correct : role="group" et aria-label regroupent les trois boutons sous un nom, annoncé par les lecteurs d\'écran.',
    },
    {
      lines: rangsDe(diffFiltres, '+    boutons.forEach((b) => b.setAttribute'),
      explanation:
        "Correct : un seul bouton reste enfoncé, et l'état annoncé (aria-pressed) est le même que l'état dessiné (le sélecteur [aria-pressed=\"true\"]).",
    },
  ],
};
