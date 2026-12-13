import { describe, expect, it } from 'vitest';
import type { Attempt, Confidence } from '../attempt/Attempt';
import { dueReviews, reviewSchedule } from './spacedReview';

function attempt(
  questionId: string,
  isCorrect: boolean,
  confidence: Confidence | null,
  answeredAt: string,
): Attempt {
  return {
    id: `${questionId}-${answeredAt}`,
    questionId,
    choiceId: 'a',
    isCorrect,
    struckChoiceIds: [],
    answeredAt,
    confidence,
    errorReason: null,
  };
}

describe('reviewSchedule', () => {
  it('ignora questões acertadas com certeza desde o início', () => {
    expect(
      reviewSchedule([attempt('q1', true, 'sure', '2026-12-01T00:00:00.000Z')]),
    ).toEqual([]);
  });

  it('agenda erro para o dia seguinte', () => {
    const [item] = reviewSchedule([
      attempt('q1', false, 'unsure', '2026-12-01T00:00:00.000Z'),
    ]);
    expect(item?.level).toBe(0);
    expect(item?.dueAt).toBe('2026-12-02T00:00:00.000Z');
    expect(item?.confidentError).toBe(false);
  });

  it('acerto por chute também entra na revisão', () => {
    expect(
      reviewSchedule([
        attempt('q1', true, 'guess', '2026-12-01T00:00:00.000Z'),
      ]),
    ).toHaveLength(1);
  });

  it('acerto com certeza após erro aumenta o intervalo', () => {
    const [item] = reviewSchedule([
      attempt('q1', false, 'sure', '2026-12-01T00:00:00.000Z'),
      attempt('q1', true, 'sure', '2026-12-02T00:00:00.000Z'),
    ]);
    expect(item?.level).toBe(1);
    expect(item?.dueAt).toBe('2026-12-05T00:00:00.000Z');
  });

  it('remove a questão depois de dominada', () => {
    const history = [attempt('q1', false, 'sure', '2026-01-01T00:00:00.000Z')];
    for (let day = 2; day <= 6; day += 1) {
      history.push(
        attempt('q1', true, 'sure', `2026-01-0${day}T00:00:00.000Z`),
      );
    }
    expect(reviewSchedule(history)).toEqual([]);
  });
});

describe('dueReviews', () => {
  it('prioriza erros cometidos com certeza', () => {
    const due = dueReviews(
      [
        attempt('q1', false, 'unsure', '2026-12-01T00:00:00.000Z'),
        attempt('q2', false, 'sure', '2026-12-03T00:00:00.000Z'),
        attempt('q3', false, 'sure', '2026-12-09T00:00:00.000Z'),
      ],
      new Date('2026-12-05T00:00:00.000Z'),
    );
    expect(due.map((item) => item.questionId)).toEqual(['q2', 'q1']);
  });
});
