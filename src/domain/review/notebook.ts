import type { Attempt, Confidence, ErrorReason } from '../attempt/Attempt';
import type { Question } from '../question/Question';

export interface NotebookEntry {
  question: Question;
  lastWrong: Attempt;
  wrongCount: number;
}

/** Uma entrada por questão errada, com o erro mais recente primeiro. */
export function errorNotebook(
  attempts: readonly Attempt[],
  questions: readonly Question[],
): NotebookEntry[] {
  const byId = new Map(questions.map((question) => [question.id, question]));
  const entries = new Map<string, NotebookEntry>();
  for (const attempt of attempts) {
    const question = byId.get(attempt.questionId);
    if (attempt.isCorrect || !question) {
      continue;
    }
    const current = entries.get(question.id);
    const isLater =
      !current || attempt.answeredAt >= current.lastWrong.answeredAt;
    entries.set(question.id, {
      question,
      lastWrong: isLater || !current ? attempt : current.lastWrong,
      wrongCount: (current?.wrongCount ?? 0) + 1,
    });
  }
  return [...entries.values()].sort((a, b) =>
    b.lastWrong.answeredAt.localeCompare(a.lastWrong.answeredAt),
  );
}

/** Quantos erros por motivo declarado; erros sem motivo ficam de fora. */
export function errorReasonCounts(
  attempts: readonly Attempt[],
): Record<ErrorReason, number> {
  const counts: Record<ErrorReason, number> = {
    knowledge: 0,
    confusion: 0,
    misread: 0,
    guess: 0,
  };
  for (const attempt of attempts) {
    if (!attempt.isCorrect && attempt.errorReason) {
      counts[attempt.errorReason] += 1;
    }
  }
  return counts;
}

export interface CalibrationRow {
  confidence: Confidence;
  attempts: number;
  accuracy: number;
}

/** Acerto por nível de confiança: mostra se o aluno se conhece bem. */
export function calibration(attempts: readonly Attempt[]): CalibrationRow[] {
  return (['sure', 'unsure', 'guess'] as const).map((confidence) => {
    const group = attempts.filter((item) => item.confidence === confidence);
    const correct = group.filter((item) => item.isCorrect).length;
    return {
      confidence,
      attempts: group.length,
      accuracy: group.length ? Math.round((correct / group.length) * 100) : 0,
    };
  });
}
