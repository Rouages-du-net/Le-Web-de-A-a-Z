// tests/integration.test.ts : deux navigateurs simulés et un vrai serveur WebSocket
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { demarrerServeur } from '../serveur/serveur.ts';
import { Tableau } from '../src/etat.ts';
import { Connexion } from '../src/connexion.ts';

/** Attend qu'une condition devienne vraie (2 s au plus). */
async function attendre(condition: () => boolean): Promise<void> {
  const fin = Date.now() + 2000;
  while (!condition()) {
    if (Date.now() > fin) throw new Error('délai dépassé');
    await new Promise((ok) => setTimeout(ok, 10));
  }
}

test('deux clients restent synchronisés, même après une coupure', async (t) => {
  const serveur = demarrerServeur({ port: 0 });
  await new Promise((ok) => setTimeout(ok, 50));
  const url = `ws://localhost:${serveur.port}/ws`;
  const alice = new Tableau();
  const bob = new Tableau();
  const ca = new Connexion(url, 'Alice', alice, { delaiBase: 20, delaiMax: 50 });
  const cb = new Connexion(url, 'Bob', bob, { delaiBase: 20, delaiMax: 50 });
  const etatsBob: string[] = [];
  cb.surEtat = (etat) => etatsBob.push(etat);
  t.after(async () => {
    ca.arreter();
    cb.arreter();
    await serveur.fermer();
  });
  ca.demarrer();
  cb.demarrer();
  await attendre(() => ca.etat === 'en-ligne' && cb.etat === 'en-ligne');
  await attendre(() => alice.personnes.length === 2);

  // Alice crée une carte : Bob la voit
  ca.proposer({ type: 'creer', requete: 'r1', carte: { id: 'c1', titre: 'Accueil', colonne: 'a-faire' } });
  await attendre(() => bob.carte('c1') !== undefined && alice.enAttente.length === 0);

  // Conflit : les deux modifient la version 1 ; une seule modification gagne
  const annoncesBob: string[] = [];
  bob.annoncer = (t) => annoncesBob.push(t);
  ca.proposer({ type: 'modifier', requete: 'r2', id: 'c1', version: 1, changements: { colonne: 'en-cours' } });
  cb.proposer({ type: 'modifier', requete: 'r3', id: 'c1', version: 1, changements: { titre: 'Accueil public' } });
  await attendre(() => alice.enAttente.length === 0 && bob.enAttente.length === 0);
  assert.deepEqual(alice.carte('c1'), bob.carte('c1'));
  assert.equal(alice.carte('c1')?.version, 2);

  // Coupure : Bob modifie hors ligne ; au retour, sa modification part après le rattrapage
  etatsBob.length = 0;
  serveur.couperTout();
  await attendre(() => etatsBob.includes('hors-ligne')); // la reconnexion peut suivre très vite
  const v = bob.carte('c1')!.version;
  cb.proposer({ type: 'modifier', requete: 'r4', id: 'c1', version: v, changements: { colonne: 'fait' } });
  assert.equal(bob.carte('c1')?.enAttente, true);
  await attendre(() => ca.etat === 'en-ligne' && cb.etat === 'en-ligne' && bob.enAttente.length === 0);
  await attendre(() => alice.carte('c1')?.colonne === 'fait');
  assert.deepEqual(alice.cartes(), bob.cartes());
});
