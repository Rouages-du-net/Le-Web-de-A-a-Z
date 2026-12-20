// Revue de diff (composant AICodeReview, format="diff") : lecture d'un diff unifié et correction
// d'une relecture. Fonctions pures, sans DOM ni stockage, pour pouvoir les tester à part.
//
// Les écarts d'une revue désignent des lignes par leur RANG dans le diff (1, 2, 3… en comptant
// toutes les lignes du texte, en-têtes compris, après retrait des lignes vides de début et de fin).
// Seules les lignes ajoutées (+) et supprimées (-) sont cliquables : un écart qui viserait une
// ligne de contexte ou un en-tête ne pourrait pas être trouvé (voir `verifierRevue`).

export type GenreLigne = 'fichier' | 'meta' | 'bloc' | 'ajout' | 'suppression' | 'contexte';

export interface LigneDiff {
  /** rang dans le diff, à partir de 1 */
  rang: number;
  genre: GenreLigne;
  /** texte de la ligne, sans le signe +, - ou l'espace de contexte */
  texte: string;
  /** fichier concerné (chemin après « b/ », ou « a/ » pour un fichier supprimé) */
  fichier?: string;
  /** numéro dans l'ancienne version (suppression, contexte) */
  ancien?: number;
  /** numéro dans la nouvelle version (ajout, contexte) */
  nouveau?: number;
}

/** Retire les lignes vides du début et la fin (pas l'espace de tête d'une ligne de contexte). */
export function nettoyerDiff(source: string): string {
  return source.replace(/^(?:[ \t]*\n)+/, '').replace(/\s+$/, '');
}

const BLOC = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/;

/** Découpe un diff unifié (format de `git diff`) en lignes typées et numérotées. */
export function lireDiff(source: string): LigneDiff[] {
  const lignes = nettoyerDiff(source).split('\n');
  const sortie: LigneDiff[] = [];
  let fichier: string | undefined;
  let enTete = false;
  let ancien = 0;
  let nouveau = 0;
  lignes.forEach((brut, i) => {
    const rang = i + 1;
    if (brut.startsWith('diff --git ')) {
      const m = / b\/(.+)$/.exec(brut);
      fichier = m ? m[1] : brut.slice(11);
      enTete = true;
      sortie.push({ rang, genre: 'fichier', texte: fichier, fichier });
      return;
    }
    const bloc = BLOC.exec(brut);
    if (bloc) {
      enTete = false;
      ancien = Number(bloc[1]);
      nouveau = Number(bloc[2]);
      sortie.push({ rang, genre: 'bloc', texte: brut, fichier });
      return;
    }
    if (enTete || brut.startsWith('\\')) {
      // « --- a/x », « +++ b/x », « new file mode », « index … », « \ No newline at end of file »
      sortie.push({ rang, genre: 'meta', texte: brut, fichier });
      return;
    }
    if (brut.startsWith('+')) {
      sortie.push({ rang, genre: 'ajout', texte: brut.slice(1), fichier, nouveau: nouveau++ });
    } else if (brut.startsWith('-')) {
      sortie.push({ rang, genre: 'suppression', texte: brut.slice(1), fichier, ancien: ancien++ });
    } else {
      sortie.push({
        rang,
        genre: 'contexte',
        texte: brut.startsWith(' ') ? brut.slice(1) : brut,
        fichier,
        ancien: ancien++,
        nouveau: nouveau++,
      });
    }
  });
  return sortie;
}

export const estCliquable = (l: LigneDiff) => l.genre === 'ajout' || l.genre === 'suppression';

/** « src/app.ts, ligne 12 (ajoutée) » : où se trouve une ligne, en mots. */
export function situer(l: LigneDiff): string {
  const ou = l.fichier ? `${l.fichier}, ` : '';
  if (l.genre === 'ajout') return `${ou}ligne ${l.nouveau} (ajoutée)`;
  if (l.genre === 'suppression') return `${ou}ancienne ligne ${l.ancien} (supprimée)`;
  if (l.genre === 'contexte') return `${ou}ligne ${l.nouveau}`;
  return l.fichier ?? '';
}

export type Decision = 'accepter' | 'modifier' | 'rejeter';

export const DECISIONS: { valeur: Decision; libelle: string }[] = [
  { valeur: 'accepter', libelle: 'Approuver : la pull request peut être fusionnée' },
  { valeur: 'modifier', libelle: 'Demander des changements précis, puis relire' },
  { valeur: 'rejeter', libelle: 'Rejeter et relancer avec une meilleure demande' },
];

export interface EcartDiff {
  /** rangs des lignes du diff où l'écart se voit : en signaler une seule suffit */
  lines: number[];
  /** facultatif : une remarque juste mais mineure, qui ne compte pas dans le score */
  optional?: boolean;
}

export interface FausseAlerte {
  /** rangs des lignes qu'on pourrait signaler à tort */
  lines: number[];
  /** pourquoi ce n'est pas un écart */
  explanation: string;
}

export interface Correction {
  /** index des écarts (non facultatifs) trouvés */
  trouves: number[];
  /** index des écarts (non facultatifs) manqués */
  manques: number[];
  /** index des remarques facultatives trouvées */
  remarques: number[];
  /** lignes signalées qui ne correspondent à aucun écart, avec l'explication prévue s'il y en a une */
  fausses: { rang: number; explication?: string }[];
  /** nombre d'écarts qui comptent */
  total: number;
}

/** Corrige une relecture : écarts trouvés et manqués, signalements sans écart. */
export function corriger(
  ecarts: EcartDiff[],
  signalees: Iterable<number>,
  faussesAlertes: FausseAlerte[] = [],
): Correction {
  const sel = new Set(signalees);
  const trouves: number[] = [];
  const manques: number[] = [];
  const remarques: number[] = [];
  const couvertes = new Set<number>();
  ecarts.forEach((e, i) => {
    e.lines.forEach((n) => couvertes.add(n));
    const vu = e.lines.some((n) => sel.has(n));
    if (e.optional) {
      if (vu) remarques.push(i);
    } else if (vu) trouves.push(i);
    else manques.push(i);
  });
  const fausses = [...sel]
    .filter((n) => !couvertes.has(n))
    .sort((a, b) => a - b)
    .map((rang) => {
      const fa = faussesAlertes.find((f) => f.lines.includes(rang));
      return fa ? { rang, explication: fa.explanation } : { rang };
    });
  return { trouves, manques, remarques, fausses, total: ecarts.filter((e) => !e.optional).length };
}

/** Décisions acceptables : la première est celle qui est recommandée. */
export const decisionsAttendues = (d: Decision | Decision[] | undefined): Decision[] =>
  d === undefined ? [] : Array.isArray(d) ? d : [d];

/**
 * Vérifie la cohérence d'une revue (pour le développement et les tests) : chaque ligne citée par
 * un écart ou une fausse alerte existe et est cliquable. Renvoie la liste des problèmes.
 */
export function verifierRevue(diff: string, ecarts: EcartDiff[], faussesAlertes: FausseAlerte[] = []): string[] {
  const lignes = lireDiff(diff);
  const parRang = new Map(lignes.map((l) => [l.rang, l]));
  const problemes: string[] = [];
  const controler = (quoi: string, rangs: number[]) => {
    if (!rangs.length) problemes.push(`${quoi} : aucune ligne`);
    for (const n of rangs) {
      const l = parRang.get(n);
      if (!l) problemes.push(`${quoi} : ligne ${n} absente du diff (${lignes.length} lignes)`);
      else if (!estCliquable(l)) problemes.push(`${quoi} : ligne ${n} n'est ni ajoutée ni supprimée (« ${l.texte} »)`);
    }
  };
  ecarts.forEach((e, i) => controler(`écart ${i + 1}`, e.lines));
  faussesAlertes.forEach((f, i) => {
    controler(`fausse alerte ${i + 1}`, f.lines);
    for (const n of f.lines) {
      if (ecarts.some((e) => e.lines.includes(n))) problemes.push(`fausse alerte ${i + 1} : ligne ${n} est aussi un écart`);
    }
  });
  return problemes;
}

/**
 * Rangs des lignes ajoutées ou supprimées qui contiennent chaque extrait (signe + ou - compris,
 * ex. "+  const x: any"). Sert à écrire les écarts sans compter les lignes à la main. Chaque
 * extrait doit désigner exactement une ligne cliquable : sinon le build échoue, avec le motif.
 */
export function rangsDe(diff: string, ...extraits: string[]): number[] {
  const brutes = nettoyerDiff(diff).split('\n');
  const lignes = lireDiff(diff);
  return extraits.map((extrait) => {
    const trouvees = lignes.filter((l) => estCliquable(l) && brutes[l.rang - 1].includes(extrait));
    if (trouvees.length !== 1) {
      throw new Error(`rangsDe : « ${extrait} » désigne ${trouvees.length} ligne(s) ajoutée(s) ou supprimée(s), il en faut une.`);
    }
    return trouvees[0].rang;
  });
}

/** Un écart d'une revue de diff, tel qu'on l'écrit dans src/code (props `criteria` d'AICodeReview). */
export interface EcartRedige {
  category: string;
  severity: 'low' | 'medium' | 'high';
  issue: string;
  explanation: string;
  lines: number[];
  learnedIn?: { href: string; label: string };
  optional?: boolean;
}

/** Les données d'une revue de diff, à passer telles quelles à AICodeReview (format="diff"). */
export interface RevueDiff {
  title: string;
  request: string;
  agentSummary?: string;
  code: string;
  criteria: EcartRedige[];
  decision: Decision | Decision[];
  decisionExplanation: string;
  falseAlarms?: FausseAlerte[];
}
