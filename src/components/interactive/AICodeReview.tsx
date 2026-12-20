import { useEffect, useId, useRef, useState } from 'react';
import { edition } from '@/edition';
import { sansBase, withBase } from '@/lib/base';
import {
  corriger,
  DECISIONS,
  decisionsAttendues,
  estCliquable,
  lireDiff,
  situer,
  verifierRevue,
  type Decision,
  type FausseAlerte,
  type LigneDiff,
} from '@/lib/revue-diff';

interface ReviewCriterion {
  /**
   * Category: accessibility, performance, security, semantics, maintainability, other ;
   * en format « diff », aussi : tests, dependencies, scope, cost, data, privacy
   */
  category: string;
  /** What the student should find */
  issue: string;
  /** Line number(s) concerned, if applicable */
  line?: number;
  /** Format « diff » : rangs des lignes du diff (1, 2, 3… en-têtes compris) où l'écart se voit */
  lines?: number[];
  /** Format « diff » : pourquoi c'est un écart, ce qu'il provoque et comment le corriger */
  explanation?: string;
  /** Format « diff » : la page du livre où la notion a été apprise */
  learnedIn?: { href: string; label: string };
  /** Format « diff » : remarque juste mais mineure, qui ne compte pas dans le score */
  optional?: boolean;
  /** Mode « llm » : un LLM typique repère-t-il ce problème ? (ignoré en mode « reference ») */
  llmCatches?: boolean;
  /** Mode « reference » : la revue type mentionne-t-elle ce problème ? */
  inReview?: boolean;
  /** Severity: low, medium, high */
  severity: 'low' | 'medium' | 'high';
}

interface AICodeReviewProps {
  /** The code to audit */
  code: string;
  /** Title */
  title?: string;
  /** Language for display */
  language?: string;
  /** The review criteria (issues to find) */
  criteria: ReviewCriterion[];
  /**
   * La revue affichée à l'étape 2 (revue d'un LLM en mode « llm », revue type en mode « reference »).
   * Obligatoire en format « code » ; ignorée en format « diff ».
   */
  llmReview?: string;
  /**
   * « llm » (par défaut) : l'étape 2 présente la revue comme celle d'un LLM typique et le débrief
   * sépare ce que l'IA trouve de ce qu'elle rate (drapeau `llmCatches`).
   * « reference » : l'étape 2 présente une revue type, fixe, à comparer avec celle qu'obtient
   * l'étudiant d'un modèle actuel ; le débrief liste tous les problèmes, en signalant ceux
   * que la revue type ne mentionne pas (drapeau `inReview`).
   */
  reviewSource?: 'llm' | 'reference';
  /**
   * « code » (par défaut) : audit libre d'un extrait, en trois étapes (ci-dessus).
   * « diff » : relecture d'un diff unifié, comme une pull request. Les lignes ajoutées et
   * supprimées se signalent au clic ou au clavier, l'étudiant choisit une décision de relecteur,
   * puis la correction montre les écarts trouvés et manqués, les signalements sans écart et la
   * page où chaque notion a été apprise. Le dernier résultat est gardé dans le navigateur.
   */
  format?: 'code' | 'diff';
  /** Format « diff » : identifiant explicite, unique dans la page (sert à garder le résultat) */
  id?: string;
  /** Format « diff » : la demande faite à l'agent (ou à l'auteur de la pull request) */
  request?: string;
  /** Format « diff » : ce que l'agent dit avoir fait en rendant la main */
  agentSummary?: string;
  /** Format « diff » : décision attendue ; une liste = plusieurs décisions défendables, la première recommandée */
  decision?: Decision | Decision[];
  /** Format « diff » : pourquoi cette décision */
  decisionExplanation?: string;
  /** Format « diff » : lignes qu'on pourrait signaler à tort, et pourquoi elles sont correctes */
  falseAlarms?: FausseAlerte[];
}

const categoryIcons: Record<string, string> = {
  accessibility: '♿',
  performance: '⚡',
  security: '🔒',
  semantics: '🏗️',
  maintainability: '🔧',
  other: '📋',
};

const severityColors: Record<string, string> = {
  high: '#dc2626',
  medium: '#f59e0b',
  low: '#6b7280',
};

export default function AICodeReview(props: AICodeReviewProps) {
  return props.format === 'diff' ? <RevueDeDiff {...props} /> : <AuditDeCode {...props} />;
}

function AuditDeCode({
  code,
  title = 'Audit de code — vous contre l\'IA',
  language = 'html',
  criteria,
  llmReview = '',
  reviewSource = 'llm',
}: AICodeReviewProps) {
  const isReference = reviewSource === 'reference';
  const [studentNotes, setStudentNotes] = useState('');
  const [phase, setPhase] = useState<'audit' | 'compare' | 'debrief'>('audit');
  const [checkedCriteria, setCheckedCriteria] = useState<boolean[]>(
    new Array(criteria.length).fill(false)
  );

  const llmFinds = criteria.filter((c) => c.llmCatches);
  const llmMisses = criteria.filter((c) => !c.llmCatches);
  const studentFound = checkedCriteria.filter(Boolean).length;

  const toggleCriterion = (i: number) => {
    const next = [...checkedCriteria];
    next[i] = !next[i];
    setCheckedCriteria(next);
  };

  return (
    <div
      style={{
        margin: '1.5rem 0',
        border: '2px solid #6d28d9',
        borderRadius: '8px',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '0.6rem 1rem',
          background: '#6d28d9',
          color: 'white',
          fontWeight: 600,
          fontSize: '0.85rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
        }}
      >
        <span>🔍</span>
        <span>{title}</span>
        <div
          style={{
            marginLeft: 'auto',
            display: 'flex',
            gap: '0.25rem',
            fontSize: '0.7rem',
          }}
        >
          {['audit', 'compare', 'debrief'].map((p, i) => (
            <span
              key={p}
              style={{
                padding: '0.15rem 0.5rem',
                borderRadius: '3px',
                background:
                  phase === p ? 'rgba(0,0,0,0.25)' : 'transparent',
                color: phase === p ? '#ffffff' : '#ddd6fe',
              }}
            >
              {i + 1}. {p === 'audit' ? 'Votre audit' : p === 'compare' ? (isReference ? 'Revue type' : 'L\'IA dit...') : 'Comparaison'}
            </span>
          ))}
        </div>
      </div>

      {/* Code display */}
      <pre
        tabIndex={0}
        style={{
          background: '#1e1e2e',
          padding: '1rem',
          margin: 0,
          fontFamily: "'Fira Code', 'Cascadia Code', monospace",
          fontSize: '0.82rem',
          color: '#cdd6f4',
          overflowX: 'auto',
          maxHeight: '300px',
        }}
      >
        <code className={`language-${language}`}>{code.trim()}</code>
      </pre>

      {/* Phase 1: Student audit */}
      {phase === 'audit' && (
        <div style={{ padding: '1rem' }}>
          <p style={{ fontWeight: 600, margin: '0 0 0.75rem', fontSize: '0.95rem' }}>
            Étape 1 — Faites d'abord votre propre audit
          </p>
          <p style={{ fontSize: '0.85rem', color: 'var(--sl-color-gray-3)', margin: '0 0 0.75rem' }}>
            Examinez le code ci-dessus. Notez tous les problèmes que vous trouvez
            (accessibilité, performance, sécurité, sémantique, maintenabilité).
          </p>
          <textarea
            value={studentNotes}
            onChange={(e) => setStudentNotes(e.target.value)}
            placeholder="Listez vos observations ici...&#10;&#10;Exemple :&#10;- Ligne 3 : pas d'attribut alt sur l'image&#10;- Ligne 7 : innerHTML utilisé sans sanitization"
            style={{
              width: '100%',
              minHeight: '120px',
              padding: '0.75rem',
              border: '1px solid #d1d5db',
              borderRadius: '6px',
              fontFamily: 'inherit',
              fontSize: '0.85rem',
              resize: 'vertical',
              boxSizing: 'border-box',
            }}
          />
          <div style={{ marginTop: '0.75rem', textAlign: 'right' }}>
            <button
              onClick={() => setPhase('compare')}
              disabled={studentNotes.trim().length < 10}
              style={{
                padding: '0.5rem 1.5rem',
                background: studentNotes.trim().length >= 10 ? '#6d28d9' : '#94a3b8',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: studentNotes.trim().length >= 10 ? 'pointer' : 'not-allowed',
                fontWeight: 600,
                fontSize: '0.85rem',
              }}
            >
              {isReference ? 'Voir la revue type →' : 'Voir ce que l\'IA dit →'}
            </button>
          </div>
        </div>
      )}

      {/* Phase 2: Show LLM review */}
      {phase === 'compare' && (
        <div style={{ padding: '1rem' }}>
          <p style={{ fontWeight: 600, margin: '0 0 0.75rem', fontSize: '0.95rem' }}>
            {isReference
              ? 'Étape 2 — Une revue type, à comparer avec la vôtre'
              : 'Étape 2 — Voici ce qu\'un LLM typique dirait'}
          </p>
          {isReference && (
            <p style={{ fontSize: '0.85rem', color: 'var(--sl-color-gray-3)', margin: '0 0 0.75rem' }}>
              Cette revue est fixe, écrite pour l'exercice : elle ne représente pas un modèle
              actuel. Soumettez le même code à un LLM et notez ce qu'il trouve, puis comparez
              les trois : votre audit, cette revue et celle du modèle.
            </p>
          )}
          <div
            style={{
              padding: '0.75rem 1rem',
              background: '#f5f3ff', color: '#1f2937',
              borderRadius: '6px',
              border: '1px solid #ddd6fe',
              fontSize: '0.85rem',
              lineHeight: 1.6,
              marginBottom: '1rem',
              whiteSpace: 'pre-wrap',
            }}
          >
            {isReference ? '📝' : '🤖'} {llmReview}
          </div>

          <p style={{ fontWeight: 600, margin: '0 0 0.5rem', fontSize: '0.9rem' }}>
            Comparez avec votre audit. Aviez-vous trouvé ces problèmes ?
          </p>

          {/* Show your notes for reference */}
          <details style={{ marginBottom: '1rem' }}>
            <summary
              style={{
                cursor: 'pointer',
                fontSize: '0.85rem',
                color: '#6d28d9',
                fontWeight: 500,
              }}
            >
              📝 Revoir votre audit
            </summary>
            <div
              style={{
                padding: '0.5rem 0.75rem',
                background: '#f8fafc', color: '#1f2937',
                borderRadius: '4px',
                fontSize: '0.85rem',
                marginTop: '0.5rem',
                whiteSpace: 'pre-wrap',
              }}
            >
              {studentNotes}
            </div>
          </details>

          <div style={{ textAlign: 'right' }}>
            <button
              onClick={() => setPhase('debrief')}
              style={{
                padding: '0.5rem 1.5rem',
                background: '#6d28d9',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '0.85rem',
              }}
            >
              Voir le débrief complet →
            </button>
          </div>
        </div>
      )}

      {/* Phase 3: Full debrief */}
      {phase === 'debrief' && (
        <div style={{ padding: '1rem' }}>
          <p style={{ fontWeight: 600, margin: '0 0 0.5rem', fontSize: '0.95rem' }}>
            {isReference
              ? 'Étape 3 — Débrief : la liste complète des problèmes'
              : 'Étape 3 — Débrief : ce que l\'IA trouve… et ce qu\'elle rate'}
          </p>
          <p style={{ fontSize: '0.85rem', color: 'var(--sl-color-gray-3)', margin: '0 0 1rem' }}>
            Cochez les problèmes que vous aviez identifiés dans votre audit.
          </p>

          {/* Mode « reference » : une seule liste */}
          {isReference && (
            <div style={{ marginBottom: '1rem' }}>
              <h4 style={{ fontSize: '0.85rem', margin: '0 0 0.5rem' }}>
                Problèmes de ce code ({criteria.length})
              </h4>
              {criteria.map((c, i) => (
                <label
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.5rem',
                    padding: '0.4rem 0.5rem',
                    borderRadius: '4px',
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    background: checkedCriteria[i] ? 'rgba(34,197,94,0.08)' : 'transparent',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={checkedCriteria[i]}
                    onChange={() => toggleCriterion(i)}
                    style={{ marginTop: '0.2rem' }}
                  />
                  <span>
                    <span style={{ color: severityColors[c.severity], fontWeight: 600 }}>
                      {categoryIcons[c.category] || '📋'}{' '}
                    </span>
                    {c.issue}
                    {c.line && (
                      <span style={{ color: '#9ca3af', fontSize: '0.8rem' }}>
                        {' '}(ligne {c.line})
                      </span>
                    )}
                    {c.inReview === false && (
                      <em style={{ fontSize: '0.8rem' }}> — absent de la revue type</em>
                    )}
                  </span>
                </label>
              ))}
            </div>
          )}

          {/* Issues the LLM catches */}
          {!isReference && llmFinds.length > 0 && (
            <div style={{ marginBottom: '1rem' }}>
              <h4 style={{ fontSize: '0.85rem', color: '#22c55e', margin: '0 0 0.5rem' }}>
                ✅ Ce que l'IA trouve généralement ({llmFinds.length})
              </h4>
              {criteria.map((c, i) =>
                c.llmCatches ? (
                  <label
                    key={i}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.5rem',
                      padding: '0.4rem 0.5rem',
                      borderRadius: '4px',
                      fontSize: '0.85rem',
                      cursor: 'pointer',
                      background: checkedCriteria[i] ? 'rgba(34,197,94,0.08)' : 'transparent',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={checkedCriteria[i]}
                      onChange={() => toggleCriterion(i)}
                      style={{ marginTop: '0.2rem' }}
                    />
                    <span>
                      <span style={{ color: severityColors[c.severity], fontWeight: 600 }}>
                        {categoryIcons[c.category] || '📋'}{' '}
                      </span>
                      {c.issue}
                      {c.line && (
                        <span style={{ color: '#9ca3af', fontSize: '0.8rem' }}>
                          {' '}(ligne {c.line})
                        </span>
                      )}
                    </span>
                  </label>
                ) : null
              )}
            </div>
          )}

          {/* Issues the LLM misses */}
          {!isReference && llmMisses.length > 0 && (
            <div style={{ marginBottom: '1rem' }}>
              <h4 style={{ fontSize: '0.85rem', color: '#dc2626', margin: '0 0 0.5rem' }}>
                ❌ Ce que l'IA rate souvent ({llmMisses.length})
              </h4>
              {criteria.map((c, i) =>
                !c.llmCatches ? (
                  <label
                    key={i}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.5rem',
                      padding: '0.4rem 0.5rem',
                      borderRadius: '4px',
                      fontSize: '0.85rem',
                      cursor: 'pointer',
                      background: checkedCriteria[i] ? 'rgba(34,197,94,0.08)' : 'transparent',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={checkedCriteria[i]}
                      onChange={() => toggleCriterion(i)}
                      style={{ marginTop: '0.2rem' }}
                    />
                    <span>
                      <span style={{ color: severityColors[c.severity], fontWeight: 600 }}>
                        {categoryIcons[c.category] || '📋'}{' '}
                      </span>
                      {c.issue}
                      {c.line && (
                        <span style={{ color: '#9ca3af', fontSize: '0.8rem' }}>
                          {' '}(ligne {c.line})
                        </span>
                      )}
                    </span>
                  </label>
                ) : null
              )}
            </div>
          )}

          {/* Score */}
          <div
            style={{
              padding: '0.75rem 1rem',
              borderRadius: '6px',
              background:
                studentFound >= criteria.length * 0.8
                  ? '#f0fdf4'
                  : studentFound >= criteria.length * 0.5
                    ? '#fffbeb'
                    : '#fef2f2',
              fontSize: '0.9rem',
              marginTop: '0.5rem',
            }}
          >
            <strong>
              {studentFound >= criteria.length * 0.8
                ? `🎉 Impressionnant ! Vous aviez trouvé ${studentFound}/${criteria.length} problèmes.`
                : studentFound >= criteria.length * 0.5
                  ? `👍 Bien joué ! ${studentFound}/${criteria.length} problèmes identifiés.`
                  : `🤔 ${studentFound}/${criteria.length} — mais vous savez maintenant quoi chercher !`}
            </strong>
            {isReference && (
              <p style={{ margin: '0.5rem 0 0', fontSize: '0.85rem', color: '#4b5563' }}>
                Pour chaque problème retenu, demandez-vous quelle vérification le prouverait :
                une exécution, une requête, un test automatisé ou manuel.
              </p>
            )}
            {!isReference && llmMisses.length > 0 && (
              <p style={{ margin: '0.5rem 0 0', fontSize: '0.85rem', color: '#4b5563' }}>
                L'IA ne trouve que {llmFinds.length}/{criteria.length} problèmes.
                {' '}Les {llmMisses.length} qu'elle rate sont exactement la raison pour laquelle
                votre expertise humaine reste indispensable.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Format « diff » : relire une pull request ───────────────────────────────────────────

const categoryLabels: Record<string, string> = {
  accessibility: 'Accessibilité',
  performance: 'Performance',
  security: 'Sécurité',
  semantics: 'Sémantique',
  maintainability: 'Maintenabilité',
  tests: 'Tests',
  dependencies: 'Dépendances',
  scope: 'Hors demande',
  cost: 'Coût',
  data: 'Données',
  privacy: 'Confidentialité',
  other: 'Autre',
};

const diffIcons: Record<string, string> = {
  ...categoryIcons,
  tests: '🧪',
  dependencies: '📦',
  scope: '🎯',
  cost: '💶',
  data: '🗄️',
  privacy: '🕵️',
};

const severityLabels: Record<ReviewCriterion['severity'], string> = {
  high: 'grave',
  medium: 'moyen',
  low: 'mineur',
};

/** Dernier résultat d'une revue, gardé dans le navigateur (clé séparée de la progression des quiz). */
interface ResultatRevue {
  at: string;
  trouves: number;
  total: number;
  fausses: number;
  decision: Decision;
  decisionJuste: boolean;
  tentatives: number;
}

const CLE_REVUES = `web-a-z:${edition.prefixeStockage}revues-diff:v1`;

function lireResultats(): Record<string, ResultatRevue> {
  try {
    const brut = JSON.parse(localStorage.getItem(CLE_REVUES) ?? '{}');
    return brut && typeof brut === 'object' && !Array.isArray(brut) ? brut : {};
  } catch {
    return {};
  }
}

function enregistrerResultat(cle: string, r: Omit<ResultatRevue, 'tentatives'>) {
  try {
    const tous = lireResultats();
    tous[cle] = { ...r, tentatives: (tous[cle]?.tentatives ?? 0) + 1 };
    localStorage.setItem(CLE_REVUES, JSON.stringify(tous));
  } catch {
    /* navigation privée ou stockage plein : le résultat n'est pas gardé */
  }
}

const dateCourte = (iso: string) =>
  new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

const libelleDecision = (d: Decision) => DECISIONS.find((x) => x.valeur === d)?.libelle ?? d;

function RevueDeDiff({
  code,
  title = 'Relire le diff d\'un agent',
  criteria,
  id,
  request,
  agentSummary,
  decision: decisionAttendue,
  decisionExplanation,
  falseAlarms = [],
}: AICodeReviewProps) {
  const lignes = lireDiff(code);
  const parRang = new Map(lignes.map((l) => [l.rang, l]));
  const nomGroupe = useId();
  const [signalees, setSignalees] = useState<Set<number>>(new Set());
  const [notes, setNotes] = useState('');
  const [decision, setDecision] = useState<Decision | null>(null);
  const [corrige, setCorrige] = useState(false);
  const [precedent, setPrecedent] = useState<ResultatRevue | null>(null);
  const [cle, setCle] = useState<string | null>(null);
  const titreCorrection = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (!id) {
      console.warn('AICodeReview (diff) : sans `id`, le résultat ne sera pas gardé.');
      return;
    }
    const chemin = sansBase(window.location.pathname);
    const k = `${chemin.endsWith('/') ? chemin : `${chemin}/`}#${id}`;
    setCle(k);
    setPrecedent(lireResultats()[k] ?? null);
    if (import.meta.env.DEV) {
      const problemes = verifierRevue(code, criteria.map((c) => ({ lines: c.lines ?? [], optional: c.optional })), falseAlarms);
      if (problemes.length) console.warn(`AICodeReview (diff) « ${id} » :\n${problemes.join('\n')}`);
    }
  }, [id, code, criteria, falseAlarms]);

  const ecarts = criteria.map((c) => ({ lines: c.lines ?? [], optional: c.optional }));
  const correction = corriger(ecarts, signalees, falseAlarms);
  const attendues = decisionsAttendues(decisionAttendue);
  const decisionJuste = !!decision && attendues.includes(decision);
  const lignesEcarts = new Map<number, number>(); // rang → index de l'écart
  criteria.forEach((c, i) => (c.lines ?? []).forEach((n) => lignesEcarts.set(n, i)));

  const basculer = (rang: number) => {
    if (corrige) return;
    const suivant = new Set(signalees);
    if (suivant.has(rang)) suivant.delete(rang);
    else suivant.add(rang);
    setSignalees(suivant);
  };

  const comparer = () => {
    if (!decision) return;
    setCorrige(true);
    if (cle) {
      const r = {
        at: new Date().toISOString(),
        trouves: correction.trouves.length,
        total: correction.total,
        fausses: correction.fausses.length,
        decision,
        decisionJuste,
      };
      enregistrerResultat(cle, r);
    }
    requestAnimationFrame(() => titreCorrection.current?.focus());
  };

  const recommencer = () => {
    if (cle) setPrecedent(lireResultats()[cle] ?? null);
    setSignalees(new Set());
    setDecision(null);
    setCorrige(false);
  };

  const etatLigne = (l: LigneDiff): 'trouve' | 'manque' | 'remarque' | 'fausse' | 'signalee' | null => {
    const sel = signalees.has(l.rang);
    if (!corrige) return sel ? 'signalee' : null;
    const i = lignesEcarts.get(l.rang);
    if (i !== undefined) {
      const c = criteria[i];
      const vu = (c.lines ?? []).some((n) => signalees.has(n));
      if (c.optional) return vu && sel ? 'remarque' : null;
      if (vu) return sel ? 'trouve' : null;
      return 'manque';
    }
    return sel ? 'fausse' : null;
  };

  const marques = {
    trouve: '✅ écart trouvé',
    manque: '❌ écart manqué',
    remarque: '💬 remarque mineure',
    fausse: '⚠️ pas un écart',
    signalee: '🚩',
  } as const;

  const nbSignalees = signalees.size;
  const toutJuste = corrige && correction.manques.length === 0 && correction.fausses.length === 0 && decisionJuste;

  return (
    <section className="revue-diff" aria-label={title}>
      <div className="revue-diff-entete">
        <span aria-hidden="true">🔍</span>
        <span>{title}</span>
        <span className="revue-diff-etapes">
          <span aria-current={!corrige ? 'step' : undefined}>1. Votre relecture</span>
          <span aria-current={corrige ? 'step' : undefined}>2. Correction</span>
        </span>
      </div>

      {(request || agentSummary) && (
        <div className="revue-diff-contexte">
          {request && (
            <p>
              <strong>La demande :</strong> {request}
            </p>
          )}
          {agentSummary && (
            <p>
              <strong>Le résumé de l'agent :</strong> « {agentSummary} »
            </p>
          )}
        </div>
      )}

      {precedent && !corrige && (
        <p className="revue-diff-precedent">
          Votre dernière relecture ({dateCourte(precedent.at)}) : {precedent.trouves} écart
          {precedent.trouves > 1 ? 's' : ''} trouvé{precedent.trouves > 1 ? 's' : ''} sur {precedent.total}, {precedent.fausses} signalement
          {precedent.fausses > 1 ? 's' : ''} sans écart, décision {precedent.decisionJuste ? 'défendable' : 'à revoir'}
          {precedent.tentatives > 1 ? ` (${precedent.tentatives} tentatives)` : ''}.
        </p>
      )}

      {!corrige && (
        <p className="revue-diff-consigne">
          Les lignes précédées de <strong>+</strong> sont ajoutées, celles précédées de <strong>−</strong> sont
          supprimées. Signalez chaque ligne ajoutée ou supprimée qui pose problème (clic, ou Entrée au clavier),
          puis choisissez votre décision. Un diff peut ne contenir <strong>aucun</strong> écart grave.
        </p>
      )}

      <div
        className="revue-diff-code"
        role="group"
        aria-label="Diff à relire"
        tabIndex={corrige ? 0 : undefined}
      >
        <div className="revue-diff-lignes">
          {lignes.map((l) => {
            if (l.genre === 'fichier') {
              return (
                <div key={l.rang} className="revue-diff-fichier">
                  <span aria-hidden="true">📄 </span>
                  {l.texte}
                </div>
              );
            }
            if (l.genre === 'meta' || l.genre === 'bloc') {
              return (
                <div key={l.rang} className="revue-diff-bloc">
                  {l.texte}
                </div>
              );
            }
            const etat = etatLigne(l);
            const signe = l.genre === 'ajout' ? '+' : l.genre === 'suppression' ? '−' : ' ';
            const contenu = (
              <>
                <span className="revue-diff-num" aria-hidden="true">
                  {l.ancien ?? ''}
                </span>
                <span className="revue-diff-num" aria-hidden="true">
                  {l.nouveau ?? ''}
                </span>
                <span className="revue-diff-signe" aria-hidden="true">
                  {signe}
                </span>
                {etat && (
                  <span className={`revue-diff-marque revue-diff-marque-${etat}`}>
                    {etat === 'signalee' ? (
                      <span aria-hidden="true">{marques.signalee}</span>
                    ) : (
                      marques[etat]
                    )}
                  </span>
                )}
                <span className="revue-diff-texte">{l.texte || ' '}</span>
              </>
            );
            const classe = `revue-diff-ligne revue-diff-${l.genre}${etat ? ` revue-diff-etat-${etat}` : ''}`;
            if (!estCliquable(l)) {
              return (
                <div key={l.rang} className={classe}>
                  {contenu}
                </div>
              );
            }
            return (
              <button
                type="button"
                key={l.rang}
                className={classe}
                aria-pressed={signalees.has(l.rang)}
                disabled={corrige}
                onClick={() => basculer(l.rang)}
              >
                <span className="revue-diff-sr">
                  {l.genre === 'ajout' ? `Ajoutée, ligne ${l.nouveau} : ` : `Supprimée, ancienne ligne ${l.ancien} : `}
                </span>
                {contenu}
              </button>
            );
          })}
        </div>
      </div>

      {!corrige && (
        <div className="revue-diff-saisie">
          <p className="revue-diff-compteur" aria-live="polite">
            {nbSignalees} ligne{nbSignalees > 1 ? 's' : ''} signalée{nbSignalees > 1 ? 's' : ''}
          </p>
          <label className="revue-diff-label" htmlFor={`${nomGroupe}-notes`}>
            Vos commentaires de relecteur (facultatif) : pour chaque ligne, le problème et la correction demandée
          </label>
          <textarea
            id={`${nomGroupe}-notes`}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={4}
          />
          <fieldset className="revue-diff-decision">
            <legend>Votre décision</legend>
            {DECISIONS.map((d) => (
              <label key={d.valeur}>
                <input
                  type="radio"
                  name={`${nomGroupe}-decision`}
                  value={d.valeur}
                  checked={decision === d.valeur}
                  onChange={() => setDecision(d.valeur)}
                />{' '}
                {d.libelle}
              </label>
            ))}
          </fieldset>
          <div className="revue-diff-actions">
            {!decision && <span className="revue-diff-aide">Choisissez une décision pour voir la correction.</span>}
            <button type="button" className="revue-diff-bouton" onClick={comparer} disabled={!decision}>
              Comparer avec la correction
            </button>
          </div>
        </div>
      )}

      {corrige && (
        <div className="revue-diff-correction">
          <p ref={titreCorrection} tabIndex={-1} className={`revue-diff-bilan ${toutJuste ? 'revue-diff-bilan-ok' : ''}`}>
            <strong>Correction. </strong>
            <strong>
              {correction.total === 0
                ? 'Ce diff ne contient aucun écart grave.'
                : `${correction.trouves.length} écart${correction.trouves.length > 1 ? 's' : ''} trouvé${correction.trouves.length > 1 ? 's' : ''} sur ${correction.total}.`}
            </strong>{' '}
            {correction.fausses.length > 0
              ? `${correction.fausses.length} ligne${correction.fausses.length > 1 ? 's' : ''} signalée${correction.fausses.length > 1 ? 's' : ''} sans écart.`
              : 'Aucun signalement sans écart.'}{' '}
            Décision : {decisionJuste ? 'défendable' : 'à revoir'}.
          </p>

          {criteria.some((c) => !c.optional) && (
            <>
              <p className="revue-diff-intertitre">Les écarts</p>
              <ol className="revue-diff-liste">
                {criteria.map((c, i) => {
                  if (c.optional) return null;
                  const vu = correction.trouves.includes(i);
                  const ou = (c.lines ?? []).map((n) => parRang.get(n)).filter((x): x is LigneDiff => !!x);
                  return (
                    <li key={i} className={vu ? 'revue-diff-vu' : 'revue-diff-rate'}>
                      <p>
                        <strong>{vu ? '✅ Trouvé' : '❌ Manqué'}</strong>
                        {' · '}
                        <span aria-hidden="true">{diffIcons[c.category] ?? '📋'} </span>
                        {categoryLabels[c.category] ?? c.category}, {severityLabels[c.severity]}
                        {ou.length > 0 && <> · {ou.map(situer).join(' ; ')}</>}
                      </p>
                      <p>
                        <strong>{c.issue}</strong>
                        {c.explanation && <> {c.explanation}</>}
                      </p>
                      {c.learnedIn && (
                        <p className="revue-diff-source">
                          Où l'apprendre : <a href={withBase(c.learnedIn.href)}>{c.learnedIn.label}</a>
                        </p>
                      )}
                    </li>
                  );
                })}
              </ol>
            </>
          )}

          {criteria.some((c) => c.optional) && (
            <>
              <p className="revue-diff-intertitre">Remarques mineures (facultatives)</p>
              <ul className="revue-diff-liste">
                {criteria.map((c, i) =>
                  c.optional ? (
                    <li key={i}>
                      <p>
                        {correction.remarques.includes(i) ? '💬 Vous l\'avez relevée. ' : ''}
                        <strong>{c.issue}</strong>
                        {c.explanation && <> {c.explanation}</>}
                      </p>
                      {c.learnedIn && (
                        <p className="revue-diff-source">
                          Où l'apprendre : <a href={withBase(c.learnedIn.href)}>{c.learnedIn.label}</a>
                        </p>
                      )}
                    </li>
                  ) : null,
                )}
              </ul>
            </>
          )}

          {correction.fausses.length > 0 && (
            <>
              <p className="revue-diff-intertitre">Lignes signalées sans écart</p>
              <ul className="revue-diff-liste">
                {correction.fausses.map((f) => {
                  const l = parRang.get(f.rang);
                  return (
                    <li key={f.rang}>
                      <p>
                        <strong>{l ? situer(l) : `Ligne ${f.rang}`}</strong>
                        {l && (
                          <>
                            {' '}
                            : <code>{l.texte.trim()}</code>
                          </>
                        )}
                      </p>
                      <p>
                        {f.explication ??
                          'Aucun écart attendu ici. Si vous pensez le contraire, écrivez le commentaire que vous laisseriez dans la pull request et la preuve qui le soutiendrait : un signalement sans argument fait perdre du temps à l\'auteur.'}
                      </p>
                    </li>
                  );
                })}
              </ul>
            </>
          )}

          <p className="revue-diff-intertitre">La décision</p>
          <p>
            Vous avez choisi : <strong>{decision ? libelleDecision(decision) : '—'}</strong>.{' '}
            {attendues.length > 0 && (
              <>
                {attendues.length > 1 ? 'Décisions défendables : ' : 'Décision attendue : '}
                {attendues.map(libelleDecision).join(' ; ')}.
              </>
            )}
          </p>
          {decisionExplanation && <p>{decisionExplanation}</p>}

          {notes.trim() && (
            <details>
              <summary>Revoir vos commentaires</summary>
              <p className="revue-diff-notes">{notes}</p>
            </details>
          )}

          <div className="revue-diff-actions">
            <button type="button" className="revue-diff-bouton" onClick={recommencer}>
              Recommencer
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
