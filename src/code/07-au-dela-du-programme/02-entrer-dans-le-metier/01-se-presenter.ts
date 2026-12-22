// Code des exemples interactifs de la page `07-au-dela-du-programme/02-entrer-dans-le-metier/01-se-presenter.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quiz : un secret retiré du code, mais resté dans l'historique. */
export const quizSecret = `$ git log --oneline
b71c0de Retire la clé météo du code
4e2a9f1 Ajoute la page des prévisions
09c3d55 Premier commit

$ git show 4e2a9f1 -- src/meteo.ts
+const CLE_API = "7f3a…c21e";   // la vraie clé du compte de l'équipe

# Le dépôt est privé. Vous voulez le rendre public ce soir
# pour l'épingler sur votre profil.`;

/** Quiz : trois débuts de message de candidature. */
export const quizMessage = `A. Bonjour, étudiant motivé, dynamique et passionné par les nouvelles
   technologies, je recherche un stage dans votre entreprise, leader de son
   secteur. Vous trouverez mon CV ci-joint.

B. Bonjour, je suis en deuxième année de BUT MMI et je cherche un stage de
   dix semaines à partir du 5 avril. Votre agence a publié la refonte du site
   du réseau de bibliothèques : la recherche s'utilise au clavier, ce que j'ai
   moi-même travaillé sur un catalogue de prêt (lien). Accueillez-vous des
   stagiaires au développement front ce printemps ?

C. Bonjour, je maîtrise HTML, CSS, JavaScript, TypeScript, React, Vue, Svelte,
   Node, PHP, SQL, Docker, Figma et l'IA. Je suis disponible immédiatement et
   prêt à relever tous les défis. Quand pouvons-nous nous appeler ?`;

/** Playground : un gabarit de portfolio, une page, sans JavaScript. */
export const playgroundPortfolio: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Prénom Nom, développement web front</title>
  <meta name="description" content="Trois projets web réalisés en BUT MMI. Recherche un stage de dix semaines en avril.">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <a class="evitement" href="#contenu">Aller au contenu</a>

  <header>
    <p class="nom">Prénom Nom</p>
    <nav aria-label="Navigation principale">
      <ul>
        <li><a href="#projets">Projets</a></li>
        <li><a href="#parcours">Parcours</a></li>
        <li><a href="#contact">Contact</a></li>
      </ul>
    </nav>
  </header>

  <main id="contenu" tabindex="-1">
    <!-- 1. Qui vous êtes, ce que vous cherchez : deux phrases -->
    <h1>Je développe des interfaces web qui s'utilisent aussi au clavier</h1>
    <p class="accroche">
      En deuxième année de BUT MMI à [ville], je cherche un stage de dix
      semaines à partir du [date], en développement front.
    </p>

    <!-- 2. Deux ou trois projets, le plus solide en premier -->
    <section id="projets" aria-labelledby="titre-projets">
      <h2 id="titre-projets">Projets</h2>

      <article>
        <h3>L'outilthèque : emprunter une perceuse en ligne</h3>
        <p class="cadre">Projet de cours, équipe de quatre, S2</p>
        <dl>
          <dt>Problème</dt>
          <dd>Les adhérents ne savaient pas quels outils étaient disponibles avant de se déplacer.</dd>
          <dt>Mon rôle</dt>
          <dd>Le catalogue et ses filtres. L'API et la base ont été faites par l'équipe.</dd>
          <dt>Une décision</dt>
          <dd>Garder les filtres dans l'adresse de la page, pour qu'une recherche se partage par un lien.</dd>
          <dt>La preuve</dt>
          <dd>Le parcours de réservation, testé au clavier seul par trois personnes.</dd>
        </dl>
        <p class="liens">
          <a href="https://example.org/outiltheque">Voir le site de l'outilthèque</a>
          <a href="https://example.org/outiltheque/code">Lire le code de l'outilthèque</a>
        </p>
      </article>

      <article>
        <h3>[Titre du deuxième projet : ce qu'il permet de faire]</h3>
        <p class="cadre">[Cadre, taille de l'équipe, période]</p>
        <p>[Même structure : problème, rôle, décision, preuve, lien.]</p>
      </article>
    </section>

    <!-- 3. Le parcours, court : le détail est dans le CV -->
    <section id="parcours" aria-labelledby="titre-parcours">
      <h2 id="titre-parcours">Parcours</h2>
      <ul>
        <li>BUT MMI, parcours développement web, [ville], depuis [année]</li>
        <li>[Emploi, association, projet personnel : une ligne chacun]</li>
      </ul>
    </section>
  </main>

  <footer id="contact" tabindex="-1">
    <h2>Contact</h2>
    <p>
      <a href="mailto:prenom.nom@example.org">prenom.nom@example.org</a>
    </p>
    <p>Site écrit en HTML et CSS, sans traceur. Dernière mise à jour : [mois, année].</p>
  </footer>
</body>
</html>`,
  '/styles.css': `/* Une seule couleur d'accent, deux thèmes, une colonne. */
:root {
  color-scheme: light dark;
  --fond: #ffffff;
  --texte: #1c1c22;
  --discret: #55555f;
  --accent: #1d4ed8;
  --trait: #d4d4dc;
}

@media (prefers-color-scheme: dark) {
  :root {
    --fond: #16161c;
    --texte: #ececf1;
    --discret: #b3b3bf;
    --accent: #9dbcff;
    --trait: #3d3d49;
  }
}

* { box-sizing: border-box; }

body {
  margin: 0 auto;
  max-width: 42rem;
  padding: 1.25rem;
  background: var(--fond);
  color: var(--texte);
  font: 1.0625rem/1.6 system-ui, sans-serif;
}

a { color: var(--accent); text-underline-offset: 0.2em; }

:focus-visible {
  outline: 3px solid var(--accent);
  outline-offset: 3px;
}

/* Le contenu reçoit le focus par le lien d'évitement : pas de cadre autour de tout. */
main:focus, footer:focus { outline: none; }

.evitement {
  position: absolute;
  left: -100vw;
}
.evitement:focus { position: static; }

header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0.5rem 1.5rem;
  align-items: baseline;
}
.nom { margin: 0; font-weight: 700; }
nav ul {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 1.25rem;
  margin: 0;
  padding: 0;
  list-style: none;
}
nav a { display: inline-block; padding: 0.25rem 0; }

h1 { font-size: 1.75rem; line-height: 1.2; margin: 2.5rem 0 0.75rem; text-wrap: balance; }
h2 { font-size: 1.25rem; margin: 2.5rem 0 0.75rem; }
h3 { font-size: 1.125rem; margin: 0; }

.accroche { font-size: 1.125rem; margin: 0; }
.cadre { color: var(--discret); margin: 0.25rem 0 1rem; }

article {
  border-top: 1px solid var(--trait);
  padding: 1.25rem 0;
}

dl { margin: 0; }
dt { font-weight: 700; }
dd { margin: 0 0 0.75rem; }

.liens { display: flex; flex-wrap: wrap; gap: 0.5rem 1.5rem; margin: 0; }

footer { border-top: 1px solid var(--trait); margin-top: 2rem; }

@media (min-width: 36rem) {
  dl { display: grid; grid-template-columns: 8rem 1fr; gap: 0.5rem 1rem; }
  dd { margin: 0; }
  .liens { margin-top: 1rem; }
}

@media print {
  .evitement, nav { display: none; }
}`,
};
