import { describe, expect, it } from 'vitest';
import type { Attempt } from '../attempt/Attempt';
import {
  answeredToday,
  DEFAULT_DAILY_GOAL,
  goalStreak,
  parseDailyGoal,
} from './dailyGoal';

function at(day: number, hour = 12): Attempt {
  return {
    id: `${day}-${hour}`,
    questionId: 'q',
    choiceId: 'a',
    isCorrect: true,
    struckChoiceIds: [],
    answeredAt: new Date(2026, 11, day, hour).toISOString(),
    confidence: 'sure',
    errorReason: null,
  };
}

const now = new Date(2026, 11, 12, 18);

describe('metas diárias', () => {
  it('conta as respostas de hoje', () => {
    expect(answeredToday([at(12), at(12, 9), at(11)], now)).toBe(2);
  });

  it('mantém a sequência viva quando hoje ainda não bateu a meta', () => {
    expect(goalStreak([at(10), at(11)], 1, now)).toBe(2);
  });

  it('inclui hoje quando a meta já foi cumprida', () => {
    expect(goalStreak([at(10), at(11), at(12)], 1, now)).toBe(3);
  });

  it('quebra a sequência em dia sem meta', () => {
    expect(goalStreak([at(9), at(11)], 1, now)).toBe(1);
    expect(goalStreak([at(11)], 2, now)).toBe(0);
  });

  it('valida a meta armazenada', () => {
    expect(parseDailyGoal(30)).toBe(30);
    expect(parseDailyGoal(-1)).toBe(DEFAULT_DAILY_GOAL);
    expect(parseDailyGoal('x')).toBe(DEFAULT_DAILY_GOAL);
  });
});
