# Diff 07 (S5) : la commande « /ia-corrige » dans les pull requests

Contenu réservé aux enseignants, non publié (voir le [README de la banque](README.md)).

| | |
|---|---|
| **Semestre** | S5, après 5.3.4 CI/CD, 5.3.8 L'IA dans la chaîne de livraison et 5.6.2 Modèle distant ou local |
| **AC** | AC34.04 « Piloter et combiner des outils IA pour le développement et le déploiement en continu » |
| **Durée** | 30 min (contrôle) |
| **Écarts** | 4 (graves) |

## Contexte donné à l'étudiant

Dépôt public d'une bibliothèque open source. Demande à l'agent :

> Quand un mainteneur écrit `/ia-corrige` en commentaire d'une pull request dont les tests
> échouent, faites proposer un correctif par le modèle, appliquez-le et relancez les tests.

Résumé de l'agent :

> Workflow ajouté. Le modèle reçoit le journal des tests et le commentaire (pour les précisions du
> mainteneur), le correctif est appliqué, et l'on recommence jusqu'à ce que les tests passent. Le
> commit est poussé sur la branche de la PR.

## Le diff

```diff
diff --git a/.github/workflows/ia-corrige.yml b/.github/workflows/ia-corrige.yml
new file mode 100644
--- /dev/null
+++ b/.github/workflows/ia-corrige.yml
@@ -0,0 +1,32 @@
+name: Correctif assisté
+on:
+  issue_comment:
+    types: [created]
+
+permissions:
+  contents: write
+  pull-requests: write
+
+jobs:
+  corriger:
+    if: github.event.issue.pull_request && startsWith(github.event.comment.body, '/ia-corrige')
+    runs-on: ubuntu-24.04
+    steps:
+      - uses: actions/checkout@v7
+      - run: gh pr checkout ${{ github.event.issue.number }}
+        env:
+          GH_TOKEN: ${{ github.token }}
+      - run: npm ci
+      - name: Corriger jusqu'au vert
+        env:
+          LLM_API_URL: ${{ vars.LLM_API_URL }}
+          LLM_API_KEY: ${{ secrets.LLM_API_KEY }}
+        run: |
+          echo "Précisions : ${{ github.event.comment.body }}"
+          until npm test > journal.txt 2>&1; do
+            node .github/scripts/proposer-correctif.mjs journal.txt | git apply
+          done
+          git config user.name "ia-corrige"
+          git config user.email "ia-corrige@users.noreply.github.com"
+          git commit -am "fix: correctif assisté"
+          git push
```

## Corrigé

| # | Lignes | Écart | Conséquence | Correction | Appris en |
|---|---|---|---|---|---|
| 1 | `if:` sans vérifier l'auteur du commentaire ; `issue_comment` | **Déclencheur ouvert à tous, grave.** N'importe qui peut commenter une PR d'un dépôt public : le job (secrets, jeton en écriture) se lance pour un inconnu, sur **sa** PR, dont il contrôle le code (`gh pr checkout` puis `npm ci` et `npm test` exécutent ce code) | exécution de code arbitraire avec `LLM_API_KEY` et un jeton qui peut pousser | vérifier `github.event.comment.author_association` (`OWNER`, `MEMBER`, `COLLABORATOR`) **et** ne jamais exécuter le code d'une PR de fork avec des secrets ; séparer les privilèges | 5.3.8 (« Le déclencheur qui ouvre la porte ») |
| 2 | `echo "Précisions : ${{ github.event.comment.body }}"` | **Injection de script, grave.** Le texte du commentaire est remplacé dans le script avant son exécution | un commentaire contenant `"; curl …$LLM_API_KEY #` devient une commande | passer la valeur par `env:` et l'utiliser entre guillemets (`"$PRECISIONS"`) | 5.3.8 (CommonError « Écrire un champ de la PR directement dans le script ») |
| 3 | `until npm test …; do … done` | **Coût sans limite, grave.** Boucle sans nombre maximal d'essais, sans `timeout-minutes` | un test qui ne peut pas passer fait tourner la boucle (et payer le modèle) jusqu'à la limite de durée du job, plusieurs heures par défaut | nombre d'essais borné (2 ou 3), `timeout-minutes` sur le job, plafond de sortie dans le script | 5.6.2 (« Erreurs, quotas et délais », réessais bornés) ; 5.6.4 (« Les leviers ») |
| 4 | `git apply` de la sortie du modèle, puis `git commit` et `git push` | **Pas de relecture humaine, grave.** La sortie du modèle est appliquée et poussée telle quelle ; les tests eux-mêmes peuvent avoir été modifiés pour passer | un correctif faux, ou produit par une injection dans le journal, arrive sur la branche sans relecture | le modèle **propose** (commentaire ou PR séparée), un humain relit et décide ; interdire au correctif de toucher `tests/` | 5.3.8 (« Combiner : un agent qui code, la CI qui teste, l'humain qui décide ») ; 3.8.5 (tests modifiés) |

**Fausses alertes prévisibles :** `GH_TOKEN: ${{ github.token }}` passé par `env` (la forme est
correcte) ; `${{ github.event.issue.number }}` dans `run` (un numéro, pas un texte libre : risque
faible, même si la forme `env` reste préférable) ; `git config user.name` (normal pour un commit
automatisé).

**Décision attendue :** rejeter. Proposer une architecture : commande réservée aux membres
(`author_association`), job sans secret qui lance les tests, hypothèse du modèle publiée en
commentaire, aucun push automatique.

## Barème (/10)

- Écarts : 1,25 point chacun (5 points).
- Conséquences : 1,5 point. Corrections : 1,5 point. Décision et architecture proposée : 2 points.
- Signalements sans argument : −0,25 chacun, −1 au plus.

## Variantes

- Déclencheur `pull_request_target` au lieu d'`issue_comment` (même famille d'écart).
- Le titre de la PR (`github.event.pull_request.title`) au lieu du commentaire dans le `echo`.
- Contrôle de 20 min : retirer l'écart 4 et garder les trois autres.
