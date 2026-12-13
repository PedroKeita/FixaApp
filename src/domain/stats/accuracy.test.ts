import { describe, expect, it } from 'vitest';
import type { Attempt } from '../attempt/Attempt';
import type { Question } from '../question/Question';
import { accuracy, accuracyBySubject, errorQuestionIds } from './accuracy';

const questions: readonly Question[] = [
  {
    id: 'q1',
    statement: 'A',
    image: null,
    choices: [{ id: 'a', text: 'A' }],
    correctChoiceId: 'a',
    explanation: '',
    reference: '',
    cycle: '1',
    subject: 'Anatomia',
    topic: '',
    source: '',
    year: null,
    difficulty: 'easy',
    status: 'published',
    origin: 'personal',
  },
];

const attempts: readonly Attempt[] = [
  {
    id: 't1',
    confidence: 'sure',
    errorReason: null,
    questionId: 'q1',
    choiceId: 'a',
    isCorrect: true,
    struckChoiceIds: [],
    answeredAt: '2026-12-12',
  },
  {
    id: 't2',
    confidence: 'sure',
    errorReason: null,
    questionId: 'q1',
    choiceId: 'b',
    isCorrect: false,
    struckChoiceIds: [],
    answeredAt: '2026-12-12',
  },
];

describe('stats', () => {
  it('calcula acerto geral', () => {
    expect(accuracy(attempts)).toBe(50);
  });

  it('devolve zero sem tentativas', () => {
    expect(accuracy([])).toBe(0);
  });

  it('calcula acerto por disciplina', () => {
    expect(accuracyBySubject(attempts, questions)).toEqual([
      { subject: 'Anatomia', accuracy: 50, attempts: 2 },
    ]);
  });

  it('lista identificadores únicos do caderno de erros', () => {
    expect(errorQuestionIds(attempts)).toEqual(['q1']);
  });
});
