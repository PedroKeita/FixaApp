import type { Attempt } from '../attempt/Attempt';
import type { Question } from '../question/Question';

export interface DisciplineStats {
  subject: string;
  accuracy: number;
  attempts: number;
}

export function accuracy(attempts: readonly Attempt[]): number {
  if (attempts.length === 0) {
    return 0;
  }
  const correct = attempts.filter((attempt) => attempt.isCorrect).length;
  return Math.round((correct / attempts.length) * 100);
}

export function accuracyBySubject(
  attempts: readonly Attempt[],
  questions: readonly Question[],
): DisciplineStats[] {
  const subjects = new Map<string, Attempt[]>();

  for (const attempt of attempts) {
    const question = questions.find((item) => item.id === attempt.questionId);
    if (!question) {
      continue;
    }
    const current = subjects.get(question.subject) ?? [];
    subjects.set(question.subject, [...current, attempt]);
  }

  return Array.from(subjects.entries()).map(([subject, subjectAttempts]) => ({
    subject,
    accuracy: accuracy(subjectAttempts),
    attempts: subjectAttempts.length,
  }));
}

export function errorQuestionIds(attempts: readonly Attempt[]): string[] {
  return Array.from(
    new Set(
      attempts
        .filter((attempt) => !attempt.isCorrect)
        .map((attempt) => attempt.questionId),
    ),
  );
}
