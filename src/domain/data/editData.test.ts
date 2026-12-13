import { describe, expect, it } from 'vitest';
import type { Attempt } from '../attempt/Attempt';
import type { Question } from '../question/Question';
import type { AppData } from '../package/backup';
import {
  addAttempt,
  deleteQuestion,
  setErrorReason,
  setNote,
  toggleSaved,
  upsertQuestion,
} from './editData';

const question = {
  id: 'q1',
  choices: [
    { id: 'a', text: 'A' },
    { id: 'b', text: 'B' },
  ],
  correctChoiceId: 'a',
} as Question;

const attempt = {
  id: 't1',
  questionId: 'q1',
  choiceId: 'b',
  isCorrect: false,
  errorReason: null,
} as Attempt;

const data: AppData = {
  questions: [question],
  attempts: [attempt],
  savedQuestionIds: ['q1'],
  notes: { q1: 'nota' },
  dailyGoal: 20,
};

describe('editData', () => {
  it('adiciona tentativa e motivo sem mutar', () => {
    expect(addAttempt(data, { ...attempt, id: 't2' }).attempts).toHaveLength(2);
    expect(setErrorReason(data, 't1', 'guess').attempts?.[0]?.errorReason).toBe(
      'guess',
    );
    expect(data.attempts[0]?.errorReason).toBeNull();
  });

  it('alterna salva e remove anotação vazia', () => {
    expect(toggleSaved(data, 'q1').savedQuestionIds).toEqual([]);
    expect(toggleSaved(data, 'q2').savedQuestionIds).toEqual(['q1', 'q2']);
    expect(setNote(data, 'q1', '  ').notes).toEqual({});
  });

  it('recorrige tentativas quando o gabarito muda', () => {
    const fixed = upsertQuestion(data, { ...question, correctChoiceId: 'b' });
    expect(fixed.attempts?.[0]?.isCorrect).toBe(true);
    expect(fixed.questions).toHaveLength(1);
    const created = upsertQuestion(data, { ...question, id: 'q2' });
    expect(created.questions).toHaveLength(2);
  });

  it('exclui questão com salva e anotação, mantendo o histórico', () => {
    const result = deleteQuestion(data, 'q1');
    expect(result.questions).toEqual([]);
    expect(result.savedQuestionIds).toEqual([]);
    expect(result.notes).toEqual({});
    expect(result.attempts).toBeUndefined();
  });
});
