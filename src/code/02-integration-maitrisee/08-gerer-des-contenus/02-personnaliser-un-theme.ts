// Code des exemples interactifs de la page `02-integration-maitrisee/08-gerer-des-contenus/02-personnaliser-un-theme.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quiz : un filtre qui oublie de renvoyer sa valeur. */
export const quizFiltre = `<?php
// functions.php du thème enfant
function sentiers_classe_sortie( array $classes ): array {
	if ( is_single() && has_category( 'sorties' ) ) {
		$classes[] = 'sortie-terrain';
	}
}
add_filter( 'body_class', 'sentiers_classe_sortie' );`;

/** Playground : ce que WordPress fait d'un theme.json (variables, classes, styles) et les contrastes. */
export const playgroundThemeJson: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Du theme.json au CSS</title>
  <link rel="stylesheet" href="styles.css">
  <style id="genere"></style>
</head>
<body>
  <h1>Du theme.json au CSS</h1>
  <p class="discret">Modifiez l'objet <code>themeJson</code> dans <code>script.ts</code> : l'aperçu, le CSS produit et les contrastes se mettent à jour.</p>

  <h2>Aperçu</h2>
  <div class="apercu">
    <h3>Sortie au lac de Paladru</h3>
    <p>Douze kilomètres, trois cents mètres de dénivelé, et un pique-nique au bord de l'eau.
      <a href="#suite">Lire le compte rendu</a></p>
    <p class="has-mousse-background-color encadre">Prochaine sortie : dimanche 22 mars.</p>
    <button type="button" class="wp-element-button">S'inscrire</button>
  </div>

  <h2>Contrastes (seuil WCAG AA : 4,5:1)</h2>
  <ul id="contrastes"></ul>

  <h2>CSS produit</h2>
  <pre id="css" tabindex="0" aria-label="CSS produit à partir du theme.json"></pre>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 44rem;
  margin: 0 auto;
  padding: 1.25rem;
  color: #1f2937;
  background: #ffffff;
}
h1 { font-size: 1.4rem; margin: 0 0 0.5rem; }
h2 { font-size: 1.1rem; margin: 1.25rem 0 0.5rem; }
.discret { color: #4b5563; }
.apercu { padding: 1rem 1.25rem; border: 1px solid #d1d5db; border-radius: 8px; }
.apercu h3 { margin-top: 0; }
.encadre { padding: 0.5rem 0.75rem; border-radius: 6px; }
.wp-element-button { border: none; border-radius: 6px; padding: 0.5rem 1rem; font: inherit; cursor: pointer; }
.wp-element-button:focus-visible, pre:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
pre {
  margin: 0;
  padding: 0.75rem;
  background: #f3f4f6;
  border-radius: 6px;
  font-size: 0.8rem;
  overflow-x: auto;
}`,
  '/script.ts': `// ===== Un theme.json réduit à l'essentiel (même structure que le vrai) =====
interface Couleur { slug: string; name: string; color: string }
interface CouleurStyle { background?: string; text?: string }

interface ThemeJson {
  version: 3;
  settings: { color: { palette: Couleur[] } };
  styles: {
    color: CouleurStyle;
    elements: { link: { color: CouleurStyle }; button: { color: CouleurStyle } };
  };
}

const themeJson: ThemeJson = {
  version: 3,
  settings: {
    color: {
      palette: [
        { slug: 'base', name: 'Papier', color: '#fbfaf7' },
        { slug: 'contrast', name: 'Encre', color: '#1b1b1b' },
        { slug: 'foret', name: 'Forêt', color: '#1f5130' },
        { slug: 'sauge', name: 'Sauge', color: '#6f8f5f' },
        { slug: 'mousse', name: 'Mousse', color: '#dfe9d8' },
      ],
    },
  },
  styles: {
    color: { background: 'var:preset|color|base', text: 'var:preset|color|contrast' },
    elements: {
      link: { color: { text: 'var:preset|color|sauge' } }, // à vérifier…
      button: { color: { background: 'var:preset|color|foret', text: 'var:preset|color|base' } },
    },
  },
};

// ===== Ce que fait WordPress =====
// 1. Chaque couleur de la palette devient une variable CSS : --wp--preset--color--<slug>
const variable = (slug: string) => '--wp--preset--color--' + slug;

// 2. Dans les styles, « var:preset|color|foret » est un raccourci pour var(--wp--preset--color--foret)
function resoudre(valeur: string | undefined): string | undefined {
  const m = valeur?.match(/^var:preset\\|color\\|([a-z0-9-]+)$/);
  return m ? 'var(' + variable(m[1]) + ')' : valeur;
}

function genererCss(theme: ThemeJson): string {
  const palette = theme.settings.color.palette;
  const lignes: string[] = [];
  lignes.push(':root {');
  for (const c of palette) lignes.push('  ' + variable(c.slug) + ': ' + c.color + ';');
  lignes.push('}');
  // 3. Des classes pour les blocs : couleur de texte et de fond choisies dans l'éditeur
  for (const c of palette) {
    lignes.push('.has-' + c.slug + '-color { color: var(' + variable(c.slug) + ') !important; }');
    lignes.push('.has-' + c.slug + '-background-color { background-color: var(' + variable(c.slug) + ') !important; }');
  }
  // 4. Les styles globaux (WordPress écrit body ; ici, on se limite à l'aperçu)
  const s = theme.styles;
  lignes.push('.apercu { background-color: ' + resoudre(s.color.background) + '; color: ' + resoudre(s.color.text) + '; }');
  lignes.push('.apercu a { color: ' + resoudre(s.elements.link.color.text) + '; }');
  const b = s.elements.button.color;
  lignes.push('.apercu .wp-element-button { background-color: ' + resoudre(b.background) + '; color: ' + resoudre(b.text) + '; }');
  return lignes.join('\\n');
}

// ===== Vérifier les contrastes (formule de luminance relative des WCAG) =====
function hexa(valeur: string | undefined, palette: Couleur[]): string | null {
  const m = valeur?.match(/^var:preset\\|color\\|([a-z0-9-]+)$/);
  const brut = m ? palette.find((c) => c.slug === m[1])?.color : valeur;
  return brut && /^#[0-9a-f]{6}$/i.test(brut) ? brut : null;
}

function luminance(couleur: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(couleur.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contraste(a: string, b: string): number {
  const [clair, fonce] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (clair + 0.05) / (fonce + 0.05);
}

function verifier(theme: ThemeJson): [string, string | null, string | null][] {
  const p = theme.settings.color.palette;
  const fond = hexa(theme.styles.color.background, p);
  const bouton = theme.styles.elements.button.color;
  return [
    ['Texte sur le fond', hexa(theme.styles.color.text, p), fond],
    ['Lien sur le fond', hexa(theme.styles.elements.link.color.text, p), fond],
    ['Texte du bouton sur son fond', hexa(bouton.text, p), hexa(bouton.background, p)],
    ['Texte sur l\\'encadré « mousse »', hexa(theme.styles.color.text, p), hexa('var:preset|color|mousse', p)],
  ];
}

// ===== Rendu =====
const css = genererCss(themeJson);
document.querySelector('#genere')!.textContent = css;
document.querySelector('#css')!.textContent = css;

const liste = document.querySelector<HTMLUListElement>('#contrastes')!;
let echecs = 0;
for (const [libelle, texte, fond] of verifier(themeJson)) {
  const li = document.createElement('li');
  if (!texte || !fond) {
    li.textContent = libelle + ' : couleur introuvable ou non hexadécimale, à vérifier à la main';
  } else {
    const ratio = contraste(texte, fond);
    const ok = ratio >= 4.5;
    if (!ok) echecs++;
    li.textContent = libelle + ' : ' + ratio.toFixed(2).replace('.', ',') + ':1 — ' + (ok ? 'conforme' : 'INSUFFISANT');
  }
  liste.append(li);
}
console.log(echecs === 0 ? 'Tous les contrastes vérifiés sont conformes.' : echecs + ' contraste(s) insuffisant(s) : corrigez la palette ou les styles.');`,
};
