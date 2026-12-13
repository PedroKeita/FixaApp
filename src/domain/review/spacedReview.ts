import type { Attempt } from '../attempt/Attempt';

/** Intervalos, em dias, entre revisões. Após o último, a questão é dominada. */
export const REVIEW_INTERVALS_DAYS: readonly number[] = [1, 3, 7, 15, 30];

const DAY_MS = 24 * 60 * 60 * 1000;

export interface ReviewItem {
  questionId: string;
  level: number;
  dueAt: string;
  /** Último erro foi cometido com certeza: merece atenção especial. */
  confidentError: boolean;
}

interface ReviewState {
  level: number;
  tracked: boolean;
  confidentError: boolean;
}

function nextState(state: ReviewState, attempt: Attempt): ReviewState {
  if (!attempt.isCorrect) {
    return {
      level: 0,
      tracked: true,
      confidentError: attempt.confidence === 'sure',
    };
  }
  if (attempt.confidence === 'guess') {
    return { level: 0, tracked: true, confidentError: false };
  }
  if (attempt.confidence === 'unsure') {
    return {
      level: Math.max(state.level, 0),
      tracked: true,
      confidentError: false,
    };
  }
  return {
    level: state.tracked ? state.level + 1 : state.level,
    tracked: state.tracked,
    confidentError: false,
  };
}

function groupByQuestion(attempts: readonly Attempt[]): Map<string, Attempt[]> {
  const sorted = [...attempts].sort((a, b) =>
    a.answeredAt.localeCompare(b.answeredAt),
  );
  const groups = new Map<string, Attempt[]>();
  for (const attempt of sorted) {
    groups.set(attempt.questionId, [
      ...(groups.get(attempt.questionId) ?? []),
      attempt,
    ]);
  }
  return groups;
}

/**
 * Calcula a agenda de revisão espaçada a partir do histórico. Só entram questões
 * erradas ou acertadas sem segurança; acertos com certeza avançam o intervalo.
 */
export function reviewSchedule(attempts: readonly Attempt[]): ReviewItem[] {
  const items: ReviewItem[] = [];
  for (const [questionId, history] of groupByQuestion(attempts)) {
    const state = history.reduce(nextState, {
      level: 0,
      tracked: false,
      confidentError: false,
    });
    const last = history[history.length - 1];
    if (
      !state.tracked ||
      !last ||
      state.level >= REVIEW_INTERVALS_DAYS.length
    ) {
      continue;
    }
    const days = REVIEW_INTERVALS_DAYS[state.level] ?? 1;
    items.push({
      questionId,
      level: state.level,
      dueAt: new Date(
        Date.parse(last.answeredAt) + days * DAY_MS,
      ).toISOString(),
      confidentError: state.confidentError,
    });
  }
  return items;
}

/** Itens vencidos até `now`, com erros confiantes primeiro e depois os mais atrasados. */
export function dueReviews(
  attempts: readonly Attempt[],
  now: Date,
): ReviewItem[] {
  return reviewSchedule(attempts)
    .filter((item) => Date.parse(item.dueAt) <= now.getTime())
    .sort(
      (a, b) =>
        Number(b.confidentError) - Number(a.confidentError) ||
        a.dueAt.localeCompare(b.dueAt),
    );
}
