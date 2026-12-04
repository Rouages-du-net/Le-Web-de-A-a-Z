// tests/etat.test.ts : l'état vu du navigateur (aucun réseau, aucun DOM)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Tableau } from '../src/etat.ts';
import type { Carte } from '../src/protocole.ts';

const carte: Carte = { id: 'c1', titre: 'Billetterie', colonne: 'a-faire', version: 1 };

function tableauSynchronise(): Tableau {
  const t = new Tableau();
  t.recevoir({ type: 'instantane', revision: 1, cartes: [carte] });
  return t;
}

test('une proposition s\'affiche tout de suite, marquée en attente', () => {
  const t = tableauSynchronise();
  t.proposer({ type: 'modifier', requete: 'r1', id: 'c1', version: 1, changements: { colonne: 'en-cours' } });
  assert.deepEqual(t.carte('c1'), { ...carte, colonne: 'en-cours', version: 2, enAttente: true });
});

test('l\'événement portant notre requête vaut accusé de réception', () => {
  const t = tableauSynchronise();
  t.proposer({ type: 'modifier', requete: 'r1', id: 'c1', version: 1, changements: { colonne: 'en-cours' } });
  t.recevoir({
    type: 'evenement',
    evenement: { revision: 2, requete: 'r1', auteur: 'Alice', operation: { type: 'modifiee', carte: { ...carte, colonne: 'en-cours', version: 2 } } },
  });
  assert.equal(t.enAttente.length, 0);
  assert.equal(t.carte('c1')?.enAttente, false);
});

test('un refus annule la proposition et annonce le conflit', () => {
  const t = tableauSynchronise();
  const annonces: string[] = [];
  t.annoncer = (texte) => annonces.push(texte);
  t.proposer({ type: 'modifier', requete: 'r1', id: 'c1', version: 1, changements: { titre: 'Bar' } });
  const actuelle: Carte = { ...carte, colonne: 'fait', version: 2 };
  t.recevoir({ type: 'refus', requete: 'r1', raison: 'conflit', carte: actuelle });
  assert.deepEqual(t.carte('c1'), { ...actuelle, enAttente: false });
  assert.match(annonces[0], /modifiée par quelqu'un d'autre/);
});

test('deux modifications successives : la seconde part de la version prédite', () => {
  const t = tableauSynchronise();
  t.proposer({ type: 'modifier', requete: 'r1', id: 'c1', version: 1, changements: { colonne: 'en-cours' } });
  const version = t.carte('c1')!.version; // ce que l'interface lira pour le clic suivant
  assert.equal(version, 2);
});

test('un événement déjà reçu (rattrapage puis diffusion) n\'est pas appliqué deux fois', () => {
  const t = tableauSynchronise();
  const annonces: string[] = [];
  t.annoncer = (texte) => annonces.push(texte);
  const evenement = { revision: 2, requete: 'rx', auteur: 'Bob', operation: { type: 'supprimee', id: 'c1' } } as const;
  t.recevoir({ type: 'rattrapage', evenements: [evenement] });
  t.recevoir({ type: 'evenement', evenement });
  assert.equal(t.cartes().length, 0);
  assert.deepEqual(annonces, ['1 changement(s) reçu(s) pendant la coupure.']);
});
