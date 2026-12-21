# Rallye du patrimoine

Projet de départ de l'atelier « Une application mobile » (R5.DWeb-DI.09) du livre *Le Web de A à Z* :
une application React et TypeScript, installable (PWA), pour un rallye à pied dans une ville
imaginaire, Valmont.

## Installation

```bash
npm ci
npm run dev                  # http://localhost:5173
npm run dev -- --mode reseau # HTTPS sur l'adresse du réseau local (certificat de développement)
npm test                     # Vitest
npm run build                # vérifie les types (tsc) puis construit dist/, service worker compris
npm run preview              # sert dist/ : c'est là que le service worker et l'installation se testent
```

## Sur un téléphone

- **Android, par câble** : débogage USB activé sur le téléphone, puis `chrome://inspect` dans Chrome
  sur l'ordinateur, redirection de port `5173` → `localhost:5173`. Sur le téléphone,
  `http://localhost:5173` est un contexte sécurisé.
- **iPhone** : publiez `dist/` sur un serveur HTTPS (à la racine d'un domaine ou d'un sous-domaine),
  puis ouvrez l'adresse dans Safari.

## Téléphones testés

| Téléphone | Système et navigateur (versions) | Date | Remarques |
|---|---|---|---|
|  |  |  |  |
