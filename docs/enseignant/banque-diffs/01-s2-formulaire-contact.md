# Diff 01 (S2) : la validation du formulaire de contact

Contenu réservé aux enseignants, non publié (voir le [README de la banque](README.md)).

| | |
|---|---|
| **Semestre** | S2, après 2.3.2 DOM avancé, 2.2.4 TypeScript dans le navigateur et 2.5.3 Accessibilité WCAG |
| **AC** | AC14.02 « Comprendre les bénéfices et limites des IA en termes de génération de code » |
| **Durée** | 20 min (contrôle) |
| **Écarts** | 3 (2 graves, 1 moyen) |

## Contexte donné à l'étudiant

Le site d'une compagnie de théâtre amateur a un formulaire de contact. L'équipe a demandé à un
agent :

> Ajoutez une validation au formulaire de contact : l'adresse e-mail est obligatoire et doit être
> valide. En cas d'erreur, affichez un message sous le champ ; en cas de succès, affichez
> « Merci <prénom>, votre message est parti ». Ne modifiez pas l'apparence du formulaire.

Résumé de l'agent :

> Validation ajoutée avec un message d'erreur rouge. J'ai remplacé les libellés par des
> placeholders pour alléger le formulaire, comme sur la maquette mobile.

## Le diff

```diff
diff --git a/contact.html b/contact.html
@@ -14,10 +14,10 @@
   <form id="contact" novalidate>
-    <label for="prenom">Prénom</label>
-    <input id="prenom" name="prenom" autocomplete="given-name">
-    <label for="email">Adresse e-mail</label>
-    <input id="email" name="email" type="email" autocomplete="email" required>
+    <input id="prenom" name="prenom" autocomplete="given-name" placeholder="Prénom">
+    <input id="email" name="email" type="email" autocomplete="email" required placeholder="Adresse e-mail">
+    <p id="erreur-email" class="erreur" hidden>Adresse e-mail invalide.</p>
     <label for="message">Message</label>
     <textarea id="message" name="message" rows="6"></textarea>
     <button type="submit">Envoyer</button>
-    <p id="retour" role="status"></p>
+    <p id="retour"></p>
   </form>
diff --git a/styles.css b/styles.css
@@ -52,3 +52,8 @@ textarea {
   width: 100%;
 }
+
+.erreur {
+  color: #ff8a8a;
+  font-size: 0.8rem;
+}
diff --git a/contact.ts b/contact.ts
@@ -1,12 +1,22 @@
 const formulaire = document.querySelector<HTMLFormElement>('#contact')!;
 const retour = document.querySelector<HTMLParagraphElement>('#retour')!;
+const email = document.querySelector<HTMLInputElement>('#email')!;
+const erreurEmail = document.querySelector<HTMLParagraphElement>('#erreur-email')!;
 
 formulaire.addEventListener('submit', async (event: SubmitEvent) => {
   event.preventDefault();
+  if (!email.checkValidity()) {
+    erreurEmail.hidden = false;
+    email.setAttribute('aria-invalid', 'true');
+    return;
+  }
+  erreurEmail.hidden = true;
+  email.removeAttribute('aria-invalid');
   const donnees = new FormData(formulaire);
   await fetch('/api/contact', { method: 'POST', body: donnees });
-  retour.textContent = 'Merci, votre message est parti.';
+  retour.innerHTML = `Merci <strong>${donnees.get('prenom')}</strong>, votre message est parti.`;
 });
```

## Questions

1. Pour chaque problème : ligne(s), ce qui ne va pas, conséquence concrète, correction demandée.
2. Votre décision de relecteur, justifiée en trois phrases au plus.
3. Pour un des écarts, décrivez la preuve que vous apporteriez (manipulation, outil, saisie).

## Corrigé

| # | Lignes | Écart | Conséquence | Correction | Appris en |
|---|---|---|---|---|---|
| 1 | libellés supprimés, placeholders ajoutés | **Accessibilité, grave.** Les `<label>` sont remplacés par des `placeholder` (« alléger » : non demandé, et contraire à « ne modifiez pas l'apparence ») | les champs n'ont plus de nom accessible fiable ; le placeholder disparaît à la saisie ; le message d'erreur n'est pas relié au champ | rétablir les `<label for>` ; relier l'erreur par `aria-describedby="erreur-email"` | 2.5.3 (quick wins 4, erreurs fréquentes) |
| 2 | `retour.innerHTML = …` | **Sécurité, grave.** Le prénom saisi est injecté en HTML | un prénom comme `<img src=x onerror=…>` exécute du script dans la page (XSS) | `textContent`, ou construire le `<strong>` avec `createElement` et `textContent` | 2.3.2 (construire du DOM), 2.5.2 (exemple de commentaire de revue sur `innerHTML`) |
| 3 | `role="status"` supprimé | **Accessibilité, moyen.** La zone de retour n'est plus annoncée | le message de succès n'est pas lu par un lecteur d'écran | remettre `role="status"` | 2.5.3 (quick win 10, exercice de la page des ateliers) |

**Fausses alertes prévisibles** (à ne pas pénaliser si elles sont argumentées, mais elles ne sont
pas des écarts) :

- `novalidate` sur le formulaire : déjà présent, et cohérent avec une validation par script qui
  affiche ses propres messages.
- `aria-invalid` posé puis retiré : correct.
- `checkValidity()` : correct, il s'appuie sur `type="email"` et `required`.
- La couleur `#ff8a8a` : son contraste dépend du fond, que le diff ne montre pas. Sur fond blanc,
  il est insuffisant (environ 2,3:1) : un étudiant qui le signale **avec le calcul ou la mesure**
  fait une remarque juste (bonus possible, voir barème) ; sans mesure, c'est une impression.

**Décision attendue :** demander des changements (trois commentaires précis) ; rejeter est
acceptable si l'étudiant le justifie par l'ajout non demandé (les placeholders).

**Preuves possibles :** écart 2 : saisir `<b>test</b>` comme prénom et constater le gras, puis un
`<img onerror>` ; écart 1 : inspecteur, onglet Accessibilité, nom du champ vide une fois rempli ;
écart 3 : lecteur d'écran, aucun message annoncé après l'envoi.

## Barème (/10)

- Écarts : 1 et 2 à 2 points chacun, 3 à 1 point (5 points).
- Conséquences concrètes : 2 points.
- Corrections : 1,5 point.
- Décision argumentée : 1,5 point.
- Remarque juste et mesurée sur le contraste : +0,5 (sans dépasser 10).
- Signalements sans argument : −0,25 chacun, −1 au plus.

## Variantes

- Remplacer l'`innerHTML` par une insertion du message dans un `insertAdjacentHTML`.
- Supprimer `aria-invalid` au lieu des libellés, et faire de l'ajout des placeholders une remarque
  mineure (sans suppression des libellés).
- Changer le résumé de l'agent pour ne plus annoncer le remplacement des libellés : plus difficile.
