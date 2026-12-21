# Bibliothèque du développeur web — Guide de lecture et intégration

> **Document historique (septembre 2026).** Document de conception, écrit avant le passage au PN 2027 :
> les semestres, parties et composants cités sont ceux du dépôt à cette date. Ses propositions ont été
> réalisées autrement : encadré `<CraftPrinciple>` (ni `<ProTip>` ni `<ReadingRecommendation>`), annexe
> « Les livres de l'artisan du web » (`src/content/docs/annexes/livres-artisan.mdx`), et une section
> « Patterns de conception » au S3 (3.5), alors que ce document prévoyait « pas de chapitre design
> patterns ». Index à jour des principes et de leurs chapitres : `integration-craft-principles.md` ; pages
> déplacées depuis : `src/data/chemins-deplaces.ts`.

## Philosophie

Recommander 8 livres, c'est n'en recommander aucun. Ce guide crée
un **parcours de lecture** aligné sur la progression du livre,
avec 3 niveaux de priorité clairs.

### Hiérarchie des sources

```
🏆 ESSENTIEL — Lire en priorité, principes intégrés directement dans le livre
│
├── 📗 The Pragmatic Programmer (Hunt & Thomas, 2019)
│     → LE livre fondateur. Mentalité, posture, philosophie.
│     → Intégré comme référence principale tout au long du parcours.
│
├── 📙 A Philosophy of Software Design (Ousterhout, 2018)
│     → Complémentaire et plus moderne que Clean Code.
│     → Notion centrale de "complexité" très pertinente pour le web.
│
📚 RECOMMANDÉ — Lire quand le niveau le permet
│
├── 📕 Refactoring (Fowler, 2018)
│     → Édition JS ! Directement applicable.
│     → À partir de S3 quand le code devient complexe.
│
├── 📘 Clean Code (Martin, 2008)
│     → Principes de base utiles (nommage, fonctions).
│     → Prendre avec recul : certaines règles sont trop rigides.
│
├── 📒 The Art of Readable Code (Boswell & Foucher, 2011)
│     → Le plus accessible de la liste. Idéal pour démarrer.
│     → Peut remplacer Clean Code pour un premier contact.
│
📖 POUR ALLER PLUS LOIN — Quand on veut devenir senior
│
├── 📓 Design Patterns (Gang of Four, 1994)
│     → Référence historique, mais abstraite.
│     → Pertinent à partir de S4-S5, focus sur les patterns web.
│
├── 📔 Working Effectively with Legacy Code (Feathers, 2004)
│     → Situation réelle en entreprise (alternance S4-S5).
│     → Lire les chapitres clés, pas l'intégralité.
│
└── 📗 Software Engineering at Google (Winters et al., 2020)
      → Vision industrielle à grande échelle.
      → Perspectives pour la suite de carrière (master, école d'ingé).
```

---

## Analyse détaillée par ouvrage

### 🏆 The Pragmatic Programmer — RÉFÉRENCE PRINCIPALE

**Pourquoi c'est LE livre :** Il ne parle pas de syntaxe mais de
*comment penser en développeur*. C'est un livre sur la posture
professionnelle, l'attitude face aux problèmes, et la façon de
prendre des décisions techniques. C'est exactement ce qui manque
aux formations techniques : le "méta" du métier.

**Pertinence MMI :** 10/10 — Applicable immédiatement, quel que soit
le langage ou le framework.

**Principes intégrés dans le livre (par ordre d'apparition) :**

| # | Principe | Tip# | Partie | Chapitre cible |
|---|---|---|---|---|
| 1 | Care About Your Craft | 1 | Prologue | Philosophie pédagogique |
| 2 | Think! About Your Work | 2 | Prologue | Apprendre avec l'IA |
| 3 | You Have Agency | 3 | 1 | Introduction Partie 1 |
| 4 | DRY — Don't Repeat Yourself | 11 | 1 | Fonctions |
| 5 | Make It Easy to Reuse | 13 | 1 | Premiers layouts CSS |
| 6 | Eliminate Effects Between Unrelated Things (Orthogonalité) | 17 | 3 | Composants |
| 7 | Use Tracer Bullets | 20 | 5 | Projet intégrateur |
| 8 | Prototype to Learn | 21 | 3 | Pourquoi un framework ? |
| 9 | Program Close to the Problem Domain | 25 | 3 | API REST |
| 10 | Don't Assume It — Prove It | 30 | 2 | Tests et debug |
| 11 | Don't Program by Coincidence | 44 | 2 | event → state → render |
| 12 | Refactor Early, Refactor Often | 47 | 3 | État global |
| 13 | Design to Test | 48 | 3-4 | Tests front/back |
| 14 | Don't Use Wizard Code You Don't Understand | 50 | 2 | Apprendre avec l'IA (renforcé) |
| 15 | Achieve, Don't Just Perform | 82 | 5 | Posture professionnelle |
| 16 | Don't Outrun Your Headlights | 42 | 4-5 | Architecture |
| 17 | Good Enough Software | 7 | 5 | Veille technologique |
| 18 | Invest Regularly in Your Knowledge Portfolio | 8 | 5 | Veille technologique |
| 19 | Broken Windows | 4 | 2 | Règle du Boy Scout |
| 20 | Stone Soup and Boiled Frogs | 6 | 4 | Travail d'équipe |

**Le tip #50 "Don't Use Wizard Code You Don't Understand" est la
pierre angulaire de la stratégie LLM.** Il relie directement
Pragmatic Programmer à notre approche "penser avec, pas déléguer à".

**Recommandation de lecture pour les étudiants :**
- S1-S2 : Chapitres 1-3 (A Pragmatic Philosophy, A Pragmatic Approach, The Basic Tools)
- S3-S4 : Chapitres 4-6 (Pragmatic Paranoia, Bend or Break, Concurrency)
- S5 : Chapitres 7-9 (While You Are Coding, Before the Project, Pragmatic Projects)

---

### 🏆 A Philosophy of Software Design — DEUXIÈME PILIER

**Pourquoi c'est essentiel :** Ousterhout propose une vision plus
nuancée et moderne que Clean Code. Son concept central — la complexité
est le principal ennemi du développeur — résonne particulièrement
en développement web où la complexité accidentelle est partout
(build tools, frameworks, configurations).

**Pertinence MMI :** 9/10 — Plus concis que Clean Code, plus applicable.

**Concepts clés à intégrer :**

| Concept | Partie | Contexte |
|---|---|---|
| La complexité est incrémentale | 2 | Quand le CSS/JS grossit |
| Modules profonds vs peu profonds | 3 | Architecture composants |
| Information hiding | 3-4 | Encapsulation, API design |
| Define errors out of existence | 4 | Gestion d'erreurs |
| Design it twice | 3 | Avant de coder un composant |
| Les commentaires comme outil de conception | 2 | Écrire le commentaire avant le code |

**Le concept "Design it twice" se marie parfaitement avec l'activité
"Brief technique" de la stratégie LLM** : l'étudiant conçoit deux
approches avant de choisir, avec ou sans IA.

**Recommandation de lecture :** À partir de S3. Court (178 pages),
très accessible, pas besoin d'expérience préalable.

---

### 📚 Refactoring (Fowler, 2018)

**Atout majeur :** La 2ème édition utilise JavaScript ! C'est rare
qu'un classique du génie logiciel soit directement dans le langage
que les étudiants utilisent.

**Pertinence MMI :** 8/10 — Directement applicable en JS.

**Intégration :** À partir de la Partie 3. Principes de refactoring
intégrés quand le code de l'étudiant commence à être assez gros pour
en avoir besoin. Pas avant — refactorer du code de 20 lignes n'a
pas de sens.

**Techniques clés à montrer :**
- Extract Function (S3 — composants)
- Replace Temp with Query (S2-S3)
- Rename Variable (S1 — avec le nommage)
- Replace Conditional with Polymorphism (S4 — patterns)

---

### 📚 Clean Code (Martin, 2008)

**Rétrogradé de "référence principale" à "recommandé" — voici pourquoi :**

Les principes de base (nommage ch.2, fonctions ch.3, formatage ch.5)
sont excellents et restent intégrés dans le livre. Mais plusieurs
aspects posent problème pour des étudiants MMI :

- Les exemples sont en Java, éloigné du contexte web
- Certaines règles sont trop dogmatiques (ex: "pas de commentaires")
  sans le contexte pour nuancer
- L'obsession pour les classes et l'héritage est moins pertinente
  en JS/React moderne (composition > héritage)
- Le ton moralisateur peut rebuter des étudiants de 19 ans

**Intégration :** On garde les meilleurs principes (nommage, fonctions
courtes, gestion d'erreurs) mais on les présente via le composant
`<CleanCode>` avec la nuance nécessaire, et souvent en les recontextualisant
via Ousterhout ou Pragmatic Programmer qui sont plus nuancés.

**Recommandation :** Lire les chapitres 2, 3, 5 et 7. Ignorer les
chapitres sur les classes Java.

---

### 📚 The Art of Readable Code (Boswell & Foucher, 2011)

**Le joker pour les débutants.** Plus court, plus accessible, plus drôle
que Clean Code. Si un étudiant ne devait lire qu'un seul livre sur
la qualité de code avant S3, c'est celui-ci.

**Pertinence MMI :** 8/10 — Exemples multi-langages, ton léger.

**Intégration :** Recommandé en alternative à Clean Code pour S1-S2.
Plusieurs de ses conseils sont repris dans les encarts `<CleanCode>`.

---

### 📖 Design Patterns (GoF, 1994)

**Un classique, mais à manier avec précaution.** Les étudiants MMI
n'ont pas le background POO pour absorber les 23 patterns du livre
original. En revanche, certains patterns sont omniprésents en web :

**Patterns pertinents pour le web :**
- Observer (événements JS, réactivité React/Vue)
- Strategy (middleware Express, plugins)
- Factory (création de composants)
- Decorator (HOC React, décorateurs JS)
- Singleton (store global, connexion DB)

**Intégration :** Mentionnés ponctuellement en S4-S5 quand ils
apparaissent naturellement. Pas de chapitre "design patterns" —
l'étudiant les découvre en contexte.

**Recommandation :** Ne PAS lire le livre original. Lire plutôt
"Head First Design Patterns" ou les articles
patterns.dev (JavaScript, gratuit en ligne).

---

### 📖 Working Effectively with Legacy Code (Feathers, 2004)

**Extrêmement pertinent en alternance (S4-S5).** Les alternants
tombent systématiquement sur du code legacy. Ce livre leur donne
les outils pour ne pas paniquer.

**Pertinence MMI :** 6/10 en cours → 9/10 en alternance

**Concept clé à intégrer :** Le "seam" — un point dans le code
où on peut changer le comportement sans modifier le code lui-même.
C'est la porte d'entrée pour tester et améliorer du legacy.

**Recommandation :** Chapitres 1-4 pour comprendre la philosophie.
Le reste est une référence à consulter face à un problème spécifique.

---

### 📖 Software Engineering at Google (Winters et al., 2020)

**Vision industrielle.** Fascinant mais très spécifique à l'échelle
Google. Certains concepts sont néanmoins universels et pertinents
pour la maturité professionnelle.

**Pertinence MMI :** 5/10 (mais 8/10 pour la culture professionnelle)

**Concepts à mentionner :**
- "Software engineering is programming integrated over time"
- La distinction code vs software engineering
- L'importance des code reviews
- La gestion de la dette technique à grande échelle

**Intégration :** Cité en Partie 5, dans le contexte de la posture
professionnelle et de la veille.

---

## Parcours de lecture recommandé aux étudiants

### S1-S2 : Le starter pack (1 livre)

> **📗 The Pragmatic Programmer**, chapitres 1-3
>
> *Alternative plus légère :* 📒 The Art of Readable Code (entier)
>
> Pourquoi : Poser les fondations de la mentalité développeur.
> Ces deux livres changent la façon de penser, pas juste la façon de coder.

### S3 : Le niveau intermédiaire (+2 livres)

> **📙 A Philosophy of Software Design** (entier — court, 178 pages)
>
> **📕 Refactoring**, partie 1 + catalogue des techniques JS courantes
>
> Pourquoi : L'étudiant écrit maintenant du code assez conséquent
> pour que la complexité devienne un problème réel.

### S4-S5 : Le niveau professionnel (+2-3 livres selon intérêt)

> **📗 The Pragmatic Programmer**, chapitres 4-9 (finir le livre)
>
> **📘 Clean Code**, chapitres 2, 3, 5, 7 (sélection)
>
> **📓 Design Patterns** via patterns.dev (gratuit, JS)
>
> Si alternance : **📔 Working Effectively with Legacy Code**, ch. 1-4

### Pour la suite (master, carrière) :

> **📗 Software Engineering at Google** — culture d'entreprise tech
>
> **📓 Design Patterns** (GoF original) — si spécialisation back-end

---

## Intégration dans le livre : le composant `<ReadingRecommendation>`

À placer en fin de chaque partie, un encart de lecture ciblé :

```mdx
<ReadingRecommendation
  level="S1-S2"
  primary={{
    title: "The Pragmatic Programmer",
    authors: "Hunt & Thomas",
    chapters: "Chapitres 1 à 3",
    why: "Apprendre à penser en développeur, pas juste à coder"
  }}
  alternative={{
    title: "The Art of Readable Code",
    authors: "Boswell & Foucher",
    why: "Plus court, plus léger — parfait pour un premier contact"
  }}
/>
```

---

## Mise à jour du composant `<CleanCode>` — renommé `<ProTip>`

Pour refléter la prédominance de Pragmatic Programmer et l'ajout
d'Ousterhout, le composant devrait être renommé et élargi :

| Ancienne source | Nouvelle source | Couleur |
|---|---|---|
| `clean-code` | `clean-code` | Indigo 📘 |
| `pragmatic` | `pragmatic` | Teal 📗 (mis en avant) |
| — | `philosophy` | Amber 📙 |
| — | `refactoring` | Rose 📕 |
| — | `readable` | Slate 📒 |
| `both` | `general` | Violet |

Le composant existant `<CleanCode>` est renommé `<ProTip>` pour
être plus inclusif et ne pas donner l'impression que tout vient
du seul livre Clean Code.

---

## Annexe à créer dans le livre : "La bibliothèque du développeur web"

Page dédiée dans les annexes avec :

1. **Le parcours de lecture** (la pyramide ci-dessus, sous forme interactive)
2. **Les 20 principes clés** en fiches synthétiques
3. **Liens vers les ressources gratuites** :
   - patterns.dev (Design Patterns en JS, gratuit)
   - refactoring.guru (catalogue de patterns et refactoring)
   - The Pragmatic Programmer Tips (liste des 100 tips, disponible en ligne)
4. **Le conseil pragmatique** : "Mieux vaut lire un livre en entier
   que survoler huit livres. Commencez par The Pragmatic Programmer."
