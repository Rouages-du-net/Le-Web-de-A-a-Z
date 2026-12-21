import { describe, it, expect } from 'vitest';
import { classerGeste } from './gestes.ts';

const p = (x: number, y: number, t: number) => ({ x, y, t });

describe('classerGeste', () => {
  it('reconnaît un balayage franc dans les deux sens', () => {
    expect(classerGeste(p(300, 200, 0), p(120, 210, 150))).toBe('suivante');
    expect(classerGeste(p(100, 200, 0), p(260, 190, 200))).toBe('precedente');
  });
  it('ignore un appui, un geste vertical et un geste lent', () => {
    expect(classerGeste(p(200, 200, 0), p(205, 202, 80))).toBeNull();
    expect(classerGeste(p(200, 400, 0), p(110, 150, 200))).toBeNull();
    expect(classerGeste(p(300, 200, 0), p(180, 200, 900))).toBeNull();
  });
});
