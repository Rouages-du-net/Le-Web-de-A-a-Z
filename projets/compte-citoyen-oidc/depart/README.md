# compte-citoyen — départ

Point de départ de l'atelier « Fédération d'identité : OAuth 2 et OpenID Connect en pratique »
(*Le Web de A à Z*, S5, ateliers de R5.DWeb-DI.06). Trois serveurs dans un seul processus :

| Serveur | Adresse | État de départ |
|---|---|---|
| Fournisseur d'identité « Compte citoyen » (oidc-provider) | http://localhost:4000 | complet : à lire, pas à modifier |
| Application cliente « Piscine » (Express) | http://localhost:3000 | page d'accueil seulement |
| API des créneaux (Express) | http://localhost:3500 | aucune protection |

```bash
npm ci          # installe les versions exactes de package-lock.json
npm run dev     # lance les trois serveurs
npm run pkce    # séance 1 : prépare une demande d'autorisation « à la main »
npm run check   # vérifie les types
npm test        # vérifie le fournisseur (ports 4100, 3100 et 3600 libres)
```

Comptes de test (fictifs) : `ines.morel@exemple.fr` / `piscine-2027`,
`yanis.roux@exemple.fr` / `mediatheque-2027`.

Le fournisseur garde ses sessions et ses clés en mémoire : redémarrer le serveur déconnecte tout
le monde et invalide les jetons émis. C'est voulu pour un fournisseur de test, pas pour la production.
