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

describe('validateQuestion rejeições', () => {
  it.each([
    ['não objeto', null, 'objeto'],
    [
      'id vazio',
      { ...validQuestion, id: ' ' },
      'Campo obrigatório inválido: id',
    ],
    [
      'explicação não texto',
      { ...validQuestion, explanation: 3 },
      'Campo de texto inválido',
    ],
    [
      'uma alternativa',
      { ...validQuestion, choices: [{ id: 'a', text: 'A' }] },
      'duas alternativas',
    ],
    ['status desconhecido', { ...validQuestion, status: 'x' }, 'Status'],
    ['origem desconhecida', { ...validQuestion, origin: 'x' }, 'Origem'],
    ['ano fracionado', { ...validQuestion, year: 2026.5 }, 'Ano'],
  ])('rejeita %s', (_name, value, message) => {
    expect(() => validateQuestion(value)).toThrow(message);
  });

  it('aceita texto vazio em explicação, referência e assunto, e imagem ausente', () => {
    const question = validateQuestion({
      ...validQuestion,
      explanation: '',
      reference: '',
      topic: '',
      image: 5,
      year: null,
    });
    expect(question.image).toBeNull();
    expect(question.year).toBeNull();
  });
});
