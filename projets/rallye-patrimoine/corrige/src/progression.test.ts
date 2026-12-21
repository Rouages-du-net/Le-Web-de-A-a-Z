import { describe, it, expect } from 'vitest';
import { DEPART, lireProgression } from './progression.ts';

const ids = ['porte', 'halle', 'lavoir'];

describe('lireProgression', () => {
  it('relit une progression valide', () => {
    expect(lireProgression('{"rang":2,"indicesVus":["halle","porte"]}', ids)).toEqual({ rang: 2, indicesVus: ['halle', 'porte'] });
  });
  it('repart du départ si la valeur est absente, illisible ou hors du parcours', () => {
    expect(lireProgression(null, ids)).toEqual(DEPART);
    expect(lireProgression('{rang:2', ids)).toEqual(DEPART);
    expect(lireProgression('{"rang":7,"indicesVus":[]}', ids)).toEqual(DEPART);
    expect(lireProgression('{"rang":"1"}', ids)).toEqual(DEPART);
  });
  it('écarte les indices d’étapes inconnues et les doublons', () => {
    expect(lireProgression('{"rang":0,"indicesVus":["halle","beffroi","halle",3]}', ids)).toEqual({ rang: 0, indicesVus: ['halle'] });
  });
});
