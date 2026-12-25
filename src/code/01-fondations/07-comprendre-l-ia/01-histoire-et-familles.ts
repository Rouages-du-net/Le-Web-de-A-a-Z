// Code des exemples interactifs de la page `01-fondations/07-comprendre-l-ia/01-histoire-et-familles.mdx`.

/** Un répondeur à règles : aucune donnée, aucun apprentissage */
export const repondeur: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Répondeur à règles</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Accueil du festival (exemple fictif)</h1>
  <form id="formulaire">
    <label for="question">Votre message</label>
    <input id="question" autocomplete="off" value="À quelle heure ça commence ?">
    <button type="submit">Envoyer</button>
  </form>
  <div id="echange" role="log" aria-label="Échange"></div>
  <script src="script.js"></script>
</body>
</html>`,
  '/styles.css': `body { font-family: system-ui, sans-serif; padding: 1rem; color: #1f2937; background: #fff; }
h1 { font-size: 1.2rem; }
label { display: block; font-weight: 600; }
input { width: 100%; box-sizing: border-box; padding: 0.5rem; margin: 0.25rem 0 0.5rem; font: inherit; }
button { padding: 0.5rem 1rem; font: inherit; }
#echange p { margin: 0.5rem 0; padding: 0.5rem 0.75rem; border-radius: 8px; }
.visiteur { background: #e2e8f0; }
.machine { background: #dbeafe; }
.regle { display: block; font-size: 0.85rem; color: #334155; }`,
  '/script.js': `// Tout ce que « sait » ce programme est écrit ici, par un humain.
// Il lit les règles de haut en bas et s'arrête à la première qui convient.
const regles = [
  { motCle: 'heure',   reponse: 'Les portes ouvrent à 18 h.' },
  { motCle: 'parking', reponse: 'Le parking est rue des Tanneurs.' },
  { motCle: 'billet',  reponse: 'Les billets se prennent sur place.' },
  { motCle: 'je suis', reponse: 'Vous êtes [suite] ? Dites-m\\'en plus.' },
];

function repondre(message) {
  const texte = message.toLowerCase();
  for (const regle of regles) {
    const position = texte.indexOf(regle.motCle);
    if (position !== -1) {
      // [suite] : ce que le visiteur a écrit après le mot-clé
      const suite = texte.slice(position + regle.motCle.length).replace(/[.!?]/g, '').trim();
      return { reponse: regle.reponse.replace('[suite]', suite), raison: 'règle « ' + regle.motCle + ' »' };
    }
  }
  return { reponse: 'Je n\\'ai pas compris.', raison: 'aucune règle' };
}

// L'affichage : inutile de le lire pour comprendre le principe.
const formulaire = document.querySelector('#formulaire');
const question = document.querySelector('#question');
const echange = document.querySelector('#echange');

function ajouter(texte, classe, raison) {
  const p = document.createElement('p');
  p.className = classe;
  p.textContent = texte;
  if (raison) {
    const detail = document.createElement('span');
    detail.className = 'regle';
    detail.textContent = 'Pourquoi cette réponse : ' + raison;
    p.append(detail);
  }
  echange.append(p);
}

formulaire.addEventListener('submit', (evenement) => {
  evenement.preventDefault();
  const resultat = repondre(question.value);
  ajouter(question.value, 'visiteur');
  ajouter(resultat.reponse, 'machine', resultat.raison);
});`,
};

export const quizRegles = `Règles, lues de haut en bas :
1. « heure »   → « Les portes ouvrent à 18 h. »
2. « parking » → « Le parking est rue des Tanneurs. »
3. « billet »  → « Les billets se prennent sur place. »

Message : « Le parking ferme à quelle heure ? »`;

export const quizFamille = `Une boutique en ligne dispose de 20 000 anciennes commandes.
Chacune porte une étiquette : « retournée » ou « gardée ».
Elle veut estimer, pour une nouvelle commande, le risque de retour.`;
