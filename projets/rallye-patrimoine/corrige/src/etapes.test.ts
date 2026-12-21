import { describe, it, expect } from 'vitest';
import { ETAPES } from './etapes.ts';

describe('ETAPES', () => {
  it('a des identifiants uniques : ils servent de clés à la progression enregistrée', () => {
    const ids = ETAPES.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('donne un titre, un texte et un indice à chaque étape', () => {
    for (const e of ETAPES) {
      expect(e.titre && e.texte && e.indice).toBeTruthy();
    }
  });
});
