import { describe, expect, it } from 'vitest';
import type { Question } from '../question/Question';
import { createAttempt } from './createAttempt';

const question: Question = {
  id: 'q1',
  statement: 'Questão',
  image: null,
  choices: [
    { id: 'a', text: 'A' },
    { id: 'b', text: 'B' },
  ],
  correctChoiceId: 'b',
  explanation: 'Explicação',
  reference: 'Referência',
  cycle: '1',
  subject: 'Anatomia',
  topic: 'Cabeça',
  source: 'Fonte',
  year: 2026,
  difficulty: 'easy',
  status: 'published',
  origin: 'personal',
};

function input(choiceId: string, struckChoiceIds: string[] = []) {
  return {
    id: 't1',
    choiceId,
    struckChoiceIds,
    answeredAt: '2026-12-12',
    confidence: 'sure' as const,
  };
}

describe('createAttempt', () => {
  it('registra uma resposta correta com confiança', () => {
    const attempt = createAttempt(question, input('b', ['a']));
    expect(attempt.isCorrect).toBe(true);
    expect(attempt.struckChoiceIds).toEqual(['a']);
    expect(attempt.confidence).toBe('sure');
    expect(attempt.errorReason).toBeNull();
  });

  it('registra uma resposta incorreta', () => {
    expect(createAttempt(question, input('a')).isCorrect).toBe(false);
  });

  it('não altera o gabarito da questão', () => {
    createAttempt(question, input('b'));
    expect(question.correctChoiceId).toBe('b');
  });
});
