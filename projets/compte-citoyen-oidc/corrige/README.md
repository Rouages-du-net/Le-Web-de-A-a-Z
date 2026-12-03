# compte-citoyen — corrigé

État final de l'atelier « Fédération d'identité : OAuth 2 et OpenID Connect en pratique »
(*Le Web de A à Z*, S5, ateliers de R5.DWeb-DI.06) : flux « code d'autorisation » avec PKCE, `state` et `nonce`
(openid-client), session côté serveur, API protégée par un jeton d'accès JWT vérifié avec jose
(émetteur, audience, type, portée), connexion unique et déconnexion chez le fournisseur.

```bash
npm ci          # installe les versions exactes de package-lock.json
npm run dev     # http://localhost:3000 (Piscine), :4000 (fournisseur), :3500 (API)
npm run pkce    # demande d'autorisation « à la main » (séance 1)
npm run check   # vérifie les types
npm test        # parcours complet dans un navigateur simulé (ports 4100, 3100 et 3600 libres)
```

Comptes de test (fictifs) : `ines.morel@exemple.fr` / `piscine-2027`,
`yanis.roux@exemple.fr` / `mediatheque-2027`.

| Adresse | Rôle |
|---|---|
| `GET /connexion` | prépare PKCE, `state`, `nonce` et redirige vers le fournisseur |
| `GET /retour` | échange le code contre les jetons, vérifie tout, ouvre la session |
| `GET /creneaux`, `POST /creneaux/:id/reservation` | appellent l'API avec le jeton d'accès |
| `POST /deconnexion` | détruit la session puis déconnecte chez le fournisseur |
| API `GET /creneaux` | portée `creneaux:lecture` |
| API `POST /creneaux/:id/reservations` | portée `creneaux:reservation` |
