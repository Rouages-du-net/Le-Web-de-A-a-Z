import { describe, it, expect } from 'vitest';
import { lireReglages, REGLAGES_DEFAUT, seuilsDe } from './reglages.ts';

describe('lireReglages', () => {
  it('relit des réglages valides', () => {
    expect(lireReglages('{"secousse":false,"sensibilite":"forte"}')).toEqual({ secousse: false, sensibilite: 'forte' });
  });
  it('remplace chaque valeur invalide par sa valeur par défaut', () => {
    expect(lireReglages('{"secousse":"non","sensibilite":"extreme"}')).toEqual(REGLAGES_DEFAUT);
    expect(lireReglages('pas du JSON')).toEqual(REGLAGES_DEFAUT);
    expect(lireReglages(null)).toEqual(REGLAGES_DEFAUT);
  });
});

describe('seuilsDe', () => {
  it('baisse le seuil quand la sensibilité monte, en gardant l’hystérésis', () => {
    expect(seuilsDe('forte').seuil).toBeLessThan(seuilsDe('faible').seuil);
    expect(seuilsDe('moyenne').relache).toBeLessThan(seuilsDe('moyenne').seuil);
  });
});
