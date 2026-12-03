// Tests de bout en bout : une base neuve dans un dossier temporaire, le vrai serveur sur le
// port 3000, et des requêtes fetch, comme depuis la console du navigateur.
// Lancement : npm test (arrêtez d'abord un éventuel npm run dev, qui occupe le port 3000).
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, execFileSync, type ChildProcess } from 'node:child_process';
import { copyFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const racine = fileURLToPath(new URL('..', import.meta.url));
const tsx = fileURLToPath(import.meta.resolve('tsx/cli'));
const URL_API = 'http://localhost:3000';
let dossier = '';
let serveur: ChildProcess | undefined;

before(async () => {
  // carnet.db et schema.sql sont lus dans le dossier courant : on travaille dans un dossier neuf
  dossier = mkdtempSync(path.join(tmpdir(), 'carnet-api-'));
  copyFileSync(path.join(racine, 'schema.sql'), path.join(dossier, 'schema.sql'));
  execFileSync(process.execPath, [tsx, path.join(racine, 'src/init-db.ts')], { cwd: dossier });
  const lance = spawn(process.execPath, [tsx, path.join(racine, 'src/server.ts')], { cwd: dossier });
  serveur = lance;
  await new Promise<void>((pret, echec) => {
    let erreurs = '';
    lance.stdout.on('data', (d: Buffer) => { if (d.toString().includes('Serveur sur')) pret(); });
    lance.stderr.on('data', (d: Buffer) => { erreurs += d.toString(); });
    lance.on('exit', (code) => echec(new Error(`le serveur s'est arrêté (code ${code}) :\n${erreurs}`)));
  });
});

after(() => {
  serveur?.kill();
  rmSync(dossier, { recursive: true, force: true });
});

async function envoyer(chemin: string, corps: unknown): Promise<{ statut: number; json: unknown }> {
  const reponse = await fetch(URL_API + chemin, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(corps),
  });
  return { statut: reponse.status, json: await reponse.json() };
}

test('GET /api/projets : les trois projets, du plus récent au plus ancien', async () => {
  const reponse = await fetch(`${URL_API}/api/projets`);
  assert.equal(reponse.status, 200);
  assert.deepEqual(await reponse.json(), [
    { id: 2, titre: 'Blog tech', annee: 2026 },
    { id: 3, titre: 'Quiz musical', annee: 2026 },
    { id: 1, titre: 'Portfolio', annee: 2025 },
  ]);
});

test('GET /api/projets/2 : le projet, ses tags et ses commentaires (trois tables)', async () => {
  const reponse = await fetch(`${URL_API}/api/projets/2`);
  assert.equal(reponse.status, 200);
  assert.deepEqual(await reponse.json(), {
    id: 2,
    titre: 'Blog tech',
    annee: 2026,
    tags: ['API', 'TypeScript'],
    commentaires: [
      { id: 1, projetId: 2, auteur: 'Léa', texte: 'Très clair, merci !' },
      { id: 2, projetId: 2, auteur: 'Sam', texte: 'Le mode sombre est réussi.' },
    ],
  });
});

test('GET /api/projets/9 et /api/projets/recents : 404', async () => {
  for (const chemin of ['/api/projets/9', '/api/projets/recents']) {
    const reponse = await fetch(URL_API + chemin);
    assert.equal(reponse.status, 404);
    assert.deepEqual(await reponse.json(), { erreur: 'Projet introuvable' });
  }
});

test('POST d\'un commentaire : 201, puis visible dans le détail', async () => {
  const { statut, json } = await envoyer('/api/projets/1/commentaires', { auteur: 'Noé', texte: 'Bravo pour la grille !', admin: true });
  assert.equal(statut, 201);
  assert.deepEqual(json, { id: 3, projetId: 1, auteur: 'Noé', texte: 'Bravo pour la grille !' });
  const detail = await (await fetch(`${URL_API}/api/projets/1`)).json();
  assert.deepEqual(detail.commentaires, [json]);
});

test('POST d\'un commentaire invalide : 400 ; sur un projet inexistant : 404', async () => {
  assert.equal((await envoyer('/api/projets/2/commentaires', { auteur: '', texte: 42 })).statut, 400);
  assert.equal((await envoyer('/api/projets/99/commentaires', { auteur: 'Léa', texte: 'Bonjour' })).statut, 404);
});

test('POST sans Content-Type : 400 « corps JSON attendu » (quiz du chapitre)', async () => {
  const reponse = await fetch(`${URL_API}/api/projets/2/commentaires`, {
    method: 'POST',
    body: JSON.stringify({ auteur: 'Léa', texte: 'Très clair !' }),
  });
  assert.equal(reponse.status, 400);
  assert.deepEqual(await reponse.json(), { erreurs: ['corps JSON attendu'] });
});

test('POST /api/projets (exercice) : 201 avec un nouvel identifiant, 400 sinon', async () => {
  const cree = await envoyer('/api/projets', { titre: 'Jeu', annee: 2026 });
  assert.equal(cree.statut, 201);
  assert.deepEqual(cree.json, { id: 4, titre: 'Jeu', annee: 2026 });
  assert.equal((await envoyer('/api/projets', { titre: 'Jeu', annee: 2026.5 })).statut, 400);
});

test('les pages HTML générées échappent les données', async () => {
  await envoyer('/api/projets', { titre: '<script>alert(1)</script>', annee: 2026 });
  const liste = await (await fetch(`${URL_API}/projets`)).text();
  assert.match(liste, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.doesNotMatch(liste, /<script>/);
  const detail = await fetch(`${URL_API}/projets/2`);
  assert.equal(detail.status, 200);
  assert.match(await detail.text(), /<li>TypeScript<\/li>/);
});
