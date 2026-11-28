// Code des exemples interactifs de la page `05-autonomie-professionnelle/01-front-avance/03-accessibilite-avancee.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Onglets accessibles — ARIA complet */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Onglets accessibles</h1>
  <p>Testez au clavier : Tab pour entrer, ← → pour naviguer, Enter pour sélectionner.</p>
  <div class="tabs-container">
    <div role="tablist" aria-label="Paramètres">
      <button role="tab" aria-selected="true" aria-controls="panel-general" id="tab-general" tabindex="0">
        Général
      </button>
      <button role="tab" aria-selected="false" aria-controls="panel-securite" id="tab-securite" tabindex="-1">
        Sécurité
      </button>
      <button role="tab" aria-selected="false" aria-controls="panel-avance" id="tab-avance" tabindex="-1">
        Avancé
      </button>
    </div>
    <div role="tabpanel" id="panel-general" aria-labelledby="tab-general">
      <h2>Paramètres généraux</h2>
      <p>Nom d'utilisateur, langue, notifications...</p>
    </div>
    <div role="tabpanel" id="panel-securite" aria-labelledby="tab-securite" hidden>
      <h2>Sécurité</h2>
      <p>Mot de passe, authentification 2FA, sessions actives...</p>
    </div>
    <div role="tabpanel" id="panel-avance" aria-labelledby="tab-avance" hidden>
      <h2>Avancé</h2>
      <p>Mode développeur, export de données, suppression de compte...</p>
    </div>
  </div>
  <script src="script.ts"></script>
</body>
</html>`,
    '/styles.css': `body { font-family: system-ui, sans-serif; max-width: 35rem; margin: 2rem auto; padding: 0 1.5rem; background: #f8fafc; }
[role="tablist"] { display: flex; border-bottom: 2px solid #e2e8f0; }
[role="tab"] {
  padding: 0.75rem 1.25rem; background: none; border: none; border-bottom: 2px solid transparent;
  margin-bottom: -2px; cursor: pointer; font-size: 0.95rem; color: #6b7280;
}
[role="tab"][aria-selected="true"] { color: #1e40af; border-bottom-color: #3b82f6; font-weight: 600; }
[role="tab"]:focus-visible { outline: 2px solid #3b82f6; outline-offset: -2px; border-radius: 4px 4px 0 0; }
[role="tab"]:hover { color: #1e40af; background: #eff6ff; }
[role="tabpanel"] { padding: 1.5rem; background: white; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 8px 8px; }
[role="tabpanel"] h2 { margin-top: 0; color: #1e40af; }`,
    '/script.ts': `const tabs = document.querySelectorAll<HTMLButtonElement>('[role="tab"]');
const panels = document.querySelectorAll<HTMLDivElement>('[role="tabpanel"]');

function activateTab(tab: HTMLButtonElement): void {
  // Désactiver tous les onglets
  tabs.forEach(t => {
    t.setAttribute('aria-selected', 'false');
    t.setAttribute('tabindex', '-1');
  });
  panels.forEach(p => { p.hidden = true; });

  // Activer l'onglet cliqué
  tab.setAttribute('aria-selected', 'true');
  tab.setAttribute('tabindex', '0');
  tab.focus();

  // Afficher le panel correspondant
  const panelId = tab.getAttribute('aria-controls');
  const panel = panelId ? document.getElementById(panelId) : null;
  if (panel) panel.hidden = false;
}

tabs.forEach(tab => {
  tab.addEventListener('click', () => activateTab(tab));

  // Navigation clavier (flèches gauche/droite)
  tab.addEventListener('keydown', (e: KeyboardEvent) => {
    const tabsArray = Array.from(tabs);
    const index = tabsArray.indexOf(tab);

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      activateTab(tabsArray[(index + 1) % tabsArray.length]);
    }
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      activateTab(tabsArray[(index - 1 + tabsArray.length) % tabsArray.length]);
    }
  });
});`
};

/** Combien de problèmes d'accessibilité dans ce code ? */
export const quiz1 = `<div class="tabs">
  <div class="tab active" onclick="showTab(1)">Général</div>
  <div class="tab" onclick="showTab(2)">Sécurité</div>
  <div class="tab" onclick="showTab(3)">Avancé</div>
</div>`;
