// Plugin hast de Sätteri (le compilateur Markdown/MDX d'Astro 7) qui préfixe par le sous-chemin
// du site (SITE_BASE, option `base` d'Astro) les liens internes absolus des pages : liens
// Markdown `[texte](/05-…/)` et balises JSX `<a href="/…">` écrites dans le MDX.
// N'est branché (astro.config.mjs) que si base ≠ « / » : le site à la racine est compilé
// exactement comme avant.
//
// Seuls les attributs `href` des liens (<a>) sont modifiés : le code affiché (blocs ```, code
// en ligne) et les props des composants (fichiers virtuels des playgrounds, « /index.html »…)
// ne sont pas des liens et restent tels quels. Les liens externes, protocolaires (//hôte),
// relatifs et les ancres seules ne changent pas.

/**
 * @param {(href: string) => string} prefixer fonction qui préfixe un lien (prefixerLien de src/edition.ts)
 * @returns {import('satteri').HastPluginDefinition}
 */
export function liensBasePlugin(prefixer) {
  /** Attribut JSX `href="…"` littéral : nouvelle valeur, ou null si rien à changer. */
  const jsx = (node) => {
    let change = false;
    const attributes = (node.attributes ?? []).map((a) => {
      if (a?.type !== 'mdxJsxAttribute' || a.name !== 'href' || typeof a.value !== 'string') return a;
      const value = prefixer(a.value);
      if (value === a.value) return a;
      change = true;
      return { ...a, value };
    });
    return change ? { ...node, attributes } : undefined;
  };
  return {
    name: 'web-a-z:liens-base',
    element: {
      filter: ['a'],
      visit(node, ctx) {
        const href = node.properties?.href;
        if (typeof href !== 'string') return;
        const value = prefixer(href);
        if (value !== href) ctx.setProperty(node, 'href', value);
      },
    },
    mdxJsxFlowElement: { filter: ['a'], visit: jsx },
    mdxJsxTextElement: { filter: ['a'], visit: jsx },
  };
}
