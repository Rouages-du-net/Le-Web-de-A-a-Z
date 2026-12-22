// Chiffres du chapitre 7.2.3 « Travailler en indépendant » : seuils, taux, délais, montants.
// SEUL endroit à modifier lors de la mise à jour annuelle. Le texte du chapitre, le tableau
// des sources, le calcul de prix (CalculPrix.tsx) et les corrigés lisent ce fichier.
//
// Mise à jour (en janvier, puis au 1er juillet pour les pénalités de retard et l'Acre) :
// 1. ouvrir l'URL de chaque entrée, relever la valeur et la date « Vérifié le » de la fiche ;
// 2. corriger `valeur`, `verifie`, puis CONSULTE_LE et ANNEE ;
// 3. revoir CHANGEMENTS (ce qui change ensuite) et relancer `npm run test:independant`.
// Ne jamais écrire un chiffre trouvé ailleurs que sur un site officiel.
//
// Module lu aussi par Node (scripts/test-independant.mjs, suppression des types) : pas d'alias
// « @/ », pas de syntaxe TypeScript non effaçable.

/** Date de lecture des sources (toutes les entrées) */
export const CONSULTE_LE = '22/12/2026';
/** Année des taux et des seuils */
export const ANNEE = 2026;

const EN = 'https://entreprendre.service-public.gouv.fr/vosdroits/';
const SP = 'https://www.service-public.gouv.fr/particuliers/vosdroits/';

export type Unite = '€' | '€ HT' | '%' | 'jours' | 'mois' | 'ans' | 'date';
export type Theme = 'Micro-entreprise' | 'Cotisations' | 'Impôt et CFE' | 'TVA et facturation' | 'Clients et paiement' | 'Travail dissimulé';

export interface Chiffre {
  theme: Theme;
  libelle: string;
  /** Nombre, ou date en toutes lettres quand l'unité est « date » */
  valeur: number | string;
  unite: Unite;
  /** Titre court de la source */
  source: string;
  url: string;
  /** Date « Vérifié le » ou « modifié le » portée par la source */
  verifie: string;
  /** Précision utile à la lecture */
  note?: string;
}

const COTIS = { source: 'Cotisations sociales d’un micro-entrepreneur', url: `${EN}F36232`, verifie: '01/01/2026' };
const CFP = { source: 'Contribution à la formation professionnelle', url: `${EN}F23459`, verifie: '01/01/2026' };
const ACRE = { source: 'Acre', url: `${EN}F11677`, verifie: '01/07/2026' };
const FISCAL = { source: 'Fiscalité d’un micro-entrepreneur', url: `${EN}F36244`, verifie: '02/12/2026' };
const REGIME = { source: 'Régime fiscal de la micro-entreprise', url: `${EN}F23267`, verifie: '13/05/2026' };
const IMMAT = { source: 'Immatriculation d’une micro-entreprise', url: `${EN}F36746`, verifie: '18/03/2026' };
const DELAIS = { source: 'Délais de paiement et pénalités de retard', url: `${EN}F23211`, verifie: '07/08/2026' };
const ILLEGAL = { source: 'Sanctions en cas de travail illégal', url: `${EN}F31490`, verifie: '03/07/2026' };
const EFACTURE = {
  source: 'Je découvre la facturation électronique (impots.gouv.fr)',
  url: 'https://www.impots.gouv.fr/professionnel/je-decouvre-la-facturation-electronique',
  verifie: '26/05/2026',
};

export const CHIFFRES = {
  seuilMicro: {
    theme: 'Micro-entreprise', libelle: 'Chiffre d’affaires annuel maximal, prestations de services et activités libérales',
    valeur: 83600, unite: '€ HT', source: 'Dépassement des seuils de la micro-entreprise', url: `${EN}F32353`, verifie: '21/02/2026',
    note: 'Au prorata des jours l’année de création ; on sort du régime après deux années de dépassement de suite.',
  },
  immatAvant: { theme: 'Micro-entreprise', libelle: 'Immatriculation : au plus tôt, avant le début d’activité', valeur: 1, unite: 'mois', ...IMMAT },
  immatApres: { theme: 'Micro-entreprise', libelle: 'Immatriculation : au plus tard, après le début d’activité', valeur: 15, unite: 'jours', ...IMMAT },
  amendeImmat: { theme: 'Micro-entreprise', libelle: 'Amende pour une activité exercée sans être immatriculé au RNE', valeur: 7500, unite: '€', ...IMMAT },
  archives: {
    theme: 'Micro-entreprise', libelle: 'Conservation du livre des recettes et des factures',
    valeur: 10, unite: 'ans', source: 'Registres obligatoires du micro-entrepreneur', url: `${EN}F36018`, verifie: '21/02/2026',
  },

  tauxLiberal: { theme: 'Cotisations', libelle: 'Activité libérale non réglementée (BNC), en % du chiffre d’affaires', valeur: 25.6, unite: '%', ...COTIS },
  tauxCommercial: { theme: 'Cotisations', libelle: 'Prestation de services commerciale (BIC), en % du chiffre d’affaires', valeur: 21.2, unite: '%', ...COTIS },
  cfpLiberal: {
    theme: 'Cotisations', libelle: 'Contribution à la formation professionnelle, activité libérale', valeur: 0.2, unite: '%', ...CFP,
    note: 'S’ajoute aux cotisations, selon la fiche « Régime micro-social » (F37353). Prélevée une fois par an, en novembre.',
  },
  cfpCommercial: { theme: 'Cotisations', libelle: 'Contribution à la formation professionnelle, activité commerciale', valeur: 0.1, unite: '%', ...CFP },
  acreReduction: {
    theme: 'Cotisations', libelle: 'Acre : baisse du taux de cotisations en début d’activité', valeur: 25, unite: '%', ...ACRE,
    note: 'Jusqu’à la fin du 3e trimestre civil qui suit la date de début d’activité.',
  },
  acreAgeMax: { theme: 'Cotisations', libelle: 'Acre : âge maximal du cas « jeune », à partir de 18 ans', valeur: 25, unite: 'ans', ...ACRE },
  acreDemande: { theme: 'Cotisations', libelle: 'Acre : délai pour déposer la demande', valeur: 60, unite: 'jours', ...ACRE },
  premiereDeclaration: { theme: 'Cotisations', libelle: 'Première déclaration de chiffre d’affaires, au plus tôt après le début', valeur: 90, unite: 'jours', ...COTIS },

  abattementLiberal: { theme: 'Impôt et CFE', libelle: 'Abattement forfaitaire avant impôt, activité libérale (BNC)', valeur: 34, unite: '%', ...REGIME },
  abattementCommercial: { theme: 'Impôt et CFE', libelle: 'Abattement forfaitaire avant impôt, services commerciaux (BIC)', valeur: 50, unite: '%', ...REGIME },
  abattementMin: { theme: 'Impôt et CFE', libelle: 'Abattement minimal', valeur: 305, unite: '€', ...REGIME },
  versementLiberal: { theme: 'Impôt et CFE', libelle: 'Versement libératoire (option), activité libérale', valeur: 2.2, unite: '%', ...REGIME },
  versementRfr: {
    theme: 'Impôt et CFE', libelle: 'Versement libératoire : revenu fiscal de référence maximal du foyer (année N-2), personne seule',
    valeur: 29315, unite: '€', ...FISCAL,
  },
  cfeSeuil: {
    theme: 'Impôt et CFE', libelle: 'Exonération de CFE si le chiffre d’affaires de l’année précédente ne dépasse pas', valeur: 5000, unite: '€', ...FISCAL,
    note: 'Pas de CFE non plus l’année de création.',
  },

  tvaBase: {
    theme: 'TVA et facturation', libelle: 'Franchise en base de TVA, prestations de services : seuil de base', valeur: 37500, unite: '€ HT',
    source: 'Franchise en base de TVA', url: `${EN}F21746`, verifie: '01/01/2026',
    note: 'Dépassé : TVA à partir du 1er janvier suivant. Au prorata l’année de création.',
  },
  tvaMajore: {
    theme: 'TVA et facturation', libelle: 'Franchise en base de TVA, prestations de services : seuil majoré', valeur: 41250, unite: '€ HT',
    source: 'Franchise en base de TVA', url: `${EN}F21746`, verifie: '01/01/2026', note: 'Dépassé : TVA dès le jour du dépassement.',
  },
  mentionCibs: {
    theme: 'TVA et facturation', libelle: 'Nouvelle mention « art. L. 223 et s. du CIBS » sur les factures en franchise', valeur: '1er septembre 2026', unite: 'date', ...FISCAL,
  },
  mention293B: {
    theme: 'TVA et facturation', libelle: 'Fin de tolérance pour l’ancienne mention « art. 293 B du CGI »', valeur: '31 décembre 2027', unite: 'date', ...FISCAL,
  },
  eReception: { theme: 'TVA et facturation', libelle: 'Facture électronique : toutes les entreprises doivent pouvoir en recevoir', valeur: '1er septembre 2026', unite: 'date', ...EFACTURE },
  eEmission: { theme: 'TVA et facturation', libelle: 'Facture électronique : les micro-entreprises doivent les émettre', valeur: '1er septembre 2027', unite: 'date', ...EFACTURE },
  noteParticulier: {
    theme: 'TVA et facturation', libelle: 'Note obligatoire pour un service rendu à un particulier, au-delà de', valeur: 25, unite: '€',
    source: 'Tout savoir sur la facturation', url: `${EN}F23208`, verifie: '07/08/2026',
  },

  delaiDefaut: { theme: 'Clients et paiement', libelle: 'Délai de paiement entre professionnels, si rien n’est prévu', valeur: 30, unite: 'jours', ...DELAIS },
  delaiMax: {
    theme: 'Clients et paiement', libelle: 'Délai maximal convenu, à partir de l’émission de la facture', valeur: 60, unite: 'jours', ...DELAIS,
    note: 'Ou 45 jours fin de mois, si le contrat le prévoit.',
  },
  penaliteMin: {
    theme: 'Clients et paiement', libelle: 'Pénalités de retard : taux annuel minimal (3 fois l’intérêt légal), 2e semestre 2026', valeur: 8.25, unite: '%', ...DELAIS,
    note: 'Change chaque semestre.',
  },
  penaliteBce: {
    theme: 'Clients et paiement', libelle: 'Pénalités de retard : taux de la BCE majoré de 10 points, 2e semestre 2026', valeur: 12.4, unite: '%', ...DELAIS,
    note: 'Change chaque semestre.',
  },
  indemnite: { theme: 'Clients et paiement', libelle: 'Indemnité forfaitaire de recouvrement, par facture en retard, client professionnel', valeur: 40, unite: '€', ...DELAIS },
  retractation: {
    theme: 'Clients et paiement', libelle: 'Rétractation du consommateur après un contrat à distance', valeur: 14, unite: 'jours',
    source: 'Achat à distance : droit de rétractation', url: `${SP}F10485`, verifie: '01/01/2026',
    note: 'Aussi pour certains professionnels de 5 salariés au plus (fiche F23455).',
  },
  demarchage: {
    theme: 'Clients et paiement', libelle: 'Démarchage à domicile : aucun paiement avant', valeur: 7, unite: 'jours',
    source: 'Démarchage à domicile', url: `${SP}F23224`, verifie: '11/08/2026',
  },
  vigilance: {
    theme: 'Clients et paiement', libelle: 'Contrat à partir duquel votre client professionnel doit vous demander une attestation de vigilance', valeur: 5000, unite: '€ HT', ...ILLEGAL,
  },

  prisonDissimule: { theme: 'Travail dissimulé', libelle: 'Emprisonnement, au maximum', valeur: 3, unite: 'ans', ...ILLEGAL },
  amendeDissimule: { theme: 'Travail dissimulé', libelle: 'Amende pour une personne physique, au maximum', valeur: 45000, unite: '€', ...ILLEGAL },
  majorationDissimule: { theme: 'Travail dissimulé', libelle: 'Majoration du redressement de cotisations', valeur: 35, unite: '%', ...ILLEGAL },
} satisfies Record<string, Chiffre>;

export type CleChiffre = keyof typeof CHIFFRES;

const nombre = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 });

/** « 83 600 € HT », « 25,6 % », « 15 jours » : espaces insécables comprises */
export function formater(c: Chiffre): string {
  return c.unite === 'date' ? String(c.valeur) : `${nombre.format(Number(c.valeur))}\u00a0${c.unite.replace(' ', '\u00a0')}`;
}

/** Valeurs prêtes à afficher dans le texte : {v.seuilMicro} */
export const v = Object.fromEntries(
  Object.entries(CHIFFRES).map(([cle, c]) => [cle, formater(c)]),
) as Record<CleChiffre, string>;

/** Taux utilisés par le calcul de prix (src/lib/prix-independant.ts) */
export const TAUX = {
  liberal: { nom: 'Activité libérale (BNC)', cotisations: CHIFFRES.tauxLiberal.valeur, cfp: CHIFFRES.cfpLiberal.valeur },
  commercial: { nom: 'Services commerciaux (BIC)', cotisations: CHIFFRES.tauxCommercial.valeur, cfp: CHIFFRES.cfpCommercial.valeur },
};
export const ACRE_REDUCTION = CHIFFRES.acreReduction.valeur;

export interface Changement {
  quand: string;
  quoi: string;
  source: string;
  url: string;
}

/** Ce qui change après la date de consultation, et qui est déjà publié officiellement */
export const CHANGEMENTS: Changement[] = [
  {
    quand: '1er janvier 2027',
    quoi: 'Si vous passez par une plateforme numérique de mise en relation, c’est elle qui calcule, prélève et reverse vos cotisations à l’Urssaf, et qui déclare chaque mois le chiffre d’affaires réalisé chez elle.',
    source: 'Prélèvement des cotisations par les plateformes (mise à jour du 15/09/2026)',
    url: 'https://entreprendre.service-public.gouv.fr/actualites/A18550',
  },
  {
    quand: '1er janvier 2027',
    quoi: 'Le régime réel simplifié de TVA disparaît. Vous n’êtes concerné·e que si vous sortez de la franchise : vous passerez alors au régime réel normal.',
    source: FISCAL.source,
    url: FISCAL.url,
  },
  {
    quand: '1er semestre 2027',
    quoi: 'Les taux des pénalités de retard sont recalculés à partir des taux en vigueur au 1er janvier.',
    source: DELAIS.source,
    url: DELAIS.url,
  },
  {
    quand: '1er septembre 2027',
    quoi: 'Les micro-entreprises émettent leurs factures électroniques par une plateforme agréée, avec quatre mentions de plus.',
    source: 'Mentions obligatoires sur une facture (vérifié le 11/08/2026)',
    url: `${EN}F31808`,
  },
];
