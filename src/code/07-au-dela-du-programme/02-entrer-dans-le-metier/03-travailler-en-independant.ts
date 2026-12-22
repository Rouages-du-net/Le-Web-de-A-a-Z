// Exemples du chapitre 7.2.3. Personnes, entreprises et montants fictifs.
// Les taux et seuils viennent de src/data/independant.ts.
import { CHIFFRES, v } from '../../../data/independant.ts';
import { calculerPrix, euros, jours, joursPourBudget, pourcent, tauxTotal, type Hypotheses } from '../../../lib/prix-independant.ts';

// Ici et non dans la page : check:mdx prendrait « code.travail » pour un export manquant.
export const urlDissimulation = 'https://code.travail.gouv.fr/code-du-travail/l8221-3';

export const quizStatut = `Proposition d'une agence web à une étudiante de deuxième année :

- « Crée ta micro-entreprise, tu nous factureras chaque mois. »
- Présence dans les locaux du lundi au vendredi, de 9 h à 17 h.
- L'agence fournit l'ordinateur et répartit les tickets chaque matin.
- Les congés sont validés par la responsable de l'équipe.
- Aucun autre client pendant la mission.`;

export const quizCotisations = `Mars : une facture encaissée    900 €
Mars : une licence achetée      300 €
Il reste sur le compte          600 €`;

export const devisFautif = `DEVIS n° 2027-001
Camille Exemple, création de sites internet
camille@exemple.fr

Client : Fournil Fictif SARL, 12 rue Inventée, Ville-Exemple
Date : 12 janvier 2027

Objet : nouveau site de la boulangerie
Site internet complet ........................... 1 500 €
Modifications à volonté ......................... offertes
TVA 20 % ........................................ 300 €
Total TTC ....................................... 1 800 €

Versement à la commande : 540 €
Solde : 90 jours après la facture
Pénalités de retard : 3 % par an
Droits : tous droits cédés, etc.
Nom de domaine et hébergement : au nom de Camille Exemple

Bon pour accord, date et signature :`;

/** Lignes du devis corrigé (€) : leur somme doit rester égale au total écrit plus bas (vérifié par le test) */
export const lignesDevis = [200, 350, 600, 100, 150, 100];

export const devisCorrige = `DEVIS n° 2027-001, valable jusqu'au 12 février 2027
Camille Exemple, entrepreneur individuel (EI)
1 rue du Modèle, Ville-Exemple - SIREN 000 000 000
camille@exemple.fr

Client : Fournil Fictif SARL, 12 rue Inventée, Ville-Exemple
Date : 12 janvier 2027

Objet : création du site vitrine de la boulangerie, cinq pages
1. Cadrage : une réunion, plan validé par écrit .... 200 €
2. Maquette, deux écrans, deux allers-retours ...... 350 €
3. Intégration de cinq pages, mobile compris ....... 600 €
4. Textes et photos du client mis en place ......... 100 €
5. Tests : navigateurs, clavier, contrastes ........ 150 €
6. Mise en ligne et prise en main (deux heures) .... 100 €
Total ............................................ 1 500 €
TVA non applicable, art. L. 223 et s. du CIBS

Non compris : rédaction, photos, référencement payant,
maintenance. Toute demande en plus : nouveau devis.
Livraison : six semaines après réception des contenus.

Acompte à la commande : 450 € (30 %). Solde à la recette.
Factures payables à ${v.delaiDefaut}. En cas de retard : pénalités
au taux de trois fois l'intérêt légal et indemnité
forfaitaire de ${v.indemnite}.

Droits d'auteur : clause jointe, prix compris dans le total.
Nom de domaine et hébergement : souscrits et payés par
le client, à son nom ; Camille Exemple reçoit un accès
le temps du projet.

Bon pour accord, date et signature :`;

export const clauseCession = `Après paiement complet, Camille Exemple cède à Fournil
Fictif SARL, à titre exclusif, sur les maquettes et le code
créés pour ce devis :
- droits cédés : reproduction, représentation, adaptation ;
- destination : le site internet du client et sa communication,
  en ligne et imprimée ;
- territoire : le monde entier ;
- durée : la durée légale de protection du droit d'auteur ;
- prix : compris dans le total du devis, 1 500 €.

Ne sont pas cédés, et restent sous leur propre licence :
les bibliothèques libres, les polices et les images listées
en annexe.
Camille Exemple peut présenter le site dans son portfolio.`;

export const refus = `Bonjour,

Merci d'avoir pensé à moi. Je ne prends pas ce projet : avec le délai
demandé, je ne pourrais pas tester le paiement en ligne correctement.

Si une première version sans paiement vous convient, je peux vous
envoyer un devis. Sinon, je vous conseille une agence qui a déjà
livré une boutique en ligne.

Bonne suite pour votre projet,`;

// --- Mille euros encaissés, en activité libérale et sans Acre
const taux = tauxTotal('liberal', false);
export const mille = {
  taux: pourcent(taux),
  cotisations: euros(1000 * taux),
  imposable: euros(1000 * (1 - CHIFFRES.abattementLiberal.valeur / 100)),
  tauxAcre: pourcent(tauxTotal('liberal', true)),
};

// --- Exercice : site vitrine d'une association
export const lots: { nom: string; jours: number; reduit: number }[] = [
  { nom: 'Cadrage et plan du site', jours: 1, reduit: 0.5 },
  { nom: 'Maquettes', jours: 1.5, reduit: 1 },
  { nom: 'Intégration', jours: 3, reduit: 2 },
  { nom: 'Mise en place des contenus fournis', jours: 1, reduit: 0 },
  { nom: 'Tests et accessibilité', jours: 1, reduit: 1 },
  { nom: 'Mise en ligne et prise en main', jours: 1, reduit: 0.5 },
];
const somme = (cle: 'jours' | 'reduit') => lots.reduce((total, lot) => total + lot[cle], 0);

export const depart: Hypotheses = {
  activite: 'liberal', acre: false, revenu: 6000, frais: 480, joursFactures: 30, joursMission: somme('jours'), marge: 20,
};
export const BUDGET = 1800;

const complet = calculerPrix(depart)!;
const reduit = calculerPrix({ ...depart, joursMission: somme('reduit') })!;
export const chiffrage = {
  revenu: euros(depart.revenu),
  frais: euros(depart.frais),
  joursMission: jours(depart.joursMission),
  joursMarge: jours(depart.joursMission * (1 + depart.marge / 100)),
  taux: pourcent(complet.taux),
  chiffreAffaires: euros(complet.chiffreAffaires),
  journee: euros(complet.journee),
  forfait: euros(complet.forfait),
  cotisations: euros(complet.cotisationsForfait),
  budget: euros(BUDGET),
  joursBudget: jours(joursPourBudget(BUDGET, complet.journee, depart.marge)),
  joursReduit: jours(somme('reduit')),
  forfaitReduit: euros(reduit.forfait),
  forfaitReduitBrut: reduit.forfait,
};
