// Veille annuelle : quelles compétences liées à l'IA les offres France Travail demandent-elles aux
// développeurs web et intégrateurs ? Produit un JSON d'agrégats, sans donnée personnelle.
//
//   FT_CLIENT_ID=… FT_CLIENT_SECRET=… npm run veille:offres
//   npm run veille:offres -- --out docs/veille/2027-09-offres-ia.json --raw /tmp/brut.json
//
// Options :
//   --out fichier        JSON d'agrégats (défaut : docs/veille/AAAA-MM-offres-ia.json, date du jour)
//   --raw fichier        données brutes réduites (id, intitulé, ROME, date, contrat, département,
//                        mots-clés détectés), à garder HORS du dépôt
//   --max N              plafond d'offres détaillées par requête (défaut : limite de l'API, 3150)
//   --publiee-depuis J   ne garder que les offres publiées depuis J jours (1, 3, 7, 14 ou 31)
//   --sans-rome          ne pas interroger le référentiel ROME
//   --fixture fichier    analyser un tableau d'offres au format de l'API (test hors ligne)
//
// Accès (voir docs/veille/README.md) :
// - jeton OAuth2 client_credentials sur entreprise.francetravail.fr, realm /partenaire ; le client
//   s'authentifie en HTTP Basic (client_secret_basic). FT_AUTH=body envoie plutôt client_id et
//   client_secret dans le corps, comme dans la documentation de francetravail.io ;
// - API « Offres d'emploi v2 » (scope api_offresdemploiv2 o2dsoffre) : la collecte ;
// - API « ROME 4.0 — Métiers » (scope api_rome-metiersv1 nomenclatureRome) : vérification des codes
//   ROME et compétences « IA » du référentiel, mesure de repli si les offres sont inaccessibles.
// Chaque application francetravail.io n'a accès qu'aux API auxquelles elle est abonnée : un scope
// refusé (invalid_scope) est consigné dans le JSON au lieu d'arrêter l'analyse.
//
// Données personnelles : rien n'est envoyé à l'API au-delà des critères de recherche. Le nom de
// l'entreprise sert seulement à masquer les extraits, puis il est jeté ; contacts, téléphones,
// courriels et URL ne sont jamais conservés.
//
// Node ≥ 22.21 : derrière un proxy HTTPS, lancer avec --use-env-proxy (fait par npm run).
// Hors CI : le script dépend d'identifiants et du réseau.

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const VERSION_METHODE = '1.0';

// ---------------------------------------------------------------------------------------------
// Paramètres
// ---------------------------------------------------------------------------------------------

const args = process.argv.slice(2);
const opt = (nom) => {
  const i = args.indexOf(nom);
  return i >= 0 ? args[i + 1] : undefined;
};
const aujourdhui = new Date().toISOString().slice(0, 10);
const sortie = path.resolve(opt('--out') ?? path.join(racine, `docs/veille/${aujourdhui.slice(0, 7)}-offres-ia.json`));
const sortieBrute = opt('--raw') ? path.resolve(opt('--raw')) : null;
const fixture = opt('--fixture');
const publieeDepuis = opt('--publiee-depuis');
const sansRome = args.includes('--sans-rome');

const URL_JETON = 'https://entreprise.francetravail.fr/connexion/oauth2/access_token?realm=%2Fpartenaire';
const URL_API = 'https://api.francetravail.io/partenaire';
const SCOPE_OFFRES = 'api_offresdemploiv2 o2dsoffre';
const SCOPE_ROME = 'api_rome-metiersv1 nomenclatureRome';
const PAUSE_MS = 350; // l'API Offres tolère une dizaine d'appels par seconde ; on reste bien en dessous
const TAILLE_PAGE = 150; // maximum accepté par range
const INDEX_MAX = 3000; // premier indice maximal d'un range : 3150 offres au plus par requête
const MAX_PAR_REQUETE = Number(opt('--max') ?? INDEX_MAX + TAILLE_PAGE);

// Codes ROME 4.0 (vérifiés sur le référentiel en décembre 2026). M1855 regroupe développeur web,
// intégrateur web, front-end, back-end, full-stack et webmaster développeur ; M1805 et M1861 sont
// les métiers voisins du développement informatique, filtrés ensuite sur l'intitulé.
const CODES_WEB = ['M1855', 'E1210'];
const CODES_VOISINS = ['M1805', 'M1861'];
const CODES_ROME_REFERENTIEL = ['M1855', 'E1210', 'M1805', 'M1861', 'M1837', 'M1889'];
const MOTS_CLES = ['développeur web', 'intégrateur web', 'front-end', 'full stack'];

// Intitulé qui rattache une offre au périmètre « web » quand elle vient d'un code voisin ou d'un mot-clé.
const RE_INTITULE_WEB =
  /\b(web|front|full.?stack|back.?end|integrat(eur|rice)|webmaster|javascript|typescript|php|symfony|laravel|react|vue|angular|node|wordpress|drupal|ux|ui)\b/;

// ---------------------------------------------------------------------------------------------
// Dictionnaire de détection (appliqué à l'intitulé + description + compétences listées)
// Texte normalisé : minuscules, sans accents. Les sigles « IA » et « AI » sont cherchés dans le texte
// brut, en majuscules, pour ne pas compter « ia » au milieu des mots.
// ---------------------------------------------------------------------------------------------

export const DICTIONNAIRE = {
  ia: {
    ia_generale: {
      libelle: 'IA (mention générale)',
      brut: [/(^|[^A-Za-zÀ-ÿ])I\.?A([^A-Za-zÀ-ÿ]|$)/, /(^|[^A-Za-zÀ-ÿ])AI([^A-Za-zÀ-ÿ]|$)/],
      norm: [/intelligences? artificielles?/, /artificial intelligence/],
    },
    ia_generative: {
      libelle: 'IA générative',
      norm: [/\bia generatives?\b/, /\bgenerative ai\b/, /\bgen ?ai\b/, /\bchat ?gpt\b/, /\bgpt[- ]?[345o]/, /\bgemini\b/, /\bia gen\b/],
    },
    llm: {
      libelle: 'LLM / modèles de langage',
      norm: [/\bllms?\b/, /large language models?/, /modeles? de langage/, /\bslms?\b/],
    },
    assistant_code: {
      libelle: 'Copilot / assistant de code',
      norm: [/\bcopilot\b/, /\bcursor (ai|ide)\b/, /\bwindsurf\b/, /\bcodeium\b/, /\btabnine\b/, /\bclaude code\b/, /\bcodex\b/,
        /assistants? (de code|de programmation|ia|d'ia)\b/, /(developpement|code|programmation) assiste par (l'?)?ia/, /\bvibe ?coding\b/],
    },
    agents: {
      libelle: 'Agents / chatbots',
      norm: [/\bagents? (ia|d'ia|intelligents?|autonomes?|conversationnels?)\b/, /\bai agents?\b/, /\bagenti(que|c)s?\b/,
        /\bmulti-?agents?\b/, /\blanggraph\b/, /\bcrewai\b/, /\bautogen\b/, /\bchat ?bots?\b/],
    },
    prompt: {
      libelle: 'Prompt engineering',
      norm: [/\bprompts?\b/, /\bprompting\b/, /prompt engineer/],
    },
    rag: {
      libelle: 'RAG / recherche vectorielle',
      norm: [/\brag\b/, /retrieval[- ]augmented/, /bases? (de donnees )?vectorielles?/, /vector (database|store|db)/, /\bembeddings?\b/,
        /\bpinecone\b/, /\bweaviate\b/, /\bqdrant\b/, /\bpgvector\b/, /\bchromadb\b/],
    },
    api_ia: {
      libelle: "API et outils d'IA (OpenAI, Mistral, Anthropic…)",
      norm: [/\bopen ?ai\b/, /\bmistral\b/, /\banthropic\b/, /\bclaude\b/, /hugging ?face/, /\blangchain\b/, /\bllama ?index\b/, /\bollama\b/,
        /\bvertex ai\b/, /\bbedrock\b/, /vercel ai sdk/, /\bapis? (d'|de l')?ia\b/],
    },
    mcp: {
      libelle: 'MCP (Model Context Protocol)',
      norm: [/\bmcp\b/, /model context protocol/],
    },
    ml: {
      libelle: 'Machine learning / data science',
      norm: [/machine learning/, /apprentissage automatique/, /deep learning/, /apprentissage profond/, /\btensorflow\b/, /\bpytorch\b/,
        /scikit/, /\bkeras\b/, /data scien(ce|tist)/, /\bnlp\b/, /traitement (automatique )?du langage/, /computer vision/,
        /vision par ordinateur/, /reseaux? de neurones/],
    },
  },
  voisines: {
    tests: { libelle: 'Tests', norm: [/\btests? (unitaires?|fonctionnels?|d'integration|automatises?|e2e|end.to.end|de bout en bout)\b/, /\btdd\b/, /\bjest\b/, /\bvitest\b/, /\bphpunit\b/, /\bcypress\b/, /\bplaywright\b/, /\bselenium\b/, /testing library/, /\bpest\b/] },
    revue_code: { libelle: 'Revue de code', norm: [/revues? de code/, /code reviews?/, /relectures? de code/, /pull requests?/, /merge requests?/] },
    securite: { libelle: 'Sécurité', norm: [/\bsecurite (applicative|informatique|web|des applications|du code|des donnees)\b/, /\bowasp\b/, /cyber ?securite/, /\bxss\b/, /injections? sql/, /bonnes pratiques de securite/] },
    ci_cd: { libelle: 'CI/CD', norm: [/\bci ?\/ ?cd\b/, /integration continue/, /deploiement continu/, /github actions/, /gitlab[- ]ci/, /\bjenkins\b/] },
    accessibilite: { libelle: 'Accessibilité numérique', norm: [/accessibilite (numerique|web|des sites|des interfaces|des applications)/, /\brgaa\b/, /\bwcag\b/, /\ba11y\b/, /normes? d'accessibilite/] },
    typescript: { libelle: 'TypeScript', norm: [/\btypescript\b/] },
    react: { libelle: 'React / Next.js', norm: [/\breact(\.?js)?\b/, /\bnext\.?js\b/] },
    vue: { libelle: 'Vue / Nuxt', norm: [/\bvue\.?js\b/, /\bvue ?[23]\b/, /\bnuxt/, /\bpinia\b/] },
    angular: { libelle: 'Angular', norm: [/\bangular\b/] },
    symfony: { libelle: 'Symfony', norm: [/\bsymfony\b/] },
    laravel: { libelle: 'Laravel', norm: [/\blaravel\b/] },
    node: { libelle: 'Node.js', norm: [/\bnode\.?js\b/, /\bnest\.?js\b/, /\bexpress\.?js\b/] },
    docker: { libelle: 'Docker / conteneurs', norm: [/\bdocker\b/, /\bkubernetes\b/, /\bk8s\b/, /\bconteneuris/] },
    cloud: { libelle: 'Cloud', norm: [/\baws\b/, /\bazure\b/, /\bgcp\b/, /google cloud/, /\bcloud\b/, /\bscaleway\b/] },
  },
};

// Mention « liée au poste » : la phrase qui contient le terme IA porte aussi un marqueur d'exigence
// (« maîtrise », « un plus »…) ou de mission (« vous intégrerez », « mise en place »…). Sinon, la
// mention est comptée mais peut relever de la présentation de l'entreprise (« leader de l'IA »).
// Heuristique : à contrôler sur les extraits.
const RE_POSTE = new RegExp([
  // exigences
  "\\b(maitris|connaissances?|experience|competences?|savoir|sachant|pratique|familier|a l'aise|appetence|atout|apprecie",
  "souhait|un plus|bonus|requis|exige|profil|capable|capacite",
  // missions
  "utilis|integr|developp|concev|conception|mettre en (place|oeuvre)|mise en (place|oeuvre)|particip|contribu|realis",
  "implement|deploi|travaill|vous (serez|aurez|allez|avez|savez|etes|utilisez|maitrisez|connaissez)|missions?)",
].join('|'));

const normaliser = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’`]/g, "'");

function detecter(brut) {
  const norm = normaliser(brut);
  const trouve = {};
  for (const [groupe, familles] of Object.entries(DICTIONNAIRE)) {
    for (const [cle, f] of Object.entries(familles)) {
      const ok = (f.brut ?? []).some((re) => re.test(brut)) || (f.norm ?? []).some((re) => re.test(norm));
      if (ok) trouve[cle] = groupe;
    }
  }
  return trouve;
}

// ---------------------------------------------------------------------------------------------
// Extraits anonymisés
// ---------------------------------------------------------------------------------------------

function masquer(texte, nomEntreprise) {
  let t = texte
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, '[courriel]')
    .replace(/https?:\/\/\S+|www\.\S+/g, '[lien]')
    .replace(/(\+33|0)[1-9]([ .-]?\d{2}){4}/g, '[téléphone]');
  if (nomEntreprise && nomEntreprise.trim().length > 2) {
    const echappe = nomEntreprise.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    t = t.replace(new RegExp(echappe, 'gi'), '[entreprise]');
  }
  return t;
}

function phrases(texte) {
  return texte.split(/(?<=[.!?;])\s+|\n+|\s[•·▪●-]\s/).map((s) => s.trim()).filter((s) => s.length > 15);
}

function familleDePhrase(phrase) {
  return Object.keys(detecter(phrase)).filter((k) => k in DICTIONNAIRE.ia);
}

// ---------------------------------------------------------------------------------------------
// Classement des offres
// ---------------------------------------------------------------------------------------------

function categorieContrat(o) {
  const nat = normaliser(o.natureContrat ?? '');
  const intit = normaliser(o.intitule ?? '');
  if (o.alternance === true || /apprentissage|professionnalisation/.test(nat) || /\balternan|\bapprenti/.test(intit)) return 'alternance';
  if (/\bstag(e|iaire)\b/.test(intit) || /\bstage\b/.test(nat)) return 'stage';
  switch (o.typeContrat) {
    case 'CDI': return 'CDI';
    case 'CDD': return 'CDD';
    case 'MIS': return 'intérim';
    default: return 'autre';
  }
}

function categorieExperience(o) {
  const lib = normaliser(o.experienceLibelle ?? '');
  const intit = normaliser(o.intitule ?? '');
  if (o.experienceExige === 'D' || /debutant/.test(lib)) return 'débutant accepté';
  const m = lib.match(/(\d+)\s*(an|mois)/);
  if (m) {
    const ans = m[2] === 'mois' ? Number(m[1]) / 12 : Number(m[1]);
    return ans <= 2 ? 'junior (≤ 2 ans)' : 'expérimenté (> 2 ans)';
  }
  if (/\bjunior\b/.test(intit)) return 'junior (≤ 2 ans)';
  if (/\b(senior|confirme|expert|lead)\b/.test(intit)) return 'expérimenté (> 2 ans)';
  return 'non précisé';
}

function departement(o) {
  const lib = o.lieuTravail?.libelle ?? '';
  const m = lib.match(/^(\d{2,3}|2[AB])\s*-/);
  if (m) return m[1];
  const c = o.lieuTravail?.commune;
  if (c) return c.startsWith('97') ? c.slice(0, 3) : c.slice(0, 2);
  return 'inconnu';
}

function perimetre(o, origines) {
  if (CODES_WEB.includes(o.romeCode)) return 'web';
  if (RE_INTITULE_WEB.test(normaliser(o.intitule ?? ''))) return 'web';
  return origines.some((x) => x.startsWith('rome:')) ? 'developpement_general' : 'hors_perimetre';
}

// ---------------------------------------------------------------------------------------------
// HTTP
// ---------------------------------------------------------------------------------------------

const pause = (ms) => new Promise((r) => setTimeout(r, ms));

async function jeton(scope) {
  const id = process.env.FT_CLIENT_ID ?? 'factice';
  const secret = process.env.FT_CLIENT_SECRET ?? 'factice';
  const corps = new URLSearchParams({ grant_type: 'client_credentials', scope });
  const entetes = { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' };
  if (process.env.FT_AUTH === 'body') {
    corps.set('client_id', id);
    corps.set('client_secret', secret);
  } else {
    entetes.Authorization = 'Basic ' + Buffer.from(`${encodeURIComponent(id)}:${encodeURIComponent(secret)}`).toString('base64');
  }
  const rep = await fetch(URL_JETON, { method: 'POST', headers: entetes, body: corps });
  const json = await rep.json().catch(() => ({}));
  if (!rep.ok || !json.access_token) {
    return { erreur: { http: rep.status, code: json.error ?? null, message: json.error_description ?? null, scope } };
  }
  return { valeur: json.access_token, scopes: json.scope };
}

async function appeler(url, jetonValeur, essais = 5) {
  for (let i = 0; i < essais; i++) {
    const rep = await fetch(url, { headers: { Authorization: `Bearer ${jetonValeur}`, Accept: 'application/json' } });
    if (rep.status === 429 || rep.status >= 500) {
      const attente = Number(rep.headers.get('retry-after')) * 1000 || 1500 * (i + 1);
      await pause(attente);
      continue;
    }
    return rep;
  }
  throw new Error(`Trop d'échecs sur ${url}`);
}

// Collecte paginée d'une recherche ; si le total dépasse la limite de pagination, la recherche est
// découpée par type de contrat (puis tronquée, ce qui est consigné).
async function rechercher(jetonValeur, criteres, journal, profondeur = 0) {
  const offres = [];
  let total = null;
  for (let debut = 0; debut <= INDEX_MAX && offres.length < MAX_PAR_REQUETE; debut += TAILLE_PAGE) {
    const p = new URLSearchParams({ ...criteres, range: `${debut}-${debut + TAILLE_PAGE - 1}` });
    if (publieeDepuis) p.set('publieeDepuis', publieeDepuis);
    const rep = await appeler(`${URL_API}/offresdemploi/v2/offres/search?${p}`, jetonValeur);
    await pause(PAUSE_MS);
    if (rep.status === 204) { total = 0; break; }
    if (!rep.ok) {
      journal.push({ criteres, http: rep.status, message: (await rep.text()).slice(0, 200) });
      break;
    }
    const plage = rep.headers.get('content-range'); // « offres 0-149/1234 »
    if (plage && total === null) total = Number(plage.split('/')[1]);
    const json = await rep.json();
    offres.push(...(json.resultats ?? []));
    if (total !== null && total > INDEX_MAX + TAILLE_PAGE && profondeur === 0 && !criteres.typeContrat) {
      // Découpage par type de contrat pour dépasser la limite de pagination.
      journal.push({ criteres, total, decoupe: 'typeContrat' });
      const parts = [];
      for (const tc of ['CDI', 'CDD', 'MIS', 'SAI', 'LIB', 'FRA', 'REP', 'TTI', 'DDI', 'DIN', 'CCE']) {
        parts.push(...(await rechercher(jetonValeur, { ...criteres, typeContrat: tc }, journal, 1)).offres);
      }
      return { offres: parts, total };
    }
    if (total !== null && debut + TAILLE_PAGE >= total) break;
  }
  journal.push({ criteres, total, recuperees: offres.length, tronque: total !== null && offres.length < total });
  return { offres, total };
}

// ---------------------------------------------------------------------------------------------
// Référentiel ROME 4.0 : vérification des codes et compétences « IA » des fiches métier
// ---------------------------------------------------------------------------------------------

async function analyserRome(jetonValeur) {
  const fiches = [];
  for (const code of CODES_ROME_REFERENTIEL) {
    const rep = await appeler(`${URL_API}/rome-metiers/v1/metiers/metier/${code}`, jetonValeur);
    await pause(PAUSE_MS);
    if (!rep.ok) { fiches.push({ code, http: rep.status }); continue; }
    const m = await rep.json();
    const comps = [...new Set([...(m.competencesMobiliseesPrincipales ?? []), ...(m.competencesMobilisees ?? [])].map((c) => c.libelle))];
    const ia = comps.filter((l) => Object.values(detecter(l)).includes('ia'));
    fiches.push({
      code,
      libelle: m.libelle,
      obsolete: m.obsolete ?? false,
      transitionNumerique: m.transitionNumerique ?? null,
      appellations: (m.appellations ?? []).map((a) => a.libelle),
      nbCompetences: comps.length,
      competencesIA: ia,
      // Familles du dictionnaire présentes dans les compétences de la fiche (IA et voisines).
      familles: Object.keys(detecter(comps.join('\n'))),
      competencesEmergentes: (m.competencesMobiliseesEmergentes ?? []).map((c) => c.libelle),
    });
  }
  return fiches;
}

// ---------------------------------------------------------------------------------------------
// Agrégation
// ---------------------------------------------------------------------------------------------

const pct = (n, d) => (d ? Math.round((1000 * n) / d) / 10 : null);

function agreger(enregistrements) {
  const n = enregistrements.length;
  const familles = { ...DICTIONNAIRE.ia, ...DICTIONNAIRE.voisines };
  const compte = (filtre) => enregistrements.filter(filtre).length;
  const parFamille = {};
  for (const [cle, f] of Object.entries(familles)) {
    const k = compte((e) => cle in e.detections);
    parFamille[cle] = { libelle: f.libelle, groupe: cle in DICTIONNAIRE.ia ? 'ia' : 'voisine', offres: k, pourcentage: pct(k, n) };
  }
  const ia = compte((e) => e.ia);
  const iaPoste = compte((e) => e.iaPoste);
  const iaIntitule = compte((e) => e.iaIntitule);
  const ventiler = (cle) => {
    const groupes = {};
    for (const e of enregistrements) (groupes[e[cle]] ??= []).push(e);
    return Object.fromEntries(Object.entries(groupes).sort((a, b) => b[1].length - a[1].length).map(([g, es]) => {
      const k = es.filter((e) => e.ia).length;
      const kx = es.filter((e) => e.iaPoste).length;
      return [g, { offres: es.length, avecIA: k, pourcentageIA: pct(k, es.length), avecIAPoste: kx, pourcentageIAPoste: pct(kx, es.length) }];
    }));
  };
  const mois = {};
  for (const e of enregistrements) {
    const m = (e.date ?? '').slice(0, 7) || 'inconnu';
    mois[m] ??= { offres: 0, avecIA: 0 };
    mois[m].offres++;
    if (e.ia) mois[m].avecIA++;
  }
  const departements = {};
  for (const e of enregistrements) departements[e.departement] = (departements[e.departement] ?? 0) + 1;
  // Co-occurrence : part des offres « IA » parmi celles qui citent chaque compétence voisine.
  const cooccurrence = {};
  for (const cle of Object.keys(DICTIONNAIRE.voisines)) {
    const avec = enregistrements.filter((e) => cle in e.detections);
    cooccurrence[cle] = { offres: avec.length, pourcentageIA: pct(avec.filter((e) => e.ia).length, avec.length) };
  }
  return {
    offres: n,
    avecIA: ia, pourcentageIA: pct(ia, n),
    avecIAPoste: iaPoste, pourcentageIAPoste: pct(iaPoste, n),
    avecIAIntitule: iaIntitule, pourcentageIAIntitule: pct(iaIntitule, n),
    familles: parFamille,
    parContrat: ventiler('contrat'),
    parExperience: ventiler('experience'),
    parMois: Object.fromEntries(Object.entries(mois).sort()),
    departementsTop10: Object.entries(departements).sort((a, b) => b[1] - a[1]).slice(0, 10),
    cooccurrenceIA: cooccurrence,
  };
}

// ---------------------------------------------------------------------------------------------
// Programme
// ---------------------------------------------------------------------------------------------

const resultat = {
  genere: new Date().toISOString(),
  versionMethode: VERSION_METHODE,
  source: fixture ? `fixture:${path.basename(fixture)}` : 'API France Travail',
  parametres: { codesWeb: CODES_WEB, codesVoisins: CODES_VOISINS, motsCles: MOTS_CLES, publieeDepuis: publieeDepuis ?? null, maxParRequete: MAX_PAR_REQUETE },
  acces: {},
  referentielRome: null,
  collecte: null,
  agregats: null,
  extraits: {},
  dictionnaire: Object.fromEntries(Object.entries(DICTIONNAIRE).map(([g, fs]) => [g, Object.fromEntries(Object.entries(fs).map(([k, f]) =>
    [k, { libelle: f.libelle, motifs: [...(f.brut ?? []).map((r) => `brut:${r.source}`), ...(f.norm ?? []).map((r) => r.source)] }]))])),
};

// 1. Collecte
const brutes = new Map(); // id → { offre, origines }
const journal = [];
if (fixture) {
  for (const o of JSON.parse(await readFile(fixture, 'utf8'))) brutes.set(o.id, { offre: o, origines: ['fixture'] });
  resultat.acces.offres = { statut: 'fixture' };
} else {
  const jo = await jeton(SCOPE_OFFRES);
  resultat.acces.offres = jo.erreur ? { statut: 'refusé', ...jo.erreur } : { statut: 'ok', scopes: jo.scopes };
  if (jo.valeur) {
    const requetes = [
      ...[...CODES_WEB, ...CODES_VOISINS].map((c) => ({ origine: `rome:${c}`, criteres: { codeROME: c } })),
      ...MOTS_CLES.map((m) => ({ origine: `mots:${m}`, criteres: { motsCles: m } })),
      ...CODES_WEB.map((c) => ({ origine: `rome:${c}:alternance`, criteres: { codeROME: c, natureContrat: 'E2,FS' } })),
    ];
    for (const r of requetes) {
      process.stderr.write(`Recherche ${r.origine}…\n`);
      const { offres } = await rechercher(jo.valeur, r.criteres, journal);
      for (const o of offres) {
        const deja = brutes.get(o.id);
        if (deja) deja.origines.push(r.origine);
        else brutes.set(o.id, { offre: o, origines: [r.origine] });
      }
    }
  }
  if (!sansRome) {
    const jr = await jeton(SCOPE_ROME);
    resultat.acces.rome = jr.erreur ? { statut: 'refusé', ...jr.erreur } : { statut: 'ok', scopes: jr.scopes };
    if (jr.valeur) resultat.referentielRome = await analyserRome(jr.valeur);
  }
}
resultat.collecte = { requetes: journal, offresUniques: brutes.size };

// 2. Détection, en ne gardant que les champs autorisés
const enregistrements = [];
const candidatsExtraits = {};
for (const { offre: o, origines } of brutes.values()) {
  const perim = perimetre(o, origines);
  if (perim === 'hors_perimetre') continue;
  const competences = (o.competences ?? []).map((c) => c.libelle).join('\n');
  const texte = [o.intitule ?? '', o.description ?? '', competences].join('\n');
  const detections = detecter(texte);
  const ia = Object.values(detections).includes('ia');
  const intituleIA = Object.values(detecter(o.intitule ?? '')).includes('ia');
  let iaPoste = false;
  for (const ph of phrases(texte)) {
    const fams = familleDePhrase(ph);
    if (!fams.length) continue;
    const poste = RE_POSTE.test(normaliser(ph));
    if (poste) iaPoste = true;
    for (const f of fams) {
      (candidatsExtraits[f] ??= []).push({ texte: masquer(ph, o.entreprise?.nom).slice(0, 220), poste, perimetre: perim });
    }
  }
  enregistrements.push({
    id: o.id,
    intitule: o.intitule,
    romeCode: o.romeCode ?? null,
    date: (o.dateCreation ?? '').slice(0, 10),
    typeContrat: o.typeContrat ?? null,
    contrat: categorieContrat(o),
    experience: categorieExperience(o),
    departement: departement(o),
    perimetre: perim,
    detections,
    ia,
    iaIntitule: intituleIA,
    iaPoste,
  });
}

// 3. Agrégats : périmètre web (principal) et ensemble (web + développement général)
if (enregistrements.length) {
  resultat.agregats = {
    web: agreger(enregistrements.filter((e) => e.perimetre === 'web')),
    ensemble: agreger(enregistrements),
  };
  // Extraits : jusqu’à 4 par famille, mentions liées au poste d’abord, sans doublon, périmètre web d'abord.
  for (const [f, liste] of Object.entries(candidatsExtraits)) {
    const vus = new Set();
    resultat.extraits[f] = liste
      .sort((a, b) => (b.poste - a.poste) || ((a.perimetre === 'web') ? -1 : 1))
      .filter((x) => (vus.has(x.texte) ? false : vus.add(x.texte)))
      .slice(0, 4)
      .map((x) => x.texte);
  }
}

await mkdir(path.dirname(sortie), { recursive: true });
await writeFile(sortie, JSON.stringify(resultat, null, 2) + '\n');
if (sortieBrute) {
  const reduit = enregistrements.map(({ id, intitule, romeCode, date, typeContrat, departement, detections }) =>
    ({ id, intitule, romeCode, date, typeContrat, departement, motsCles: Object.keys(detections) }));
  await writeFile(sortieBrute, JSON.stringify(reduit, null, 1) + '\n');
}

// 4. Résumé console
console.log(`Accès offres : ${resultat.acces.offres.statut}${resultat.acces.offres.message ? ` (${resultat.acces.offres.http} ${resultat.acces.offres.message})` : ''}`);
if (resultat.acces.rome) console.log(`Accès ROME   : ${resultat.acces.rome.statut}`);
if (resultat.agregats) {
  const w = resultat.agregats.web;
  console.log(`Offres web analysées : ${w.offres} ; avec mention IA : ${w.avecIA} (${w.pourcentageIA} %) ; IA liée au poste (heuristique) : ${w.avecIAPoste} (${w.pourcentageIAPoste} %)`);
  for (const [k, v] of Object.entries(w.familles)) console.log(`  ${v.groupe.padEnd(7)} ${v.libelle.padEnd(48)} ${String(v.offres).padStart(5)}  ${v.pourcentage} %`);
}
if (resultat.referentielRome) {
  for (const f of resultat.referentielRome) console.log(`ROME ${f.code} ${f.libelle ?? ''} : ${f.competencesIA?.length ?? '?'} compétence(s) IA sur ${f.nbCompetences ?? '?'}`);
}
console.log(`JSON écrit : ${path.relative(process.cwd(), sortie)}`);
if (resultat.acces.offres.statut === 'refusé' && !resultat.referentielRome) process.exitCode = 1;
