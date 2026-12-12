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

describe('createAttempt', () => {
  it('registra uma resposta correta', () => {
    const attempt = createAttempt(question, 'b', ['a'], '2026-12-12');
    expect(attempt.isCorrect).toBe(true);
    expect(attempt.struckChoiceIds).toEqual(['a']);
  });

  it('registra uma resposta incorreta', () => {
    const attempt = createAttempt(question, 'a', [], '2026-12-12');
    expect(attempt.isCorrect).toBe(false);
  });

  it('não altera o gabarito da questão', () => {
    createAttempt(question, 'b', [], '2026-12-12');
    expect(question.correctChoiceId).toBe('b');
  });
});
