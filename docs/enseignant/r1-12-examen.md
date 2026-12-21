# R1.12 Hébergement (S1) : épreuve, sujet, corrigé, barème

Contenu réservé aux enseignants, non publié (voir [README](README.md)).

Conforme au PN 2027 (lot 6 : relecture des sujets du S1 et du S2, décembre 2026) : codes, intitulés et
renvois aux chapitres vérifiés ; scénario Apache rejoué (mêmes codes à chaque étape) ; la voie A
(Caddy) reçoit une panne de traversée, qui lui manquait pour suivre le barème de B, et une règle
pour les postes Windows sans WSL (l'ancienne compensation ne retombait pas sur 20).

| | |
|---|---|
| **Ressource** | R1.12 Hébergement, PN 2027 (15 h dont 10 de TP ; AC14.04 « Déployer un site web en utilisant une solution d'hébergement standard » ; l'environnement de travail relève de la composante essentielle CE4.04). Au PN 2022 : R1.13 |
| **Chapitres évalués** | 1.5.1 Le terminal et le système · 1.5.2 Internet et ses protocoles · 1.5.3 Serveur local et déploiement · rappels de 1.1.1 Le navigateur et les requêtes et 1.1.4 Git, premiers pas (GitHub Pages) |
| **Format** | Questions de lecture et de prédiction sur papier (30 min) ; diagnostic et réparation d'un serveur sur machine (1 h), avec un journal d'intervention ; oral au poste (10 min par étudiant, pendant la partie B) |
| **Durée totale** | 1 h 30 de composition (séance HB8 du plan, 1 h 30), oral compris dans la partie B |
| **Note** | /20 : A papier /7, B machine /9, C oral /4 |

## Conditions

- **Documents autorisés** : le livre, les pages de manuel (`man`), la documentation officielle
  d'Apache ou de Caddy. **IA non autorisée.**
- **Pourquoi** : le chapitre 1.5.1 pose la règle « une commande qui supprime, déplace ou
  s'exécute avec `sudo` ne se lance que si vous savez l'expliquer seul ». L'épreuve vérifie
  précisément cela : lire des droits, un journal, une URL ; diagnostiquer couche par couche
  (1.5.2, « Chaque couche a son travail ») ; corriger sans `chmod 777`. Un assistant donnerait la
  commande ; l'épreuve note la preuve et l'explication.
- **Labo** : le labo du chapitre 1.5.3, voie B (Apache sous Linux ou WSL). Pour les postes macOS
  ou Windows sans WSL, la voie A (Caddy) est fournie plus bas, avec des pannes équivalentes.
  L'étudiant doit avoir les droits `sudo` sur son poste (ou sur la machine virtuelle de TP).
- **Oral** : pendant la partie B, au poste. En une heure, un examinateur fait passer six
  étudiants ; au-delà, prévoyez un second examinateur, ou l'oral au début d'une séance suivante.
- **Préparation** : l'enseignant (ou l'étudiant, en début d'épreuve, sur consigne) lance le
  script de préparation. Il ne doit pas être lu avant l'épreuve : il contient les pannes.

## Partie A : lire et prédire (papier, 30 min, /7)

**A1 (1,5 pt).** Sur un serveur Debian, Apache tourne sous le compte `www-data`, qui n'appartient
à aucun autre groupe que `www-data`. Le site est dans `/home/lea/site/`.

```
$ ls -ld /home/lea /home/lea/site
drwxr-x--- 5 lea lea       4096 janv. 12 09:10 /home/lea
drwxr-xr-x 2 lea lea       4096 janv. 12 09:11 /home/lea/site
$ ls -l /home/lea/site
-rw-r----- 1 lea www-data  2048 janv. 12 09:12 index.html
-rw------- 1 lea lea       1024 janv. 12 09:12 contact.html
-rwxr-xr-x 1 lea lea        300 janv. 12 09:12 deploie.sh
```

1. Apache peut-il servir `index.html` ? Justifiez par **tous** les droits en jeu.
2. Un compte `tom` (groupe `etudiants`) peut-il exécuter `deploie.sh` ? Lire `contact.html` ?
3. Quelle commande **minimale** permet à Apache de servir `index.html`, sans donner à quiconque le
   droit de lister `/home/lea` ?

**A2 (1 pt).** Vous êtes dans `/home/lea/sites/festival/css`. Donnez le dossier courant après
chaque commande (elles s'enchaînent) :

```bash
cd ../../archives-2025/images
cd ~/sites/festival
cd ./images/../css
cd /
```

**A3 (1 pt).** Pour chaque adresse, donnez le nom de l'hôte, le port auquel le client se connecte
et le chemin demandé.

```
http://localhost:8080/archives/
https://festival-lumiere.example/programme.html
http://festival.test/
ssh lea@203.0.113.10
```

**A4 (1 pt).** Le site d'une association change d'hébergeur. L'enregistrement DNS avait un TTL de
3600 secondes. Le résolveur de la box de Karim l'a mis en cache à 14 h 00. L'association modifie
la zone à 14 h 30. À 14 h 45, quelle adresse obtient Karim ? Et Inès, dont le résolveur n'avait
jamais demandé ce nom ? À partir de quelle heure, au plus tard, Karim obtient-il la nouvelle
adresse ?

**A5 (1,5 pt).** Extrait du journal d'accès d'Apache (format combiné, une ligne par requête) :

```
192.0.2.14 - - [12/Jan/2027:10:02:11 +0100] "GET /festival/ HTTP/1.1" 200 1532 "-" "Mozilla/5.0"
192.0.2.14 - - [12/Jan/2027:10:02:11 +0100] "GET /festival/images/affiche.jpg HTTP/1.1" 200 84211 "http://localhost/festival/" "Mozilla/5.0"
192.0.2.14 - - [12/Jan/2027:10:02:12 +0100] "GET /favicon.ico HTTP/1.1" 404 196 "http://localhost/festival/" "Mozilla/5.0"
192.0.2.14 - - [12/Jan/2027:10:02:19 +0100] "GET /festival/programme.html HTTP/1.1" 403 199 "http://localhost/festival/" "Mozilla/5.0"
192.0.2.14 - - [12/Jan/2027:10:02:25 +0100] "GET /archives HTTP/1.1" 301 238 "-" "Mozilla/5.0"
192.0.2.14 - - [12/Jan/2027:10:02:25 +0100] "GET /archives/ HTTP/1.1" 200 367 "-" "Mozilla/5.0"
```

1. Combien de pages le visiteur a-t-il demandées en tapant l'adresse ou en cliquant ? Lesquelles ?
2. Quelle ligne demande une intervention ? Dans quel autre fichier chercher la cause, et quelles
   sont les deux causes possibles d'après le cours ?
3. Que s'est-il passé entre les deux dernières lignes ?

**A6 (1 pt).** Avec ce `Caddyfile`, lancé depuis le dossier `labo` :

```text
:8080 {
	redir /archives /archives/
	handle_path /archives/* {
		root * sites/archives-2025
		file_server
	}
	handle {
		root * sites/festival
		file_server
	}
}
```

Quel fichier du disque est servi pour `http://localhost:8080/archives/photos/scene.jpg` ? Pour
`http://localhost:8080/archives/` ? Que répond le serveur à `http://localhost:8080/archives` ?
Vous modifiez le fichier et l'enregistrez : le serveur lancé par `caddy start` en tient-il compte ?

### Réponses attendues (A)

| | Réponse | Chapitre |
|---|---|---|
| A1.1 | **Non.** `index.html` est lisible par le groupe `www-data` (`r--`), mais Apache doit d'abord **traverser** `/home/lea`, qui est `drwxr-x---` : `www-data` n'est ni `lea` ni dans le groupe `lea`, il a les droits des « autres », aucun. Refus 403 (`AH00035 … search permissions are missing`) | 1.5.1 « Lire les droits » ; 1.5.3 « Les permissions : le premier 403 » |
| A1.2 | `tom` peut exécuter `deploie.sh` (autres : `r-x`) mais il lui faut aussi traverser `/home/lea` : **non** en pratique, pour la même raison. `contact.html` : non (`rw-------`). Accepter « oui pour les droits du fichier, mais bloqué par `/home/lea` » | 1.5.1 |
| A1.3 | `chmod o+x /home/lea` : traverser sans lister. Refuser `chmod 755`, `chmod -R 777` | 1.5.3 |
| A2 | `/home/lea/sites/archives-2025/images` ; `/home/lea/sites/festival` ; `/home/lea/sites/festival/css` ; `/` | 1.5.1 « Le système de fichiers » |
| A3 | `localhost`, 8080, `/archives/` ; `festival-lumiere.example`, 443 (implicite pour `https`), `/programme.html` ; `festival.test`, 80, `/` ; `203.0.113.10`, 22 (SSH) | 1.1.1 « Lire une URL » ; 1.5.2 « Client, serveur et ports » |
| A4 | Karim : l'**ancienne** adresse (cache du résolveur, valable jusqu'à 15 h 00) ; Inès : la **nouvelle** (son résolveur interroge le serveur faisant autorité). Karim l'obtient au plus tard à 15 h 00. « Le DNS met du temps à se propager » sans parler de cache et de TTL : 0,5 | 1.5.2 « Le DNS : de l'annuaire au cache » |
| A5.1 | Trois : `/festival/`, `/festival/programme.html` (clic, d'où le *referer*), `/archives` (tapée, *referer* `-`) ; l'image et `favicon.ico` sont demandées par le navigateur, `/archives/` est la suite de la redirection | 1.5.3 « Les journaux » |
| A5.2 | La ligne 403 de `programme.html`. Chercher dans `error.log`. Causes : un dossier du chemin non traversable (`AH00035`), ou le fichier non lisible par `www-data` (`AH00132`). Le 404 de `favicon.ico` n'empêche rien (accepter « ajouter une icône » comme amélioration) | 1.5.3 |
| A5.3 | Redirection 301 de `/archives` vers `/archives/` (dossier demandé sans barre finale), que le navigateur a suivie aussitôt | 1.5.3 « S'entraîner sans serveur » |
| A6 | `sites/archives-2025/photos/scene.jpg` (préfixe retiré) ; `sites/archives-2025/index.html` ; une redirection vers `/archives/` ; non : il faut `caddy reload` (le serveur lit sa configuration au démarrage) | 1.5.3 « Configurer », « Piloter le service », quiz « caddy-reload » |

Barème : A1 0,5 par sous-question ; A2 0,25 par ligne ; A3 0,25 par adresse ; A4 0,5 + 0,25 +
0,25 ; A5 0,5 par sous-question ; A6 0,25 par élément.

## Partie B : diagnostiquer et réparer (machine, 1 h, /9)

### Préparation du labo (voie B, Apache)

Sur le poste (Linux ou WSL, Apache installé comme au chapitre 1.5.3), avant l'épreuve :

```bash
sudo bash preparer-examen.sh <compte-de-l-etudiant>
```

`preparer-examen.sh` :

```bash
#!/usr/bin/env bash
# Prépare le labo de l'épreuve R1.12 (Apache, Linux ou WSL). À lancer avec sudo :
#   sudo bash preparer-examen.sh <compte-etudiant>
set -euo pipefail
ETU="${1:?usage : sudo bash preparer-examen.sh compte-etudiant}"
RACINE="${RACINE:-/srv/examen}"
CONF="${CONF:-/etc/apache2/conf-available}"

mkdir -p "$RACINE/sites/festival/images" "$RACINE/sites/archives-2025"
cat > "$RACINE/sites/festival/index.html" <<'HTML'
<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><title>Festival Lumière</title></head>
<body><h1>Festival Lumière</h1>
<p><a href="programme.html">Programme</a> · <a href="/archives/">Édition 2025</a></p>
<img src="images/affiche.svg" alt="Affiche du festival : un phare sur fond bleu nuit" width="300" height="200">
</body></html>
HTML
cat > "$RACINE/sites/festival/programme.html" <<'HTML'
<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><title>Programme</title></head>
<body><h1>Programme</h1><p>Vendredi : ouverture. Samedi : concerts. Dimanche : clôture.</p></body></html>
HTML
cat > "$RACINE/sites/festival/images/affiche.svg" <<'SVG'
<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"><rect width="300" height="200" fill="#1e3a8a"/><circle cx="150" cy="80" r="30" fill="#fde68a"/></svg>
SVG
cat > "$RACINE/sites/archives-2025/index.html" <<'HTML'
<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><title>Archives 2025</title></head>
<body><h1>Édition 2025</h1></body></html>
HTML

chown -R "$ETU:$ETU" "$RACINE"
chmod 755 "$RACINE/sites" "$RACINE/sites/festival" "$RACINE/sites/festival/images" "$RACINE/sites/archives-2025"
chmod 644 "$RACINE/sites/festival/index.html" "$RACINE/sites/festival/images/affiche.svg" \
          "$RACINE/sites/archives-2025/index.html"
chmod 750 "$RACINE"                                 # panne : www-data ne traverse pas la racine
chmod 600 "$RACINE/sites/festival/programme.html"   # panne : fichier illisible pour www-data

cat > "$CONF/examen.conf" <<CONFIG
# Épreuve R1.12 : le site du festival et ses archives
Alias /festival $RACINE/sites/festival
Alias /archives $RACINE/sites/archive-2025
<Directory $RACINE/sites>
    Require all granted
</Directory>
CONFIG
# pannes : alias des archives faux (archive-2025) ; configuration écrite mais pas activée
chown "$ETU" "$CONF/examen.conf"
echo "Labo prêt."
```

Remise à zéro après l'épreuve : `sudo a2disconf examen`, `sudo rm /etc/apache2/conf-available/examen.conf`,
`sudo rm -r /srv/examen`, `sudo systemctl reload apache2`.

### Énoncé distribué

> Le site du festival est dans `/srv/examen/sites/festival`, ses archives dans
> `/srv/examen/sites/archives-2025`. Un collègue a écrit la configuration
> `/etc/apache2/conf-available/examen.conf`, puis est parti. On attend :
>
> - `http://localhost/festival/`, `http://localhost/festival/programme.html` et l'affiche : 200 ;
> - `http://localhost/archives/` : 200, la page « Édition 2025 » ;
> - `http://localhost/archives` : redirigé vers `/archives/`.
>
> Rien ne fonctionne. **Réparez**, en respectant trois règles : ne modifiez pas les fichiers HTML ;
> pas de `chmod 777` ni de `chmod -R` sur `/srv` ; ne déplacez pas les dossiers.
>
> Tenez un **journal d'intervention** (`journal.md` dans votre dossier personnel). Pour chaque
> panne : le symptôme (URL, code obtenu), la **preuve** de la cause (ligne de journal, sortie de
> commande, copiée telle quelle), la commande de correction, et la vérification (code obtenu
> ensuite). Une correction sans preuve de la cause ne rapporte que la moitié des points.
>
> Pour finir, écrivez en cinq lignes au plus la procédure que vous suivriez pour la prochaine
> modification de cette configuration.

### Corrigé (B)

Le scénario a été rejoué sur Apache 2.4.58 (Ubuntu), avec `www-data` comme compte du serveur (de
nouveau en décembre 2026, avec le script ci-dessus : mêmes codes, `AH00035` et `AH00132` dans
`error.log`). Les codes obtenus à chaque étape :

| Étape | `/festival/` | `programme.html` | affiche | `/archives/` | `/archives` |
|---|---|---|---|---|---|
| 0. Départ (configuration non activée) | 404 | 404 | 404 | 404 | 404 |
| 1. `sudo a2enconf examen` sans rechargement | 404 | 404 | 404 | 404 | 404 |
| 2. `configtest` puis `reload` | 403 | 403 | 403 | 403 | 403 |
| 3. `sudo chmod o+x /srv/examen` | 200 | 403 | 200 | 404 | 404 |
| 4. `chmod 644 …/programme.html` | 200 | 200 | 200 | 404 | 404 |
| 5. Alias corrigé, `configtest`, `reload` | 200 | 200 | 200 | 200 | 301 |

(Étape 0 : sans alias, `/festival/` est cherché dans `/var/www/html` : 404 sur une installation
Debian ou Ubuntu par défaut.)

**Panne 1 : configuration non activée.** Preuve : `ls /etc/apache2/conf-enabled/` ne contient pas
`examen.conf` ; ou `apache2ctl -S` n'en dit rien. Correction : `sudo a2enconf examen`,
`sudo apache2ctl configtest` (« Syntax OK »), `sudo systemctl reload apache2` (ou
`sudo service apache2 reload`). Un étudiant qui active sans recharger et constate que rien ne
change a trouvé le point du quiz « caddy-reload » : à valoriser s'il l'écrit.

**Panne 2 : racine non traversable.** Symptôme : 403 partout. Preuve, dans
`/var/log/apache2/error.log` :
```
AH00035: access to /festival/ denied (filesystem path '/srv/examen/sites') because search permissions are missing on a component of the path
```
puis `namei -l /srv/examen/sites/festival/index.html`, qui montre `drwxr-x--- … examen`.
Correction : `sudo chmod o+x /srv/examen` (ou `chmod o+x` par l'étudiant, propriétaire). Accepter
aussi `chgrp www-data /srv/examen` (le groupe a déjà `r-x`), à condition que ce soit expliqué.

**Panne 3 : fichier illisible.** Symptôme : 403 sur `programme.html` seul. Preuve :
```
AH00132: file permissions deny server access: /srv/examen/sites/festival/programme.html
```
et `ls -l` : `-rw-------`. Correction : `chmod 644 /srv/examen/sites/festival/programme.html`
(ou `chmod o+r`).

**Panne 4 : alias faux.** Symptôme : 404 sur `/archives/` alors que le dossier existe. Preuve :
`grep Alias /etc/apache2/conf-available/examen.conf` contre `ls /srv/examen/sites` :
`archive-2025` au lieu de `archives-2025`. Le journal d'accès montre le 404 ; le journal
d'erreurs, au niveau par défaut, n'en dit rien (1.5.3, « Les journaux »). Correction : éditer
l'alias, `configtest`, `reload`. `/archives` répond ensuite 301 vers `/archives/`.

**Procédure attendue** (1.5.3 et 2.7.2 « un réflexe en quatre temps », annoncé au S1 par le cycle
modifier, valider, recharger, tester) : copier le fichier avant modification ; modifier ;
`apache2ctl configtest` ; `systemctl reload apache2` ; tester chaque URL (`curl -I` ou navigateur
DevTools ouverts) et lire les deux journaux.

### Voie A (Caddy), pour les postes sans Linux ni WSL

Dossier `labo/` distribué : `sites/festival/` et `sites/archives-2025/` (mêmes fichiers que
ci-dessus), `logs/`, et ce `Caddyfile`, que l'étudiant lance avec `caddy start` **avant** la
consigne :

```text
:8080 {
	log {
		output file logs/acces.log
	}
	redir /archives /archives/
	handle_path /archives/* {
		root * sites/archive-2025
		file_server
	}
	handle {
		root * sites/festival
		file_server
	}
}
```

Puis, sous macOS ou Linux, deux pannes de droits (Caddy tourne sous le compte de l'étudiant : un
`600` sur un fichier resterait lisible) :

```bash
chmod 000 sites/festival/programme.html   # panne : fichier illisible
chmod u-x sites/festival/images           # panne : dossier non traversable (rw-)
```

Les quatre pannes suivent alors le barème de B :

| Barème (voie B) | Voie A | Symptôme | Preuve et correction |
|---|---|---|---|
| Panne 1 : activation et rechargement | `Caddyfile` modifié sans effet | Toujours 404 après la correction de l'alias | `caddy reload` (le serveur lit sa configuration au démarrage) |
| Panne 2 : traversée | `images/` sans `x` | 403 sur l'affiche seule | `ls -ld sites/festival/images` (`drw-r-xr-x` : Caddy tourne sous le compte propriétaire, qui n'a plus `x` ; les droits des autres ne valent pas pour lui) ; `chmod u+x` |
| Panne 3 : lecture | `programme.html` en `000` | 403 sur `programme.html` | `ls -l` ; `chmod 644` |
| Panne 4 : alias | `archive-2025` | 404 sur `/archives/`, 302 sur `/archives` | `ls sites` contre le `Caddyfile` ; corriger, recharger |

Le 403 apparaît dans `logs/acces.log` (`"status":403`) ; la cause se lit dans le terminal où
tourne Caddy, ou se prouve par `ls -l`. Vérifié en décembre 2026 avec Caddy 2.6.2 lancé sous un
compte non administrateur : 403 sur le fichier en `000` et sur l'affiche, 404 puis 200 sur
`/archives/` après `caddy reload`, 302 sur `/archives`, tout en 200 après `chmod u+x` et
`chmod 644`.

Sous Windows sans WSL, aucune des deux pannes de droits n'existe : notez la partie B sur les
5,5 points restants (pannes 1 et 4, état final, procédure) et ramenez la note sur 9 (règle de
trois). Mieux : faites passer ces étudiants sur une machine virtuelle Linux ou sous WSL.

### Barème B (/9)

| Critère | Points | Attendu |
|---|---|---|
| Panne 1 : activation et rechargement | 1,5 | `a2enconf`, `configtest`, `reload` ; preuve que la configuration n'était pas chargée |
| Panne 2 : traversée | 2 | Ligne `AH00035` citée, `namei -l` ou `ls -ld`, correction minimale |
| Panne 3 : lecture | 1,5 | Ligne `AH00132` citée, `ls -l`, `chmod 644` ou `o+r` |
| Panne 4 : alias | 1,5 | 404 relevé dans le journal d'accès, écart de nom prouvé, rechargement |
| État final vérifié | 1 | Les cinq URL testées et leurs codes notés (`curl -I` ou DevTools) |
| Procédure en cinq lignes | 1,5 | Sauvegarder, modifier, valider, recharger, tester et lire les journaux |

## Partie C : oral au poste (10 min, /4)

Deux questions (1 pt chacune), une manipulation (2 pts). Sans IA, sans notes.

- « Expliquez chaque caractère de `chmod o+x /srv/examen`. Pourquoi pas `chmod 777` ? Qu'est-ce
  que `o+x` permet, et ne permet pas ? »
- « Pourquoi Apache voyait-il un 403 alors que vous, vous ouvriez le fichier sans problème ? »
  (Attendu : le serveur est un processus sous le compte `www-data`, avec ses propres droits.)
- « Le navigateur affiche toujours l'ancienne page après votre correction. Citez deux causes et
  comment les distinguer. » (Rechargement du serveur oublié, cache du navigateur : `curl -I`,
  DevTools « Disable cache ».)
- « Que fait `ss -tln` ? Montrez-moi qu'Apache écoute. » (1.5.2.)
- « Vous devez déposer ce site sur un hébergement mutualisé : quel protocole, quels
  renseignements demander, et qu'est-ce qui doit se trouver à la racine du dossier publié ? »
  (SFTP, hôte, port, identifiant, dossier publié ; `index.html`, pas le dossier `festival`.)

**Manipulation (2 pts, 5 min)** : « Ajoutez l'adresse `/presse` qui sert un nouveau dossier
`/srv/examen/sites/presse` contenant un `index.html` d'une ligne. Prouvez que ça marche, dans le
navigateur et dans le journal. » Variante : « Faites tourner `/festival/` sur le port 8081 en plus
du port 80 », ou « Arrêtez Apache, montrez que le port 80 n'écoute plus, relancez-le ».

## Règles de plafonnement

1. **`chmod 777`, `chmod -R` sur `/srv` ou désactivation des contrôles** (`Require all granted`
   sur `/`) : la panne concernée vaut 0, et la partie B est plafonnée à 4,5/9. Faire marcher en
   ouvrant tout est l'erreur que le chapitre 1.5.3 apprend à éviter.
2. **Correction sans preuve** : moitié des points de la panne au plus.
3. **Commande non expliquée à l'oral** : si l'étudiant ne sait expliquer aucune des commandes de
   correction qu'il a tapées, note finale plafonnée à 10/20.

## Variantes

- **Pannes permutées** : variables du script. Remplacez la panne de traversée par une panne de
  `Directory` (retirez `Require all granted` : 403 avec `AH01630: client denied by server
  configuration`), ou l'alias faux par un alias sans barre finale cohérente (`Alias /archives/
  …` : `/archives` répond 404 au lieu de 301), ou ajoutez un deuxième fichier en `600` dans
  `images/`.
- **Domaine** : remplacez le festival par une médiathèque (`/catalogue`, `/archives-2024`) ou une
  association sportive (`/club`, `/saison-2025`).
- **Partie A** : changez les droits de A1 (groupe propriétaire `www-data` sur le dossier, ou
  fichier en `640` avec un groupe qui n'est pas `www-data`), le TTL et les heures de A4 (TTL de
  300 s : la question devient « combien de temps attendre au plus »), et les lignes de A5 (un 304,
  une requête d'un robot).
