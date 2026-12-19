// Intégration Astro : adapte dist/.htaccess (copié de public/.htaccess) quand le site est
// compilé sous un sous-chemin (SITE_BASE, ex. /2022-2026), pour l'édition PN 2022 placée dans
// le dossier 2022-2026/ du site principal :
// - ErrorDocument 404 désigne la page 404 de cette édition (/2022-2026/404.html) ;
// - édition figée (archive) : en-tête « X-Robots-Tag: noindex » sur tous ses fichiers
//   (pages, PDF, .zip), en plus de la balise <meta name="robots"> des pages.
// À la racine (base « / »), le fichier n'est pas touché.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

/** Contenu du .htaccess adapté au sous-chemin `base` (fonction pure, testable). */
export function adapterHtaccess(contenu, { base, archive }) {
  if (base === '/') return contenu;
  let sortie = contenu.replace(/^(\s*ErrorDocument\s+404\s+)\/404\.html\s*$/m, `$1${base}/404.html`);
  if (archive) {
    sortie += `
# Édition figée, contenu repris par l'édition courante : pas d'indexation (pages, PDF, .zip)
<IfModule mod_headers.c>
  Header set X-Robots-Tag "noindex"
</IfModule>
`;
  }
  return sortie;
}

export function htaccessEdition({ base, archive }) {
  return {
    name: 'web-a-z:htaccess-edition',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        if (base === '/') return;
        const fichier = fileURLToPath(new URL('.htaccess', dir));
        if (!fs.existsSync(fichier)) return;
        fs.writeFileSync(fichier, adapterHtaccess(fs.readFileSync(fichier, 'utf8'), { base, archive }));
        logger.info(`.htaccess adapté au sous-chemin ${base}`);
      },
    },
  };
}
