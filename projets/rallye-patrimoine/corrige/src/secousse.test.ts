import { describe, it, expect } from 'vitest';
import { analyserMesure, ETAT_SECOUSSE, forceDe } from './secousse.ts';

/** Rejoue des forces mesurées toutes les 50 ms ; renvoie les instants des secousses reconnues. */
function rejouer(forces: number[]): number[] {
  let etat = ETAT_SECOUSSE;
  const secousses: number[] = [];
  forces.forEach((force, i) => {
    const r = analyserMesure(etat, { force, t: i * 50 });
    etat = r.etat;
    if (r.secousse) secousses.push(i * 50);
  });
  return secousses;
}

describe('analyserMesure', () => {
  it('reconnaît trois pics rapprochés comme une secousse', () => {
    expect(rejouer([2, 15, 3, 16, 2, 14, 1])).toEqual([250]);
  });
  it('compte un choc long comme un seul pic', () => {
    expect(rejouer([2, 15, 18, 16, 14, 2, 1])).toEqual([]);
  });
  it('ne recompte pas un pic qui oscille autour du seuil (hystérésis)', () => {
    expect(rejouer([13, 11, 13, 11, 13, 2])).toEqual([]);
  });
  it('oublie les pics trop espacés', () => {
    const lent = [15, ...Array(14).fill(1), 15, ...Array(14).fill(1), 15];
    expect(rejouer(lent)).toEqual([]);
  });
  it('attend le repos avant une deuxième secousse', () => {
    const une = [15, 1, 15, 1, 15, 1];
    expect(rejouer([...une, ...une])).toEqual([200]);
    expect(rejouer([...une, ...Array(30).fill(1), ...une])).toEqual([200, 2000]);
  });
});

describe('forceDe', () => {
  it('préfère l’accélération sans gravité, sinon retranche la gravité', () => {
    expect(forceDe({ x: 3, y: 4, z: 0 }, { x: 0, y: 0, z: 9.81 })).toBe(5);
    expect(forceDe({ x: null, y: null, z: null }, { x: 0, y: 0, z: 9.81 })).toBe(0);
    expect(forceDe(null, null)).toBeNull();
  });
});
