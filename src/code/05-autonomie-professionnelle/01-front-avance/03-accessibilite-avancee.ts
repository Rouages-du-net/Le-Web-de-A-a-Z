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
  <p>Testez au clavier : Tab pour entrer dans la liste d'onglets, ← → pour changer d'onglet (il s'active dès qu'il reçoit le focus).</p>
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

  // Afficher le panneau correspondant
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

/** Nom accessible : que lit le lecteur d'écran ? */
export const quiz2 = `<button type="button" aria-label="Fermer la fenêtre">
  <svg aria-hidden="true" width="16" height="16"><!-- croix --></svg>
  Fermer
</button>`;

/** Modale : version fautive contre <dialog> natif (React) */
export const playground2: Record<string, string> = {
  '/App.tsx': `import { useEffect, useRef, useState } from 'react';

// ❌ Version fautive : une modale « dessinée » avec des div
function ModaleFautive({ onFermer }: { onFermer: () => void }) {
  return (
    <div className="overlay">
      <div className="modale">
        <div className="titre">Supprimer le projet ?</div>
        <p>Cette action est définitive.</p>
        <div className="actions">
          <div className="bouton" onClick={onFermer}>Annuler</div>
          <div className="bouton danger" onClick={onFermer}>Supprimer</div>
        </div>
      </div>
    </div>
  );
}

// ✅ Version accessible : <dialog> ouvert avec showModal()
interface ModaleProps {
  ouverte: boolean;
  onFermer: () => void;
}

function ModaleAccessible({ ouverte, onFermer }: ModaleProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const annulerRef = useRef<HTMLButtonElement>(null);
  const declencheurRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (ouverte && !dialog.open) {
      declencheurRef.current = document.activeElement as HTMLElement | null;
      dialog.showModal();          // focus piégé, Échap, arrière-plan inerte
      annulerRef.current?.focus(); // action la moins destructrice en premier
    }
    if (!ouverte && dialog.open) dialog.close();
  }, [ouverte]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="titre-suppression"
      aria-describedby="desc-suppression"
      onClose={() => {
        onFermer();                        // aussi appelé quand on appuie sur Échap
        declencheurRef.current?.focus();   // le focus revient au bouton d'origine
      }}
    >
      <h2 id="titre-suppression">Supprimer le projet ?</h2>
      <p id="desc-suppression">Cette action est définitive.</p>
      <div className="actions">
        <button ref={annulerRef} type="button" onClick={onFermer}>Annuler</button>
        <button type="button" className="danger" onClick={onFermer}>Supprimer</button>
      </div>
    </dialog>
  );
}

export default function App() {
  const [fautive, setFautive] = useState(false);
  const [accessible, setAccessible] = useState(false);

  return (
    <main>
      <h1>Deux modales, un même écran</h1>
      <p>Ouvrez chaque modale <strong>au clavier</strong> (Tab, Entrée), puis essayez
        Tab, Maj+Tab et Échap. Où est le focus ? Que se passe-t-il à la fermeture ?</p>
      <p>
        <button type="button" onClick={() => setFautive(true)}>Ouvrir la version fautive</button>{' '}
        <button type="button" onClick={() => setAccessible(true)}>Ouvrir la version accessible</button>
      </p>
      <p><a href="#">Un lien derrière la modale</a></p>

      {fautive && <ModaleFautive onFermer={() => setFautive(false)} />}
      <ModaleAccessible ouverte={accessible} onFermer={() => setAccessible(false)} />
    </main>
  );
}`,
  '/styles.css': `main { max-width: 36rem; }
button { font: inherit; padding: 0.45rem 0.9rem; border-radius: 6px; border: 1px solid #64748b; background: #fff; cursor: pointer; }
button:focus-visible, a:focus-visible { outline: 3px solid #2563eb; outline-offset: 2px; }
.danger { background: #b91c1c; color: #fff; border-color: #b91c1c; }
.actions { display: flex; gap: 0.5rem; justify-content: flex-end; margin-top: 1rem; }

/* Version fautive */
.overlay { position: fixed; inset: 0; background: rgb(15 23 42 / 0.5); display: grid; place-items: center; }
.modale { background: #fff; padding: 1.5rem; border-radius: 10px; width: min(26rem, 90vw); }
.titre { font-size: 1.25rem; font-weight: 700; }
.bouton { padding: 0.45rem 0.9rem; border-radius: 6px; border: 1px solid #64748b; cursor: pointer; }
.bouton.danger { border-color: #b91c1c; }

/* Version accessible */
dialog { border: none; border-radius: 10px; padding: 1.5rem; width: min(26rem, 90vw); }
dialog::backdrop { background: rgb(15 23 42 / 0.5); }
dialog h2 { margin-top: 0; font-size: 1.25rem; }`,
};
