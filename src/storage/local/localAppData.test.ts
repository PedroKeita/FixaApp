import { beforeEach, describe, expect, it } from 'vitest';
import { loadAppData, saveField, STORAGE_KEYS } from './localAppData';

describe('localAppData', () => {
  beforeEach(() => window.localStorage.clear());

  it('usa questões de exemplo quando não há nada salvo', () => {
    const result = loadAppData(window.localStorage, []);
    expect(result.data.questions).toEqual([]);
    expect(result.data.dailyGoal).toBe(20);
    expect(result.problems).toEqual([]);
  });

  it('descarta itens inválidos e avisa', () => {
    window.localStorage.setItem(STORAGE_KEYS.questions, '[{"id":1}]');
    window.localStorage.setItem(STORAGE_KEYS.attempts, '{quebrado');
    const result = loadAppData(window.localStorage, []);
    expect(result.data.questions).toEqual([]);
    expect(result.data.attempts).toEqual([]);
    expect(result.problems).toHaveLength(2);
  });

  it('grava e relê um campo', () => {
    expect(saveField(window.localStorage, 'notes', { q1: 'nota' })).toBeNull();
    expect(loadAppData(window.localStorage, []).data.notes).toEqual({
      q1: 'nota',
    });
  });

  it('devolve mensagem quando o armazenamento falha', () => {
    const broken = {
      setItem: () => {
        throw new Error('quota');
      },
    } as unknown as Storage;
    expect(saveField(broken, 'dailyGoal', 10)).toContain('backup');
  });
});
