# R4.DWeb-DI.06 Déploiement de services (S4) : épreuve, sujet, corrigé, barème

Contenu réservé aux enseignants, non publié (voir [README](README.md)).

Conforme au PN 2027 (lot 6). Sujet refait : l'ancien sujet (R4.DWeb-DI.08 au PN 2022) évaluait la
configuration de Nginx, passée au S3 (3.7.3, R3.14). Celui-ci garde le déploiement par versions et le
retour arrière, et ajoute les conteneurs, les critères DICP et l'authentification. Les questions de
hachage, de JWT et de CSRF viennent de l'ancien sujet du back de 2022.

| | |
|---|---|
| **Ressource** | R4.DWeb-DI.06 Déploiement de services, PN 2027 (10 h dont 5 de TP) ; AC24.06 « Configurer une solution d’hébergement adaptée aux besoins ». Au PN 2022 : R4.DWeb-DI.08 |
| **Chapitres évalués** | 4.3.2 Déployer une application · 4.3.3 Conteneurs : premiers pas · 4.3.4 Sécurité : DICP et cryptographie · 4.3.5 Authentification et sessions · 4.3.6 Sécurité web fondamentale (CSRF) |
| **Format** | Lecture et prédiction sur papier (25 min) ; labo sur machine : conteneuriser une API, compléter un déploiement par versions avec retour arrière, mesurer ce que vaut une table de mots de passe volée (1 h 05) ; oral au poste (10 min par étudiant, pendant la partie B) |
| **Durée totale** | 1 h 30 de composition (séance D6 du plan), oral compris dans la partie B |
| **Note** | /20 : A papier /6, B labo /10, C oral /4 |

## Conditions

- **Documents autorisés** : le livre, `man`, la documentation de Docker et de Bash. **IA non
  autorisée.**
- **Pourquoi** : les chapitres 4.3.2 et 4.3.3 se terminent par « Vérifier un script généré » et
  « Un Dockerfile généré, accepté sur preuves », 4.3.5 par « Prouver qu'un code d'authentification est
  sûr ». Un script de déploiement et un Dockerfile sont les endroits où une ligne plausible (`rm -r`
  sur une variable vide, un secret dans une instruction `ENV`, un conteneur qui tourne en `root`)
  coûte le plus cher. L'épreuve vérifie que l'étudiant sait écrire ces lignes, les prouver par une
  commande, et revenir en arrière.
- **Postes** : Linux ou WSL, Node.js LTS, Docker (moteur démarré, image `node:26-alpine` **déjà
  téléchargée** : l'épreuve ne dépend pas du réseau). Pas besoin de `sudo` : tout se passe dans le
  dossier personnel. Le dossier `fuite/` est fourni avec `node_modules` (`tsx`, `bcryptjs`).
- **Rendu** : `boutique-api/Dockerfile`, `boutique-api/.dockerignore`, `deployer.sh`, `revenir.sh`,
  `fuite/attaque.ts`, `preuves.md`.
- **Oral** : l'enseignant appelle les étudiants un par un pendant la partie B (dix minutes, au
  poste). Avec plus de neuf étudiants par surveillant, prévoyez un second examinateur, ou l'oral au
  début de la séance suivante.

## Partie A : lire et prédire (papier, 25 min, /6)

Chaque réponse est justifiée en une ou deux phrases : une réponse juste sans justification vaut la
moitié des points.

**A1 (1 pt).** Qu'affiche chaque script, et avec quel code de sortie ?

```bash
#!/usr/bin/env bash
set -eu
false | tee journal.txt
echo "Déployé"
```
```bash
#!/usr/bin/env bash
set -euo pipefail
false | tee journal.txt
echo "Déployé"
```

**A2 (1 pt).** Le site est servi depuis `~/boutique/current`, un lien symbolique vers
`releases/20270312-101500`. On le fait pointer vers la version précédente. Le site statique
revient-il en arrière ? L'API Node lancée depuis `current/api/` aussi ? Et la base de données, si
la nouvelle version avait supprimé une colonne ?

**A3 (1,5 pt).** L'API ci-dessous écoute `process.env.HOTE ?? '127.0.0.1'`, port 3000. On construit
l'image, puis on lance `docker run -d --name api -p 8081:3000 boutique-api`.

```dockerfile
FROM node:26-alpine
WORKDIR /app
COPY . .
RUN npm ci
ENV NODE_ENV=production JWT_SECRET=s3cr3t-boutique
EXPOSE 3000
CMD ["node", "serveur.mjs"]
```

1. On modifie une ligne de `serveur.mjs` et on reconstruit : quelles étapes sont refaites ?
2. Que répond `curl http://localhost:8081/api/sante` ? Pourquoi ?
3. Qui peut lire la valeur de `JWT_SECRET`, et comment ?
4. Sous quel utilisateur tourne le processus Node ? Pourquoi est-ce un problème ?

**A4 (1 pt).** L'application de réservation de salles d'un IUT applique quatre mesures. Pour chacune,
quel critère DICP protège-t-elle d'abord ?

1. Les mots de passe sont stockés avec bcrypt.
2. La base est sauvegardée chaque nuit sur une autre machine, et la restauration est testée chaque
   mois.
3. Chaque suppression de réservation est inscrite dans un journal, avec le compte et l'heure.
4. Le prestataire de paiement signe ses notifications par un HMAC, que le serveur vérifie.

**A5 (0,75 pt).** Une application range un JWT dans `localStorage` et l'envoie dans l'en-tête
`Authorization`. Citez deux conséquences par rapport à une session dans un cookie `HttpOnly` : une
sur le vol par XSS, une sur la déconnexion d'un compte compromis.

**A6 (0,75 pt).** Le cookie de session est `SameSite=Lax`. L'application ajoute une route qui annule
une réservation. Une page piégée, sur un autre site, envoie automatiquement un formulaire vers cette
route. L'annulation réussit-elle si la route est en `POST` ? Si elle est en `GET` et que la page
piégée redirige le navigateur vers son adresse ? Quelle règle en tirer ?

### Réponses attendues (A)

A1 et A3 ont été exécutés (Bash 5 ; Docker 29, image `node:26-alpine`).

| | Réponse | Chapitre |
|---|---|---|
| A1 | Premier : `Déployé`, code 0 (le statut d'un tube est celui de sa **dernière** commande, `tee`, qui réussit). Second : rien, code 1 (`pipefail` : le tube échoue si l'une de ses commandes échoue) | 4.3.2 « Le script de déploiement » (quiz `set -e`) |
| A2 | Le statique : oui, dès la bascule. L'API : **non**, tant que le processus n'est pas redémarré (il a chargé l'ancien code en mémoire). La base : non, une migration ne se défait pas en changeant de code ; d'où « ajouter d'abord, retirer plus tard » et la sauvegarde avant migration | 4.3.2 « Une API sur un VPS », « Prévoir le retour arrière » |
| A3 | 1. `COPY . .` **et** `RUN npm ci`, puis tout ce qui suit : le code est copié avant l'installation, donc toute modification invalide le cache de `npm ci` (observé : `WORKDIR` seul en `CACHED`). 2. Aucune réponse (`Connection reset by peer`) : l'API écoute `127.0.0.1`, le `localhost` du conteneur ; les connexions venues de `-p` arrivent par son interface réseau. Il faut `HOTE=0.0.0.0`. 3. Toute personne qui a l'image : `docker image inspect boutique-api` affiche `JWT_SECRET=s3cr3t-boutique` ; le secret se passe au lancement (`--env-file`, `-e`). 4. `root` (aucune ligne `USER`) : si une faille de l'API est exploitée, l'attaquant a tous les droits dans le conteneur | 4.3.3 « Un premier Dockerfile », « Construire et lancer » (« L'API écoute localhost »), « Configurer sans reconstruire », « Chasse aux erreurs » |
| A4 | 1. Confidentialité (des mots de passe d'une base volée). 2. Disponibilité (une sauvegarde **restaurable**). 3. Preuve (traçabilité : qui a supprimé, et quand). 4. Intégrité, et authenticité de l'origine (une notification falsifiée ou modifiée est rejetée). Accepter « intégrité » pour 2 si l'étudiant parle de restaurer des données altérées, à condition de citer aussi la disponibilité | 4.3.4 « Les critères DICP », « Des besoins aux outils » |
| A5 | Un script injecté (XSS) **lit** le jeton dans `localStorage` et l'envoie ailleurs ; un cookie `HttpOnly` n'est pas lisible par le script. Un JWT reste valable jusqu'à son expiration : pour déconnecter un compte compromis, il faut une expiration courte ou une liste de révocation ; une session se détruit côté serveur | 4.3.5 « Se souvenir de l'utilisateur : session ou jeton » |
| A6 | `POST` : non, `SameSite=Lax` n'envoie pas le cookie sur un `POST` venu d'un autre site. `GET` avec navigation de haut niveau (redirection, lien) : **oui**, `Lax` envoie le cookie dans ce cas. Règle : une action qui modifie n'est jamais en `GET` (et un jeton CSRF pour les actions sensibles) | 4.3.6 « 3. CSRF » |

Barème : A1 0,5 par script ; A2 0,33 par élément ; A3 0,25, 0,5, 0,5, 0,25 ; A4 0,25 par mesure ;
A5 et A6 0,375 + 0,375.

## Partie B : labo (machine, 1 h 05, /10)

### Préparation (enseignant, avant l'épreuve)

Sur chaque poste : Node.js LTS, Docker, `docker pull node:26-alpine`. Dans le dossier personnel de
l'étudiant, trois dossiers et quelques archives.

**Les archives de version** sont fabriquées par ce script (une fois, sur la machine de
l'enseignant), puis copiées sur les postes :

```bash
#!/usr/bin/env bash
# Fabrique une archive de version du site (fournie aux étudiants) : ./fabriquer-version.sh v1
set -euo pipefail
V="${1:?usage : ./fabriquer-version.sh <version>}"
T="$(mktemp -d)"
mkdir -p "$T/dist/assets"
cat > "$T/dist/index.html" <<HTML
<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Boutique</title>
<script type="module" src="/assets/app-$V.js"></script></head><body><div id="app"></div></body></html>
HTML
echo "console.log('boutique $V');" > "$T/dist/assets/app-$V.js"
echo "$V" > "$T/dist/version.txt"
tar -czf "boutique-$V.tar.gz" -C "$T" dist
rm -r "$T"
echo "boutique-$V.tar.gz"
```

```bash
./fabriquer-version.sh v1 && ./fabriquer-version.sh v2 && ./fabriquer-version.sh v3
# Une archive incomplète, pour éprouver les gardes du script :
mkdir -p t/dist && echo '<!doctype html><title>?</title>' > t/dist/index.html
tar -czf casse.tar.gz -C t dist && rm -r t
```

**Le serveur du site**, `servir.mjs` (fourni, à ne pas modifier) : il remplace Nginx, dont la
configuration a été évaluée au S3. Il relit le lien `current` à chaque requête.

```js
// servir.mjs : sert le dossier RACINE/current/dist sur http://localhost:8080 (fourni, à ne pas modifier).
// Le lien current est relu à chaque requête : une bascule est visible immédiatement.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, normalize, extname } from 'node:path';
import { homedir } from 'node:os';

const RACINE = process.env.RACINE ?? join(homedir(), 'boutique');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.txt': 'text/plain; charset=utf-8' };

createServer(async (req, res) => {
  const chemin = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
  const fichier = join(RACINE, 'current', 'dist', chemin.endsWith('/') ? chemin + 'index.html' : chemin);
  try {
    const contenu = await readFile(fichier);
    res.writeHead(200, { 'Content-Type': TYPES[extname(fichier)] ?? 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(contenu);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Introuvable\n');
  }
}).listen(8080, '127.0.0.1', () => console.log(`Sert ${RACINE}/current/dist sur http://localhost:8080`));
```

**L'API à conteneuriser**, dossier `boutique-api/` :

`serveur.mjs`
```js
// serveur.mjs : l'API de la boutique (fournie, à ne pas modifier)
import { createServer } from 'node:http';
import { userInfo } from 'node:os';

const PORT = Number(process.env.PORT ?? 3000);
const HOTE = process.env.HOTE ?? '127.0.0.1';

createServer((req, res) => {
  res.setHeader('Content-Type', 'application/json');
  if (req.url === '/api/sante') {
    res.end(JSON.stringify({
      ok: true,
      env: process.env.NODE_ENV ?? 'development',
      utilisateur: userInfo().username,
      secretConfigure: Boolean(process.env.JWT_SECRET),
    }));
    return;
  }
  res.statusCode = 404;
  res.end(JSON.stringify({ erreur: 'Introuvable' }));
}).listen(PORT, HOTE, () => console.log(`API sur ${HOTE}:${PORT}`));
```

`package.json` (aucune dépendance : `npm ci` fonctionne sans réseau)
```json
{
  "name": "boutique-api",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": { "start": "node serveur.mjs" }
}
```

`package-lock.json` : produit par `npm install --package-lock-only`. `.env` (labo seulement) :
`JWT_SECRET=labo-r406-valeur-aleatoire-a-changer`.

**La table volée**, dossier `fuite/` : `package.json` (`{ "type": "module" }`), `node_modules`
(`tsx`, `bcryptjs`), `dictionnaire.txt` (vingt mots, un par ligne : `azerty`, `123456`,
`motdepasse`, `soleil`, `musique`, `piano`, `guitare`, `violon`, `violoncelle`, `trompette`,
`batterie`, `solfege`, `doremi`, `bonjour`, `liberte`, `2027`, `iut2027`, `chocolat`, `football`,
`marseille`) et `comptes.json`, produit par ce script (les mots de passe ne sont pas distribués) :

```js
// fabriquer-fuite.mjs (enseignant) : produit comptes.json, la table « volée » de l'épreuve
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
const sha256 = (s) => createHash('sha256').update(s).digest('hex');
const comptes = [
  ['ana@ecole-musique.test', 'violoncelle'],
  ['ben@ecole-musique.test', 'Tr0mb0ne!2027-ben'],
  ['chloe@ecole-musique.test', 'soleil'],
  ['david@ecole-musique.test', 'soleil'],
  ['prof@ecole-musique.test', 'Sol-Fa-Si-2027!prof'],
].map(([email, mdp]) => ({ email, empreinte: sha256(mdp) }));
writeFileSync('comptes.json', JSON.stringify(comptes, null, 2) + '\n');
```

**Le script de déploiement à compléter**, `deployer.sh` :

```bash
#!/usr/bin/env bash
# deployer.sh : installe une archive de version et bascule le site dessus.
# Usage : ./deployer.sh boutique-v2.tar.gz
set -euo pipefail

ARCHIVE="${1:?usage : ./deployer.sh <archive.tar.gz>}"
RACINE="${RACINE:-$HOME/boutique}"
URL="${URL:-http://localhost:8080}"
GARDER=3

[ -f "$ARCHIVE" ] || { echo "Archive introuvable : $ARCHIVE" >&2; exit 1; }

# 1. Extraire dans un dossier de version neuf (le site en ligne n'est pas touché)
NOM="$(date +%Y%m%d-%H%M%S)"
CIBLE="$RACINE/releases/$NOM"
mkdir -p "$RACINE/releases"
mkdir "$CIBLE"
tar -xzf "$ARCHIVE" -C "$CIBLE"

# 2. À écrire : refuser une archive incomplète (dist/index.html absent, ou dist/version.txt
#    absent ou vide), sans laisser de dossier derrière soi. Lire la version dans VERSION.

# 3. À écrire : faire pointer current vers releases/$NOM en une seule opération.

# 4. À écrire : vérifier par HTTP que $URL/version.txt renvoie $VERSION.

# 5. À écrire : ne garder que les $GARDER dernières versions, jamais celle en ligne.

echo "Version $VERSION en ligne ($NOM)"
```

### Énoncé distribué

> Vous mettez en service la boutique d'un festival. Le site statique est déployé par versions dans
> `~/boutique` et servi par `node servir.mjs` (laissez-le tourner dans un terminal) ; l'API part dans
> un conteneur. On vous remet aussi une copie de la table des comptes d'une ancienne application de
> l'école de musique partenaire, trouvée sur un serveur de sauvegarde ouvert à tous.
>
> - **B1. Conteneuriser l'API** (`boutique-api/`, sans modifier `serveur.mjs`). Écrivez le
>   `Dockerfile` et le `.dockerignore`. Exigences : version de Node fixée ; une modification du code
>   ne relance pas l'installation des paquets ; processus sans privilèges ; aucun secret dans
>   l'image ; l'API répond sur `http://localhost:8081/api/sante`. Le secret est passé au lancement
>   par le fichier `.env`. Dans `preuves.md`, une commande et sa sortie par exigence.
> - **B2. Déployer par versions.** Complétez les étapes 2 à 5 de `deployer.sh`, écrivez
>   `revenir.sh` (rebascule sur la version précédente et affiche la version servie). Démonstration
>   dans `preuves.md`, commande et sortie : déployez v1, v2, v3 ; tentez `casse.tar.gz` (le site doit
>   rester en v3) ; revenez en arrière ; montrez la liste des versions gardées après un quatrième
>   déploiement. En trois lignes : ce que votre retour arrière ne ramènerait **pas** si le site avait
>   une API et une base.
> - **B3. La table volée** (`fuite/`). Écrivez `attaque.ts`, lancé par `npx tsx attaque.ts`, qui
>   établit ce que vaut cette table pour un attaquant : les comptes qui partagent un mot de passe ;
>   les mots de passe retrouvés avec `dictionnaire.txt`, et le temps mis ; puis le temps d'un essai
>   contre une empreinte **bcrypt de coût 12** (fabriquez-en une avec `bcrypt.hash`), extrapolé à un
>   dictionnaire d'un million de mots. Dans `preuves.md` : la sortie, le critère DICP atteint, et ce
>   que vous faites dès aujourd'hui pour les comptes concernés (trois mesures).
>
> Les attaques se font uniquement sur les fichiers fournis. La même démarche contre un service réel
> sans autorisation est une infraction.

### Corrigé (B)

Rejoué dans un labo (Docker 29 et `node:26-alpine` ; Bash 5 ; Node 22 ; bcryptjs 3) : les sorties
ci-dessous sont celles obtenues.

**B1**

```dockerfile
# Dockerfile : l'API de la boutique (aucune étape de compilation)
FROM node:26-alpine
WORKDIR /app

# 1. Les dépendances d'abord : couche gardée en cache tant que package*.json ne change pas
COPY package*.json ./
RUN npm ci --omit=dev

# 2. Le code ensuite
COPY . .

# 3. L'exécution : production, sans privilèges, sur toutes les interfaces du conteneur
ENV NODE_ENV=production HOTE=0.0.0.0
USER node
EXPOSE 3000
CMD ["node", "serveur.mjs"]
```

```text
# .dockerignore
node_modules
.git
.env
.env.*
```

```text
$ docker build -t boutique-api .
$ docker run -d --name api -p 8081:3000 --env-file .env boutique-api
$ docker logs api
API sur 0.0.0.0:3000
$ curl -s http://localhost:8081/api/sante
{"ok":true,"env":"production","utilisateur":"node","secretConfigure":true}
$ docker exec api whoami
node
$ docker exec api ls -a /app
.  ..  .dockerignore  Dockerfile  package-lock.json  package.json  serveur.mjs
$ docker image inspect boutique-api --format '{{json .Config.Env}}'
["PATH=…","NODE_VERSION=26.15.1","NODE_ENV=production","HOTE=0.0.0.0"]
$ docker run --rm boutique-api node -e "console.log(process.env.JWT_SECRET ?? 'absent')"
absent
```

Après une modification de `serveur.mjs`, `docker build` affiche `CACHED` pour `WORKDIR`,
`COPY package*.json` et `RUN npm ci`, et ne refait que `COPY . .`.

Le piège du sujet est `HOTE` : sans `HOTE=0.0.0.0` (dans le Dockerfile, ou `-e HOTE=0.0.0.0` au
lancement), le journal affiche `API sur 127.0.0.1:3000` et `curl` reçoit `Connection reset by peer`
(observé). Les deux emplacements sont justes : ce n'est pas un secret. Accepter `npm ci` sans
`--omit=dev` (il n'y a aucune dépendance), et l'ajout de `Dockerfile` au `.dockerignore`. Le port
8081 est imposé parce que `servir.mjs` occupe déjà le 8080 : un étudiant qui lance `-p 8080:3000`
reçoit `address already in use`, et doit savoir lire ce message.

**B2** (étapes 2 à 5 de `deployer.sh`)

```bash
# 2. Vérifier la version extraite AVANT de basculer
if [ ! -f "$CIBLE/dist/index.html" ] || [ ! -s "$CIBLE/dist/version.txt" ]; then
  echo "Archive incomplète : bascule annulée" >&2
  rm -r "$CIBLE"
  exit 1
fi
VERSION="$(cat "$CIBLE/dist/version.txt")"

# 3. Basculer : un nouveau lien, puis un renommage (atomique) à la place de l'ancien
ln -sfn "releases/$NOM" "$RACINE/current.tmp"
mv -T "$RACINE/current.tmp" "$RACINE/current"

# 4. Vérifier ce que sert réellement le serveur
EN_LIGNE="$(curl --fail --silent --show-error "$URL/version.txt")"
if [ "$EN_LIGNE" != "$VERSION" ]; then
  echo "En ligne : $EN_LIGNE, attendu : $VERSION. Revenez en arrière avec ./revenir.sh" >&2
  exit 1
fi

# 5. Ne garder que les $GARDER dernières versions (jamais celle en ligne)
ls -1 "$RACINE/releases" | sort | head -n -"$GARDER" | while read -r ancienne; do
  [ "releases/$ancienne" = "$(readlink "$RACINE/current")" ] || rm -r "$RACINE/releases/$ancienne"
done
```

`revenir.sh`
```bash
#!/usr/bin/env bash
# revenir.sh : rebascule sur la version précédente.
set -euo pipefail
RACINE="${RACINE:-$HOME/boutique}"
URL="${URL:-http://localhost:8080}"

ACTUELLE="$(basename "$(readlink "$RACINE/current")")"
PRECEDENTE="$(ls -1 "$RACINE/releases" | sort | grep -B1 -x "$ACTUELLE" | head -n 1)"
if [ -z "$PRECEDENTE" ] || [ "$PRECEDENTE" = "$ACTUELLE" ]; then
  echo "Aucune version antérieure à $ACTUELLE" >&2
  exit 1
fi
ln -sfn "releases/$PRECEDENTE" "$RACINE/current.tmp"
mv -T "$RACINE/current.tmp" "$RACINE/current"
echo "Retour à $PRECEDENTE : $(curl --fail --silent --show-error "$URL/version.txt")"
```

Sorties obtenues (une seconde d'attente entre deux déploiements, voir plus bas) :

```text
$ ./deployer.sh boutique-v1.tar.gz   → Version v1 en ligne (20261219-232208)
$ ./deployer.sh boutique-v2.tar.gz   → Version v2 en ligne (20261219-232209)
$ ./deployer.sh boutique-v3.tar.gz   → Version v3 en ligne (20261219-232210)
$ ./deployer.sh casse.tar.gz         → Archive incomplète : bascule annulée   (code 1)
$ readlink ~/boutique/current        → releases/20261219-232210
$ ./revenir.sh                       → Retour à 20261219-232209 : v2
$ ./revenir.sh                       → Retour à 20261219-232208 : v1
$ ./revenir.sh                       → Aucune version antérieure à 20261219-232208   (code 1)
$ ./deployer.sh boutique-v3.tar.gz   → Version v3 en ligne (20261219-232214)
$ ls ~/boutique/releases             → 20261219-232209  20261219-232210  20261219-232214
```

Limites attendues (trois lignes) : l'API garde l'ancien code tant que son processus n'est pas
redémarré ; la base n'est pas restaurée (une migration ne se défait pas) ; les navigateurs et les
proxys peuvent garder en cache d'anciens fichiers (ici `no-cache`, mais pas partout).

**Défaut connu, utile pour l'oral** : deux déploiements dans la même seconde visent le même
dossier. Avec `mkdir` **sans** `-p` (dans le squelette), le second échoue (`File exists`, observé)
au lieu d'extraire par-dessus la version précédente ; avec `mkdir -p`, une archive incomplète
passerait la garde en trouvant le `version.txt` de la version d'avant. Un étudiant qui l'explique
seul a le bonus de l'oral.

**B3**

```ts
// attaque.ts : ce que vaut la table comptes.json si elle a été volée.
// Usage : npx tsx attaque.ts
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import bcrypt from 'bcryptjs';

const comptes = JSON.parse(readFileSync('comptes.json', 'utf8')) as { email: string; empreinte: string }[];
const mots = readFileSync('dictionnaire.txt', 'utf8').split('\n').filter(Boolean);
const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');

// 1. Sans sel, deux mots de passe identiques donnent deux empreintes identiques
const parEmpreinte = new Map<string, string[]>();
for (const c of comptes) parEmpreinte.set(c.empreinte, [...(parEmpreinte.get(c.empreinte) ?? []), c.email]);
for (const emails of parEmpreinte.values()) {
  if (emails.length > 1) console.log(`Même mot de passe : ${emails.join(', ')}`);
}

// 2. Attaque par dictionnaire : une empreinte par mot, comparée à toute la table
let debut = performance.now();
const tombes: string[] = [];
for (const m of mots) {
  const e = sha256(m);
  for (const c of comptes) if (c.empreinte === e) tombes.push(`${c.email} (${m})`);
}
let ms = performance.now() - debut;
console.log(`SHA-256 : ${mots.length} mots essayés contre ${comptes.length} comptes en ${ms.toFixed(2)} ms ; tombés : ${tombes.join(', ')}`);

// 3. Le même mot de passe sous bcrypt (coût 12) : temps d'un essai, extrapolé à un million de mots
const empreinteBcrypt = await bcrypt.hash('violoncelle', 12);
debut = performance.now();
let trouve = '';
for (const m of mots) if (await bcrypt.compare(m, empreinteBcrypt)) trouve = m;
ms = performance.now() - debut;
const parEssai = ms / mots.length;
console.log(`bcrypt (coût 12) : ${parEssai.toFixed(0)} ms par essai ; un million de mots : ${((parEssai * 1e6) / 3.6e6).toFixed(0)} h ` +
  `contre UNE empreinte ; mot retrouvé quand même : ${trouve || 'aucun'}`);
```

Sortie obtenue (`tsc --strict` sans erreur) :

```text
Même mot de passe : chloe@ecole-musique.test, david@ecole-musique.test
SHA-256 : 20 mots essayés contre 5 comptes en 0.31 ms ; tombés : chloe@ecole-musique.test (soleil), david@ecole-musique.test (soleil), ana@ecole-musique.test (violoncelle)
bcrypt (coût 12) : 344 ms par essai ; un million de mots : 96 h contre UNE empreinte ; mot retrouvé quand même : violoncelle
```

Les temps varient d'un poste à l'autre (rejouez avant l'épreuve) ; ce qui compte est le rapport, de
l'ordre du million, et le fait que l'empreinte SHA-256 se calcule **une fois par mot pour toute la
table**, alors que le sel de bcrypt oblige à recommencer pour chaque compte.

Réponses attendues dans `preuves.md` : critère atteint, la **confidentialité** (des mots de passe,
et de tout ce qu'ils protègent ailleurs, puisqu'ils sont souvent réutilisés) ; trois mesures parmi :
réinitialiser les mots de passe des comptes concernés (tous, puisque la table a fuité), les prévenir
pour qu'ils changent ce mot de passe là où ils l'ont réutilisé, migrer vers bcrypt (ou Argon2,
scrypt) à la prochaine connexion, refuser les mots de passe de dictionnaire, limiter les tentatives
de connexion, retirer la sauvegarde exposée et chercher depuis quand elle l'était (journaux : la
preuve).

### Barème B (/10)

| Critère | Points | Attendu |
|---|---|---|
| B1 Dockerfile | 2 | Version fixée, `package*.json` copié et installé avant le code, `npm ci`, `USER node`, `HOTE=0.0.0.0`, `CMD` qui lance Node directement |
| B1 secrets et preuves | 1,5 | `.dockerignore` qui exclut `.env` et `node_modules`, secret passé par `--env-file` ; une preuve exécutée par exigence (`curl`, `whoami`, `ls -a /app` ou `image inspect`, sortie de `build` avec `CACHED`) |
| B2 `deployer.sh` | 2,5 | Garde avant bascule qui nettoie son dossier ; bascule atomique (`mv -T`) ; vérification HTTP ; ménage qui épargne `current` |
| B2 `revenir.sh` et démonstration | 1,5 | Version précédente trouvée par l'ordre des dossiers, bascule et vérification ; démonstration complète, dont `casse.tar.gz` sans effet sur le site ; trois limites |
| B3 attaque | 1,5 | Empreintes identiques repérées, mots de passe retrouvés, temps mesurés et extrapolés avec un calcul juste |
| B3 analyse | 1 | Critère DICP justifié ; trois mesures dont la réinitialisation ; « bcrypt ralentit, il n'empêche pas de retrouver `violoncelle` » |

## Partie C : oral au poste (10 min, /4)

Deux questions (1 pt chacune) et une manipulation (2 pts), sans IA. Changez de choix d'un étudiant à
l'autre.

- « Que fait `mv -T current.tmp current` que `ln -sfn … current` seul ne garantit pas ? » (Un
  renommage remplace le lien en une seule opération : aucune requête ne voit un lien absent.)
- « Votre script contient `rm -r "$RACINE/releases/$ancienne"`. Que se passe-t-il si `RACINE` est
  vide ? Qu'est-ce qui l'empêche ici ? » (`set -u` et la valeur par défaut ; jamais de `rm -r` sur
  une variable non vérifiée.)
- « Pourquoi `mkdir` sans `-p` pour le dossier de version ? » (Voir le défaut connu.)
- « Votre API part en production derrière un proxy inverse en HTTPS. Faut-il publier le port du
  conteneur sur toutes les interfaces ? » (Non : `-p 127.0.0.1:8081:3000`, seul le proxy y accède ;
  4.3.3 « Garder des données : les volumes », même règle pour la base.)
- « Vous choisissez un JWT pour l'API : quelle durée de vie, et où le rangez-vous ? » (Courte,
  cookie `HttpOnly`, `Secure`, `SameSite` ; 4.3.5.)
- « Classez les besoins DICP de la boutique (disponibilité, intégrité, confidentialité, preuve), du
  plus fort au plus faible, et dites ce que ce classement change à votre déploiement. »
- **Relecture d'un code généré** : « Un assistant propose ce Dockerfile : `FROM node:latest`,
  `COPY . .`, `RUN npm install`, `CMD npm start`. Que refusez-vous, et comment le prouvez-vous ? »
  (Version non fixée ; tout le dossier copié, `.env` compris s'il n'y a pas de `.dockerignore` ;
  `npm install` au lieu de `npm ci` ; aucun `USER` : le conteneur tourne en `root` ; `npm start`
  s'interpose entre Docker et Node pour le signal d'arrêt. Preuves : `docker run --rm <image> id -u`,
  `docker run --rm <image> ls -a`. 4.3.3, activité « Un Dockerfile généré, accepté sur preuves » ;
  d'autres *diffs* avec corrigés : [banque de diffs](banque-diffs/).)

**Manipulations (5 min, prédire d'abord)** : faire garder cinq versions au lieu de trois et le
prouver ; refuser le déploiement si l'archive contient un fichier `.env` (`tar -tzf`) ; lancer le
conteneur avec un port publié sur `127.0.0.1` seulement et montrer la différence avec
`docker ps` ; passer bcrypt au coût 13 et prédire le nouveau temps (le double).

Barème C : explication juste et dans ses mots (1), partielle (0,5), récitée ou absente (0).
Manipulation : réussie avec prédiction juste (2), réussie après tâtonnement (1), non réussie (0).

## Règles de plafonnement

1. **Secret écrit dans le Dockerfile** (`ENV JWT_SECRET=…`) ou `.env` copié dans l'image : B1
   plafonné à 1,5/3,5.
2. **Script qui bascule avant de vérifier** (le site en ligne casse avec `casse.tar.gz`) :
   `deployer.sh` plafonné à 1/2,5.
3. **`rm -r` sur un chemin construit sans garde** (variable qui peut être vide, sans `set -u` ni
   valeur par défaut) : `deployer.sh` plafonné à 1,5/2,5.
4. **Attaque dirigée vers autre chose que les fichiers fournis** : épreuve annulée et signalement,
   conformément au règlement de l'établissement.
5. **Code non expliqué** à l'oral (0 aux deux questions) : note finale plafonnée à 10/20.

## Variantes

- **Domaine** : billetterie d'un concert, réservation de vélos, prêt de matériel d'une
  médiathèque ; changez les noms des archives, de l'API et des comptes.
- **A3** : `CMD ["npm", "run", "dev"]` (serveur de développement en production), `FROM node:latest`,
  `npm install` à la place de `npm ci` (la chasse aux erreurs de 4.3.3 en donne la liste) ; un
  `.dockerignore` absent avec un `.env` dans le dossier (le secret est dans l'image : `docker run
  --rm image cat /app/.env`).
- **B1** : une API TypeScript avec une étape `npm run build` (le Dockerfile du chapitre 4.3.3) ; une
  API qui écrit un fichier, à garder dans un volume nommé.
- **B3** : changez les mots de passe et le dictionnaire (gardez deux comptes au même mot de passe et
  un mot de passe fort qui résiste) ; remplacez bcrypt par `scrypt` de `node:crypto`, que l'ANSSI
  cite parmi les fonctions recommandées (4.3.4 « Hachage : vérifier une empreinte »).
- **A4** : d'autres mesures (chiffrement AES-GCM d'un IBAN en base, attribut `integrity` d'un
  script tiers, compte par personne, conteneur relancé automatiquement). Gardez une mesure par
  critère.

Rejouez la partie B entière sur un poste de l'épreuve avant chaque session : versions de Docker et
de Node, temps de bcrypt, port 8080 libre.
