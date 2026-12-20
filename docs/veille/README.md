# Veille : l'IA dans les offres d'emploi du développement web

Chaque rentrée, on mesure dans les offres France Travail quelles compétences liées à l'IA (et quelles
compétences voisines : tests, accessibilité, sécurité, CI/CD…) sont demandées aux développeurs web
et aux intégrateurs. Le but est d'ajuster le livre à partir de chiffres reproductibles, pas
d'impressions.

| Rapport | Offres analysées | Note |
|---|---:|---|
| [2026-12](2026-12-offres-ia.md) | 0 | API Offres non souscrite ; seul le référentiel ROME 4.0 a été mesuré |

## 1. Préparer l'accès (une fois)

1. Créer un compte sur [francetravail.io](https://francetravail.io/) et une application dans
   l'espace partenaire.
2. Abonner l'application aux API **« Offres d'emploi v2 »** (scope `api_offresdemploiv2 o2dsoffre`)
   et **« ROME 4.0 — Métiers »** (scope `api_rome-metiersv1 nomenclatureRome`). Sans le premier
   abonnement, le jeton est refusé avec `400 invalid_scope` : c'est ce qui s'est produit en 2026.
3. Récupérer l'identifiant client et la clé secrète. **Ne jamais les écrire dans le dépôt** ; les
   passer par l'environnement.

## 2. Lancer l'analyse

```bash
export FT_CLIENT_ID=…        # identifiant de l'application
export FT_CLIENT_SECRET=…    # clé secrète
npm run veille:offres -- --publiee-depuis 31 --raw ~/veille-brut.json
```

- Node ≥ 22.21 (le dépôt exige 22.23). Aucune dépendance à installer.
- Sortie : `docs/veille/AAAA-MM-offres-ia.json` (date du jour ; `--out` pour changer). Le résumé
  s'affiche dans le terminal.
- `--publiee-depuis 31` : offres publiées dans les 31 derniers jours. Garder la même fenêtre d'une
  année à l'autre pour comparer.
- `--raw fichier` : données brutes réduites (identifiant, intitulé, code ROME, date, contrat,
  département, familles détectées). **À garder hors du dépôt**, utile pour la relecture manuelle.
- `--max N` : limite le nombre d'offres par recherche (essai rapide).
- `--sans-rome` : saute le référentiel ROME.
- `--fixture fichier.json` : rejoue l'analyse sur un tableau d'offres au format de l'API, sans réseau.
- Authentification : HTTP Basic par défaut ; `FT_AUTH=body` envoie l'identifiant et la clé dans le
  corps de la requête, comme dans la documentation de francetravail.io.
- Durée : quelques minutes (350 ms entre deux appels). Le script n'est pas dans la CI : il dépend
  d'identifiants et du réseau.
- Code de sortie 1 si ni les offres ni le référentiel ne sont accessibles.

Derrière un proxy d'entreprise, `npm run` passe `--use-env-proxy` à Node, qui lit `HTTPS_PROXY`.

## 3. Écrire le rapport

1. Copier le dernier rapport sous `docs/veille/AAAA-MM-offres-ia.md`.
2. Vérifier `acces` et `collecte.requetes` dans le JSON : statut des API, totaux, recherches
   tronquées (`tronque: true`).
3. Relever les tableaux à partir de `agregats.web` (cœur du périmètre) et `agregats.ensemble` ; les
   chemins sont listés dans la section 5 du rapport 2026-12.
4. **Relire les extraits** (`extraits`) : supprimer tout nom d'entreprise ou de marque resté
   visible avant de les citer.
5. **Estimer les faux positifs** : tirer 20 offres « IA » au hasard dans le fichier brut, les relire
   sur France Travail, noter combien parlent vraiment du poste.
6. Comparer avec l'année précédente seulement si `versionMethode` et `parametres` sont identiques.
7. Séparer ce qui est mesuré de ce qui est supposé : toute affirmation sans chiffre du JSON est
   marquée *hypothèse*.
8. Mettre à jour le tableau en haut de ce README.

## 4. Faire évoluer la méthode

- Le dictionnaire est l'objet `DICTIONNAIRE` de
  [`scripts/veille-offres-ia.mjs`](../../scripts/veille-offres-ia.mjs). Ajouter un outil ou un terme
  (nouveau nom d'assistant de code, nouveau protocole) y suffit ; incrémenter alors
  `VERSION_METHODE` et le signaler dans le rapport, car les chiffres ne sont plus comparables
  terme à terme.
- Vérifier chaque année les codes ROME (`referentielRome` du JSON) : le ROME 4.0 a déjà déplacé le
  développeur web de M1805 vers M1855. Un code `obsolete: true` ou une appellation qui change de
  fiche demande de modifier `CODES_WEB` ou `CODES_VOISINS`.
- Tester une modification du dictionnaire avec `--fixture` sur quelques offres construites à la
  main, avant de relancer la collecte.

## 5. Données personnelles

Le script n'envoie à l'API que des critères de recherche. Il ne conserve ni nom de contact, ni
téléphone, ni courriel, ni raison sociale ; le JSON publié ne contient que des agrégats et des
extraits courts, masqués.
