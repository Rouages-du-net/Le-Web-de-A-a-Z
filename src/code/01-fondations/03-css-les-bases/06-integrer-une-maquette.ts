// Code des exemples interactifs de la page `01-fondations/03-css-les-bases/06-integrer-une-maquette.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Variables relevées sur la planche de styles de La Rustine, partagées par les playgrounds. */
const variables = `/* Relevé sur la planche de styles de La Rustine (valeurs de la maquette en px, 1rem = 16px) */
:root {
  /* Couleurs */
  --couleur-texte: #1f2933;
  --couleur-fond: #ffffff;
  --couleur-fond-doux: #f4f1ea;
  --couleur-primaire: #1d6b4f;
  --couleur-primaire-fonce: #14523c;
  --couleur-bordure: #d6d1c4;
  --couleur-discret: #5f6670;       /* maquette : #8a8f98, contraste insuffisant, corrigé après accord */
  --couleur-focus: #b45309;
  --couleur-focus-sombre: #f2b33d;  /* ajouté : le focus orange ne se voit pas sur le pied de page */

  /* Espacements : 4, 8, 16, 24, 32, 48, 64 */
  --espace-1: 0.25rem;
  --espace-2: 0.5rem;
  --espace-3: 1rem;
  --espace-4: 1.5rem;
  --espace-5: 2rem;
  --espace-6: 3rem;
  --espace-7: 4rem;

  /* Formes */
  --rayon-bouton: 0.5rem;   /* 8 */
  --rayon-carte: 0.75rem;   /* 12 */
  --largeur-contenu: 66rem; /* 1056 */
}`;

/** Les variables à l'œuvre sur trois composants et leurs états */
export const playgroundVariables: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Variables de La Rustine</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <main>
    <h1>Les composants de la planche</h1>
    <p>
      <a class="bouton bouton-principal" href="#adherer">Adhérer</a>
      <a class="bouton bouton-secondaire" href="#horaires">Voir les horaires</a>
    </p>
    <p><a href="#crevaison">S'inscrire</a></p>
    <p class="discret">Samedi 16 janvier, 10 h</p>
  </main>
</body>
</html>`,
  '/styles.css': `${variables}

/* Essayez : changez --couleur-primaire ci-dessus, tout suit. */

body {
  margin: 0;
  padding: var(--espace-5);
  font-family: system-ui, sans-serif;
  font-size: 1rem;
  line-height: 1.5;
  color: var(--couleur-texte);
  background: var(--couleur-fond-doux);
}

h1 {
  font-size: 1.75rem;
  line-height: 1.3;
}

a {
  color: var(--couleur-primaire);
}

a:hover {
  color: var(--couleur-primaire-fonce);
}

a:focus-visible {
  outline: 3px solid var(--couleur-focus);
  outline-offset: 3px;
}

.bouton {
  display: inline-block;
  padding: 0.625rem var(--espace-4); /* 48 de haut : 2 + 10 + 24 (interligne) + 10 + 2 */
  border: 2px solid var(--couleur-primaire);
  border-radius: var(--rayon-bouton);
  font-weight: bold;
  text-decoration: none;
}

.bouton-principal {
  background: var(--couleur-primaire);
  color: var(--couleur-fond);
}

.bouton-principal:hover {
  background: var(--couleur-primaire-fonce);
  border-color: var(--couleur-primaire-fonce);
  color: var(--couleur-fond);
}

.bouton-secondaire:hover {
  background: var(--couleur-primaire);
  color: var(--couleur-fond);
}

.discret {
  font-size: 0.875rem;
  line-height: 1.43;
  color: var(--couleur-discret);
}`,
};

/** Quiz : la largeur réelle d'une carte cotée 336 px */
export const quizCarte = `/* La maquette : carte de 336 px, marge interne 24 px, filet 1 px */
.carte {
  width: 336px;
  padding: 24px;
  border: 1px solid #d6d1c4;
}
/* Aucune règle box-sizing dans la feuille de style. */`;

/** Exercice : intégrer la section « Ce que nous faisons » */
export const exerciceCartes: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>La Rustine : nos activités</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <main>
    <section class="activites">
      <div class="conteneur">
        <h2>Ce que nous faisons</h2>
        <ul class="cartes">
          <li class="carte">
            <svg class="icone" width="48" height="48" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
              <path d="M8 40 L32 16 M26 10 a10 10 0 1 0 12 12" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
            </svg>
            <h3>Réparer ensemble</h3>
            <p>Venez avec votre vélo : un ou une bénévole vous guide, vous gardez la main sur les outils.</p>
          </li>
          <li class="carte">
            <svg class="icone" width="48" height="48" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
              <g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="10" cy="32" r="9"/><circle cx="38" cy="32" r="9"/><path d="M10 32 L22 14 L38 32 M18 10 L28 10"/>
              </g>
            </svg>
            <h3>Vélos d'occasion</h3>
            <p>Nous remettons en état des vélos donnés et les revendons à petit prix aux adhérents.</p>
          </li>
          <li class="carte">
            <svg class="icone" width="48" height="48" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
              <g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round">
                <circle cx="16" cy="14" r="7"/><circle cx="34" cy="14" r="7"/><path d="M4 44 a12 12 0 0 1 24 0 M22 44 a12 12 0 0 1 24 0"/>
              </g>
            </svg>
            <h3>Ateliers thématiques</h3>
            <p>Freins, éclairage, crevaison : une heure pour apprendre un geste précis, en petit groupe.</p>
          </li>
        </ul>
      </div>
    </section>
  </main>
</body>
</html>`,
  '/styles.css': `${variables}

*, *::before, *::after {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: system-ui, sans-serif;
  font-size: 1rem;
  line-height: 1.5;
  color: var(--couleur-texte);
  background: var(--couleur-fond);
}

/* À vous, en n'utilisant que les variables ci-dessus :
   1. .activites : marges internes de 64 en haut et en bas ;
   2. .conteneur : 1056 au plus, centré, 24 de marge interne sur les côtés ;
   3. h2 : 28 / 36, gras, 0 au-dessus, 24 sous le titre ;
   4. .cartes : une liste sans puces ni marges, trois cartes côte à côte
      séparées de 24, empilées sur un écran étroit ;
   5. .carte : marge interne 24, filet 1 px « bordure », rayon 12 ;
   6. .icone en couleur primaire ; h3 : 20 / 28, 16 sous l'icône, 8 au-dessus du texte ;
      le paragraphe sans marge. */
`,
};

/** La page d'accueil entière : une intégration possible, à comparer à la vôtre */
export const playgroundPage: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>La Rustine, atelier vélo associatif</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <header class="entete">
    <div class="conteneur entete-contenu">
      <a class="logo" href="#">
        <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
          <circle cx="16" cy="16" r="16" fill="currentColor"/><circle cx="16" cy="16" r="6" fill="#ffffff"/>
        </svg>
        La Rustine
      </a>
      <nav aria-label="Menu principal">
        <ul class="menu">
          <li><a class="menu-lien" href="#atelier">L'atelier</a></li>
          <li><a class="menu-lien" href="#horaires">Horaires</a></li>
          <li><a class="menu-lien" href="#ateliers">Ateliers</a></li>
          <li><a class="menu-lien" href="#contact">Contact</a></li>
          <li><a class="bouton bouton-principal" href="#adherer">Adhérer</a></li>
        </ul>
      </nav>
    </div>
  </header>

  <main>
    <section class="accueil">
      <div class="conteneur accueil-contenu">
        <div class="accueil-texte">
          <h1>Réparez votre vélo, on vous guide.</h1>
          <p class="chapo">Un atelier associatif où l'on apprend à entretenir son vélo soi-même,
            avec les outils et les conseils des bénévoles. Ouvert à toutes et à tous.</p>
          <p class="boutons">
            <a class="bouton bouton-principal" href="#atelier">Venir à l'atelier</a>
            <a class="bouton bouton-secondaire" href="#horaires">Voir les horaires</a>
          </p>
        </div>
        <!-- Dans le projet : <img src="images/atelier.webp" width="1008" height="568" …>.
             Ici, un aplat de la même proportion tient la place de la photo. -->
        <img class="accueil-photo" width="1008" height="568"
             src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 9'%3E%3Crect width='16' height='9' fill='%23cfc8b8'/%3E%3C/svg%3E"
             alt="Une bénévole montre à un adhérent comment régler le dérailleur de son vélo.">
      </div>
    </section>

    <section class="activites" id="atelier">
      <div class="conteneur">
        <h2>Ce que nous faisons</h2>
        <ul class="cartes">
          <li class="carte">
            <svg class="icone" width="48" height="48" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
              <path d="M8 40 L32 16 M26 10 a10 10 0 1 0 12 12" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
            </svg>
            <h3>Réparer ensemble</h3>
            <p>Venez avec votre vélo : un ou une bénévole vous guide, vous gardez la main sur les outils.</p>
          </li>
          <li class="carte">
            <svg class="icone" width="48" height="48" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
              <g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="10" cy="32" r="9"/><circle cx="38" cy="32" r="9"/><path d="M10 32 L22 14 L38 32 M18 10 L28 10"/>
              </g>
            </svg>
            <h3>Vélos d'occasion</h3>
            <p>Nous remettons en état des vélos donnés et les revendons à petit prix aux adhérents.</p>
          </li>
          <li class="carte">
            <svg class="icone" width="48" height="48" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
              <g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round">
                <circle cx="16" cy="14" r="7"/><circle cx="34" cy="14" r="7"/><path d="M4 44 a12 12 0 0 1 24 0 M22 44 a12 12 0 0 1 24 0"/>
              </g>
            </svg>
            <h3>Ateliers thématiques</h3>
            <p>Freins, éclairage, crevaison : une heure pour apprendre un geste précis, en petit groupe.</p>
          </li>
        </ul>
      </div>
    </section>

    <section class="prochains" id="ateliers">
      <div class="conteneur">
        <h2>Prochains ateliers</h2>
        <ul class="seances">
          <li class="seance">
            <div>
              <h3>Réparer une crevaison</h3>
              <p class="date">Samedi 16 janvier, 10 h</p>
            </div>
            <a href="#inscription-crevaison">S'inscrire</a>
          </li>
          <li class="seance">
            <div>
              <h3>Régler ses freins</h3>
              <p class="date">Mercredi 20 janvier, 18 h</p>
            </div>
            <a href="#inscription-freins">S'inscrire</a>
          </li>
          <li class="seance">
            <div>
              <h3>Bien s'éclairer l'hiver</h3>
              <p class="date">Samedi 30 janvier, 14 h</p>
            </div>
            <a href="#inscription-eclairage">S'inscrire</a>
          </li>
        </ul>
      </div>
    </section>
  </main>

  <footer class="pied" id="contact">
    <div class="conteneur pied-contenu">
      <div>
        <p><strong>La Rustine, atelier vélo associatif</strong><br>
          12 rue des Tanneurs, Villeneuve<br>
          Mercredi 17 h – 20 h, samedi 10 h – 17 h</p>
        <p class="petit"><a href="#mentions">Mentions légales</a> · <a href="#donnees">Données personnelles</a></p>
      </div>
      <div class="suivre">
        <p>Nous suivre</p>
        <ul class="reseaux">
          <li><a href="#courriel" aria-label="Nous écrire">
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="16" height="12"/><path d="M1 3 L9 10 L17 3"/></g></svg>
          </a></li>
          <li><a href="#lettre" aria-label="Lettre d'information">
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" focusable="false"><path d="M1 2 h16 v14 h-16 z M4 6 h10 M4 10 h10 M4 13 h6" fill="none" stroke="currentColor" stroke-width="2"/></svg>
          </a></li>
          <li><a href="#plan" aria-label="Plan d'accès">
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="2"><path d="M9 17 c-6 -6 -8 -9 -8 -12 a8 8 0 0 1 16 0 c0 3 -2 6 -8 12 z"/><circle cx="9" cy="5" r="2"/></g></svg>
          </a></li>
        </ul>
      </div>
    </div>
  </footer>
</body>
</html>`,
  '/styles.css': `${variables}

/* ===== Base ===== */
*, *::before, *::after {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: system-ui, sans-serif;
  font-size: 1rem;      /* texte 16 / 24 */
  line-height: 1.5;
  color: var(--couleur-texte);
  background: var(--couleur-fond);
}

img {
  max-width: 100%;
  height: auto;
}

h1, h2, h3, p {
  margin: 0;
}

h1 { font-size: 2.5rem; line-height: 1.2; }    /* 40 / 48 */
h2 { font-size: 1.75rem; line-height: 1.3; }   /* 28 / 36 (arrondi) */
h3 { font-size: 1.25rem; line-height: 1.4; }   /* 20 / 28 */

a { color: var(--couleur-primaire); }
a:hover { color: var(--couleur-primaire-fonce); }
a:focus-visible {
  outline: 3px solid var(--couleur-focus);
  outline-offset: 3px;
}

.conteneur {
  /* 1056 de contenu + 2 × 24 de marge interne : la marge interne est comptée dans max-width (border-box) */
  max-width: calc(var(--largeur-contenu) + 2 * var(--espace-4));
  margin: 0 auto;
  padding: 0 var(--espace-4);
}

/* ===== Boutons ===== */
.bouton {
  display: inline-block;
  padding: 0.625rem var(--espace-4); /* 48 de haut : 2 + 10 + 24 (interligne) + 10 + 2 */
  border: 2px solid var(--couleur-primaire);
  border-radius: var(--rayon-bouton);
  font-weight: bold;
  text-decoration: none;
}

.bouton-principal {
  background: var(--couleur-primaire);
  color: var(--couleur-fond);
}

.bouton-principal:hover {
  background: var(--couleur-primaire-fonce);
  border-color: var(--couleur-primaire-fonce);
  color: var(--couleur-fond);
}

.bouton-secondaire:hover {
  background: var(--couleur-primaire);
  color: var(--couleur-fond);
}

/* ===== En-tête ===== */
.entete {
  border-bottom: 1px solid var(--couleur-bordure);
}

.entete-contenu {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: var(--espace-3);
  min-height: 4.5rem;   /* 72 */
  padding-top: var(--espace-2);
  padding-bottom: var(--espace-2);
}

.logo {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 1.375rem;
  font-weight: bold;
  color: var(--couleur-texte);
  text-decoration: none;
}

.logo svg {
  color: var(--couleur-primaire);
}

.menu {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--espace-3) var(--espace-5);
  margin: 0;
  padding: 0;
  list-style: none;
}

.menu-lien {
  color: var(--couleur-texte);
  text-decoration: none;
}

.menu-lien:hover {
  text-decoration: underline;
}

/* ===== Accueil ===== */
.accueil {
  background: var(--couleur-fond-doux);
  padding: var(--espace-7) 0;
}

.accueil-contenu {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--espace-6);
}

.accueil-texte,
.accueil-photo {
  flex: 1 1 20rem;
}

.chapo {
  margin-top: var(--espace-3);
  font-size: 1.125rem;  /* 18 / 28 */
  line-height: 1.55;
}

.boutons {
  display: flex;
  flex-wrap: wrap;
  gap: var(--espace-3);
  margin-top: var(--espace-5);
}

.accueil-photo {
  min-width: 0;
  border-radius: var(--rayon-carte);
}

/* ===== Activités ===== */
.activites {
  padding: var(--espace-7) 0;
}

.activites h2,
.prochains h2 {
  margin-bottom: var(--espace-4);
}

.cartes {
  display: flex;
  flex-wrap: wrap;
  gap: var(--espace-4);
  margin: 0;
  padding: 0;
  list-style: none;
}

.carte {
  flex: 1 1 15rem;
  padding: var(--espace-4);
  border: 1px solid var(--couleur-bordure);
  border-radius: var(--rayon-carte);
}

.icone {
  display: block;
  color: var(--couleur-primaire);
}

.carte h3 {
  margin: var(--espace-3) 0 var(--espace-2);
}

/* ===== Prochains ateliers ===== */
.prochains {
  background: var(--couleur-fond-doux);
  padding: var(--espace-7) 0;
}

.seances {
  margin: 0;
  padding: 0;
  list-style: none;
  border-top: 1px solid var(--couleur-bordure);
}

.seance {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: var(--espace-2) var(--espace-4);
  padding: var(--espace-3) 0;
  border-bottom: 1px solid var(--couleur-bordure);
}

.seance h3 {
  font-size: 1.125rem;  /* 18 / 28 */
  line-height: 1.55;
}

.date {
  font-size: 0.875rem;  /* 14 / 20 */
  line-height: 1.43;
  color: var(--couleur-discret);
}

/* ===== Pied de page ===== */
.pied {
  padding: var(--espace-6) 0;
  background: var(--couleur-texte);
  color: var(--couleur-fond);
}

.pied a {
  color: var(--couleur-fond);
}

.pied a:focus-visible {
  outline-color: var(--couleur-focus-sombre);
}

.pied-contenu {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: var(--espace-4);
}

.petit {
  margin-top: var(--espace-3);
  font-size: 0.875rem;
}

.suivre {
  display: flex;
  align-items: center;
  gap: var(--espace-3);
}

.reseaux {
  display: flex;
  gap: var(--espace-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

/* Écart volontaire : icônes de 18 sur la maquette, cibles portées à 24 (WCAG 2.2, 2.5.8) */
.reseaux a {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 1.5rem;
  height: 1.5rem;
}`,
};
