// Code des exemples interactifs de la page `02-integration-maitrisee/01-css-avance/02-animations.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Transitions — hover et focus */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <div class="demo">
    <button class="bouton">Survolez-moi</button>
    <div class="carte">
      <h2>Carte interactive</h2>
      <p>Survolez pour voir l'effet de profondeur.</p>
    </div>
  </div>
</body>
</html>`,
    '/styles.css': `body {
  font-family: system-ui, sans-serif;
  display: flex;
  justify-content: center;
  padding: 3rem;
  background: #f8fafc;
}

.demo {
  display: flex;
  gap: 2rem;
  align-items: start;
}

.bouton {
  padding: 0.75rem 1.5rem;
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
  /* Ciblez les propriétés spécifiques */
  transition: background 0.2s ease,
              transform 0.2s ease;
}

.bouton:hover {
  background: #1d4ed8;
  transform: scale(1.05);
}

/* Accessibilité : focus visible */
.bouton:focus-visible {
  outline: 2px solid #3b82f6;
  outline-offset: 3px;
}

.carte {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  max-width: 250px;
  /* transform : sans recalcul de mise en page */
  transition: transform 0.3s ease,
              box-shadow 0.3s ease;
}

.carte:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0,0,0,0.12);
}`
};

/** @keyframes — spinner et pulse */
export const playground2: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <div class="demo">
    <div class="spinner" role="status" aria-label="Chargement en cours"></div>
    <button class="bouton-pulse">Notification</button>
    <div class="apparition">
      <h2>Bonjour !</h2>
      <p>Cette carte est apparue avec une animation.</p>
    </div>
  </div>
</body>
</html>`,
    '/styles.css': `body {
  font-family: system-ui, sans-serif;
  display: flex;
  justify-content: center;
  padding: 3rem;
  background: #f8fafc;
}

.demo {
  display: flex;
  gap: 2rem;
  align-items: center;
}

/* Animation 1 : Spinner (infinite) */
@keyframes rotation {
  from { transform: rotate(0deg); }
  to   { transform: rotate(360deg); }
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #e2e8f0;
  border-top-color: #3b82f6;
  border-radius: 50%;
  animation: rotation 0.8s linear infinite;
}

/* Animation 2 : Pulse (infinite) */
@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50%      { transform: scale(1.08); }
}

.bouton-pulse {
  padding: 0.6rem 1.2rem;
  background: #dc2626;
  color: white;
  border: none;
  border-radius: 20px;
  font-size: 0.9rem;
  cursor: pointer;
  animation: pulse 2s ease-in-out infinite;
}

/* Animation 3 : Bounce-in (une seule fois) */
@keyframes bounceIn {
  0%   { opacity: 0; transform: scale(0.8) translateY(20px); }
  60%  { transform: scale(1.05) translateY(-5px); }
  100% { opacity: 1; transform: scale(1) translateY(0); }
}

.apparition {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  max-width: 220px;
  animation: bounceIn 0.6s ease-out;
}

.apparition h2 { margin: 0 0 0.5rem; color: #1e40af; }
.apparition p { margin: 0; font-size: 0.85rem; }

/* Mouvement réduit : on supprime les boucles décoratives
   et on ralentit le spinner, qui porte une information. */
@media (prefers-reduced-motion: reduce) {
  .bouton-pulse { animation: none; }
  .apparition { animation-name: fondu; }
  .spinner { animation-duration: 3s; }
}

@keyframes fondu {
  from { opacity: 0; }
  to   { opacity: 1; }
}`
};

/** Laquelle de ces 3 propriétés animées cause des problèmes de performance ? */
export const quiz1 = `button {
  background: #3b82f6;
  transition: all 0.3s ease;
}
button:hover {
  background: #1d4ed8;
  transform: scale(1.05);
  margin-left: 10px;
}`;

/** Transition déclarée seulement sur :hover */
export const quiz2 = `.bouton {
  background: #3b82f6;
}

.bouton:hover {
  background: #1d4ed8;
  transition: background 0.3s ease;
}

/* On survole le bouton, puis on retire la souris. */`;
