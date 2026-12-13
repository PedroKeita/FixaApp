import { describe, expect, it } from 'vitest';
import type { Attempt } from '../attempt/Attempt';
import type { Question } from '../question/Question';
import { calibration, errorNotebook, errorReasonCounts } from './notebook';

const question = { id: 'q1', subject: 'Anatomia' } as Question;

function attempt(patch: Partial<Attempt>): Attempt {
  return {
    id: patch.answeredAt ?? 'x',
    questionId: 'q1',
    choiceId: 'a',
    isCorrect: false,
    struckChoiceIds: [],
    answeredAt: '2026-12-01',
    confidence: 'sure',
    errorReason: null,
    ...patch,
  };
}

describe('errorNotebook', () => {
  it('agrupa erros por questão mantendo o mais recente', () => {
    const [entry] = errorNotebook(
      [
        attempt({ answeredAt: '2026-12-02', errorReason: 'misread' }),
        attempt({ answeredAt: '2026-12-01' }),
        attempt({ answeredAt: '2026-12-03', isCorrect: true }),
      ],
      [question],
    );
    expect(entry?.wrongCount).toBe(2);
    expect(entry?.lastWrong.errorReason).toBe('misread');
  });

  it('ignora tentativas de questões removidas', () => {
    expect(errorNotebook([attempt({ questionId: 'zz' })], [question])).toEqual(
      [],
    );
  });
});

describe('estatísticas de erro', () => {
  it('conta motivos declarados', () => {
    const counts = errorReasonCounts([
      attempt({ errorReason: 'guess' }),
      attempt({ errorReason: 'guess' }),
      attempt({}),
    ]);
    expect(counts.guess).toBe(2);
    expect(counts.knowledge).toBe(0);
  });

  it('calcula acerto por confiança', () => {
    const rows = calibration([
      attempt({ isCorrect: true }),
      attempt({}),
      attempt({ confidence: 'guess' }),
    ]);
    expect(rows[0]).toEqual({ confidence: 'sure', attempts: 2, accuracy: 50 });
    expect(rows[1]?.attempts).toBe(0);
  });
});
