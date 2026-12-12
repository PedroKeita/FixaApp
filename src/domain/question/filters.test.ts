import { describe, expect, it } from 'vitest';
import type { Question } from './Question';
import { emptyQuestionFilters, filterQuestions } from './filters';

const anatomy: Question = {
  id: 'anatomy',
  statement: 'Anatomia',
  image: null,
  choices: [{ id: 'a', text: 'A' }],
  correctChoiceId: 'a',
  explanation: 'Explicação',
  reference: 'Referência',
  cycle: '1',
  subject: 'Anatomia',
  topic: 'Cabeça',
  source: 'Banca A',
  year: 2026,
  difficulty: 'medium',
  status: 'published',
  origin: 'official',
};

describe('filterQuestions', () => {
  it('devolve todas as questões sem filtros', () => {
    expect(filterQuestions([anatomy], emptyQuestionFilters())).toEqual([
      anatomy,
    ]);
  });

  it('combina filtros por propriedades', () => {
    const filters = {
      ...emptyQuestionFilters(),
      subject: 'Anatomia',
      topic: 'Cabeça',
    };
    expect(filterQuestions([anatomy], filters)).toEqual([anatomy]);
  });

  it('não devolve questões fora do filtro', () => {
    const filters = {
      ...emptyQuestionFilters(),
      subject: 'Fisiologia',
    };
    expect(filterQuestions([anatomy], filters)).toEqual([]);
  });
});
