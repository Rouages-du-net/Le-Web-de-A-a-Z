// Code des exemples interactifs de la page `03-front-moderne/07-heberger-un-service/01-installer-un-service.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quiz : ordre de grandeur du transfert mensuel et des requêtes simultanées. */
export const quizDimensionnement = `const visitesParMois = 6000;
const pagesParVisite = 3;
const poidsPageMo = 2;           // page complète, cache du navigateur vide
const partHeureDePointe = 0.2;   // 20 % des pages du jour vues en une heure
const dureeGenerationS = 0.5;    // temps pour que PHP produise une page

const transfertGo = (visitesParMois * pagesParVisite * poidsPageMo) / 1000;
const pagesParJour = (visitesParMois * pagesParVisite) / 30;
const pagesHeureDePointe = pagesParJour * partHeureDePointe;
const simultanees = (pagesHeureDePointe / 3600) * dureeGenerationS;

console.log(transfertGo, pagesHeureDePointe, simultanees.toFixed(2));`;

const styleBase = `body {
  font-family: system-ui, sans-serif;
  max-width: 46rem;
  margin: 0 auto;
  padding: 1rem;
  color: #1f2937;
  background: #ffffff;
}
h1 { font-size: 1.3rem; margin: 0 0 0.5rem; }
h2 { font-size: 1.05rem; margin: 1rem 0 0.5rem; }
.note { font-size: 0.85rem; color: #475569; }`;

/** Playground : calculateur d'ordre de grandeur pour dimensionner un hébergement. */
export const playgroundDimensionnement: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Dimensionner un blog WordPress</h1>
  <p class="note">Toutes les valeurs sont des hypothèses à remplacer par les vôtres :
  statistiques d'un site existant, mesures sur votre installation, conditions de l'offre visée.</p>

  <form id="formulaire">
    <fieldset>
      <legend>Trafic</legend>
      <label>Visites par mois <input name="visites" type="number" min="0" value="6000"></label>
      <label>Pages par visite <input name="pages" type="number" min="1" step="0.5" value="3"></label>
      <label>Poids d'une page, cache vide (Mo) <input name="poids" type="number" min="0" step="0.1" value="2"></label>
      <label>Part du trafic du jour concentrée sur l'heure de pointe (%)
        <input name="pointe" type="number" min="1" max="100" value="20"></label>
      <label>Durée de génération d'une page par PHP (ms)
        <input name="duree" type="number" min="1" value="500"></label>
    </fieldset>
    <fieldset>
      <legend>Stockage</legend>
      <label>Images ajoutées par mois <input name="images" type="number" min="0" value="40"></label>
      <label>Poids d'une image envoyée (Mo) <input name="poidsImage" type="number" min="0" step="0.1" value="0.4"></label>
      <label>Coefficient des tailles générées <input name="coef" type="number" min="1" step="0.1" value="2"></label>
      <label>Horizon (années) <input name="annees" type="number" min="1" value="3"></label>
      <label>Copies de sauvegarde gardées sur le même compte <input name="copies" type="number" min="0" value="2"></label>
    </fieldset>
    <fieldset>
      <legend>Offre étudiée (valeurs fictives)</legend>
      <label>Espace disque (Go) <input name="quotaDisque" type="number" min="0" value="20"></label>
      <label>Processus PHP simultanés <input name="quotaProcessus" type="number" min="1" value="10"></label>
    </fieldset>
  </form>

  <h2>Ordres de grandeur</h2>
  <dl>
    <dt>Transfert mensuel</dt><dd><output id="transfert"></output></dd>
    <dt>Pages vues à l'heure de pointe</dt><dd><output id="heure"></output></dd>
    <dt>Requêtes PHP simultanées en moyenne à la pointe</dt><dd><output id="simultanees"></output></dd>
    <dt>Médias à l'horizon choisi</dt><dd><output id="medias"></output></dd>
    <dt>Médias et sauvegardes</dt><dd><output id="stockage"></output></dd>
  </dl>
  <p id="verdict" role="status"></p>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `${styleBase}
fieldset { border: 1px solid #cbd5e1; border-radius: 6px; margin: 0 0 0.75rem; padding: 0.5rem 0.75rem; }
legend { font-weight: 600; padding: 0 0.25rem; }
label { display: flex; justify-content: space-between; gap: 1rem; align-items: center; margin: 0.3rem 0; }
input { width: 6.5rem; font: inherit; padding: 0.2rem 0.3rem; border: 1px solid #64748b; border-radius: 4px; }
dl { display: grid; grid-template-columns: 1fr auto; gap: 0.3rem 1rem; }
dt { color: #334155; }
dd { margin: 0; font-weight: 600; font-variant-numeric: tabular-nums; text-align: right; }
#verdict { padding: 0.5rem 0.75rem; border-radius: 6px; }
#verdict.ok { background: #dcfce7; color: #14532d; }
#verdict.alerte { background: #fee2e2; color: #7f1d1d; }`,
  '/script.ts': `const formulaire = document.querySelector<HTMLFormElement>('#formulaire')!;

function nombre(nom: string): number {
  const champ = formulaire.elements.namedItem(nom) as HTMLInputElement;
  const valeur = Number(champ.value);
  return Number.isFinite(valeur) && valeur >= 0 ? valeur : 0;
}

function ecrire(id: string, texte: string): void {
  document.querySelector<HTMLOutputElement>('#' + id)!.value = texte;
}

const format = (n: number, chiffres = 1): string =>
  n.toLocaleString('fr-FR', { maximumFractionDigits: chiffres });

function calculer(): void {
  // Trafic : 1 Go = 1 000 Mo (unités décimales, comme la plupart des offres)
  const pagesParMois = nombre('visites') * nombre('pages');
  const transfertGo = (pagesParMois * nombre('poids')) / 1000;
  const pagesHeure = (pagesParMois / 30) * (nombre('pointe') / 100);
  // Loi de Little : requêtes en cours = arrivées par seconde × durée d'une requête
  const simultanees = (pagesHeure / 3600) * (nombre('duree') / 1000);

  // Stockage : l'original et ses tailles réduites, accumulés sur l'horizon
  const mediasGo = (nombre('images') * 12 * nombre('annees') * nombre('poidsImage') * nombre('coef')) / 1000;
  const totalGo = mediasGo * (1 + nombre('copies'));

  ecrire('transfert', format(transfertGo) + ' Go');
  ecrire('heure', format(pagesHeure, 0));
  ecrire('simultanees', format(simultanees, 2));
  ecrire('medias', format(mediasGo, 2) + ' Go');
  ecrire('stockage', format(totalGo, 2) + ' Go');

  const problemes: string[] = [];
  if (totalGo > 0.8 * nombre('quotaDisque')) {
    problemes.push("le stockage dépasse 80 % de l'espace disque");
  }
  // Une moyenne cache des rafales : on garde une marge d'un facteur 10
  if (simultanees * 10 > nombre('quotaProcessus')) {
    problemes.push('les rafales risquent de saturer les processus PHP (prévoir un cache de pages)');
  }

  const verdict = document.querySelector<HTMLParagraphElement>('#verdict')!;
  verdict.className = problemes.length ? 'alerte' : 'ok';
  verdict.textContent = problemes.length
    ? 'À surveiller : ' + problemes.join(' ; ') + '.'
    : "Ordre de grandeur compatible avec l'offre, marges comprises.";
}

formulaire.addEventListener('input', calculer);
calculer();`,
};

