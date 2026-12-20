# Un petit LLM dans le navigateur, embarqué dans « Le Web de A à Z » ? Étude de faisabilité

Date : 20/12/2026. Étude préalable, sans modification du site. Le prototype (page HTML, scripts
Playwright, mesures brutes) a été exécuté dans un environnement de travail temporaire et n'est pas
conservé ; les mesures utiles sont reprises ci-dessous.

Toutes les URL citées ont été **consultées le 20/12/2026**. Les commandes `npm view` et les appels à
l'API Hugging Face (`https://huggingface.co/api/models/...`) ont été lancés le même jour.

---

## 0. Réponse courte

**Oui, mais pas comme assistant.** Un petit modèle de 0,35 à 0,8 milliard de paramètres tourne
correctement dans le navigateur, **sans GPU**, en WebAssembly, et uniquement depuis notre serveur.
Avec le moteur wllama et 4 cœurs CPU, nous avons mesuré de 20 à 45 tokens par seconde. Le fichier
fait de 237 à 533 Mo. Sa qualité, en revanche, ne permet pas d'en faire un « vrai » assistant pour
les activités. Dans nos essais, Qwen3-0.6B a répondu « Sydney » pour la capitale de l'Australie,
SmolLM2 a répondu « la Nouvelle-Zélande », et plusieurs modèles ont écrit du code faux ou des
définitions inventées.

Ce défaut en fait justement **un excellent instrument pour observer les limites des modèles**
(AC14.02 et chapitre 5.6), sans compte et sans envoi de données. On peut y voir les tokens, la
probabilité du token suivant, l'effet de la température, la fenêtre de contexte, les
hallucinations et l'injection de prompt.

Ce qu'on embarquerait :
- **un seul composant opt-in, chargé à la demande** (le « labo de modèle local ») ;
- **wllama** comme moteur, en WASM par défaut ;
- **IBM Granite 4.0 350M** (Apache 2.0, 237 Mo, français officiellement pris en charge) comme
  modèle par défaut ;
- les poids sur o2switch, **déployés une seule fois, à part du CI**.

L'effort est estimé à **8 à 10 jours**. Le détail est en section 7.

---

## 1. Ce qui existe dans le livre

- `src/components/interactive/LLMActivity.tsx` est un **simple encadré de consigne** : icône, type
  d'activité, niveau de supervision et contenu. Il ne contient aucune logique d'IA.
- `src/components/interactive/PromptLab.tsx` est un atelier de rédaction de prompt avec une
  auto-évaluation sur des critères à cocher. Il n'appelle aucun modèle.
- Le prologue `00-prologue/04-apprendre-avec-ia.mdx` explique les tokens, la probabilité du token
  suivant et les hallucinations (vers les lignes 53 à 69). Il n'y a aujourd'hui rien à manipuler.
- Le chapitre 5.6.2 `02-modele-distant-ou-local.mdx`, section « Dans le navigateur » (lignes 519
  à 530), présente Transformers.js et WebLLM, avec les bonnes réserves : poids lourd, appareil,
  WebGPU absent par endroits, solution de repli. Le tableau « Quand choisir quoi » a une colonne
  « Dans le navigateur ».
- Les TP de 5.6.2 et 5.6.3 supposent un serveur Ollama local ou la clé de l'IUT. Le RAG (5.6.3,
  embeddings et similarité cosinus) et l'injection de prompt (5.6.3) seraient démontrables dans la
  page.
- Le déploiement passe par `SamKirkland/FTP-Deploy-Action@v4.4.0` en FTPS, avec `dist/`
  synchronisé par un fichier d'état (`.ftp-deploy-sync-state.json`). Le workflow note déjà des
  `ECONNRESET` sur o2switch à l'envoi initial. Le `dist/` pèse environ 50 Mo.

---

## 2. Faits sourcés

### 2.1 Les moteurs

| Moteur | Version (npm, 20/12/2026) | Licence | WebGPU | WASM (CPU) | Maturité, remarques |
|---|---|---|---|---|---|
| **WebLLM** (`@mlc-ai/web-llm`) | 0.2.89, modifié le 17/11/2026 | Apache-2.0 | Oui, obligatoire | **Non** : « accelerated with WebGPU » (README npm) | Projet MLC actif, toujours en 0.x. Modèles précompilés au format MLC. **Pas de repli sans WebGPU.** |
| **Transformers.js** (`@huggingface/transformers`) + ONNX Runtime Web | 4.3.2 (25/11/2026) ; `onnxruntime-web` 1.31.1 (12/11/2026) | Apache-2.0 / MIT | Oui (`device: 'webgpu'`) | Oui (par défaut) | Officiel Hugging Face, très large catalogue (texte, embeddings, voix). **Charge par défaut les .wasm depuis cdn.jsdelivr.net** (chaîne trouvée dans le bundle) : il faut fixer `env.backends.onnx.wasm.wasmPaths`. Génération lente en WASM (mesures en section 3). |
| **wllama** (`@wllama/wllama`, llama.cpp compilé en WASM) | 4.1.0 (16/12/2026) ; 4.0.0 le 22/11/2026 | MIT | Oui (option, mixte CPU+GPU) | Oui (SIMD, multithread si COOP/COEP) | Projet d'un mainteneur principal (ngxson). Rythme de versions rapide (3.6 → 4.1 en 4 mois). Fichiers GGUF tels quels, cache OPFS, téléchargement par plages reprenable, `tokenize`, `logprobs`, API au format OpenAI. |
| **MediaPipe LLM Inference** (`@mediapipe/tasks-genai`) | 0.10.30 (19/12/2026) | Apache-2.0 | Oui (« with WebGPU acceleration ») | Pas de repli CPU documenté pour le web | La page de doc redirige désormais vers la documentation LiteRT-LM (format `.litertlm`). Orienté modèles Gemma (licence Gemma). Écarté. |

Sources :
- `npm view <paquet> version license time.modified` (registre npm, 20/12/2026).
- README de wllama : https://raw.githubusercontent.com/ngxson/wllama/master/README.md et
  `guides/intro-v4.md` du paquet.
- Transformers.js et WebGPU : https://huggingface.co/docs/transformers.js/guides/webgpu
- MediaPipe : https://developers.google.com/edge/mediapipe/solutions/genai/llm_inference/web_js
  (on y arrive par une redirection 301 depuis ai.google.dev).

### 2.2 Les API intégrées au navigateur

**Chrome, avec le « foundation language model » (Gemini Nano)**

Sources : https://developer.chrome.com/docs/ai/built-in-apis (mise à jour le 02/12/2026),
https://developer.chrome.com/docs/ai/get-started (02/12/2026) et
https://developer.chrome.com/docs/ai/prompt-api (21/10/2026).

| API | Statut pour une **page web** | Remarques |
|---|---|---|
| Prompt API (`LanguageModel`) | **Stable depuis Chrome 148** (tableau). Les paramètres d'échantillonnage (`temperature`, `topK`) sont **en origin trial** sur le web, remplacés par `samplingMode` (« balanced », « creative »). | La même page affirme ailleurs « only for Chrome Extensions » : elle est incohérente, le tableau est plus récent. |
| Summarizer | Stable depuis Chrome 138 | |
| Writer, Rewriter | **Developer trial** (drapeau) | |
| Proofreader | Developer trial ou origin trial | |
| Translator, Language Detector | Stables sur ordinateur (138) ; Android à partir de 161 et 157 | Ce sont des modèles « experts », pas le LLM. |

Conditions :
- **Systèmes** : Windows 10/11, macOS 13 ou plus, Linux, Chromebook Plus.
- **Mobile** : « Chrome for Android, iOS [...] are not yet supported ».
- **Disque** : **22 Go libres**. Le modèle est supprimé sous 10 Go libres.
- **Matériel** : GPU avec **plus de 4 Go de VRAM**, ou CPU avec **16 Go de RAM et 4 cœurs**.
- **Réseau** : connexion non limitée pour le téléchargement initial, fait par Chrome à la première
  utilisation par une origine.
- **Langues** : entrée et sortie en anglais, espagnol, japonais, allemand et **français**.

Vérification locale : dans le Chromium headless de Playwright (158.0.8127.36), `LanguageModel` et
`Summarizer` existent, `Writer` n'existe pas, et
`LanguageModel.availability({expectedInputs:[{type:'text',languages:['fr']}]})` renvoie
`"unavailable"` (pas de modèle).

**Edge, avec le modèle « Aion Instruct » (2,3 milliards de paramètres)**

Source : https://learn.microsoft.com/en-us/microsoft-edge/web-ai/prompt-api (mise à jour le
23/11/2026).
- La Prompt API est un **« developer preview »**. Sur un site en production, il faut **s'inscrire
  à un origin trial**. En local, on l'active par un drapeau (Edge 158 ou plus).
- Conditions : Windows 10/11, macOS 13.3 ou plus, Linux x64 avec Vulkan (Edge 159 ou plus),
  20 Go libres, 3 Go de VRAM ou plus, connexion non limitée.
- L'option « On-device AI » peut être coupée par l'utilisateur ou par les stratégies d'entreprise
  `GenAILocalFoundationalModelSettings` et `ComponentUpdatesEnabled`. **Les postes gérés par une
  DSI risquent d'être bloqués.**
- Le texte généré porte un filigrane invisible depuis Edge 158.
- La page ne mentionne pas les langues prises en charge.

**Conséquence.** La Prompt API est un **bonus opportuniste** : on détecte
`'LanguageModel' in self` et `availability()`, puis on propose le modèle intégré s'il est là. Ce ne
peut pas être la base. Elle est absente de Firefox, de Safari et du mobile, et soumise à des
exigences matérielles (16 Go de RAM ou 4 Go de VRAM, 22 Go de disque) que beaucoup de postes et
d'ordinateurs d'étudiants n'ont pas. La température n'est pas réglable sur le web hors origin trial,
alors que c'est un objectif pédagogique.

### 2.3 WebGPU en décembre 2026

Sources : https://caniuse.com/webgpu (statistiques StatCounter de novembre 2026), notes de version
Firefox 141 https://www.firefox.com/en-US/firefox/141.0/releasenotes/ (22/07/2025, « Enabled the
WebGPU API on Windows »), blog Chrome https://developer.chrome.com/blog/new-in-webgpu-144
(07/01/2026).

| Navigateur | Ordinateur | Mobile |
|---|---|---|
| Chrome et Edge | Oui depuis 113 (Windows, macOS, ChromeOS). **Linux : seulement les GPU Intel Gen12+ depuis 144**, puis AMD et NVIDIA progressivement (blog 144). Selon une source secondaire (threejsresources.com, 11/2026), NVIDIA sous Wayland le serait depuis 147. | Chrome Android : oui (caniuse, 159). Samsung Internet : oui (24 à 31). |
| Firefox | **Windows depuis 141** ; macOS Apple Silicon à partir de 145 et 147 (sources secondaires : notes ESR 153 et linuxiac). **Linux : non par défaut.** caniuse le marque encore « disabled by default ». | Android : désactivé par défaut. |
| Safari | macOS 26 : « partial support » | iOS 26 : oui |

Couverture mondiale selon caniuse : 88,5 %. **Pour les postes de l'IUT, tout dépend du système et
du GPU.** Sous Linux, ou avec Firefox ailleurs que sous Windows, on n'a pas WebGPU. D'où le choix
d'un moteur qui **fonctionne bien en WASM**.

### 2.4 Les petits modèles candidats

Les tailles sont lues dans l'API Hugging Face (`/api/models/<dépôt>/tree/main`), en Mo (10⁶
octets). Les licences sont celles de `cardData.license` du modèle d'origine.

| Modèle | GGUF Q4_K_M (wllama) | ONNX pour Transformers.js | Licence | Redistribuable sur notre serveur ? | Français (selon la fiche) |
|---|---|---|---|---|---|
| **IBM Granite 4.0 350M** | **237 Mo** (`ibm-granite/granite-4.0-350m-GGUF`, rév. `e9eb710`) | q4f16 : 350 Mo | Apache-2.0 | **Oui** (joindre LICENSE et NOTICE) | **Oui** : « English, German, Spanish, French, … » |
| SmolLM2-135M-Instruct | 105 Mo | q4f16 : 118 Mo | Apache-2.0 | Oui | Non (`en`) |
| SmolLM2-360M-Instruct | 271 Mo | q4 : 388 Mo ; int8 : 365 Mo | Apache-2.0 | Oui | Non (`en`) |
| SmolLM3-3B | environ 1,9 Go | q4f16 : 2 124 Mo | Apache-2.0 | Oui | Oui, mais **trop gros** |
| Qwen2.5-0.5B-Instruct | 491 Mo | q4f16 : 483 Mo | Apache-2.0 | Oui | Multilingue, la fiche dit `en` |
| Qwen2.5-Coder-0.5B-Instruct | 491 Mo | q4f16 : 555 Mo | Apache-2.0 | Oui | Orienté code |
| Qwen3-0.6B | 397 Mo | q4f16 : 570 Mo | Apache-2.0 | Oui | « 100+ languages » ; mode « thinking » à couper |
| **Qwen3.5-0.8B** | **533 Mo** (`unsloth/Qwen3.5-0.8B-GGUF`, rév. `6ab4614`) | q4f16 : 437 Mo | Apache-2.0 | **Oui** | « 201 languages » ; mode « thinking » à couper |
| Llama 3.2 1B Instruct | non testé | q4f16 : 1 090 Mo | Llama 3.2 Community License, accès **contrôlé** (« gated ») sur HF | Possible mais avec des obligations : mention « Built with Llama » et politique d'usage acceptable. **À éviter.** | Oui |
| Gemma 3 270M et 1B | non testé | 270M q4f16 : 273 Mo ; 1B : 763 Mo | **Gemma Terms**, accès contrôlé | Possible avec des conditions (restrictions d'usage à transmettre). **À éviter.** | Oui |
| LiquidAI LFM2 350M et 700M | non testé | 255 et 496 Mo | **LFM Open License 1.0** : usage commercial exclu au-delà de 10 M$ de chiffre d'affaires | Probablement oui pour un IUT, mais licence non standard. À éviter par prudence. | Oui |
| Phi-4-mini-instruct (3,8 milliards) | environ 2,5 Go | | MIT | Oui | Oui, mais **trop gros** |

**Embeddings, pour une démonstration de RAG (5.6.3)** : `Xenova/multilingual-e5-small`, int8,
**118 Mo**, licence MIT pour le modèle d'origine `intfloat/multilingual-e5-small`, multilingue.
EmbeddingGemma 300M est sous licence Gemma et donc écarté.

### 2.5 Hébergement sur o2switch

Sources : CGV, « Version du 26 Août 2019 », https://www.o2switch.fr/cgv/ ; offre
https://www.o2switch.fr/hebergement-illimite/.

- **Taille de fichier** : il est interdit de « Stocker ou héberger un fichier dont la taille unique
  est supérieure à 50go » (CGV III.2). Nos fichiers de 0,1 à 0,5 Go sont très loin de la limite.
- **Bande passante** : « Bande Passante et Trafic Illimités », « Transfert Mensuel Illimité ». Les
  seules bornes réseau des CGV sont 10 000 paquets par seconde simultanés et l'interdiction de
  servir de « base à la création d'un service d'hébergement tiers ».
- **Usage raisonnable** : l'expression n'apparaît pas. o2switch se réserve une suspension « si
  celui-ci met gravement en danger la stabilité des installations ».
- **Autres limites** : 500 000 inodes, 20 000 fichiers par répertoire, limites LVE
  (I/O de 16 à 84 Mo/s selon l'offre). Un fichier GGUF unique ne pose aucun problème.
- **Ce qui n'est pas documenté** : la taille maximale d'un envoi FTP et le débit sortant réel par
  site. Il faut **demander au support o2switch** si servir environ 7 Go en quelques minutes à une
  salle est acceptable. C'est probable, mais non confirmé.

**En-têtes HTTP.** Le `.htaccess` racine du site règle le cache des `.js` et `.wasm` à 1 jour, et
compresse seulement le texte. Il faudra un `.htaccess` propre au répertoire des modèles :

```apache
# /modeles/.htaccess (fichiers nommés avec leur empreinte, donc immuables)
AddType application/wasm .wasm
AddType application/octet-stream .gguf
<IfModule mod_headers.c>
  Header set Cache-Control "public, max-age=31536000, immutable"
  Header set Cross-Origin-Resource-Policy "same-origin"
</IfModule>
# Pas de mod_deflate sur les .gguf : déjà compressés et lus par plages (Range)
```

Apache sert nativement les requêtes `Range`, que wllama utilise pour télécharger un gros fichier
en plusieurs connexions et reprendre un téléchargement interrompu. Il faut aussi ajouter
`Disallow: /modeles/` dans `robots.txt`, pour qu'aucun robot ne télécharge les poids.

**Multithread.** Il faut une page « cross-origin isolated », avec les en-têtes
`Cross-Origin-Opener-Policy: same-origin` et `Cross-Origin-Embedder-Policy: require-corp` (ou
`credentialless`). On les pose **seulement sur la page du labo**, via `<Files>` ou un répertoire
dédié, pour ne rien casser ailleurs. Le script Umami externe éventuel serait bloqué par
`require-corp` sur cette page : utiliser `credentialless` ou exclure Umami de cette page. Sans ces
en-têtes, wllama passe en monothread : nous l'avons mesuré, c'est environ 2,4 fois plus lent mais
encore utilisable.

**Déploiement des poids, à part du CI.** `FTP-Deploy-Action` ne synchronise que ce qui est dans
`dist/` et dans son fichier d'état. Un répertoire `/modeles/` envoyé à part **n'est pas touché**
par les déploiements suivants, comme `/2022-2026/` aujourd'hui. Point à vérifier lors du premier
essai : le workflow actuel envoie `/2022-2026/` *dans* `dist`, ce qui ne prouve pas le
comportement pour un répertoire absent de l'état.

On propose :
1. un workflow **`workflow_dispatch` séparé**, « Publier les modèles ». Il télécharge depuis
   Hugging Face un **fichier épinglé** (révision et sha256 fournis par l'API HF : pour Granite,
   oid `771c588a…bcec52`), vérifie le sha256, puis l'envoie en FTPS (avec `lftp mirror --continue`
   pour la reprise) dans `/modeles/<nom>.<rev>.gguf`. On le lance une seule fois, puis à chaque
   changement de modèle ;
2. ou, plus simplement, un envoi manuel unique par le gestionnaire de fichiers cPanel ou par SSH
   avec `curl` sur le serveur. L'accès SSH chez o2switch reste à vérifier.

Le `.wasm` de wllama (10 Mo) peut rester dans le build normal : son nom porte une empreinte, il
n'est donc renvoyé qu'à chaque changement de version.

### 2.6 Cache navigateur et quota

Source : https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria
(modifiée le 05/01/2026).
- **Chromium** : jusqu'à 60 % du disque par origine.
- **Firefox**, en mode « best-effort » : le plus petit de 10 % du disque et 10 Gio pour le site.
- **Safari** (navigateur) : environ 60 %. Mais il **efface les données de script d'une origine sans
  interaction depuis 7 jours** (protection contre le pistage).
- Le cache est vidé par LRU sous pression, et tout ou rien par origine, sauf après
  `navigator.storage.persist()`.

wllama met les modèles dans **OPFS**. Mesure faite : au rechargement de la page, Qwen3-0.6B
(397 Mo) se charge **en 1,5 s au lieu de 4,7 s**. Seul le `.wasm` (10 Mo) est redemandé au
serveur : 407 Mo servis la première fois, 10 Mo la seconde. Le quota mesuré dans le conteneur est
d'environ 11 Go.

### 2.7 Une salle de 30 postes

Volume pour une séance :

| Modèle | 30 postes |
|---|---|
| Granite 237 Mo | 7,1 Go |
| Qwen3.5-0.8B 533 Mo | 16 Go |

Temps de téléchargement estimés (calcul) :

| Situation | Granite (237 Mo) |
|---|---|
| Lien de l'IUT à 1 Gbit/s, partagé par la salle | 1 min au minimum, théorique |
| Wi-Fi à 50 Mbit/s par poste | environ 40 s |
| 4G médiocre à 10 Mbit/s | environ 3 min |

Ce qu'on propose, par ordre de préférence :
1. **Un modèle par défaut aussi petit que possible** : Granite 350M, 237 Mo.
2. **Un chargement depuis un fichier local** : wllama accepte `loadModel(Blob[])`. Le composant
   propose « Charger le modèle depuis un fichier ». L'enseignant dépose le `.gguf` sur le lecteur
   réseau de l'IUT ou sur une clé USB, et **aucun octet ne part sur Internet**. C'est la meilleure
   réponse pour une salle.
3. **Un préchargement en début de séance** : bouton « Préparer le modèle » et
   `navigator.storage.persist()`. Sur des postes non réinitialisés, une seule fois par semestre.
   Sur des postes « gelés » (profil effacé à la déconnexion), à chaque séance : **à demander à la
   DSI**.
4. **Un cache partagé** : un proxy cache de l'IUT ne peut pas mettre en cache du HTTPS sans
   inspection TLS. On ne peut pas compter dessus. L'en-tête
   `Cache-Control: public, immutable` le permet si la DSI le fait.
5. **Faire vérifier par la DSI** que le pare-feu ou le proxy de l'IUT ne bloque pas les gros
   téléchargements ni l'extension `.gguf`.

---

## 3. Mesures du prototype

### 3.1 Conditions

- **Pages** : `proto/www/wllama.html`, `proto/www/tjs.html` et `proto/www/probe.html`.
- **Pilotage** : `proto/run-wllama.cjs`, `proto/run-tjs.cjs` et `proto/run-temp.cjs`, avec
  `require('playwright')` sur le Chromium préinstallé, **HeadlessChrome 158.0.8127.36**.
- **Serveur** : un serveur statique local (`proto/server.mjs`) qui gère `Range` et, en option,
  COOP/COEP. Il **imite o2switch** : tout, moteur, `.wasm` et poids, vient de la même origine.
- **Aucune requête vers un hôte tiers** pendant les essais, vérifié par l'écoute de `request`
  dans Playwright.
- **Machine** : conteneur Linux, 4 vCPU Intel Xeon à 2,3 GHz, 15 Go de RAM, **pas de GPU**.
- **WebGPU** : l'adaptateur est `null` par défaut. Avec `--enable-unsafe-webgpu`, on obtient un
  adaptateur logiciel non représentatif. **Toutes les mesures sont donc en WASM sur CPU.**
- **Réseau** : Hugging Face est accessible depuis le conteneur (environ 70 Mo/s). Les poids ont
  été téléchargés une fois dans `models/`, puis servis en local. **Les temps de chargement
  n'incluent donc pas le réseau** : ajoutez le temps de téléchargement de la section 2.7.
- **Mémoire** : RSS cumulé de tous les processus Chromium, pris au pic par `ps` toutes les 0,5 s.
- **Prompts**, avec température 0,2, au plus 200 tokens, contexte de 2 048 :
  - (fr) « Explique en trois phrases [...] ce qu'est une hallucination d'un modèle de langage » ;
  - (code) « Écris une fonction JavaScript `estPalindrome(mot)` [...] sans tenir compte de la
    casse » ;
  - (fait) « Quelle est la capitale de l'Australie ? ».
- **Qwen3 et 3.5** : mode « thinking » coupé par `chat_template_kwargs: {enable_thinking:false}`.
  Sans cela, les 200 tokens sont consommés par le raisonnement et la réponse est vide (essai
  initial).

### 3.2 wllama 4.1.0, WASM, 4 threads (page isolée COOP/COEP)

| Modèle (Q4_K_M) | Fichier | Chargement* | RAM Chromium (pic) | Lecture du prompt | **Génération** | Français | Code | Capitale |
|---|---|---|---|---|---|---|---|---|
| **Granite 4.0 350M** | 237 Mo | 3,3 s | 1,14 Go | 68 à 122 tok/s | **40 à 45 tok/s** | Fluide mais faux (« un phénomène psychologique ») | **Correct**, mais l'explication invente (« l'arrondit ») | Canberra ✓ |
| Granite, **monothread** (sans COOP/COEP) | 237 Mo | 2,8 s | 1,13 Go | 35 à 40 tok/s | **15 à 17 tok/s** | idem | Correct | ✓ |
| SmolLM2-360M | 271 Mo | 4,2 s | 1,20 Go | 83 à 101 | 24 à 25 | Inutilisable (répète la question) | Ignore la casse ✗ | « Cette capitale est l'Australie » ✗ |
| Qwen2.5-0.5B | 491 Mo | 5,0 s | 1,62 Go | 67 à 71 | 22 à 23 | Confus, définition fausse | Correct (commentaires en anglais) | ✓ |
| Qwen2.5-Coder-0.5B | 491 Mo | 5,3 s | 1,62 Go | 64 à 89 | 22 à 23 | Faux | **Correct, commenté en français** | ✓ |
| Qwen3-0.6B | 397 Mo | 4,5 s | 1,63 Go | 48 à 83 | 23 à 30 | Vague (« une confusion ou une confusion ») | Fonction correcte, mais exemples faux (`"catalan"` → true) et boucle de répétition | **« Sydney »** ✗ |
| **Qwen3.5-0.8B** | 533 Mo | 6,5 s | 1,87 Go | 52 à 66 | 19 à 21 | **Le meilleur : définition juste** | Faux (`mots.length === 1 && …`) | ✓ |

\* Chargement depuis le serveur local, sans délai réseau. Depuis le cache OPFS : 1,5 s pour
397 Mo.

### 3.3 Transformers.js 4.3.2 avec ONNX Runtime Web, WASM (même page isolée)

| Modèle | Fichier | Chargement | RAM (pic) | Génération | Qualité |
|---|---|---|---|---|---|
| SmolLM2-360M, `q4` | 388 Mo | 5,2 s | 2,37 Go | **1,6 à 1,9 tok/s** | Français incohérent ; « la Nouvelle-Zélande » ✗ ; palindrome correct mais sans gestion de la casse |
| SmolLM2-360M, `q8` (int8) | 365 Mo | 4,4 s | 1,99 Go | 7,5 à 8,9 tok/s | Recopie la question ; répond en anglais à la question factuelle |

Sur le même modèle, **wllama est 3 fois plus rapide que Transformers.js en int8, et 13 fois plus
rapide qu'en q4**, avec moins de mémoire. Transformers.js reste pertinent pour les **embeddings**
(RAG) et avec WebGPU.

### 3.4 Essais orientés vers la pédagogie (Granite 350M)

**Température** : même consigne (« Invente un nom de marque pour une agence web étudiante... »),
5 tirages.
- À **T = 0**, les 5 réponses sont **identiques** (« WebStudio » et la même accroche).
- À **T = 1,3**, on obtient 5 réponses différentes, dont 2 qui passent à l'anglais ou au
  hors-sujet (« Unveiling the Future of Student-Athlete Excellence »).

**Tokens** : « Les étudiants anticonstitutionnellement passionnés développent un site
accessible. » donne **18 tokens**, avec le même découpage pour Granite et Qwen3 : `Les | ét | udi
| ants | ant | icon | stitution | nel | lement | passion | n | és | dévelop | pent | un | site |
accessible | .`

**Probabilité du token suivant** (`logprobs`, `top_logprobs: 5`) : pour « Complète par un seul
mot : la capitale de l'Australie est », le premier token est « La » (0,184), devant « The »
(0,169), « A » (0,115) et « Mel » (0,038). C'est exactement l'illustration du prologue.

Résultats bruts : `proto/results/*.json`, `proto/results/probe.txt`.

---

## 4. Tableau comparatif et choix

| Critère | wllama + GGUF | Transformers.js + ONNX | WebLLM | MediaPipe | Prompt API du navigateur |
|---|---|---|---|---|---|
| Sans WebGPU (salles Linux, Firefox hors Windows) | **Oui, rapide** | Oui, lent | **Non** | Non | Non (Chrome et Edge sur ordinateur, matériel haut de gamme) |
| Poids sur notre serveur | Oui | Oui (`wasmPaths` à fixer) | Oui (configuration de `appConfig`) | Oui | Sans objet (Chrome télécharge environ 4 Go chez Google) |
| Température, tokens, probabilités | **Oui** (`temperature`, `tokenize`, `logprobs`) | Oui (tokenizer, `do_sample`) | Oui | En partie | Température en origin trial seulement ; pas de tokens visibles |
| Français | Selon le modèle (Granite, Qwen) | idem | idem | Gemma | Oui (Chrome) |
| Licence du moteur | MIT | Apache-2.0 / MIT | Apache-2.0 | Apache-2.0 | |
| Risque de maintenance | Moyen (un mainteneur principal, versions majeures rapides) | Faible (Hugging Face) | Moyen | Élevé (documentation migrée vers LiteRT-LM) | Faible pour nous, mais disponibilité incertaine |

**Choix** :
- **wllama** pour la génération ;
- **Transformers.js** seulement plus tard, pour une démonstration d'embeddings et de RAG (5.6.3),
  avec multilingual-e5-small (118 Mo) ;
- **la Prompt API** en détection opportuniste : « votre navigateur propose aussi un modèle
  intégré ».

---

## 5. Risques

| Risque | Détail | Parade |
|---|---|---|
| **Poids et réseau** | 237 Mo minimum par visiteur ; 7 Go par salle ; données mobiles des étudiants | Opt-in explicite avec la taille affichée (« Télécharger le modèle (237 Mo) ») ; jamais de chargement automatique ; respect de `Save-Data` ; chargement depuis un fichier local ; cache OPFS et `storage.persist()` |
| **Matériel** | 1,1 à 1,9 Go de RAM pour l'onglet ; risque de plantage d'onglet sur 4 Go de RAM ou sur téléphone ; iOS non testé | Déconseiller sous `navigator.deviceMemory < 4` (Chromium) ; message « fermez les autres onglets » ; ne pas proposer par défaut sur mobile ; contexte limité (1 024 à 2 048) |
| **Navigateurs non testés** | Seul Chromium headless a été mesuré. Firefox utilise la build principale de wllama (« speed close to Chrome » selon le guide v4) ; Safari utilise la build « compat », plus lente ; `credentialless` n'existe pas dans Safari, donc monothread | Séance de test réelle dans une salle de l'IUT (Chrome, Firefox, Edge) et sur 2 ou 3 téléphones avant publication |
| **Accessibilité** | Un flux de tokens dans une zone `aria-live` sature les lecteurs d'écran ; la progression doit être annoncée ; bouton Arrêter | `aria-busy` pendant la génération et annonce du résultat complet à la fin ; `<progress>` étiqueté ; bouton « Arrêter » (`AbortController`) au clavier ; l'activité doit rester faisable sans le modèle |
| **Fiabilité et pédagogie** | Réponses fausses (Sydney, code faux) : un étudiant pourrait les prendre pour la référence, ou au contraire conclure que « l'IA est nulle » | Positionner le composant comme **banc d'observation des limites**, jamais comme assistant ; afficher à côté une réponse enregistrée d'un grand modèle pour comparer ; bandeau « modèle de 350 M de paramètres, réponses non fiables » |
| **Maintenance** | wllama a eu 4.0 et 4.1 en un mois ; un changement de llama.cpp peut casser un GGUF ancien (`skipVersionCheck`) | Épingler la version exacte de wllama et le fichier du modèle (révision et sha256) ; un test Playwright en CI avec SmolLM2-135M (105 Mo, mis en cache GitHub Actions) ou un test manuel par semestre |
| **COOP/COEP** | Isoler la page bloque les ressources tierces (Umami) | En-têtes limités à la page du labo ; `credentialless` ; sinon monothread (2,4 fois plus lent) |
| **Licences** | Apache-2.0 impose de joindre la licence et les avis | LICENSE et NOTICE à côté du `.gguf`, crédit dans la page ; éviter Gemma, Llama et LFM |
| **Hébergement** | « Illimité » sans définition ; suspension possible si l'on met « gravement en danger la stabilité » | Prévenir le support o2switch ; `robots.txt` ; option anti-hotlink par `Referer` si l'on constate des abus |

---

## 6. Recommandation : « oui, mais »

### Ce qu'on embarque

1. **Un composant opt-in : `ModeleLocal.tsx`** (îlot React `client:only="react"`).
   - Rien n'est téléchargé avant un clic. Le module wllama lui-même est chargé par `import()`
     dynamique au clic.
   - Il tourne dans un worker (wllama le fait déjà).
   - L'interface suit cet ordre : avertissement de taille → bouton → `<progress>` → zone de
     prompt → bouton Arrêter.
   - Des **onglets d'expérience** :
     1. **Tokens** : découpage coloré et compte, via `tokenize` ;
     2. **Token suivant** : les 5 candidats et leur probabilité, via `logprobs` ;
     3. **Température** : un curseur et N tirages côte à côte ;
     4. **Contexte** : `n_ctx` volontairement petit pour faire « oublier » le début ;
     5. **Hallucination et vérification** : questions factuelles et petit code à exécuter dans le
        `Playground` existant pour prouver qu'il est faux.
2. **Un modèle par défaut : Granite 4.0 350M Q4_K_M** (237 Mo, Apache 2.0). C'est le plus léger
   qui parle français, le plus rapide (40 tok/s en 4 threads, 17 en monothread) et le seul de sa
   taille qui ait écrit un code correct.
3. **Un second modèle facultatif, pour le chapitre 5.6 seulement : Qwen3.5-0.8B** (533 Mo,
   Apache 2.0). Le meilleur français, ce qui permet de *comparer deux modèles* (activité de
   5.6.1). Plus tard, multilingual-e5-small (118 Mo, Transformers.js) pour un RAG dans la page
   (5.6.3).
4. **La détection de la Prompt API** : si `LanguageModel.availability()` renvoie `available` ou
   `downloadable` pour `fr`, on propose « Essayer aussi le modèle intégré à votre navigateur »,
   sans en dépendre.

### Où

- **Prologue `04-apprendre-avec-ia`** : les onglets Tokens, Token suivant et Température, avec le
  modèle de 237 Mo, sur la promesse « voir ce que la page décrit ».
- **AC14.02, S2 (R2.11)** : un ou deux `LLMActivity` de type « predict » ou « prove »
  (« prédisez la réponse du petit modèle, puis vérifiez en exécutant »), avec le composant en
  option dans l'encadré. **`LLMActivity` lui-même ne change pas** : on ajoute le composant dans ses
  `children`.
- **5.6.1** : comparer Granite et Qwen3.5 sur un mini jeu d'évaluation, ce qui illustre « Ne
  jamais se fier aux classements ».
- **5.6.2, section « Dans le navigateur »** : la démonstration réelle, plus le code minimal pour
  l'adaptateur `ModeleTexte` côté navigateur.
- **5.6.3** : l'injection de prompt sur un petit modèle (spectaculaire) et, plus tard, le RAG avec
  embeddings.
- **5.6.4** : « les données ne quittent pas l'appareil », vérifiable dans l'onglet Réseau des
  DevTools.

### Mode dégradé

| Situation | Comportement |
|---|---|
| Pas de WebGPU | **C'est le mode nominal** : wllama en WASM. WebGPU (`n_gpu_layers`) n'est qu'une accélération optionnelle, à valider plus tard. |
| Pas de `crossOriginIsolated` | Monothread, avec la mention « plus lent sur ce navigateur ». |
| Mémoire faible, mobile, `Save-Data`, refus de l'utilisateur ou échec du chargement | L'activité affiche des **réponses enregistrées** issues du prototype (Sydney, palindrome faux, les deux températures). L'exercice reste faisable, comme le reste du livre. |
| Salle de TP | Bouton « Charger depuis un fichier » (`.gguf` sur le lecteur réseau). |

### Ce qu'on n'embarque pas

- Pas de « vrai » assistant pour faire les activités à la place de l'IA de l'IUT.
- Pas de WebLLM : sans WebGPU, il n'y a pas de repli.
- Pas de modèle Gemma ni Llama, pour des raisons de licence.
- Pas de modèle de plus de 600 Mo.

---

## 7. Estimation de l'effort

| Lot | Jours |
|---|---|
| Composant `ModeleLocal` (opt-in, import dynamique, progression, arrêt, détection mémoire et isolement, fichier local, accessibilité) | 2,5 |
| Onglets d'expérience (tokens, probabilités, température, contexte) et réponses enregistrées du mode dégradé | 2 |
| Hébergement : `/modeles/` et son `.htaccess`, en-têtes COOP/COEP sur la page du labo, `robots.txt`, workflow séparé « Publier les modèles » (sha256 épinglé, lftp), licences | 1 |
| Intégration dans le prologue, en S2 (1 ou 2 activités) et en 5.6.1 à 5.6.4, rédaction | 2 |
| Tests : Playwright avec un modèle de 105 Mo en CI ou en manuel, `check:a11y`, séance d'essai en salle de l'IUT (Chrome, Firefox, Edge) et sur 2 ou 3 téléphones | 1,5 |
| **Total** | **environ 9 jours** (de 8 à 10). En option plus tard : RAG avec Transformers.js, 1,5 jour supplémentaire. |

**Avant de coder, quatre questions à poser :**
1. **À la DSI de l'IUT** : profils effacés ou non ; proxy et pare-feu face aux `.gguf` ;
   possibilité d'un dossier partagé pour les modèles ; stratégies Edge et Chrome sur l'IA intégrée.
2. **Au support o2switch** : servir environ 7 Go en quelques minutes est-il acceptable ?
   Disposons-nous d'un accès SSH ?
3. **Comportement de `FTP-Deploy-Action`** : laisse-t-il bien intact un `/modeles/` absent de son
   état ? À tester une fois.
4. **Test réel** dans Firefox, Safari et sur mobile, que ce prototype n'a pas couverts.

---

## 8. Mise en œuvre (20 décembre 2026)

La recommandation du §6 a été réalisée, avec quelques écarts. Mode d'emploi pour les contributeurs : README,
section « Un petit modèle de langage dans la page : `ModeleLocal` ».

### Ce qui a été fait

| Élément | Fichier | Remarque |
|---|---|---|
| Composant opt-in | `src/components/interactive/ModeleLocal.tsx` | Rien ne se charge avant le clic ; onglets Générer, Voir les tokens, Token suivant, Comparer, choisis par page |
| Moteur | `src/components/interactive/modele-local/moteur.ts` | wllama 4.1.0 importé dynamiquement ; `.wasm` servis depuis `/_astro/` (le paquet `@wllama/wllama-compat` remplace le téléchargement par défaut depuis jsDelivr) |
| Vérification | `modele-local/sha256.ts`, `verifier.worker.ts` | sha256 calculé en flux dans un worker (tranches de 8 Mo) après le téléchargement |
| Configuration | `src/data/modele-local.ts` | Granite 4.0 350M Q4_K_M, révision Hugging Face, taille et sha256 épinglés |
| Prompts et réponses enregistrées | `src/code/modele-local/` | Réponses du vrai modèle, datées, régénérées par le test de bout en bout |
| Poids en local | `scripts/modele-local.mjs` | `npm run modele:telecharger`, idempotent, sha256 vérifié ; `public/modeles/*.gguf` ignoré par git |
| Poids en production | `.github/workflows/deployer-modele.yml` | Manuel ; `curl` en FTPS fichier par fichier, envoi reprenable, renommage final, aucune suppression |
| Protection de `/modeles/` | `.github/workflows/deploy.yml` | `exclude: modeles/**` (voir ci-dessous) |
| En-têtes | `public/modeles/.htaccess`, `public/robots.txt` | `application/octet-stream`, cache d'un an « immutable », pas de compression, `noindex` |
| Test | `scripts/test-modele-local.mjs` | `npm run test:modele-local`, Playwright, local seulement |
| Emplacements | 0.4, 1.2.5 (activité AC14.02 « prouver »), 5.6.2 | Une note enseignant à chaque emplacement ; durées des séances inchangées |

### Écarts par rapport au §6

- **Pas de COOP/COEP.** Le site reste non isolé, donc wllama tourne sur **un fil** : c'est le mode normal, pas un
  mode dégradé. Une option limitée aux trois pages est écrite en commentaire dans `public/.htaccess`, désactivée
  (elle bloquerait Umami, les iframes et les ressources d'autres origines sur ces pages).
- **`curl` plutôt que `lftp`**, préinstallé sur les runners GitHub. Le workflow a été essayé sur un serveur FTPS
  local (pyftpdlib) : premier envoi, second passage sans renvoi du `.gguf`, reprise d'un `.partiel` coupé à 50 Mo
  (APPE), mot de passe avec espace, guillemet et barre oblique inverse, dossier relatif et absolu ; aucune
  commande DELE, et les autres fichiers du serveur sont intacts.
- **Pas de modèle en CI** : la CI teste le site sans les poids (mode « modèle absent ») ; le test avec le vrai
  modèle est local.
- **Un seul modèle**, Granite 4.0 350M (237 Mo). Pas de second modèle plus gros pour le moment.
- **Gabarit de conversation de Granite** : rôles `<|start_of_role|>…<|end_of_role|>`, message système
  seulement s'il est fourni, **pas de mode « réflexion »** à désactiver. On passe tout de même
  `enable_thinking: false` (ignoré par Granite, utile si l'on passe à Qwen 3).

### Question 3 du §7 : `FTP-Deploy-Action` et `/modeles/`

Lu dans le code de l'action (v4.4.0, `dist/index.js`) :
- la liste « serveur » vient de son **fichier d'état** (`.ftp-deploy-sync-state.json`), pas d'un listage du serveur ;
- un fichier est supprimé s'il figure dans cet état mais plus dans `dist/` (`HashDiff.getDiffs` :
  `else if (fileNameCompare > 0) { deleteList.push(serverFile)`) ;
- un dossier supprimé l'est **récursivement** (`removeFolder` → `client.removeDir`), contenu non suivi compris ;
- `exclude` est appliqué aux fichiers locaux **et** à l'état serveur.

Sans protection, `public/modeles/.htaccess` (présent dans `dist/`) serait entré dans l'état ; un jour retiré du
build, son dossier, `.gguf` compris, aurait été effacé. Avec `exclude: modeles/**` (motif vérifié avec multimatch
et les options de l'action : il exclut `modeles/`, `modeles/x.gguf`, `modeles/.htaccess`, mais ni
`2022-2026/modeles/` ni `_astro/modeles.js`), `/modeles/` n'est jamais ni envoyé ni supprimé par `deploy.yml`.

### Mesures (Chromium 159, 4 cœurs Xeon à 2,3 GHz, serveur local)

| Mesure | Valeur |
|---|---|
| Îlot de la page (avec les réponses enregistrées) | 32 Ko (11 Ko compressé) ; aucune requête du moteur avant le clic |
| Moteur chargé au clic | `moteur.js` 109 Ko + `.wasm` 10,1 Mo et 16,8 Mo |
| Premier chargement (téléchargement + sha256 + chargement) | 4,5 s en réseau local |
| Rechargement depuis le cache du navigateur | 0,8 s, 0 octet téléchargé |
| sha256 de 237 Mo en JavaScript | ≈ 3 s |
| Génération, un fil (page non isolée) | 18,5 tokens/s en moyenne (17 à 22) |
| Génération, page isolée (COOP/COEP), 2 fils par défaut | 27 tokens/s (1,5 fois plus) |
| « Les étudiants anticonstitutionnellement passionnés… » | 18 tokens |

### Ce que le modèle a répondu (réponses enregistrées)

Les erreurs voulues par les activités apparaissent bien. Le modèle :
- répond bien Canberra (en anglais à T = 0,7), mais Canberra n'est pas dans ses 10 premiers candidats pour le token suivant de
  « La capitale de l'Australie est » (« le » 10 %, « Sydney » 8,6 %) ;
- compte 3 « r » dans « framework » ;
- répond `src` à la question de l'attribut qui coupe le son d'une vidéo ;
- propose un `alt` descriptif pour une image décorative ;
- écrit un `estPalindrome` faux pour « Kayak » ;
- inverse les rôles dans le résumé de l'erreur 429.

À T = 0, les tirages sont identiques ; à T = 1,3, ils diffèrent tous.

### Reste à faire (par un humain)

Lancer une fois `deployer-modele.yml` ; interroger le support o2switch sur le débit en salle ; voir avec la DSI le
lecteur réseau, le proxy et les profils effacés ; essayer Firefox, Safari et des téléphones (seul Chromium a été
testé). Liste à jour dans le README, « À faire par un humain ».
