// Code des exemples interactifs de la page `02-integration-maitrisee/02-typescript/02-objets-et-unions.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Suivi de commandes : statuts et paiements typés */
export const playground1: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Mes commandes</h1>
  <ul id="commandes"></ul>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 36rem;
  margin: 0 auto;
  padding: 1.5rem;
  background: #f8fafc;
  color: #1f2937;
}
#commandes { list-style: none; padding: 0; display: grid; gap: 0.75rem; }
.commande {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 1rem;
}
.commande h2 { margin: 0 0 0.25rem; font-size: 1rem; }
.commande p { margin: 0.25rem 0; font-size: 0.9rem; }
.badge {
  display: inline-block;
  padding: 0.1rem 0.6rem;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 600;
}
.badge.en-attente { background: #fef3c7; color: #92400e; }
.badge.payee { background: #dbeafe; color: #1e40af; }
.badge.expediee { background: #dcfce7; color: #166534; }`,
  '/script.ts': `type Statut = 'en-attente' | 'payee' | 'expediee';

type Paiement =
  | { type: 'carte'; derniersChiffres: string }
  | { type: 'paypal'; email: string }
  | { type: 'virement'; reference: string };

interface Commande {
  readonly id: number;
  client: string;
  total: number;
  statut: Statut;
  paiement: Paiement;
  codePromo?: string; // optionnel
}

const commandes: Commande[] = [
  { id: 101, client: 'Inès', total: 78, statut: 'expediee',
    paiement: { type: 'carte', derniersChiffres: '4242' } },
  { id: 102, client: 'Hugo', total: 29.9, statut: 'payee',
    paiement: { type: 'paypal', email: 'hugo@exemple.fr' }, codePromo: 'BIENVENUE' },
  { id: 103, client: 'Lina', total: 149, statut: 'en-attente',
    paiement: { type: 'virement', reference: 'VIR-2209' } },
];

function libelleStatut(statut: Statut): string {
  switch (statut) {
    case 'en-attente': return 'En attente de paiement';
    case 'payee': return 'Payée';
    case 'expediee': return 'Expédiée';
    default: {
      // Si un statut est ajouté à l'union sans être traité ici,
      // cette ligne devient une erreur dans l'éditeur.
      const impossible: never = statut;
      return impossible;
    }
  }
}

function decrirePaiement(paiement: Paiement): string {
  // Le champ "type" permet à TypeScript de savoir quelles propriétés existent.
  switch (paiement.type) {
    case 'carte': return 'Carte **** ' + paiement.derniersChiffres;
    case 'paypal': return 'PayPal (' + paiement.email + ')';
    case 'virement': return 'Virement ' + paiement.reference;
  }
}

const liste = document.querySelector<HTMLUListElement>('#commandes');

function afficher(): void {
  if (!liste) return; // narrowing : après cette ligne, liste n'est plus null
  liste.innerHTML = '';
  for (const commande of commandes) {
    const li = document.createElement('li');
    li.className = 'commande';
    li.innerHTML =
      '<h2>Commande n°' + commande.id + ' — ' + commande.client + '</h2>' +
      '<span class="badge ' + commande.statut + '">' + libelleStatut(commande.statut) + '</span>' +
      '<p>' + commande.total.toFixed(2) + ' € · ' + decrirePaiement(commande.paiement) + '</p>' +
      (commande.codePromo ? '<p>Code promo : ' + commande.codePromo + '</p>' : '');
    liste.append(li);
  }
}

afficher();

// À vous : ajoutez le statut 'livree' à l'union Statut, puis collez ce
// script dans le TypeScript Playground. Où apparaît l'erreur ? Pourquoi ?
`,
};

/** Quiz : une valeur hors de l'union */
export const quiz1 = `type Statut = 'en-attente' | 'payee' | 'expediee';

interface Commande {
  id: number;
  statut: Statut;
}

const commande: Commande = { id: 1, statut: 'livree' };`;

/** Quiz : propriété optionnelle */
export const quiz2 = `interface Produit {
  nom: string;
  prix: number;
  remise?: number;
}

function prixFinal(p: Produit): number {
  return p.prix - p.remise;
}`;

/** Quiz : readonly */
export const quiz3 = `interface Produit {
  readonly id: number;
  nom: string;
}

const clavier: Produit = { id: 1, nom: 'Clavier' };
clavier.nom = 'Clavier mécanique';
clavier.id = 2;`;
