// <ModeleLocal> : un petit modèle de langage exécuté DANS LE NAVIGATEUR, comme instrument
// d'observation des limites des modèles (tokens, token suivant, température, hallucinations).
// Ce n'est pas un assistant. Voir « Écrire un exemple interactif » dans README.md et l'étude
// docs/etudes/2026-12-llm-navigateur.md.
//
// - Opt-in : rien n'est téléchargé avant le clic sur « Charger le modèle ». Le moteur (wllama et
//   ses .wasm) est un import() dynamique (./modele-local/moteur) : aucune requête réseau au
//   chargement de la page, aucun poids ajouté aux autres pages.
// - Sources du modèle, dans l'ordre : cache du navigateur (OPFS, géré par wllama), notre serveur
//   (/modeles/, à la racine du domaine), ou un fichier .gguf choisi (lecteur réseau d'une salle).
// - Mode dégradé : pas de WebAssembly, mémoire insuffisante ou échec du chargement → message, puis
//   réponses enregistrées par le vrai modèle (src/code/modele-local/reponses-enregistrees.ts).
// - Rendu côté serveur sans `window` ni wllama ; aucun prompt n'est stocké.
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { MODELE_LOCAL, tailleLisible } from '@/data/modele-local';
import { withBase } from '@/lib/base';
import type { FonctionModele } from '@/code/modele-local/activites';
import { REPONSES_ENREGISTREES } from '@/code/modele-local/reponses-enregistrees';
import type { Candidat, Generation, TokenAffiche } from './modele-local/types';
import type { Etape, InfosChargement, Moteur } from './modele-local/moteur';

interface ModeleLocalProps {
  /** Identifiant explicite, unique dans la page (ancre et cohérence avec la progression) */
  id: string;
  /** Titre affiché */
  titre?: string;
  /** Onglets, dans l'ordre (par défaut : les quatre) */
  fonctions?: FonctionModele[];
  /** Prompts suggérés par onglet : le premier préremplit le champ */
  prompts?: Partial<Record<FonctionModele, string[]>>;
  /** Onglet « Comparer » : nombre de tirages par température (3 par défaut) */
  tirages?: number;
  /** Onglet « Comparer » : température élevée (1,3 par défaut) */
  temperatureHaute?: number;
  /** Onglet « Token suivant » : nombre de candidats affichés (10 par défaut, de 5 à 10) */
  candidats?: number;
  /** Consigne de l'activité */
  children?: ReactNode;
}

const LIBELLES: Record<FonctionModele, string> = {
  generer: 'Générer',
  tokens: 'Voir les tokens',
  suivant: 'Token suivant',
  comparer: 'Comparer',
};

const REGLAGES_DEFAUT = { temperature: 0.7, maxTokens: 200, graine: 42 };
const COMPARER_MAX_TOKENS = 60;

const nombre = (n: number, decimales = 1) => n.toLocaleString('fr-FR', { maximumFractionDigits: decimales });
const pourcent = (p: number) => `${nombre(p * 100, p < 0.01 ? 2 : 1)} %`;
const secondes = (ms: number) => `${nombre(ms / 1000)} s`;
const dateFr = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
/** Espaces et retours à la ligne visibles dans un token. */
const visible = (piece: string) => piece.replace(/ /g, '·').replace(/\n/g, '↵').replace(/\t/g, '→') || '∅';

type Etat = 'repos' | 'chargement' | 'pret' | 'degrade';

interface Environnement {
  wasm: boolean;
  memoire?: number;
  mobile: boolean;
  isole: boolean;
  economie: boolean;
  enCache: boolean;
}

/** Détection, côté navigateur uniquement, sans requête réseau. */
async function detecter(): Promise<Environnement> {
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
    userAgentData?: { mobile?: boolean };
  };
  const env: Environnement = {
    wasm: typeof WebAssembly === 'object' && typeof WebAssembly.instantiate === 'function',
    memoire: nav.deviceMemory,
    mobile: nav.userAgentData?.mobile === true || /Android|iPhone|iPad|iPod|Mobile/i.test(nav.userAgent),
    isole: self.crossOriginIsolated === true,
    economie: nav.connection?.saveData === true,
    enCache: false,
  };
  // Le cache de wllama est un dossier « cache » de l'OPFS : fichier « <empreinte de l'URL>_<nom> ».
  // Lecture seule (pas de création), simple indication pour le libellé du bouton.
  try {
    const racine = await navigator.storage.getDirectory();
    const dossier = (await racine.getDirectoryHandle('cache')) as FileSystemDirectoryHandle & {
      keys(): AsyncIterable<string>;
    };
    for await (const nom of dossier.keys()) {
      if (!nom.startsWith('__') && nom.endsWith(`_${MODELE_LOCAL.fichier}`)) env.enCache = true;
    }
  } catch {
    // pas d'OPFS, ou rien en cache
  }
  return env;
}

function messageErreur(e: unknown): string {
  const texte = e instanceof Error ? e.message : String(e);
  if (/404|not found|status/i.test(texte)) return `le modèle n'est pas disponible sur ce serveur (${texte})`;
  if (/memory|OOM|allocate|RangeError/i.test(texte)) return `mémoire insuffisante pour ce modèle (${texte})`;
  if (/quota/i.test(texte)) return `plus de place dans le stockage du navigateur (${texte})`;
  return texte;
}

export default function ModeleLocal({
  id,
  titre = 'Un petit modèle de langage dans votre navigateur',
  fonctions = ['generer', 'tokens', 'suivant', 'comparer'],
  prompts = {},
  tirages = 3,
  temperatureHaute = 1.3,
  candidats = 10,
  children,
}: ModeleLocalProps) {
  const uid = useId();
  const k = Math.min(10, Math.max(5, candidats));
  const [env, setEnv] = useState<Environnement | null>(null);
  const [etat, setEtat] = useState<Etat>('repos');
  const [raison, setRaison] = useState<string | null>(null);
  const [etape, setEtape] = useState<Etape | null>(null);
  const [infos, setInfos] = useState<InfosChargement | null>(null);
  const [voirEnregistrees, setVoirEnregistrees] = useState(false);
  const [onglet, setOnglet] = useState<FonctionModele>(fonctions[0]);
  const [annonce, setAnnonce] = useState('');
  const [occupe, setOccupe] = useState(false);
  const moteur = useRef<Moteur | null>(null);
  const abandon = useRef<AbortController | null>(null);
  const palier = useRef(-1);

  useEffect(() => {
    let actif = true;
    detecter().then((e) => {
      if (!actif) return;
      setEnv(e);
      if (!e.wasm) {
        setEtat('degrade');
        setRaison("votre navigateur n'exécute pas WebAssembly (désactivé par une stratégie de sécurité, ou navigateur trop ancien)");
      } else if (e.memoire !== undefined && e.memoire < 2) {
        setEtat('degrade');
        setRaison(`mémoire insuffisante : votre appareil annonce ${e.memoire} Go, le modèle demande environ 1,2 Go à l'onglet`);
      }
    });
    return () => {
      actif = false;
      abandon.current?.abort();
      moteur.current?.decharger().catch(() => {});
    };
  }, []);

  // Vide puis remplit la zone : un message identique au précédent (« Réponse terminée, 12 tokens »)
  // est ainsi annoncé de nouveau.
  const annoncer = (texte: string) => {
    setAnnonce('');
    setTimeout(() => setAnnonce(texte), 50);
  };

  function suivreEtape(e: Etape) {
    setEtape(e);
    // Annonce aux lecteurs d'écran par paliers de 25 %, pas à chaque octet
    if (e.etape === 'telechargement' && e.total > 0) {
      const p = Math.floor((e.recus / e.total) * 4);
      if (p !== palier.current && p < 4) {
        palier.current = p;
        if (p > 0) annoncer(`Téléchargement du modèle : ${p * 25} %`);
      }
    }
  }

  async function charger(fichier?: File) {
    const ctrl = new AbortController();
    abandon.current = ctrl;
    palier.current = -1;
    setEtat('chargement');
    setRaison(null);
    setEtape(null);
    annoncer(fichier ? `Lecture de ${fichier.name}…` : 'Chargement du modèle…');
    try {
      const { Moteur } = await import('./modele-local/moteur');
      const m = fichier
        ? await Moteur.depuisFichier(fichier, suivreEtape, ctrl.signal)
        : await Moteur.depuisUrl(MODELE_LOCAL.url, suivreEtape, ctrl.signal);
      if (ctrl.signal.aborted) {
        await m.decharger();
        throw new DOMException('Annulé', 'AbortError');
      }
      moteur.current = m;
      setInfos(m.infos);
      setEtat('pret');
      setVoirEnregistrees(false);
      annoncer(`Modèle chargé en ${secondes(m.infos.duree)}. Vous pouvez l'utiliser.`);
    } catch (e) {
      if (ctrl.signal.aborted) {
        setEtat('repos');
        annoncer('Chargement annulé.');
        return;
      }
      setEtat('degrade');
      setRaison(`le chargement a échoué : ${messageErreur(e)}`);
      annoncer('Le modèle n\'a pas pu être chargé. Les réponses enregistrées sont affichées.');
    } finally {
      setEtape(null);
    }
  }

  async function decharger() {
    abandon.current?.abort();
    await moteur.current?.decharger().catch(() => {});
    moteur.current = null;
    setInfos(null);
    setEtat('repos');
    annoncer('Modèle déchargé de la mémoire. Il reste dans le cache du navigateur.');
  }

  /** Lance une opération du modèle ; une seule à la fois, interrompue par « Arrêter ». */
  async function operation<T>(f: (m: Moteur, signal: AbortSignal) => Promise<T>): Promise<T | null> {
    if (!moteur.current || occupe) return null;
    const ctrl = new AbortController();
    abandon.current = ctrl;
    setOccupe(true);
    try {
      return await f(moteur.current, ctrl.signal);
    } catch (e) {
      annoncer(`Erreur du modèle : ${messageErreur(e)}`);
      return null;
    } finally {
      setOccupe(false);
    }
  }

  const arreter = () => abandon.current?.abort();

  // ------------------------------------------------------------------ onglets
  const enregistre = etat !== 'pret' && (etat === 'degrade' || voirEnregistrees);
  const tabId = (f: FonctionModele) => `${uid}-onglet-${f}`;
  const panneauId = (f: FonctionModele) => `${uid}-panneau-${f}`;
  const clavierOnglets = (e: KeyboardEvent<HTMLButtonElement>) => {
    const i = fonctions.indexOf(onglet);
    const cible =
      e.key === 'ArrowRight' ? fonctions[(i + 1) % fonctions.length]
      : e.key === 'ArrowLeft' ? fonctions[(i - 1 + fonctions.length) % fonctions.length]
      : e.key === 'Home' ? fonctions[0]
      : e.key === 'End' ? fonctions[fonctions.length - 1]
      : null;
    if (!cible) return;
    e.preventDefault();
    setOnglet(cible);
    document.getElementById(tabId(cible))?.focus();
  };

  const pct = etape && etape.etape !== 'chargement'
    ? Math.floor(((etape.etape === 'telechargement' ? etape.recus : etape.lus) / Math.max(1, etape.total)) * 100)
    : null;

  return (
    <section className="modele-local not-content" id={id} aria-labelledby={`${uid}-titre`} data-etat={etat}>
      <div className="modele-local-entete">
        <span aria-hidden="true">🔬</span>
        <h3 id={`${uid}-titre`}>{titre}</h3>
      </div>
      <p className="modele-local-bandeau">
        <strong>Instrument d'observation, pas un assistant.</strong> {MODELE_LOCAL.nom} ({MODELE_LOCAL.parametres} de
        paramètres) tourne dans ce navigateur : rien de ce que vous écrivez n'est envoyé ni conservé. Ses réponses sont
        souvent fausses : c'est justement ce qu'on observe.
      </p>
      {children && <div className="modele-local-consigne">{children}</div>}

      {etat === 'repos' && (
        <div className="modele-local-charger">
          <button type="button" className="modele-local-principal" onClick={() => charger()} aria-describedby={`${uid}-explication`}>
            {env?.enCache ? 'Charger le modèle (déjà dans le cache)' : `Charger le modèle (≈ ${Math.round(MODELE_LOCAL.taille / 1e7) * 10} Mo)`}
          </button>
          <p id={`${uid}-explication`} className="modele-local-aide">
            Fichier de {tailleLisible(MODELE_LOCAL.taille)}, téléchargé depuis le serveur du livre et exécuté dans votre
            navigateur : rien ne part ailleurs. Il est gardé dans le cache du navigateur, ce qui évite un second
            téléchargement. Il faut environ 1,2 Go de mémoire libre.
          </p>
          {env && (env.mobile || env.economie || (env.memoire !== undefined && env.memoire < 4)) && (
            <p className="modele-local-alerte">
              {env.mobile && <>Sur téléphone ou tablette : {tailleLisible(MODELE_LOCAL.taille)} de données mobiles, et
                l'onglet peut se fermer faute de mémoire. Préférez le Wi-Fi et un ordinateur, ou les réponses enregistrées. </>}
              {env.economie && <>Votre navigateur demande d'économiser les données. </>}
              {env.memoire !== undefined && env.memoire < 4 && <>Votre appareil annonce {env.memoire} Go de mémoire : fermez
                les autres onglets avant de charger. </>}
            </p>
          )}
          <div className="modele-local-fichier">
            <label htmlFor={`${uid}-fichier`}>Ou choisir un fichier .gguf</label>
            <input
              id={`${uid}-fichier`}
              type="file"
              accept=".gguf"
              aria-describedby={`${uid}-fichier-aide`}
              onChange={(e) => {
                const f = e.currentTarget.files?.[0];
                if (f) charger(f);
                e.currentTarget.value = '';
              }}
            />
            <p id={`${uid}-fichier-aide`} className="modele-local-aide">
              En salle de TP, si le fichier <code>{MODELE_LOCAL.fichier}</code> est déposé sur un lecteur réseau ou une clé :
              rien n'est téléchargé.
            </p>
          </div>
          <button type="button" className="modele-local-secondaire" aria-expanded={voirEnregistrees} onClick={() => setVoirEnregistrees((v) => !v)}>
            {voirEnregistrees ? 'Masquer les réponses enregistrées' : 'Voir les réponses enregistrées, sans charger le modèle'}
          </button>
        </div>
      )}

      {etat === 'chargement' && (
        <div className="modele-local-charger">
          <label htmlFor={`${uid}-progression`}>
            {etape?.etape === 'verification' ? 'Vérification de l\'empreinte SHA-256'
              : etape?.etape === 'chargement' ? 'Mise en mémoire du modèle'
              : 'Téléchargement du modèle'}
            {pct !== null && <> : {pct} %{etape?.etape === 'telechargement' && <> ({nombre(etape.recus / 1e6, 0)} sur {nombre(etape.total / 1e6, 0)} Mo)</>}</>}
            {etape === null && ' : préparation…'}
          </label>
          <progress id={`${uid}-progression`} max={100} value={pct ?? undefined} />
          <button type="button" className="modele-local-secondaire" onClick={arreter} disabled={etape?.etape === 'chargement'}>
            Annuler
          </button>
        </div>
      )}

      {etat === 'degrade' && (
        <div className="modele-local-alerte" role="alert">
          <p>
            <strong>Le modèle ne peut pas tourner ici</strong> : {raison}. L'activité reste faisable avec les réponses
            enregistrées ci-dessous, produites par ce même modèle.
          </p>
          {env?.wasm && (
            <p className="modele-local-actions">
              <button type="button" className="modele-local-secondaire" onClick={() => { setEtat('repos'); setVoirEnregistrees(true); }}>
                Réessayer ou choisir un fichier
              </button>
            </p>
          )}
        </div>
      )}

      {etat === 'pret' && infos && (
        <div className="modele-local-infos">
          <p>
            <strong>{infos.autreModele ? infos.nomFichier : MODELE_LOCAL.nom}</strong> chargé en {secondes(infos.duree)} depuis{' '}
            {infos.source === 'cache' ? 'le cache du navigateur' : infos.source === 'serveur' ? 'le serveur du livre' : 'votre fichier'}{' '}
            ({infos.verification}). {infos.fils === 1
              ? "1 fil d'exécution : la page n'est pas isolée (mode normal du site), d'où une génération plus lente qu'avec plusieurs cœurs."
              : `${infos.fils} fils d'exécution.`}
            {infos.autreModele && ' Ce n\'est pas le modèle prévu par le livre : les réponses enregistrées ne lui correspondent pas.'}
          </p>
          <button type="button" className="modele-local-secondaire" onClick={decharger} disabled={occupe}>
            Décharger le modèle
          </button>
        </div>
      )}

      {(etat === 'pret' || enregistre) && (
        <div className="modele-local-onglets">
          {fonctions.length > 1 && (
            <div role="tablist" aria-label="Expériences" className="modele-local-liste-onglets">
              {fonctions.map((f) => (
                <button
                  key={f}
                  type="button"
                  role="tab"
                  id={tabId(f)}
                  aria-selected={onglet === f}
                  aria-controls={panneauId(f)}
                  tabIndex={onglet === f ? 0 : -1}
                  onClick={() => setOnglet(f)}
                  onKeyDown={clavierOnglets}
                >
                  {LIBELLES[f]}
                </button>
              ))}
            </div>
          )}
          {fonctions.map((f) => (
            <div
              key={f}
              role={fonctions.length > 1 ? 'tabpanel' : undefined}
              id={panneauId(f)}
              aria-labelledby={fonctions.length > 1 ? tabId(f) : undefined}
              hidden={onglet !== f}
              className="modele-local-panneau"
            >
              {enregistre
                ? <PanneauEnregistre fonction={f} prompts={prompts[f] ?? []} uid={`${uid}-${f}`} />
                : f === 'generer' ? <PanneauGenerer uid={`${uid}-g`} suggestions={prompts.generer ?? []} occupe={occupe} operation={operation} arreter={arreter} annoncer={annoncer} />
                : f === 'tokens' ? <PanneauTokens uid={`${uid}-t`} suggestions={prompts.tokens ?? []} occupe={occupe} operation={operation} annoncer={annoncer} />
                : f === 'suivant' ? <PanneauSuivant uid={`${uid}-s`} suggestions={prompts.suivant ?? []} k={k} occupe={occupe} operation={operation} annoncer={annoncer} />
                : <PanneauComparer uid={`${uid}-c`} suggestions={prompts.comparer ?? []} tirages={tirages} temperatureHaute={temperatureHaute} occupe={occupe} operation={operation} arreter={arreter} annoncer={annoncer} />}
            </div>
          ))}
        </div>
      )}

      <p role="status" className="sr-only">{annonce}</p>
      <p className="modele-local-credits">
        Modèle : {MODELE_LOCAL.nom}, © IBM, licence {MODELE_LOCAL.licence} (
        <a href={withBase(MODELE_LOCAL.urlLicence)}>texte et provenance</a>, <a href={MODELE_LOCAL.fiche}>fiche du modèle</a>).
        Moteur : <a href="https://github.com/ngxson/wllama">wllama</a> (llama.cpp en WebAssembly), licence MIT.
      </p>
    </section>
  );
}

// ==================================================================== panneaux

type Operation = <T>(f: (m: Moteur, signal: AbortSignal) => Promise<T>) => Promise<T | null>;

interface PanneauProps {
  uid: string;
  suggestions: string[];
  occupe: boolean;
  operation: Operation;
  annoncer: (t: string) => void;
}

function Suggestions({ suggestions, choisir, occupe }: { suggestions: string[]; choisir: (s: string) => void; occupe: boolean }) {
  if (suggestions.length === 0) return null;
  return (
    <div className="modele-local-suggestions">
      <span>Prompts suggérés :</span>
      <ul>
        {suggestions.map((s) => (
          <li key={s}>
            <button type="button" onClick={() => choisir(s)} disabled={occupe}>{s}</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ChampTexte({ uid, label, valeur, changer, lignes = 3 }: { uid: string; label: string; valeur: string; changer: (v: string) => void; lignes?: number }) {
  return (
    <div className="modele-local-champ">
      <label htmlFor={`${uid}-texte`}>{label}</label>
      <textarea id={`${uid}-texte`} rows={lignes} value={valeur} onChange={(e) => changer(e.target.value)} spellCheck={false} />
    </div>
  );
}

function PanneauGenerer({ uid, suggestions, occupe, operation, arreter, annoncer }: PanneauProps & { arreter: () => void }) {
  const [prompt, setPrompt] = useState(suggestions[0] ?? '');
  const [temperature, setTemperature] = useState(REGLAGES_DEFAUT.temperature);
  const [maxTokens, setMaxTokens] = useState(REGLAGES_DEFAUT.maxTokens);
  const [graine, setGraine] = useState(REGLAGES_DEFAUT.graine);
  const [texte, setTexte] = useState('');
  const [resultat, setResultat] = useState<Generation | null>(null);

  async function lancer() {
    setTexte('');
    setResultat(null);
    const r = await operation((m, signal) => m.generer(prompt, { temperature, maxTokens, graine }, setTexte, signal));
    if (!r) return;
    setResultat(r);
    annoncer(r.arret === 'interrompu' ? `Génération arrêtée, ${r.tokens} tokens.` : `Réponse terminée, ${r.tokens} tokens.`);
  }

  return (
    <>
      <ChampTexte uid={uid} label="Votre prompt" valeur={prompt} changer={setPrompt} />
      <Suggestions suggestions={suggestions} choisir={setPrompt} occupe={occupe} />
      <fieldset className="modele-local-reglages" disabled={occupe}>
        <legend>Réglages</legend>
        <div>
          <label htmlFor={`${uid}-temperature`}>Température : {nombre(temperature)}</label>
          <input id={`${uid}-temperature`} type="range" min={0} max={2} step={0.1} value={temperature} onChange={(e) => setTemperature(Number(e.target.value))} />
        </div>
        <div>
          <label htmlFor={`${uid}-max`}>Tokens au plus</label>
          <input id={`${uid}-max`} type="number" min={1} max={512} value={maxTokens} onChange={(e) => setMaxTokens(Math.max(1, Math.min(512, Number(e.target.value) || 1)))} />
        </div>
        <div>
          <label htmlFor={`${uid}-graine`}>Graine</label>
          <input id={`${uid}-graine`} type="number" min={0} value={graine} onChange={(e) => setGraine(Math.max(0, Math.floor(Number(e.target.value) || 0)))} />
        </div>
      </fieldset>
      <p className="modele-local-actions">
        <button type="button" className="modele-local-principal" onClick={lancer} disabled={occupe || !prompt.trim()}>Générer</button>
        <button type="button" className="modele-local-secondaire" onClick={arreter} disabled={!occupe}>Arrêter</button>
      </p>
      <Sortie occupe={occupe} label="Réponse du modèle" texte={texte} />
      {resultat && (
        <p className="modele-local-mesures">
          {resultat.tokens} tokens{resultat.tokParSeconde ? `, ${nombre(resultat.tokParSeconde)} tokens par seconde` : ''}
          {resultat.arret === 'longueur' && ' (limite de tokens atteinte)'}
          {resultat.arret === 'interrompu' && ' (arrêtée)'}
          {` · température ${nombre(temperature)}, graine ${graine}`}
        </p>
      )}
    </>
  );
}

function Sortie({ occupe, label, texte }: { occupe: boolean; label: string; texte: string }) {
  // Pas d'aria-live ici : la réponse arrive token par token. Elle est annoncée une fois finie
  // (zone role="status" du composant).
  return (
    <div className="modele-local-sortie" role="region" aria-label={label} aria-busy={occupe} tabIndex={0}>
      {texte || <span className="modele-local-vide">{occupe ? 'Le modèle lit le prompt…' : 'La réponse s\'affichera ici.'}</span>}
    </div>
  );
}

function ListeTokens({ tokens, ids }: { tokens: TokenAffiche[]; ids: boolean }) {
  return (
    <ol className="modele-local-tokens">
      {tokens.map((t, i) => (
        <li key={i} data-piece={t.piece}>
          <span className="modele-local-piece">{visible(t.piece)}</span>
          {ids && <span className="modele-local-id">{t.id}</span>}
        </li>
      ))}
    </ol>
  );
}

function PanneauTokens({ uid, suggestions, occupe, operation, annoncer }: PanneauProps) {
  const [texte, setTexte] = useState(suggestions[0] ?? '');
  const [tokens, setTokens] = useState<TokenAffiche[] | null>(null);
  const [ids, setIds] = useState(false);
  async function lancer() {
    const r = await operation((m) => m.tokeniser(texte));
    if (!r) return;
    setTokens(r);
    annoncer(`${r.length} tokens pour ${[...texte].length} caractères.`);
  }
  return (
    <>
      <ChampTexte uid={uid} label="Texte à découper" valeur={texte} changer={setTexte} lignes={2} />
      <Suggestions suggestions={suggestions} choisir={setTexte} occupe={occupe} />
      <p className="modele-local-actions">
        <button type="button" className="modele-local-principal" onClick={lancer} disabled={occupe || !texte}>Découper en tokens</button>
        <label className="modele-local-case">
          <input type="checkbox" checked={ids} onChange={(e) => setIds(e.target.checked)} /> Numéros des tokens
        </label>
      </p>
      {tokens && (
        <>
          <p className="modele-local-mesures"><strong>{tokens.length} tokens</strong> pour {[...texte].length} caractères (· = espace, ↵ = retour à la ligne).</p>
          <ListeTokens tokens={tokens} ids={ids} />
        </>
      )}
    </>
  );
}

function TableCandidats({ candidats, ajouter, occupe }: { candidats: Candidat[]; ajouter?: (t: string) => void; occupe?: boolean }) {
  return (
    <table className="modele-local-candidats">
      <caption className="sr-only">Tokens les plus probables pour continuer le texte</caption>
      <thead>
        <tr><th scope="col">Token</th><th scope="col">Probabilité</th>{ajouter && <th scope="col"><span className="sr-only">Action</span></th>}</tr>
      </thead>
      <tbody>
        {candidats.map((c, i) => (
          <tr key={i} data-token={c.token} data-p={c.p}>
            <td><code>{visible(c.token)}</code></td>
            <td>
              <span className="modele-local-barre" style={{ width: `${Math.max(1, c.p * 100)}%` }} aria-hidden="true" />
              {pourcent(c.p)}
            </td>
            {ajouter && (
              <td><button type="button" onClick={() => ajouter(c.token)} disabled={occupe}>Ajouter<span className="sr-only"> « {c.token} »</span></button></td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function PanneauSuivant({ uid, suggestions, k, occupe, operation, annoncer }: PanneauProps & { k: number }) {
  const [texte, setTexte] = useState(suggestions[0] ?? '');
  const [liste, setListe] = useState<Candidat[] | null>(null);
  async function lancer(t = texte) {
    const r = await operation((m, signal) => m.suivant(t, k, signal));
    if (!r) return;
    setListe(r);
    annoncer(r.length ? `${r.length} candidats. Le plus probable : « ${r[0].token} », ${pourcent(r[0].p)}.` : 'Aucun candidat renvoyé.');
  }
  return (
    <>
      <ChampTexte uid={uid} label="Début de texte à continuer" valeur={texte} changer={setTexte} lignes={2} />
      <Suggestions suggestions={suggestions} choisir={setTexte} occupe={occupe} />
      <p className="modele-local-actions">
        <button type="button" className="modele-local-principal" onClick={() => lancer()} disabled={occupe || !texte}>
          Calculer les {k} tokens les plus probables
        </button>
      </p>
      {liste && (
        <>
          <p className="modele-local-aide">« Ajouter » colle le token au texte et recalcule : vous choisissez à la place du tirage.</p>
          <TableCandidats candidats={liste} occupe={occupe} ajouter={(t) => { const suite = texte + t; setTexte(suite); lancer(suite); }} />
        </>
      )}
    </>
  );
}

function PanneauComparer({ uid, suggestions, tirages, temperatureHaute, occupe, operation, arreter, annoncer }: PanneauProps & { tirages: number; temperatureHaute: number; arreter: () => void }) {
  const [prompt, setPrompt] = useState(suggestions[0] ?? '');
  const [basse, setBasse] = useState<string[]>([]);
  const [haute, setHaute] = useState<string[]>([]);
  async function lancer() {
    setBasse([]);
    setHaute([]);
    await operation(async (m, signal) => {
      for (const [temperature, ajouter] of [[0, setBasse], [temperatureHaute, setHaute]] as const) {
        for (let i = 0; i < tirages && !signal.aborted; i++) {
          const r = await m.generer(prompt, { temperature, maxTokens: COMPARER_MAX_TOKENS, graine: REGLAGES_DEFAUT.graine + i }, () => {}, signal);
          ajouter((l) => [...l, r.texte]);
        }
      }
    });
    annoncer(`Comparaison terminée : ${tirages} tirages à chaque température.`);
  }
  return (
    <>
      <ChampTexte uid={uid} label="Même prompt pour tous les tirages" valeur={prompt} changer={setPrompt} />
      <Suggestions suggestions={suggestions} choisir={setPrompt} occupe={occupe} />
      <p className="modele-local-actions">
        <button type="button" className="modele-local-principal" onClick={lancer} disabled={occupe || !prompt.trim()}>
          Lancer {tirages} tirages à T = 0, puis {tirages} à T = {nombre(temperatureHaute)}
        </button>
        <button type="button" className="modele-local-secondaire" onClick={arreter} disabled={!occupe}>Arrêter</button>
      </p>
      <Comparaison basse={{ temperature: 0, textes: basse }} haute={{ temperature: temperatureHaute, textes: haute }} tirages={tirages} occupe={occupe} />
    </>
  );
}

function Comparaison({ basse, haute, tirages, occupe = false }: { basse: { temperature: number; textes: string[] }; haute: { temperature: number; textes: string[] }; tirages: number; occupe?: boolean }) {
  return (
    <div className="modele-local-comparaison" aria-busy={occupe}>
      {[basse, haute].map(({ temperature, textes }) => {
        const differents = new Set(textes).size;
        return (
          <div key={temperature}>
            <h4>Température {nombre(temperature)}</h4>
            {textes.length > 0 && (
              <p className="modele-local-mesures">
                {textes.length} tirage{textes.length > 1 ? 's' : ''} sur {tirages} : {differents === 1 ? 'tous identiques' : `${differents} réponses différentes`}
              </p>
            )}
            <ol>
              {textes.map((t, i) => <li key={i}>{t}</li>)}
            </ol>
          </div>
        );
      })}
    </div>
  );
}

// ------------------------------------------------------------- mode enregistré

function PanneauEnregistre({ fonction, prompts, uid }: { fonction: FonctionModele; prompts: string[]; uid: string }) {
  const [choix, setChoix] = useState(prompts[0] ?? '');
  const R = REPONSES_ENREGISTREES;
  if (prompts.length === 0) return <p>Pas de prompt prévu pour cet onglet.</p>;
  const entree =
    fonction === 'generer' ? R?.generer[choix]
    : fonction === 'tokens' ? R?.tokens[choix]
    : fonction === 'suivant' ? R?.suivant[choix]
    : R?.comparer[choix];
  return (
    <>
      <div className="modele-local-champ">
        <label htmlFor={`${uid}-choix`}>{fonction === 'tokens' ? 'Texte' : fonction === 'suivant' ? 'Début de texte' : 'Prompt'}</label>
        <select id={`${uid}-choix`} value={choix} onChange={(e) => setChoix(e.target.value)}>
          {prompts.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>
      {!R || !entree ? (
        <p className="modele-local-aide">Réponse pas encore enregistrée pour ce prompt.</p>
      ) : (
        <>
          <p className="modele-local-date">
            Réponse enregistrée le {dateFr(R.date)} avec {R.modele.nom} ({R.conditions})
            {fonction === 'generer' && 'temperature' in entree && <>, température {nombre(entree.temperature)}, graine {entree.graine}</>}.
          </p>
          {fonction === 'generer' && 'texte' in entree && (
            <>
              <Sortie occupe={false} label="Réponse enregistrée du modèle" texte={entree.texte} />
              <p className="modele-local-mesures">
                {entree.tokens} tokens{entree.tokParSeconde ? `, ${nombre(entree.tokParSeconde)} tokens par seconde sur la machine d'enregistrement` : ''}
                {entree.arret === 'longueur' && ' (limite de tokens atteinte)'}
              </p>
            </>
          )}
          {fonction === 'tokens' && Array.isArray(entree) && 'piece' in (entree[0] ?? {}) && (
            <>
              <p className="modele-local-mesures"><strong>{entree.length} tokens</strong> pour {[...choix].length} caractères (· = espace).</p>
              <ListeTokens tokens={entree as TokenAffiche[]} ids={false} />
            </>
          )}
          {fonction === 'suivant' && Array.isArray(entree) && <TableCandidats candidats={entree as Candidat[]} />}
          {fonction === 'comparer' && 'basse' in entree && (
            <Comparaison basse={entree.basse} haute={entree.haute} tirages={entree.basse.textes.length} />
          )}
        </>
      )}
    </>
  );
}
