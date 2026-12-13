import { describe, expect, it } from 'vitest';
import { parseAttempt } from './parseAttempt';

const legacy = {
  questionId: 'q1',
  choiceId: 'a',
  isCorrect: false,
  struckChoiceIds: ['b'],
  answeredAt: '2026-12-01T10:00:00.000Z',
};

describe('parseAttempt', () => {
  it('converte tentativa antiga com id derivado', () => {
    expect(parseAttempt(legacy)).toEqual({
      ...legacy,
      id: 'q1@2026-12-01T10:00:00.000Z',
      confidence: null,
      errorReason: null,
    });
  });

  it('mantém confiança e motivo válidos', () => {
    const attempt = parseAttempt({
      ...legacy,
      id: 'x',
      confidence: 'guess',
      errorReason: 'misread',
    });
    expect(attempt.confidence).toBe('guess');
    expect(attempt.errorReason).toBe('misread');
  });

  it('descarta valores desconhecidos de confiança', () => {
    expect(parseAttempt({ ...legacy, confidence: 'muito' }).confidence).toBe(
      null,
    );
  });

  it('rejeita tentativa sem questão', () => {
    expect(() => parseAttempt({ ...legacy, questionId: 1 })).toThrow(
      'Tentativa inválida.',
    );
    expect(() => parseAttempt(null)).toThrow('Tentativa inválida.');
  });
});
