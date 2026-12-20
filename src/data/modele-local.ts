// Modèle de langage exécuté dans le navigateur par le composant <ModeleLocal> (îlot React,
// src/components/interactive/ModeleLocal.tsx). Une seule source pour le composant, le script de
// téléchargement (scripts/modele-local.mjs, `npm run modele:telecharger`), le workflow manuel
// .github/workflows/deployer-modele.yml et le test de bout en bout.
//
// Étude préalable et mesures : docs/etudes/2026-12-llm-navigateur.md.
//
// Changer de modèle ou de quantification :
// 1. renseigner les champs ci-dessous depuis l'API Hugging Face
//    (https://huggingface.co/api/models/<depot>/tree/<revision> : `size` et `lfs.oid` = sha256) ;
// 2. garder un NOM DE FICHIER NOUVEAU : /modeles/ est servi avec un cache « immutable » d'un an
//    (public/modeles/.htaccess), un fichier remplacé sous le même nom resterait périmé chez les
//    visiteurs ;
// 3. adapter la licence publiée à côté (public/modeles/LICENSE-granite.txt, champ urlLicence), les
//    crédits (LICENSE-CONTENU.md) et le gabarit de conversation (argumentsGabarit) ;
// 4. relancer `npm run modele:telecharger`, `npm run test:modele-local` (qui régénère les réponses
//    enregistrées), puis le workflow « Déployer le modèle local ».
//
// Ce module est lu aussi par Node (scripts/*.mjs, suppression des types) : pas d'import, pas de
// syntaxe TypeScript non effaçable (enum, namespace).

export interface ModeleLocalConfig {
  /** Nom affiché */
  nom: string;
  /** Nombre de paramètres, en clair */
  parametres: string;
  /** Dépôt Hugging Face d'origine du fichier GGUF */
  depot: string;
  /** Révision (commit) du dépôt Hugging Face, épinglée */
  revision: string;
  /** Nom du fichier GGUF, identique sur Hugging Face et sous /modeles/ */
  fichier: string;
  /** Quantification (lue dans le nom du fichier) */
  quantification: string;
  /** Taille exacte en octets */
  taille: number;
  /** Empreinte SHA-256 du fichier (oid LFS de Hugging Face) */
  sha256: string;
  /** Adresse sur notre serveur : à la racine du domaine, hors sous-chemin d'édition */
  url: string;
  /** Licence SPDX du modèle */
  licence: string;
  /** Texte de la licence, servi à côté du modèle */
  urlLicence: string;
  /** Fiche du modèle */
  fiche: string;
  /** Date de vérification des champs ci-dessus (AAAA-MM-JJ) */
  verifieLe: string;
  /** Langues officiellement prises en charge, selon la fiche */
  langues: string;
  /** Arguments passés au gabarit de conversation (Qwen 3 : enable_thinking à false) */
  argumentsGabarit: Record<string, unknown>;
  /** Taille du contexte demandée au chargement (tokens) */
  contexte: number;
}

export const MODELE_LOCAL: ModeleLocalConfig = {
  nom: 'IBM Granite 4.0 350M',
  parametres: '350 millions',
  depot: 'ibm-granite/granite-4.0-350m-GGUF',
  revision: 'e9eb7109c8415b16669bb0a2207c151babc4d18a',
  fichier: 'granite-4.0-350m-Q4_K_M.gguf',
  quantification: 'Q4_K_M',
  taille: 236_985_760,
  sha256: '771c588a49607f274a2bba3185733607ebe6f74b996ab90e2d6bee0d98bcec52',
  url: '/modeles/granite-4.0-350m-Q4_K_M.gguf',
  licence: 'Apache-2.0',
  urlLicence: '/modeles/LICENSE-granite.txt',
  fiche: 'https://huggingface.co/ibm-granite/granite-4.0-350m',
  verifieLe: '2026-12-20',
  langues: 'anglais, allemand, espagnol, français, japonais, portugais, arabe, tchèque, italien, coréen, néerlandais, chinois',
  // Granite ignore cet argument ; il coupe le mode « réflexion » de Qwen 3 et 3.5, qui sinon
  // consomme tous les tokens avant de répondre (essai de l'étude).
  argumentsGabarit: { enable_thinking: false },
  contexte: 2048,
};

/** Adresse de téléchargement épinglée sur Hugging Face (script et workflow uniquement). */
export const urlHuggingFace = (m: ModeleLocalConfig = MODELE_LOCAL) =>
  `https://huggingface.co/${m.depot}/resolve/${m.revision}/${m.fichier}`;

/** « 237 Mo » (Mo = 10⁶ octets, comme les tailles affichées par Hugging Face). */
export const tailleLisible = (octets: number) =>
  `${Math.round(octets / 1e6).toLocaleString('fr-FR')} Mo`;
