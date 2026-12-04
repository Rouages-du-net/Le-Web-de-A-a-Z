// tests/salle.test.ts : la logique du serveur, sans réseau
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Salle } from '../serveur/salle.ts';
import { lireMessage } from '../serveur/validation.ts';

const creer = (id: string, titre = 'Accueil artistes') =>
  ({ type: 'creer', requete: `r-${id}`, carte: { id, titre, colonne: 'a-faire' } }) as const;

test('un message hors protocole est rejeté', () => {
  assert.equal(lireMessage('pas du JSON'), null);
  assert.equal(lireMessage(JSON.stringify({ type: 'creer', requete: 'r1', carte: { id: 'c1', titre: '', colonne: 'a-faire' } })), null);
  assert.equal(lireMessage(JSON.stringify({ type: 'modifier', requete: 'r1', id: 'c1', version: 1, changements: {} })), null);
  assert.deepEqual(lireMessage(JSON.stringify({ type: 'bonjour', nom: '  Léa ', depuis: null })), { type: 'bonjour', nom: 'Léa', depuis: null });
});

test('une proposition acceptée est diffusée à tous avec une révision', () => {
  const salle = new Salle();
  salle.traiter('a', { type: 'bonjour', nom: 'Alice', depuis: null });
  const [sortie] = salle.traiter('a', creer('c1'));
  assert.equal(sortie.a, 'tous');
  assert.equal(sortie.message.type, 'evenement');
  if (sortie.message.type === 'evenement') assert.equal(sortie.message.evenement.revision, 1);
});

test('une modification partie d\'une ancienne version est refusée (conflit)', () => {
  const salle = new Salle();
  salle.traiter('a', { type: 'bonjour', nom: 'Alice', depuis: null });
  salle.traiter('b', { type: 'bonjour', nom: 'Bob', depuis: null });
  salle.traiter('a', creer('c1'));
  salle.traiter('a', { type: 'modifier', requete: 'ra', id: 'c1', version: 1, changements: { colonne: 'en-cours' } });
  const [sortie] = salle.traiter('b', { type: 'modifier', requete: 'rb', id: 'c1', version: 1, changements: { titre: 'Bar' } });
  assert.equal(sortie.a, 'emetteur');
  assert.deepEqual(sortie.message, {
    type: 'refus', requete: 'rb', raison: 'conflit',
    carte: { id: 'c1', titre: 'Accueil artistes', colonne: 'en-cours', version: 2 },
  });
});

test('une requête renvoyée après une reconnexion n\'est pas appliquée deux fois', () => {
  const salle = new Salle();
  salle.traiter('a', { type: 'bonjour', nom: 'Alice', depuis: null });
  salle.traiter('a', creer('c1'));
  assert.deepEqual(salle.traiter('a', creer('c1')), []);
  assert.equal(salle.exporter().revision, 1);
});

test('au retour, un client reçoit un rattrapage si le journal le permet, un instantané sinon', () => {
  const salle = new Salle(null, 2); // journal de 2 événements
  salle.traiter('a', { type: 'bonjour', nom: 'Alice', depuis: null });
  for (const id of ['c1', 'c2', 'c3']) salle.traiter('a', creer(id));
  const type = (depuis: number | null) => salle.traiter('b', { type: 'bonjour', nom: 'Bob', depuis })[1].message.type;
  assert.equal(type(2), 'rattrapage'); // il manque la révision 3, présente dans le journal
  assert.equal(type(1), 'rattrapage'); // il manque 2 et 3 : encore dans le journal
  assert.equal(type(0), 'instantane'); // la révision 1 est sortie du journal
  assert.equal(type(null), 'instantane');
  assert.equal(type(9), 'instantane'); // révision inconnue (serveur réinitialisé)
});
