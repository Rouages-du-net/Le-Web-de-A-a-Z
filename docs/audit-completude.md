<!-- Audit du 3 décembre 2026 : ce qui manque pour que le livre soit autoporteur et couvre le PN. Document interne, non publié. -->
# Audit de complétude — « Le Web de A à Z » (BUT MMI, parcours DWeb-DI)

> **Document historique (3 et 4 décembre 2026).** Audit fait contre le PN 2022 : les codes de ressources
> et d'AC sont ceux du PN 2022, les chemins, numéros de chapitre et chiffres sont ceux du dépôt à cette date,
> avant le passage au PN 2027. Le texte n'est pas mis à jour ; correspondance des codes dans `src/data/correspondance-pn.ts` (annexe « Du PN 2022 au PN 2027 »), pages déplacées depuis dans `src/data/chemins-deplaces.ts`.

> **État : traité** les 3 et 4 décembre 2026 (PR #13 à #17). Les points restants, qui relèvent d'un humain, sont dans la feuille de route du README. Ce document est conservé comme trace de l'audit.

Date : 2026-12-03. Périmètre : `src/content/docs` (117 fichiers MDX, dont 98 chapitres hors index, prologue et annexes), comparé au PN 2022 (annexe 19), compétence C4, parcours DWeb-DI, S1 à S6.
Méthode : inventaire scripté par page (ExerciseBlock avec ou sans `<details>`, PredictionQuiz, CodePlayground, TeacherNote, badges), grep thématique des items du PN, puis lecture des passages concernés pour confirmer. Lecture seule : aucun fichier du dépôt modifié.

Légende d'importance : **[B]** bloquant pour l'autonomie ou pour l'usage tel quel ; **[I]** important ; **[C]** confort.

---

## 1. Synthèse chiffrée

| Indicateur | Valeur |
|---|---|
| Chapitres (hors index, prologue, annexes) | 98 |
| ExerciseBlock | 93, **tous avec solution** `<details>` (0 exercice sans corrigé) |
| Chapitres sans aucun exercice | 5 vrais : 2.1.1 Grid, 2.3.1 Event→state→render, 2.3.3 Tableaux/objets (un playground titré « Exercice » sans consigne ni corrigé), 2.3.4 API fetch, 2.5.1 Git au quotidien. 3.2.2, 3.2.3 et 3.2.4 ont un exercice hors ExerciseBlock, avec solution |
| Exercices par chapitre | 1 en moyenne (93/98) : peu d'entraînement pour un apprentissage autonome |
| PredictionQuiz | 207, au moins 1 dans chaque chapitre |
| CodePlayground | 130 ; 25 chapitres sans playground (surtout back-end, déploiement et S5, voir § 3) |
| TeacherNote | 100 TeacherNote réparties dans les 98 chapitres (au moins 1 par chapitre) ; presque toutes donnent une durée et un déroulé minuté |
| Plans de séances par ressource | **1 seul** (S2 : R2.12 + R2.13 dans `02-integration-maitrisee/index.mdx`). Aucun pour S1, S3, S4, S5 |
| Évaluations / barèmes intégrés | 1 barème complet (projet intégrateur S5, 5.4.1). L'examen TD4 S2 est renvoyé à `docs/enseignant/r2-12-examen.md` (hors site). « Évaluation possible » en une ligne dans plusieurs TeacherNote du S3 |
| Sujets de SAÉ | 1 sujet complet : TP réalité virtuelle de 20 h (5.1.6, R5.07 / SAÉ 5). 1 fil de projet (Résa-Salles, 5.4). **Aucun sujet** pour SAÉ 1.05, 2.03, 3.DWeb-DI.01, 3.DWeb-DI.03, 4.DWeb-DI.01, 4.DWeb-DI.02 |
| Partie S6 (R6.DWeb-DI.02) | **Absente** |
| Ressource PN sans aucun chapitre dédié | R1.13 Hébergement, R2.15 Hébergement, R2.11 Gestion de contenus (une section seulement, au S3) |

Couverture PN (items des descriptifs C4, 17 fiches, environ 120 items) : environ 55 % traités, 25 % effleurés, 20 % absents. Les trous se concentrent sur **l'hébergement et le système au S1-S2 (R1.13, R2.15)**, la **POO (R3.13, R4.07)**, le **CMS (R2.11)**, le **positionnement CSS et les frameworks CSS (R2.12, R3.12)** et le **S6**.

---

## 2. Couverture du PN, ressource par ressource

✅ traité · ◐ effleuré ou partiel · ❌ absent. Les chemins sont relatifs à `src/content/docs/`.

### R1.11 Intégration (S1, 25 h)

| Item du PN | Chapitre(s) | État |
|---|---|---|
| HTML : structuration, sémantique, normes W3C | 1.1.2 `01-fondations/01-comment-fonctionne-le-web/02-html-structure.mdx`, 1.2.1 `.../02-html-semantique/01-balises-et-sens.mdx` | ✅ |
| CSS : mise en forme, unités, sélecteurs, cascade, flex | 1.3.1 à 1.3.4 | ✅ |
| Accessibilité (une partie de WCAG) | 1.2.2 `02-accessibilite.mdx` | ✅ |
| Formulaires | 1.2.3 | ✅ |
| Multimédia (image, audio, vidéo) | 1.2.5 `05-medias.mdx` | ✅ |
| Outils de développement et de validation HTML/CSS | 1.1.3 DevTools ; validateur HTML en 1.2.1 ; validateur CSS seulement dans `annexes/boite-a-outils.mdx` | ✅ / ◐ (CSS) |
| Bonnes pratiques : organisation des ressources, conventions, compatibilité navigateurs | Éparpillé (chemins relatifs en 1.1.4, nommage des images en 1.2.5) ; pas de section « organiser un projet », compatibilité à peine évoquée | ◐ |
| AC14.01 environnement de développement efficace | **Installation de VS Code non expliquée, aucune extension ni réglage** (Prettier, ESLint, Live Server cité dans le prologue sans explication) | ◐ |

### R1.12 Développement Web (S1, 20 h)

| Item | Chapitre(s) | État |
|---|---|---|
| Types, variables, tableaux, objets | 1.4.1 ; tableaux et objets surtout en 2.3.3 (S2) | ◐ au S1 (objets à peine vus) |
| Structures de contrôle et fonctions | 1.4.2 à 1.4.5 | ✅ |
| Découverte d'un langage web | 1.4 (JS) | ✅ |
| Bonnes pratiques, MVC centré sur les vues | Pas de MVC au S1 ; vues générées côté serveur seulement en 2.6.1 (S2) | ◐ |
| Configuration des outils, débogage, **travail à distance** | Débogage en 1.4.5 et 1.1.3 ✅ ; travail à distance (SSH, partage) ❌ | ◐ |
| Moteur de template pour la SAÉ | EJS seulement en 3.3.1 (S3) | ❌ au S1 |
| AC14.03 générer des pages à partir de données | Rendu DOM d'une liste (1.4.6) ; **générer N pages HTML à partir d'un jeu de données** (le cœur de la SAÉ 1.05) jamais traité | ◐ |

### R1.13 Hébergement (S1, 15 h) : **aucun chapitre**

| Item | Chapitre(s) | État |
|---|---|---|
| Architecture des matériels | — | ❌ |
| OS : processus, système de fichiers, comptes et permissions, ligne de commande | Terminal utilisé dès 1.1.4 sans initiation (`cd`, `ls`, `mkdir` jamais expliqués) ; `chmod` seulement en 4.3.1 (S4) | ❌ |
| Internet : historique, acteurs, normalisation, adressage, routage | 1.1.1 : URL, DNS et HTTP seulement | ◐ |
| Client/serveur, ports, DNS, HTTP observés dans les DevTools | 1.1.1, 1.1.3 (ports non expliqués) | ◐ |
| Installer un serveur web local (service, logs, permissions, alias) | — (Apache/Nginx seulement en 4.3.1, S4) | ❌ |
| Clients FTP et SSH | FTPS cité en 3.7.1 ; SSH utilisé en 4.3.2 sans apprentissage | ❌ au S1 |
| Déployer sur un serveur préconfiguré | Remplacé par GitHub Pages (1.1.4) | ◐ |

### R2.11 Gestion de contenus (S2, partie CMS)

| Item | Chapitre(s) | État |
|---|---|---|
| Fonctions de base d'un CMS par rôles | Une section de 3.3.1 (S3) ; rôles cités en 3.7.1 | ◐ |
| Installer et personnaliser des thèmes | Thème enfant décrit en 3.3.1 (fichiers cités dans la TeacherNote seulement) | ◐ |
| Installer et personnaliser des extensions | 3.7.1 § « Mises à jour, sauvegardes, extensions » | ◐ |
| Intégration de contenus | — | ❌ |
| Installer un CMS en local | Renvoyé à une « pile PHP et MySQL locale » (TeacherNote de 3.7.1) jamais expliquée | ❌ |

AC14.06 (niveau 1, S2) n'est donc travaillé qu'au S3 : décalage de progression.

### R2.12 Intégration (S2, 20 h)

| Item | Chapitre(s) | État |
|---|---|---|
| Mise en page avancée : **positionnement**, flex, grilles | Grid 2.1.1 ✅. **`position` (relative, absolute, fixed, sticky), `z-index` et contexte d'empilement jamais enseignés** ; `position: absolute` apparaît dans le code de 2.1.2 sans explication | ❌ positionnement |
| Transitions, transformations, survol, **menus déroulants** | 2.1.2 ✅ ; menu déroulant ou sous-menu en CSS ❌ (le burger de 2.3.2 n'en est pas un) | ◐ |
| Accessibilité WCAG | 2.5.3 | ✅ |
| Programmation événementielle simple | 2.3.1, 2.3.2 | ✅ |
| Plugins JS (carrousel, modale, zoom, défilement) | Modale native `<dialog>` en 2.3.2 ; aucun plugin tiers (intégrer, configurer, évaluer une bibliothèque) | ◐ |
| Introduction à un framework CSS | Une ligne dans le tableau de 2.1.4 (Tailwind) | ❌ |

### R2.13 Développement Web (S2, 20 h)

| Item | Chapitre(s) | État |
|---|---|---|
| MVC centré sur les modèles et l'accès aux données | 2.6.1, 2.6.2 | ✅ |
| Librairie d'accès à une base | better-sqlite3 en 2.6.2 | ✅ |
| Échanges client/serveur, validation côté serveur | 2.6.1 (Zod) | ✅ |
| Compléments algorithmiques | 2.4.1 à 2.4.4 | ✅ |
| Outils et méthodes de débogage | 2.6.1 § « Déboguer côté serveur », 2.3.4 | ✅ |

### R2.14 Système d'information (hors C4 au sens strict, mais prérequis déclaré de R2.11 et R2.13)

| Item | Chapitre(s) | État |
|---|---|---|
| Du modèle conceptuel au modèle physique | 2.6.2 § « Modéliser avant de stocker » (entités, cardinalités, tables) ; pas de MCD/MLD formalisé | ◐ |
| SQL LDD et LMD | CREATE, SELECT, JOIN, INSERT en 2.6.2 ; UPDATE, DELETE, GROUP BY en 3.3.4 | ✅ (étalé) |
| SGBD et outils (console, client, interface web) | DB Browser cité dans une TeacherNote ; ni MySQL/PostgreSQL, ni phpMyAdmin/Adminer, ni console `sqlite3` | ◐ |
| Formats d'échange CSV, XML, JSON | JSON ✅ ; CSV en 3.6.1 (S3) ; XML ❌ | ◐ |
| Sauvegarde et migration de bases | Migrations ORM en 4.2.3 (S4) ; dump et restauration ❌ | ❌ au S2 |

### R2.15 Hébergement (S2, 15 h) : **aucun chapitre**

| Item | Chapitre(s) | État |
|---|---|---|
| Réseaux : IP, masque, passerelle, DHCP, NAT, proxy, cache web | Aucune occurrence (grep « masque », « DHCP », « NAT », « passerelle » : 0) | ❌ |
| Technologies d'accès au réseau | — | ❌ |
| Installer et exploiter un hébergement : configuration, droits, logs, statistiques, hôtes virtuels | 3.7.1 (cPanel, S3), 4.3.1 (S4) | ❌ au S2 |
| Types d'hébergement : VM, dédié, cloud, CDN | 3.7.1 § « Cinq façons d'héberger » (S3), 4.3.2 | ◐ (décalé) |
| Chiffrement, certificats, HTTPS, **clés SSH**, SFTP | HTTPS en 3.7.2 et 4.3.1 ; `ssh-keygen` et génération de clés **jamais** expliqués ; chiffrement symétrique et asymétrique jamais expliqué | ❌ |

### R3.12 Développement front et intégration (S3, 35 h)

| Item | Chapitre(s) | État |
|---|---|---|
| Responsive, media queries, points de rupture | 2.1.3 (S2) seulement ; rien de neuf au S3 (le mapping l'admet) | ◐ |
| Maîtrise d'un framework CSS | — | ❌ |
| Accessibilité, une part importante de WCAG | 2.5.3 (S2), 5.1.3 (S5) ; rien au S3 | ◐ |
| Modélisation objets : hiérarchies, sélections, parcours | 3.4.1 (arbres, graphes) | ✅ |
| DOM | 1.4.6, 2.3.2 | ✅ |
| Événements | 2.3 | ✅ |
| Librairies front pour le multimédia (vidéo, son, dataviz, cartes animées, SVG) | SVG fait main en 3.6.2 ✅ ; cartes : un paragraphe (Leaflet, MapLibre) ; audio et vidéo ❌ | ◐ |
| Préprocesseurs CSS, librairies, compatibilité, profilage du chargement | Sass : comparaison en 2.1.4 ; Lighthouse en 1.1.3 et 4.1.2 | ◐ |
| Traitement de tableaux (agrégation, tri, filtre) | 2.3.3, 2.4.2, 3.6.1 | ✅ |
| AC24.05 référencement | Seulement côté WordPress (3.7.1) et SSR (5.1.1) ; balises meta, Open Graph, sitemap, JSON-LD et canonical jamais enseignés pour un site développé | ◐ |

### R3.DWeb-DI.13 Développement back (S3, 20 h)

| Item | Chapitre(s) | État |
|---|---|---|
| **POO : classes et héritage** | Jamais enseignées. `class … extends HTMLElement`, `this`, `constructor` apparaissent en 3.2.1 sans introduction | ❌ |
| MVC avec la POO | MVC fonctionnel en 2.6.1 et 3.3.1, sans classes | ◐ |
| CRUD / REST | 3.3.2 | ✅ |
| Contrôleur et route | 2.6.1, 3.3.1 | ✅ |
| Sessions, cookies, authentification, droits | 4.2.2 et 4.2.4 (S4) ; 0 occurrence de « session » ou « cookie » dans 3.3 | ◐ (décalé d'un semestre) |
| Téléversement de fichiers | Absent (multer cité une fois en 5.2.3) | ❌ |
| DWeb-DI : rôles multiples, sécurisation, sauvegarde et restauration par lot | Rôles en 4.2.4 et 5.3.1 ; traitement par lot ❌ | ◐ |
| AC24.02 back office | Aucun back office construit (seulement celui du CMS en 3.3.1) | ❌ |

### R3.14 Déploiement de services (S3, 20 h)

| Item | Chapitre(s) | État |
|---|---|---|
| Installer et configurer des services (wiki, webmail, galerie, blog, e-commerce) | WordPress pas à pas (3.7.1) ; les autres seulement dans un exercice d'analyse | ◐ |
| Dimensionnement | 3.7.1 | ✅ |
| Nom de domaine : achat, gestion | 3.7.2 | ✅ |

### R4.DWeb-DI.05 Création et design interactif (C3, utile à la SAÉ 4.02)

| Item | Chapitre(s) | État |
|---|---|---|
| Plateformes : VR, jeu vidéo, mobile | 4.4.1 Canvas, 4.4.3 3D ; mobile natif ❌ | ◐ |
| Applications multimédia (image, son, vidéo, 3D) | 4.4.1 (son), 4.4.3 | ✅ |
| Matériels d'interaction (tactile, mouvement) | 4.4.2 | ✅ |

### R4.DWeb-DI.06 Développement front (S4, 15 h)

| Item | Chapitre(s) | État |
|---|---|---|
| Modèles de contenus, intégration dynamique | 3.2.1, 3.2.2 | ✅ |
| Promesses, exécution asynchrone | `async`/`await` en 2.3.4 ; l'objet Promise, la boucle d'événements et `Promise.all` jamais expliqués (un quiz en 5.2.2) | ◐ |
| Requêtes HTTP, erreurs | 2.3.4, 3.3.2 | ✅ |
| **Stockage local** | `localStorage` n'apparaît que dans des TeacherNote et du code ; aucune section pour l'étudiant ; IndexedDB absent | ❌ |
| Cache, chargement asynchrone | 3.4.3, 4.1.2, 5.1.4 | ✅ |
| Découverte d'un framework client | 3.2.2 à 3.2.4, 4.1.1 | ✅ |

### R4.DWeb-DI.07 Développement back (S4, 20 h)

| Item | Chapitre(s) | État |
|---|---|---|
| POO : réutiliser des composants, code propre | POO absente ; architecture en couches en 4.2.1 | ◐ |
| Services web : normes, REST, JSON, **XML** | 3.3.2, 3.3.3 ; XML ❌ | ◐ |
| Découverte d'un framework serveur | Express seulement (micro-framework) ; NestJS, Adonis, Laravel et Symfony juste nommés | ◐ |
| Patrons : **patron de méthode** / adaptateur / observateur | Adapter 3.5.3 ✅, Observer 3.5.4 ✅, **Template Method absent** | ◐ |

### R4.DWeb-DI.08 Déploiement de services (S4, 10 h) : bien couvert

Hôte virtuel, réécriture, redirection, droits, certificats (4.3.1) ✅ · médias lourds (4.3.1) ✅ · scripts Bash et PowerShell (4.3.2) ✅ · environnement d'équipe, npm ci (4.3.2) ✅ · versionnement ✅ · déploiement manuel ✅ · SaaS, PaaS (4.3.2) ✅. Seul manque : on ne fournit **aucune machine Linux de TP** à l'étudiant seul (WSL, VM, conteneur), voir § 3.

### R5.DWeb-DI.05 Développement front avancé (S5, 50 h)

| Item | Chapitre(s) | État |
|---|---|---|
| Composants : Custom Elements, Shadow DOM, template, slots | 3.2.1 (S3), pas d'approfondissement au S5 | ◐ |
| Applications collaboratives multi-utilisateurs (WebSocket) | 5.2.1 | ✅ |
| Géolocalisation, **Web Worker**, cartographie | Géolocalisation « en bref » (4.4.2) ; Web Worker dédié ❌ ; cartographie : un paragraphe | ◐ / ❌ |
| AC34.04 composants, **plugins ou extensions** | Ni plugin publié (paquet npm, extension de navigateur, plugin WordPress) | ❌ |

### R5.DWeb-DI.06 Développement back avancé (S5, 50 h ; 2 chapitres badgés)

| Item | Chapitre(s) | État |
|---|---|---|
| Maîtrise d'une architecture MVC | 4.2.1 (S4) | ◐ |
| Routage HTTP | 2.6.1, 3.3.2 | ✅ |
| ORM : relations, requêtage avancé | 4.2.3 | ✅ |
| Contrôleur : injection, validation, authentification, autorisation | 3.5.2, 4.2.1, 4.2.2 | ✅ |
| Déploiement cloud | 4.3.2, 5.3.5 | ✅ |
| OAuth, OpenID | 4.2.2 § OAuth2 (14 lignes, sans mise en œuvre) | ◐ |
| API REST | 3.3.2 | ✅ |
| Micro-services | 5.2.2 | ✅ |
| AC34.02 framework serveur | Aucun framework « complet » pratiqué | ◐ |

Volume : 50 h au PN pour 2 chapitres au S5. Le contenu existe mais est rangé au S3-S4, et rien ne le réinvestit à un niveau 3.

### R5.DWeb-DI.07 Dispositifs interactifs (S5, 50 h) : bien couvert

WebGL, WebXR, moteurs (5.1.5) ✅ · TP VR de 20 h (5.1.6) ✅ · projection et installation ◐ · capteurs (4.4.2) ✅. Applications mobiles ❌ (confort).

### R5.DWeb-DI.08 Hébergement et cybersécurité (S5, 40 h)

| Item | Chapitre(s) | État |
|---|---|---|
| DICP (ANSSI), veille | 5.3.6 (DICP), 5.4.3 (veille générale) ; veille sécurité (CERT-FR, CVE) ❌ | ◐ |
| **Outils cryptographiques**, architectures recommandées | Hachage en 4.2.2, TLS en 5.3.2 ; symétrique, asymétrique, signature et PKI jamais expliqués | ◐ |
| Moyens d'authentification, sessions | 4.2.2 ; MFA, WebAuthn et passkeys ❌ | ◐ |
| CI/CD | 5.3.4 | ✅ |
| Tests et sécurité logicielle | 5.3.4, 5.3.1 | ✅ |
| Surveillance en production | 5.3.6 | ✅ |
| Docker, Kubernetes | 5.3.5 | ✅ |
| Architectures cloud | 5.3.5 | ✅ |
| Optimisation : cache, mise à l'échelle | 5.3.5 | ✅ |

### R6.DWeb-DI.02 Développement web et dispositif interactif (S6, 38 h) : **pas de partie S6**

| Item | Chapitre(s) | État |
|---|---|---|
| Micro-services (maîtrise) | 5.2.2 (découverte) | ◐ |
| CI/CD (maîtrise) | 5.3.4 | ✅ |
| Tests | 4.1.3 | ✅ |
| **Tests de bout en bout** | Une ligne de tableau en 4.1.3 et une commande en 5.3.4 ; aucun tutoriel Playwright | ❌ |
| Produit de qualité professionnelle | 5.4 | ◐ |
| Réalité augmentée ou mixte | Citée en 4.4.3 et 5.1.5 ; aucune mise en œuvre (session `immersive-ar`, hit-test) | ❌ |

### SAÉ et démarches

| SAÉ | Ce que le livre fournit | État |
|---|---|---|
| SAÉ 1.05 Produire un site web | Aucun sujet ; la génération de pages à partir d'un jeu de données n'est pas outillée (pas de script ni de moteur de template au S1) ; l'hébergement local n'est pas traité | ❌ |
| SAÉ 2.03 Site avec une source de données | Briques en 2.6, mais **mise en ligne d'une application avec base de données impossible avec le seul contenu du S2** (seul GitHub Pages, statique, est enseigné) ; ni droits d'accès aux répertoires, ni plan de sauvegarde | ❌ sujet / ◐ briques |
| SAÉ 3.DWeb-DI.01 Parcours utilisateur, SI | Pas de sujet ; il manque POO, sessions, rôles, back office et téléversement au S3 | ❌ |
| SAÉ 3.DWeb-DI.03 Datavisualisation | 3.6.1, 3.6.2 préparent bien ; TeacherNote avec jeux de données ouverts ; pas de sujet type | ◐ |
| SAÉ 4.DWeb-DI.01 Développer pour le web (anglais, juridique) | Pas de sujet ; documentation en anglais non traitée | ❌ |
| SAÉ 4.DWeb-DI.02 Dispositif interactif | 4.4 prépare ; pas de sujet | ◐ |
| SAÉ 5.DWeb-DI.01 | TP VR (5.1.6) et projet intégrateur Résa-Salles (5.4) avec barème ✅ ; éco-conception à peine évoquée (5.3.5), SOLID et GRASP non traités en tant que tels | ✅ / ◐ |
| Stages S4 et S6 | 4.5.2 (arriver sur un projet), 5.4.4 (soutenance) | ✅ |
| Démarche portfolio (PN) | Seulement le portfolio « vitrine » de 4.5.2 ; la démarche réflexive de preuve des AC est absente | ◐ |

### Vérification de l'annexe `annexes/mapping-ac-chapitres.mdx`

- Les intitulés AC et les rattachements aux ressources sont exacts (vérifiés sur le PN, y compris R3.16 pour AC24.02).
- **Surévaluations** :
  - AC34.02 « framework côté serveur » est associé à WebSockets, microservices et tâches asynchrones, dont aucun n'enseigne un framework serveur.
  - AC34.04 « composants, plugins, extensions » est associé à 3.2.1, 4.1.4 et 5.1.3, sans aucun plugin ni extension.
  - AC24.02 « back office » est associé à 3.3 et 4.2, sans back office construit.
  - AC24.01 est associé à 3.1 et 3.2, qui ne traitent pas le responsive (l'annexe le reconnaît en partie).
  - AC14.04 est associé à GitHub Pages ; les items de R1.13 et R2.15 manquent.
  - AC14.06 (niveau 1) n'est servi qu'au S3.
- La TeacherNote affirme « le livre couvre les AC du PN » : formulation à nuancer tant que R1.13, R2.15 et R6 manquent.

---

## 3. Autonomie de l'étudiant

| # | Constat | Où | Proposition | Imp. |
|---|---|---|---|---|
| A1 | **Aucun chapitre « Installer son poste »** : VS Code (installation, extensions, formatage automatique), **Node.js et npm** (jamais expliqués alors que `npm create vite` arrive en 2.2.1 ; seule une TeacherNote de 2.6.1 dit « version LTS »), Live Server (cité dans le prologue et en 1.2.5 sans mode d'emploi), terminal | prologue, 1.1, 2.2.1 | Ajouter 0.5 ou 1.1.0 « Installer son poste » : VS Code et 4 extensions, Node LTS (Windows, macOS, Linux, `node -v`), Git (déjà en 1.1.4), un serveur local (Live Server ou `npx serve`) | B |
| A2 | **Ligne de commande jamais enseignée**, alors qu'elle est utilisée dès 1.1.4 (Git), puis massivement (Linux, `sudo`, `chmod`, SSH, curl en S4 et S5) | 1.1.4 → 5.3 | Chapitre S1 « Le terminal et le système de fichiers » (chemins, `cd`, `ls`, `mkdir`, permissions, processus, ports) ; sert aussi R1.13 | B |
| A3 | **Pas d'environnement Linux ni de serveur pour l'étudiant seul** : 3.7.1 (cPanel), 3.7.2 (zone DNS), 4.3.1 (« si possible une machine Linux »), 4.3.2 (VPS) supposent un compte fourni par l'IUT | TeacherNote de 3.7.1, 3.7.2 et 4.3.1 | Encadré « Votre labo » : WSL2, Multipass ou un conteneur Docker Debian avec Apache et Nginx ; un WordPress local (WordPress Playground, `wp-now` ou Docker Compose) ; des comptes gratuits (Netlify, Render) ; chaque exercice d'hébergement avec une variante locale | B |
| A4 | **Pas de projet de référence ni de dépôt compagnon** : « la boutique » sert d'exemple de 1.2.1 à 4.5.1 (21 mentions), et les exercices du S4 disent « pour la boutique » / « votre boutique » (4.2.2, 4.2.4), mais aucun code de départ ni corrigé consolidé n'existe. Pas de `git clone` d'un dépôt du livre | 3.x, 4.2.x | Dépôt compagnon (ou `public/projets/`) avec un état de départ et un état final par groupe de chapitres, au minimum pour la boutique (S3-S4), le carnet-api (S2) et Résa-Salles (S5) | B |
| A5 | **5 chapitres du S2 sans exercice** : 2.1.1 Grid, 2.3.1, 2.3.3 (le « Exercice : ajouter via un formulaire » n'est qu'un playground, sans consigne ni corrigé), 2.3.4 fetch, 2.5.1 Git. Ce sont précisément les chapitres dont la pratique est renvoyée aux fiches TP1 à TP4 externes | 2.1.1, 2.3.x, 2.5.1 | Ajouter un ExerciseBlock avec corrigé à chacun (par exemple : mise en page d'un magazine en Grid ; compteur et filtre en event→state→render ; filtre, tri et ajout persistant ; liste puis détail avec les 3 états sur une API publique ; annuler un commit et publier) | B |
| A6 | Un seul exercice par chapitre en moyenne : trop peu pour s'entraîner seul, surtout en S1-S2 (JS) | partout | Viser 2 ou 3 exercices gradués (★, ★★, ★★★) par chapitre de S1-S2, ou une page « Entraînement » par groupe | I |
| A7 | **Notions utilisées avant d'être expliquées** : (a) `class`, `constructor`, `this`, `extends` en 3.2.1 sans introduction à la POO ; (b) `.map`, `.filter`, `.find` en 2.2.3 et 2.2.4 (TS1-TS4), alors qu'ils ne sont enseignés qu'en 2.3.3 et que le calendrier de l'index S2 place TS1-TS4 avant TD3 et TP3 ; (c) `position: absolute` et `relative` dans le code de 2.1.2 ; (d) `localStorage` demandé au TP3 (TeacherNote de 2.3.3) sans section pour l'étudiant ; (e) SSH en 4.3.2 sans génération de clé | 3.2.1, 2.2.3, 2.1.2, 2.3.3, 4.3.2 | (a) chapitre POO au S3 ; (b) déplacer map, filter et find en 1.4 ou en tête de 2.2.3 ; (c) chapitre positionnement en 2.1 ; (d) section « Persister dans le navigateur » en 2.3.3 ; (e) encadré `ssh-keygen` et `ssh-copy-id` | I |
| A8 | 25 chapitres sans playground, dont **3.3.4 Bases de données** (SQL sans aucun bac à sable), 4.2.1 à 4.2.3 et tout 5.3 | voir la liste de l'inventaire | Playground SQL (sql.js en WASM) pour 2.6.2 et 3.3.4 ; pour le back-end, un playground « serveur simulé » comme celui de 2.6.1 | I |
| A9 | Exercices d'hébergement et de déploiement surtout sur papier (choisir un hébergement : 3.7.1, 4.3.2) : rien à exécuter seul | 3.7.1, 4.3.2 | Ajouter un exercice pratique reproductible localement (A3) | I |
| A10 | TP VR (5.1.6) : suppose un casque (l'émulateur est mentionné) ; pas de dépôt de départ ni de corrigé de projet | 5.1.6 | Fournir le dépôt de départ de la séance 1 et une version de référence par séance | I |
| A11 | Pas de corrigé pour les projets longs : mini-projet 2.2.4 (vérifier), projet intégrateur 5.4, SAÉ | 2.2.4, 5.4 | Corrigés ou implémentations de référence côté enseignant (B4 ci-dessous) | I |

---

## 4. Utilisabilité par un enseignant

| # | Constat | Proposition | Imp. |
|---|---|---|---|
| E1 | **Plan de séances seulement au S2.** Rien pour R1.11, R1.12, R1.13 (S1), R3.12 (35 h), R3.13, R3.14, R4.06 à R4.08, R5.05 à R5.08 (190 h au S5). Les TeacherNote de chapitre sont bonnes (durée et déroulé minuté presque partout), mais rien n'assemble les chapitres en volume horaire PN. Exemple : R5.DWeb-DI.06 compte 50 h au PN pour 2 chapitres badgés (environ 5 h de contenu) | Ajouter dans chaque `index.mdx` de partie le même tableau qu'au S2 : ressource, heures PN (CM, TD, TP), séances, chapitres, évaluation ; signaler honnêtement les heures non couvertes | B |
| E2 | **Évaluations absentes** sauf au S5 (barème du projet intégrateur en 5.4.1). L'examen TD4 du S2 est dans `docs/enseignant/r2-12-examen.md`, hors site. Au S3, seulement des lignes « Évaluation possible » | Pour chaque ressource : une évaluation sur machine avec sujet, barème et corrigé (dans une TeacherNote ou une page enseignant) ; publier ou intégrer le TD4 | B |
| E3 | **SAÉ sans sujet** : 1.05, 2.03, 3.01, 3.03, 4.01, 4.02 | Pour chacune, une page « Piste de sujet » : contexte, cahier des charges, jeu de données fourni, livrables, jalons, grille critériée alignée sur les AC (sur le modèle de 5.1.6 et 5.4.1) | B |
| E4 | Aucune partie S6 | Page S6 : R6.DWeb-DI.02 (tests E2E, CI/CD et micro-services approfondis, AR) et accompagnement du stage | I |
| E5 | Les TeacherNote renvoient à des séances (TD1-TD4, TP1-TP5, CM « slides ~35-45 ») dont le contenu n'est pas dans le livre (§ 5) | Soit intégrer ces séances au livre, soit reformuler en séances autonomes | I |
| E6 | TeacherNote sans déroulé explicite (détection automatique, à confirmer page par page) : 1.4.7, 2.3.2 à 2.3.4, 2.5.1, 2.5.2 et les index de partie | Compléter au format « Déroulé (durées) / Erreurs fréquentes / Évaluation » | C |
| E7 | Pas de grille critériée par AC réutilisable (niveaux de maîtrise) pour le portfolio | Annexe « Grilles d'évaluation par AC » | C |

---

## 5. Références à du matériel externe non fourni (liste seule)

1. `02-integration-maitrisee/index.mdx`, l. 143 : « CM Slidev (~85 slides), fiches TD1-TD4, fiches TP1-TP5 avec fichiers de départ, mémos JavaScript (Logique+Structures, Asynchrone, Legacy vs Moderne), barème TD4 examen, grille de notation. »
2. `02-integration-maitrisee/index.mdx`, l. 91-99 : séances TD1 (« Analyse de landing pages, Excalidraw »), TD4 (« Examen sur machine »), TP1 (« CSSBattle »), TP5 (« Intégration complète, réparer + construire »), sans contenu dans le livre.
3. `02-integration-maitrisee/01-css-avance/01-grid.mdx`, l. 32, 248-264 : « Amorce du TD2 », « introduit au CM (slides ~35-45) », « TP1 », « TP5 », « 5 règles d'or du CSS responsable (TD2) », « Examen TD4 … `docs/enseignant/r2-12-examen.md` (non publié sur le site) ».
4. `02-integration-maitrisee/01-css-avance/02-animations.mdx`, l. 400-436 : « CM + TD2 + TP1 », « slides interactions CSS + question Wooclap », « Erreurs fréquentes TD2 », « Examen TD4 » (`docs/enseignant/r2-12-examen.md`).
5. `02-integration-maitrisee/01-css-avance/03-responsive.mdx`, l. 240, 308-321 : « 5 règles d'or du CSS responsable (TD2) », « slides mobile-first », « TD2 (Partie D) », « TP1 … avec maquette » (maquette non fournie).
6. `02-integration-maitrisee/01-css-avance/04-variables-css.mdx`, l. 357-361 : « grille d'évaluation du TD4 (voir `docs/enseignant/r2-12-examen.md`) », « TP1 ».
7. `02-integration-maitrisee/03-js-evenementiel/01-event-state-render.mdx`, l. 53-55 et 403-428 : « Projeter deux pages côte à côte (cf. TD3 Phase 1) : Page A — CSS seul… » (pages non fournies), « phases 1 à 5 du TD3 », « Examen TD4 ».
8. `02-integration-maitrisee/03-js-evenementiel/02-dom-avance.mdx`, l. 348-363 : « TP2 (2h) », « Règles du jeu TP2 ».
9. `02-integration-maitrisee/03-js-evenementiel/03-tableaux-objets.mdx`, l. 262-279 : « TP3 (2h) », progression incluant « localStorage (persistance) — 20 min ».
10. `02-integration-maitrisee/03-js-evenementiel/04-api-fetch.mdx`, l. 371-391 : « TP4 (2h) », « Distribuer le mémo JavaScript Asynchrone ».
11. `02-integration-maitrisee/05-outils-workflow/01-git.mdx`, l. 91-98 et 325-341 : arborescence `TD1/`, `TD2/`, `TP2/`, « dépôt `NOM-Prenom_R212_2026` », « TP5 ou SAÉ ».
12. `annexes/cheatsheet-git.mdx`, l. 169-177 : même arborescence `TD1/`, `TD2/`, `TP2/`.
13. `02-integration-maitrisee/05-outils-workflow/02-collaboratif.mdx`, l. 303-305 : « En TD4 … TP4-TP5 ».
14. `02-integration-maitrisee/05-outils-workflow/03-accessibilite.mdx`, l. 186, 366-389 : « évaluation TD4 », « TP2 », « TP3-TP4 », « TP5 : audit complet de page cassée » (page cassée non fournie), barème TD4 dans `docs/enseignant/r2-12-examen.md`.
15. `02-integration-maitrisee/06-cote-serveur/01-un-premier-serveur.mdx`, l. 776 et 790 : « Préparer un dépôt de départ avec `package.json`, `tsconfig.json` et un `server.ts` vide » (non fourni), « reprise du TP4 de R2.12 ».
16. `annexes/legacy-vs-moderne.mdx`, l. 140 : « Reprendre ce mémo » (renvoi interne, mais il s'appuie sur le « mémo Legacy vs Moderne » du S2).
17. Renvois au dépôt non publié : `docs/integration-craft-principles.md` (index des parties 1, 2, 3, 4 et 5), `docs/plan-revision-ia.md` (`00-prologue/04-apprendre-avec-ia.mdx`, l. 222).
18. Matériel ou comptes supposés sans alternative pour l'étudiant seul : compte cPanel et domaine de l'établissement (TeacherNote de 3.7.1 et 3.7.2, 4.3.1), « VPS de TP » (4.3.1), casque VR (5.1.6, avec émulateur cité).

---

## 6. Cohérence du parcours

### Trous de progression

| Notion supposée | Où elle est supposée | Où elle est (ou n'est pas) enseignée | Imp. |
|---|---|---|---|
| POO (classes, `this`, héritage) | 3.2.1 Web Components, 3.5 patterns (GoF), 4.2.1, 4.2.3 | Jamais | B |
| Ligne de commande, système de fichiers, permissions | 1.1.4, 2.2.1, 2.6.1, 4.3.1 (`sudo`, `chown`), 4.3.2 (SSH) | Jamais (les permissions arrivent en 4.3.1) | B |
| Mise en ligne d'une application avec base de données (SAÉ 2.03, AC14.04) | SAÉ 2.03 | Statique seulement au S2 ; application dynamique en 4.3.2 (S4) | B |
| Sessions, cookies, rôles (R3.13, SAÉ 3.01) | S3 | 4.2.2 et 4.2.4 (S4) | I |
| Positionnement CSS | 2.1.2 (badge panier), 2.5.3 (`sticky`) | Jamais | I |
| `map`, `filter`, `find` | 2.2.3, 2.2.4 | 2.3.3, placé après dans le calendrier | I |
| Stockage local | TP3 (TeacherNote), 3.5.x | Jamais pour l'étudiant | I |
| Clés SSH | 4.3.2, 5.3.4 | Jamais | I |
| CMS (AC14.06, niveau 1) | S2 (R2.11) | S3 (3.3.1, 3.7.1) | I |
| Promesses (objet Promise, `Promise.all`) | 3.4.3 (cache de promesses), 3.5.3, 5.2.2 | Seulement async/await en 2.3.4 | C |

### Doublons importants

- **Serveur Express minimal écrit trois fois** : 2.6.1 « Installer et lancer », 3.3.1 « Un serveur en dix lignes », 3.3.2 « Un serveur Express minimal ». Faire de 3.3.1 et 3.3.2 un rappel qui renvoie à 2.6.1, et réinvestir le temps gagné dans POO, sessions et téléversement (R3.13).
- **MVC expliqué trois fois** : 2.6.1, 3.3.1, 3.5.5. Garder 2.6.1 (fonctionnel) et 3.5.5 (patterns) ; en 3.3.1, passer à MVC avec classes (R3.13).
- **2.3.1 réenseigne le DOM et `const`/`let`** (§ « Le DOM : votre interface », « Variables : const et let ») déjà vus en 1.4.1 et 1.4.6. Remplacer par un rappel en 5 lignes.
- **Bases SQL** : 2.6.2 puis 3.3.4 reprend SELECT et JOIN. Acceptable si 3.3.4 se recentre sur GROUP BY, index, transactions, sauvegarde et migration (R2.14).
- **Nom de domaine et HTTPS** : 3.7.2 puis 4.3.2 § « Nom de domaine et HTTPS ». Renvoyer.
- **GitHub Pages** : 1.1.4 puis 2.5.1 (justifié : statique, puis build Vite).
- **Debounce** : 2.3.4 et 3.4.3 (progression légitime).

---

## 7. Liste priorisée des manques, avec proposition de correction

### Bloquants

1. **Créer « Installer son poste » (prologue ou 1.1.0)** : VS Code et extensions (Prettier, ESLint, Live Server, Error Lens), Node LTS par système, `node -v` et `npm -v`, premier `npx serve`. (A1)
2. **Créer un groupe S1 « Hébergement » (R1.13)**, 2 ou 3 chapitres : terminal et système de fichiers (comptes, permissions, processus) ; Internet (historique, acteurs, IETF et W3C, IP, routage, ports, `ping`, `traceroute`) ; serveur web local (Apache ou Nginx via Docker ou WSL, logs, alias, permissions) et dépôt sur un serveur préconfiguré en SFTP ou SSH. (A2, R1.13)
3. **Créer un groupe S2 « Hébergement et réseaux » (R2.15)** : IP, masque, passerelle, DHCP, NAT, proxy, cache ; technologies d'accès ; hébergement mutualisé (droits, logs, statistiques, hôtes virtuels) ; chiffrement symétrique et asymétrique, certificats, `ssh-keygen`, SFTP ; **mettre en ligne l'API du carnet** (Node et SQLite sur un PaaS ou un VPS de TP) pour la SAÉ 2.03.
4. **Créer un chapitre POO en TypeScript (S3, R3.13 et R4.07)** : classes, constructeur, `this`, encapsulation (`private`, `#`), héritage, interfaces et `implements`, classes abstraites, avec le contrôleur et le modèle MVC en classes. À placer avant 3.2.1 et 3.5.
5. **Compléter R3.13 au S3** : sessions et cookies (avancer une version simple de 4.2.2), rôles et droits, **téléversement de fichiers** (multipart, validation du type et de la taille, stockage), **back office CRUD** pour administrer la boutique, sauvegarde et restauration par lot.
6. **Ajouter un exercice corrigé** à 2.1.1, 2.3.1, 2.3.3, 2.3.4 et 2.5.1. (A5)
7. **Plans de séances par ressource** dans les index S1, S3, S4 et S5 (heures PN, séances, chapitres, évaluations), sur le modèle du S2. (E1)
8. **Pistes de sujet de SAÉ avec grille** pour 1.05, 2.03, 3.01, 3.03, 4.01 et 4.02, chacune avec jeu de données ou cahier des charges fourni. (E3)
9. **Évaluations par ressource** (sujet, barème, corrigé), et rapatrier l'examen TD4 dans le livre. (E2)
10. **Dépôt compagnon ou projets de référence** (départ et arrivée) pour le carnet-api, la boutique et Résa-Salles, et **un labo local documenté** (WSL, Docker, WordPress local) avec une variante locale pour chaque exercice d'hébergement. (A3, A4)

### Importants

11. **CSS au S2 (R2.12)** : chapitre « Positionner » (`position`, `z-index`, contexte d'empilement, menus déroulants accessibles en CSS et JS) ; chapitre « Intégrer une bibliothèque JS » (carrousel accessible, lightbox : choisir, installer, configurer, auditer).
12. **Framework CSS** : introduction au S2 et maîtrise au S3 (Tailwind ou Bootstrap, à comparer avec les variables CSS de 2.1.4) ; **Sass** au-delà du tableau comparatif (R3.12).
13. **Responsive et accessibilité au niveau S3** (R3.12) : responsive d'application (navigation adaptative, tableaux, images `srcset`, tests sur appareils) et un audit WCAG plus large au S3.
14. **Stockage local** (localStorage, sessionStorage, IndexedDB) et **promesses** (objet Promise, `Promise.all` et `allSettled`, boucle d'événements) en section étudiante (R4.06).
15. **CMS (R2.11) au S2** : chapitre WordPress local (rôles, contenus, thème enfant avec `style.css` et `functions.php`, extensions), avant 3.7.1.
16. **R2.14** : MCD, MLD, MPD formalisés, console `sqlite3` ou un client graphique, CSV, JSON et XML, **dump et restauration** ; playground SQL (sql.js) pour 2.6.2 et 3.3.4.
17. **Framework serveur complet** (NestJS, AdonisJS ou Laravel) au S4 ou S5, pour AC34.02 ; pattern **Template Method** en 3.5.4 (R4.07) ; XML dans les services web.
18. **AC34.04** : un chapitre « publier un composant » (paquet npm de Web Components, ou plugin WordPress, ou extension de navigateur).
19. **R5.05** : Web Worker dédié, géolocalisation et cartographie (Leaflet) en pratique.
20. **Cryptographie** (R2.15 et R5.08) : symétrique, asymétrique, signature, PKI, MFA et passkeys ; veille sécurité (CERT-FR, CVE).
21. **SEO pour développeurs** (AC24.05) : title et meta, Open Graph, canonical, sitemap et robots générés, JSON-LD, Core Web Vitals reliés au référencement.
22. **Partie S6** : tests E2E Playwright (tutoriel complet), AR WebXR (`immersive-ar`, hit-test), synthèse micro-services et CI/CD.
23. **Ordre au S2** : `map`, `filter` et `find` avant TS3 ; réécrire 2.3.1 sans re-cours sur DOM et variables ; fusionner les trois serveurs Express.
24. **Corriger le mapping** (`annexes/mapping-ac-chapitres.mdx`) : AC34.02, AC34.04, AC24.02, AC24.01, AC14.04 et AC14.06 marqués partiels, et nuancer la TeacherNote.

### Confort

25. Deuxième et troisième exercices gradués par chapitre en S1-S2 ; page « Entraînement » par groupe.
26. Applications mobiles (Capacitor ou React Native, en ouverture de 5.1.2).
27. Démarche portfolio PN (traces, preuves par AC) : une page en annexe.
28. Documentation en anglais pour la SAÉ 4.01 (README et ADR en anglais) ; éco-conception (RGESN) et SOLID et GRASP nommés explicitement pour la SAÉ 5.
29. Compléter les TeacherNote sans déroulé (1.4.7, 2.3.2 à 2.3.4, 2.5.1, 2.5.2).
