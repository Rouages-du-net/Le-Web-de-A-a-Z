// Moteur du composant <ModeleLocal> : wllama (llama.cpp compilé en WebAssembly) et le modèle GGUF.
//
// CE MODULE N'EST CHARGÉ QU'AU CLIC (import() dynamique dans ModeleLocal.tsx) : ni wllama ni ses
// fichiers .wasm ne pèsent sur les autres pages, et rien n'est demandé au réseau au chargement d'une
// page. Les deux .wasm (build principal, et build « compat » pour Safari et les navigateurs sans
// relaxed SIMD) sont importés avec `?url` : Vite les copie dans _astro/ avec une empreinte, ils
// sont donc servis par NOTRE origine, sous le sous-chemin de l'édition. Par défaut, wllama irait
// chercher le build « compat » sur cdn.jsdelivr.net : setCompat() l'en empêche.
import { Wllama, WllamaAbortError, type Model } from '@wllama/wllama';
import wasmPrincipal from '@wllama/wllama/esm/wasm/wllama.wasm?url';
import wasmCompat from '@wllama/wllama-compat/wasm/wllama.wasm?url';
import { MODELE_LOCAL } from '@/data/modele-local';
import { sha256Blob } from './sha256';
import type { Candidat, Generation, ReglagesGeneration, TokenAffiche } from './types';

export type SourceModele = 'cache' | 'serveur' | 'fichier';

export interface InfosChargement {
  source: SourceModele;
  /** Durée du chargement, téléchargement et vérification compris (ms) */
  duree: number;
  /** Fils d'exécution utilisés par llama.cpp (1 si la page n'est pas « cross-origin isolated ») */
  fils: number;
  /** Ce qui a été vérifié sur le fichier */
  verification: string;
  /** Fichier choisi qui n'est pas le modèle épinglé (autre modèle ou autre quantification) */
  autreModele: boolean;
  nomFichier: string;
}

export type Etape =
  | { etape: 'telechargement'; recus: number; total: number }
  | { etape: 'verification'; lus: number; total: number }
  | { etape: 'chargement' };

const MAGIE_GGUF = [0x47, 0x47, 0x55, 0x46]; // « GGUF »

/** Les 4 premiers octets d'un fichier GGUF valent « GGUF ». */
export async function enteteGguf(blob: Blob): Promise<boolean> {
  const debut = new Uint8Array(await blob.slice(0, 4).arrayBuffer());
  return MAGIE_GGUF.every((o, i) => debut[i] === o);
}

/** Adresse absolue du modèle : à la racine du domaine, hors sous-chemin d'édition. */
export const urlAbsolue = (url: string) => new URL(url, location.origin).href;

function nouveauWllama() {
  const w = new Wllama(
    { default: wasmPrincipal },
    // Journal natif de llama.cpp coupé ; les avertissements de wllama restent dans la console.
    { suppressNativeLog: true, logger: { ...console, debug: () => {}, log: () => {} } },
  );
  w.setCompat({ wasm: wasmCompat });
  return w;
}

/** Empreinte calculée dans un worker (l'interface reste fluide), ou ici à défaut de worker. */
async function sha256(blob: Blob, progres: (lus: number, total: number) => void, signal?: AbortSignal) {
  if (typeof Worker === 'undefined') return sha256Blob(blob, progres, signal);
  const worker = new Worker(new URL('./verifier.worker.ts', import.meta.url), { type: 'module' });
  try {
    return await new Promise<string>((resolve, reject) => {
      signal?.addEventListener('abort', () => reject(new DOMException('Vérification interrompue', 'AbortError')));
      worker.onmessage = (e: MessageEvent) => {
        if (e.data.type === 'progression') progres(e.data.lus, e.data.total);
        else if (e.data.type === 'fin') resolve(e.data.sha256);
        else reject(new Error(e.data.message));
      };
      worker.onerror = (e) => reject(new Error(e.message));
      worker.postMessage({ blob });
    });
  } finally {
    worker.terminate();
  }
}

export class Moteur {
  private constructor(
    private w: Wllama,
    readonly infos: InfosChargement,
  ) {}

  /**
   * Charge le modèle de `url` : (a) depuis le cache du navigateur (OPFS, géré par wllama) s'il y est,
   * sinon (b) depuis notre serveur, avec vérification du sha256 juste après le téléchargement.
   */
  static async depuisUrl(url: string, surEtape: (e: Etape) => void, signal: AbortSignal): Promise<Moteur> {
    const debut = performance.now();
    const w = nouveauWllama();
    const adresse = urlAbsolue(url);
    const epingle = url === MODELE_LOCAL.url;
    try {
      const modeles = await w.modelManager.getModels();
      let modele: Model | undefined = modeles.find((m) => m.url === adresse);
      // Fichier en cache d'une autre taille que le modèle épinglé (ancienne version sous le même
      // nom) : on le remplace.
      if (modele && epingle && modele.size !== MODELE_LOCAL.taille) {
        await modele.remove();
        modele = undefined;
      }
      let source: SourceModele = 'cache';
      let verification = epingle ? 'taille contrôlée ; SHA-256 vérifié au premier téléchargement' : 'déjà dans le cache';
      if (!modele) {
        source = 'serveur';
        modele = await w.modelManager.downloadModel(adresse, {
          signal,
          progressCallback: ({ loaded, total }) => surEtape({ etape: 'telechargement', recus: loaded, total }),
        });
        const [blob] = await modele.open();
        if (!(await enteteGguf(blob))) {
          await modele.remove();
          throw new Error("le fichier reçu n'est pas un fichier GGUF (page d'erreur du serveur ?)");
        }
        if (epingle) {
          const somme = await sha256(blob, (lus, total) => surEtape({ etape: 'verification', lus, total }), signal);
          if (somme !== MODELE_LOCAL.sha256) {
            await modele.remove();
            throw new Error(`empreinte SHA-256 inattendue (${somme.slice(0, 12)}…) : fichier supprimé du cache`);
          }
          verification = 'SHA-256 vérifié après le téléchargement';
        } else {
          verification = 'en-tête GGUF vérifié';
        }
      }
      surEtape({ etape: 'chargement' });
      await w.loadModel(modele, { n_ctx: MODELE_LOCAL.contexte });
      return new Moteur(w, {
        source,
        duree: performance.now() - debut,
        fils: w.getNumThreads(),
        verification,
        autreModele: !epingle,
        nomFichier: url.split('/').pop() ?? url,
      });
    } catch (e) {
      await w.exit().catch(() => {});
      throw e;
    }
  }

  /**
   * (c) Charge un fichier choisi par l'utilisateur (lecteur réseau de la salle, clé USB). Rien n'est
   * téléchargé ni mis en cache. Contrôles : en-tête GGUF toujours ; si la taille est celle du modèle
   * épinglé, SHA-256 (lecture par tranches dans un worker, environ 3 s pour 237 Mo).
   */
  static async depuisFichier(fichier: File, surEtape: (e: Etape) => void, signal: AbortSignal): Promise<Moteur> {
    const debut = performance.now();
    if (!(await enteteGguf(fichier))) throw new Error(`« ${fichier.name} » n'est pas un fichier GGUF`);
    const epingle = fichier.size === MODELE_LOCAL.taille;
    let verification = 'en-tête GGUF vérifié (autre fichier que le modèle épinglé)';
    if (epingle) {
      const somme = await sha256(fichier, (lus, total) => surEtape({ etape: 'verification', lus, total }), signal);
      if (somme !== MODELE_LOCAL.sha256) {
        throw new Error(`« ${fichier.name} » a la taille du modèle épinglé, mais pas son empreinte SHA-256 : fichier abîmé ?`);
      }
      verification = 'SHA-256 vérifié';
    }
    const w = nouveauWllama();
    try {
      surEtape({ etape: 'chargement' });
      await w.loadModel([fichier], { n_ctx: MODELE_LOCAL.contexte });
      return new Moteur(w, {
        source: 'fichier',
        duree: performance.now() - debut,
        fils: w.getNumThreads(),
        verification,
        autreModele: !epingle,
        nomFichier: fichier.name,
      });
    } catch (e) {
      await w.exit().catch(() => {});
      throw e;
    }
  }

  /** Réponse en conversation (gabarit de chat du modèle), diffusée au fil de l'eau. */
  async generer(
    prompt: string,
    r: ReglagesGeneration,
    surTexte: (texte: string) => void,
    signal: AbortSignal,
  ): Promise<Generation> {
    let texte = '';
    let tokens = 0;
    let tokParSeconde: number | null = null;
    let arret: Generation['arret'] = 'fin';
    try {
      const flux = await this.w.createChatCompletion({
        messages: [{ role: 'user', content: prompt }],
        stream: true,
        temperature: r.temperature,
        max_tokens: r.maxTokens,
        seed: r.graine,
        abortSignal: signal,
        chat_template_kwargs: MODELE_LOCAL.argumentsGabarit,
      });
      for await (const morceau of flux) {
        const choix = morceau.choices?.[0];
        const delta = choix?.delta?.content;
        if (delta) {
          texte += delta;
          surTexte(texte);
        }
        if (choix?.finish_reason === 'length') arret = 'longueur';
        if (morceau.usage) tokens = morceau.usage.completion_tokens;
        if (morceau.timings) {
          tokens = morceau.timings.predicted_n || tokens;
          tokParSeconde = morceau.timings.predicted_per_second || tokParSeconde;
        }
      }
    } catch (e) {
      if (!(e instanceof WllamaAbortError) && !signal.aborted) throw e;
      arret = 'interrompu';
    }
    if (!tokens && texte) tokens = (await this.w.tokenize(texte)).length;
    return { texte, tokens, tokParSeconde, arret };
  }

  /** Découpage d'un texte en tokens, sans token spécial. */
  async tokeniser(texte: string): Promise<TokenAffiche[]> {
    const pieces = await this.w.tokenize(texte, { withPieces: true, addSpecial: false, parseSpecial: false });
    return pieces.map(({ id, piece }) => ({
      id,
      piece: typeof piece === 'string' ? piece : piece.map((o) => `<0x${o.toString(16).toUpperCase().padStart(2, '0')}>`).join(''),
    }));
  }

  /**
   * Les `k` tokens les plus probables pour continuer `texte` (complétion brute, sans gabarit de
   * chat : le modèle continue le texte tel quel). Probabilités du modèle, avant tirage.
   */
  async suivant(texte: string, k: number, signal?: AbortSignal): Promise<Candidat[]> {
    const r = await this.w.createCompletion({
      prompt: texte,
      max_tokens: 1,
      temperature: 0,
      logprobs: k,
      n_probs: k,
      abortSignal: signal,
    });
    // wllama 4.1 renvoie ici le format des conversations ({ content: [{ top_logprobs: [...] }] }),
    // et non celui que déclarent ses types ({ top_logprobs: [{ token: logprob }] }) : on lit les deux.
    const lp = r.choices[0]?.logprobs as unknown as
      | { content?: { top_logprobs: { token: string; logprob: number }[] }[]; top_logprobs?: Record<string, number>[] }
      | null;
    const liste = lp?.content?.[0]?.top_logprobs
      ?? Object.entries(lp?.top_logprobs?.[0] ?? {}).map(([token, logprob]) => ({ token, logprob }));
    return liste
      .map(({ token, logprob }) => ({ token, p: Math.exp(logprob) }))
      .sort((a, b) => b.p - a.p)
      .slice(0, k);
  }

  /** Libère la mémoire (le modèle reste dans le cache du navigateur). */
  async decharger() {
    await this.w.exit();
  }
}
