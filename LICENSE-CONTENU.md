# Licence des contenus

Les contenus du *Web de A à Z* sont mis à disposition sous la licence
**Creative Commons Attribution – Partage dans les mêmes conditions 4.0
International (CC BY-SA 4.0)**.
Titulaire des droits : François Fournier et les contributeur·rices.

- Résumé : <https://creativecommons.org/licenses/by-sa/4.0/deed.fr>
- Texte juridique : <https://creativecommons.org/licenses/by-sa/4.0/legalcode.fr>

Vous pouvez copier, distribuer, adapter et réutiliser ces contenus, y compris
en cours et à des fins commerciales, à deux conditions :

1. **Attribution** : citer *Le Web de A à Z* (<https://web-a-z.rouages.net>)
   et indiquer si vous avez fait des modifications ;
2. **Partage dans les mêmes conditions** : diffuser vos adaptations sous la
   même licence.

## Ce qui est un « contenu »

- le texte des pages du livre (`src/content/docs/`) : chapitres, exercices,
  quiz, activités IA, notes enseignant, glossaire, annexes ;
- les textes des questions et explications écrits dans les composants ;
- la documentation de `docs/` ;
- le logo et les illustrations (`src/assets/`, `public/favicon.svg`).

## Ce qui est du code (licence MIT, voir `LICENSE`)

- les composants, styles et scripts du site (`src/components/`, `src/lib/`,
  `src/assets/styles/`, `scripts/`, configuration) ;
- **les exemples de code** : blocs de code des pages et fichiers de
  `src/code/` (playgrounds, quiz, BugHunt). Les étudiant·es peuvent les
  reprendre librement dans leurs projets.

## Exceptions

- **Citations et sources** : les extraits cités (livres de la bibliothèque du
  développeur, principes attribués à leurs auteur·rices) et les documents liés
  appartiennent à leurs auteur·rices.
- **Dépendances** : les bibliothèques installées par npm (Astro, Starlight,
  React, CodeMirror, sucrase…) gardent leurs propres licences.
  Parmi elles, le moteur [wllama](https://github.com/ngxson/wllama) (`@wllama/wllama` et
  `@wllama/wllama-compat`, licence MIT, © Xuan Son Nguyen et contributeurs, llama.cpp inclus sous licence MIT),
  compilé dans `/_astro/` pour le composant `ModeleLocal`.
- **Modèle de langage du composant `ModeleLocal`** : les poids
  [Granite 4.0 350M](https://huggingface.co/ibm-granite/granite-4.0-350m-GGUF) (© IBM, licence Apache 2.0),
  servis sans modification depuis `/modeles/` mais absents du dépôt (téléchargés par
  `npm run modele:telecharger`). Le texte de la licence et la provenance exacte (révision, empreinte sha256)
  sont dans `public/modeles/LICENSE-granite.txt`, publié à côté du fichier ; le dépôt d'origine ne fournit
  pas de fichier NOTICE. Les réponses enregistrées (`src/code/modele-local/reponses-enregistrees.ts`) sont
  des sorties brutes de ce modèle, gardées comme exemples (y compris leurs erreurs) sous la licence du code.
