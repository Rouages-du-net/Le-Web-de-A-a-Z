# R3.14 Déploiement de services (S3) : épreuve, sujet, corrigé, barème

Contenu réservé aux enseignants, non publié (voir [README](README.md)).

Conforme au PN 2027 (lot 6). Ajout d'une partie B3 sur la configuration du serveur (3.7.3 :
`.htaccess`, réécriture et redirections, en-têtes, droits Unix, certificat), et d'une question
d'oral sur les cookies et les sessions côté serveur (séance D8). Le temps de chargement et le
référencement ne relèvent plus de R3.14. Barème rééquilibré : A /6, B /9, C /5.

| | |
|---|---|
| **Ressource** | R3.14 Déploiement de services, PN 2027 (20 h dont 10 de TP) ; AC24.03 « Mettre en place un back office » ; AC24.06 « Configurer une solution d’hébergement adaptée aux besoins » |
| **Chapitres évalués** | 3.7.1 Installer un service web · 3.7.2 Nom de domaine et DNS · 3.7.3 Configurer un serveur web (dont « Cookies et sessions : la part du serveur ») · rappels de 2.7.1 à 2.7.3 (cache, hébergement, certificats) |
| **Format** | Étude de cas écrite (45 min) ; zone DNS, diagnostic et configuration du serveur sur machine (1 h) ; oral de conseil devant un « commanditaire » (15 min) |
| **Durée totale** | 2 h (séance D11 du plan) : 1 h 45 de composition, puis 15 min d'oral (par demi-groupe, ou à la séance suivante pour les derniers passages) |
| **Note** | /20 : A étude de cas /6, B zone, diagnostic et configuration /9, C oral /5 |

Correspondance avec les AC : choisir, dimensionner et configurer l'hébergement, la zone et le
serveur relèvent de AC24.06 ; l'installation d'un WordPress que deux bénévoles administreront
(comptes, rôles, droits, sauvegardes) est la mise en place d'un back office (AC24.03).

## Conditions

- **Documents autorisés** : le livre (dont le calculateur de 3.7.1, le simulateur de résolution
  de 3.7.2 et le simulateur de réécriture de 3.7.3), la documentation officielle de WordPress et
  d'Apache. **IA non autorisée.**
- **Pourquoi** : l'activité IA de 3.7.2 s'intitule « Vérifier une zone générée » ; celle de 3.7.1
  « Spécifier une configuration avant de la demander » ; celle de 3.7.3 « Vérifier une
  configuration générée ». Les deux supposent de savoir lire une zone,
  faire un ordre de grandeur et ordonner une mise en service. Ce sont aussi des décisions que l'on
  défend devant un client : l'oral pèse plus lourd que dans les autres épreuves.
- **Pas de cPanel ni de vrai domaine nécessaires** : les données sont fictives (domaines en
  `.example`, adresses de documentation). La partie B demande un éditeur de texte ; si
  `named-checkzone` (paquet `bind9-utils` sous Debian et Ubuntu, ou WSL) est installé, l'étudiant
  peut valider sa zone, sinon l'enseignant le fait à la correction.
- **Sorties `dig`** de la partie B : elles ont été produites dans un labo par de vraies requêtes
  `dig` vers un serveur de test qui servait les zones indiquées. Le fichier SOA et les
  enregistrements NS du sujet sont fictifs. Les sorties `curl` de B3 ont été produites de la même
  façon, avec Apache 2.4 servant `lucioles.example` et `www.lucioles.example` (certificats de
  test).

## Le cas (distribué au début, commun aux trois parties)

> **La Compagnie des Lucioles**, une troupe de théâtre amateur, veut un site : présentation, agenda
> des spectacles, galerie de photos, et un lien vers sa billetterie. Deux bénévoles, sans
> compétence technique, publieront les actualités. La billetterie est confiée à un service en ligne
> (`lucioles.billets-saas.example`) qui demande un sous-domaine `billetterie.lucioles.example`
> pointé vers lui par un CNAME.
>
> Le domaine `lucioles.example` est déjà enregistré, avec la zone gérée chez le bureau
> d'enregistrement (serveurs `ns1.registraire.example` et `ns2.registraire.example`). Les courriels
> de la troupe sont déjà hébergés chez un prestataire : MX `mx1.prestamail.example` (priorité 10) et
> `mx2.prestamail.example` (priorité 20), SPF fourni par le prestataire :
> `include:_spf.prestamail.example`. Ils doivent continuer de fonctionner.
>
> L'offre d'hébergement mutualisé envisagée (fictive) : adresse IPv4 `203.0.113.42`, IPv6
> `2001:db8:42::1`, 10 Go de disque, 150 000 fichiers, 10 processus PHP simultanés,
> `memory_limit` de 256 Mo, certificats automatiques (AutoSSL avec Let's Encrypt).
>
> Hypothèses de fréquentation, tirées des statistiques de l'ancien site : 9 000 visites par mois,
> 4 pages par visite, 1,5 Mo par page (cache vide), 25 % des pages du jour vues pendant l'heure de
> pointe, 0,6 s pour que PHP produise une page. Le soir de l'ouverture des réservations, l'ancien
> site a reçu 2 000 visites en une heure. La galerie compte 1 200 photos de 0,4 Mo une fois
> redimensionnées ; WordPress en crée environ 4 fois le poids en tailles réduites (mesuré sur une
> installation de test). Une installation fraîche de WordPress pèse 80 Mo, la base 50 Mo.

## Partie A : étude de cas (papier, 45 min, /6)

**A1 (1,5 pt).** Parmi les cinq façons d'héberger du chapitre 3.7.1 (SaaS, mutualisé, PaaS, VPS,
auto-hébergement), laquelle recommandez-vous pour le site ? Écartez explicitement deux autres
options. Votre argument principal doit dire **qui maintiendra quoi** après votre départ.

**A2 (2 pts).** Dimensionnez, calculs posés :

1. le transfert mensuel ;
2. le nombre moyen de requêtes PHP simultanées à l'heure de pointe habituelle, puis le soir de
   l'ouverture des réservations (loi de Little) ;
3. l'espace disque du site, puis avec dix sauvegardes complètes gardées sur le compte ;
4. le même site si les bénévoles envoient leurs photos sans les redimensionner (5 Mo chacune).

Concluez : l'offre convient-elle, à quelles conditions ? Quel est l'argument qui rend le pic de la
billetterie presque sans effet sur l'hébergement ?

**A3 (1,5 pt).** Voici la procédure d'installation rédigée par une stagiaire. Relevez **trois**
erreurs ou omissions, dites le risque de chacune et la correction.

> 1. Dans cPanel, créer la base `lucioles_site` et l'utilisateur `lucioles_wp`, lui donner « tous
>    les privilèges ».
> 2. Envoyer l'archive de WordPress par FTP avec FileZilla, l'extraire dans `public_html/`.
> 3. Lancer l'assistant, compte administrateur `admin`, mot de passe noté dans le
>    tableur partagé de la troupe.
> 4. Donner aux deux bénévoles le compte administrateur, pour qu'elles puissent tout faire.
> 5. Installer une extension de galerie trouvée sur un forum, plus complète que celles du
>    répertoire officiel.
> 6. Avant chaque mise à jour, exporter la base en `public_html/sauvegarde.sql`.
> 7. Forcer la redirection vers HTTPS dans le `.htaccess`, puis changer les DNS pour pointer vers
>    le nouvel hébergement.

**A4 (1 pt).** Rédigez l'ordre des opérations pour que le site soit en HTTPS sans coupure ni
avertissement, depuis « la zone pointe vers l'ancien hébergeur » jusqu'à « plus de contenu mixte ».

### Réponses attendues (A)

Calculs vérifiés par un script reprenant les formules du chapitre 3.7.1.

**A1.** **Mutualisé** : l'hébergeur maintient système, PHP, base et sauvegardes du serveur ; la
troupe ne maintient que WordPress (mises à jour en un clic, mineures automatiques). Écartés : VPS
et auto-hébergement (personne pour administrer un système : chaque mise à jour oubliée devient une
faille) ; PaaS (fait pour du code que l'on développe, pas pour un WordPress) ; SaaS **acceptable**
s'il est argumenté (moins de maintenance encore, mais fonctions et conditions de l'éditeur,
réversibilité). Une réponse « VPS, plus puissant » vaut 0 : le chapitre dit « le bon choix est
celui dont quelqu'un assumera réellement la maintenance ».

**A2.**

| Calcul | Résultat |
|---|---|
| Transfert : 9 000 × 4 × 1,5 Mo | **54 Go par mois** (à confronter à la clause d'usage raisonnable si « illimité ») |
| Pages par jour : 9 000 × 4 / 30 = 1 200 ; heure de pointe : 25 % = 300 pages | 300 / 3 600 × 0,6 s ≈ **0,05** requête simultanée |
| Soir d'ouverture : 2 000 × 4 / 3 600 × 0,6 | ≈ **1,3** requête simultanée, pour 10 processus |
| Médias : 1 200 × 0,4 Mo × 4 | 1,92 Go ; site : 1,92 + 0,08 + 0,05 ≈ **2,05 Go** |
| Avec dix sauvegardes sur le compte | 2,05 × 11 ≈ **22,5 Go** : dépasse les 10 Go |
| Photos non redimensionnées : 1 200 × 5 × 4 | 24 Go de médias : **dépasse** à lui seul |

Conclusion attendue : l'offre convient **si** les sauvegardes sont gardées hors du compte (ce que
le chapitre demande de toute façon) et **si** les photos sont redimensionnées avant envoi (une
consigne écrite pour les bénévoles). Le pic de la billetterie arrive surtout chez le prestataire
SaaS : le site ne sert que la page d'agenda qui y renvoie. Accepter les ordres de grandeur arrondis
(« environ 1 »), refuser un résultat sans unité. Barème de A2 : 0,4 par calcul (quatre), 0,4 pour la
conclusion et l'argument du pic.

**A3.** Erreurs attendues (0,5 chacune, trois parmi celles-ci) :

| Étape | Risque | Correction |
|---|---|---|
| 1 | Une extension vulnérable donne accès à toutes les bases et au `GRANT` | Privilèges limités à cette base (lecture, écriture, et structure pour les mises à jour) |
| 2 | FTP : identifiants et fichiers en clair | FTPS ou SFTP, ou gestionnaire de fichiers de cPanel |
| 3 | `admin` est le premier nom essayé par les robots ; mot de passe dans un tableur partagé | Identifiant non devinable, mot de passe généré dans un gestionnaire |
| 4 | Un compte volé ou une erreur de manipulation touche tout | Comptes nominatifs, rôle Éditeur ou Auteur |
| 5 | Code exécuté avec tous les droits du site, d'origine inconnue | Répertoire officiel ou éditeur identifié, mise à jour récente |
| 6 | La sauvegarde est **publiée** (comptes, courriels, empreintes) | Hors de `public_html/`, puis hors du serveur ; fichiers **et** base ; restauration testée |
| 7 | Ordre inversé : redirection vers HTTPS avant que le certificat puisse être émis, donc avertissement ou boucle | DNS, puis domaine déclaré, puis certificat, puis redirection |

**A4.** (1) Abaisser le TTL des enregistrements concernés un jour avant ; (2) déclarer le domaine
dans cPanel avec son dossier racine, installer et tester (par exemple sur un sous-domaine
temporaire ou avec le fichier hosts) ; (3) modifier A et AAAA ; (4) vérifier avec `dig` (serveur
faisant autorité, puis résolveur) ; (5) laisser AutoSSL délivrer le certificat, vérifier son état ;
(6) seulement alors, forcer HTTPS ; (7) corriger l'adresse du site dans WordPress et les liens
enregistrés (contenu mixte) ; (8) remonter le TTL, garder l'ancien hébergement le temps des caches.
Les étapes 3-5-6 dans cet ordre valent la moitié des points.

## Partie B : zone DNS, diagnostic et configuration (machine, 1 h, /9)

### B1. Écrire la zone (3 pts, environ 20 min)

> Écrivez le fichier de zone `lucioles.example.zone` après la mise en service : site sur le
> mutualisé (IPv4 et IPv6), `www` vers le domaine nu, la billetterie, le courrier **inchangé**, un
> SPF qui couvre le prestataire de courrier **et** les notifications envoyées par WordPress depuis
> le mutualisé, un DMARC en observation qui envoie ses rapports à `dmarc@lucioles.example`, et une
> restriction des autorités de certification à celle de l'hébergeur. Gardez le SOA et les NS
> fournis ci-dessous. Commentez chaque bloc en une ligne.

En-tête fourni :

```text
$ORIGIN lucioles.example.
$TTL 3600
@                   3600   SOA    ns1.registraire.example. hostmaster.lucioles.example. (
                                  2027031501 7200 3600 1209600 300 )
@                   86400  NS     ns1.registraire.example.
@                   86400  NS     ns2.registraire.example.
```

**Corrigé B1** (validé par `named-checkzone lucioles.example lucioles.example.zone` : « OK » ;
les deux avertissements sur les MX hors zone sans adresse sont normaux hors connexion) :

```text
$ORIGIN lucioles.example.
$TTL 3600
@                   3600   SOA    ns1.registraire.example. hostmaster.lucioles.example. (
                                  2027031501 7200 3600 1209600 300 )
@                   86400  NS     ns1.registraire.example.
@                   86400  NS     ns2.registraire.example.
; Site : hébergement mutualisé
@                   3600   A      203.0.113.42
@                   3600   AAAA   2001:db8:42::1
www                 3600   CNAME  lucioles.example.
; Billetterie : service SaaS
billetterie         3600   CNAME  lucioles.billets-saas.example.
; Courrier : prestataire existant, inchangé
@                   3600   MX     10 mx1.prestamail.example.
@                   3600   MX     20 mx2.prestamail.example.
; Un seul SPF : le prestataire de courrier ET le mutualisé (notifications WordPress)
@                   3600   TXT    "v=spf1 include:_spf.prestamail.example ip4:203.0.113.42 ~all"
_dmarc              3600   TXT    "v=DMARC1; p=none; rua=mailto:dmarc@lucioles.example"
; Seule l'autorité utilisée par l'hébergeur peut délivrer un certificat
@                   3600   CAA    0 issue "letsencrypt.org"
```

Une requête `dig` vers un serveur de test qui servait ce fichier donne bien
`www.lucioles.example. 3600 IN CNAME lucioles.example.` suivi de
`lucioles.example. 3600 IN A 203.0.113.42`, et
`billetterie.lucioles.example. 3600 IN CNAME lucioles.billets-saas.example.`.

Variantes acceptées : `www` en A et AAAA plutôt qu'en CNAME ; `ip6:2001:db8:42::1` ajouté au SPF ;
`a` (mécanisme SPF « adresses du domaine ») au lieu de `ip4:` ; `-all` au lieu de `~all` **si**
l'étudiant dit pourquoi il durcit ; un `rua` absent coûte 0,25.

### B2. Diagnostiquer (3 pts, environ 15 min)

> Pour chaque incident, dites la cause, la preuve qui vous permet de l'affirmer, la correction, et
> le délai avant que la correction soit visible de tous.

**Incident 1.** Avant la mise en service, la stagiaire a modifié la zone et ajouté un blog.
`named-checkzone` répond :

```
dns_master_load: zone-stagiaire.zone:8: www.lucioles.example: CNAME and other data
zone lucioles.example/IN: loading from master file zone-stagiaire.zone failed: CNAME and other data
zone lucioles.example/IN: not loaded due to errors.
```

Lignes 7 à 9 de son fichier :

```text
www       3600   CNAME  lucioles.example.
www       3600   A      203.0.113.42
blog      3600   CNAME  lucioles.example
```

**Incident 2.** Une fois la ligne 8 supprimée, la zone se charge. Mais :

```
$ dig @ns1.registraire.example blog.lucioles.example A
;; ->>HEADER<<- opcode: QUERY, status: NXDOMAIN, id: 22592
;; flags: qr aa rd; QUERY: 1, ANSWER: 1, AUTHORITY: 1, ADDITIONAL: 1
;; ANSWER SECTION:
blog.lucioles.example.	3600	IN	CNAME	lucioles.example.lucioles.example.
;; AUTHORITY SECTION:
lucioles.example.	300	IN	SOA	ns1.registraire.example. hostmaster.lucioles.example. 2027031502 7200 3600 1209600 300
```

**Incident 3.** La trésorière se plaint que ses courriels arrivent dans les indésirables depuis
la modification. Même zone :

```
$ dig lucioles.example TXT +short
"v=spf1 include:_spf.prestamail.example ~all"
"v=spf1 mx -all"
```

**Incident 4.** Le lendemain de la bascule, un bénévole voit encore l'ancien site ; sa voisine voit
le nouveau.

```
$ dig lucioles.example A +noall +answer
lucioles.example.	2714	IN	A	198.51.100.7
$ dig @ns1.registraire.example lucioles.example A +noall +answer
lucioles.example.	3600	IN	A	203.0.113.42
```

**Corrigé B2** (0,75 par incident : cause et preuve 0,5, correction et délai 0,25) :

1. Un nom qui porte un CNAME ne peut porter **aucun autre** enregistrement : la zone entière ne se
   charge pas (le serveur garde l'ancienne, ou plus rien selon l'hébergeur). Supprimer le A de
   `www` (ou remplacer le CNAME par A et AAAA). Délai : dès le rechargement de la zone ; rien n'a
   été publié entre-temps. Repérer **aussi** à ce stade le point manquant du blog est valorisé.
2. Valeur du CNAME sans point final : complétée par l'origine, elle vise
   `lucioles.example.lucioles.example.`, qui n'existe pas (NXDOMAIN, réponse **faisant autorité**
   `aa` : ce n'est pas un cache). Écrire `lucioles.example.` (3.7.2, essai 3 du simulateur). Délai :
   immédiat pour une requête neuve ; jusqu'au TTL négatif (300 s, dernier champ du SOA) pour un
   résolveur qui a mis le NXDOMAIN en cache.
3. Deux enregistrements SPF sur le même nom : erreur pour les serveurs destinataires, courriels
   rejetés ou suspects. Fusionner en un seul :
   `"v=spf1 include:_spf.prestamail.example ip4:203.0.113.42 ~all"` (le `mx` de la stagiaire
   désignait le prestataire, pas le mutualisé). Délai : jusqu'à 3 600 s (TTL).
4. Cache : le résolveur du bénévole a gardé l'ancienne réponse, TTL restant 2 714 s ; le serveur
   faisant autorité (`aa`) donne la nouvelle. La zone est juste, il suffit d'attendre au plus
   2 714 s (environ 45 minutes). Le TTL n'avait pas été abaissé avant la bascule : c'est l'erreur
   de méthode à citer. Garder l'ancien hébergement en service pendant ce temps.

### B3. Configurer le serveur (3 pts, environ 25 min)

> Le site est en ligne. La stagiaire a déposé ce fichier `public_html/.htaccess` :
>
> ```apache
> Options -Indexes
> RewriteEngine On
>
> # Forcer HTTPS
> RewriteCond %{HTTPS} off
> RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
>
> # Sans www
> RewriteCond %{HTTP_HOST} ^www\.(.+)$ [NC]
> RewriteRule ^ https://%1%{REQUEST_URI} [L,R=301]
>
> Header always set Strict-Transport-Security "max-age=31536000"  # un an, tant qu'à faire
> ```
>
> 1. **(1,25 pt)** Depuis ce dépôt, **toutes** les pages répondent `500 Internal Server Error`.
>    Pourquoi ? Une fois cette erreur corrigée, `curl -sIL http://www.lucioles.example/agenda`
>    affiche les réponses suivantes. Expliquez chacune, puis écrivez une règle qui amène
>    `http://www.lucioles.example/agenda/` à sa destination en **une seule** redirection. Que
>    pensez-vous de la valeur de `max-age` ?
>
>    ```text
>    HTTP/1.1 301 Moved Permanently
>    Location: https://www.lucioles.example/agenda
>    HTTP/1.1 301 Moved Permanently
>    Location: https://lucioles.example/agenda
>    HTTP/1.1 301 Moved Permanently
>    Location: https://lucioles.example/agenda/
>    HTTP/1.1 200 OK
>    ```
>
> 2. **(1 pt)** Dans le dossier du compte :
>
>    ```text
>    $ ls -la ~/public_html
>    -rw-r--r-- 1 lucioles lucioles   328 Mar 15  2027 .htaccess
>    -rw-r--r-- 1 lucioles lucioles     0 Mar 15  2027 index.php
>    -rw-r--r-- 1 lucioles lucioles 48213 Mar 15  2027 sauvegarde.sql
>    -rw-rw-rw- 1 lucioles lucioles  3412 Mar 15  2027 wp-config.php
>    drwxrwxrwx 2 lucioles lucioles  4096 Mar 15  2027 wp-content
>    ```
>
>    Relevez trois problèmes, le risque de chacun, et les commandes qui les corrigent.
> 3. **(0,75 pt)** Le certificat émis par AutoSSL ne couvre que `lucioles.example`. Que se passe-t-il
>    pour un visiteur qui tape `https://www.lucioles.example/` ? La redirection vers le domaine nu
>    le sauve-t-elle ? Quelle commande vous l'aurait montré avant la mise en service ?

**Corrigé B3.**

1. Le commentaire est **sur la même ligne** que la directive `Header` : Apache lit `#`, `un`,
   `an`… comme des arguments de trop, et refuse le fichier entier (journal d'erreurs :
   `.htaccess: Header has too many arguments`) ; un `.htaccess` invalide donne une erreur 500 sur
   tout le site. Un commentaire occupe sa propre ligne. Les trois redirections : HTTPS (première
   règle, le nom reste en `www`) ; domaine nu (seconde règle, la requête repasse par toutes les
   règles) ; barre oblique finale (`/agenda` est un dossier : `DirectorySlash` d'Apache, sans
   rapport avec le fichier). Fichier corrigé, vérifié sur le labo :

   ```apache
   Options -Indexes
   RewriteEngine On

   # Une seule redirection : vers HTTPS et sans www, quand l'un des deux manque
   RewriteCond %{HTTPS} off [OR]
   RewriteCond %{HTTP_HOST} ^www\. [NC]
   RewriteCond %{HTTP_HOST} ^(?:www\.)?(.+)$ [NC]
   RewriteRule ^ https://%1%{REQUEST_URI} [L,R=301]

   # HSTS : un jour pour commencer, un an (31536000) une fois HTTPS vérifié partout
   Header always set Strict-Transport-Security "max-age=86400"
   ```

   Avec ce fichier, `http://www.lucioles.example/agenda/`, `http://lucioles.example/agenda/` et
   `https://www.lucioles.example/agenda/` reçoivent chacune **une** 301 vers
   `https://lucioles.example/agenda/`, puis 200. Le `[OR]` lie les deux premières conditions ; la
   troisième capture le nom sans `www` dans `%1`. Accepter toute règle qui donne le même résultat
   (par exemple deux règles dont la première vise directement le domaine nu), et la réponse « faire
   pointer les liens vers `/agenda/` » pour la dernière redirection. `max-age=31536000` dès le
   premier jour : si HTTPS casse sur un nom (certificat, sous-domaine), les navigateurs qui ont vu
   l'en-tête refusent le site pendant un an ; commencer à un jour (`86400`), monter ensuite.
2. `sauvegarde.sql` dans `public_html` : **téléchargeable** par n'importe qui (comptes, courriels,
   empreintes) ; le sortir de la racine servie, puis du serveur
   (`mv ~/public_html/sauvegarde.sql ~/sauvegardes/`). `wp-config.php` en `666` : tout compte et
   tout processus de la machine peut le **modifier** (il contient le mot de passe de la base) :
   `chmod 640 wp-config.php` (ou `600`). `wp-content` en `777` : n'importe qui peut y déposer du
   code exécuté par le site : `chmod 755 wp-content` (« Ça ne marchait pas, j'ai mis 777 »).
   Vérifier avec `ls -l` : `-rw-------` ou `-rw-r-----`, `drwxr-xr-x`.
3. La connexion chiffrée s'établit **avant** toute règle : le navigateur affiche une alerte de
   sécurité (`curl` : `SSL: no alternative certificate subject name matches target host name
   'www.lucioles.example'`), et la redirection ne s'exécute jamais. Il faut un certificat qui
   couvre les deux noms (déclarer `www` dans cPanel, relancer AutoSSL). Vérification :
   `openssl s_client -connect lucioles.example:443 -servername www.lucioles.example </dev/null | openssl x509 -noout -subject -ext subjectAltName`,
   ou l'état AutoSSL dans cPanel.

### Barème B (/9)

| Critère | Points |
|---|---|
| B1 : A, AAAA, `www`, billetterie justes (points finaux compris) | 1 |
| B1 : MX inchangés, **un seul** SPF couvrant les deux expéditeurs | 0,75 |
| B1 : DMARC `p=none` avec `rua`, sous `_dmarc` | 0,25 |
| B1 : CAA juste | 0,5 |
| B1 : zone qui se charge (`named-checkzone` OK) et commentaires | 0,5 |
| B2 : quatre incidents | 3 |
| B3 : erreur 500, redirections expliquées, règle unique, HSTS | 1,25 |
| B3 : sauvegarde, `wp-config.php`, `wp-content` | 1 |
| B3 : certificat et commande de vérification | 0,75 |

## Partie C : oral de conseil (15 min, /5)

L'enseignant joue la présidente de la troupe, qui ne connaît rien à la technique. L'étudiant a
5 minutes pour présenter sa recommandation (hébergement, coût de maintenance, ce que les bénévoles
devront faire chaque mois), puis 10 minutes de questions.

Questions du « commanditaire » (en choisir trois, et **une contrainte qui change**) :

- « Pourquoi pas un serveur à nous, dans le local ? Un membre a un vieil ordinateur. »
- « Qu'est-ce qu'on perd si l'hébergeur fait faillite demain ? Que doit-on garder chez nous ? »
- « Que doit faire Camille, la bénévole, chaque mois ? Écrivez-le en trois lignes. »
- « Le prestataire de billetterie nous propose de gérer le DNS à notre place : bonne idée ? »
  (Qui contrôle la zone, et donc le courrier.)
- « L'an prochain, nous voudrions un espace adhérents, avec connexion. Que doit garantir le
  serveur pour que le cookie de connexion soit sûr ? » (3.7.3 « Cookies et sessions : la part du
  serveur » : HTTPS partout pour `Secure`, `trust proxy` derrière un proxy, HSTS, secret dans un
  `.env` en `600` hors de la racine servie ; vérification par `curl -si … | grep -i set-cookie`.)
- **Contrainte qui change** : « Finalement, nous voulons vendre les billets nous-mêmes, sur notre
  site. » (Boutique : WooCommerce, données personnelles et paiement, HTTPS impératif, prestataire
  de paiement, dimensionnement du pic à refaire : 2 000 visites en une heure arrivent désormais
  sur le mutualisé.)

### Barème C (/5)

| Critère | Points | Attendu |
|---|---|---|
| Clarté pour un non-spécialiste | 1 | Pas de jargon non expliqué, une recommandation nette |
| Responsabilités | 1,5 | Qui maintient quoi, ce que les bénévoles feront, ce qui coûte du temps |
| Réponses justes | 1 | Réponses exactes et nuancées aux questions |
| Contrainte qui change | 1,5 | L'étudiant refait le raisonnement (besoins, dimensionnement, sécurité) au lieu de réciter |

## Règles de plafonnement

1. **Zone qui ne se charge pas** (erreur de syntaxe ou CNAME avec d'autres données) : B1 plafonné
   à 1,5/3.
2. **Courrier cassé** (MX supprimés ou remplacés, SPF du prestataire perdu) : B1 plafonné à 1,5/3.
   C'était la contrainte explicite du cas.
3. **Dimensionnement sans calcul posé** (verdict seul) : A2 plafonné à 0,5.
4. **`chmod 777` proposé** comme correction en B3 : B3.2 vaut 0.
5. **Oral récité** : si l'étudiant ne sait pas adapter sa recommandation à la contrainte qui
   change, la partie C est plafonnée à 2,5/5.

## Variantes

- **Commanditaire** : un club de football (galerie lourde, pic après chaque match), une
  bibliothèque associative (wiki DokuWiki au lieu de WordPress : stockage en fichiers, pas de
  base), une petite épicerie (SaaS de boutique contre WooCommerce).
- **Chiffres** : faites varier visites, poids, coefficient des tailles générées et quota de disque
  de façon que **l'un** des critères dépasse (processus si le pic est sur le site, disque si les
  photos sont lourdes) ; recalculez avec le calculateur du chapitre 3.7.1.
- **B3** : un `.htaccess` de repli d'application monopage (`RewriteCond %{REQUEST_FILENAME} !-f`)
  posé sur un site statique (plus aucun 404), ou une boucle de redirections derrière un proxy
  (`%{HTTPS}` toujours `off`) ; produisez les sorties avec Apache et `curl` dans un labo.
- **Incidents** : un CNAME sur le domaine nu (impossible : NS et SOA), un CAA qui interdit
  l'autorité de l'hébergeur (le certificat n'est pas émis), un changement de serveurs de noms
  (délai imposé par le TTL de la zone parente). Produisez les sorties avec `named-checkzone` et
  `dig` dans un labo avant de les distribuer.
