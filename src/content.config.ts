import { defineCollection } from 'astro:content';
import { docsLoader, i18nLoader } from '@astrojs/starlight/loaders';
import { docsSchema, i18nSchema } from '@astrojs/starlight/schema';

export const collections = {
  docs: defineCollection({ loader: docsLoader(), schema: docsSchema() }),
  // Libellés de l'interface de Starlight. Le site est en français et Starlight fournit déjà
  // ses traductions : src/content/i18n/fr.json est vide. Pour changer un libellé, y ajouter
  // la clé voulue, par ex. { "search.label": "Chercher dans le livre" }.
  i18n: defineCollection({ loader: i18nLoader(), schema: i18nSchema() }),
};
