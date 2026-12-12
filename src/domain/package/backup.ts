import type { Attempt } from '../attempt/Attempt';
import type { Question } from '../question/Question';
import { validateQuestion } from './validateQuestion';

export interface BackupData {
  version: 1;
  questions: Question[];
  attempts: Attempt[];
  savedQuestionIds: string[];
}

export function createBackup(
  questions: readonly Question[],
  attempts: readonly Attempt[],
  savedQuestionIds: readonly string[] = [],
): string {
  const backup: BackupData = {
    version: 1,
    questions: [...questions],
    attempts: [...attempts],
    savedQuestionIds: [...savedQuestionIds],
  };
  return JSON.stringify(backup, null, 2);
}

export function parseBackup(content: string): BackupData {
  let parsed: unknown;
  try {
    parsed = JSON.parse(content);
  } catch {
    throw new Error('Backup não contém JSON válido.');
  }
  if (
    typeof parsed !== 'object' ||
    parsed === null ||
    !('version' in parsed) ||
    parsed.version !== 1 ||
    !('questions' in parsed) ||
    !Array.isArray(parsed.questions) ||
    !('attempts' in parsed) ||
    !Array.isArray(parsed.attempts) ||
    ('savedQuestionIds' in parsed && !Array.isArray(parsed.savedQuestionIds))
  ) {
    throw new Error('Backup inválido ou incompatível.');
  }
  const questions = parsed.questions.map(validateQuestion);
  const attempts = parsed.attempts.filter((attempt): attempt is Attempt => {
    if (typeof attempt !== 'object' || attempt === null) {
      return false;
    }
    const value = attempt as Record<string, unknown>;
    return (
      typeof value.questionId === 'string' &&
      typeof value.choiceId === 'string' &&
      typeof value.isCorrect === 'boolean' &&
      Array.isArray(value.struckChoiceIds) &&
      typeof value.answeredAt === 'string'
    );
  });
  if (attempts.length !== parsed.attempts.length) {
    throw new Error('Backup contém tentativas inválidas.');
  }
  const savedQuestionIds =
    'savedQuestionIds' in parsed && Array.isArray(parsed.savedQuestionIds)
      ? parsed.savedQuestionIds.filter(
          (value): value is string => typeof value === 'string',
        )
      : [];
  return {
    version: 1,
    questions,
    attempts,
    savedQuestionIds,
  };
}
