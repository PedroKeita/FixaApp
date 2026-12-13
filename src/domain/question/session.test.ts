import { describe, expect, it } from 'vitest';
import type { Attempt } from '../attempt/Attempt';
import type { Question } from './Question';
import { buildSession, shuffle } from './session';

const q = (id: string, answer: string | null = 'a') =>
  ({ id, correctChoiceId: answer }) as Question;

const attempt = (questionId: string, isCorrect: boolean, at: string) =>
  ({ questionId, isCorrect, answeredAt: at }) as Attempt;

const questions = [q('q1'), q('q2'), q('q3'), q('draft', null)];
const attempts = [
  attempt('q1', false, '2026-12-01'),
  attempt('q1', true, '2026-12-02'),
  attempt('q2', false, '2026-12-01'),
];
const base = { progress: 'all', order: 'original', limit: 0 } as const;

describe('buildSession', () => {
  it('exclui questões sem gabarito', () => {
    expect(buildSession(questions, [], base, Math.random)).toHaveLength(3);
  });

  it('filtra pela última resposta', () => {
    const ids = (progress: 'unanswered' | 'wrong' | 'correct') =>
      buildSession(questions, attempts, { ...base, progress }, Math.random).map(
        (item) => item.id,
      );
    expect(ids('unanswered')).toEqual(['q3']);
    expect(ids('wrong')).toEqual(['q2']);
    expect(ids('correct')).toEqual(['q1']);
  });

  it('limita e embaralha de forma determinística', () => {
    const session = buildSession(
      questions,
      [],
      { ...base, order: 'random', limit: 2 },
      () => 0,
    );
    expect(session.map((item) => item.id)).toEqual(['q2', 'q3']);
  });

  it('não altera a lista original ao embaralhar', () => {
    const list = [1, 2, 3];
    shuffle(list, () => 0);
    expect(list).toEqual([1, 2, 3]);
  });
});
