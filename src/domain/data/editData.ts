import type { Attempt, ErrorReason } from '../attempt/Attempt';
import { isCorrectAnswer } from '../question/answer';
import type { Question } from '../question/Question';
import type { AppData } from '../package/backup';

/** Transformações puras dos dados do aluno; nenhuma altera a entrada. */

export function addAttempt(data: AppData, attempt: Attempt): Partial<AppData> {
  return { attempts: [...data.attempts, attempt] };
}

export function setErrorReason(
  data: AppData,
  attemptId: string,
  reason: ErrorReason | null,
): Partial<AppData> {
  return {
    attempts: data.attempts.map((item) =>
      item.id === attemptId ? { ...item, errorReason: reason } : item,
    ),
  };
}

export function toggleSaved(
  data: AppData,
  questionId: string,
): Partial<AppData> {
  const list = data.savedQuestionIds;
  return {
    savedQuestionIds: list.includes(questionId)
      ? list.filter((id) => id !== questionId)
      : [...list, questionId],
  };
}

export function setNote(
  data: AppData,
  questionId: string,
  text: string,
): Partial<AppData> {
  const rest = Object.fromEntries(
    Object.entries(data.notes).filter(([id]) => id !== questionId),
  );
  return { notes: text.trim() ? { ...rest, [questionId]: text } : rest };
}

/**
 * Cria ou atualiza uma questão. Se o gabarito mudou, as tentativas dessa
 * questão são recorrigidas para o histórico não ficar errado.
 */
export function upsertQuestion(
  data: AppData,
  question: Question,
): Partial<AppData> {
  const exists = data.questions.some((item) => item.id === question.id);
  return {
    questions: exists
      ? data.questions.map((item) =>
          item.id === question.id ? question : item,
        )
      : [...data.questions, question],
    attempts: data.attempts.map((attempt) =>
      attempt.questionId === question.id
        ? { ...attempt, isCorrect: isCorrectAnswer(question, attempt.choiceId) }
        : attempt,
    ),
  };
}

/** Remove a questão, sua marcação de salva e sua anotação. Tentativas ficam no histórico. */
export function deleteQuestion(
  data: AppData,
  questionId: string,
): Partial<AppData> {
  return {
    questions: data.questions.filter((item) => item.id !== questionId),
    savedQuestionIds: data.savedQuestionIds.filter((id) => id !== questionId),
    ...setNote(data, questionId, ''),
  };
}
