// Code des exemples interactifs de la page `03-front-moderne/03-serveur-et-donnees/06-back-office.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quiz : ce que valent le type annoncé, l'extension et la signature d'un fichier déguisé. */
export const quizMime = `// L'attaquant envoie « affiche.jpg », qui contient en réalité du SVG :
//   <svg xmlns="http://www.w3.org/2000/svg" onload="…"/>
// curl -F 'affiche=@affiche.jpg;type=image/jpeg' http://localhost:3000/admin/concerts

const a = req.file!.mimetype === 'image/jpeg';
const b = req.file!.originalname.endsWith('.jpg');
const c = detecterImage(req.file!.buffer) !== null;
console.log(a, b, c);`;

/** Playground : comparer le type annoncé d'un fichier et sa signature réelle. */
export const playgroundSignature: Record<string, string> = {
  '/index.html': `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Ce que le fichier annonce, ce qu'il contient</h1>
  <p>Choisissez une image ou n'importe quel fichier de votre ordinateur. Rien n'est envoyé : tout se passe dans la page.</p>
  <label for="fichier">Fichier à examiner</label>
  <input id="fichier" type="file">
  <p>Ou essayez ces fichiers fabriqués :</p>
  <div class="actions">
    <button type="button" data-exemple="png">vrai PNG nommé « affiche.png »</button>
    <button type="button" data-exemple="svg">SVG déguisé en « affiche.jpg »</button>
    <button type="button" data-exemple="lourd">JPEG de 3 Mo</button>
  </div>
  <h2>Verdict</h2>
  <dl id="verdict" aria-live="polite"></dl>
  <script src="script.ts"></script>
</body>
</html>
`,
  '/styles.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 40rem;
  margin: 0 auto;
  padding: 1rem 1.5rem;
  color: #1f2937;
}
#fichier { display: block; margin: 0.25rem 0 0.75rem; }
.actions { display: flex; flex-wrap: wrap; gap: 0.5rem; }
button {
  padding: 0.4rem 0.8rem;
  border: none;
  border-radius: 6px;
  background: #1d4ed8;
  color: #ffffff;
  cursor: pointer;
}
dl { display: grid; grid-template-columns: max-content 1fr; gap: 0.3rem 1rem; }
dt { font-weight: 600; }
dd { margin: 0; font-family: ui-monospace, monospace; overflow-wrap: anywhere; }
.accepte { color: #166534; font-weight: 700; }
.refuse { color: #b91c1c; font-weight: 700; }
`,
  '/script.ts': `// La même vérification que le serveur du back office, exécutée dans la page.

const TAILLE_MAX = 2 * 1024 * 1024; // 2 Mo
type TypeImage = { mime: string; extension: string };

// Le type réel se lit dans les premiers octets (la « signature »)
function detecterImage(octets: Uint8Array): TypeImage | null {
  const commencePar = (signature: number[], decalage = 0): boolean =>
    signature.every((octet, i) => octets[decalage + i] === octet);

  if (commencePar([0xff, 0xd8, 0xff])) return { mime: 'image/jpeg', extension: 'jpg' };
  if (commencePar([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return { mime: 'image/png', extension: 'png' };
  if (commencePar([0x52, 0x49, 0x46, 0x46]) && commencePar([0x57, 0x45, 0x42, 0x50], 8)) {
    return { mime: 'image/webp', extension: 'webp' };
  }
  return null;
}

const hexa = (octets: Uint8Array): string =>
  Array.from(octets, (o) => o.toString(16).padStart(2, '0')).join(' ');

async function examiner(fichier: File): Promise<void> {
  const debut = new Uint8Array(await fichier.slice(0, 16).arrayBuffer());
  const type = detecterImage(debut);
  const tropLourd = fichier.size > TAILLE_MAX;

  let verdict: string;
  if (tropLourd) verdict = 'Refusé : plus de 2 Mo';
  else if (!type) verdict = 'Refusé : ni JPEG, ni PNG, ni WebP';
  else verdict = \`Accepté, enregistré sous un nom neuf : <uuid>.\${type.extension}\`;

  const lignes: [string, string][] = [
    ['Nom annoncé', fichier.name],
    ['Type annoncé', fichier.type || '(aucun)'],
    ['Taille', \`\${(fichier.size / 1024).toFixed(1)} Kio\`],
    ['16 premiers octets', hexa(debut)],
    ['Type réel', type ? type.mime : 'inconnu'],
    ['Verdict', verdict],
  ];
  const liste = document.querySelector<HTMLDListElement>('#verdict')!;
  liste.replaceChildren(
    ...lignes.flatMap(([terme, valeur]) => {
      const dt = document.createElement('dt');
      dt.textContent = terme;
      const dd = document.createElement('dd');
      dd.textContent = valeur;
      if (terme === 'Verdict') dd.className = verdict.startsWith('Accepté') ? 'accepte' : 'refuse';
      return [dt, dd];
    }),
  );
}

// Des fichiers fabriqués de toutes pièces, pour essayer sans rien télécharger
const exemples: Record<string, () => File> = {
  png: () => new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13])], 'affiche.png', { type: 'image/png' }),
  svg: () => new File(['<svg xmlns="http://www.w3.org/2000/svg" onload="alert(document.cookie)"/>'], 'affiche.jpg', { type: 'image/jpeg' }),
  lourd: () => {
    const octets = new Uint8Array(3 * 1024 * 1024);
    octets.set([0xff, 0xd8, 0xff, 0xe0]);
    return new File([octets], 'photo.jpg', { type: 'image/jpeg' });
  },
};

document.querySelector<HTMLInputElement>('#fichier')!.addEventListener('change', (e) => {
  const fichier = (e.target as HTMLInputElement).files?.[0];
  if (fichier) examiner(fichier);
});
for (const bouton of document.querySelectorAll<HTMLButtonElement>('[data-exemple]')) {
  bouton.addEventListener('click', () => examiner(exemples[bouton.dataset.exemple!]()));
}

// À vous : ajoutez la détection du GIF (ses 6 premiers octets sont « GIF87a » ou « GIF89a »,
// soit 47 49 46 38 37 61 ou 47 49 46 38 39 61 en hexadécimal).
`,
};
