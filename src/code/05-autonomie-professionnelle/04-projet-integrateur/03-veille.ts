// Code des exemples interactifs de la page `05-autonomie-professionnelle/04-projet-integrateur/03-veille.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quelle source vérifie l'affirmation ? */
export const quiz1 = `Affirmation lue dans une vidéo courte :
« Depuis la dernière version majeure de votre framework,
  telle API est supprimée. Migrez tout de suite ! »

Sources possibles :
A) Les commentaires sous la vidéo
B) Les notes de version et le guide de migration officiels du framework
C) Un résumé demandé à un assistant IA
D) Un article de blog qui reprend la vidéo`;

/** Faut-il adopter cette bibliothèque ? */
export const quiz2 = `Projet : Résa-Salles, rendu dans 2 semaines.
Besoin : afficher un calendrier des réservations.

Bibliothèque repérée en veille :
- très partagée sur les réseaux depuis 15 jours
- version 0.4, README : « API non stabilisée »
- un seul mainteneur, 3 releases ce mois-ci
- aucune mention de l'accessibilité clavier

Alternative : une grille CSS + un tableau HTML faits main.`;
