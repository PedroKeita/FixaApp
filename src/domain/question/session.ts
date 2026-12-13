import type { Attempt } from '../attempt/Attempt';
import type { Question } from './Question';

export type ProgressFilter = 'all' | 'unanswered' | 'wrong' | 'correct';
export type SessionOrder = 'original' | 'random';

export interface SessionOptions {
  progress: ProgressFilter;
  order: SessionOrder;
  /** Quantidade máxima; 0 significa todas. */
  limit: number;
}

/** Só questões com gabarito confirmado podem ser corrigidas. */
export function isAnswerable(question: Question): boolean {
  return question.correctChoiceId !== null;
}

function lastResultById(attempts: readonly Attempt[]): Map<string, boolean> {
  const sorted = [...attempts].sort((a, b) =>
    a.answeredAt.localeCompare(b.answeredAt),
  );
  return new Map(
    sorted.map((attempt) => [attempt.questionId, attempt.isCorrect]),
  );
}

function matchesProgress(
  result: boolean | undefined,
  progress: ProgressFilter,
): boolean {
  switch (progress) {
    case 'unanswered':
      return result === undefined;
    case 'wrong':
      return result === false;
    case 'correct':
      return result === true;
    default:
      return true;
  }
}

/** Embaralha sem mutar a entrada (Fisher–Yates), com aleatoriedade injetada. */
export function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const target = Math.floor(random() * (index + 1));
    const current = copy[index] as T;
    copy[index] = copy[target] as T;
    copy[target] = current;
  }
  return copy;
}

/** Monta o conjunto da sessão a partir das questões já filtradas na banca. */
export function buildSession(
  questions: readonly Question[],
  attempts: readonly Attempt[],
  options: SessionOptions,
  random: () => number,
): Question[] {
  const results = lastResultById(attempts);
  const eligible = questions.filter(
    (question) =>
      isAnswerable(question) &&
      matchesProgress(results.get(question.id), options.progress),
  );
  const ordered =
    options.order === 'random' ? shuffle(eligible, random) : eligible;
  return options.limit > 0 ? ordered.slice(0, options.limit) : ordered;
}
