# Veille offres d'emploi et IA — décembre 2026

> **Statut : collecte des offres non réalisée.** L'application francetravail.io utilisée n'est pas
> abonnée à l'API « Offres d'emploi v2 » (scope refusé, détail plus bas). Ce rapport ne contient donc
> **aucune proportion d'offres mesurée**. Ce qui est mesuré : l'accès aux API et le référentiel
> métier ROME 4.0 de France Travail (fiches métier, compétences). Tout le reste est marqué
> *hypothèse*. Le protocole et le script sont prêts : dès que l'abonnement est actif, `npm run
> veille:offres` produit les tableaux prévus ici (voir [README](README.md)).

- Date de l'analyse : 20 décembre 2026
- Script : [`scripts/veille-offres-ia.mjs`](../../scripts/veille-offres-ia.mjs), méthode v1.0
- Données : [`2026-12-offres-ia.json`](2026-12-offres-ia.json) (agrégats, sans donnée personnelle)

## 1. Question

Quelles compétences liées à l'IA les recruteurs français demandent-ils aux développeurs web et aux
intégrateurs débutants (stage, alternance, CDI, CDD), et à côté de quelles compétences ? L'équipe
pédagogique veut suivre l'évolution d'une rentrée à l'autre.

## 2. Ce qui a été mesuré cette année

### 2.1 Accès aux API France Travail

| Étape | Requête | Résultat |
|---|---|---|
| Jeton OAuth2, identifiants dans le corps (`client_id`, `client_secret`) | `POST entreprise.francetravail.fr/connexion/oauth2/access_token?realm=/partenaire` | **400** `invalid_request` « Client authentication failed » : le proxy de la session injecte les identifiants dans l'en-tête `Authorization`, pas dans le corps |
| Jeton, authentification HTTP Basic, scope `api_offresdemploiv2 o2dsoffre` | idem | **400** `invalid_scope` « Unknown/invalid scope(s) » (client authentifié, scope non accordé) |
| Jeton, scope `api_rome-metiersv1 nomenclatureRome` | idem | **200**, jeton Bearer valable 25 min |
| Recherche d'offres avec ce jeton ROME | `GET api.francetravail.io/partenaire/offresdemploi/v2/offres/search?codeROME=M1805` | **403** (jeton sans le scope Offres) |
| Fiches métier ROME 4.0 | `GET api.francetravail.io/partenaire/rome-metiers/v1/metiers/metier/{code}` | **200** pour les 6 codes interrogés |

Conclusion : le blocage ne vient ni du réseau ni des identifiants, mais de l'**abonnement de
l'application** sur francetravail.io. Le remède est d'abonner l'application à l'API « Offres
d'emploi v2 » dans l'espace partenaire, sans rien changer au script. Aucun contournement n'a été
tenté.

### 2.2 Codes ROME : M1805 n'est plus le bon code

Vérification dans le référentiel ROME 4.0 (API ROME Métiers, décembre 2026) :

| Code | Métier | Appellations rattachées (extrait) | Rôle dans l'analyse |
|---|---|---|---|
| **M1855** | Développeur / Développeuse web | développeur web, **intégrateur web**, front-end, back-end, full-stack, web mobile, no code, webmaster développeur (8) | cœur du périmètre |
| **E1210** | Web designer | web designer, designer web mobile (2) | cœur du périmètre |
| M1805 | Développeur / Développeuse informatique | programmeur, analyste-programmeur, développeur IOT, systèmes embarqués… (15) | voisin, filtré sur l'intitulé |
| M1861 | Développeur / Développeuse logiciel ou d'application | développeur d'application, concepteur logiciel… (6) | voisin, filtré sur l'intitulé |
| M1837 | Développeur / Développeuse multimédia | (1) | référentiel seulement |
| M1889 | Ingénieur / Ingénieure en IA | ingénieur ML, développeur IA, **prompt engineer**, IA product manager… (8) | référentiel seulement (témoin) |

Dans le ROME 4.0, l'appellation « Développeur web » n'est plus sous M1805 : elle est sous **M1855**,
avec l'intégrateur web. Une recherche limitée à M1805 manquerait donc l'essentiel des offres du
parcours DWeb-DI.

### 2.3 L'IA dans les fiches métier du référentiel

Le référentiel décrit les métiers ; il ne mesure pas la demande des recruteurs. On compte les
compétences de chaque fiche (principales et mobilisées, dédoublonnées ; les « savoirs » incluent des
diplômes) qui contiennent un terme du dictionnaire IA (section 4).

| Code | Compétences | dont IA | Libellé(s) IA (type) | IA parmi les compétences principales | Compétences émergentes |
|---|---:|---:|---|:---:|---:|
| M1855 Développeur web | 64 | **1** | « Exploiter des solutions de Data Science ou d'Intelligence Artificielle » (macro-savoir-faire) | non | 0 |
| E1210 Web designer | 60 | **1** | « Faciliter l'intégration de solutions d'intelligence artificielle dans les projets existants » (compétence détaillée) | non | 0 |
| M1805 Développeur informatique | 57 | 2 | « Intelligence artificielle » (savoir) ; « Intégrer des outils IA/Data Science » | non | 0 |
| M1861 Développeur logiciel | 50 | 1 | « Exploiter des solutions de Data Science ou d'Intelligence Artificielle » | non | 0 |
| M1837 Développeur multimédia | 56 | 1 | « Intégrer des outils IA/Data Science » | non | 0 |
| M1889 Ingénieur en IA | 44 | **28** | évaluation de modèles, intégration en production, éthique, revue de code des développements d'IA, impact environnemental… | — | 0 |

```mermaid
xychart-beta
    title "Compétences « IA » par fiche ROME 4.0 (déc. 2026)"
    x-axis ["M1855 web", "E1210 webdesign", "M1805 info", "M1861 logiciel", "M1837 multimédia", "M1889 IA"]
    y-axis "Compétences" 0 --> 70
    bar [64, 60, 57, 50, 56, 44]
    bar [1, 1, 2, 1, 1, 28]
```

*(Barre haute : compétences de la fiche ; barre basse : compétences « IA ».)*

Compétences voisines présentes dans la fiche **M1855** (lecture manuelle des 64 libellés ; présence,
pas fréquence) :

- **parmi les 8 compétences principales** : concevoir une application web, configurer des serveurs
  et gérer le déploiement, résoudre les bugs, collaborer en équipe pluridisciplinaire, « optimiser
  les processus de qualité pour assurer la fiabilité des logiciels » ;
- **ailleurs dans la fiche** : « Tester un logiciel… », « Tester et valider les fonctionnalités »,
  « Accessibilité web », « Sécurité des applications web », « Cybersécurité », « Implémenter des
  mesures de sécurité », « Déployer le code de façon conteneurisée », « Utilisation de frameworks
  JavaScript », « CMS ».

Le dictionnaire automatique, écrit pour des offres, ne reconnaît pas « Tester un logiciel » comme
famille « tests » : pour le référentiel, la lecture manuelle fait foi.

## 3. Les 5 constats de cette année

1. **Aucune offre n'a pu être analysée** : l'application n'a pas le scope Offres d'emploi v2
   (HTTP 400 `invalid_scope` au jeton, 403 à la recherche). Le taux d'offres qui citent l'IA reste
   **inconnu** ; il ne faut citer aucun chiffre de demande issu de ce rapport.
2. **Le bon code est M1855, pas M1805.** Le ROME 4.0 rattache développeur web, intégrateur web,
   front-end, back-end et full-stack (8 appellations) à M1855 « Développeur web ». E1210 couvre le
   web design. M1805 garde 15 appellations surtout hors web (embarqué, IOT, maintenance).
3. **Dans le référentiel, l'IA est marginale pour le développeur web : 1 compétence sur 64**
   (M1855), et elle n'est pas parmi les 8 principales. Même ordre de grandeur pour E1210 (1/60),
   M1861 (1/50), M1837 (1/56) et M1805 (2/57). Aucune des six fiches n'a de compétence
   « émergente » renseignée.
4. **Les compétences IA spécialisées sont rangées dans un métier à part, M1889** : 28 compétences IA
   sur 44, et des appellations « Développeur IA » et « Prompt engineer ». Le référentiel distingue
   donc « utiliser ou intégrer des outils d'IA » (formulation des fiches web) de « concevoir des
   systèmes d'IA » (M1889).
5. **Les compétences voisines sont, elles, bien installées dans M1855** : qualité et fiabilité
   parmi les compétences principales ; tests (2 libellés), accessibilité web, sécurité des
   applications web, déploiement conteneurisé et frameworks JavaScript dans la fiche. *Hypothèse à
   vérifier sur les offres* : l'IA s'ajoute à ces compétences plutôt qu'elle ne les remplace.

Ces constats décrivent la **nomenclature officielle**, mise à jour avec retard sur le marché ; ils ne
disent rien de la fréquence réelle de l'IA dans les annonces.

## 4. Méthode (appliquée dès que l'accès aux offres est ouvert)

```mermaid
flowchart LR
    A[Jeton OAuth2<br/>client_credentials] --> B[Recherches<br/>M1855, E1210, M1805, M1861<br/>+ 4 mots-clés<br/>+ alternance]
    B --> C[Dédoublonnage<br/>par identifiant]
    C --> D[Périmètre web<br/>code ou intitulé]
    D --> E[Dictionnaire<br/>intitulé + description<br/>+ compétences]
    E --> F[Agrégats JSON<br/>contrat, expérience,<br/>mois, département]
    A --> G[Fiches ROME 4.0] --> F
```

### 4.1 Collecte

- **Recherches** (France entière, offres actives) : `codeROME` = M1855, E1210, M1805, M1861 ;
  `motsCles` = « développeur web », « intégrateur web », « front-end », « full stack » ; M1855 et
  E1210 avec `natureContrat=E2,FS` (apprentissage, professionnalisation) pour ne pas perdre
  l'alternance dans la pagination.
- **Pagination** : pages de 150, premier indice ≤ 3 000, soit 3 150 offres au plus par recherche.
  Au-delà, la recherche est découpée par type de contrat ; ce qui reste tronqué est consigné dans
  `collecte.requetes[].tronque`.
- **Quotas** : 350 ms entre deux appels, reprise sur 429 et 5xx (en-tête `Retry-After`).
- **Périmètre « web »** : code M1855 ou E1210, ou intitulé contenant web, front, full stack,
  back-end, intégrateur, webmaster, JavaScript, TypeScript, PHP, Symfony, Laravel, React, Vue,
  Angular, Node, WordPress, Drupal, UX, UI. Les offres M1805 et M1861 sans ces mots forment le
  périmètre « développement général », agrégé à part (`agregats.ensemble`).
- **Option** `--publiee-depuis 31` pour ne garder que le dernier mois et comparer des rentrées à
  fenêtre égale.

### 4.2 Dictionnaire de détection

Texte analysé : intitulé + description + libellés de compétences de l'offre, mis en minuscules et
sans accents. Les sigles **IA** et **AI** sont cherchés en majuscules dans le texte brut.
Le dictionnaire exact (expressions régulières) est recopié dans chaque JSON (`dictionnaire`).

| Famille | Termes détectés (résumé) |
|---|---|
| IA (mention générale) | `IA`, `I.A`, `AI` (majuscules), intelligence artificielle, artificial intelligence |
| IA générative | IA générative, generative AI, GenAI, ChatGPT, GPT-3/4/5/4o, Gemini, « IA gen » |
| LLM | LLM, SLM, large language model, modèle(s) de langage |
| Copilot / assistant de code | Copilot, Cursor AI / IDE, Windsurf, Codeium, Tabnine, Claude Code, Codex, assistant de code / de programmation / IA, développement assisté par IA, vibe coding |
| Agents / chatbots | agent IA / intelligent / autonome / conversationnel, AI agent, agentique, multi-agents, LangGraph, CrewAI, AutoGen, chatbot |
| Prompt engineering | prompt(s), prompting, prompt engineer |
| RAG | RAG, retrieval-augmented, base vectorielle, vector DB / store, embeddings, Pinecone, Weaviate, Qdrant, pgvector, ChromaDB |
| API et outils d'IA | OpenAI, Mistral, Anthropic, Claude, Hugging Face, LangChain, LlamaIndex, Ollama, Vertex AI, Bedrock, Vercel AI SDK, « API IA » |
| MCP | MCP, Model Context Protocol |
| ML / data science | machine learning, apprentissage automatique, deep learning, TensorFlow, PyTorch, scikit, Keras, data science, NLP, traitement du langage, computer vision, réseaux de neurones |
| *Voisines* | tests (unitaires, e2e, TDD, Jest, Vitest, PHPUnit, Cypress, Playwright…), revue de code (code review, pull/merge request), sécurité (applicative, web, OWASP, XSS, injection SQL), CI/CD (intégration continue, GitHub Actions, GitLab CI, Jenkins), accessibilité numérique (RGAA, WCAG, a11y), TypeScript, React/Next.js, Vue/Nuxt, Angular, Symfony, Laravel, Node.js/NestJS/Express, Docker/Kubernetes, cloud (AWS, Azure, GCP, Scaleway, « cloud ») |

**Indicateurs IA** (par offre) :

- *mention IA* : au moins une famille IA détectée, n'importe où ;
- *IA dans l'intitulé* ;
- *IA liée au poste* (heuristique) : la phrase qui contient le terme IA contient aussi un marqueur
  d'exigence (« maîtrise », « un plus », « connaissance »…) ou de mission (« vous intégrerez »,
  « mise en place », « utiliser »…). Sert à écarter « notre société, leader de l'IA ».

### 4.3 Ventilations

- **Contrat** : alternance (champ `alternance`, nature « apprentissage » ou « professionnalisation »,
  ou « alternance » dans l'intitulé), stage (« stage » ou « stagiaire » dans l'intitulé), CDI, CDD,
  intérim, autre — dans cet ordre de priorité.
- **Expérience** : « débutant accepté » (`experienceExige = D`), junior (≤ 2 ans demandés),
  expérimenté (> 2 ans), non précisé ; à défaut, junior/senior dans l'intitulé.
- **Mois** de création, **10 premiers départements**, **co-occurrence** (part d'offres « IA » parmi
  celles qui citent chaque compétence voisine).

### 4.4 Données personnelles

Rien n'est envoyé à l'API au-delà des critères de recherche. Le JSON publié ne contient que des
agrégats et au plus 4 extraits courts par famille ; le nom de l'entreprise sert à masquer les
extraits puis est jeté ; courriels, téléphones et liens sont remplacés. Le fichier brut (`--raw`,
hors dépôt) ne garde que l'identifiant, l'intitulé, le code ROME, la date, le type de contrat, le
département et les familles détectées. **Relire les extraits avant publication** : une marque peut
y rester sous un autre nom que la raison sociale.

## 5. Tableaux à produire (vides cette année)

Chemins dans le JSON, pour la prochaine rentrée :

| Tableau | Chemin JSON | Valeur 2026-12 |
|---|---|---|
| Volume d'offres uniques | `collecte.offresUniques` | non mesuré |
| Part des offres web citant l'IA | `agregats.web.pourcentageIA` | non mesuré |
| Part « IA liée au poste » | `agregats.web.pourcentageIAPoste` | non mesuré |
| Part par famille (IA et voisines) | `agregats.web.familles` | non mesuré |
| Stage / alternance / CDI / CDD | `agregats.web.parContrat` | non mesuré |
| Débutant / junior / expérimenté | `agregats.web.parExperience` | non mesuré |
| Co-occurrence IA × compétence voisine | `agregats.web.cooccurrenceIA` | non mesuré |
| Citations | `extraits` | aucune |
| Fiches ROME | `referentielRome` | **mesuré** (section 2.3) |

## 6. Limites

- **Pas d'offres** cette année : les constats portent sur la nomenclature, qui décrit le métier et
  évolue lentement ; elle n'est pas un indicateur de demande.
- **Couverture de France Travail** : une partie des offres de développeurs passe par d'autres
  canaux (sites spécialisés, réseaux, écoles). L'API renvoie aussi des offres de sites partenaires
  (champ `origineOffre`), sans couverture exhaustive. La couverture des **stages** est faible : un stage n'est pas un contrat de
  travail et la détection repose sur l'intitulé. *Hypothèse* : les stages seront sous-représentés.
- **Pagination** : 3 150 offres par recherche ; le découpage par contrat réduit la perte sans
  l'annuler, la troncature restante est consignée.
- **Faux positifs connus** : « IA » dans la présentation de l'entreprise ou d'un client (l'indicateur
  « liée au poste » le réduit, sans l'éliminer) ; « prompt » au sens courant ; « MCP » pour
  *Microsoft Certified Professional* ; « Mistral » (vent, nom propre) ; « Claude » (prénom) ;
  « Codex » (nom de produit ou de projet) ; « cloud » très générique ; « sécurité » restreinte à des
  expressions techniques pour éviter « sécurité de l'emploi ».
- **Faux négatifs** : formulations sans terme du dictionnaire (« outils d'aide au développement »),
  fautes de frappe, anglais non prévu ; « Cursor » seul est volontairement ignoré (propriété CSS).
- **Offres multi-diffusées** : dédoublonnage par identifiant seulement ; une même annonce publiée
  sous deux identifiants compte deux fois.
- **Comparaisons** : n'opposer deux rentrées qu'à méthode identique (`versionMethode`) et à fenêtre
  identique (`--publiee-depuis`).

## 7. Ce que cela suggère pour le livre

Ce qui découle des **mesures** de cette année :

- **4.5 Vers le stage** (4.5.1, 4.5.2) et **6.3.2 Réussir le stage de fin de cursus** : utiliser les
  bons codes et appellations (M1855, « Intégrateur web », « Développeur front-end ») dans les
  conseils de recherche d'offres sur France Travail ; M1805 seul fait rater des annonces.
- **5.6 Intégrer l'IA** (5.6.1 à 5.6.4) : la formulation du référentiel pour le développeur web est
  « exploiter » ou « intégrer » des solutions d'IA, pas les concevoir (constat 4). Le chapitre est
  cohérent avec ce cadrage ; la frontière avec M1889 peut être dite aux étudiants.
- **Compétences voisines du référentiel M1855** (constat 5), déjà couvertes : tests (**4.1.3**,
  **5.3.10**, **6.1.2**), accessibilité (**2.5.3**), sécurité (**4.3.6**), conteneurs et déploiement
  (**4.3.3**, **5.3.5**), CI/CD (**5.3.4**).

*Hypothèses*, à confirmer ou infirmer avec les offres de la prochaine rentrée :

- *H1* : la part d'offres web citant l'IA est nettement plus élevée que ce que suggère le
  référentiel (1/64), surtout sous forme d'assistants de code → **0.4 Apprendre avec l'IA** et
  **5.3.8 L'IA dans la chaîne de livraison**.
- *H2* : les mentions d'intégration d'API d'IA, de RAG et d'agents restent rares au niveau junior →
  **5.6.2** et **5.6.3** resteraient des approfondissements plutôt que des prérequis de stage.
- *H3* : les offres qui citent l'IA citent aussi plus souvent tests et revue de code (co-occurrence)
  → relier **5.3.8** à **6.1.2** et à la revue de code de **2.5.2**.
- *H4* : l'alternance cite moins l'IA que le CDI, et « débutant accepté » moins que « expérimenté ».

## 8. Pour l'an prochain

1. Abonner l'application francetravail.io à « Offres d'emploi v2 » (scope
   `api_offresdemploiv2 o2dsoffre`).
2. Lancer `npm run veille:offres -- --publiee-depuis 31` à la rentrée, puis remplir les sections 3
   et 5 d'un nouveau rapport daté (voir [README](README.md)).
3. Relire 20 offres « IA » tirées au hasard dans le fichier brut pour estimer le taux de faux
   positifs, et l'indiquer dans le rapport.
