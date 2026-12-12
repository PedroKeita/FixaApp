import { describe, expect, it } from 'vitest';
import type { Question } from '../../domain/question/Question';
import { MemoryQuestionStore } from './MemoryQuestionStore';

const question: Question = {
  id: 'question-1',
  statement: 'Questão fictícia',
  image: null,
  choices: [{ id: 'a', text: 'Alternativa A' }],
  correctChoiceId: 'a',
  explanation: 'Explicação',
  reference: 'Referência',
  cycle: '1',
  subject: 'Anatomia',
  topic: 'Cabeça',
  source: 'Fictícia',
  year: null,
  difficulty: 'easy',
  status: 'published',
  origin: 'personal',
};

describe('MemoryQuestionStore', () => {
  it('lista questões iniciais', async () => {
    const store = new MemoryQuestionStore([question]);
    await expect(store.listQuestions()).resolves.toEqual([question]);
  });

  it('obtém uma questão pelo identificador', async () => {
    const store = new MemoryQuestionStore([question]);
    await expect(store.getQuestion('question-1')).resolves.toEqual(question);
  });

  it('salva uma questão nova', async () => {
    const store = new MemoryQuestionStore();
    await store.saveQuestion(question);
    await expect(store.getQuestion('question-1')).resolves.toEqual(question);
  });

  it('devolve nulo quando a questão não existe', async () => {
    const store = new MemoryQuestionStore();
    await expect(store.getQuestion('missing')).resolves.toBeNull();
  });
});
