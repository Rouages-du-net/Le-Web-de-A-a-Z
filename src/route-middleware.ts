// Données de page de Starlight : sous un sous-chemin (SITE_BASE), les liens des boutons de
// l'accueil (hero.actions, écrits « /00-prologue/… » dans le frontmatter) reçoivent le préfixe,
// que Starlight n'ajoute pas lui-même. À la racine, rien ne change.
import { defineRouteMiddleware } from '@astrojs/starlight/route-data';
import { withBase } from '@/lib/base';

export const onRequest = defineRouteMiddleware((context) => {
  const hero = context.locals.starlightRoute.entry.data.hero;
  for (const action of hero?.actions ?? []) action.link = withBase(action.link);
});
