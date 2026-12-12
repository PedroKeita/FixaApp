import { describe, expect, it } from 'vitest';
import type { Question } from './Question';
import { isCorrectAnswer } from './answer';

const question: Question = {
  id: 'question-1',
  statement: 'Qual alternativa está correta?',
  image: null,
  choices: [
    { id: 'a', text: 'Alternativa A' },
    { id: 'b', text: 'Alternativa B' },
  ],
  correctChoiceId: 'b',
  explanation: 'A alternativa B está correta.',
  reference: 'Fonte fictícia',
  cycle: '1',
  subject: 'Anatomia',
  topic: 'Cabeça',
  source: 'Banca fictícia',
  year: 2026,
  difficulty: 'medium',
  status: 'published',
  origin: 'personal',
};

describe('isCorrectAnswer', () => {
  it('identifica uma alternativa correta', () => {
    expect(isCorrectAnswer(question, 'b')).toBe(true);
  });

  it('identifica uma alternativa incorreta', () => {
    expect(isCorrectAnswer(question, 'a')).toBe(false);
  });

  it('não corrige uma questão sem gabarito', () => {
    expect(isCorrectAnswer({ ...question, correctChoiceId: null }, 'a')).toBe(
      false,
    );
  });
});
