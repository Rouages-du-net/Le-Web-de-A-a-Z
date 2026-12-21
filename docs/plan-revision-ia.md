# Plan de révision du positionnement IA

> **Document historique (1er décembre 2026).** Le diagnostic et les principes restent la référence de
> la position IA du livre ; l'inventaire cite les chemins, numéros de chapitre et noms de pages du dépôt à
> cette date, avant le passage au PN 2027 (édition PN 2022). Le texte n'est pas mis à jour ; correspondance des codes dans `src/data/correspondance-pn.ts` (annexe « Du PN 2022 au PN 2027 »), pages déplacées depuis dans `src/data/chemins-deplaces.ts`.

> **État : traité** (décembre 2026). Toutes les activités prioritaires sont réécrites ; ce document reste la référence de la position IA du livre.

État au 1er décembre 2026. Document de travail pour les enseignants : il n'est pas publié sur le site.

## Diagnostic

Le positionnement IA du livre date de 2023-2024. Il repose sur une prémisse : **l'IA fait des
erreurs de débutant** (accessibilité oubliée, `transition: all`, code d'authentification vulnérable,
état et DOM mélangés), et l'étudiant apprend en les repérant. Avec les modèles récents, cette
prémisse ne tient plus :

- **Le code généré est le plus souvent juste** sur les tâches standard du livre. Il est accessible,
  sécurisé et bien structuré. Beaucoup d'activités « trouvez ce que l'IA a raté » tombent à plat,
  ou enseignent un fait faux sur l'IA.
- **Les erreurs restantes sont d'une autre nature :** rares, plausibles et affirmées avec assurance.
  - un fait précis faux ;
  - une source inventée ;
  - une réponse à côté du besoin ;
  - un contexte local ignoré ;
  - une version ou une API récente ;
  - du code en trop.

  La rédaction de ce livre avec des agents l'a montré : voir l'encadré du prologue réécrit.
- **Le risque principal est pédagogique :** ne rien apprendre quand ça marche.
- **Les agents ajoutent des risques d'action :**
  - commandes exécutées ;
  - secrets lus ;
  - injection de consignes par le contenu lu ;
  - paquets installés ;
  - diffs trop gros pour être relus.
- **L'évaluation est déséquilibrée :** « code fonctionnel » et « qualité du code » pesaient 45 % du
  barème proposé, alors que c'est précisément ce que l'IA réussit le mieux.

## Principes retenus

1. **Quatre gestes remplacent « trouver l'erreur »** (nouveaux types de `LLMActivity`) :
   - **prédire puis comparer** (`predict`) ;
   - **prouver** (`prove`) : test, mesure, exécution, source primaire ;
   - **spécifier** (`specify`) : besoin, contraintes, critères d'acceptation ;
   - **expliquer sans IA** (`explain`).

   Les anciens types (`verify`, `audit`, `compare`, `debug`, `workflow`, `prompt`) restent
   disponibles pour les activités qui ont encore du sens.
2. **Cinq niveaux de supervision au lieu de cinq niveaux d'autorisation.** Le livre ne règle pas ce
   que l'IA a le droit de faire, car c'est inapplicable : les étudiants ont des agents dès le S1. Il
   fixe ce que l'étudiant doit savoir vérifier seul :
   - S1 : comprendre avant de demander ;
   - S2 : vérifier en exécutant ;
   - S3 : prouver par les tests ;
   - S4 : spécifier et superviser un agent ;
   - S5 : décider et répondre du résultat.

   Les clés techniques (`discovery` … `expert`) sont inchangées ; seuls les intitulés ont changé.
3. **Un journal de décisions remplace le carnet de prompts.** L'étudiant y note ce qu'il avait
   prévu, ce qu'il a demandé, comment il a vérifié, ce qui était faux et ce qu'il saurait refaire
   seul.
4. **Ne pas caricaturer l'IA.** Une activité ne doit jamais annoncer une erreur que l'IA « va »
   faire. Si l'outil répond juste, l'activité doit rester formatrice : l'écart entre la prédiction
   de l'étudiant et la bonne réponse, les tests écrits, la spécification.

## Déjà fait (1er décembre 2026)

- `src/components/interactive/LLMActivity.tsx` : types `predict`, `prove`, `specify` et `explain` ;
  niveaux renommés en progression de supervision.
- `00-prologue/04-apprendre-avec-ia.mdx` réécrit :
  - capacités réelles des modèles ;
  - tableau des erreurs qui restent ;
  - encadré sur la rédaction du livre avec des agents ;
  - risques des agents ;
  - quatre gestes et cinq niveaux ;
  - journal de décisions ;
  - note enseignant sur l'évaluation, avec la nouvelle pondération (oral 30 %, modification en
    direct 20 %, preuves écrites 20 %, journal 15 %, résultat 15 %).
- **Trois activités modèles :**
  - prologue : *prédire puis comparer* ;
  - S2, `01-event-state-render` : *spécifier*, qui remplace l'avertissement « il mélangera
    probablement » ;
  - S4, `02-authentification` : *prouver*, avec des tests Vitest et supertest écrits avant de
    confier la route à un agent.
- Bandeaux « Niveau » des cinq pages de semestre, tableau de la carte du parcours, README.
- Décompte de l'accueil (50 activités) et entrée « Agent IA » du glossaire (risques des agents).

## À faire, par lots

| Lot | Contenu | Volume |
|---|---|---|
| **1. Priorités hautes** ✅ fait le 1er décembre 2026 | Les 12 activités dont la prémisse est fausse : liste « haute » de l'inventaire ci-dessous, dont `AICodeReview` du prologue et la revue OWASP simulée, dont les revues « IA » figées ne représentent plus un modèle actuel | ~1 jour |
| **2. Passages hors composants** ✅ fait le 1er décembre 2026 | Environ 35 phrases datées, listées à la fin de l'inventaire : titres « L'IA génère… », TeacherNote, glossaire (entrée « Agent IA »), décomptes | ~½ jour |
| **3. Priorités moyennes** ✅ fait le 1er décembre 2026 | 21 activités à reformuler partiellement, en général un `verify` ou un `audit` qui devient `prove` ou `specify` | ~1 jour |
| **4. Niveaux** ✅ fait le 1er décembre 2026 | 6 activités dont le niveau ne correspond pas au semestre, listées dans le bilan de l'inventaire | ~1 h |
| **5. Composants** ✅ fait le 1er décembre 2026 | `AICodeReview` : remplacer la « revue IA » figée par une revue lancée par l'étudiant avec un modèle actuel, ou la présenter comme « une revue humaine type ». `PromptLab` : passer de critères de formulation (« mentionne `<button>` ») à des critères d'acceptation vérifiables | ~½ jour |
| **6. Évaluation** | Décliner la nouvelle pondération dans les barèmes des TeacherNote et des exercices du livre, y compris l'examen sur machine du S2 dans `docs/enseignant/` | à voir avec l'équipe |

## Également fait (1er décembre 2026)

- Les 12 priorités hautes sont réécrites (marquées ✅ dans l'inventaire). `AICodeReview` accepte
  `reviewSource="reference"` : la revue affichée est présentée comme une revue type, fixe, à comparer
  avec celle d'un modèle actuel, et chaque constat appelle une preuve.

- Passages datés hors composants corrigés (accueil, carte, philosophie, bandeaux, glossaire, S2
  responsive et TypeScript, `rapport.md` du chapitre Git, Server Actions, agents en stage, charte
  `AGENTS.md` et barème du projet intégrateur, veille, soutenance) ; les passages marqués « garder »
  dans l'inventaire sont restés tels quels. Les 6 niveaux d'activité sont réalignés sur leur
  semestre.

- Les 21 priorités moyennes sont réécrites (marquées ✅) ; `PromptLab` devient un atelier de
  spécification (critères d'acceptation vérifiables au lieu de critères de formulation).
- Reste : décliner la nouvelle pondération dans les barèmes des TD et TP hors site (lot 6), et
  relire les priorités basses à l'occasion (gardées telles quelles).

## Décisions prises (1er décembre 2026)

- **Encadré « Ce livre en est un exemple » (prologue) : gardé.** Transparence avant tout : le livre
  dit qu'il a été en grande partie rédigé et relu avec des agents, et ce que les relectures ont
  trouvé.
- **Pas d'interdiction, y compris au S1 :** on part du principe qu'un apprenant veut apprendre. Le
  livre conseille et explique pourquoi (écrire soi-même, prédire avant de demander), il n'interdit
  pas. Les activités sont rédigées en conséquence : jamais « interdit de… », toujours « voici ce que
  vous y gagnez ». L'évaluation, elle, porte sur ce que l'étudiant sait faire seul (oral,
  modification en direct, preuves, journal).

## Décisions à prendre

- **Journal de décisions noté :** il suppose un format commun (modèle de fichier à fournir dans les
  dépôts de TP).

## Annexe — Inventaire des activités et mises en garde IA

Périmètre : `src/content/docs/**/*.mdx` (aucun texte d'activité IA dans `src/code/*.ts` : ces fichiers ne contiennent que le code audité par `AICodeReview`). Chemins courts relatifs à `src/content/docs/`, avec le numéro de ligne de la balise.

### Bilan chiffré

- **56 composants** : 50 `<LLMActivity>`, 3 `<LLMWarning>`, 2 `<AICodeReview>`, 1 `<PromptLab>`. Une activité (`00-prologue/04-apprendre-avec-ia.mdx:125`) est listée mais pas traitée, car elle est réécrite à part. **55 éléments évalués.**
- Toutes les sections titrées « Vérifier … généré » (10) contiennent une `LLMActivity` : elles sont comptées dans ces lignes, pas en double.
- **Priorités** : haute **12**, moyenne **21**, basse (garder, retouche légère) **22**.
- **Prémisse encore valable ?** oui 21, en partie 23, non 11.
- **Types actuels** (55 évalués) : verify 19, audit 18, debug 3, prompt 3, compare 3, workflow 3, LLMWarning 3, AICodeReview 2, PromptLab 1.
- **Types proposés** : prove **21**, specify **11**, predict **9**, explain **4**, types conservés **10** (compare 4, audit 3, debug 2, workflow 1).
- **Correspondance des types actuels vers les types proposés** :
  - verify (19) : prove 10, predict 6, specify 2, explain 1
  - audit (18) : prove 8, specify 6, audit conservé 2, predict 1, compare 1
  - debug (3) : debug conservé 2, predict 1
  - prompt (3) : predict 1, specify 1, explain 1
  - compare (3) : compare conservé 3
  - workflow (3) : workflow conservé 1, specify 1, prove 1
  - LLMWarning (3) : explain 2, prove 1
  - AICodeReview (2) : prove (avec audit) 1, audit conservé 1
  - PromptLab (1) : specify 1
- **Motif dominant des priorités hautes** : une liste de défauts que « l'IA va produire » (accessibilité oubliée, `transition: all`, bcrypt absent, tri faux, revue simulée qui rate la SSRF). Un modèle récent ne les produit plus. L'activité tombe alors à plat (« Comptez les critères ratés. Vous serez surpris ») ou enseigne un fait faux sur l'IA.
- **Niveaux à réaligner sur la nouvelle échelle** (le niveau suit le semestre) :
  - `03-front-moderne/07-heberger-un-service/02-nom-de-domaine` est en guided au S3 : passer en collaborative.
  - `04-specialisation/03-deploiement/01-serveur-web`, `02-deploiement` et `05-vers-le-stage/01-travailler-en-agile` sont en collaborative au S4 : passer en professional.
  - `03-front-moderne/...` : rien à changer, tout est en collaborative.
  - `05-autonomie-professionnelle/03-cybersecurite/04-ci-cd`, `05-docker` et `06-surveiller-en-production` sont en professional au S5 : expert serait cohérent.

### Prologue

| Page | Titre | Type/niveau actuels | Prémisse encore valable ? | Transformation proposée | Priorité |
|---|---|---|---|---|---|
| ✅ **Fait**  00-prologue/01-comment-utiliser:110 | L'IA a-t-elle raison ? | verify / discovery | non : un modèle récent répond juste et mentionne `alt` spontanément | **predict** : « Avant de demander, écrivez votre réponse : faut-il fermer `<img>` ? Quels attributs sont indispensables ? Posez ensuite la question à l'IA, puis expliquez chaque écart en le prouvant dans le playground ou sur MDN. » | haute |
| ✅ **Fait**  00-prologue/01-comment-utiliser:132 | PromptLab (bouton accessible, transition 0,3 s) | PromptLab | en partie : préciser `<button>` ou l'accessibilité n'est plus nécessaire, les critères d'acceptation le restent | **specify** : « Rédigez la demande sous forme de critères vérifiables (focus visible, contraste ≥ 4,5:1, propriété animée nommée, 0,3 s, `prefers-reduced-motion`), puis jugez le bouton obtenu critère par critère. » Remplacer les critères « Mentionne `<button>` » par des critères testables. | moyenne |
| ✅ **Fait**  00-prologue/01-comment-utiliser:152 | LLMWarning formulaire | LLMWarning | non : le formulaire généré sera le plus souvent accessible ; le vrai risque est de ne rien apprendre | **explain** : « Un LLM vous donnera probablement un formulaire correct. Si vous ne l'avez pas écrit, vous ne saurez ni dire pourquoi il l'est, ni le modifier. Écrivez-le d'abord, puis expliquez-le sans aide. » | haute |
| ✅ **Fait**  00-prologue/01-comment-utiliser:182 | Audit : formulaire de contact | AICodeReview | en partie : l'audit humain reste formateur, mais la `llmReview` simulée (qui rate le double envoi et le Content-Type) ne représente plus un modèle actuel | **audit + prove** : garder l'audit d'abord à la main. Remplacer la revue figée par « lancez la revue d'un modèle actuel et notez ce qu'il trouve ». Pour le double envoi, écrire la vérification qui le prouve (onglet Réseau : deux requêtes). Revoir les drapeaux `llmCatches` et la phrase d'introduction « Vous découvrirez ce que l'IA rate ». | haute |
| ✅ **Fait (1er décembre 2026)**  00-prologue/04-apprendre-avec-ia:125 | Votre première activité IA | verify / discovery | (non traité, page réécrite à part) | — | — |

### S1 (01-fondations)

| Page | Titre | Type/niveau actuels | Prémisse encore valable ? | Transformation proposée | Priorité |
|---|---|---|---|---|---|
| ✅ **Fait**  01-fondations/01-comment-fonctionne-le-web/03-devtools:234 | L'IA a-t-elle raison ? (DOM vs source) | verify / discovery | en partie : l'IA aura raison ; la vérification dans les DevTools reste excellente | **predict** : « Écrivez votre propre définition du DOM et du HTML source, puis demandez à l'IA. Prouvez ensuite la différence vous-même : modifiez un élément dans Elements et comparez avec `Ctrl+U`. » | moyenne |
| 01-fondations/01-comment-fonctionne-le-web/04-git-premiers-pas:230 | Faire expliquer une erreur, puis vérifier | debug / discovery | oui : ne pas taper une commande proposée sans la comprendre reste le bon réflexe | **debug conservé** : ajouter une étape predict avant la question (« écrivez votre hypothèse après `git status` »). | basse |
| ✅ **Fait**  01-fondations/02-html-semantique/02-accessibilite:401 | Vérifier une affirmation de l'IA (img) | verify / discovery | non : même question qu'au prologue ; l'IA mentionnera `alt` | **predict** : « Rédigez l'`alt` de trois images de la page d'exercice (décorative, informative, image-lien). Demandez ensuite à l'IA et justifiez chaque écart : seul vous savez ce que l'image apporte dans *cette* page. » | haute |
| 01-fondations/04-javascript-premiers-pas/05-algorithmes-pas-a-pas:375 | L'IA a une solution : la comprenez-vous ? | verify / discovery | oui : tracer à la main et le cas `[50, 50, 10]` ambigu restent pertinents | **predict** : « Écrivez d'abord votre pseudo-code et décidez ce que doit renvoyer `[50, 50, 10]`. Ensuite seulement, demandez à l'IA, tracez sa version et comparez. » | basse |
| ✅ **Fait**  01-fondations/04-javascript-premiers-pas/07-premiers-evenements:320 | Un bouton « Afficher l'aide » écrit par une IA | verify / discovery | non : `<button>`, `aria-expanded` et `hidden` seront presque toujours présents | **explain** : « Écrivez le bouton vous-même, puis comparez avec la version de l'IA. Enfin, sans IA et devant un camarade, modifiez la version retenue en direct (fermer avec Échap, deuxième panneau). » | haute |

### S2 (02-integration-maitrisee)

| Page | Titre | Type/niveau actuels | Prémisse encore valable ? | Transformation proposée | Priorité |
|---|---|---|---|---|---|
| ✅ **Fait**  02-integration-maitrisee/01-css-avance/02-animations:153 | LLMWarning `transition: all` | LLMWarning | non : erreur de débutant rarement produite par un modèle récent | **prove** : « Faites générer une animation, puis prouvez dans l'onglet Performance qu'elle n'anime que `transform` et `opacity`, et qu'elle respecte `prefers-reduced-motion`. Si vous ne savez pas lire ce profil, l'IA ne peut pas le faire pour vous. » | haute |
| ✅ **Fait**  02-integration-maitrisee/02-typescript/04-typescript-dans-le-navigateur:405 | Repérer les any et les as qui mentent | audit / guided | en partie : l'exercice est bon, mais le code attribué à « une IA » (l. 390) ne ressemble plus à ce qu'elle produit | **prove** : présenter le code comme du code hérité. « Retirez les `any` un à un et montrez l'erreur que `tsc` signale alors ; écrivez une donnée de test (`name` absent) qui fait échouer l'affichage. » Garder la phrase sur l'IA qui ajoute des `as` pour « faire compiler », vraie surtout pour un agent pressé. | moyenne |
| ✅ **Fait (1er décembre 2026)**  02-integration-maitrisee/03-js-evenementiel/01-event-state-render:365 | LLMWarning menu interactif | LLMWarning | en partie : « il mélangera probablement » est daté ; « vous n'aurez rien appris » reste vrai | **explain** : « Même si l'IA sépare proprement état et rendu, vous n'apprenez le pattern qu'en l'écrivant. Écrivez le menu, puis expliquez à voix haute où vit l'état et qui déclenche le rendu. » | moyenne |
| ✅ **Fait**  02-integration-maitrisee/03-js-evenementiel/04-api-fetch:339 | Debug assisté par IA | debug / guided | en partie : le `catch` vide est rare ; le risque réel est une correction appliquée sans comprendre, ou à côté du contexte (CORS, serveur) | **predict** : « Avant de coller l'erreur, écrivez votre hypothèse (réseau, CORS, statut HTTP, JSON) à partir de l'onglet Réseau. Comparez avec l'explication de l'IA, puis prouvez la cause dans l'onglet Réseau avant d'appliquer quoi que ce soit. » | moyenne |
| ✅ **Fait**  02-integration-maitrisee/04-algorithmique/02-trier:218 | Faire écrire un tri par l'IA, puis le casser | verify / guided | non : le tri généré sera correct ; l'indice `j > 0` suppose un bug qui n'y sera pas | **prove** : « Écrivez d'abord vos `console.assert` (vide, un élément, ex aequo, déjà trié, ordre inverse). Exécutez-les sur la version de l'IA et sur la vôtre. Introduisez ensuite vous-même `j > 0` et montrez que vos tests l'attrapent. » | haute |
| 02-integration-maitrisee/04-algorithmique/04-resoudre-un-probleme:314 | Les cas limites : vous d'abord, l'IA ensuite | verify / guided | oui : vos décisions locales (pages à partir de 1) et des attendus recalculés, c'est exactement le bon geste | **predict** (changer seulement le type) : consigne inchangée. | basse |
| 02-integration-maitrisee/05-outils-workflow/02-collaboratif:280 | Un bon message de commit avec l'IA | prompt / guided | en partie : le message sera propre, mais le *pourquoi* n'est pas dans le diff | **predict** : « Écrivez votre message avant de montrer le diff. Comparez avec celui de l'IA : qu'a-t-elle deviné du pourquoi, et qu'a-t-elle inventé ? Si le diff mélange deux sujets, découpez-le en deux commits. » | basse |
| ✅ **Fait**  02-integration-maitrisee/05-outils-workflow/03-accessibilite:304 | Le LLM oublie l'accessibilité (section « L'IA rate l'accessibilité ») | audit / guided | non : « Comptez les critères ratés. Vous serez surpris » ; il y en aura souvent zéro | **prove** : « Faites générer un formulaire de contact, puis prouvez sa conformité : axe DevTools, Lighthouse, parcours au clavier seul, lecteur d'écran sur un message d'erreur. Notez ce que seul le test manuel établit. » Renommer la section (« Prouver l'accessibilité d'un code généré »). | haute |

### S3 (03-front-moderne)

| Page | Titre | Type/niveau actuels | Prémisse encore valable ? | Transformation proposée | Priorité |
|---|---|---|---|---|---|
| 03-front-moderne/01-penser-en-composants/01-decomposer:294 | Deux décompositions, une discussion | compare / collaborative | oui : comparer deux arbres argumentés reste formateur, et la sur-décomposition reste possible | **compare conservé** : préciser que l'arbre de l'étudiant est écrit et figé *avant* la demande. | basse |
| ✅ **Fait**  03-front-moderne/01-penser-en-composants/02-props-etat-cycle:320 | Chaque effet doit se justifier | audit / collaborative | en partie : un composant généré aura rarement des effets inutiles ; le classement par l'IA elle-même est peu probant | **predict** : « Classez vous-même chaque `useEffect` (synchronisation externe ou calcul déguisé) avant de demander. Comparez, puis prouvez que chaque effet conservé résiste au double montage de StrictMode (compteur dans la console). » | moyenne |
| 03-front-moderne/01-penser-en-composants/03-communication:272 | Où doit vivre cet état ? | debug / collaborative | oui : l'étudiant propose sa correction d'abord ; la sur-ingénierie (Context, store) reste un vrai risque | **debug conservé** (c'est déjà un predict) : consigne inchangée. | basse |
| 03-front-moderne/02-du-vanilla-aux-frameworks/04-etat-global:346 | Brief technique pour le LLM | prompt / collaborative | oui : c'est déjà une spécification | **specify** : « Complétez le brief par vos contraintes (pas de nouvelle dépendance, taille de l'application) et par trois critères d'acceptation. Jugez ensuite la recommandation de l'IA contre ces critères. » | basse |
| ✅ **Fait**  03-front-moderne/03-serveur-et-donnees/03-au-dela-rest:254 | Vérifier une Server Action générée | verify / collaborative | en partie : la validation sera souvent présente ; « qui a le droit » dépend du projet, et l'API Next.js évolue vite | **specify** : « Avant de demander, écrivez qui peut appeler l'action, les validations et les messages d'erreur attendus. Puis prouvez avec un POST forgé, sans session (`curl` ou onglet Réseau), et vérifiez l'API dans la documentation de *votre* version de Next.js. » | moyenne |
| 03-front-moderne/04-structures-et-complexite/01-structures-de-donnees:352 | Quelle structure pour ce besoin ? | verify / collaborative | oui : les besoins de *votre* projet sont un contexte local que l'IA ignore | **predict** : « Choisissez et justifiez votre structure pour chaque besoin *avant* de demander, puis argumentez chaque désaccord. » | basse |
| 03-front-moderne/04-structures-et-complexite/02-complexite:296 | L'IA annonce, la mesure tranche | verify / collaborative | oui : c'est exactement le geste « prouver » | **prove** (changer seulement le type) : consigne inchangée. | basse |
| ✅ **Fait**  03-front-moderne/04-structures-et-complexite/03-memoisation-et-cache:364 | Auditer un cache écrit par l'IA | audit / collaborative | non : « Corrigez un des défauts trouvés » suppose des défauts qu'un modèle récent évite si on les lui nomme | **specify** : « Écrivez d'abord les exigences (TTL, taille maximale, déduplication des appels simultanés, erreurs non mises en cache, invalidation) et un test par exigence dans le playground (compteur de requêtes). Faites passer ces tests au code généré. » | haute |
| 03-front-moderne/05-patterns-de-conception/01-pourquoi-des-patterns:368 | L'IA a-t-elle sur-conçu ? | audit / collaborative | oui : une demande qui réclame un pattern en obtient un ; la sur-ingénierie reste l'erreur typique | **audit conservé** : consigne inchangée (déjà predict à l'étape 2). | basse |
| 03-front-moderne/05-patterns-de-conception/02-patterns-de-creation:382 | Trois patterns pour un formulaire de contact ? | compare / collaborative | oui : même logique de sur-ingénierie induite, et la comparaison avant/après est concrète | **compare conservé**. | basse |
| ✅ **Fait**  03-front-moderne/05-patterns-de-conception/03-patterns-de-structure:414 | Un cache écrit par l'IA | verify / collaborative | en partie : les trois cas testés sont bons ; « a-t-elle créé un `CacheManager` ? » est spéculatif ; doublon avec la memoïsation | **prove** : « Écrivez les trois tests (parallèle, échec puis succès, clés distinctes) *avant* de demander, exécutez-les sur le code généré, puis vérifiez la signature (empilable ou non). » | moyenne |
| 03-front-moderne/05-patterns-de-conception/04-patterns-de-comportement:356 | Chasser les patterns dans une vraie bibliothèque | verify / collaborative | oui : vérifier des citations de lignes vise un défaut actuel (références inventées) | **prove** (changer seulement le type) : consigne inchangée. | basse |
| 03-front-moderne/05-patterns-de-conception/05-patterns-du-web:406 | Faire identifier, puis vérifier | compare / collaborative | oui : vérification dans le code réel, puis arbitrage coût/gain d'une refactorisation | **compare conservé**. | basse |
| 03-front-moderne/06-visualiser-des-donnees/01-des-donnees-aux-indicateurs:367 | Mettre à l'épreuve un nettoyage de données généré | verify / collaborative | oui : les données françaises (« 1 234,5 », « n.d. ») sont des contraintes locales non écrites | **prove** : passer l'écriture des `console.assert` *avant* la demande (aujourd'hui elle vient après). | basse |
| ✅ **Fait**  03-front-moderne/06-visualiser-des-donnees/02-graphiques-interactifs:313 | Faire générer un graphique, puis vérifier… | verify / collaborative | en partie : l'échelle et l'accessibilité seront souvent justes ; les mesures demandées restent excellentes | **prove** : « Écrivez d'abord votre grille (critère, mesure qui le prouve), puis appliquez-la au graphique généré. Le livrable compte les critères *prouvés*, pas les défauts trouvés. » | moyenne |
| ✅ **Fait**  03-front-moderne/07-heberger-un-service/01-installer-un-service:371 | Auditer un wp-config.php et un .htaccess « optimisés » | audit / collaborative | en partie : les `777` et les sels figés deviennent rares ; les contraintes du mutualisé restent ignorées | **specify** : « Décrivez à l'IA votre hébergement réel (modules Apache, version PHP, accès). Exigez une source pour chaque directive, puis prouvez chaque gain sur le sous-domaine de test (`curl -I`, onglet Réseau). » | moyenne |
| 03-front-moderne/07-heberger-un-service/02-nom-de-domaine:352 | Vérifier les enregistrements DNS proposés par une IA | verify / guided | oui : les valeurs propres au prestataire (DKIM, codes) ne peuvent pas venir de l'IA | **prove** : consigne inchangée (simulateur puis `dig`) ; passer le niveau en collaborative. | basse |

### S4 (04-specialisation)

| Page | Titre | Type/niveau actuels | Prémisse encore valable ? | Transformation proposée | Priorité |
|---|---|---|---|---|---|
| ✅ **Fait**  04-specialisation/01-front-profondeur/03-tests:282 | Évaluer des tests générés par IA | audit / professional | en partie : les cas limites seront couverts ; un test qui reprend le comportement du code, bug compris (l. 293), reste un vrai piège | **prove** : « Écrivez les valeurs attendues à partir de la règle métier. Puis introduisez trois bugs volontaires (mutation) et comptez combien les tests générés en attrapent. » | moyenne |
| ✅ **Fait (1er décembre 2026)**  04-specialisation/02-back-profondeur/02-authentification:219 | Auditer du code auth généré par IA (section « L'IA génère du code auth vulnérable ») | audit / professional | non : bcrypt, secret en variable d'environnement et cookie HttpOnly seront présents | **specify** : « Rédigez la spécification de sécurité du login de *votre* projet (stockage du jeton, durée, révocation, limitation des essais, messages d'échec). Faites implémenter par un agent, puis jugez le résultat point par point avec une preuve (attributs du cookie dans les DevTools, 20 essais `curl` successifs). » Renommer la section. | haute |
| ✅ **Fait**  04-specialisation/02-back-profondeur/04-securite:265 | Trouver les failles dans du code généré | audit / professional | non : la check-list (bcrypt, Helmet, HttpOnly) sera remplie par défaut | **prove** : « Écrivez les tests d'attaque et exécutez-les contre le code généré : injection dans le champ email, force brute, `curl -I` pour les en-têtes, `grep` des journaux pour un mot de passe. Notez ce que seul le test a établi. » | haute |
| ✅ **Fait**  04-specialisation/03-deploiement/01-serveur-web:434 | Auditer un .htaccess généré par une IA | audit / collaborative | en partie : les chaînes de redirection et le cache d'`index.html` restent des pièges ; d'autres points (`<Directory>`) deviennent rares | **prove** : « Pour chaque exigence (HTTPS, sans www, routes profondes, cache), écrivez la commande `curl -I` et le résultat attendu, puis exécutez-les sur l'hébergement de TP. » Passer le niveau en professional. | moyenne |
| ✅ **Fait**  04-specialisation/03-deploiement/02-deploiement:522 | Auditer un script de déploiement généré par une IA | audit / collaborative | en partie : `set -euo pipefail` sera là ; `--delete` sur une variable vide et les secrets restent dangereux | **specify** : « Écrivez la spécification (arrêt sur erreur, aucun secret dans le script, essai à blanc d'abord, vérification en ligne), puis exécutez d'abord en `--dry-run`. Si un agent l'exécute, listez les commandes qu'il a le droit de lancer. » Passer le niveau en professional. | moyenne |
| ✅ **Fait**  04-specialisation/04-dispositifs-interactifs/01-mini-jeu-canvas:318 | Relire un mini-jeu Canvas écrit par une IA | verify / professional | en partie : `requestAnimationFrame` sera là ; AZERTY, onglet caché et son bloqué restent des contraintes locales souvent ignorées | **specify** : « Transformez la grille en critères d'acceptation donnés *avec* la demande (AZERTY, pause à l'onglet caché, `prefers-reduced-motion`, score dans le DOM), puis testez chacun en vrai. » | moyenne |
| 04-specialisation/04-dispositifs-interactifs/02-entrees-et-capteurs:345 | Relire un contrôle par inclinaison écrit par une IA | verify / professional | oui : seul un vrai téléphone (permission iOS, HTTPS, paysage) tranche | **prove** : consigne inchangée, en mettant le test sur appareil en tête. | basse |
| 04-specialisation/04-dispositifs-interactifs/03-premiers-pas-en-3d:251 | Relire une sélection par lancer de rayon | verify / professional | oui : `innerWidth` contre le rectangle du canvas et l'API selon la version restent pertinents ; le test du canvas décalé est une vraie preuve | **prove** (changer seulement le type) : consigne inchangée. | basse |
| 04-specialisation/05-vers-le-stage/01-travailler-en-agile:338 | Auditer un backlog généré par une IA | audit / collaborative | oui : les estimations sans contexte d'équipe n'ont pas de valeur ; c'est un contexte local | **specify** : « Écrivez d'abord le récit de référence et deux critères Given/When/Then, puis auditez le backlog généré contre eux. » Passer le niveau en professional. | basse |
| ✅ **Fait**  04-specialisation/05-vers-le-stage/02-arriver-sur-un-projet:319 | Cartographier un dépôt inconnu avec une IA | workflow / professional | en partie : un agent qui lit le dépôt se trompe peu sur les noms de fichiers ; les risques sont désormais les commandes lancées et le contenu lu | **workflow conservé (supervision d'agent)** : « Faites cartographier le dépôt par un agent en lecture seule. Relevez chaque commande qu'il a exécutée, vérifiez chaque affirmation, et notez ce qu'il ne pouvait pas savoir (conventions d'équipe, raisons historiques). » Ajouter : un README peut contenir des instructions adressées à l'agent. | moyenne |

### S5 (05-autonomie-professionnelle)

| Page | Titre | Type/niveau actuels | Prémisse encore valable ? | Transformation proposée | Priorité |
|---|---|---|---|---|---|
| ✅ **Fait**  05-autonomie-professionnelle/01-front-avance/03-accessibilite-avancee:221 | LLM vs axe-core — qui trouve quoi ? | audit / expert | en partie : « le LLM rate les contrastes exacts » ne tient plus pour un agent qui lance axe | **compare** : « Comparez trois sources sur la même page : axe, un agent qui peut lancer axe, et votre test au lecteur d'écran. Pour chaque problème, dites qui l'a trouvé et avec quelle preuve. Décidez ensuite ce qui bloque la mise en ligne. » | moyenne |
| 05-autonomie-professionnelle/01-front-avance/05-graphismes-interactifs:326 | Auditer une scène Three.js générée par une IA | audit / expert | oui : les API récentes ou périmées et la version importée restent un point faible ; `renderer.info.memory` est une vraie preuve | **prove** : consigne inchangée, avec la mesure de fuite en critère principal. | basse |
| ✅ **Fait**  05-autonomie-professionnelle/03-cybersecurite/01-owasp:307 | Audit OWASP : connexion, factures, avatar | AICodeReview | non : la `llmReview` simulée rate la SSRF et le `res.json(utilisateur)`, qu'un modèle actuel repère | **audit conservé** : garder l'audit à la main d'abord. Remplacer la revue figée par la revue réelle d'un modèle actuel, puis exiger une requête qui prouve chaque constat retenu. Réécrire le paragraphe l. 325-328. | haute |
| ✅ **Fait**  05-autonomie-professionnelle/03-cybersecurite/01-owasp:376 | Audit OWASP complet | audit / expert | en partie : « pourquoi elle a manqué les vôtres » suppose qu'elle en manque | **prove** : « Inventaire personnel, puis audit par un agent. Pour chaque constat (le vôtre ou le sien), une preuve (`npm audit`, requête, test). Décidez enfin ce que vous corrigez avant la livraison et le risque que vous acceptez, signé. » | moyenne |
| 05-autonomie-professionnelle/03-cybersecurite/04-ci-cd:655 | Auditer un workflow écrit par une IA | audit / professional | oui : versions d'actions, `permissions` et actions tierces restent des points faibles réels | **audit conservé** : ajouter l'épinglage par SHA et l'injection via `${{ github.event.* }}` dans `run` ; passer le niveau en expert. | basse |
| ✅ **Fait**  05-autonomie-professionnelle/03-cybersecurite/05-docker:639 | Auditer un compose.yaml généré par une IA | audit / professional | en partie : la clé `version:` et `latest` disparaissent ; les ports publiés et les secrets restent à prouver | **specify** : « Écrivez les exigences de production, puis prouvez-les : `docker compose config`, ports réellement exposés (`docker compose ps`), données conservées après `down` puis `up`. » | moyenne |
| ✅ **Fait**  05-autonomie-professionnelle/03-cybersecurite/06-surveiller-en-production:534 | Auditer un middleware de journalisation | audit / professional | en partie : un modèle récent masque souvent `Authorization` ; ce qu'il juge sensible dans *vos* données reste à vérifier | **prove** : « Envoyez une requête avec `Authorization`, un cookie et un mot de passe dans le corps, puis montrez par `grep` sur les journaux qu'aucune de ces valeurs n'y figure. Mesurez la durée d'une requête avec et sans le middleware. » | moyenne |
| ✅ **Fait**  05-autonomie-professionnelle/04-projet-integrateur/01-idee-deploiement:212 | Quand utiliser (et ne pas utiliser) le LLM | workflow / expert | en partie : « pas pour la sécurité critique » est daté ; rien sur les agents (commandes, secrets, paquets) | **specify** : « Rédigez la charte d'usage d'agent de votre projet : tâches déléguées, commandes autorisées, secrets hors de portée, validation de tout nouveau paquet, taille maximale d'un diff. Chaque PR d'agent est relue et défendue par vous à l'oral. » | moyenne |
| ✅ **Fait**  05-autonomie-professionnelle/04-projet-integrateur/02-documentation:218 | README et JSDoc assistés | workflow / expert | en partie : un agent qui lit le dépôt invente moins ; un README périmé et un *pourquoi* absent restent les vrais risques | **prove** : « Test du nouvel arrivant : un camarade suit le README sur un clone neuf. Chaque commande doit fonctionner, chaque écart est corrigé. » | moyenne |
| 05-autonomie-professionnelle/04-projet-integrateur/03-veille:160 | Vérifier une synthèse de veille | verify / expert | oui : faits récents et sources inventées sont les erreurs actuelles | **prove** (changer seulement le type) : consigne inchangée. | basse |
| 05-autonomie-professionnelle/04-projet-integrateur/04-soutenance:326 | Un jury d'entraînement exigeant | prompt / expert | oui : répondre seul, à voix haute, avant toute aide, c'est le geste visé | **explain** (changer seulement le type) : consigne inchangée. | basse |

### Annexes

Aucun composant IA dans `annexes/`. Les passages à corriger sont listés ci-dessous.

### Autres passages datés (hors composants)

| Emplacement | Ce qui est affirmé | Correction suggérée |
|---|---|---|
| index.mdx:63-65 | « intégration progressive des LLM en 5 niveaux » | Garder l'idée ; nommer la progression de supervision (comprendre, vérifier, prouver, spécifier, décider). |
| index.mdx:74 | « 36 activités IA » | Chiffre faux (50 `LLMActivity`, 56 composants) : le mettre à jour après la refonte. |
| annexes/mapping-ac-chapitres.mdx:77 | « 50 activités LLM distribuées » | Mettre à jour avec le nouveau total, voire la répartition par geste. |
| 00-prologue/01-comment-utiliser.mdx:105-108 | « Chaque activité IA est identifiée par son niveau » | Présenter les quatre gestes (predict, prove, specify, explain) en plus des niveaux. |
| 00-prologue/01-comment-utiliser.mdx:177-180 | « Vous découvrirez ce que l'IA rate » | « Auditez d'abord, puis comparez avec un modèle réel : ce qui compte, c'est la preuve de chaque constat, pas le score contre l'IA. » |
| 00-prologue/01-comment-utiliser.mdx:147-150 | « Quand l'utilisation d'un LLM risque de nuire à votre apprentissage » | Garder ; préciser que le risque principal est un code qui marche et qu'on n'a pas compris. |
| 00-prologue/02-philosophie-pedagogique.mdx:60-68 | Niveaux « Découverte (S1, l'IA explique) » à « Expert (S5, vous savez quand NE PAS l'utiliser) » | Reprendre les nouveaux intitulés S1-S5 et le principe « l'IA produit souvent du code correct : vous devez savoir le prouver ». |
| 00-prologue/02-philosophie-pedagogique.mdx:133-137 | « Sur les LLM : ni interdiction ni laisser-faire » | Garder ; ajouter qu'avec des modèles fiables, le risque devient de ne rien apprendre quand ça marche. |
| 00-prologue/03-carte-du-parcours.mdx:66-76 | Tableau : « L'IA explique / aide au débogage / génère des squelettes / accélère, vous auditez / vous savez quand NE PAS l'utiliser » | Remplacer par la colonne « ce que vous savez vérifier seul » : comprendre avant de demander, vérifier par l'exécution, prouver par les tests, spécifier et superviser un agent, décider et répondre du résultat. |
| 01-fondations/index.mdx:71-72 | « Niveau IA : Découverte. Jamais pour écrire du code à votre place » | « Comprendre avant de demander : écrivez votre réponse d'abord, puis comparez. » |
| 02-integration-maitrisee/index.mdx:78-79 | « Niveau IA : Encadré. Pas (encore) pour générer du code complet » | Le nom « Encadré » n'existe nulle part ailleurs. Remplacer par « Vérifier par l'exécution » : tout code accepté a été exécuté et testé par vous. |
| 03-front-moderne/index.mdx:96-98 | « Niveau IA : Collaboratif. Scaffolding, exploration, génération de tests » | « Prouver par les tests : vous écrivez les tests (ou leurs attendus) avant d'accepter du code généré. » |
| 04-specialisation/index.mdx:63 | « Prompt contextuel riche… auditer chaque ligne générée » | « Spécifier et superviser un agent : besoin, contraintes, critères d'acceptation ; commandes, secrets et paquets sous contrôle ; diffs de taille relisible. » |
| 05-autonomie-professionnelle/index.mdx:59 | « sait quand NE PAS utiliser le LLM… identifier les failles » | « Décider et répondre du résultat : choisir ce qu'on délègue, accepter ou refuser un diff, défendre chaque ligne à l'oral. » |
| 02-integration-maitrisee/01-css-avance/03-responsive.mdx:340 | « `user-scalable=no` copié depuis… une réponse de LLM » | « copié depuis un vieux gabarit » (un modèle récent ne le propose plus guère). |
| 02-integration-maitrisee/02-typescript/04-typescript-dans-le-navigateur.mdx:390-391 | « Le code suivant a été généré par une IA » | « Le code suivant vient d'un projet hérité » (ce n'est plus représentatif d'un modèle récent). |
| 02-integration-maitrisee/05-outils-workflow/03-accessibilite.mdx:302 | Titre « L'IA rate l'accessibilité » | « Prouver l'accessibilité d'un code généré ». |
| 02-integration-maitrisee/05-outils-workflow/01-git.mdx:109-112 | `rapport.md` : prompts significatifs, ce qui a marché ou non | Garder ; ajouter « ce que j'avais prédit avant de demander » et, pour un agent, les commandes qu'il a exécutées. |
| 03-front-moderne/03-serveur-et-donnees/03-au-dela-rest.mdx:331-334 | « les LLM génèrent souvent du code Next.js avec Server Actions » | Garder ; ajouter le vrai risque : une API récente qui change entre versions, et des droits d'appel qui dépendent du projet. |
| ✅ **Fait (1er décembre 2026)**  04-specialisation/02-back-profondeur/02-authentification.mdx:217 | Titre « L'IA génère du code auth vulnérable » | « Spécifier et prouver la sécurité d'un login » (prémisse fausse avec un modèle récent). |
| 04-specialisation/01-front-profondeur/03-tests.mdx:293-298 | Tests générés qui protègent le bug | Toujours vrai : garder tel quel. |
| 04-specialisation/05-vers-le-stage/02-arriver-sur-un-projet.mdx:243-268 | Confidentialité : code collé dans un assistant public | Garder ; ajouter les agents : accès aux fichiers et au `.env` du poste, commandes exécutées, paquets installés, instructions cachées dans un contenu lu (injection de prompt). |
| 05-autonomie-professionnelle/03-cybersecurite/01-owasp.mdx:301-305 | « comparez avec la revue d'une IA typique » | « avec la revue d'un modèle actuel que vous lancez vous-même ». |
| 05-autonomie-professionnelle/03-cybersecurite/01-owasp.mdx:325-328 | « La revue de l'IA… repère les motifs connus, plus rarement… une URL vers le réseau interne » | Daté (un modèle récent voit SSRF et fuite d'empreinte). Garder seulement : « c'est un point de départ ; chaque constat se prouve, et le contexte (ce qui est interne, ce qui est sensible chez vous) reste à vous ». |
| 05-autonomie-professionnelle/04-projet-integrateur/01-idee-deploiement.mdx:210 | Titre « LLM dans votre workflow projet » | « Agents dans votre projet : charte et supervision ». |
| 05-autonomie-professionnelle/04-projet-integrateur/01-idee-deploiement.mdx:223-227 | Backlog donné à l'IA pour trouver les oublis | Toujours vrai : garder. |
| 05-autonomie-professionnelle/04-projet-integrateur/01-idee-deploiement.mdx:232-238 | Barème « Code fonctionnel /4 (LLM autorisé) », « Brief technique / rapport IA /2 » | Renommer en « Spécification et journal de supervision (agent) /2 » ; garder la modification en direct /4 comme preuve du geste explain. |
| 05-autonomie-professionnelle/04-projet-integrateur/02-documentation.mdx:229-233 et 289-290 | L'IA décrit le quoi, pas le pourquoi ; README avec scripts inexistants | Toujours vrai : garder. |
| 05-autonomie-professionnelle/04-projet-integrateur/03-veille.mdx:151-158 | Date d'entraînement, mélange de versions, API inventées | Toujours vrai : garder. Ajouter seulement les citations qui ne disent pas ce qui est annoncé, même avec recherche web. |
| 05-autonomie-professionnelle/04-projet-integrateur/04-soutenance.mdx:165-171 | Question sur l'IA en soutenance | Toujours vrai : garder ; ajouter « ce que vous avez prédit ou prouvé vous-même ». |
| annexes/glossaire.mdx:14 | « Agent IA… dangereux pour l'apprentissage » | Ajouter les risques propres aux agents : commandes exécutées, secrets accessibles, injection de prompt via le contenu lu, installation de paquets. Préciser que superviser = spécifier puis prouver. |
| annexes/glossaire.mdx:158 | « Ce livre structure leur usage en 5 niveaux progressifs » | Nommer la progression de supervision et les quatre gestes. |
| 01-fondations/04-javascript-premiers-pas/05-algorithmes-pas-a-pas.mdx:46 | Demander de l'aide à une IA avec du pseudo-code | Toujours vrai : garder (c'est déjà du specify). |
| 02-integration-maitrisee/05-outils-workflow/02-collaboratif.mdx:297-299 | « c'est vous qui approuvez la PR » | Toujours vrai : garder. |
| TeacherNote (horaires) dans 13 chapitres (ex. 04-specialisation/02-back-profondeur/02-authentification.mdx:282, 05-autonomie-professionnelle/03-cybersecurite/01-owasp.mdx:409) | « Activité LLM — x min », « audit de code généré » | Renommer d'après le nouveau geste au moment de chaque réécriture. Le temps est à revoir pour predict et explain, qui prennent plus longtemps. |
