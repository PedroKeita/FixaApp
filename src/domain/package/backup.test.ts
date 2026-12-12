import { describe, expect, it } from 'vitest';
import { createBackup, parseBackup } from './backup';

describe('backup', () => {
  it('cria e restaura um backup válido', () => {
    const content = createBackup([], []);
    expect(parseBackup(content)).toEqual({
      version: 1,
      questions: [],
      attempts: [],
      savedQuestionIds: [],
    });
  });

  it('rejeita um backup incompatível', () => {
    expect(() =>
      parseBackup('{"version":2,"questions":[],"attempts":[]}'),
    ).toThrow('incompatível');
  });
});
