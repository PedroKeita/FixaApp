import { describe, expect, it } from 'vitest';
import { parsePackage } from './parsePackage';

describe('parsePackage', () => {
  it('rejeita JSON inválido', () => {
    expect(() => parsePackage('{')).toThrow('JSON válido');
  });

  it('rejeita pacote vazio', () => {
    expect(() => parsePackage('[]')).toThrow('lista de questões');
  });

  it('importa um pacote válido', () => {
    const question = {
      id: 'q1',
      statement: 'Enunciado',
      image: null,
      choices: [
        { id: 'a', text: 'A' },
        { id: 'b', text: 'B' },
      ],
      correctChoiceId: 'a',
      explanation: 'Explicação',
      reference: 'Referência',
      cycle: '1',
      subject: 'Anatomia',
      topic: 'Cabeça',
      source: 'Fonte',
      year: null,
      difficulty: 'easy',
      status: 'draft',
      origin: 'personal',
    };
    expect(parsePackage(JSON.stringify([question]))).toHaveLength(1);
  });
});
