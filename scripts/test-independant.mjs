// Vérifie les calculs du chapitre 7.2.3 (src/lib/prix-independant.ts) et la forme des données
// (src/data/independant.ts). Usage : npm run test:independant
// Les résultats attendus sont posés à la main pour les taux 2026 : après la mise à jour annuelle
// des taux, les cas marqués « 2026 » sont à recalculer.
import assert from 'node:assert/strict';
import test from 'node:test';
import { CHIFFRES, CONSULTE_LE, v } from '../src/data/independant.ts';
import { calculerPrix, joursPourBudget, tauxTotal } from '../src/lib/prix-independant.ts';
import * as page from '../src/code/07-au-dela-du-programme/02-entrer-dans-le-metier/03-travailler-en-independant.ts';

const proche = (obtenu, attendu, ecart = 0.005) =>
  assert.ok(Math.abs(obtenu - attendu) <= ecart, `${obtenu} au lieu de ${attendu}`);
const base = { activite: 'liberal', acre: false, revenu: 6000, frais: 480, joursFactures: 30, joursMission: 8.5, marge: 20 };

test('2026 : taux totaux, avec et sans Acre', () => {
  proche(tauxTotal('liberal', false), 0.258, 1e-9); // 25,6 + 0,2
  proche(tauxTotal('liberal', true), 0.194, 1e-9); // 25,6 × 0,75 + 0,2 = 19,2 + 0,2
  proche(tauxTotal('commercial', false), 0.213, 1e-9); // 21,2 + 0,1
  proche(tauxTotal('commercial', true), 0.16, 1e-9); // 15,9 (exemple de la fiche F11677) + 0,1
});

test('2026 : du revenu visé au forfait', () => {
  const r = calculerPrix(base);
  proche(r.chiffreAffaires, 8733.15); // 6480 / 0,742
  proche(r.journee, 291.11); // / 30
  assert.equal(r.forfait, 2970); // 291,105 × 10,2 = 2969,27
  proche(r.cotisationsForfait, 766.26); // 2970 × 0,258
});

test('preuve inverse : cotisations et frais payés, il reste le revenu visé', () => {
  for (const activite of ['liberal', 'commercial']) for (const acre of [true, false]) {
    const r = calculerPrix({ ...base, activite, acre });
    proche(r.chiffreAffaires * (1 - tauxTotal(activite, acre)) - base.frais, base.revenu, 1e-6);
  }
});

test('saisies impossibles et cas limites', () => {
  assert.equal(calculerPrix({ ...base, joursFactures: 0 }), null);
  assert.equal(calculerPrix({ ...base, revenu: NaN }), null);
  assert.equal(calculerPrix({ ...base, marge: -5 }), null);
  assert.equal(calculerPrix({ ...base, joursMission: 0 }).forfait, 0);
});

test('2026 : exercice de l’association', () => {
  proche(joursPourBudget(1800, calculerPrix(base).journee, 20), 5.15, 0.01);
  assert.ok(page.chiffrage.forfaitReduitBrut <= page.BUDGET, 'le périmètre réduit doit tenir dans le budget');
  assert.equal(page.chiffrage.forfaitReduitBrut, 1747); // 5 × 1,2 × 291,105
});

test('devis : totaux justes, fautif comme corrigé', () => {
  assert.equal(page.lignesDevis.reduce((a, b) => a + b, 0), 1500);
  const montants = [...page.devisCorrige.matchAll(/^\d\. .* (\d+) €$/gm)].map((m) => Number(m[1]));
  assert.deepEqual(montants, page.lignesDevis);
  assert.equal(1500 * 0.3, 450); // acompte du corrigé
  assert.equal(1500 * 1.2, 1800);
  assert.equal(1800 * 0.3, 540);
});

test('chaque chiffre a une source officielle et une date', () => {
  const officiels = /^https:\/\/([\w-]+\.)*(service-public\.gouv\.fr|impots\.gouv\.fr|urssaf\.fr|economie\.gouv\.fr|legifrance\.gouv\.fr)\//;
  for (const [cle, c] of Object.entries(CHIFFRES)) {
    assert.match(c.url, officiels, cle);
    assert.match(c.verifie, /^\d\d\/\d\d\/20\d\d$/, cle);
    assert.ok(v[cle] && !v[cle].includes('NaN'), cle);
  }
  assert.match(CONSULTE_LE, /^\d\d\/\d\d\/20\d\d$/);
});
