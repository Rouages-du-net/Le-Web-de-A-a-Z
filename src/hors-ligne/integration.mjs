// Intégration Astro de la lecture hors ligne. Après la compilation de l'édition courante :
//   1. inscrit dans chaque page son empreinte (<meta name="empreinte">), pour savoir si une copie
//      téléchargée est encore à jour ;
//   2. écrit hors-ligne.json : parties, pages, fichiers et tailles réelles ;
//   3. publie hors-ligne.html (page de repli) et sw.js (ou sw-arret.js, voir etat.mjs).
// L'édition figée (/2022-2026/) n'a ni manifeste ni service worker.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { HORS_LIGNE } from './etat.mjs';

const ici = (nom) => fs.readFileSync(new URL(nom, import.meta.url), 'utf8');
const empreinteDe = (contenu) => createHash('sha256').update(contenu).digest('hex').slice(0, 16);
const mesurer = (contenu) => ({ octets: contenu.length, transfert: gzipSync(contenu).length });
const decoder = (t) =>
  t.replace(/&#(x?)([0-9a-f]+);/gi, (_, x, n) => String.fromCodePoint(parseInt(n, x ? 16 : 10)))
    .replaceAll('&quot;', '"').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');

/** Parties proposées au téléchargement : les groupes de la barre latérale qui désignent un dossier. */
function partiesDepuis(sidebar) {
  return sidebar.flatMap(({ label, items }) => {
    const dossier = items?.[0]?.slug ?? items?.[0]?.autogenerate?.directory;
    return dossier ? [{ id: dossier, titre: label }] : [];
  });
}

export function horsLigne({ base, archive, sidebar }) {
  return {
    name: 'web-a-z:hors-ligne',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        const dist = fileURLToPath(dir);
        const lire = (f) => fs.readFileSync(path.join(dist, f));
        const ecrire = (f, contenu) => fs.writeFileSync(path.join(dist, f), contenu);
        const fichiersDe = (dossier) =>
          fs.existsSync(path.join(dist, dossier))
            ? fs.readdirSync(path.join(dist, dossier), { recursive: true, withFileTypes: true })
                .filter((e) => e.isFile())
                .map((e) => path.relative(dist, path.join(e.parentPath, e.name)).split(path.sep).join('/'))
                .sort()
            : [];

        if (archive) return;
        if (HORS_LIGNE === 'arret') {
          ecrire('sw.js', ici('sw-arret.js'));
          logger.warn('ARRÊT D’URGENCE : sw.js désinscrit le service worker de tous les visiteurs.');
          return;
        }

        // ── Fichiers de /_astro/ cités par une page, directement ou par un autre fichier ──
        const statiques = new Map(
          fichiersDe('_astro').filter((f) => !/\.(wasm|htaccess)$/.test(f)).map((f) => [f, lire(f)]),
        );
        const cites = (texte, vus = new Set()) => {
          for (const [f, contenu] of statiques) {
            if (vus.has(f) || !texte.includes(path.basename(f))) continue;
            vus.add(f);
            if (/\.(js|css)$/.test(f)) cites(contenu.toString(), vus);
          }
          return vus;
        };

        // ── Pages : empreinte, titre, tailles ──
        const pages = new Map(); // chemin (« 01-fondations/…/ ») → description
        let ordre = [];
        for (const f of fs.globSync('**/index.html', { cwd: dist }).map((f) => f.split(path.sep).join('/')).sort()) {
          let html = lire(f).toString();
          if (/<meta http-equiv="refresh"/i.test(html)) continue; // page déplacée
          const empreinte = empreinteDe(html);
          // email_off : le site passe par Cloudflare, qui remplace sinon les adresses des exemples de
          // code (contact@exemple.fr) par un texte que seul un script absent hors ligne sait relire.
          html = html
            .replace(/(<meta charset="[^"]*"\s*\/?>)/i, `$1<meta name="empreinte" content="${empreinte}"/>`)
            .replace(/(<body\b[^>]*>)/, '$1<!--email_off-->')
            .replace(/<\/body>(?![\s\S]*<\/body>)/, '<!--/email_off--></body>');
          ecrire(f, html);
          const chemin = f.replace(/index\.html$/, '');
          const titre = decoder(/<title>([^<]*)<\/title>/.exec(html)?.[1] ?? chemin).replace(/ \| [^|]*$/, '');
          pages.set(chemin, { chemin, titre, empreinte, ...mesurer(Buffer.from(html)), fichiers: [...cites(html)] });
          // ordre de lecture : celui de la barre latérale
          if (!ordre.length && chemin.startsWith('00-')) {
            const barre = /id="starlight__sidebar"[\s\S]*?<\/nav>/.exec(html)?.[0] ?? '';
            ordre = [...barre.matchAll(/href="([^"#]+)"/g)].map((m) => m[1].slice(base === '/' ? 1 : base.length + 1));
          }
        }
        const rang = (p) => (ordre.includes(p.chemin) ? ordre.indexOf(p.chemin) : ordre.length);

        // ── Parties ──
        const partie = (id, titre, sesPages, fichiers) => ({
          id,
          titre,
          fichiers: fichiers ?? [...new Set(sesPages.flatMap((p) => p.fichiers))].sort(),
          pages: sesPages.sort((a, b) => rang(a) - rang(b)).map(({ fichiers: _, ...p }) => p),
        });
        const dossiers = partiesDepuis(sidebar);
        const dans = (id) => [...pages.values()].filter((p) => p.chemin.startsWith(`${id}/`));
        const communes = [...pages.values()].filter((p) => !dossiers.some(({ id }) => p.chemin.startsWith(`${id}/`)));
        const parties = [
          // téléchargées avec la première partie choisie : accueil, progression, « Lire hors ligne »
          partie('commun', 'Pages communes', communes),
          ...dossiers.map(({ id, titre }) => partie(id, titre, dans(id))),
          partie('recherche', 'La recherche dans le livre', [], fichiersDe('pagefind')
            // autres habillages de Pagefind, que le site n'utilise pas
            .filter((f) => !/pagefind\/pagefind-(component|modular|highlight|ui)/.test(f))),
        ];
        const fichiers = Object.fromEntries(
          [...new Set(parties.flatMap((p) => p.fichiers))].map((f) => {
            const contenu = statiques.get(f) ?? lire(f);
            return [f, { empreinte: empreinteDe(contenu), ...mesurer(contenu) }];
          }),
        );

        // ── Version : change si une page, un fichier ou le code du service worker change ──
        const catalogue = { parties, fichiers };
        const version = empreinteDe(JSON.stringify(catalogue) + ici('sw.js') + ici('repli.html')).slice(0, 12);
        // « version » en dernier : un fichier reçu à moitié ne la contient pas (voir sw.js, install)
        ecrire('hors-ligne.json', JSON.stringify({ ...catalogue, version }));
        const racine = base === '/' ? '/' : `${base}/`;
        ecrire('hors-ligne.html', ici('repli.html').replaceAll('__BASE__', racine).replaceAll('__VERSION__', version));
        ecrire('sw.js', ici('sw.js').replaceAll('__VERSION__', version));
        logger.info(`service worker ${version} : ${pages.size} pages, ${parties.length - 2} parties téléchargeables`);
      },
    },
  };
}
