// Tests de la validation : aucune base, aucun serveur, de simples appels de fonction.
// Lancement : npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validerCommentaire, validerProjet } from '../src/validation.ts';

test('un commentaire valide est nettoyé et débarrassé des champs inconnus', () => {
  assert.deepEqual(
    validerCommentaire({ auteur: '  Léa ', texte: 'Très clair !', admin: true }),
    { ok: true, valeur: { auteur: 'Léa', texte: 'Très clair !' } },
  );
});

test('le corps de la console du chapitre est refusé', () => {
  assert.deepEqual(validerCommentaire({ auteur: '', texte: 42, admin: true }), {
    ok: false,
    erreurs: ['auteur : obligatoire', 'texte : 3 caractères au moins'],
  });
});

test('un corps absent (Content-Type manquant) donne « corps JSON attendu »', () => {
  assert.deepEqual(validerCommentaire(undefined), { ok: false, erreurs: ['corps JSON attendu'] });
});

test('un auteur de 41 caractères est refusé', () => {
  const r = validerCommentaire({ auteur: 'a'.repeat(41), texte: 'Bravo' });
  assert.deepEqual(r, { ok: false, erreurs: ['auteur : 40 caractères au plus'] });
});

test('validerProjet : les quatre corps de l\'exercice', () => {
  assert.deepEqual(validerProjet({ titre: 'Jeu', annee: 2026 }), { ok: true, valeur: { titre: 'Jeu', annee: 2026 } });
  assert.deepEqual(validerProjet({ titre: '  ', annee: 2026 }), { ok: false, erreurs: ['titre : de 1 à 80 caractères'] });
  assert.deepEqual(validerProjet({ titre: 'Jeu', annee: '2026' }), { ok: false, erreurs: ['annee : entier entre 2000 et 2100'] });
  assert.deepEqual(validerProjet({ titre: 'Jeu', annee: 2026.5 }), { ok: false, erreurs: ['annee : entier entre 2000 et 2100'] });
});
