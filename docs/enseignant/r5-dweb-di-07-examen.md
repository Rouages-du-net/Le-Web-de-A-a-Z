# R5.DWeb-DI.07 Architecture full stack (S5 ; R5.DWeb-DI.06 au PN 2022) : épreuve, sujet, corrigé, barème

Contenu réservé aux enseignants, non publié (voir [README](README.md)).

Conforme au PN 2027 (lot 6). Ce fichier s'appelait `r5-dweb-di-06-examen.md` (R5.DWeb-DI.06 Back
avancé, PN 2022). C'est l'épreuve de la ressource (séance FS14 du plan, 2 h 30). Le lot 6 ajoute une
question sur MVC et les patrons (A6, 5.2.4) et une sur les tests générés par l'IA (A7, 5.2.5), et
ramène l'ensemble à 2 h 20 de composition, oral compris pendant la partie B. L'ancienne cible
« AC34.05 » (hébergement au PN 2022) ne s'applique plus : au PN 2027, ce code désigne l'intégration
de fonctionnalités d'IA, qui relève de R5.DWeb-DI.08.

| | |
|---|---|
| **Ressource** | R5.DWeb-DI.07 Architecture de développement full stack, PN 2027 (60 h dont 30 de TP) ; AC évalués ici : AC34.02 « Développer à l’aide d’un framework de développement côté serveur » ; AC34.04 « Piloter et combiner des outils IA pour le développement et le déploiement en continu » ; AC34.06 « Optimiser l'expérience utilisateur d'une application ». Au PN 2022 : R5.DWeb-DI.06 |
| **Chapitres évalués** | 5.2.2 Microservices et architecture · 5.2.3 Tâches asynchrones · 5.2.4 MVC et patrons au niveau 3 · 5.2.5 Tests et documentation générés par l'IA · rappels de 5.2.1 WebSockets (oral) et de 4.2 Développement back |
| **Format** | Décisions, lecture de code et prédictions sur papier (40 min) ; refonte d'une route synchrone en tâches asynchrones idempotentes, sur machine (1 h 40) ; oral au poste avec une contrainte qui change (10 min par étudiant, pendant la partie B) |
| **Durée totale** | 2 h 20 de composition (séance FS14 du plan : 2 h 30, dix minutes de marge pour l'installation), oral compris dans la partie B |
| **Note** | /20 : A papier /6, B machine /9, C oral /5 |

Correspondance avec les AC : la refonte de la partie B, la lecture d'une architecture NestJS (A6) et
les décisions de découpage (A4, A5) relèvent de AC34.02 ; juger une suite de tests générés et le
score d'un outil de mutation (A7) relève de AC34.04 (« piloter un outil, et combiner ses résultats
avec d'autres outils qui les vérifient », 5.2.5) ; répondre en 202 avec un statut lisible, et en mode
dégradé quand un service tarde (A1, B), relève de AC34.06. **AC34.01** (framework côté client)
n'est pas évalué par cette épreuve : il l'est par le projet court, variante d'évaluation recentrée sur
le rendu (5.1.1) et le WebSocket (5.2.1), ou dans la SAÉ du semestre.

## Conditions

- **Documents autorisés** : le livre, MDN, la documentation d'Express, de better-sqlite3, de NestJS
  et de Vitest. **IA non autorisée pendant l'épreuve.**
- **Pourquoi** : le S5 du livre est celui du jugement (« Le S5 vous apprend de quoi ça dépend »).
  Cette épreuve porte sur des décisions (découper ou non, attendre ou déléguer, réessayer ou non)
  et sur la propriété la plus difficile à obtenir d'un code généré : qu'il reste juste quand il est
  **exécuté deux fois**. Un assistant écrit une file de tâches ; l'étudiant doit savoir dire ce qui
  se passe quand le worker meurt au milieu, et le prouver. L'oral pèse plus que dans les autres
  ressources, comme le demande la note enseignant du prologue.
- **Postes** : Node.js LTS, projet fourni avec `node_modules` ; aucun Redis nécessaire : la file
  est écrite dans SQLite (même principe que BullMQ, que le chapitre 5.2.3 présente).
- **Rendu** : `src/`, `tests/` (ou `*.test.ts`), `decisions.md`.
- **Oral** : l'enseignant appelle les étudiants un par un pendant la partie B (dix minutes, au
  poste). Avec plus de neuf étudiants par surveillant, prévoyez un second examinateur, ou l'oral
  au début de la séance suivante.

## Partie A : décider et prédire (papier, 40 min, /6)

Chaque réponse est justifiée en une ou deux phrases : une réponse juste sans justification vaut la
moitié des points.

**A1 (0,75 pt).** Combien de temps prennent, environ, la version A puis la version B ? Laquelle
choisir si l'appel « avis » échoue une fois sur dix, et que faut-il ajouter ?

```ts
const appel = (ms: number, v: string) => new Promise<string>((r) => setTimeout(() => r(v), ms));
// A
const a = await appel(120, 'client'); const b = await appel(80, 'stock'); const c = await appel(200, 'avis');
// B
const [x, y, z] = await Promise.all([appel(120, 'client'), appel(80, 'stock'), appel(200, 'avis')]);
```

**A2 (0,5 pt).** Une page a besoin de quatre services, chacun disponible 99,5 % du temps, pannes
indépendantes. Quelle disponibilité pour la page ? Combien d'heures d'indisponibilité par mois de
30 jours, contre combien pour un seul service ?

**A3 (1 pt).** Un worker exécute ce job, plante juste après `envoyerRecu`, et la file le rejoue
une fois. Combien de points a le client, combien de reçus a-t-il reçus ? Réécrivez pour que le
rejeu soit sans effet.

```ts
async function crediterEtNotifier(commande: Commande) {
  db.prepare('UPDATE clients SET points = points + ? WHERE id = ?').run(10, commande.clientId);
  await envoyerRecu(commande);
}
```

**A4 (1 pt).** Pour chaque situation, monolithe modulaire ou services séparés ? Justifiez par
les signaux du chapitre 5.2.2, pas par la mode.

1. Une association, deux développeurs, une boutique et un agenda, 300 commandes par an.
2. Une plateforme de billetterie : quatre équipes, le paiement livré chaque semaine, l'outil de
   génération de billets PDF livré deux fois par an et gourmand en CPU les jours d'ouverture.
3. Un projet étudiant de SAÉ : « on veut faire des microservices pour apprendre ».

**A5 (0,75 pt).** Dans une boutique, classez chaque interaction en appel synchrone ou message
asynchrone, et dites ce qu'implique votre choix pour l'utilisateur : vérifier le stock avant
d'ajouter au panier ; envoyer le reçu ; créditer les points de fidélité ; débiter la carte
bancaire ; prévenir l'entrepôt.

**A6 (1 pt).** Une application de réservation de séances, écrite avec NestJS. La séance 1 a une jauge
de 50 places, dont 48 sont déjà réservées. Le `ValidationPipe` est installé globalement
(`whitelist: true, transform: true`).

```ts
import { Body, ConflictException, Controller, Injectable, Module, NotFoundException, Param, ParseIntPipe, Post } from '@nestjs/common';
import { IsInt, IsPositive, IsString } from 'class-validator';

export class CreerReservationDto {
  @IsString() nom!: string;
  @IsInt() @IsPositive() places!: number;
}

export class LigneImportDto extends CreerReservationDto {
  @IsInt() @IsPositive() seanceId!: number;
}

// Accès aux données (en mémoire pour l'exemple)
@Injectable()
export class ReservationsDepot {
  private seances = new Map([[1, { id: 1, jauge: 50 }]]);
  private reservations: { seanceId: number; nom: string; places: number }[] = [
    { seanceId: 1, nom: 'Groupe scolaire', places: 48 },
  ];
  seance(id: number) { return this.seances.get(id); }
  placesPrises(seanceId: number) {
    return this.reservations.filter((r) => r.seanceId === seanceId).reduce((s, r) => s + r.places, 0);
  }
  creer(seanceId: number, r: { nom: string; places: number }) {
    this.reservations.push({ seanceId, nom: r.nom, places: r.places });
    return { seanceId, nom: r.nom, places: r.places };
  }
}

@Controller('seances/:id/reservations')
export class ReservationsController {
  constructor(private readonly depot: ReservationsDepot) {}

  @Post()
  creer(@Param('id', ParseIntPipe) seanceId: number, @Body() dto: CreerReservationDto) {
    const seance = this.depot.seance(seanceId);
    if (!seance) throw new NotFoundException('Séance inconnue');
    if (this.depot.placesPrises(seanceId) + dto.places > seance.jauge) {
      throw new ConflictException('Jauge atteinte');
    }
    return this.depot.creer(seanceId, dto);
  }
}

// Ajouté plus tard : l'import du fichier envoyé par les établissements scolaires
@Controller('imports')
export class ImportsController {
  constructor(private readonly depot: ReservationsDepot) {}

  @Post('reservations')
  importer(@Body() lignes: LigneImportDto[]) {
    return lignes.map((l) => this.depot.creer(l.seanceId, l));
  }
}

@Module({
  controllers: [ReservationsController, ImportsController],
  providers: [ReservationsDepot],
})
export class ReservationsModule {}
```

1. Répondez aux quatre questions du chapitre 5.2.4 pour ce module : par où entre une requête, où vit
   le modèle, qu'est-ce qui produit la vue, quels patrons NestJS impose ici.
2. Que répondent `POST /seances/1/reservations` avec `{ "nom": "Famille Diallo", "places": 3 }`,
   puis `POST /imports/reservations` avec deux lignes de 3 places pour la séance 1 ? Combien de
   places sont alors réservées ? Et une ligne d'import avec `"places": -5` ?
3. Un camarade affirme : « `@Controller` est le patron Decorator ». Vrai ou faux ?
4. Proposez la correction, en une phrase par élément modifié.

**A7 (1 pt).** Un agent a généré ces tests pour une règle des conditions générales de vente :
« livraison offerte à partir de 50 € d'achat, et toujours offerte aux adhérents ; sinon 4,90 € ».

```ts
// Règle (conditions générales de vente, article 4) : livraison offerte à partir de 50 € d'achat,
// et toujours offerte aux adhérents ; sinon 4,90 €. Montants en centimes.
export function fraisLivraison(totalCentimes: number, adherent: boolean): number {
  if (adherent || totalCentimes > 5000) return 0;
  return 490;
}
```

```ts
import { describe, it, expect } from 'vitest';
import { fraisLivraison } from './livraison.ts';

describe('fraisLivraison (tests générés)', () => {
  it('A : offerte au-dessus du seuil', () => {
    expect(fraisLivraison(6000, false)).toBe(0);
  });
  it('B : payante au seuil', () => {
    expect(fraisLivraison(5000, false)).toBe(490);
  });
  it('C : un adhérent ne paie pas plus que le tarif', () => {
    expect(fraisLivraison(1000, true)).toBeLessThanOrEqual(490);
  });
  it('D : payante sous le seuil', () => {
    const attendu = 1000 > 5000 ? 0 : 490;
    expect(fraisLivraison(1000, false)).toBe(attendu);
  });
});
```

Les quatre tests passent, et StrykerJS annonce un **score de mutation de 100 %** (7 mutants, 7 tués).

1. Le code respecte-t-il la règle ? Quel test le cache, et comment l'agent l'a-t-il obtenu ?
2. Classez C et D selon les formes de tests qui ne prouvent rien (5.2.5).
3. Que dit, et que ne dit pas, ce score de 100 % ?
4. Écrivez les trois cas (entrée et valeur attendue) qui manquent à la spécification.

### Réponses attendues (A)

A1 et A2 ont été calculés et exécutés (Node 22). A6 a été exécuté avec NestJS 12.7 (code ci-dessus
et corrigé) ; A7 avec Vitest 5.1 et StrykerJS 10.2 (`@stryker-mutator/vitest-runner`, `mutate`
limité à `src/livraison.ts`).

| | Réponse | Chapitre |
|---|---|---|
| A1 | A : environ **400 ms** (120 + 80 + 200) ; B : environ **200 ms** (le plus long). B, parce que les appels sont indépendants ; mais `Promise.all` rejette dès qu'un appel échoue : `Promise.allSettled` (afficher la page sans les avis), et un délai maximal par appel (`AbortSignal.timeout`) | 5.2.2 « Ce que coûte le réseau » |
| A2 | 0,995⁴ ≈ **98,0 %**. Environ **14,3 h** par mois, contre **3,6 h** pour un seul service | 5.2.2, idem |
| A3 | **20 points** et **deux** reçus : au rejeu, l'incrément et l'envoi recommencent. « 10 points » ou « un reçu » : 0. Correction : une tâche par effet, un état plutôt qu'un incrément (table des points crédités par commande, avec contrainte d'unicité, en transaction), une clé d'idempotence `recu-<commande>` transmise au prestataire | 5.2.3 « Échouer, réessayer, et ne pas le faire deux fois » |
| A4 | 1. Monolithe (modulaire) : une équipe, faible charge. 2. Extraire la génération des billets (besoins de ressources et rythme de livraison différents), voire le paiement (équipe dédiée) ; le reste en monolithe modulaire, figuier étrangleur pour migrer. 3. Monolithe modulaire avec des frontières nettes ; « apprendre » justifie une expérience isolée, pas l'architecture d'un produit. Toute réponse argumentée par les signaux du chapitre est acceptée | 5.2.2 « Monolithe ou microservices », « Quand découper, et comment » |
| A5 | Stock : synchrone (il faut la réponse), avec délai maximal et mode dégradé. Reçu, points, entrepôt : messages (peuvent attendre ; cohérence à terme : l'utilisateur voit « commande enregistrée », le reçu arrive ensuite). Débit : synchrone vis-à-vis du prestataire de paiement (l'utilisateur attend le verdict), avec une clé d'idempotence contre le double débit. Accepter un débit asynchrone s'il est assumé (commande « en attente de paiement ») | 5.2.2 « Communiquer : synchrone ou par messages » |

| A6 | 1. Entrée et routage : les décorateurs `@Controller('seances/:id/reservations')`, `@Post()`. Modèle : **nulle part en propre** : la règle de jauge est dans le contrôleur, le dépôt ne porte que les données. Vue : l'objet JSON renvoyé. Patrons imposés : Module (`@Module`), injection de dépendances (le dépôt passé aux constructeurs), chaîne de responsabilité (pipes : `ParseIntPipe`, `ValidationPipe`). 2. **409** « Jauge atteinte » (48 + 3 > 50) ; l'import répond **201** et enregistre les deux lignes : **54** places pour 50 ; la ligne à −5 est aussi acceptée (201) : le `ValidationPipe` ne valide pas les éléments d'un tableau. 3. **Faux** : un décorateur TypeScript attache des métadonnées ; le rôle du patron Decorator est tenu par les *interceptors*. 4. Un `ReservationsService` porte la règle (le modèle), appelé par les deux contrôleurs ; `ParseArrayPipe({ items: LigneImportDto })` pour l'import ; idéalement, compter et créer dans une transaction (deux réservations simultanées) et décider si un import refusé en partie s'annule en entier | Mesuré : départ 409, 201, total 54, puis 201 pour −5 ; corrigé : 409 sur l'import, 400 « places must be a positive number ». La deuxième entrée qui recopie ou oublie la règle est le signal du chapitre (« Deux entrées sur la même règle ») | 5.2.4 « Quatre questions pour lire un framework », « Ce que le framework ne vérifie pas pour vous », « Choisir un découpage en modules » |
| A7 | 1. **Non** : `> 5000` exclut 50 € pile (la règle dit « à partir de »). **B** le cache : sa valeur attendue (490 à 5 000) a été **lue dans le code**, elle fige le défaut. 2. C : **assertion faible** (un adhérent facturé 4,90 € la passe encore) ; D : **oracle recopié** (il refait le calcul du code, seuil compris). 3. Chaque mutant généré fait échouer au moins un test : les tests réagissent aux changements **du code**. Il ne dit pas que les valeurs attendues sont justes : le mutant `>=`, qui est la correction, est tué… par B. Et un oubli de la règle adhérent n'est pas parmi les mutants de l'outil. 4. 4 999 non adhérent → **490** ; 5 000 non adhérent → **0** ; 1 000 adhérent → **0**. Avec ces cas, le premier échoue sur le code ; une fois le code corrigé (`>=`), B échoue : on le **supprime**, il protégeait le défaut | Exécuté : 4/4 au vert ; Stryker 7/7 tués ; avec les trois cas, « 50 € : offerte » échoue ; après correction, seul B échoue | 5.2.5 « Spécifier avant de générer », « Un test qui n'a jamais échoué ne prouve rien », « Le test de mutation sur un vrai projet » |

Barème : A1 0,5 durées + 0,25 choix et ajout ; A2 0,25 + 0,25 ; A3 0,5 prédiction, 0,5
correction ; A4 1/3 par cas ; A5 0,15 par interaction ; A6 0,25 par sous-question ; A7 0,25 par
sous-question.

## Partie B : rendre la commande asynchrone (machine, 1 h 40, /9)

### Matériel distribué : le projet `boutique-commandes/`

`package.json`
```json
{
  "name": "boutique-commandes",
  "private": true,
  "type": "module",
  "scripts": { "check": "tsc", "test": "vitest" },
  "dependencies": { "better-sqlite3": "^13.0.0", "express": "^5.0.0" },
  "devDependencies": { "@types/better-sqlite3": "^7.6.0", "@types/express": "^5.0.0", "@types/node": "^22.0.0", "tsx": "^4.0.0", "typescript": "^5.7.0", "vitest": "^5.0.0" }
}
```

`tsconfig.json` : celui de R2.12 (`ES2023`, `strict`), avec `"include": ["src"]`.

`src/db.ts`
```ts
import Database from 'better-sqlite3';

export function ouvrirBase(fichier = ':memory:') {
  const db = new Database(fichier);
  db.pragma('foreign_keys = ON');
  db.exec(`
    CREATE TABLE IF NOT EXISTS clients (id INTEGER PRIMARY KEY, email TEXT NOT NULL, points INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE IF NOT EXISTS commandes (id INTEGER PRIMARY KEY, client_id INTEGER NOT NULL REFERENCES clients(id),
      montant INTEGER NOT NULL, statut TEXT NOT NULL DEFAULT 'enregistree');
    CREATE TABLE IF NOT EXISTS jobs (id INTEGER PRIMARY KEY, type TEXT NOT NULL, donnees TEXT NOT NULL,
      cle TEXT UNIQUE, etat TEXT NOT NULL DEFAULT 'attente', tentatives INTEGER NOT NULL DEFAULT 0,
      disponible_a INTEGER NOT NULL, verrou_jusqua INTEGER, erreur TEXT);
    INSERT OR IGNORE INTO clients (id, email) VALUES (1, 'lea@exemple.test'), (2, 'omar@exemple.test');
  `);
  return db;
}
export type Base = ReturnType<typeof ouvrirBase>;
```

`src/file.ts` (la file de tâches durable, fournie et juste)
```ts
import type { Base } from './db.ts';

export interface Job { id: number; type: string; donnees: unknown; tentatives: number }
export const VERROU_MS = 30_000;
export const TENTATIVES_MAX = 5;

// File de tâches durable dans SQLite (fournie). Garantie : AU MOINS une exécution.
// Un job pris et jamais terminé (worker arrêté) redevient disponible quand son verrou expire.
export class File {
  constructor(private readonly db: Base) {}

  // Ajoute un job ; avec une clé, un second ajout de la même intention est ignoré.
  ajouter(type: string, donnees: unknown, cle: string | null = null, maintenant = Date.now()): number | null {
    const r = this.db
      .prepare('INSERT OR IGNORE INTO jobs (type, donnees, cle, disponible_a) VALUES (?, ?, ?, ?)')
      .run(type, JSON.stringify(donnees), cle, maintenant);
    return r.changes === 1 ? Number(r.lastInsertRowid) : null;
  }

  prendre(maintenant = Date.now()): Job | undefined {
    return this.db.transaction(() => {
      const ligne = this.db
        .prepare(
          `SELECT id, type, donnees, tentatives FROM jobs
           WHERE (etat = 'attente' AND disponible_a <= ?) OR (etat = 'en_cours' AND verrou_jusqua <= ?)
           ORDER BY id LIMIT 1`,
        )
        .get(maintenant, maintenant) as { id: number; type: string; donnees: string; tentatives: number } | undefined;
      if (!ligne) return undefined;
      this.db
        .prepare("UPDATE jobs SET etat = 'en_cours', tentatives = tentatives + 1, verrou_jusqua = ? WHERE id = ?")
        .run(maintenant + VERROU_MS, ligne.id);
      return { id: ligne.id, type: ligne.type, donnees: JSON.parse(ligne.donnees), tentatives: ligne.tentatives + 1 };
    })();
  }

  terminer(id: number): void {
    this.db.prepare("UPDATE jobs SET etat = 'termine', verrou_jusqua = NULL WHERE id = ?").run(id);
  }

  // Échec : nouvel essai après 1 s, 2 s, 4 s, 8 s… ; abandon après TENTATIVES_MAX.
  echouer(id: number, erreur: string, maintenant = Date.now()): void {
    const { tentatives } = this.db.prepare('SELECT tentatives FROM jobs WHERE id = ?').get(id) as { tentatives: number };
    if (tentatives >= TENTATIVES_MAX) {
      this.db.prepare("UPDATE jobs SET etat = 'echec', erreur = ?, verrou_jusqua = NULL WHERE id = ?").run(erreur, id);
    } else {
      this.db
        .prepare("UPDATE jobs SET etat = 'attente', erreur = ?, verrou_jusqua = NULL, disponible_a = ? WHERE id = ?")
        .run(erreur, maintenant + 1000 * 2 ** (tentatives - 1), id);
    }
  }

  etat(cle: string): { etat: string; tentatives: number; erreur: string | null } | undefined {
    return this.db.prepare('SELECT etat, tentatives, erreur FROM jobs WHERE cle = ?').get(cle) as
      | { etat: string; tentatives: number; erreur: string | null }
      | undefined;
  }
}
```

`src/courriel.ts` (le prestataire simulé)
```ts
// Prestataire de courriel simulé (fourni). Lent (≈ 2 s en vrai), parfois en panne.
// Comme certains prestataires réels, il accepte une clé d'idempotence : un second envoi
// avec la même clé est ignoré.
export interface Courriel { a: string; sujet: string; cle?: string }

export class PrestataireCourriel {
  envoyes: Courriel[] = [];
  private cles = new Set<string>();
  pannesRestantes = 0;
  constructor(private readonly delaiMs = 2000) {}

  async envoyer(c: Courriel): Promise<void> {
    await new Promise((r) => setTimeout(r, this.delaiMs));
    if (this.pannesRestantes > 0) {
      this.pannesRestantes--;
      throw new Error('prestataire indisponible (503)');
    }
    if (c.cle && this.cles.has(c.cle)) return; // doublon ignoré
    if (c.cle) this.cles.add(c.cle);
    this.envoyes.push(c);
  }
}
```

`src/app.ts` (départ)
```ts
import express from 'express';
import type { Base } from './db.ts';
import type { PrestataireCourriel } from './courriel.ts';

// Version de départ : tout se fait pendant la requête.
export function creerApp(db: Base, courriel: PrestataireCourriel, urlStock: string) {
  const app = express();
  app.use(express.json());

  app.post('/api/commandes', async (req, res) => {
    const { clientId, montant } = req.body ?? {};
    if (!Number.isInteger(clientId) || !Number.isInteger(montant) || montant <= 0) {
      res.status(400).json({ erreur: 'clientId et montant entiers attendus' });
      return;
    }
    const client = db.prepare('SELECT email FROM clients WHERE id = ?').get(clientId) as { email: string } | undefined;
    if (!client) { res.status(404).json({ erreur: 'Client introuvable' }); return; }
    const id = Number(db.prepare('INSERT INTO commandes (client_id, montant) VALUES (?, ?)').run(clientId, montant).lastInsertRowid);
    await courriel.envoyer({ a: client.email, sujet: `Reçu de la commande ${id}` });
    db.prepare('UPDATE clients SET points = points + ? WHERE id = ?').run(Math.floor(montant / 10), clientId);
    res.status(201).json({ id });
  });

  app.get('/api/produits/:id/stock', async (req, res) => {
    const reponse = await fetch(`${urlStock}/produits/${Number(req.params.id)}`);
    res.json(await reponse.json());
  });

  return app;
}
```

### Énoncé

> La route `POST /api/commandes` met deux secondes à répondre (le prestataire de courriel est lent),
> et quand il est en panne, le client reçoit une erreur 500 alors que sa commande est enregistrée.
> `GET /api/produits/:id/stock` attend sans limite un service de stock parfois lent.
>
> 1. **Mesurer d'abord.** Dans `decisions.md`, notez le temps de réponse de `POST /api/commandes`,
>    ce qui se passe en base quand le prestataire est en panne (`pannesRestantes = 1`), et ce que
>    fera un client qui réessaie.
> 2. **Refondre** : la route enregistre la commande **et** ses tâches (reçu, points) en une seule
>    transaction, répond **202** avec l'adresse d'une route de statut ; un worker (`unTour`) prend
>    une tâche, la traite, la termine ou la marque en échec. Écrivez la route
>    `GET /api/commandes/:id/statut` (états de chaque tâche, et l'erreur s'il y en a).
> 3. **Idempotence** : chaque tâche peut être rejouée sans effet supplémentaire (le reçu ne part
>    qu'une fois, les points ne sont crédités qu'une fois). Vous pouvez modifier le schéma.
> 4. **Délai maximal** : l'appel au stock abandonne au bout de 500 ms et la route répond en mode
>    dégradé.
> 5. **Preuves** : des tests Vitest qui montrent : la réponse 202 en moins de 300 ms ; un reçu et des
>    points crédités une seule fois après passage du worker ; **un worker qui meurt entre l'effet et
>    `terminer()`** (rejouez après expiration du verrou) sans doublon ; un prestataire en panne deux
>    fois puis rétabli, puis en panne durable (état `echec` visible dans le statut) ; le stock lent
>    en mode dégradé en moins de 800 ms.
> 6. Dans `decisions.md` : ce que votre solution garantit, ce qu'elle ne garantit pas (deux lignes
>    chacune).

### Corrigé (B)

Mesures sur le projet de départ (prestataire à 2 s) : `POST` **201 en 2 032 ms** ; prestataire en
panne : **500 en 2 007 ms**, mais la commande est **en base** (2 commandes), sans reçu ni points ;
un client qui réessaie crée une **seconde commande**. Le stock lent : 200 en **2 007 ms**.

Le code ci-dessous passe `tsc` et les **6 tests** Vitest du corrigé.

```ts
// src/app.ts
import express from 'express';
import type { Base } from './db.ts';
import type { File } from './file.ts';

export function creerApp(db: Base, file: File, urlStock: string) {
  db.exec(`CREATE TABLE IF NOT EXISTS points_credites (
    commande_id INTEGER PRIMARY KEY REFERENCES commandes(id),
    client_id INTEGER NOT NULL REFERENCES clients(id),
    points INTEGER NOT NULL)`);
  const app = express();
  app.use(express.json());

  app.post('/api/commandes', (req, res) => {
    const { clientId, montant } = req.body ?? {};
    if (!Number.isInteger(clientId) || !Number.isInteger(montant) || montant <= 0) {
      res.status(400).json({ erreur: 'clientId et montant entiers attendus' });
      return;
    }
    if (!db.prepare('SELECT 1 FROM clients WHERE id = ?').get(clientId)) {
      res.status(404).json({ erreur: 'Client introuvable' });
      return;
    }
    // La commande et ses tâches sont enregistrées ensemble, ou pas du tout.
    const id = db.transaction(() => {
      const id = Number(db.prepare('INSERT INTO commandes (client_id, montant) VALUES (?, ?)').run(clientId, montant).lastInsertRowid);
      file.ajouter('recu', { commandeId: id }, `recu-${id}`);
      file.ajouter('points', { commandeId: id }, `points-${id}`);
      return id;
    })();
    res.status(202).location(`/api/commandes/${id}/statut`).json({ id, statut: `/api/commandes/${id}/statut` });
  });

  app.get('/api/commandes/:id/statut', (req, res) => {
    const id = Number(req.params.id);
    const recu = file.etat(`recu-${id}`);
    const points = file.etat(`points-${id}`);
    if (!recu || !points) { res.status(404).json({ erreur: 'Commande introuvable' }); return; }
    res.json({ recu: recu.etat, points: points.etat, erreur: recu.erreur ?? points.erreur });
  });

  app.get('/api/produits/:id/stock', async (req, res) => {
    try {
      const reponse = await fetch(`${urlStock}/produits/${Number(req.params.id)}`, { signal: AbortSignal.timeout(500) });
      if (!reponse.ok) throw new Error(`stock : ${reponse.status}`);
      res.json(await reponse.json());
    } catch {
      res.json({ quantite: null, message: 'stock indisponible' }); // mode dégradé, réponse en 500 ms au plus
    }
  });

  return app;
}
```

```ts
// src/taches.ts
import type { Base } from './db.ts';
import type { PrestataireCourriel } from './courriel.ts';
import type { File, Job } from './file.ts';

export interface Dependances { db: Base; courriel: PrestataireCourriel }

// Chaque tâche est idempotente : la rejouer ne change rien de plus.
export async function traiter(job: Job, { db, courriel }: Dependances): Promise<void> {
  const { commandeId } = job.donnees as { commandeId: number };
  const commande = db
    .prepare('SELECT c.id, c.montant, c.client_id, cl.email FROM commandes c JOIN clients cl ON cl.id = c.client_id WHERE c.id = ?')
    .get(commandeId) as { id: number; montant: number; client_id: number; email: string } | undefined;
  if (!commande) throw new Error(`commande ${commandeId} introuvable`);

  if (job.type === 'recu') {
    // Clé liée à l'intention (ce reçu-là), pas à la tentative : le prestataire ignore le doublon.
    await courriel.envoyer({ a: commande.email, sujet: `Reçu de la commande ${commande.id}`, cle: `recu-${commande.id}` });
    return;
  }
  if (job.type === 'points') {
    // Un état (« les points de la commande 12 sont crédités ») plutôt qu'un incrément rejoué.
    db.transaction(() => {
      const nouveau = db
        .prepare('INSERT OR IGNORE INTO points_credites (commande_id, client_id, points) VALUES (?, ?, ?)')
        .run(commande.id, commande.client_id, Math.floor(commande.montant / 10));
      if (nouveau.changes === 1) {
        db.prepare('UPDATE clients SET points = points + ? WHERE id = ?').run(Math.floor(commande.montant / 10), commande.client_id);
      }
    })();
    return;
  }
  throw new Error(`type de tâche inconnu : ${job.type}`);
}

// Un tour de worker : prendre un job, le traiter, le terminer ou le marquer en échec.
export async function unTour(file: File, deps: Dependances, maintenant = Date.now()): Promise<boolean> {
  const job = file.prendre(maintenant);
  if (!job) return false;
  try {
    await traiter(job, deps);
    file.terminer(job.id);
  } catch (e) {
    file.echouer(job.id, e instanceof Error ? e.message : String(e), maintenant);
  }
  return true;
}
```

```ts
// src/commandes.test.ts
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { ouvrirBase } from './db.ts';
import { File, VERROU_MS } from './file.ts';
import { PrestataireCourriel } from './courriel.ts';
import { creerApp } from './app.ts';
import { traiter, unTour } from './taches.ts';

// Un service de stock lent (2 s), pour éprouver le délai maximal.
let stockLent: Server;
let urlStock = '';
beforeAll(async () => {
  stockLent = createServer((req, res) => setTimeout(() => res.end(JSON.stringify({ quantite: 7 })), 2000));
  await new Promise<void>((r) => stockLent.listen(0, r));
  urlStock = `http://127.0.0.1:${(stockLent.address() as AddressInfo).port}`;
});
afterAll(() => { stockLent.closeAllConnections(); stockLent.close(); });

function monter() {
  const db = ouvrirBase();
  const file = new File(db);
  const courriel = new PrestataireCourriel(20); // 20 ms au lieu de 2 s pour les tests
  const app = creerApp(db, file, urlStock);
  const serveur = app.listen(0);
  const base = `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`;
  const commander = (corps: unknown) =>
    fetch(`${base}/api/commandes`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corps) });
  return { db, file, courriel, base, commander, fermer: () => serveur.close() };
}
const points = (db: ReturnType<typeof ouvrirBase>, id: number) =>
  (db.prepare('SELECT points FROM clients WHERE id = ?').get(id) as { points: number }).points;

describe('commande asynchrone', () => {
  it('répond 202 tout de suite, avec une adresse de statut', async () => {
    const t = monter();
    const debut = performance.now();
    const r = await t.commander({ clientId: 1, montant: 125 });
    expect(r.status).toBe(202);
    expect(performance.now() - debut).toBeLessThan(300);
    expect(r.headers.get('location')).toBe('/api/commandes/1/statut');
    expect(await (await fetch(t.base + '/api/commandes/1/statut')).json()).toMatchObject({ recu: 'attente', points: 'attente' });
    t.fermer();
  });

  it('le worker envoie un reçu et crédite les points, une fois', async () => {
    const t = monter();
    await t.commander({ clientId: 1, montant: 125 });
    while (await unTour(t.file, t)) { /* vider la file */ }
    expect(t.courriel.envoyes).toHaveLength(1);
    expect(points(t.db, 1)).toBe(12);
    expect(await (await fetch(t.base + '/api/commandes/1/statut')).json()).toMatchObject({ recu: 'termine', points: 'termine' });
    t.fermer();
  });

  it('un worker arrêté en plein travail : le job est rejoué, sans doublon', async () => {
    const t = monter();
    await t.commander({ clientId: 2, montant: 80 });
    const maintenant = Date.now();
    for (const type of ['recu', 'points']) {
      const job = t.file.prendre(maintenant)!;
      expect(job.type).toBe(type);
      await traiter(job, t);           // l'effet a lieu…
      /* …puis le worker « meurt » avant terminer() */
    }
    const plusTard = maintenant + VERROU_MS + 1;
    while (await unTour(t.file, t, plusTard)) { /* reprise */ }
    expect(t.courriel.envoyes).toHaveLength(1);
    expect(points(t.db, 2)).toBe(8);
    t.fermer();
  });

  it('prestataire en panne : nouvel essai avec délai croissant, puis abandon visible', async () => {
    const t = monter();
    await t.commander({ clientId: 1, montant: 50 });
    t.courriel.pannesRestantes = 2;
    let horloge = Date.now();
    for (let i = 0; i < 10; i++) { await unTour(t.file, t, horloge); horloge += 60_000; }
    expect(t.file.etat('recu-1')).toMatchObject({ etat: 'termine', tentatives: 3 });

    await t.commander({ clientId: 1, montant: 50 });
    t.courriel.pannesRestantes = 100;
    for (let i = 0; i < 10; i++) { await unTour(t.file, t, horloge); horloge += 60_000; }
    expect(t.file.etat('recu-2')).toMatchObject({ etat: 'echec', tentatives: 5 });
    expect(await (await fetch(t.base + '/api/commandes/2/statut')).json())
      .toMatchObject({ recu: 'echec', points: 'termine', erreur: 'prestataire indisponible (503)' });
    t.fermer();
  });

  it('stock lent : réponse dégradée en moins de 800 ms', async () => {
    const t = monter();
    const debut = performance.now();
    const r = await (await fetch(t.base + '/api/produits/3/stock')).json();
    expect(r).toEqual({ quantite: null, message: 'stock indisponible' });
    expect(performance.now() - debut).toBeLessThan(800);
    t.fermer();
  });

  it('un même job ajouté deux fois (même clé) n’existe qu’une fois', () => {
    const t = monter();
    const file = new File(t.db);
    expect(file.ajouter('recu', { commandeId: 9 }, 'recu-9')).not.toBeNull();
    expect(file.ajouter('recu', { commandeId: 9 }, 'recu-9')).toBeNull();
    t.fermer();
  });
});
```

Points de correction :

- La transaction de la route est essentielle : sans elle, une commande peut exister sans ses
  tâches (arrêt entre les deux `INSERT`), et le reçu ne partira jamais.
- Le test « worker qui meurt » est **le** test de l'épreuve : sans idempotence, il donne deux
  reçus et 16 points au lieu de 8. Un étudiant qui ne l'écrit pas n'a pas prouvé le point 3.
- Accepter d'autres formes d'idempotence : une colonne `points_credites` sur `commandes` mise à
  jour par `UPDATE … WHERE points_credites = 0` dont on teste `changes`, ou un `INSERT … ON
  CONFLICT DO NOTHING`. Refuser « vérifier d'abord, puis écrire » en deux requêtes **hors
  transaction** (deux workers peuvent passer entre les deux).
- Garanties attendues dans `decisions.md` : au moins une exécution de chaque tâche, effets
  idempotents, abandon visible après 5 essais. Non garanti : délai d'envoi du reçu (cohérence à
  terme), ordre entre les tâches, envoi si le prestataire ne respecte pas la clé d'idempotence,
  traitement si aucun worker ne tourne (à surveiller : nombre de jobs en attente, 5.3.6).

### Barème B (/9)

| Critère | Points | Attendu |
|---|---|---|
| Mesures initiales | 1 | Temps, état incohérent en base, conséquence d'un nouvel essai |
| Route 202 et statut | 1,5 | Transaction commande + tâches, `Location`, statut lisible |
| Worker | 1 | Prendre, traiter, terminer ou échouer ; erreurs capturées |
| Idempotence | 2 | Clé du reçu liée à la commande ; points par état ou contrainte d'unicité, en transaction |
| Délai maximal | 1 | `AbortSignal.timeout`, mode dégradé explicite |
| Tests | 2 | Les cinq preuves, dont le rejeu après « mort » du worker |
| Garanties et limites | 0,5 | Justes et honnêtes |

## Partie C : oral au poste (10 min pendant la partie B, /5)

Deux questions au choix de l'examinateur (1,5 pt chacune) et une contrainte qui change (2 pts).

- « Votre file garantit "au moins une fois". Montrez-moi la ligne qui fait qu'un job pris par un
  worker mort est repris. Que se passe-t-il si un traitement dure plus que `VERROU_MS` ? » (Deux
  workers peuvent traiter le même job : l'idempotence couvre ce cas aussi.)
- « Pourquoi 202 et pas 201 ? Que doit afficher l'interface ? » (Trois états : en cours, terminé,
  échoué avec un message utile ; 5.2.3 « Rendre le résultat à l'utilisateur ».)
- « Le prestataire ne propose pas de clé d'idempotence. Que faites-vous ? » (Enregistrer « reçu
  envoyé pour la commande N » en base ; accepter qu'un plantage **pendant** l'appel puisse encore
  doubler l'envoi : exactement une fois n'existe pas.)
- « Quand découperiez-vous l'envoi des courriels en un service séparé ? »
- « Montrez-moi un de vos tests qui peut échouer. Si un agent l'avait écrit, comment sauriez-vous
  que sa valeur attendue est juste ? » (Valeur venue de la règle, pas du code ; le voir échouer ;
  5.2.5.)
- « Écrivez en trois lignes l'ADR de votre choix "file dans SQLite plutôt que Redis" : alternative
  écartée, et le signal qui vous ferait changer d'avis. » (5.2.4 « L'ADR, livrable du niveau 3 ».)

**Contraintes qui changent (une au choix, 2 pts)** :

- « Le festival ouvre la billetterie : 5 000 commandes en dix minutes. » (Plusieurs workers ;
  `prendre` en transaction ; limites du prestataire, débit maximal ; SQLite contre Redis ou une
  vraie file.)
- « Le service de stock passe dans une autre équipe et change son API sans prévenir. » (Contrat,
  versionnement, test de contrat, mode dégradé déjà là.)
- « On veut prévenir le client en direct quand son reçu est parti. » (Polling du statut, SSE ou
  WebSocket ; 5.2.1.)

## Règles de plafonnement

1. **Aucun test du rejeu** (worker mort entre l'effet et `terminer`) : critère « Idempotence »
   plafonné à 1/2, même si le code est juste.
2. **Route encore synchrone** (le reçu attendu pendant la requête) : B plafonnée à 4/9.
3. **`npm run check` en erreur** : fichiers concernés à 0 dans leurs critères.
4. **Contrainte qui change traitée par une technologie citée sans raisonnement** (« on met
   Kubernetes ») : 0,5/2 au plus.
5. **Code non expliqué** à l'oral : note finale plafonnée à 10/20.

## Variantes

- **Domaine** : inscriptions à des ateliers (tâches : convocation par courriel, génération d'un
  badge PDF), import d'un fichier CSV d'adhérents (une tâche par ligne, rapport final), traitement
  d'images envoyées (miniatures).
- **Effet non idempotent à corriger** : un appel à un prestataire de SMS facturé à l'envoi, un
  `stock = stock - 1`, une écriture dans un fichier.
- **A6** : le même défaut dans Next.js (une règle dans une Server Function, une seconde entrée par un
  *route handler*), à condition de ne pas reprendre le code des quiz du chapitre ; ou un découpage
  par couche à transformer en découpage par domaine.
- **A7** : une autre règle à seuil (tarif réduit jusqu'à 25 ans inclus, frais de retard à partir du
  8ᵉ jour) ; rejouez le score de StrykerJS avant de l'annoncer dans l'énoncé.
- **A1 et A2** : autres durées et autres disponibilités (99,9 % et trois services : 0,999³ ≈ 99,7 %,
  l'exemple du chapitre ; ne le réutilisez pas tel quel).
- **Temps réel** : demander à la place du point 4 de pousser l'état des tâches par SSE, avec
  reprise par `Last-Event-ID`.

### Variante « IA autorisée + oral » (option locale)

Au niveau 5 du livre, tous les outils sont permis et l'étudiant répond du résultat : cette variante
évalue AC34.04 en situation. La partie B se fait avec les outils IA de l'établissement ; le rendu
ajoute à `decisions.md` un `IA.md` de dix lignes au plus (outils combinés, demande, ce qui a été
gardé, refusé, vérifié). Partie A inchangée (/6) ; **B ramenée à /6** (chaque critère multiplié
par 2/3) ; **oral porté à /8 et à 20 minutes**, sans assistant :

| Oral | Points | Attendu |
|---|---|---|
| Expliquer un bloc désigné | 3 | Le worker ou l'idempotence : la ligne qui fait reprendre un job abandonné, ce qui se passe au rejeu, le test qui le prouve et comment on sait que sa valeur attendue est juste |
| Contrainte qui change | 3 | Une des contraintes de la partie C, raisonnée puis amorcée dans le code, sans assistant |
| Outils combinés et refus | 2 | Quel outil a produit quoi, quel autre l'a vérifié (tests, mutation, revue) ; un refus argumenté |

Le plafond 1 (aucun test du rejeu) reste valable : c'est exactement ce qu'un code généré omet.
Prévoir un second examinateur ou une séance d'oral à part. *Diffs* d'agent à relire pour varier la
question : [banque de diffs](banque-diffs/).
