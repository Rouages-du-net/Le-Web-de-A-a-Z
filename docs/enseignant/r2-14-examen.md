# R2.14 Hébergement (S2) : épreuve, sujet, corrigé, barème

Contenu réservé aux enseignants, non publié (voir [README](README.md)).

Conforme au PN 2027 (lot 6 : relecture des sujets du S1 et du S2, décembre 2026) : codes, intitulés et
renvois aux chapitres vérifiés ; calculs de A1, A2 et des variantes recalculés ; A7 recompté avec
le programme de 2.7.2 ; partie B rejouée sur Apache 2.4.58. Corrigés : le barème de B, qui
totalisait 7,5 sur 8 ; l'exigence 3, dont le corrigé laissait le fichier déposé au groupe de
l'étudiant et lisible par tous ; l'adaptation Caddy, qui demandait une directive que le chapitre
n'enseigne pas. Ajout : une question d'oral sur le panneau d'hébergement (séance HE7), que le
PN 2027 ajoute à la ressource. **Placement** : le plan de R2.14 (index de la partie 2) ne réserve
pas de créneau pour cette épreuve de 1 h 55 ; elle se place selon l'organisation locale.

| | |
|---|---|
| **Ressource** | R2.14 Hébergement, PN 2027 (15 h dont 10 de TP) ; AC14.04 « Déployer un site web en utilisant une solution d'hébergement standard ». Au PN 2022 : R2.15 |
| **Chapitres évalués** | 2.7.1 Réseaux : adresses et accès · 2.7.2 Exploiter un hébergement (dont « Le panneau d'hébergement (cPanel, Plesk) », à l'oral) · 2.7.3 Sécurité : chiffrement et clés · prérequis du S1 : 1.5.1 à 1.5.3 |
| **Format** | Calculs et questions de lecture sur papier (40 min) ; exploitation d'un serveur dans le labo (1 h 15) ; oral au poste (10 min par étudiant, pendant la partie B) |
| **Durée totale** | 1 h 55 de composition, oral compris dans la partie B. Le plan de 15 h n'a pas de créneau pour l'épreuve : elle se place sur un créneau d'examen de l'établissement, hors des heures de la ressource, ou sur ces heures en retirant une séance du plan ; le choix revient à l'équipe |
| **Note** | /20 : A papier /8, B labo /8, C oral /4 |

## Conditions

- **Partie A sans machine ni calculatrice** (les puissances de 2 jusqu'à 2<sup>16</sup> sont
  rappelées sur le sujet). Le calcul de sous-réseau à la main est l'objectif même : le chapitre
  2.7.1 fournit un calculateur pour **vérifier**, pas pour remplacer.
- **Partie B** : le livre, `man`, la documentation d'Apache autorisés. **IA non autorisée.** Le
  chapitre 2.7.2 fait spécifier un hôte virtuel avant de le faire écrire par un assistant, puis le
  juger « contre chaque exigence » avec `configtest` et `curl` ; l'épreuve vérifie que l'étudiant
  sait écrire et prouver ces mêmes exigences seul.
- **Labo** : Apache sous Linux ou WSL, comme au chapitre 2.7.2 (sous macOS, Caddy avec des noms en
  `.localhost` : voir les adaptations). Droits `sudo` sur le poste. Le fichier `journal.log`
  (ci-dessous) est déposé dans le dossier personnel de l'étudiant.
- **Oral** : pendant la partie B, au poste. En 1 h 15, un examinateur fait passer sept étudiants ;
  au-delà, prévoyez un second examinateur.
- **Données personnelles** : les adresses IP du journal fourni appartiennent aux plages réservées
  à la documentation (RFC 5737) ; ne donnez jamais un vrai journal de l'établissement (2.7.2,
  « Garder les journaux indéfiniment »).

## Partie A : calculer et lire (papier, 40 min, /8)

**A1 (2 pts).** Un poste de la billetterie affiche l'adresse `172.20.13.200`, masque
`255.255.252.0`.

1. Écrivez la configuration en notation CIDR.
2. Calculez l'adresse du réseau, l'adresse de diffusion et le nombre d'adresses de machines.
   Montrez le calcul binaire de l'octet qui n'est ni 0 ni 255 dans le masque.
3. Le poste peut-il joindre directement `172.20.15.10` ? `172.20.16.4` ? Justifiez.

**A2 (1 pt).** Dans un autre bureau, réseau `192.168.10.64/27`. On veut donner à l'imprimante
l'adresse `192.168.10.95`. Est-ce possible ? Proposez la plus grande adresse utilisable.

**A3 (1 pt).** Répondez en une ou deux phrases :

1. Le serveur des caisses reçoit son adresse par DHCP. Lundi matin, les caisses ne le trouvent
   plus. Cause probable, et deux façons de l'éviter ?
2. Le journal du site public du festival montre 40 requêtes venues de la même adresse en dix
   minutes, au moment d'un atelier au lycée voisin. Faut-il bloquer cette adresse ?

**A4 (1 pt).** Une image est servie à 10 h 00 avec `Cache-Control: max-age=600` et
`ETag: "v7"`. Le navigateur la redemande à 10 h 05, puis à 10 h 20 (le fichier n'a pas changé
sur le serveur). Combien de requêtes réseau, avec quelle réponse, à chaque fois ? Et si l'en-tête
avait été `Cache-Control: no-cache` ?

**A5 (1 pt).** Choisissez un type d'hébergement (mutualisé, VM, dédié, PaaS, CDN devant un
hébergement) pour chaque cas, et dites **qui** en assumera l'exploitation :

1. Le site vitrine d'une association de quartier, mis à jour par une bénévole deux fois par an.
2. Une API Node pour une application de covoiturage, développée par deux étudiants, avec une
   base de données.
3. Les vidéos d'un festival, regardées dans plusieurs pays le soir de la clôture.

**A6 (1 pt).** Quelle clé est utilisée, et de qui ?

1. `sftp` se connecte sans mot de passe au serveur de l'hébergeur.
2. À la première connexion, `ssh` affiche `ED25519 key fingerprint is SHA256:…` et demande
   confirmation : que vérifie-t-on, et contre quoi ?
3. Le navigateur affiche « Votre connexion n'est pas privée » sur `https://localhost` après
   `a2ensite default-ssl`. La connexion est-elle chiffrée ? Qu'est-ce qui manque ?

**A7 (1 pt).** Extrait de `billetterie-access.log` (ce fichier est aussi donné en partie B) :

```
203.0.113.20 - - [14/Mar/2027:09:00:02 +0100] "GET / HTTP/1.1" 200 4120 "-" "Mozilla/5.0 (Windows NT 10.0) Firefox/135.0"
203.0.113.20 - - [14/Mar/2027:09:00:02 +0100] "GET /css/site.css HTTP/1.1" 200 9120 "https://billetterie.test/" "Mozilla/5.0 (Windows NT 10.0) Firefox/135.0"
203.0.113.20 - - [14/Mar/2027:09:00:03 +0100] "GET /images/scene.webp HTTP/1.1" 200 120400 "https://billetterie.test/" "Mozilla/5.0 (Windows NT 10.0) Firefox/135.0"
203.0.113.20 - - [14/Mar/2027:09:01:10 +0100] "GET /tarifs.html HTTP/1.1" 200 3300 "https://billetterie.test/" "Mozilla/5.0 (Windows NT 10.0) Firefox/135.0"
198.51.100.31 - - [14/Mar/2027:09:02:44 +0100] "GET / HTTP/1.1" 200 4120 "-" "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0)"
198.51.100.31 - - [14/Mar/2027:09:03:01 +0100] "GET /tarifs.html HTTP/1.1" 304 0 "https://billetterie.test/" "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0)"
198.51.100.31 - - [14/Mar/2027:09:03:30 +0100] "GET /reserver.html HTTP/1.1" 404 196 "https://billetterie.test/tarifs.html" "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0)"
192.0.2.77 - - [14/Mar/2027:09:05:12 +0100] "GET /tarifs.html HTTP/1.1" 200 3300 "-" "Mozilla/5.0 (compatible; bingbot/2.0)"
203.0.113.20 - - [14/Mar/2027:09:06:00 +0100] "GET / HTTP/1.1" 200 4120 "-" "Mozilla/5.0 (Macintosh) Safari/605.1.15"
203.0.113.20 - - [14/Mar/2027:09:06:30 +0100] "POST /contact HTTP/1.1" 200 512 "https://billetterie.test/" "Mozilla/5.0 (Macintosh) Safari/605.1.15"
198.51.100.31 - - [14/Mar/2027:09:07:02 +0100] "GET /artistes/ HTTP/1.1" 200 2890 "https://billetterie.test/" "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0)"
192.0.2.10 - - [14/Mar/2027:09:08:15 +0100] "GET /wp-login.php HTTP/1.1" 404 196 "-" "Mozilla/5.0 (X11; Linux x86_64)"
```

Avec les règles du programme du chapitre 2.7.2 (une page vue est une requête `GET` d'une page
HTML, chemin en `/` ou `.html`, code 200 ou 304, hors robots repérés par `bot`, `crawler` ou
`spider` dans le navigateur ; un visiteur est un couple adresse IP + navigateur, hors robots) :
combien de pages vues ? de visiteurs ? Quelle ligne vous inquiète, et pourquoi le programme la
compte-t-il pourtant comme un visiteur ?

Rappel donné sur le sujet : 2<sup>1</sup> à 2<sup>16</sup> = 2, 4, 8, 16, 32, 64, 128, 256, 512,
1024, 2048, 4096, 8192, 16384, 32768, 65536.

### Réponses attendues (A)

Calculs vérifiés avec un programme bit à bit (même méthode que le calculateur du chapitre 2.7.1) ;
statistiques recalculées avec les règles exactes du programme de 2.7.2 (de nouveau en décembre
2026 : 11 requêtes `GET`, 1 robot, 6 pages vues, 4 visiteurs).

| | Réponse | Chapitre |
|---|---|---|
| A1 | `172.20.13.200/22` (8 + 8 + 6 bits ; 252 = `11111100`). Troisième octet : 13 = `00001101`, ET `11111100` = `00001100` = 12. Réseau **`172.20.12.0`** ; diffusion : bits hôte à 1, `00001111` = 15, **`172.20.15.255`** ; 2<sup>10</sup> − 2 = **1022** machines. `172.20.15.10` : même réseau (15 & 252 = 12), direct ; `172.20.16.4` : 16 & 252 = 16, réseau `172.20.16.0`, passe par la passerelle | 2.7.1 « Calculer un sous-réseau », « Passerelle » |
| A2 | Non : `/27` donne des blocs de 32, le réseau va de `.64` à `.95`, et **`.95` est l'adresse de diffusion**. Plus grande adresse utilisable : `192.168.10.94` | 2.7.1 |
| A3.1 | Le bail DHCP a expiré, une autre adresse a été attribuée. Adresse fixe, ou réservation DHCP (même adresse pour la même carte réseau) | 2.7.1 « DHCP » |
| A3.2 | Non : c'est probablement l'adresse publique du lycée, partagée par tous les élèves grâce au NAT. Une adresse n'est pas une personne | 2.7.1 « NAT », conséquence 1 |
| A4 | 10 h 05 : **aucune** requête (cache valable 600 s). 10 h 20 : une requête conditionnelle (`If-None-Match: "v7"`), réponse **`304 Not Modified`** sans contenu. Avec `no-cache` : une requête de revalidation à chaque usage, donc 304 à 10 h 05 et à 10 h 20 | 2.7.1 « Le cache web » |
| A5 | 1. Mutualisé (l'hébergeur administre ; la bénévole ne gère que ses fichiers). 2. PaaS (la plateforme exploite le système ; les étudiants, le code et la base), ou VM si quelqu'un s'engage réellement à faire les mises à jour : la réponse « VM » sans dire qui administre vaut 0,15. 3. CDN devant l'hébergement d'origine : copies proches des spectateurs. 0,33 par cas, justification « qui administre » exigée | 2.7.2 « Les types d'hébergement », « Choisir, c'est choisir qui administre » |
| A6 | 1. Ma clé **privée** signe le défi ; le serveur vérifie avec ma clé **publique** (`authorized_keys`). 2. On vérifie l'**empreinte de la clé publique du serveur**, à comparer avec celle que l'hébergeur publie (ou que l'on relève soi-même sur le serveur) ; elle est ensuite notée dans `known_hosts`. 3. Oui, chiffrée ; ce qui manque est la **preuve d'identité** : certificat auto-signé, aucune autorité reconnue ne l'a signé | 2.7.3 « Les clés SSH », « L'empreinte du serveur », « Certificats et HTTPS » |
| A7 | **6 pages vues** : `/` et `/tarifs.html` (Firefox), `/` et `/tarifs.html` en 304 (iPhone), `/` (Safari), `/artistes/` (iPhone). Exclus : CSS et image (ressources), 404 de `/reserver.html`, robot `bingbot`, le `POST`, le 404 de `/wp-login.php`. **4 visiteurs** : Firefox et Safari derrière la même adresse comptent deux fois (deux navigateurs), l'iPhone, et `192.0.2.10`. Ligne inquiétante : `/wp-login.php` sur un site qui n'est pas un WordPress, un balayage automatique ; son navigateur ne contient pas `bot`, donc la règle le compte | 2.7.2 « Les statistiques de fréquentation », « Une statistique est une définition » |

Barème : A1 0,5 + 1 + 0,5 ; A2, A3, A4, A5, A6, A7 : 1 chacune (A3 et A4 : 0,5 par moitié ; A6 :
0,33 par question ; A7 : 0,33 pages vues, 0,33 visiteurs, 0,33 analyse de la ligne).

## Partie B : exploiter un hébergement (labo, 1 h 15, /8)

### Énoncé distribué

> Votre labo Apache doit servir deux sites d'un festival, sur la même machine, la même adresse et
> le même port :
>
> - `billetterie.test` : racine `/var/www/billetterie`, page `index.html` contenant
>   `<title>Billetterie</title>` ;
> - `benevoles.test` : racine `/var/www/benevoles`, page `<title>Espace bénévoles</title>`,
>   réservée aux bénévoles : un compte `camille` (mot de passe de votre choix, noté dans votre
>   rendu : c'est un labo).
>
> Exigences, chacune à **prouver par une commande et sa sortie** copiées dans `preuves.md` :
>
> 1. Chaque nom reçoit le bon site ; l'adresse `http://127.0.0.1/` seule reçoit la page par défaut.
> 2. Chaque site a ses propres journaux d'accès et d'erreurs.
> 3. Les fichiers de la billetterie appartiennent à **votre** compte et au groupe `www-data` ;
>    vous écrivez, Apache lit, les autres comptes n'ont aucun droit. Vous déposez un fichier dans
>    `/var/www/billetterie` **sans `sudo`**.
> 4. `benevoles.test` répond 401 sans identifiant, 200 avec ; le nom de l'utilisatrice apparaît
>    dans le journal d'accès.
> 5. Toute modification de configuration suit le cycle : sauvegarde, modification, validation,
>    rechargement, test. Votre `preuves.md` doit le montrer au moins une fois.
> 6. À partir de `~/journal.log` (fourni), donnez **avec des commandes** : le nombre de
>    requêtes, la liste des 404, les adresses classées par nombre de requêtes. Puis collez-le dans
>    le programme d'analyse du chapitre 2.7.2 et comparez ses chiffres aux vôtres.
> 7. *(Si le serveur SSH est installé sur le poste.)* Connectez-vous en `sftp` à `localhost` par
>    une clé `ed25519` que vous générez, sans mot de passe de compte.

`journal.log` : les douze lignes de A7, à copier tel quel.

### Corrigé (B)

Les configurations et commandes ci-dessous ont été rejouées sur Apache 2.4.58 (de nouveau en
décembre 2026) : `curl` avec l'en-tête `Host` renvoie le bon site, l'adresse seule l'hôte par
défaut, `benevoles.test` 401 puis 200 avec `camille` dans le journal, et un fichier retiré du
groupe provoque `AH00132` (403).

```apache
# /etc/apache2/sites-available/billetterie.test.conf
<VirtualHost *:80>
    ServerName billetterie.test
    DocumentRoot /var/www/billetterie
    ErrorLog ${APACHE_LOG_DIR}/billetterie-error.log
    CustomLog ${APACHE_LOG_DIR}/billetterie-access.log combined
</VirtualHost>
```

```apache
# /etc/apache2/sites-available/benevoles.test.conf
<VirtualHost *:80>
    ServerName benevoles.test
    DocumentRoot /var/www/benevoles
    ErrorLog ${APACHE_LOG_DIR}/benevoles-error.log
    CustomLog ${APACHE_LOG_DIR}/benevoles-access.log combined
    <Location "/">
        AuthType Basic
        AuthName "Espace bénévoles"
        AuthUserFile /etc/apache2/.htpasswd-benevoles
        Require valid-user
    </Location>
</VirtualHost>
```

```bash
# Noms : fichier hosts (sous WSL, aussi celui de Windows pour le navigateur)
echo "127.0.0.1 billetterie.test benevoles.test" | sudo tee -a /etc/hosts

sudo mkdir -p /var/www/billetterie /var/www/benevoles
sudo htpasswd -c /etc/apache2/.htpasswd-benevoles camille
sudo a2ensite billetterie.test benevoles.test
sudo apache2ctl configtest            # Syntax OK
sudo systemctl reload apache2

# Exigence 3
sudo chown -R "$USER":www-data /var/www/billetterie
sudo chmod -R u=rwX,g=rX,o= /var/www/billetterie
sudo chmod g+s /var/www/billetterie               # les fichiers créés ici prennent le groupe www-data
ls -ld /var/www/billetterie                       # drwxr-s--- <vous> www-data
echo '<!doctype html><title>Billetterie</title>' > /var/www/billetterie/index.html   # sans sudo
chmod g+r,o= /var/www/billetterie/index.html      # le umask habituel (022) donne r aux autres
ls -l /var/www/billetterie                        # -rw-r----- <vous> www-data index.html

# Exigence 1
curl -s -H "Host: billetterie.test" http://127.0.0.1/ | grep -o "<title>.*</title>"
curl -s -o /dev/null -w "%{http_code}\n" -H "Host: benevoles.test" http://127.0.0.1/   # 401
curl -s http://127.0.0.1/ | grep -o "<title>.*</title>"                                 # page par défaut

# Exigence 4
curl -s -o /dev/null -w "%{http_code}\n" -u camille -H "Host: benevoles.test" http://127.0.0.1/   # 200
sudo tail -1 /var/log/apache2/benevoles-access.log    # 127.0.0.1 - camille [...] "GET / HTTP/1.1" 200 ...

# Exigence 5 (exemple)
sudo cp /etc/apache2/sites-available/benevoles.test.conf{,.bak}

# Exigence 6
wc -l ~/journal.log                                  # 12
grep '" 404 ' ~/journal.log                          # /reserver.html, /wp-login.php
awk '{print $1}' ~/journal.log | sort | uniq -c | sort -rn
#   6 203.0.113.20 / 4 198.51.100.31 / 1 192.0.2.77 / 1 192.0.2.10
```

Le programme du chapitre affiche 11 requêtes (il ignore le `POST`), 1 robot, 6 pages vues,
4 visiteurs. Écart attendu dans `preuves.md` : `wc -l` compte 12 lignes, le programme 11 requêtes
`GET` ; `uniq -c` compte 4 adresses, le programme 4 « visiteurs » mais pas les mêmes (deux
navigateurs derrière `203.0.113.20`, le robot exclu).

Points de vigilance pour la correction :

- Un 401 avec un mauvais mot de passe laisse aussi le nom dans le journal (`camille` puis `401`) :
  la preuve de l'exigence 4 doit montrer la ligne **200**.
- **Le groupe du fichier déposé.** Un fichier créé sans `sudo` prend le groupe **principal** de
  son auteur, pas celui du dossier, et le umask habituel (`022`) le rend lisible par les autres :
  rejoué, `echo … > index.html` donne `-rw-r--r-- <vous> <vous>`. Apache le sert alors grâce aux
  droits des **autres**, ce qui contredit l'exigence 3 ; et si l'étudiant retire ensuite `o`, il
  obtient un 403 (`AH00132`). Le bit `setgid` sur le dossier (`chmod g+s`, ci-dessus) règle le
  groupe ; `chmod o=` règle le reste. Le chapitre 2.7.2 ne présente pas `setgid` (il conseille
  seulement `chmod g+r` sur le fichier envoyé) : acceptez aussi un `sudo chgrp www-data` fait
  après le dépôt, si la sortie de `ls -l` le montre, et faites expliquer l'écart à l'oral. Une
  preuve qui montre `<vous> <vous>` et `r--` pour les autres sans le relever vaut la moitié des
  points.
- `chmod -R 750` sur les fichiers les rend exécutables : accepté mais à questionner à l'oral
  (`X` majuscule du chapitre).
- `chmod -R 777` ou `chown -R www-data` : contraire à l'exigence 3 (Apache ne doit pas pouvoir
  écrire), voir plafonnement.
- Exigence 7 : `ssh-keygen -t ed25519`, `ssh-copy-id <compte>@localhost`, puis `sftp` sans saisie du
  mot de passe du compte (la phrase de passe de la clé, si elle existe, est normale) ; vérifier
  `~/.ssh/authorized_keys` et les droits `600`.

### Adaptation macOS (Caddy)

Deux blocs `http://billetterie.localhost:8080` et `http://benevoles.localhost:8080` (2.7.2, « Avec
Caddy »), chacun avec son `log`, les droits avec `chmod` sur le dossier du site (Caddy tourne sous
le compte de l'étudiant : l'exigence 3 devient « les autres comptes n'ont aucun droit »). La preuve
de l'exigence 1 se fait avec `curl http://billetterie.localhost:8080/`.

Le chapitre ne montre la protection par mot de passe qu'avec Apache : **donnez la syntaxe de Caddy
sur le sujet**, pour que l'exigence 4 porte sur la preuve et non sur la mémoire d'une directive.

```text
http://benevoles.localhost:8080 {
	basic_auth {
		camille <hachage produit par : caddy hash-password>
	}
	root * benevoles
	file_server
}
```

La directive s'écrit `basic_auth` depuis Caddy 2.8, `basicauth` avant ; vérifiez la version des
postes (`caddy version`).

### Barème B (/8)

| Exigence | Points | Attendu |
|---|---|---|
| 1. Hôtes virtuels | 1,5 | Deux fichiers, `a2ensite`, trois `curl` prouvés dont l'hôte par défaut |
| 2. Journaux séparés | 1 | `ErrorLog` et `CustomLog` par site, fichiers présents |
| 3. Droits | 1,5 | `chown <compte>:www-data`, `u=rwX,g=rX,o=` (ou équivalent octal juste), dépôt sans `sudo` prouvé, fichier déposé au groupe `www-data` et sans droit pour les autres (voir les points de vigilance) |
| 4. Préproduction protégée | 1,5 | `htpasswd`, `Location` ou `Directory`, 401 puis 200, ligne de journal 200 avec le nom |
| 5. Cycle de configuration | 1 | Sauvegarde, `configtest`, `reload`, test, visibles dans les preuves |
| 6. Journal | 1,5 | Trois commandes justes, comparaison argumentée avec le programme |
| 7. Clé SSH (bonus si le labo le permet) | +0,5 | Connexion par clé prouvée ; la note B reste plafonnée à 8 |

## Partie C : oral au poste (10 min, /4)

- « Comment Apache sait-il quel site envoyer, puisque l'adresse et le port sont les mêmes ?
  Prouvez-le sans navigateur. » (En-tête `Host`, `curl -H`.)
- « Pourquoi le groupe `www-data` n'a-t-il pas `w` ? Donnez un cas où il en aurait besoin, et
  comment le limiter. » (Dossier d'envoi de fichiers, cache ; droit d'écriture sur ce seul dossier.)
- « Le mot de passe de `camille` circule-t-il en clair ? Que faudrait-il hors du labo ? »
  (Simplement encodé en HTTP ; HTTPS.)
- « Votre journal contient des adresses IP : combien de temps le gardez-vous, et pouvez-vous en
  coller un extrait dans un assistant pour le faire analyser ? » (Donnée personnelle, durée de
  conservation, anonymiser avant.)
- « Sur l'hébergement mutualisé de l'établissement, vous n'avez pas `sudo`. Où retrouvez-vous,
  dans le panneau, l'hôte virtuel, les droits et la protection par mot de passe que vous venez de
  faire ? Que ne pourrez-vous pas y faire ? » (Gestion des domaines et du dossier servi,
  gestionnaire de fichiers, protection d'un répertoire ; pas de configuration globale ni de
  processus permanent. 2.7.2 « Le panneau d'hébergement (cPanel, Plesk) ».)
- « Le réseau du bureau passe en `/23` : quelles machines changent de réseau ? » (Calcul à voix
  haute.)

**Manipulation (2 pts, 5 min)** : « Ajoutez un troisième hôte virtuel `presse.test` qui sert le
dossier de la billetterie sous un autre nom, avec ses propres journaux », ou « Faites que
`benevoles.test` accepte un second compte, sans effacer le premier » (`htpasswd` **sans** `-c`),
ou « Affichez en direct les requêtes de la billetterie pendant que je navigue ».

## Règles de plafonnement

1. **`chmod 777`, `chown -R www-data` ou `Require all granted` sur `/`** : exigence concernée à 0,
   partie B plafonnée à 4/8.
2. **Preuve absente** (commande sans sortie, ou sortie sans commande) : moitié des points de
   l'exigence au plus.
3. **`htpasswd -c` relancé pour un second compte** à l'oral (efface le premier) : la manipulation
   vaut 1 au plus, l'étudiant doit le voir en testant.
4. **Calcul de A1 sans le binaire** (résultat seul) : 0,5 au plus sur la question 2.

## Variantes

- **A1 et A2** : tirez d'autres couples adresse/préfixe et vérifiez-les avec le calculateur du
  chapitre 2.7.1 (vérifiés pour cette version) : `10.8.130.9/18` (réseau `10.8.128.0`, diffusion
  `10.8.191.255`, 16 382 machines ; `10.8.191.250` même réseau, `10.8.192.1` autre réseau) ;
  `192.168.50.140/26` (réseau `.128`, diffusion `.191`, 62 machines) ; pour A2, demandez si
  `.128` est attribuable (non : adresse du réseau).
- **A4** : `max-age=3600` et des horaires différents, ou une réponse `no-store`.
- **A7** : remplacez le robot par un `Googlebot`, ajoutez un 304 venant d'un robot, ou une ligne
  `HEAD` : recomptez avec le programme du chapitre avant de distribuer.
- **Partie B** : autres noms (`atelier.test` et `adherents.test`, `cinema.test` et `jury.test`),
  ou protection d'un seul sous-dossier (`<Location "/admin">`) au lieu du site entier.
