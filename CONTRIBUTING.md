# Contribuer à « Le Web de A à Z »

Merci de votre intérêt ! Une coquille, un exemple qui ne marche plus, une explication confuse : tout
signalement aide, que vous soyez étudiant·e, enseignant·e ou développeur·se.

Nous préférons une petite correction juste à une grande réécriture. Les pull requests sans effet pour les
lecteurs (mot changé au hasard, reformatage, « amélioration globale ») sont fermées.

Première contribution à un projet ? Le chapitre 7.2.4
[« Contribuer à l'open source »](src/content/docs/07-au-dela-du-programme/02-entrer-dans-le-metier/04-contribuer-a-l-open-source.mdx)
fait répéter tout le parcours en local.

## Signaler une erreur

Utilisez le bouton « Signaler une erreur » présent sur chaque page du site, ou choisissez un
[formulaire](../../issues/new/choose). Indiquez l'adresse de la page, ce qui est écrit et ce qui devrait
l'être, avec une source si c'est un fait technique (MDN, spécification, documentation officielle).

## Corriger une page

**Pour une coquille**, le lien « Modifier cette page », en bas de chaque page, ouvre le fichier sur GitHub :
corrigez, puis proposez la pull request depuis le navigateur. Rien à installer.

**Pour un changement de fond** (nouvelle section, nouveau chapitre, composant), ouvrez d'abord une issue :
nous vous dirons si le changement est souhaité avant que vous y passiez du temps.

Les pages sont dans `src/content/docs/`, le code de leurs exemples interactifs dans `src/code/`, au même chemin.

## Lancer le site

Il faut Node 22.23.4 ou plus récent (la CI utilise Node 26).

```bash
git clone https://github.com/<votre-compte>/Le-Web-de-A-a-Z.git   # votre fork
cd Le-Web-de-A-a-Z
npm ci
git switch -c fix/quiz-flexbox
npm run dev                         # http://localhost:4321
```

## Avant la pull request

Toujours :

```bash
npm run check                       # types et diagnostics Astro
npm run check:mdx -- <pages.mdx>    # syntaxe MDX, imports, exemples (pages modifiées)
npm run check:numeros               # numéros de chapitre cités
npm run check:ac -- --strict        # codes d'apprentissages critiques cités par <AC>
```

Si vous touchez à un exemple interactif, à un composant ou à la mise en page :

```bash
npx playwright install chromium     # une seule fois
npm run build
npm run check:playgrounds -- 01-fondations/   # filtre facultatif : partie du chemin
npm run check:a11y -- 01-fondations/          # audit axe, WCAG 2.2 A/AA
```

Si vous modifiez un bloc de code repris dans `projets/`, lancez aussi `npm run check:projets`.
La CI relance l'ensemble, liens internes compris, sur chaque pull request.

Dans la pull request, dites **ce qui n'allait pas, ce que vous avez changé et comment le vérifier**. Une
pull request = un sujet.

## Règles éditoriales

Le [README](README.md) détaille la structure et les composants. L'essentiel :

- **Le livre vouvoie l'étudiant**, en français soigné, sans remplissage.
- **JavaScript au S1, TypeScript dès le S2**, React uniquement en TSX.
- **Le code des composants** (playgrounds, quiz, BugHunt) vit dans
  `src/code/<même chemin que la page>.ts`, jamais en multiligne dans un attribut MDX.
- **Exactitude** : pas de chiffre, de citation ni de version sans source vérifiable.
  Dans le doute, une formulation prudente vaut mieux qu'un fait inventé.
- **Explications de quiz** : tracez le code avant d'écrire la réponse attendue.
- **Notes enseignant** (`<TeacherNote>`) : déroulé minuté, erreurs fréquentes, jamais de contenu d'examen.
- **Autoporteur** : un étudiant doit pouvoir apprendre seul et un enseignant utiliser le livre tel quel.
  Aucune page ne renvoie à un document, une fiche, une séance ou un fichier de départ qui n'est pas
  dans le livre (les ressources publiques comme MDN restent bienvenues).
- **Exemples variés** : boutique, carnet de projets, festival, association… plutôt qu'un seul projet partout.
- **L'IA dans les pages** : suivre la position du prologue « Apprendre avec l'IA » (quatre gestes, pas
  d'interdiction, jamais annoncer une erreur que l'IA « va » faire) ; voir `docs/plan-revision-ia.md`.

## Si vous utilisez une IA

C'est permis, et cela se dit. Dans la pull request, indiquez l'outil et ce qu'il a fait (relecture,
traduction, code, texte). Vous relisez tout, vous vérifiez les faits sur leur source, et vous savez expliquer
chaque ligne. Une contribution que son auteur·rice ne peut pas expliquer n'est pas fusionnée.

## Licences

En contribuant, vous acceptez que vos contributions soient publiées sous les licences du projet, et vous
affirmez en avoir le droit : [CC BY-SA 4.0](LICENSE-CONTENU.md) pour les contenus, [MIT](LICENSE) pour le code
et les exemples de code. Ne proposez ni texte, ni image, ni code repris ailleurs sans une licence compatible,
et citez leur source.
