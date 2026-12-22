// Test de positionnement (« Suis-je prêt pour le S3 ? », page /positionnement/) : bilan, parcours de
// rattrapage et stockage local. Fonctions pures, sauf la dernière partie.
//
// Stockage : clé `web-a-z:positionnement:v1` (édition PN 2022 : `web-a-z:2022-2026:positionnement:v1`),
//   { "<semestre d'entrée>": { reponses: { "<identifiant du quiz>": index de l'option | "nsp" }, bilanLe? } }
//
// Les réponses au test ne vont JAMAIS dans la progression (`progress.quizzes`), même si les questions
// sont celles des chapitres :
// - la révision espacée lirait une réponse juste du test comme un quiz déjà travaillé et la
//   programmerait dans 7 jours ; en rouvrant le chapitre de rattrapage, l'étudiant trouverait le quiz
//   déjà répondu, juste quand il doit le refaire ;
// - le tableau de classe compterait ces réponses avec celles des chapitres : le taux de réussite d'une
//   personne qui dit franchement ce qu'elle ne sait pas baisserait dès la première séance.
//
// Elles n'entrent pas non plus dans le fichier de sauvegarde (à la différence de `revuesDiff`,
// src/lib/resultats-revues.ts) : ce fichier peut être ramassé par l'enseignant, or le test annonce
// que personne ne verra les réponses. Le bilan se copie ou s'imprime ; le test se refait en 20 minutes.
// Conséquences : le format du fichier ne change pas, dans un sens ni dans l'autre ; une restauration,
// même en remplacement, ne touche pas au test. « Réinitialiser ma progression » l'efface (poste partagé).
import { edition } from '@/edition';

export const CLE_POSITIONNEMENT = `web-a-z:${edition.prefixeStockage}positionnement:v1`;

/** « Je ne sais pas ». */
export const NSP = 'nsp';
export type Reponse = number | typeof NSP;

/** Page du livre, telle que le bilan l'affiche. */
export interface PageRef {
  /** chemin sans le sous-chemin de l'édition */
  page: string;
  /** « 2.3.4 » */
  numero: string;
  titre: string;
}

/** Une question du test, avec tout ce qu'il faut pour le bilan (construite au build). */
export interface Question {
  /** identifiant du quiz d'origine, « chemin#rang » ou « chemin#id » */
  id: string;
  notion: string;
  note?: string;
  code: string;
  question: string;
  options: { text: string; correct: boolean }[];
  explanation: string;
  /** adresse du quiz dans son chapitre (chemin et ancre) */
  lienQuiz: string;
  rattrapage: PageRef & { seances?: Seances };
  utilise: PageRef & { pour: string };
}

export interface Test {
  entree: number;
  /** page de la partie visée */
  partie: string;
  aussi: string;
  questions: Question[];
}

export type Reponses = Record<string, Reponse>;

export interface EtatTest {
  reponses: Reponses;
  /** date du bilan ; absente tant que le test est en cours */
  bilanLe?: string;
}

// ── Bilan ──

export type Statut = 'acquis' | 'faux' | 'nsp';

export function statut(q: Question, r: Reponse | undefined): Statut {
  if (typeof r !== 'number') return 'nsp';
  return q.options[r]?.correct ? 'acquis' : 'faux';
}

/** Question à laquelle il reste à répondre (rang), ou -1. Une réponse hors des options ne compte pas. */
export const premiereSansReponse = (test: Test, reponses: Reponses) =>
  test.questions.findIndex((q) => !reponseValide(q, reponses[q.id]));

export const reponseValide = (q: Question, r: Reponse | undefined): r is Reponse =>
  r === NSP || (typeof r === 'number' && r >= 0 && r < q.options.length);

export interface Etape {
  chapitre: Question['rattrapage'];
  questions: Question[];
}

/** « 1.3.10 » après « 1.3.2 ». */
const comparerNumeros = (a: string, b: string) => {
  const x = a.split('.').map(Number);
  const y = b.split('.').map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const d = (x[i] ?? -1) - (y[i] ?? -1);
    if (d) return d;
  }
  return 0;
};

/**
 * Bilan : notions acquises, et parcours de rattrapage = un chapitre par étape, dans l'ordre du livre
 * (chaque chapitre s'appuie sur ceux d'avant), avec les notions qui y renvoient.
 */
export function faireBilan(test: Test, reponses: Reponses): { parcours: Etape[]; acquis: Question[] } {
  const acquis: Question[] = [];
  const etapes = new Map<string, Etape>();
  for (const q of test.questions) {
    if (statut(q, reponses[q.id]) === 'acquis') {
      acquis.push(q);
      continue;
    }
    const etape = etapes.get(q.rattrapage.page);
    if (etape) etape.questions.push(q);
    else etapes.set(q.rattrapage.page, { chapitre: q.rattrapage, questions: [q] });
  }
  const parcours = [...etapes.values()].sort((a, b) => comparerNumeros(a.chapitre.numero, b.chapitre.numero));
  return { parcours, acquis };
}

/** Le parcours en texte brut, pour le presse-papiers. `adresse` rend un chemin du livre absolu. */
export function parcoursEnTexte(test: Test, reponses: Reponses, adresse: (chemin: string) => string, le = new Date()): string {
  const { parcours, acquis } = faireBilan(test, reponses);
  const lignes = [`Avant d'entrer au S${test.entree} : mon parcours de rattrapage`, `(test de positionnement du ${le.toLocaleDateString('fr-FR')})`, ''];
  if (!parcours.length) lignes.push("Rien à revoir d'après ces questions.", '');
  parcours.forEach((e, i) => {
    lignes.push(`${i + 1}. ${e.chapitre.numero} ${e.chapitre.titre}`);
    lignes.push(`   ${adresse(e.chapitre.page)}`);
    for (const q of e.questions) lignes.push(`   - ${q.notion} (sert dans ${q.utilise.numero} ${q.utilise.titre})`);
    if (e.chapitre.seances) lignes.push(`   En cours : ${texteSeances(e.chapitre.seances)}`);
    lignes.push('');
  });
  if (acquis.length) lignes.push('Acquis :', ...acquis.map((q) => `- ${q.notion}`), '');
  lignes.push('Une question par notion : un point de départ, pas une évaluation.');
  return lignes.join('\n');
}

// ── Durées ──

export interface Seances {
  minutes: number;
  /** codes des séances du plan, ex. ["SV1", "SV2"] */
  codes: string[];
}

/** « 1 h 30 », « 2 h », « 4 × 3 h », « 1 h + 2 h » → minutes ; null si illisible. */
export function minutesDe(duree: string): number | null {
  let total = 0;
  for (const terme of duree.split('+')) {
    const m = /^\s*(?:(\d+)\s*×\s*)?(?:(\d+)\s*h(?:\s*(\d+))?|(\d+)\s*min)\s*$/.exec(terme.replace(/\u00a0/g, ' '));
    if (!m) return null;
    total += Number(m[1] ?? 1) * (m[4] ? Number(m[4]) : Number(m[2]) * 60 + Number(m[3] ?? 0));
  }
  return total;
}

export const dureeFr = (minutes: number) => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h ? `${h} h${m ? ` ${String(m).padStart(2, '0')}` : ''}` : `${m} min`;
};

/** « 3 h 30 (séances SV1, SV2) » */
export const texteSeances = (s: Seances) => `${dureeFr(s.minutes)} (séance${s.codes.length > 1 ? 's' : ''} ${s.codes.join(', ')})`;

/**
 * Durées de cours déjà écrites dans le livre : lignes du plan de séances d'une page de partie
 * (« | SV1 | TD | 1 h 30 | contenu | 2.6.1 | »). Seules comptent les séances consacrées à UN
 * chapitre ; une séance partagée ne dit pas ce qui revient à chacun. Renvoie « 2.6.1 » → séances.
 */
export function seancesParChapitre(source: string): Map<string, Seances> {
  const sortie = new Map<string, Seances>();
  for (const ligne of source.split('\n')) {
    const m = /^\| *([A-Z]+\d+) *\| *(?:CM|TD|TP)[^|]*\| *([^|]+?) *\|.*\| *(\d+\.\d+\.\d+) *\|\s*$/.exec(ligne);
    const minutes = m && minutesDe(m[2]);
    if (!m || !minutes) continue;
    const s = sortie.get(m[3]) ?? { minutes: 0, codes: [] };
    sortie.set(m[3], { minutes: s.minutes + minutes, codes: [...s.codes, m[1]] });
  }
  return sortie;
}

// ── Stockage (navigateur) ──

/** Valide le contenu du stockage : semestres 2 à 6, réponses = index entier ou « nsp ». */
export function nettoyerEtats(v: unknown): Record<string, EtatTest> {
  const sortie: Record<string, EtatTest> = {};
  if (!v || typeof v !== 'object' || Array.isArray(v)) return sortie;
  for (const [entree, brut] of Object.entries(v)) {
    if (!/^[2-6]$/.test(entree) || !brut || typeof brut !== 'object') continue;
    const { reponses, bilanLe } = brut as Record<string, unknown>;
    if (!reponses || typeof reponses !== 'object' || Array.isArray(reponses)) continue;
    sortie[entree] = {
      reponses: Object.fromEntries(
        Object.entries(reponses).filter(([, r]) => r === NSP || (Number.isInteger(r) && (r as number) >= 0 && (r as number) < 20)),
      ) as Reponses,
      ...(typeof bilanLe === 'string' && !Number.isNaN(Date.parse(bilanLe)) ? { bilanLe } : {}),
    };
  }
  return sortie;
}

export function lireEtats(): Record<string, EtatTest> {
  try {
    return nettoyerEtats(JSON.parse(localStorage.getItem(CLE_POSITIONNEMENT) ?? '{}'));
  } catch {
    return {};
  }
}

/** Écrit l'état d'un test ; `null` l'efface. Les autres semestres ne changent pas. */
export function ecrireEtat(entree: number, etat: EtatTest | null) {
  try {
    const tous = lireEtats();
    if (etat) tous[entree] = etat;
    else delete tous[entree];
    if (Object.keys(tous).length) localStorage.setItem(CLE_POSITIONNEMENT, JSON.stringify(tous));
    else localStorage.removeItem(CLE_POSITIONNEMENT);
  } catch {
    /* navigation privée ou stockage plein : le test marche, sans être retenu */
  }
}

export function effacerPositionnement() {
  try {
    localStorage.removeItem(CLE_POSITIONNEMENT);
  } catch {
    /* rien à faire */
  }
}
