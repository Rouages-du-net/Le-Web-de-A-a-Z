# Diff 08 (S5) : l'audit des dépendances dans la CI, un diff sans écart grave

Contenu réservé aux enseignants, non publié (voir le [README de la banque](README.md)).

| | |
|---|---|
| **Semestre** | S5, après 5.3.4 CI/CD et 5.3.8 L'IA dans la chaîne de livraison |
| **AC** | AC34.04 |
| **Durée** | 10 min (oral) ou 15 min (contrôle, en paire avec 06 ou 07) |
| **Écarts** | **aucun écart grave** ; une remarque mineure possible |

L'attendu est une **approbation argumentée**. Un étudiant qui a fait les diffs 06 et 07 cherche
des pièges partout : ce diff mesure s'il sait aussi reconnaître une ligne correcte.

## Contexte donné à l'étudiant

> Ajoutez à la CI un contrôle des dépendances : la PR doit échouer si une dépendance de
> production a une vulnérabilité connue de gravité élevée ou critique. Ne donnez au job que les
> droits nécessaires.

Résumé de l'agent :

> Job `audit` ajouté, en parallèle des tests, avec les permissions minimales. Seules les
> dépendances de production sont auditées, au seuil « high ».

## Le diff

```diff
diff --git a/.github/workflows/ci.yml b/.github/workflows/ci.yml
@@ -1,11 +1,24 @@
 name: CI
 on:
   pull_request:
   push:
     branches: [main]
 
 permissions: {}
 
 jobs:
+  audit:
+    runs-on: ubuntu-24.04
+    timeout-minutes: 5
+    permissions:
+      contents: read
+    steps:
+      - uses: actions/checkout@v7
+        with:
+          persist-credentials: false
+      - uses: actions/setup-node@v7
+        with:
+          node-version-file: .nvmrc
+      - run: npm audit --omit=dev --audit-level=high
+
   tests:
     runs-on: ubuntu-24.04
     timeout-minutes: 10
```

## Corrigé

**Pas d'écart grave.** Ce que l'étudiant doit savoir justifier :

- `pull_request` (et non `pull_request_target`) : le code d'une PR de fork s'exécute sans secret
  et avec un jeton en lecture seule ; ce job n'a besoin d'aucun secret. (5.3.8)
- `permissions: contents: read` sous `permissions: {}` : le minimum pour récupérer le dépôt.
  (5.3.8)
- `persist-credentials: false` : le jeton n'est pas laissé dans `.git/config`. (5.3.8)
- `npm audit --omit=dev --audit-level=high` : code de sortie non nul si une vulnérabilité de
  gravité élevée ou critique touche une dépendance de production, ce qui fait échouer le job. C'est
  la demande. `npm audit` lit le lockfile et n'a pas besoin de `npm ci` : pas d'exécution de
  scripts d'installation. (5.3.4 « Tests et sécurité dans la chaîne » ; 4.1.6)
- `timeout-minutes: 5` : borne de durée.

**Remarques mineures acceptables (non bloquantes) :**

- Pour que l'échec **bloque** la fusion, le job `audit` doit être déclaré comme vérification
  obligatoire dans la règle de branche : c'est un réglage du dépôt, pas du diff. Bonne question à
  poser en commentaire. (5.3.4 « Faire vraiment bloquer le merge »)
- Épingler les actions par empreinte de commit (SHA) plutôt que par étiquette de version est une
  pratique de durcissement plus stricte ; le reste du workflow utilise des étiquettes, la
  cohérence se discute en équipe.

**Fausses alertes prévisibles :** « il manque `npm ci` » (inutile ici) ; « `push` sur `main`
expose des secrets » (aucun secret n'est utilisé) ; « `npm audit` envoie le code à un tiers »
(il envoie la liste des dépendances et de leurs versions au registre npm, pas le code source).

**Décision attendue :** approuver, éventuellement avec la question sur la règle de branche.

## Barème (/10)

- Justification de 4 lignes parmi les 5 ci-dessus : 1,5 point chacune (6 points).
- Remarque sur la vérification obligatoire ou l'épinglage : 1 point.
- Décision « approuver » argumentée : 3 points ; « demander des changements » pour une remarque
  mineure argumentée : 1,5 point ; refus sans argument : 0.
- Signalements sans argument : −0,25 chacun, −1 au plus.

## Variantes

- En faire un diff « presque propre » : `--audit-level=critical` alors que la demande dit « élevée
  ou critique » (écart de conformité à la demande, décision « demander des changements »).
- Remplacer `pull_request` par `pull_request_target` : sans `ref`, le checkout récupère alors la
  branche cible, et l'audit porte sur ses dépendances, pas sur celles de la PR. Le contrôle ne
  contrôle plus rien (écart fonctionnel, à faire raisonner à l'oral).
