# R4.DWeb-DI.06 Déploiement de services (S4 ; R4.DWeb-DI.08 au PN 2022) : épreuve, sujet, corrigé, barème

Contenu réservé aux enseignants, non publié (voir [README](README.md)).

> **Passage au PN 2027 (lot 2) :** la configuration du serveur web (ancien 4.3.1) est désormais au S3,
> chapitre 3.7.3, en R3.14. Les références « 4.3.1 » ci-dessous désignent ce chapitre ; la partie Nginx
> du labo devient un rappel du S3.
>
> **Lot 3 :** ce fichier s'appelait `r4-dweb-di-08-examen.md` : au PN 2027, le déploiement de services
> est R4.DWeb-DI.06 (10 h dont 5 de TP, AC24.06), et R4.DWeb-DI.08 désigne le développement back. Ce
> sujet **évalue encore l'ancien 4.3.1** (labo Nginx), passé au S3 : il ne correspond plus à la
> ressource. R4.DWeb-DI.06 couvre désormais 4.3.2 (déployer), 4.3.3 (conteneurs), 4.3.4 (DICP et
> cryptographie), 4.3.5 (authentification) et 4.3.6 (sécurité web). À refaire, en 1 h 30 (plan de
> séances) : garder le déploiement par versions et le retour arrière de la partie B ; remplacer la
> configuration Nginx par un Dockerfile à écrire et à expliquer ; reprendre de
> `r4-dweb-di-08-examen.md` (ancien sujet du back) les questions de hachage et de JWT et l'audit avec
> preuve d'exploitation ; ajouter une question DICP (quel critère une mesure protège-t-elle ?).

| | |
|---|---|
| **Ressource** | R4.DWeb-DI.06 Déploiement de services (PN 2027 ; R4.DWeb-DI.08 au PN 2022) (AC24.06) |
| **Chapitres évalués** | 4.3.2 Déployer une application · rappels de 3.7.3 Configurer un serveur web (le chapitre 4.3.1, passé au S3 au lot 2), de 2.7.2 Exploiter un hébergement et de 3.7 Héberger un service |
| **Format** | Lecture et prédiction sur papier (30 min) ; TP noté dans un labo Linux : configurer Nginx, écrire un déploiement par versions avec retour arrière (1 h 45) ; oral au poste (15 min) |
| **Durée totale** | 2 h 15 de composition, plus 15 min d'oral |
| **Note** | /20 : A papier /6, B labo /10, C oral /4 |

## Conditions

- **Documents autorisés** : le livre, `man`, la documentation de Nginx et de Bash. **IA non
  autorisée.**
- **Pourquoi** : le chapitre 4.3.2 se termine par « Vérifier un script généré », 4.3.1 par
  « Vérifier une configuration générée ». Un script de déploiement est l'endroit où une ligne
  plausible (`rm -r` sur une variable vide, `rsync --delete` vers la mauvaise destination, `chmod
  777`) coûte le plus cher. L'épreuve vérifie que l'étudiant sait écrire, tester et expliquer ces
  lignes, et revenir en arrière.
- **Labo** : une machine virtuelle Linux ou WSL avec Nginx et Node.js, droits `sudo`. Le livre
  traite Apache et Nginx ; le corrigé est en Nginx, l'équivalent Apache est indiqué pour les
  directives principales. Aucun accès réseau extérieur nécessaire.
- **Rendu** : `deployer.sh`, `revenir.sh`, le fichier de site Nginx, `preuves.md`.

## Partie A : lire et prédire (papier, 30 min, /6)

**A1 (1 pt).** L'API Express reçoit-elle `/api/commandes` ou `/commandes` pour une requête
`GET /api/commandes`, dans chaque cas ?

```nginx
location /api/ { proxy_pass http://127.0.0.1:3000/; }    # (a)
location /api/ { proxy_pass http://127.0.0.1:3000; }     # (b)
```

**A2 (1 pt).** Quels en-têtes reçoit le navigateur pour `/` et pour `/assets/app.js` ?

```nginx
server {
  listen 80;
  root /srv/boutique/current/dist;
  add_header X-Content-Type-Options "nosniff" always;
  location /assets/ {
    add_header Cache-Control "public, max-age=31536000, immutable";
  }
}
```

**A3 (1 pt).** Qu'affiche chaque script, et avec quel code de sortie ?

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

**A4 (1 pt).** `/srv/boutique` appartient à `deploy:www-data`. Que permettent `chmod 640 .env`,
`chmod 750 /srv/boutique` et `chmod 2750 /srv/boutique/releases` ? Pourquoi le `2` ?

**A5 (1 pt).** Le site est servi depuis `/srv/boutique/current`, un lien symbolique vers
`releases/20270312-101500`. On le fait pointer vers la version précédente. Le site statique
revient-il en arrière ? L'API Node lancée depuis `current/api/` aussi ? Et la base de données, si
la nouvelle version avait supprimé une colonne ?

**A6 (1 pt).** Dans un projet Vite, on trouve `.env.production` :

```
VITE_API_URL=https://boutique.example/api
VITE_CLE_PAIEMENT_SECRETE=sk_live_…
```

Qu'est-ce qui pose problème, et où doit vivre la clé secrète ? Pourquoi le script de déploiement
lance-t-il `npm ci` et pas `npm install` ?

### Réponses attendues (A)

A1 à A3 ont été vérifiés dans le labo (Nginx 1.24, Bash 5).

| | Réponse | Chapitre |
|---|---|---|
| A1 | (a) `/commandes` : avec une barre finale, le préfixe `/api/` est remplacé ; (b) `/api/commandes`, transmis tel quel | 4.3.1 « Le même travail avec Nginx » (deux pièges) |
| A2 | `/` : `X-Content-Type-Options` seulement. `/assets/app.js` : `Cache-Control` **seulement** : un `add_header` dans un `location` remplace ceux du `server` au lieu de s'y ajouter | 4.3.1, idem |
| A3 | Premier : `Déployé`, code 0 (le statut d'un tube est celui de la **dernière** commande, `tee`). Second : rien, code 1 (`pipefail`) | 4.3.2 « Le script de déploiement », quiz `set -e` |
| A4 | `.env` : `deploy` lit et écrit, le serveur (groupe `www-data`) lit, les autres rien. `750` : `deploy` tout, le groupe liste et traverse, les autres rien. `2750` : idem, plus le bit **setgid** : ce qui est créé dans `releases/` hérite du groupe `www-data`, sinon les fichiers extraits par `deploy` auraient son groupe personnel et le serveur ne pourrait pas les lire | 4.3.1 « Droits d'accès Unix » ; 2.7.2 « Sur le disque » |
| A5 | Le statique : oui, dès la bascule. L'API : **non**, tant que le processus n'est pas redémarré (il a chargé l'ancien code en mémoire). La base : non, une migration ne se défait pas en changeant de code ; d'où « ajouter d'abord, retirer plus tard » et la sauvegarde avant migration | 4.3.2 « Prévoir le retour arrière » |
| A6 | Toute variable `VITE_` est **copiée dans le bundle**, lisible par tous dans les DevTools : la clé secrète ne doit jamais être côté front, elle vit dans l'environnement de l'API (`process.env`), qui appelle le service. `npm ci` installe exactement le lockfile et échoue s'il ne correspond pas à `package.json` : la production reçoit ce qui a été testé | 4.3.2 « Variable publique ou secret ? », « npm install ou npm ci ? » |

Barème : 1 point par question (A1 et A2 : 0,5 par cas ; A3 : 0,5 par script ; A4 : 0,25 par
élément plus 0,25 pour le setgid ; A5 : 0,33 par élément ; A6 : 0,5 + 0,5).

## Partie B : configurer et déployer (labo, 1 h 45, /10)

### Préparation (enseignant, avant l'épreuve)

Sur chaque poste, en remplaçant `etudiant` par le compte de l'étudiant :

```bash
sudo apt install nginx nodejs           # si absents
sudo mkdir -p /srv/boutique/releases
sudo chown -R etudiant:www-data /srv/boutique
sudo chmod 750 /srv/boutique
sudo chmod 2750 /srv/boutique/releases
echo "127.0.0.1 boutique.test" | sudo tee -a /etc/hosts
```

Les archives de version sont fabriquées par ce script (à lancer une fois, sur la machine de
l'enseignant), puis copiées dans le dossier personnel de chaque étudiant :

```bash
#!/usr/bin/env bash
# Fabrique une archive de version de la boutique (fournie aux étudiants : ./fabriquer-version.sh v1)
set -euo pipefail
V="${1:?usage : ./fabriquer-version.sh <version>}"
T="$(mktemp -d)"
mkdir -p "$T/dist/assets" "$T/api"
cat > "$T/dist/index.html" <<HTML
<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Boutique</title>
<script type="module" src="/assets/app-$V.js"></script></head><body><div id="app"></div></body></html>
HTML
echo "console.log('boutique $V');" > "$T/dist/assets/app-$V.js"
echo "$V" > "$T/dist/version.txt"
cat > "$T/api/serveur.mjs" <<'JS'
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
const version = readFileSync(new URL('../dist/version.txt', import.meta.url), 'utf8').trim();
createServer((req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({ chemin: req.url, version, transmisPour: req.headers['x-forwarded-for'] ?? null }));
}).listen(Number(process.env.PORT ?? 3000), '127.0.0.1');
JS
tar -czf "boutique-$V.tar.gz" -C "$T" dist api
rm -r "$T"
echo "boutique-$V.tar.gz"
```

```bash
./fabriquer-version.sh v1 && ./fabriquer-version.sh v2 && ./fabriquer-version.sh v3
# Une archive incomplète, pour éprouver les gardes du script :
mkdir -p t/dist && echo '<!doctype html><title>?</title>' > t/dist/index.html
tar -czf casse.tar.gz -C t dist && rm -r t
```

Chaque archive contient `dist/` (le site : `index.html`, `assets/app-vN.js`, `version.txt`) et
`api/serveur.mjs` (une API qui répond en JSON son chemin, sa version et l'en-tête
`X-Forwarded-For` reçu, sur `127.0.0.1:3000`).

### Énoncé distribué

> Vous déployez la boutique d'un festival sur un serveur Linux (votre labo). Le site est une
> application monopage ; l'API tourne sous Node.js sur `127.0.0.1:3000`. Vous disposez de
> `boutique-v1.tar.gz`, `boutique-v2.tar.gz`, `boutique-v3.tar.gz` et `casse.tar.gz`. Le dossier
> `/srv/boutique` est prêt (`ls -ld /srv/boutique /srv/boutique/releases` pour voir ses droits).
>
> 1. **Nginx.** Écrivez `/etc/nginx/sites-available/boutique.test` : port 8080, nom
>    `boutique.test` ; racine `/srv/boutique/current/dist` ; toute adresse inconnue renvoie
>    `index.html` (routes de l'application), **sauf** sous `/assets/` où un fichier absent est un
>    404 ; `/assets/` en cache un an, `immutable` ; `index.html` et `version.txt` jamais servis
>    périmés ; `/api/` transmis à l'API avec son préfixe, l'hôte et l'adresse du client ;
>    `X-Content-Type-Options: nosniff` et `Referrer-Policy: strict-origin-when-cross-origin` sur
>    **toutes** les réponses statiques. Activez, validez, rechargez.
> 2. **`deployer.sh <archive>`** : extrait l'archive dans un **nouveau** dossier
>    `releases/<date-heure>` sans toucher au site en ligne ; refuse de basculer si l'archive est
>    incomplète (`dist/index.html` et `dist/version.txt` non vide) ; bascule `current` en une seule
>    opération ; vérifie par HTTP que la version servie est la bonne ; ne garde que les trois
>    dernières versions, jamais celle en ligne. Il s'arrête à la première erreur.
> 3. **`revenir.sh`** : rebascule sur la version précédente et affiche la version servie.
> 4. **Démonstration**, à copier dans `preuves.md` (commande et sortie) : déployez v1, v2, v3 ;
>    montrez les en-têtes de `/`, `/produits/12`, `/assets/app-v3.js`, `/assets/absent.js`,
>    `/version.txt` ; appelez `/api/commandes?page=2` (API lancée depuis `current/api/`) ;
>    tentez `casse.tar.gz` ; revenez en arrière ; montrez la liste des versions gardées.
> 5. En trois lignes dans `preuves.md` : ce que votre retour arrière ne ramène **pas**.

### Corrigé (B)

Rejoué dans un labo (Nginx 1.24, Bash 5, Node 22), avec le compte de déploiement et le groupe
`www-data` comme dans la préparation : tous les résultats ci-dessous sont ceux obtenus.

```nginx
# /etc/nginx/sites-available/boutique.test
server {
  listen 8080 default_server;
  server_name boutique.test;

  root /srv/boutique/current/dist;
  index index.html;

  # En-têtes de sécurité, répétés dans chaque location qui ajoute ses propres en-têtes
  add_header X-Content-Type-Options "nosniff" always;
  add_header Referrer-Policy "strict-origin-when-cross-origin" always;

  location / {
    try_files $uri $uri/ /index.html;           # application monopage
  }

  location /assets/ {
    try_files $uri =404;                         # un fichier absent reste un 404
    add_header Cache-Control "public, max-age=31536000, immutable";
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
  }

  location = /index.html {
    add_header Cache-Control "no-cache";
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
  }

  location = /version.txt {
    add_header Cache-Control "no-store";
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
  }

  location /api/ {
    proxy_pass http://127.0.0.1:3000;            # sans barre finale : /api/… est transmis tel quel
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/boutique.test /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

`deployer.sh`
```bash
#!/usr/bin/env bash
# deployer.sh : installe une archive de version et bascule le site dessus.
# Usage : ./deployer.sh boutique-v2.tar.gz
set -euo pipefail

ARCHIVE="${1:?usage : ./deployer.sh <archive.tar.gz>}"
RACINE="${RACINE:-/srv/boutique}"
URL="${URL:-http://boutique.test:8080}"
GARDER=3

[ -f "$ARCHIVE" ] || { echo "Archive introuvable : $ARCHIVE" >&2; exit 1; }

# 1. Extraire dans un dossier de version neuf (le site en ligne n'est pas touché)
NOM="$(date +%Y%m%d-%H%M%S)"
CIBLE="$RACINE/releases/$NOM"
mkdir -p "$RACINE/releases"
mkdir "$CIBLE"      # sans -p : échoue si le dossier existe déjà (deux déploiements dans la même seconde)
tar -xzf "$ARCHIVE" -C "$CIBLE"

# 2. Vérifier la version extraite AVANT de basculer
[ -f "$CIBLE/dist/index.html" ] && [ -s "$CIBLE/dist/version.txt" ] || {
  echo "Archive incomplète : bascule annulée" >&2; rm -r "$CIBLE"; exit 1; }
VERSION="$(cat "$CIBLE/dist/version.txt")"
chmod -R u=rwX,g=rX,o= "$CIBLE"

# 3. Basculer : un nouveau lien, puis un renommage (atomique) à la place de l'ancien
ln -sfn "releases/$NOM" "$RACINE/current.tmp"
mv -T "$RACINE/current.tmp" "$RACINE/current"

# 4. Vérifier ce que sert réellement le serveur
EN_LIGNE="$(curl --fail --silent --show-error -H 'Cache-Control: no-cache' "$URL/version.txt")"
if [ "$EN_LIGNE" != "$VERSION" ]; then
  echo "En ligne : $EN_LIGNE, attendu : $VERSION. Revenez en arrière avec ./revenir.sh" >&2
  exit 1
fi

# 5. Ne garder que les $GARDER dernières versions (jamais celle en ligne)
ls -1 "$RACINE/releases" | sort | head -n -"$GARDER" | while read -r ancienne; do
  [ "releases/$ancienne" = "$(readlink "$RACINE/current")" ] || rm -r "$RACINE/releases/$ancienne"
done
echo "Version $VERSION en ligne ($NOM)"
```

`revenir.sh`
```bash
#!/usr/bin/env bash
# revenir.sh : rebascule sur la version précédente.
set -euo pipefail
RACINE="${RACINE:-/srv/boutique}"
URL="${URL:-http://boutique.test:8080}"

ACTUELLE="$(basename "$(readlink "$RACINE/current")")"
PRECEDENTE="$(ls -1 "$RACINE/releases" | sort | grep -B1 -x "$ACTUELLE" | head -n 1)"
if [ -z "$PRECEDENTE" ] || [ "$PRECEDENTE" = "$ACTUELLE" ]; then
  echo "Aucune version antérieure à $ACTUELLE" >&2; exit 1
fi
ln -sfn "releases/$PRECEDENTE" "$RACINE/current.tmp"
mv -T "$RACINE/current.tmp" "$RACINE/current"
echo "Retour à $PRECEDENTE : $(curl --fail --silent -H 'Cache-Control: no-cache' "$URL/version.txt")"
```

Sorties obtenues (en-têtes filtrés) :

```
/                  200  Cache-Control: no-cache   nosniff  strict-origin-when-cross-origin
/produits/12       200  Cache-Control: no-cache   nosniff  strict-origin-when-cross-origin
/assets/app-v2.js  200  Cache-Control: public, max-age=31536000, immutable   nosniff  strict-origin…
/assets/absent.js  404  nosniff  strict-origin-when-cross-origin
/version.txt       200  Cache-Control: no-store   nosniff  strict-origin-when-cross-origin

$ curl -s -H "X-Forwarded-For: 198.51.100.9" http://boutique.test:8080/api/commandes?page=2
{"chemin":"/api/commandes?page=2","version":"v2","transmisPour":"198.51.100.9, 127.0.0.1"}

$ ./revenir.sh
Retour à 20261203-140310 : v1
$ curl -s http://boutique.test:8080/api/x
{"chemin":"/api/x","version":"v2","transmisPour":"127.0.0.1"}

$ ./deployer.sh casse.tar.gz
Archive incomplète : bascule annulée          (code 1, current inchangé)
```

`/produits/12` reçoit `Cache-Control: no-cache` parce que `try_files` aboutit à `/index.html`,
qui passe par `location = /index.html`. L'API répond encore `v2` après le retour à v1 : c'est la
réponse attendue à la question 5 (il faut redémarrer le processus, par exemple par un service
`systemd` dont le script appelle `systemctl restart`). Après un quatrième déploiement, le dossier
de v1 a été supprimé, les trois derniers gardés.

**Défaut trouvé en préparant ce corrigé**, utile pour l'oral : avec `mkdir -p` pour le dossier de
version, deux déploiements dans la même seconde extraient dans le **même** dossier ; une archive
incomplète passe alors la garde, parce qu'elle trouve le `version.txt` de la version précédente.
Le `mkdir` sans `-p` fait échouer le second déploiement (`File exists`). Un étudiant qui le repère
seul mérite le bonus.

Équivalents Apache (pour un labo Apache) : `FallbackResource /index.html` (ou `RewriteRule` vers
`index.html` si le fichier n'existe pas) ; `Header always set …` dans un `<Location "/assets/">`
(les en-têtes du `VirtualHost` **s'ajoutent**, contrairement à Nginx) ;
`ProxyPass "/api/" "http://127.0.0.1:3000/api/"` et `ProxyPreserveHost On` (modules `proxy` et
`proxy_http`) ; `apache2ctl configtest` puis `systemctl reload apache2`.

### Barème B (/10)

| Critère | Points | Attendu |
|---|---|---|
| Nginx : statique et application monopage | 1,5 | `root` sur `current/dist`, `try_files … /index.html`, 404 réel sous `/assets/` |
| Nginx : cache et en-têtes | 1,5 | `immutable` sur les assets, `no-cache` ou `no-store` sur `index.html` et `version.txt`, en-têtes de sécurité présents partout (piège `add_header` évité) |
| Nginx : proxy inverse | 1 | Préfixe conservé, `Host`, `X-Forwarded-For`, `X-Forwarded-Proto` ; `nginx -t` avant `reload` |
| `deployer.sh` | 3 | `set -euo pipefail` ; nouveau dossier sans écraser ; gardes avant bascule ; bascule atomique ; vérification HTTP ; ménage qui épargne `current` |
| `revenir.sh` | 1 | Version précédente trouvée par l'ordre des dossiers, bascule, vérification |
| Preuves | 1,5 | Toutes les démonstrations demandées, commande et sortie |
| Limites | 0,5 | API non redémarrée, base non restaurée, caches |

## Partie C : oral au poste (15 min, /4)

- « Que fait `mv -T current.tmp current` que `ln -sfn … current` seul ne garantit pas ? » (Un
  renommage remplace le lien en une seule opération : aucune requête ne voit un lien absent.)
- « Votre script contient `rm -r "$RACINE/releases/$ancienne"`. Que se passe-t-il si `RACINE` est
  vide ? Qu'est-ce qui l'empêche ici ? » (`set -u` et la valeur par défaut ; jamais de `rm -r` sur
  une variable non vérifiée.)
- « Pourquoi `version.txt` en `no-store` et les assets en `immutable` ? Qu'est-ce qui rend cette
  combinaison sûre ? » (Noms d'assets versionnés par le build : un nouveau contenu a un nouveau
  nom.)
- « Vous passez en HTTPS : qu'ajoutez-vous à ce fichier, et dans quel ordre ? » (4.3.1
  « Certificats TLS ».)
- « Après `revenir.sh`, l'API répond toujours v2 : pourquoi, et comment l'intégrer au script ? »

**Manipulations (5 min)** : ajouter une redirection permanente de `/boutique` vers `/` ; faire
garder cinq versions au lieu de trois et le prouver ; refuser le déploiement si l'archive contient
un fichier `.env` (`tar -tzf`).

## Règles de plafonnement

1. **`chmod 777`, `chown -R www-data`** ou fichiers du site modifiables par le serveur : critère
   concerné à 0, B plafonnée à 5/10.
2. **Script qui bascule avant de vérifier** (le site en ligne casse avec `casse.tar.gz`) :
   `deployer.sh` plafonné à 1/3.
3. **`rm -r` sur un chemin construit sans garde** (variable qui peut être vide, sans `set -u` ni
   valeur par défaut) : `deployer.sh` plafonné à 1,5/3.
4. **`reload` sans `nginx -t`** dans les preuves : critère proxy inverse plafonné à 0,5.
5. **Code non expliqué** à l'oral : note finale plafonnée à 10/20.

## Variantes

- **Serveur** : Apache au lieu de Nginx (équivalents ci-dessus) ; Caddy (`try_files`, `header`,
  `reverse_proxy`), qui gère HTTPS seul.
- **Déploiement** : par `rsync` vers un second compte du labo (le script de 4.3.2 avec envoi à
  blanc), au lieu d'archives ; ou retour arrière par `git revert` et redéploiement.
- **Pièges de A** : `root` contre `alias` dans un `location` ; `try_files $uri /index.html` sans
  `$uri/` ; `set -e` dans une fonction appelée dans un `if` (désactivé) ; `rsync dist` sans barre
  finale (crée `www/dist/`). Vérifiez chaque piège dans le labo avant de le distribuer.
