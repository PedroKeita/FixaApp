import { describe, expect, it } from 'vitest';
import { validateQuestion } from './validateQuestion';

const validQuestion = {
  id: 'q1',
  statement: 'Enunciado',
  image: null,
  choices: [
    { id: 'a', text: 'Alternativa A' },
    { id: 'b', text: 'Alternativa B' },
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

describe('validateQuestion', () => {
  it('aceita uma questão válida', () => {
    expect(validateQuestion(validQuestion).id).toBe('q1');
  });

  it('aceita uma questão em rascunho', () => {
    expect(
      validateQuestion({ ...validQuestion, correctChoiceId: null })
        .correctChoiceId,
    ).toBeNull();
  });

  it('rejeita gabarito inexistente', () => {
    expect(() =>
      validateQuestion({ ...validQuestion, correctChoiceId: 'missing' }),
    ).toThrow('Gabarito não corresponde');
  });

  it('rejeita alternativa incompleta', () => {
    expect(() =>
      validateQuestion({
        ...validQuestion,
        choices: [
          { id: 'a', text: '' },
          { id: 'b', text: 'B' },
        ],
      }),
    ).toThrow('Alternativa inválida');
  });
});
