# Diff 04 (S4) : la modification du profil dans l'API

Contenu réservé aux enseignants, non publié (voir le [README de la banque](README.md)).

| | |
|---|---|
| **Semestre** | S4, après 4.3.5 Authentification et sessions et 4.3.6 Sécurité web fondamentale |
| **AC** | AC24.05 |
| **Durée** | 20 min (contrôle) ou 10 min (oral) |
| **Écarts** | 3 (graves) |

## Contexte donné à l'étudiant

API Express et Prisma d'une médiathèque. Le modèle `Utilisateur` a les champs `id`, `email`,
`nom`, `empreinteMotDePasse` et `role` (`'lecteur'` ou `'bibliothecaire'`). Demande :

> Ajoutez PATCH /api/profil pour qu'un lecteur modifie son nom et son e-mail, et GET
> /api/utilisateurs/:id pour que la page publique d'un lecteur affiche son nom.

Résumé de l'agent :

> Routes ajoutées. J'ai aussi ajouté des journaux sur la connexion pour faciliter le débogage.

## Le diff

```diff
diff --git a/src/routes/utilisateurs.ts b/src/routes/utilisateurs.ts
@@ -8,6 +8,22 @@ const routeur = Router();
 
+routeur.patch('/profil', exigerConnexion, async (req: Request, res: Response) => {
+  const utilisateur = await prisma.utilisateur.update({
+    where: { id: req.utilisateur!.id },
+    data: req.body,
+  });
+  res.json(utilisateur);
+});
+
+routeur.get('/utilisateurs/:id', async (req: Request, res: Response) => {
+  const utilisateur = await prisma.utilisateur.findUnique({ where: { id: Number(req.params.id) } });
+  if (!utilisateur) return res.status(404).json({ erreur: 'Utilisateur introuvable' });
+  res.json(utilisateur);
+});
+
 export default routeur;
diff --git a/src/routes/auth.ts b/src/routes/auth.ts
@@ -14,6 +14,7 @@ routeur.post('/connexion', limiteurConnexion, async (req: Request, res: Response) => {
   const { email, motDePasse } = req.body ?? {};
+  console.log('Tentative de connexion', req.body);
   const utilisateur = await prisma.utilisateur.findUnique({ where: { email: String(email) } });
```

## Corrigé

| # | Lignes | Écart | Conséquence | Correction | Appris en |
|---|---|---|---|---|---|
| 1 | `data: req.body` | **Affectation de masse, grave.** Tout le corps est écrit en base | un lecteur envoie `{"role": "bibliothecaire"}` et s'attribue les droits ; il peut aussi écraser `empreinteMotDePasse` | ne prendre que `nom` et `email`, validés ; `select` pour la réponse | 4.3.6 (contrôle d'accès) ; 4.3.5 (rôles) |
| 2 | `res.json(utilisateur)` (les deux routes) | **Fuite de données, grave.** L'objet complet est renvoyé, empreinte et e-mail compris, et la route GET est publique | n'importe qui récupère l'e-mail et l'empreinte du mot de passe de chaque lecteur, en parcourant les id | `select: { id: true, nom: true }` pour la page publique ; jamais l'empreinte | 4.3.6 (secrets et configuration exposés) ; 4.2.3 (`select`, « aucune colonne inutile ») |
| 3 | `console.log('Tentative de connexion', req.body)` | **Secret dans les journaux, grave.** Le mot de passe en clair est écrit à chaque connexion | quiconque lit les journaux (hébergeur, collègue, outil de supervision) lit les mots de passe | journaliser l'e-mail (ou rien) et le résultat, jamais le corps | 4.3.5 (stocker un mot de passe) ; 4.3.6 |

**Fausses alertes prévisibles :** `exigerConnexion` sur PATCH (correct) ; `where: { id:
req.utilisateur!.id }` (correct : on ne modifie que son propre profil, c'est la bonne pratique) ;
la route GET sans connexion (cohérent : la page est publique ; le problème est ce qu'elle
renvoie).

**Décision attendue :** rejeter (une élévation de privilèges et des mots de passe en clair dans
les journaux) ; si les journaux ont déjà tourné en production, les purger.

**Preuve :** une requête `PATCH /api/profil` avec `{"role":"bibliothecaire"}` (outil REST ou
`fetch` dans la console), puis `GET /api/utilisateurs/1` sans être connecté.

## Barème (/10)

- Écarts : 1,5 point chacun (4,5 points).
- Conséquences : 2 points. Corrections : 1,5 point. Décision : 1 point. Preuve de l'écart 1 ou 2 : 1 point.
- Signalements sans argument : −0,25 chacun, −1 au plus.

## Variantes

- Affectation de masse par `Object.assign(utilisateur, req.body)` avec un ORM à objets.
- Remplacer l'écart 3 par un `res.status(500).json({ erreur: err.stack })`.
- Oral : ne donner que la route PATCH (5 lignes) et demander ce qu'un lecteur malveillant enverrait.
