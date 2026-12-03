# Contribuer à « Le Web de A à Z »

Merci de votre intérêt ! Étudiant·e, enseignant·e ou développeur·se : une coquille,
un exemple qui ne marche plus, une explication confuse, tout signalement aide.

## Signaler une erreur

Ouvrez une [issue « Signaler une erreur »](../../issues/new/choose) en indiquant
l'adresse de la page, ce qui est écrit, et ce qui devrait l'être (avec une source
si c'est un fait technique : MDN, spécification, documentation officielle).

## Proposer une modification

1. Forkez le dépôt et créez une branche (`fix/quiz-flexbox`, `contenu/s1-formulaires`…).
2. Installez et lancez le site : `npm install` puis `npm run dev`.
3. Faites votre modification, puis lancez les vérifications :

   ```bash
   npm run check                       # types et diagnostics Astro
   npm run check:mdx -- <pages.mdx>    # syntaxe MDX, imports, exemples
   npm run build && npm run pdf && npm run check:links
   npm run check:playgrounds           # exécute les playgrounds (Chromium)
   npm run check:a11y                  # audit axe, WCAG 2.2 A/AA
   ```

4. Ouvrez une pull request : la CI relance ces vérifications.

## Règles éditoriales

Le [README](README.md) détaille la stack et les conventions. L'essentiel :

- **Le livre vouvoie l'étudiant**, en français soigné, sans remplissage.
- **JavaScript au S1, TypeScript dès le S2**, React uniquement en TSX.
- **Le code des composants** (playgrounds, quiz, BugHunt) vit dans
  `src/code/<même chemin que la page>.ts`, jamais en multiligne dans un attribut MDX.
- **Exactitude** : pas de chiffre, de citation ni de version sans source vérifiable.
  Dans le doute, une formulation prudente vaut mieux qu'un fait inventé.
- **Explications de quiz** : tracez le code avant d'écrire la réponse attendue.
- **Notes enseignant** (`<TeacherNote>`) : déroulé minuté, erreurs fréquentes.
- **Autoporteur** : un étudiant doit pouvoir apprendre seul et un enseignant utiliser le livre tel quel.
  Aucune page ne renvoie à un document, une fiche, une séance ou un fichier de départ qui n'est pas
  dans le livre (les ressources publiques comme MDN ou les documentations officielles restent bienvenues).
- **Exemples variés** : multipliez les domaines (boutique, carnet de projets, festival, association…)
  pour montrer l'application à des situations réelles différentes ; inutile de tout ramener à un seul projet.
- **IA** : suivre la position du prologue « Apprendre avec l'IA » (quatre gestes, pas d'interdiction,
  jamais annoncer une erreur que l'IA « va » faire) ; voir `docs/plan-revision-ia.md`.

## Licences

En contribuant, vous acceptez que vos contributions soient publiées sous les licences
du projet : [CC BY-SA 4.0](LICENSE-CONTENU.md) pour les contenus, [MIT](LICENSE) pour
le code et les exemples de code.
