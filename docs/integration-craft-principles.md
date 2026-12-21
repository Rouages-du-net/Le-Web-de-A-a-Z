# L'artisan du web — Principes de craft intégrés au parcours

## Vision

Les 8 ouvrages de référence du génie logiciel ne sont pas faits pour
être lus in extenso par des étudiants en BUT MMI. Mais les principes
qu'ils contiennent sont **la différence entre un développeur qui survit
et un développeur qui excelle**.

Ce document extrait les **30 principes les plus impactants** pour un
développeur web, élimine les redondances entre ouvrages, les organise
en progression pédagogique, et les ancre dans le code que les étudiants
écrivent réellement.

---

## Les 8 sources — Analyse de pertinence pour le web MMI

### Tier 1 — L'épine dorsale (à citer fréquemment)

**📗 The Pragmatic Programmer** (Hunt & Thomas, 2019)
Le livre le plus important de la liste. Universel, concret, applicable
dès le premier jour. Sa philosophie "soyez responsable de votre craft"
est exactement l'état d'esprit à construire chez des étudiants MMI.
C'est la colonne vertébrale de notre intégration.
→ **~12 principes retenus** — le plus représenté

**📙 A Philosophy of Software Design** (Ousterhout, 2018)
Le meilleur antidote au "Clean Code dogmatique". Ousterhout apporte
une vision nuancée et moderne : la complexité est l'ennemi principal,
les modules doivent être profonds, les interfaces étroites. Très
pertinent pour l'architecture composants web.
→ **~6 principes retenus**

### Tier 2 — Les spécialistes (à citer ponctuellement)

**📕 Refactoring** (Fowler, 2018)
La bible du refactoring, avec des patterns concrets. La 2e édition
est en JavaScript — parfait pour notre contexte. On en extrait la
méthode plus que les patterns individuels.
→ **~4 principes/méthodes retenus**

**📘 Clean Code** (Martin, 2008)
Utile pour le nommage, les fonctions, et les commentaires, mais
attention au dogmatisme. Certaines recommandations (fonctions de
≤5 lignes, pas d'arguments) sont excessives en contexte web.
On prend le meilleur, on laisse le reste.
→ **~3 principes retenus** (les plus consensuels)

**📒 The Art of Readable Code** (Boswell & Foucher, 2011)
Excellent complément à Clean Code, plus pragmatique et accessible.
Très adapté au niveau S1-S2 car les exemples sont simples et visuels.
→ **~3 principes retenus**

### Tier 3 — La culture pro (à mentionner en S4-S5)

**📓 Design Patterns** (GoF, 1994)
Le classique, mais attention : la plupart des 23 patterns sont
hérités du paradigme objet C++/Java et s'appliquent mal au web
moderne (composants fonctionnels, hooks, modules ES). On retient
le concept de *pattern* et 3-4 patterns réellement utiles en web.
→ **~2 patterns retenus** + le concept général

**📔 Working Effectively with Legacy Code** (Feathers, 2004)
Extrêmement pertinent car les étudiants vont hériter de code legacy
dès leur premier stage. On retient la méthode pour apprivoiser du
code inconnu.
→ **~2 principes retenus**

**📕 Software Engineering at Google** (Winters et al., 2020)
Les pratiques d'ingénierie à grande échelle. La plupart dépassent le
cadre MMI, mais les chapitres sur la revue de code, les tests et la
dette technique sont précieux pour la maturité S4-S5.
→ **~2 principes retenus**

---

## Les 30 principes — Progression complète

> Les lignes « Chapitre(s) » listent les pages où l'encadré `<CraftPrinciple>` du principe
> apparaît réellement (numérotation du site : semestre.groupe.page). La première est celle
> qui l'introduit, les suivantes le reprennent. Titres identiques à ceux des encadrés. Le numéro suit la progression prévue :
> P17, P23 et P26 apparaissent en fait un semestre plus tôt que leur partie.

### Partie 1 — Les fondations (S1) : « L'hygiène du code »

> On forme des réflexes. Ces 6 principes sont les fondamentaux absolus
> que tout développeur web doit maîtriser, même débutant.

---

**P01 — Des noms qui racontent une histoire**
Source : 📒 Art of Readable Code, ch. 2 + 📘 Clean Code, ch. 2
Chapitres : 1.4.1 Variables et types · 2.2.2 Objets et unions · 2.4.1 Parcourir, rechercher, compter

> « Mettez de l'information dans vos noms. »

```
❌  const d = new Date();
    const l = document.querySelectorAll('.item');

✅  const dateInscription = new Date();
    const cartesArticles = document.querySelectorAll('.item');
```

Pourquoi "Art of Readable Code" plutôt que "Clean Code" seul ici :
Boswell & Foucher sont plus concrets et moins dogmatiques. Leur
conseil "le nom devrait répondre à la question *quel est ce truc ?*"
parle davantage à un débutant que les règles abstraites de Martin.

---

**P02 — Le code se lit comme une conversation**
Source : 📒 Art of Readable Code, ch. 3-4
Chapitres : 1.3.1 Sélecteurs et cascade · 1.4.2 Conditions

> « Le code devrait être écrit pour minimiser le temps qu'il faut
> à quelqu'un d'autre pour le comprendre. »

Règles concrètes :
- Indentez. Toujours. Installez Prettier. Ne discutez plus.
- Regroupez le code qui va ensemble (les déclarations de variables,
  puis les fonctions, puis les appels).
- Laissez respirer : une ligne vide entre deux blocs logiques.
- En CSS : ordonnez vos propriétés (position → display → dimensions →
  marges → couleurs → typographie).

---

**P03 — DRY — Ne vous répétez pas**
Source : 📗 Pragmatic Programmer, tip #11
Chapitres : Prologue (Comment utiliser ce livre) · 1.4.4 Fonctions · 2.1.4 Variables CSS (custom properties)

> « Chaque fragment de connaissance doit avoir une représentation
> unique, non ambiguë, au sein d'un système. »

C'est LE principe fondateur de Pragmatic Programmer. Mais attention
à ne pas le sur-appliquer (voir P24, YAGNI). Le DRY s'applique à
la *connaissance*, pas au *code* : deux blocs de code similaires
ne sont pas forcément du duplicata s'ils représentent deux concepts
métier différents.

En CSS, c'est le rôle des variables CSS :
```css
:root {
  --couleur-primaire: #3b82f6; /* une seule source de vérité */
}
```

---

**P04 — Commentez le pourquoi, pas le quoi**
Source : 📘 Clean Code, ch. 4 + 📒 Art of Readable Code, ch. 5
Chapitre : 1.4.7 Premiers événements

> « Ne commentez pas le mauvais code — réécrivez-le. » (Kernighan & Plauger)

Un commentaire qui paraphrase le code est du bruit. Un commentaire
qui explique *pourquoi* une décision a été prise est de l'or.

```javascript
// ❌ Bruit — on voit bien que c'est un compteur
let compteur = 0; // initialise le compteur

// ✅ Contexte précieux — on comprend la logique métier
// Limite à 5 clics pour éviter le spam de requêtes API
const MAX_CLICS = 5;
```

---

**P05 — N'ayez pas peur d'expérimenter**
Source : 📗 Pragmatic Programmer, tip #1 + #2
Chapitres : 1.1.1 Le navigateur et les requêtes · 1.4.5 Algorithmes pas à pas

> « Ne supposez pas : vérifiez. Une hypothèse se teste, dans la console ou les DevTools, avant d'être corrigée. »

Premier principe de Pragmatic Programmer, et pour cause : sans
curiosité active, aucun des autres principes ne sert à rien. Les
DevTools existent pour expérimenter. Modifiez, cassez, observez,
comprenez. Un développeur qui ne bricole pas ne progresse pas.

---

**P06 — Le principe de la vitre cassée**
Source : 📗 Pragmatic Programmer, tip #4
Chapitre : 1.2.1 Balises et sens

> « Ne laissez pas les "vitres cassées" (mauvais designs, mauvais
> code, mauvaises décisions) sans réparation. »

Un `<div>` utilisé à la place d'un `<button>`, c'est une vitre
cassée. Une balise `<img>` sans `alt`, c'est une vitre cassée.
Si on laisse passer la première, on laissera passer la centième.
L'entropie du logiciel commence toujours par un petit compromis.

---

### Partie 2 — L'intégration maîtrisée (S2) : « L'artisan qui structure »

> On passe des réflexes à la méthode. L'étudiant apprend à structurer
> son code, ses erreurs, et son workflow.

---

**P07 — Modules profonds, interfaces étroites**
Source : 📙 Philosophy of Software Design, ch. 4
Chapitres : Prologue (Comment utiliser ce livre) · 2.3.1 Le modèle event → state → render · 3.4.1 Structures de données · 3.5.3 Patterns de structure

> « Les meilleurs modules sont ceux qui offrent une fonctionnalité
> puissante derrière une interface simple. »

C'est le principe le plus important d'Ousterhout, et il s'applique
parfaitement aux fonctions JS et aux composants web. Une bonne
fonction `renderProducts(products)` cache une complexité réelle
(filtrage, tri, templating) derrière un appel simple.

L'inverse — un "module peu profond" — serait une fonction qui
prend 8 paramètres pour faire une seule chose simple. Mieux vaut
une interface simple qui cache de la complexité qu'une interface
complexe qui cache de la simplicité.

---

**P08 — Crash early, fail fast**
Source : 📗 Pragmatic Programmer, tip #38
Chapitres : 2.2.4 TypeScript dans le navigateur · 2.3.4 API et fetch · 2.6.1 Un premier serveur

> « Un programme mort fait beaucoup moins de dégâts qu'un programme zombie. »

Quand un `fetch()` échoue, ne cachez pas l'erreur. Affichez-la.
Loggez-la. Un `catch` vide est pire que pas de `catch` du tout,
parce qu'il transforme un bug visible en bug invisible.

```javascript
// ❌ Programme zombie — l'erreur disparaît silencieusement
fetch(url).then(r => r.json()).catch(() => {});

// ✅ Crash visible — on sait qu'il y a un problème
fetch(url)
  .then(r => {
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json();
  })
  .catch(err => {
    console.error('Échec du chargement:', err);
    afficherMessageErreur('Impossible de charger les données.');
  });
```

---

**P09 — Le contrôle de version comme machine à remonter le temps**
Source : 📗 Pragmatic Programmer, tip #28
Chapitre : 2.5.1 Git au quotidien et mise en ligne

> « Utilisez toujours le contrôle de version. Toujours. Même si
> vous êtes seul. Même si c'est un prototype. »

Mais au-delà de l'outil, l'idée profonde est celle de la
**réversibilité**. Pragmatic Programmer insiste sur le fait de
toujours pouvoir revenir en arrière. Git rend le code réversible.
Quand vous pouvez annuler n'importe quelle décision, vous osez
expérimenter davantage.

---

**P10 — Orthogonalité — des briques indépendantes**
Source : 📗 Pragmatic Programmer, tip #17
Chapitres : 2.1.1 CSS Grid · 3.5.2 Patterns de création

> « Éliminez les effets de bord entre des éléments non reliés. »

En CSS, l'orthogonalité, c'est le passage de styles globaux
qui s'affectent mutuellement à des systèmes prévisibles :
variables CSS pour les valeurs, Grid/Flexbox pour le layout,
classes utilitaires ou BEM pour le nommage. Changer la couleur
primaire ne devrait pas casser le layout.

---

**P11 — La règle du Boy Scout**
Source : 📗 Pragmatic Programmer, tip #4 (entropie) + 📘 Clean Code, ch. 1
Chapitre : 2.5.3 Accessibilité WCAG

> « Laissez le code plus propre que vous ne l'avez trouvé. »

Application directe quand on travaille sur l'accessibilité :
chaque fichier que vous touchez, vous ajoutez les `alt` manquants,
les `aria-label` oubliés, les contrastes insuffisants. Pas tout
d'un coup — incrémentalement, fichier par fichier.

---

**P12 — La complexité vient de l'accumulation**
Source : 📙 Philosophy of Software Design, ch. 2
Chapitre : 2.3.3 Tableaux et objets

> « La complexité est une maladie incrémentale. Elle n'arrive pas
> d'un coup, mais s'accumule en petits morceaux. »

Chaque `if` imbriqué, chaque variable globale, chaque raccourci
"temporaire" ajoute un grain de complexité. Aucun n'est grave
seul. Mais 50 grains font un désert illisible.

C'est pourquoi le modèle event → state → render est si précieux :
il impose une structure qui *résiste* à l'accumulation de complexité.

---

### Partie 3 — Front moderne (S3) : « L'architecte en herbe »

> Principes de conception : on passe de "mon code marche" à
> "mon code est bien conçu".

---

**P13 — Penser en composants = penser en interfaces**
Source : 📙 Philosophy of Software Design, ch. 4-5 + 📗 PP, tip #17
Chapitre : 3.1.1 Décomposer une interface

> « Chaque module devrait encapsuler quelques décisions de
> conception. La seule chose visible de l'extérieur est l'interface. »

Un composant React/Vue bien conçu :
- A une interface (props) **étroite** — peu de props, bien nommées
- Cache sa **complexité interne** — l'état local, les effets
- Ne **fuit** pas — ses styles, son état, ses effets restent contenus

C'est exactement le "module profond" d'Ousterhout appliqué au web.

---

**P14 — Information hiding — ne montrez que le nécessaire**
Source : 📙 Philosophy of Software Design, ch. 5
Chapitres : 3.1.2 Props, état, cycle de vie · 3.4.3 Mémoïsation et cache · 3.5.5 Patterns du web

> « La chose la plus importante pour bien concevoir un système
> est de décider *quoi cacher*. »

En composants web : l'état local d'un composant est un détail
d'implémentation. Le parent n'a pas besoin de savoir *comment*
le composant gère son menu déroulant — juste qu'il émet un
événement quand une option est sélectionnée.

---

**P15 — La complexité descend, la simplicité monte**
Source : 📙 Philosophy of Software Design, ch. 8
Chapitres : 3.2.2 Premiers pas framework · 3.5.5 Patterns du web

> « Quand vous développez un module, prenez la complexité pour
> vous afin que vos utilisateurs n'aient pas à la gérer. »

C'est exactement ce que fait un framework : React prend la
complexité du rendu pour que vous n'ayez qu'à écrire des fonctions
qui retournent du JSX. Comprendre ce principe, c'est comprendre
*pourquoi* les frameworks existent — pas juste comment les utiliser.

---

**P16 — Refactoring : le jardin, pas la reconstruction**
Source : 📕 Refactoring (Fowler), ch. 1-2 + 📗 PP, tip #47
Chapitre : 3.2.4 État global

> « Le refactoring, c'est comme le jardinage. Vous ne rasez pas
> tout pour replanter — vous taillez, désherbez, réorganisez. »

Méthode Fowler en 3 règles :
1. **Jamais** refactorer et ajouter des fonctionnalités en même temps
2. **Toujours** avoir des tests avant de refactorer
3. **Petits pas** — un renommage, une extraction, un déplacement

Application concrète : quand un composant dépasse 200 lignes,
extraire un sous-composant. Pas 5 d'un coup — un seul. Vérifier.
Puis un autre.

---

**P17 — Les tests racontent une histoire**
Source : 📘 Clean Code, ch. 9 + 📕 Software Eng. at Google, ch. 11
Chapitres : 2.4.4 Résoudre un problème · 3.3.2 API REST · 4.1.3 Tests front-end

> « Les tests bien écrits sont la meilleure documentation de votre code.
> Ils montrent exactement comment le code est censé se comporter. »

Un test unitaire bien nommé est un contrat :
`test('le panier calcule la TVA à 20% sur chaque article')`

Si le test passe, le contrat est respecté. Si le test casse, le
contrat est violé. C'est plus fiable que n'importe quel commentaire.

---

**P18 — Le pattern Observer — le seul GoF indispensable en web**
Source : 📓 Design Patterns (GoF) + réalité du web moderne
Chapitres : 3.1.3 Communication entre composants · 3.5.4 Patterns de comportement

> « Définissez une dépendance un-à-plusieurs pour que, lorsqu'un
> objet change d'état, tous ses dépendants soient notifiés. »

C'est le seul pattern GoF qui est *partout* dans le web moderne :
événements DOM, event bus, stores réactifs (Pinia, Redux),
observables, WebSockets. Le comprendre, c'est comprendre le web.

Les autres patterns GoF ? Utiles en Java, mais en JavaScript
moderne avec ses modules, ses fonctions de première classe et
ses closures, la plupart deviennent inutiles ou triviaux.

---

### Partie 4 — Spécialisation (S4) : « Le professionnel exigeant »

> Principes de maturité : qualité, sécurité, performance,
> décisions de compromis.

---

**P19 — Ne programmez pas par coïncidence**
Source : 📗 Pragmatic Programmer, tip #44
Chapitres : 4.1.1 State management avancé · 4.3.6 Sécurité web fondamentale

> « Programmez délibérément. Pouvez-vous expliquer *pourquoi*
> votre code fonctionne, et pas juste *que* il fonctionne ? »

C'est le principe anti-"ça marche sur ma machine". En sécurité
web, c'est critique : ne pas mettre de `sanitize()` parce qu'on
"n'a pas eu de problème" est de la programmation par coïncidence.
Ça fonctionnera jusqu'au jour où ça ne fonctionnera plus.

Lien direct avec la stratégie LLM : un code généré par IA qui
fonctionne mais qu'on ne comprend pas est de la programmation
par coïncidence. Exactement ce qu'on combat.

---

**P20 — Le principe de moindre surprise**
Source : 📗 Pragmatic Programmer + 📘 Clean Code
Chapitre : 4.1.4 Design systems

> « Un composant ne devrait jamais surprendre son utilisateur. »

Quand vous concevez une API de composant ou une interface REST :
- `<Button onClick={fn}>` — évident
- `<Button onInteraction={fn}>` — surprenant, pourquoi pas onClick ?
- `GET /users/123` retourne un utilisateur — évident
- `GET /users/123` supprime l'utilisateur — criminel

---

**P21 — Code review comme apprentissage mutuel**
Source : 📕 Software Engineering at Google, ch. 9
Chapitres : 4.5.2 Arriver sur un projet · 5.3.4 Intégration et déploiement continus

> Une revue de code ne sert pas seulement à trouver des bugs : elle
> diffuse la connaissance dans l'équipe et entretient la qualité du code
> dans le temps. (Reformulation, pas une citation du livre.)

La code review professionnelle :
- Vérifie la *lisibilité*, pas juste la *correction*
- Enseigne les patterns de l'équipe au nouveau venu
- Crée un historique de *pourquoi* les décisions ont été prises
- Est un acte de collaboration, pas de contrôle

---

**P22 — Estimation : honnêteté plutôt que précision**
Source : 📗 Pragmatic Programmer, tip #21
Chapitre : 4.3.2 Déployer une application

> « Estimez pour éviter les surprises. »

Les développeurs juniors donnent des estimations optimistes.
Les développeurs expérimentés donnent des fourchettes :
"Entre 3 et 5 jours — 3 si tout va bien, 5 si je découvre
des complications côté API."

---

**P23 — La dette technique est un crédit, pas une honte**
Source : 📗 PP + 📕 Refactoring (Fowler)
Chapitres : 3.4.2 Complexité · 4.1.2 Performance front-end

> « Comme tout crédit, la dette technique est acceptable si elle
> est consciente, documentée, et remboursée à terme. »

Un `// TODO: optimiser cette requête N+1` est de la dette consciente.
Un code spaghetti que personne n'ose toucher est de la dette
inconsciente. La première est un outil. La seconde est un cancer.

---

**P24 — Survivre au code legacy**
Source : 📔 Working Effectively with Legacy Code, ch. 1-2
Chapitre : 4.2.1 Architecture serveur

> « Du code legacy, c'est tout simplement du code sans tests. »

Méthode Feathers pour apprivoiser du code inconnu :
1. **Identifier** le point de changement
2. **Trouver** les points de test (les coutures/"seams")
3. **Casser** les dépendances pour rendre le code testable
4. **Écrire** les tests
5. **Seulement alors**, modifier le code

C'est exactement ce que les étudiants vivront en stage.

---

### Partie 5 — Autonomie professionnelle (S5) : « Le jugement de l'artisan »

> Principes de sagesse : savoir quand appliquer les règles, quand
> les enfreindre, et quand s'arrêter.

---

**P25 — Balles traçantes — du squelette à la production**
Source : 📗 Pragmatic Programmer, tip #20
Chapitre : 5.4.1 De l'idée au déploiement

> « Les balles traçantes fonctionnent dans le vrai environnement.
> Les prototypes sont jetés. Les balles traçantes sont gardées. »

Différence cruciale avec le prototype : une balle traçante est un
squelette fonctionnel de bout en bout (front → API → BDD → rendu)
qui sera enrichi. Un prototype est un POC qu'on jette.

Pour le projet intégrateur S5 :
Jour 1 → un formulaire qui envoie une requête à une API qui écrit
en BDD et confirme à l'écran. Moche, minimal, mais *complet*.
Jour 2-30 → on enrichit chaque couche.

---

**P26 — YAGNI — Résistez à la tentation**
Source : 📗 Pragmatic Programmer + XP
Chapitres : 3.5.1 Pourquoi des patterns ? · 5.2.2 Microservices et architecture

> « N'implémentez pas quelque chose dont vous n'avez pas besoin
> maintenant. Vous n'en aurez probablement jamais besoin. »

Le danger en S5 : les étudiants veulent utiliser des microservices,
du Kubernetes, du GraphQL parce que "c'est ce que font les grosses
boîtes". Mais un monolithe bien structuré est presque toujours
le bon choix pour commencer.

YAGNI n'est pas de la paresse. C'est de la discipline.

---

**P27 — Good Enough Software**
Source : 📗 Pragmatic Programmer, tip #7
Chapitre : 5.4.2 Documentation et maintenabilité

> « Sachez quand c'est assez bien. Impliquez vos utilisateurs
> dans ce compromis. »

Un site avec 3 fonctionnalités bien faites, déployé et utilisable,
a plus de valeur qu'un site avec 20 fonctionnalités parfaites
qui n'est jamais terminé. C'est aussi le cœur de l'agilité.

---

**P28 — Votre boîte à outils — investissez en vous**
Source : 📗 Pragmatic Programmer, tip #8 + #9
Chapitre : 5.4.3 Veille technologique

> « Investissez régulièrement dans votre portefeuille de
> connaissances. Diversifiez. »

Pragmatic Programmer recommande :
- Apprendre un nouveau langage chaque année
- Lire un livre technique par trimestre
- Participer à des meetups et conférences
- Expérimenter avec des technologies différentes

Pour un étudiant finissant le BUT MMI : si vous savez bien faire
du React, apprenez Vue ou Svelte. Si vous faites du front, touchez
au back. Si vous faites du web, essayez le mobile.

---

**P29 — Prenez la responsabilité de votre code**
Source : 📗 Pragmatic Programmer, tip #3
Chapitre : 5.7.6 OWASP Top 10 en profondeur (complément du S5)

> « Donnez des options, pas des excuses. »

"Le framework avait un bug" n'est pas une réponse acceptable
quand l'application de votre client est down. "J'ai identifié
un bug dans le framework, voici le contournement, et j'ai ouvert
une issue" — ça, c'est la posture professionnelle.

---

**P30 — Les règles sont un point de départ**
Source : 📙 Philosophy of Software Design (conclusion) + 📗 PP
Chapitres : 5.4.3 Veille technologique · 5.4.4 Présenter et défendre son projet · annexe Les livres de l'artisan du web

> « Les principes de ce livre sont des heuristiques, pas des lois.
> Le vrai objectif est de *réduire la complexité*. Si une règle
> l'augmente dans votre contexte, ne l'appliquez pas. »

La maturité professionnelle, c'est savoir quand le DRY crée plus
de complexité qu'il n'en résout. Quand une abstraction obscurcit
plutôt qu'elle clarifie. Quand "clean" est l'ennemi de "simple".

Ousterhout : "Si quelque chose rend votre système plus complexe
et ne fournit pas un bénéfice suffisant, c'est probablement une
erreur de conception — même si c'est présenté comme une 'bonne
pratique'."

Ceci est le dernier principe du livre, et c'est voulu : vous avez
maintenant suffisamment de bagage pour exercer votre jugement.

---

## Récapitulatif — Les 30 principes

| # | Principe | Source principale | Partie | Chapitres |
|---|---|---|---|---|
| 1 | Nommage expressif | 📒 ARC + 📘 CC | 1 | 1.4.1, 2.2.2, 2.4.1 |
| 2 | Code lisible comme une conversation | 📒 ARC | 1 | 1.3.1, 1.4.2 |
| 3 | DRY — la connaissance unique | 📗 PP | 1 | Prologue, 1.4.4, 2.1.4 |
| 4 | Commentaires : le pourquoi, pas le quoi | 📘 CC + 📒 ARC | 1 | 1.4.7 |
| 5 | Curiosité active — expérimentez | 📗 PP | 1 | 1.1.1, 1.4.5 |
| 6 | La vitre cassée | 📗 PP | 1 | 1.2.1 |
| 7 | Modules profonds, interfaces étroites | 📙 PSD | 2 | Prologue, 2.3.1, 3.4.1, 3.5.3 |
| 8 | Crash early, fail fast | 📗 PP | 2 | 2.2.4, 2.3.4, 2.6.1 |
| 9 | Contrôle de version = réversibilité | 📗 PP | 2 | 2.5.1 |
| 10 | Orthogonalité — briques indépendantes | 📗 PP | 2 | 2.1.1, 3.5.2 |
| 11 | La règle du Boy Scout | 📗 PP + 📘 CC | 2 | 2.5.3 |
| 12 | Complexité incrémentale | 📙 PSD | 2 | 2.3.3 |
| 13 | Composants = interfaces profondes | 📙 PSD + 📗 PP | 3 | 3.1.1 |
| 14 | Information hiding | 📙 PSD | 3 | 3.1.2, 3.4.3, 3.5.5 |
| 15 | La complexité descend, la simplicité monte | 📙 PSD | 3 | 3.2.2, 3.5.5 |
| 16 | Refactoring = jardinage | 📕 R + 📗 PP | 3 | 3.2.4 |
| 17 | Les tests racontent une histoire | 📘 CC + 📕 SEG | 3 | 2.4.4, 3.3.2, 4.1.3 |
| 18 | Le pattern Observer | 📓 GoF | 3 | 3.1.3, 3.5.4 |
| 19 | Programmation délibérée | 📗 PP | 4 | 4.1.1, 4.3.6 |
| 20 | Moindre surprise | 📗 PP + 📘 CC | 4 | 4.1.4 |
| 21 | Code review = apprentissage | 📕 SEG | 4 | 4.5.2, 5.3.4 |
| 22 | Estimation honnête | 📗 PP | 4 | 4.3.2 |
| 23 | La dette technique consciente | 📗 PP + 📕 R | 4 | 3.4.2, 4.1.2 |
| 24 | Survivre au code legacy | 📔 WELC | 4 | 4.2.1 |
| 25 | Balles traçantes | 📗 PP | 5 | 5.4.1 |
| 26 | YAGNI | 📗 PP | 5 | 3.5.1, 5.2.2 |
| 27 | Good Enough Software | 📗 PP | 5 | 5.4.2 |
| 28 | Investir en soi | 📗 PP | 5 | 5.4.3 |
| 29 | Responsabilité du code | 📗 PP | 5 | 5.7.6 |
| 30 | Les règles sont un point de départ | 📙 PSD + 📗 PP | 5 | 5.4.3, 5.4.4, Annexe |

### Répartition par source :

| Source | Icône | Principes | Rôle |
|---|---|---|---|
| The Pragmatic Programmer | 📗 | **18** (dont 12 en source principale) | Colonne vertébrale |
| A Philosophy of Software Design | 📙 | **8** (dont 6 en source principale) | Profondeur conceptuelle |
| Clean Code | 📘 | **6** (dont 2 en source principale) | Hygiène de base |
| The Art of Readable Code | 📒 | **4** (dont 2 en source principale) | Accessibilité S1-S2 |
| Refactoring (Fowler) | 📕 | **3** (dont 1 en source principale) | Méthode refactoring |
| Software Eng. at Google | 📕 | **2** (dont 1 en source principale) | Maturité pro |
| Design Patterns (GoF) | 📓 | **1** | Observer uniquement |
| Working w/ Legacy Code | 📔 | **1** | Réalité du stage |

**Pragmatic Programmer représente 60% des principes.** C'est délibéré :
c'est le livre le plus universel, le plus applicable dès le jour 1,
et le plus en phase avec l'esprit du parcours MMI.

---

## Annexe recommandée : « Les livres de l'artisan du web »

Pour les étudiants qui veulent aller plus loin, créer une page annexe
avec une recommandation graduée et honnête :

### 🥇 À lire absolument (avant ou pendant votre premier emploi)

1. **The Pragmatic Programmer** (Hunt & Thomas, 2019) — Le livre
   qui transforme un codeur en développeur. Lisez-le pendant votre
   3e année ou votre alternance. Chaque chapitre se lit indépendamment.

2. **A Philosophy of Software Design** (Ousterhout, 2018) — Court
   (180 pages), concret, moderne. La meilleure réflexion sur "pourquoi
   le code devient difficile" et comment l'éviter. Idéal après 6 mois
   de pratique.

### 🥈 À lire quand vous avez 1-2 ans d'expérience

3. **Refactoring** (Fowler, 2018) — La 2e édition est en JavaScript.
   Gardez-le sur votre bureau comme référence. Lisez les chapitres 1-4,
   puis consultez les patterns individuels quand vous en avez besoin.

4. **The Art of Readable Code** (Boswell & Foucher, 2011) — Plus
   accessible que Clean Code. Excellent pour les premiers mois en poste,
   quand on travaille sur du code d'autres personnes.

### 🥉 À consulter en fonction de vos besoins

5. **Clean Code** (Martin, 2008) — Les chapitres 2 (noms), 3 (fonctions),
   et 4 (commentaires) sont excellents. Le reste est Java-centrique et
   parfois dogmatique. Prenez-le avec un esprit critique — ce que le
   livre vous apprend à faire par ailleurs.

6. **Working Effectively with Legacy Code** (Feathers, 2004) — Quand
   votre manager vous dit "reprends le projet de Kévin qui est parti".
   Ça arrive à tout le monde. Ce livre vous sauvera.

7. **Software Engineering at Google** (Winters et al., 2020) — Gratuit
   en ligne. Les chapitres sur les tests (ch. 11-14) et la code review
   (ch. 9) sont les plus pertinents pour un développeur web.

8. **Design Patterns** (GoF, 1994) — Un classique culturel, mais ne le
   lisez pas comme un catalogue à appliquer. En JS/TS moderne, la
   plupart des patterns sont résolus par le langage lui-même (closures,
   modules, fonctions de première classe). Utile surtout pour
   *communiquer* avec des développeurs expérimentés qui utilisent ce
   vocabulaire.
