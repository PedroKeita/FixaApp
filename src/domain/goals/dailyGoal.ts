import type { Attempt } from '../attempt/Attempt';

export const DEFAULT_DAILY_GOAL = 20;
export const DAILY_GOAL_OPTIONS: readonly number[] = [10, 20, 30, 50, 100];

/** Chave AAAA-MM-DD no fuso local do aparelho. */
export function localDayKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function countsByDay(attempts: readonly Attempt[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const attempt of attempts) {
    const key = localDayKey(new Date(attempt.answeredAt));
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return counts;
}

/** Quantidade de questões respondidas no dia de `now`. */
export function answeredToday(attempts: readonly Attempt[], now: Date): number {
  return countsByDay(attempts).get(localDayKey(now)) ?? 0;
}

/**
 * Dias seguidos em que a meta foi cumprida. Hoje só conta quando já cumprido;
 * se ainda não foi, a sequência vem de ontem e continua viva até a meia-noite.
 */
export function goalStreak(
  attempts: readonly Attempt[],
  goal: number,
  now: Date,
): number {
  const counts = countsByDay(attempts);
  const day = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if ((counts.get(localDayKey(day)) ?? 0) < goal) {
    day.setDate(day.getDate() - 1);
  }
  let streak = 0;
  while ((counts.get(localDayKey(day)) ?? 0) >= goal) {
    streak += 1;
    day.setDate(day.getDate() - 1);
  }
  return streak;
}

/** Valida a meta vinda do armazenamento ou de um backup. */
export function parseDailyGoal(value: unknown): number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0
    ? Math.min(value, 500)
    : DEFAULT_DAILY_GOAL;
}
