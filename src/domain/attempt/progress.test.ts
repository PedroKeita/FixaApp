import { describe, expect, it } from 'vitest';
import { getProgress } from './progress';

describe('getProgress', () => {
  it('calcula o percentual da questão atual', () => {
    expect(getProgress(0, 5)).toBe(20);
  });

  it('não ultrapassa 100%', () => {
    expect(getProgress(10, 5)).toBe(100);
  });

  it('devolve zero sem questões', () => {
    expect(getProgress(0, 0)).toBe(0);
  });
});
