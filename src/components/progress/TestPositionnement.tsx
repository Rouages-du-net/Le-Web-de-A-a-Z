// Test de positionnement : l'étudiant répond à toutes les questions d'un semestre d'entrée, une par
// une et sans correction, puis voit son bilan et un parcours de rattrapage. Les questions sont celles
// des chapitres (table positionnement-table.ts, contenu lu au build). Stockage local, à part de la
// progression : voir src/lib/positionnement.ts.
import { useEffect, useRef, useState } from 'react';
import { withBase } from '@/lib/base';
import { PROGRESS_EVENT } from '@/lib/progress';
import {
  ecrireEtat,
  faireBilan,
  lireEtats,
  NSP,
  parcoursEnTexte,
  premiereSansReponse,
  reponseValide,
  statut,
  texteSeances,
  type EtatTest,
  type Etape,
  type Question,
  type Reponse,
  type Test,
} from '@/lib/positionnement';

const NEUF: EtatTest = { reponses: {} };
const lettre = (i: number) => String.fromCharCode(65 + i);
const dateFr = (iso: string) => new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

/** « #s3 » → 3 */
const entreeDeLAdresse = () => Number(/^#s([2-6])$/.exec(window.location.hash)?.[1] ?? 0);

/** Un bilan n'est montré que si toutes les questions actuelles ont une réponse (la table a pu changer). */
const bilanPret = (test: Test, etat: EtatTest) => !!etat.bilanLe && premiereSansReponse(test, etat.reponses) === -1;

export default function TestPositionnement({ tests }: { tests: Test[] }) {
  const [entree, setEntree] = useState(0);
  const [etats, setEtats] = useState<Record<string, EtatTest>>({});
  const titre = useRef<HTMLHeadingElement>(null);
  // le focus ne suit que les choix faits dans la page, pas l'arrivée par un lien
  const deplacerFocus = useRef(false);

  useEffect(() => {
    const suivreAdresse = () => setEntree(entreeDeLAdresse());
    const relire = () => setEtats(lireEtats());
    suivreAdresse();
    relire();
    window.addEventListener('hashchange', suivreAdresse);
    window.addEventListener('storage', relire); // autre onglet
    window.addEventListener(PROGRESS_EVENT, relire); // « Réinitialiser ma progression »
    return () => {
      window.removeEventListener('hashchange', suivreAdresse);
      window.removeEventListener('storage', relire);
      window.removeEventListener(PROGRESS_EVENT, relire);
    };
  }, []);

  const test = tests.find((t) => t.entree === entree);
  const etat = etats[entree] ?? NEUF;
  const termine = !!test && bilanPret(test, etat);

  useEffect(() => {
    if (deplacerFocus.current) titre.current?.focus();
    deplacerFocus.current = false;
  }, [entree, termine]);

  const changer = (nouveau: EtatTest | null) => {
    ecrireEtat(entree, nouveau);
    setEtats(({ [entree]: _ancien, ...autres }) => (nouveau ? { ...autres, [entree]: nouveau } : autres));
  };

  return (
    <div className="posi not-content">
      <nav className="posi-choix" aria-label="Semestre dans lequel vous entrez">
        <ul>
          {tests.map((t) => {
            const e = etats[t.entree];
            const suite = !e || !Object.keys(e.reponses).length ? `${t.questions.length} questions` : bilanPret(t, e) ? 'bilan prêt' : 'commencé';
            return (
              <li key={t.entree}>
                <a
                  id={`s${t.entree}`}
                  href={`#s${t.entree}`}
                  aria-current={t.entree === entree ? 'true' : undefined}
                  onClick={() => {
                    deplacerFocus.current = t.entree !== entree;
                  }}
                >
                  <strong>J'entre au S{t.entree}</strong>
                  <span>{suite}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      {test && (
        <section aria-labelledby="posi-titre" className={termine ? 'posi-bilan' : 'posi-test'}>
          <h2 id="posi-titre" ref={titre} tabIndex={-1}>
            {termine ? `Avant d'entrer au S${test.entree} : votre point de départ` : `Suis-je prêt pour le S${test.entree} ?`}
          </h2>
          {termine ? (
            <Bilan
              test={test}
              etat={etat}
              recommencer={() => {
                if (!confirm('Effacer ce bilan et vos réponses pour recommencer le test ?')) return;
                deplacerFocus.current = true;
                changer(null);
              }}
            />
          ) : (
            <Questionnaire
              key={test.entree}
              test={test}
              etat={etat}
              repondre={(id, r) => changer({ reponses: { ...etat.reponses, [id]: r } })}
              terminer={() => {
                deplacerFocus.current = true;
                changer({ ...etat, bilanLe: new Date().toISOString() });
              }}
            />
          )}
        </section>
      )}
    </div>
  );
}

// ── En cours ──

function Questionnaire({
  test,
  etat,
  repondre,
  terminer,
}: {
  test: Test;
  etat: EtatTest;
  repondre: (id: string, r: Reponse) => void;
  terminer: () => void;
}) {
  const total = test.questions.length;
  // reprise à la première question sans réponse (ou à la dernière si tout est rempli)
  const [rang, setRang] = useState(() => {
    const i = premiereSansReponse(test, etat.reponses);
    return i === -1 ? total - 1 : i;
  });
  const [oubli, setOubli] = useState(false);
  const entete = useRef<HTMLHeadingElement>(null);
  const premier = useRef(true);
  useEffect(() => {
    if (!premier.current) entete.current?.focus();
    premier.current = false;
  }, [rang]);

  const q = test.questions[rang];
  const reponse = etat.reponses[q.id];
  const repondu = reponseValide(q, reponse);
  const derniere = rang === total - 1;

  const aller = (i: number) => {
    setOubli(false);
    setRang(i);
  };
  const suivant = () => {
    if (!repondu) return setOubli(true);
    if (!derniere) return aller(rang + 1);
    const manquante = premiereSansReponse(test, etat.reponses);
    if (manquante === -1) terminer();
    else aller(manquante);
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        suivant();
      }}
    >
      <p>
        Répondez de tête, sans exécuter le code. Les réponses s'affichent à la fin. Plutôt que de répondre au
        hasard, choisissez « Je ne sais pas » : votre bilan sera plus juste.
      </p>
      <div className="posi-carte">
        <h3 ref={entete} tabIndex={-1}>
          Question {rang + 1} sur {total}
        </h3>
        <progress max={total} value={rang + 1} aria-hidden="true" />
        {q.note && <p className="posi-note">{q.note}</p>}
        <pre className="prediction-quiz-code" tabIndex={0} role="region" aria-label="Code de la question">
          <code>{q.code}</code>
        </pre>
        <fieldset>
          <legend>{q.question}</legend>
          {[...q.options.map((o, i) => ({ r: i as Reponse, texte: o.text })), { r: NSP as Reponse, texte: 'Je ne sais pas' }].map(({ r, texte }) => (
            <label key={r} className="posi-option">
              <input
                type="radio"
                name={`posi-${test.entree}-${rang}`}
                checked={reponse === r}
                onChange={() => {
                  setOubli(false);
                  repondre(q.id, r);
                }}
              />
              {typeof r === 'number' ? (
                <span>
                  <span className="posi-lettre">{lettre(r)}.</span> <code>{texte}</code>
                </span>
              ) : (
                <span>{texte}</span>
              )}
            </label>
          ))}
        </fieldset>
        <p role="alert" className="posi-oubli">
          {oubli && 'Choisissez une réponse, ou « Je ne sais pas », pour continuer.'}
        </p>
        <div className="posi-actions">
          <button type="button" className="posi-bouton" disabled={rang === 0} onClick={() => aller(rang - 1)}>
            ← Précédente
          </button>
          <button type="submit" className="posi-bouton posi-principal">
            {derniere ? 'Voir le bilan' : 'Suivante →'}
          </button>
        </div>
      </div>
    </form>
  );
}

// ── Bilan ──

const libelleReponse = (q: Question, r: Reponse) => (typeof r === 'number' ? `${lettre(r)}. ${q.options[r].text}` : 'Je ne sais pas');

/** La question, la réponse donnée, la bonne, l'explication du livre. */
function Correction({ q, r }: { q: Question; r: Reponse }) {
  const juste = q.options.findIndex((o) => o.correct);
  return (
    <details className="posi-correction">
      <summary>
        Voir la question et sa réponse<span className="sr-only"> : {q.notion}</span>
      </summary>
      <pre className="prediction-quiz-code" tabIndex={0} role="region" aria-label={`Code : ${q.notion}`}>
        <code>{q.code}</code>
      </pre>
      <p>
        <strong>{q.question}</strong>
      </p>
      <p>
        Votre réponse : {libelleReponse(q, r)}
        {r !== juste && (
          <>
            <br />
            Bonne réponse : {libelleReponse(q, juste)}
          </>
        )}
      </p>
      <p>{q.explanation}</p>
      <p>
        <a href={withBase(q.lienQuiz)}>Ce quiz dans son chapitre</a>
      </p>
    </details>
  );
}

function EtapeRattrapage({ etape, etat }: { etape: Etape; etat: EtatTest }) {
  const { chapitre, questions } = etape;
  return (
    <li data-chapitre={chapitre.page}>
      <h4>
        <a href={withBase(chapitre.page)}>
          {chapitre.numero} {chapitre.titre}
        </a>
      </h4>
      {chapitre.seances && <p className="posi-duree">En cours : {texteSeances(chapitre.seances)}</p>}
      {questions.map((q) => (
        <div key={q.id} className="posi-notion" data-statut={statut(q, etat.reponses[q.id])}>
          <p>
            <strong>{q.notion}</strong>{' '}
            <span className="posi-etiquette">
              À revoir : {statut(q, etat.reponses[q.id]) === 'nsp' ? 'vous ne saviez pas' : 'réponse fausse'}
            </span>
          </p>
          <p>
            Sert dans{' '}
            <a href={withBase(q.utilise.page)}>
              {q.utilise.numero} {q.utilise.titre}
            </a>{' '}
            : {q.utilise.pour}.
          </p>
          <Correction q={q} r={etat.reponses[q.id]} />
        </div>
      ))}
    </li>
  );
}

function Bilan({ test, etat, recommencer }: { test: Test; etat: EtatTest; recommencer: () => void }) {
  const [message, setMessage] = useState('');
  const { parcours, acquis } = faireBilan(test, etat.reponses);
  const avecSeances = parcours.some((e) => e.chapitre.seances);

  const copier = async () => {
    const texte = parcoursEnTexte(test, etat.reponses, (chemin) => new URL(withBase(chemin), window.location.origin).href, new Date(etat.bilanLe!));
    try {
      await navigator.clipboard.writeText(texte);
      setMessage('Parcours copié : collez-le dans vos notes ou dans un message.');
    } catch {
      setMessage('La copie est bloquée par le navigateur. Vous pouvez imprimer le parcours.');
    }
  };

  return (
    <>
      <p>
        Bilan du {dateFr(etat.bilanLe!)}. Il y a une seule question par notion : une bonne réponse peut être un
        coup de chance, une erreur une simple étourderie. Ce bilan sert à choisir par où commencer. Il ne dit pas si
        vous réussirez le semestre.
      </p>
      <div className="posi-actions posi-ecran">
        <button type="button" className="posi-bouton posi-principal" onClick={copier}>
          Copier le parcours
        </button>
        <button type="button" className="posi-bouton" onClick={() => window.print()}>
          Imprimer
        </button>
        <button type="button" className="posi-bouton" onClick={recommencer}>
          Effacer et recommencer
        </button>
      </div>
      <p role="status" className="posi-message">
        {message}
      </p>

      <h3>À revoir : votre parcours de rattrapage</h3>
      {parcours.length === 0 ? (
        <p>
          Rien à revoir d'après ces questions. Commencez directement par{' '}
          <a href={withBase(test.partie)}>la présentation du S{test.entree}</a>.
        </p>
      ) : (
        <>
          <p>
            Les chapitres sont dans l'ordre du livre : suivez-le si vous partez de loin. Si le temps manque, regardez
            « Sert dans » et revoyez chaque notion avant le chapitre qui en a besoin. Relisez, puis refaites le quiz
            dans son chapitre.
          </p>
          {avecSeances && (
            <p className="posi-note">
              « En cours » donne la durée des séances que le plan du livre consacre au chapitre. Pour revoir une notion
              déjà rencontrée, comptez sur votre rythme plutôt que sur ce chiffre.
            </p>
          )}
          <ol className="posi-parcours">
            {parcours.map((e) => (
              <EtapeRattrapage key={e.chapitre.page} etape={e} etat={etat} />
            ))}
          </ol>
        </>
      )}

      {acquis.length > 0 && (
        <>
          <h3>Acquis, d'après une question</h3>
          <ul className="posi-acquis">
            {acquis.map((q) => (
              <li key={q.id}>
                <strong>{q.notion}</strong> (
                <a href={withBase(q.rattrapage.page)}>
                  {q.rattrapage.numero} {q.rattrapage.titre}
                </a>
                )
                <Correction q={q} r={etat.reponses[q.id]} />
              </li>
            ))}
          </ul>
        </>
      )}

      <p>
        À avoir aussi, que ce test ne vérifie pas : {test.aussi}.
      </p>
    </>
  );
}
