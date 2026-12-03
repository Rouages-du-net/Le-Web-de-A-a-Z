// Code des exemples interactifs de la page `05-autonomie-professionnelle/05-ateliers/21-atelier-api-complete.mdx`.

export const quizBooleen = `// src/outils/dto/filtre-outils.dto.ts (première version)
import { Type } from 'class-transformer';
import { IsBoolean, IsOptional } from 'class-validator';

export class FiltreOutilsDto extends PaginationDto {
  @IsOptional()
  @Type(() => Boolean)   // « convertir la chaîne de l'URL en booléen »
  @IsBoolean()
  disponible?: boolean;
}

// Un adhérent cherche les outils empruntés :
// GET /v1/outils?disponible=false`;

export const quizGardes = `// src/auth/auth.module.ts : les deux gardes globales, déclarées dans cet ordre
providers: [
  // …
  { provide: APP_GUARD, useClass: RolesGuard },  // vérifie @Roles(…)
  { provide: APP_GUARD, useClass: JetonGuard },  // vérifie le jeton, remplit req.utilisateur
],

// Requête SANS en-tête Authorization :
// POST /v1/outils   (route marquée @Roles('GESTIONNAIRE'))`;

// Playground : côté client, lire une erreur « problem details » et profiter du 304
export const playgroundClient: Record<string, string> = {
  '/index.html': `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <title>Client de l'outilthèque</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <main>
    <h1>Lire les réponses de l'API</h1>
    <p>Les réponses ci-dessous sont fabriquées avec <code>new Response(…)</code>, comme si elles
      venaient de l'outilthèque. Modifiez-les dans <code>script.ts</code>.</p>
    <button type="button" id="lancer">Traiter les trois réponses</button>
    <ol id="sortie" aria-live="polite"></ol>
  </main>
  <script src="script.ts"></script>
</body>
</html>`,
  '/styles.css': `body { font-family: system-ui, sans-serif; margin: 1rem; color: #1a1a1a; background: #fff; }
button { font: inherit; padding: 0.4rem 0.9rem; border: 2px solid #1d4ed8; background: #1d4ed8; color: #fff; border-radius: 6px; cursor: pointer; }
button:focus-visible { outline: 3px solid #92400e; outline-offset: 2px; }
li { margin: 0.5rem 0; }
.erreur { color: #991b1b; }
.ok { color: #166534; }`,
  '/script.ts': `interface Probleme {
  title: string;
  status: number;
  detail?: string;
  erreurs?: string[];
}

interface Outil { id: number; nom: string; disponible: boolean; }

// Un client minimal : un cache par adresse, l'ETag renvoyé, les erreurs lues au bon format
const cache = new Map<string, { etag: string; corps: Outil }>();

async function lireOutil(adresse: string, reponse: Response): Promise<string> {
  if (reponse.status === 304) {
    const enCache = cache.get(adresse);
    return enCache ? \`304 : rien n'a changé, « \${enCache.corps.nom} » relu dans le cache\` : '304 sans cache ?';
  }
  if (reponse.headers.get('content-type')?.includes('application/problem+json')) {
    const probleme = (await reponse.json()) as Probleme;
    const details = probleme.erreurs ? \` (\${probleme.erreurs.join(' ; ')})\` : '';
    throw new Error(\`\${probleme.status} \${probleme.title} : \${probleme.detail ?? ''}\${details}\`);
  }
  const outil = (await reponse.json()) as Outil;
  const etag = reponse.headers.get('etag');
  if (etag) cache.set(adresse, { etag, corps: outil });
  return \`200 : « \${outil.nom} », \${outil.disponible ? 'disponible' : 'emprunté'} (ETag \${etag})\`;
}

// Trois réponses telles que l'API les envoie
const reponses: [string, Response][] = [
  ['/v1/outils/3', new Response(JSON.stringify({ id: 3, nom: 'Taille-haie', disponible: true }), {
    status: 200, headers: { 'content-type': 'application/json', etag: 'W/"5e-abc"' },
  })],
  ['/v1/outils/3', new Response(null, { status: 304 })],
  ['/v1/outils?parPage=500', new Response(JSON.stringify({
    type: 'about:blank', title: 'Bad Request', status: 400, detail: 'Requête invalide',
    erreurs: ['parPage must not be greater than 50'],
  }), { status: 400, headers: { 'content-type': 'application/problem+json' } })],
];

document.querySelector('#lancer')!.addEventListener('click', async () => {
  const sortie = document.querySelector('#sortie')!;
  sortie.replaceChildren();
  for (const [adresse, reponse] of reponses) {
    const li = document.createElement('li');
    try {
      li.textContent = await lireOutil(adresse, reponse.clone());
      li.className = 'ok';
    } catch (erreur) {
      li.textContent = (erreur as Error).message;
      li.className = 'erreur';
    }
    sortie.append(li);
    console.log(adresse, '→', li.textContent);
  }
});`,
};
