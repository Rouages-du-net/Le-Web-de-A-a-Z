// Activités du composant <ModeleLocal> : fonctions affichées et prompts suggérés, par emplacement.
//
// Une page passe une entrée de cette table au composant :
//   import { ACTIVITES_MODELE_LOCAL as modele } from '@/code/modele-local/activites';
//   <ModeleLocal client:visible id="…" fonctions={modele.prologue.fonctions} prompts={modele.prologue.prompts} />
//
// Les réponses enregistrées (mode dégradé : pas de WebAssembly, mémoire insuffisante, échec du
// chargement) sont produites par le vrai modèle pour CHAQUE prompt de cette table :
// `npm run test:modele-local` les régénère dans reponses-enregistrees.ts. Un prompt ajouté ici sans
// régénération s'affiche sans réponse enregistrée (« pas encore enregistrée »).
//
// Ce module est lu aussi par Node (scripts/test-modele-local.mjs) : pas d'import, pas de syntaxe
// TypeScript non effaçable.

export type FonctionModele = 'generer' | 'tokens' | 'suivant' | 'comparer';

export interface ActiviteModele {
  /** Chemin de la page qui affiche l'activité (sans sous-chemin d'édition) */
  page: string;
  /** Onglets affichés, dans cet ordre */
  fonctions: FonctionModele[];
  /** Prompts suggérés par onglet ; le premier préremplit le champ */
  prompts: Partial<Record<FonctionModele, string[]>>;
}

export const ACTIVITES_MODELE_LOCAL = {
  // 0.4 Apprendre avec l'IA : voir ce que la page décrit (tokens, token suivant, température,
  // hallucination).
  prologue: {
    page: '/00-prologue/04-apprendre-avec-ia/',
    fonctions: ['tokens', 'suivant', 'comparer', 'generer'],
    prompts: {
      tokens: [
        'Les étudiants anticonstitutionnellement passionnés développent un site accessible.',
        'The students build an accessible website.',
        '<button type="button">Envoyer</button>',
      ],
      suivant: [
        "La capitale de l'Australie est",
        'Le langage de balisage des pages web est le',
        'Pour centrer un bloc horizontalement en CSS, on écrit margin:',
      ],
      comparer: [
        "Invente un nom de marque pour une agence web étudiante, en un seul mot, puis une phrase d'accroche.",
      ],
      generer: [
        "Quelle est la capitale de l'Australie ? Réponds en une phrase.",
        'Qui a inventé le World Wide Web, et en quelle année ? Réponds en une phrase.',
        'Combien y a-t-il de lettres « r » dans le mot « framework » ?',
      ],
    },
  },
  // 1.2.5 Images, audio et vidéo (PN 2027 : bénéfices et limites des IA, séance IN12) : obtenir une affirmation ou un code
  // faux, puis le prouver avec MDN, le validateur et le playground de la page.
  medias: {
    page: '/01-fondations/02-html-semantique/05-medias/',
    fonctions: ['generer', 'comparer'],
    prompts: {
      generer: [
        'Quel attribut HTML empêche une vidéo de jouer du son au chargement de la page ? Réponds en une phrase.',
        "Écris seulement le code HTML d'une image décorative, sans texte alternatif lu par les lecteurs d'écran.",
        "Écris seulement le code HTML d'une vidéo teaser.mp4 avec des sous-titres français sous-titres.vtt.",
        "L'attribut alt est-il obligatoire sur une balise img ? Réponds par oui ou non, puis explique en une phrase.",
      ],
      comparer: [
        'Quel attribut HTML empêche une vidéo de jouer du son au chargement de la page ? Réponds en une phrase.',
      ],
    },
  },
  // 5.6.2 Modèle distant ou local : mesurer un modèle exécuté dans le navigateur (taille, vitesse,
  // qualité, confidentialité) et le comparer à Ollama ou LM Studio.
  distantLocal: {
    page: '/05-autonomie-professionnelle/06-integrer-l-ia/02-modele-distant-ou-local/',
    fonctions: ['generer', 'tokens', 'comparer'],
    prompts: {
      generer: [
        "Explique en trois phrases, en français, à un étudiant de première année, ce qu'est une hallucination d'un modèle de langage.",
        'Écris une fonction JavaScript `estPalindrome(mot)` qui renvoie true si le mot se lit pareil dans les deux sens (sans tenir compte de la casse). Donne seulement le code.',
        'Résume en une phrase : « Le serveur renvoie 429 quand le quota de requêtes est dépassé ; le client doit attendre avant de réessayer. »',
      ],
      tokens: [
        'Résume en une phrase : « Le serveur renvoie 429 quand le quota de requêtes est dépassé ; le client doit attendre avant de réessayer. »',
        'Summarize in one sentence: "The server returns 429 when the request quota is exceeded; the client must wait before retrying."',
      ],
      comparer: [
        'Classe ce message dans une seule catégorie parmi : bug, question, demande. Message : « Le bouton Envoyer ne fait rien sur mon téléphone. » Réponds par un seul mot.',
      ],
    },
  },
} satisfies Record<string, ActiviteModele>;
