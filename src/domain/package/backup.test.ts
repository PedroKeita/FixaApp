import { describe, expect, it } from 'vitest';
import type { Attempt } from '../attempt/Attempt';
import type { Question } from '../question/Question';
import { createBackup, parseBackup, type AppData } from './backup';
import { duplicateIds, mergeData } from '../data/mergeData';

const empty: AppData = {
  questions: [],
  attempts: [],
  savedQuestionIds: [],
  notes: {},
  dailyGoal: 20,
};

const attempt: Attempt = {
  id: 't1',
  questionId: 'q1',
  choiceId: 'a',
  isCorrect: false,
  struckChoiceIds: [],
  answeredAt: '2026-12-01',
  confidence: 'sure',
  errorReason: 'knowledge',
};

describe('backup', () => {
  it('cria e restaura um backup válido', () => {
    const data = { ...empty, attempts: [attempt], notes: { q1: 'Lembrar' } };
    expect(parseBackup(createBackup(data))).toEqual({ version: 2, ...data });
  });

  it('aceita backup da versão 1 sem anotações', () => {
    const restored = parseBackup('{"version":1,"questions":[],"attempts":[]}');
    expect(restored.notes).toEqual({});
    expect(restored.dailyGoal).toBe(20);
  });

  it('rejeita um backup incompatível', () => {
    expect(() =>
      parseBackup('{"version":9,"questions":[],"attempts":[]}'),
    ).toThrow('incompatível');
    expect(() => parseBackup('{')).toThrow('JSON válido');
  });

  it('rejeita tentativas inválidas', () => {
    expect(() =>
      parseBackup('{"version":2,"questions":[],"attempts":[{}]}'),
    ).toThrow('tentativas inválidas');
  });
});

describe('mergeData', () => {
  const question = { id: 'q1', statement: 'A' } as Question;

  it('junta sem duplicar e preserva dados locais', () => {
    const current = { ...empty, questions: [question], notes: { q1: 'local' } };
    const incoming = {
      ...empty,
      questions: [
        { ...question, statement: 'B' },
        { ...question, id: 'q2' },
      ],
      attempts: [attempt],
      savedQuestionIds: ['q2'],
      notes: { q1: 'remoto', q2: 'novo' },
    };
    const result = mergeData(current, incoming);
    expect(result.addedQuestions).toBe(1);
    expect(result.addedAttempts).toBe(1);
    expect(result.conflicts).toBe(1);
    expect(result.data.notes).toEqual({ q1: 'local', q2: 'novo' });
    expect(mergeData(result.data, incoming).addedAttempts).toBe(0);
  });

  it('detecta IDs duplicados', () => {
    expect(
      duplicateIds([{ id: 'a' }], [{ id: 'a' }, { id: 'b' }, { id: 'b' }]),
    ).toEqual(['a', 'b']);
  });
});
