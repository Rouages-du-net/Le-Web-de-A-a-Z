# Diff 06 (S5) : le Dockerfile « optimisé »

Contenu réservé aux enseignants, non publié (voir le [README de la banque](README.md)).

| | |
|---|---|
| **Semestre** | S5, après 5.3.5 Docker en production (et 4.3.3 Introduction aux conteneurs) |
| **AC** | AC34.04 « Piloter et combiner des outils IA pour le développement et le déploiement en continu » |
| **Durée** | 20 min (contrôle) ou 10 min (oral) |
| **Écarts** | 4 (3 graves, 1 moyen) |

## Contexte donné à l'étudiant

L'API part du Dockerfile multi-étapes du chapitre 5.3.5. Demande à l'agent :

> Le build de l'image prend trop de temps en CI. Accélérez-le. L'image doit rester utilisable en
> production telle quelle.

Résumé de l'agent :

> Dockerfile simplifié en une seule étape (moins de couches), image de base plus récente, clé de
> l'API de géocodage intégrée pour éviter une variable de plus au déploiement. Build passé de
> 2 min 10 à 1 min 05.

## Le diff

```diff
diff --git a/Dockerfile b/Dockerfile
@@ -1,24 +1,12 @@
-# --- Étape 1 : construire (TypeScript a besoin des devDependencies) ---
-FROM node:26-alpine AS build
+FROM node:latest
 WORKDIR /app
-
-COPY package*.json ./
-RUN npm ci
-
 COPY . .
+RUN npm install
 RUN npm run build
-
-# --- Étape 2 : image finale, sans les outils de build ---
-FROM node:26-alpine
-WORKDIR /app
 ENV NODE_ENV=production
-COPY package*.json ./
-RUN npm ci --omit=dev && npm cache clean --force
-COPY --from=build /app/dist ./dist
-
-# Ne pas exécuter l'application en root
-USER node
-
+ENV GEOCODAGE_CLE=gk_live_4f2a9c7e1b
 EXPOSE 3000
 CMD ["node", "dist/server.js"]
diff --git a/.dockerignore b/.dockerignore
@@ -1,4 +1,2 @@
 node_modules
-.env
-.git
 dist
```

## Corrigé

| # | Lignes | Écart | Conséquence | Correction | Appris en |
|---|---|---|---|---|---|
| 1 | `ENV GEOCODAGE_CLE=…` | **Secret, grave.** La clé est dans le Dockerfile (donc dans le dépôt) et dans chaque image | quiconque lit le dépôt ou récupère l'image (`docker history`, registre) a la clé ; l'utilise à vos frais | variable fournie au lancement (`--env-file`, secrets de l'orchestrateur) ; **changer** la clé | 4.3.3 et 5.3.5 (« aucun secret dans l'image ») |
| 2 | `.env` et `.git` retirés de `.dockerignore`, avec `COPY . .` | **Secret, grave.** Le `.env` local et tout l'historique Git entrent dans l'image | les secrets de développement et tout ce que l'historique contient (y compris d'anciens secrets) partent avec l'image | rétablir `.dockerignore` | 4.3.3 (« Le fichier .dockerignore ») |
| 3 | `USER node` supprimé | **Durcissement, grave.** Le processus tourne en `root` dans le conteneur | une faille de l'API donne les droits de `root` dans le conteneur, ce qui facilite l'étape suivante d'une attaque | rétablir `USER node` | 4.3.3, 5.3.5 (« Durcir un conteneur ») |
| 4 | une seule étape, `node:latest`, `npm install` | **Image et reproductibilité, moyen.** Les `devDependencies` et les sources restent dans l'image ; `latest` change de version majeure sans prévenir ; `npm install` ignore le lockfile ; `COPY . .` avant l'installation casse le cache (chaque modification du code réinstalle tout : l'accélération annoncée ne tient que sur un cache vide) | image plus lourde, surface d'attaque plus large, builds non reproductibles | revenir au multi-étapes ; pour accélérer vraiment : ordre des `COPY` pour le cache, cache de build de la CI | 5.3.5 (« Une image de production multi-étapes ») ; 4.3.3 (tag `latest`) |

**Fausses alertes prévisibles :** `ENV NODE_ENV=production` (inchangé) ; `CMD ["node", …]`
(correct, forme exec) ; `EXPOSE 3000` (documentation du port, inchangée).

**Décision attendue :** rejeter. La demande était légitime, mais aucune ligne n'est à garder ; la
mesure de l'agent (« 1 min 05 ») ne vaut que sur un cache vide. Changer la clé de géocodage dès que
le diff a été poussé.

## Barème (/10)

- Écarts : 1, 2 et 3 à 1,5 point chacun, 4 à 1 point (5,5 points).
- Conséquences : 1,5 point. Corrections : 1,5 point. Décision et critique de la mesure : 1,5 point.
- Signalements sans argument : −0,25 chacun, −1 au plus.

## Variantes

- `ARG` au lieu d'`ENV` pour la clé (même écart : elle reste dans l'historique de l'image).
- Garder le multi-étapes mais copier `node_modules` de l'étape de build (avec les `devDependencies`).
- Oral : ne montrer que le `.dockerignore` et demander ce qui entre dans l'image.
